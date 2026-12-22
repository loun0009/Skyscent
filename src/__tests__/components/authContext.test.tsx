import React from "react";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import type { Session } from "@supabase/supabase-js";
import { AuthProvider, useAuth } from "../../context/AuthContext";
import { supabase } from "../../services/supabaseClient";
import { fetchProfile } from "../../services/profileService";

jest.mock("../../services/supabaseClient", () => ({
  supabase: { auth: { onAuthStateChange: jest.fn() } },
}));
jest.mock("../../services/profileService", () => ({ fetchProfile: jest.fn(), updateProfile: jest.fn() }));

const session = { user: { id: "test-user", email: "test@example.invalid", created_at: "2026-01-01" } } as Session;
const profile = jest.mocked(fetchProfile);

describe("Initialisation de la session", () => {
  beforeEach(() => {
    jest.resetAllMocks();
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
    await act(async () => { callback("SIGNED_OUT", null); });
    expect(result.current.user).toBeNull();
  });
});
