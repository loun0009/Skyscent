import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";
import CatalogScreen from "../../../app/(tabs)/catalog";
import { usePerfumes } from "../../hooks/usePerfumes";

jest.mock("@expo/vector-icons", () => ({ Ionicons: () => null }));
jest.mock("expo-router", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("react-native-safe-area-context", () => ({ SafeAreaView: require("react-native").View }));
jest.mock("../../theme", () => {
  const actual = jest.requireActual("../../theme");
  return { ...actual, useAppTheme: () => actual.darkTheme };
});
jest.mock("../../hooks/usePerfumes", () => ({ usePerfumes: jest.fn() }));
jest.mock("../../context/FavoritesContext", () => ({ useFavorites: () => ({ isFavorite: () => false, toggle: jest.fn() }) }));
jest.mock("../../services/supabaseClient", () => ({ supabase: { from: jest.fn() } }));
jest.mock("../../components/BottleImage", () => ({ BottleImage: () => null }));

const catalog = jest.mocked(usePerfumes);
const refresh = jest.fn(async () => {});
const perfume = {
  id: 1, name: "Parfum existant", brand: "Maison", season: ["spring"] as const,
  temp_min: 5, temp_max: 25, weather_conditions: ["clear"], notes: ["iris"], intensity: "modérée" as const,
  gender: "mixte" as const, description: "Test", image_url: null,
};
const data = { ...perfume, season: [...perfume.season] };

describe("Catalogue et suggestions", () => {
  beforeEach(() => {
    refresh.mockClear();
    catalog.mockReturnValue({ perfumes: [data], recommendations: [], error: null, stale: false, loading: false, refreshing: false, refresh });
  });

  it("ouvre une suggestion préremplie depuis la recherche sans résultat", async () => {
    await render(<CatalogScreen />);
    await fireEvent.changeText(screen.getByPlaceholderText("Rechercher un parfum ou une marque..."), "Parfum absent");
    expect(screen.getByText("Aucun parfum trouvé")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Parfum introuvable ? Proposer une référence"));
    expect(screen.getByLabelText("Nom du parfum").props.value).toBe("Parfum absent");
    await fireEvent.press(screen.getByLabelText("Fermer la suggestion"));
    expect(screen.queryByLabelText("Nom du parfum")).toBeNull();
  });

  it("affiche les données enregistrées en mode dégradé et permet la réactualisation", async () => {
    catalog.mockReturnValue({ perfumes: [data], recommendations: [], error: "Réseau", stale: true, loading: false, refreshing: false, refresh });
    await render(<CatalogScreen />);
    expect(screen.getByText(/Catalogue chargé précédemment/)).toBeTruthy();
    expect(screen.getAllByText("Parfum existant").length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByLabelText("Réactualiser le catalogue"));
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("ne confond pas un catalogue indisponible avec une recherche vide", async () => {
    catalog.mockReturnValue({ perfumes: [], recommendations: [], error: "Réseau", stale: false, loading: false, refreshing: false, refresh });
    await render(<CatalogScreen />);
    expect(screen.getByText("Le catalogue est momentanément indisponible.")).toBeTruthy();
    expect(screen.queryByText("Aucun parfum trouvé")).toBeNull();
    await fireEvent.press(screen.getByText("Réessayer"));
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
