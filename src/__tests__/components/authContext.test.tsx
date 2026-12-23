import React from "react";
import { AppState, Alert } from "react-native";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import type { Session } from "@supabase/supabase-js";
import { AuthProvider, useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";
import { fetchProfile } from "../../services/profileService";
import { resetWeatherSession } from "../../hooks/useWeather";

jest.mock("../../services/supabaseClient", () => ({
  supabase: { auth: { onAuthStateChange: jest.fn(), startAutoRefresh: jest.fn(), stopAutoRefresh: jest.fn(), signOut: jest.fn() } },
}));
jest.mock("../../services/profileService", () => ({ fetchProfile: jest.fn(), updateProfile: jest.fn() }));
jest.mock("../../hooks/useWeather", () => ({ resetWeatherSession: jest.fn() }));

const session = { user: { id: "test-user", email: "test@example.invalid", created_at: "2026-01-01" } } as Session;
const profile = jest.mocked(fetchProfile);

describe("Initialisation de la session", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.spyOn(AppState, "addEventListener").mockReturnValue({ remove: jest.fn() });
    jest.mocked(supabase.auth.onAuthStateChange).mockReturnValue(
      { data: { subscription: { unsubscribe: jest.fn() } } } as unknown as ReturnType<typeof supabase.auth.onAuthStateChange>,
    );
  });

  it("n’hydrate pas le profil à l’état invité et attend le profil après connexion", async () => {
    profile.mockResolvedValue({ first_name: "Test", onboarding_completed: true });
    const { result } = await renderHook(useAuth, { wrapper: AuthProvider });
    const callback = jest.mocked(supabase.auth.onAuthStateChange).mock.calls[0][0];

    await act(async () => { callback("INITIAL_SESSION", null); });
    expect(result.current.user).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(profile).not.toHaveBeenCalled();

    await act(async () => {
      expect(callback("SIGNED_IN", session)).toBeUndefined();
      expect(profile).not.toHaveBeenCalled(); // no query inside the SDK callback
    });
    await waitFor(() => expect(result.current.user?.first_name).toBe("Test"));
    expect(profile).toHaveBeenCalledTimes(1);

    await act(async () => { callback("TOKEN_REFRESHED", session); });
    expect(profile).toHaveBeenCalledTimes(1);
    expect(resetWeatherSession).toHaveBeenCalledTimes(2); // initial signed out and signed in
    await act(async () => { callback("SIGNED_OUT", null); });
    expect(resetWeatherSession).toHaveBeenCalledTimes(3);
    expect(result.current.user).toBeNull();
  });

  it("restaure une session existante sur INITIAL_SESSION", async () => {
    profile.mockResolvedValue({ first_name: "Test", onboarding_completed: true });
    const { result } = await renderHook(useAuth, { wrapper: AuthProvider });
    const callback = jest.mocked(supabase.auth.onAuthStateChange).mock.calls[0][0];
    expect(result.current.loading).toBe(true);
    await act(async () => { callback("INITIAL_SESSION", session); });
    await waitFor(() => expect(result.current.user?.id).toBe("test-user"));
    expect(result.current.loading).toBe(false);
  });

  it("suspend et reprend le renouvellement des jetons avec l'état de l'application", async () => {
    const listener = jest.spyOn(AppState, "addEventListener");
    const { unmount } = await renderHook(useAuth, { wrapper: AuthProvider });
    const stateChanged = listener.mock.calls.find(call => call[0] === "change")?.[1];
    expect(stateChanged).toBeDefined();
    await act(async () => { stateChanged?.("active"); });
    expect(supabase.auth.startAutoRefresh).toHaveBeenCalled();
    await act(async () => { stateChanged?.("background"); });
    expect(supabase.auth.stopAutoRefresh).toHaveBeenCalled();
    await unmount();

  });

  it("ne masque pas l'échec d'une déconnexion persistante", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    profile.mockResolvedValue({ first_name: "Test", onboarding_completed: true });
    const { result } = await renderHook(useAuth, { wrapper: AuthProvider });
    const callback = jest.mocked(supabase.auth.onAuthStateChange).mock.calls[0][0];
    await act(async () => { callback("INITIAL_SESSION", session); });
    await waitFor(() => expect(result.current.user?.id).toBe("test-user"));
    jest.mocked(supabase.auth.signOut).mockRejectedValueOnce(new Error("offline"));
    await act(async () => { await result.current.signOut(); });
    expect(result.current.user?.id).toBe("test-user");
    expect(alert).toHaveBeenCalled();
    jest.mocked(supabase.auth.signOut).mockResolvedValueOnce({ error: null });
    await act(async () => { await result.current.signOut(); });
    expect(supabase.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(result.current.user).toBeNull();
    alert.mockRestore();
  });
});
