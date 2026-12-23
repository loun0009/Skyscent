import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import ProfileScreen from "../../../app/(tabs)/profile";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { usePerfumes } from "../../hooks/usePerfumes";
import { useRouter } from "expo-router";
import type { Perfume, User } from "../../types";

jest.mock("@expo/vector-icons", () => ({ Ionicons: () => null }));
jest.mock("react-native-safe-area-context", () => ({ SafeAreaView: require("react-native").View }));
jest.mock("expo-router", () => ({ useRouter: jest.fn() }));
jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../context/ThemeContext", () => ({ useTheme: jest.fn() }));
jest.mock("../../context/CollectionContext", () => ({ useCollection: () => ({ addMany: mockAddMany }) }));
jest.mock("../../hooks/usePerfumes", () => ({ usePerfumes: jest.fn() }));
jest.mock("../../components/BottleImage", () => ({ BottleImage: () => null }));

const auth = jest.mocked(useAuth);
const theme = jest.mocked(useTheme);
const catalog = jest.mocked(usePerfumes);
const router = jest.mocked(useRouter);
const mockAddMany = jest.fn(async (_ids: number[]) => {});
const push = jest.fn();
const signOut = jest.fn(async () => {});
const updateUserProfile = jest.fn(async (_values: Parameters<ReturnType<typeof useAuth>["updateUserProfile"]>[0]) => true);
const toggleTheme = jest.fn();
const setThemeMode = jest.fn();
const refresh = jest.fn(async () => {});
const user: User = {
  id: "owner", email: "test@example.com", created_at: "2025-01-01T10:00:00Z",
  first_name: "Test", last_name: "Utilisateur", gender: "homme", age: 24,
  preferred_intensity: "modérée", preferred_season: "spring", onboarding_completed: true,
};
const perfume: Perfume = {
  id: 1, name: "Parfum Alpha", brand: "Maison", notes: ["rose"], description: "Test",
  season: ["spring"], temp_min: 5, temp_max: 25, weather_conditions: ["clear"],
  intensity: "modérée", gender: "mixte", image_url: null,
};
const press = (label: string) => fireEvent.press(screen.getByText(label));

describe("Profil et onboarding", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    auth.mockReturnValue({ user, signOut, updateUserProfile } as unknown as ReturnType<typeof useAuth>);
    theme.mockReturnValue({ isDark: true, themeMode: "dark", toggleTheme, setThemeMode });
    router.mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
    catalog.mockReturnValue({ perfumes: [perfume, { ...perfume, id: 2, name: "Parfum Beta" }], recommendations: [], error: null, stale: false, loading: false, refreshing: false, refresh });
    updateUserProfile.mockResolvedValue(true);
  });

  it("conserve les quatre raccourcis, le thème et la déconnexion", async () => {
    await render(<ProfileScreen />);
    expect(screen.getByText("Mon profil")).toBeTruthy();
    expect(screen.getByText("Test Utilisateur")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Historique"));
    await fireEvent.press(screen.getByLabelText("Favoris"));
    await fireEvent.press(screen.getByLabelText("Statistiques"));
    await fireEvent.press(screen.getByLabelText("Paramètres"));
    expect(push.mock.calls.map(args => args[0])).toEqual(["/history", "/favorites", "/stats", "/settings"]);
    await fireEvent(screen.getByLabelText("Mode sombre"), "valueChange", false);
    expect(toggleTheme).toHaveBeenCalled();
    await press("Suivre le système");
    expect(setThemeMode).toHaveBeenCalledWith("system");
    await press("Se déconnecter");
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("conserve la modification du compte et reste en édition si l'enregistrement échoue", async () => {
    updateUserProfile.mockResolvedValueOnce(false);
    await render(<ProfileScreen />);
    await press("Modifier");
    await fireEvent.changeText(screen.getByLabelText("Prénom"), "Nouveau");
    await fireEvent.changeText(screen.getByLabelText("Âge"), "25");
    await press("Femme");
    await press("Enregistrer");
    await waitFor(() => expect(screen.getByText(/Impossible d’enregistrer tes informations/)).toBeTruthy());
    expect(screen.getByLabelText("Prénom").props.value).toBe("Nouveau");
    await press("Enregistrer");
    await waitFor(() => expect(screen.getByText("Modifier")).toBeTruthy());
    expect(updateUserProfile).toHaveBeenLastCalledWith({ first_name: "Nouveau", last_name: "Utilisateur", age: 25, gender: "femme" });
  });

  it("effectue les cinq étapes et enregistre la sélection de collection même après une recherche", async () => {
    auth.mockReturnValue({ user: { ...user, first_name: "", last_name: "", gender: null, preferred_intensity: null, preferred_season: null, onboarding_completed: false }, signOut, updateUserProfile } as unknown as ReturnType<typeof useAuth>);
    await render(<ProfileScreen />);
    expect(screen.getByText("ÉTAPE 1 SUR 5")).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText("Prénom"), "Enzo");
    await fireEvent.changeText(screen.getByLabelText("Nom"), "Test");
    await press("Continuer");
    await press("Homme");
    await press("Continuer");
    await press("Modérée");
    await press("Continuer");
    await press("Printemps");
    await press("Continuer");
    expect(screen.getByText("ÉTAPE 5 SUR 5")).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText("Rechercher dans la collection"), "beta");
    expect(screen.queryByLabelText("Parfum Alpha, Maison")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Parfum Beta, Maison"));
    expect(screen.getByText("1 parfum sélectionné")).toBeTruthy();
    await press("Commencer l’aventure");
    await waitFor(() => expect(mockAddMany).toHaveBeenCalledWith([2]));
    expect(updateUserProfile).toHaveBeenCalledWith({
      first_name: "Enzo", last_name: "Test", gender: "homme", preferred_intensity: "modérée",
      preferred_season: "spring", onboarding_completed: true,
    });
  });
});
