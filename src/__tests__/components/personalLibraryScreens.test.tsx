import React from "react";
import { Alert } from "react-native";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import HistoryScreen from "../../../app/history";
import FavoritesScreen from "../../../app/favorites";
import StatsScreen from "../../../app/stats";
import { useHistory } from "../../context/HistoryContext";
import { useFavorites } from "../../context/FavoritesContext";
import { getUserStats, type UserStats } from "../../services/statsService";
import type { HistoryEntry, Perfume } from "../../types";

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush, back: mockBack }) }));
jest.mock("@expo/vector-icons", () => ({ Ionicons: () => null }));
jest.mock("react-native-safe-area-context", () => {
  const { View } = jest.requireActual("react-native");
  return { SafeAreaView: View };
});
jest.mock("../../theme", () => {
  const actual = jest.requireActual("../../theme");
  return { ...actual, useAppTheme: () => actual.darkTheme };
});
jest.mock("../../context/HistoryContext", () => ({ useHistory: jest.fn() }));
jest.mock("../../context/FavoritesContext", () => ({ useFavorites: jest.fn() }));
jest.mock("../../services/statsService", () => ({ getUserStats: jest.fn() }));

const fragrance: Perfume = {
  id: 21, name: "Un Bois", brand: "Maison", description: "Boisé",
  notes: ["cèdre"], intensity: "modérée", gender: "mixte", season: ["autumn"],
  temp_min: 5, temp_max: 25, weather_conditions: ["clouds"], image_url: null,
};
const entry: HistoryEntry = {
  id: 71, user_id: "synthetic-user", perfume_id: 21, worn_at: new Date().toISOString(),
  temperature: 0, weather_condition: "snow", city: "Paris", perfume: fragrance,
};
const removeEntry = jest.fn(async (_id: number) => {});
const clearAll = jest.fn(async () => {});
const toggle = jest.fn(async (_id: number) => {});
const refreshCatalog = jest.fn(async () => {});
const history = jest.mocked(useHistory);
const favorites = jest.mocked(useFavorites);
const stats = jest.mocked(getUserStats);

function setHistory(entries: HistoryEntry[] = [entry], loading = false) {
  history.mockReturnValue({
    history: entries, loading, removeEntry, clearAll, addEntry: jest.fn(async () => true),
    refresh: jest.fn(async () => {}), checkWornToday: jest.fn(() => false),
  });
}

function setFavorites(perfumes: Perfume[] = [fragrance], loading = false) {
  const ids = perfumes.map(p => p.id);
  favorites.mockReturnValue({ favoriteIds: ids, favoritePerfumes: perfumes, loading, isFavorite: id => ids.includes(id), toggle, catalogError: null, refreshCatalog });
}

const exampleStats: UserStats = {
  totalWorn: 7, uniquePerfumes: 3, currentStreak: 2, averageTemperature: 0,
  favoritePerfume: { name: "Un Bois", brand: "Maison", count: 4 },
  favoriteBrand: { name: "Maison", count: 5 },
  favoriteIntensity: { value: "modérée", count: 4 },
  favoriteSeason: { value: "autumn", count: 5 },
};

beforeEach(() => {
  jest.resetAllMocks();
  setHistory();
  setFavorites();
  stats.mockResolvedValue(exampleStats);
});
afterEach(() => jest.restoreAllMocks());

describe("Journal personnel", () => {
  it("affiche le parfum et sa météo, conserve la suppression d’une entrée", async () => {
    await render(<HistoryScreen />);
    expect(screen.getByText("Votre historique")).toBeTruthy();
    expect(screen.getByText("Un Bois")).toBeTruthy();
    expect(screen.getByLabelText("Un Bois").props.resizeMode).toBe("contain");
    expect(screen.getByText("0 °C")).toBeTruthy();
    expect(screen.getByText("Paris")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Supprimer Un Bois de l’historique"));
    expect(removeEntry).toHaveBeenCalledWith(71);
  });

  it("garde la confirmation avant effacement complet", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    await render(<HistoryScreen />);
    await fireEvent.press(screen.getByLabelText("Tout effacer"));
    expect(clearAll).not.toHaveBeenCalled();
    const [, message, buttons] = alert.mock.calls[0];
    expect(message).toContain("irréversible");
    expect(buttons?.find(button => button.text === "Annuler")?.style).toBe("cancel");
    buttons?.find(button => button.text === "Effacer")?.onPress?.();
    expect(clearAll).toHaveBeenCalledTimes(1);
  });

  it("distingue l’état vide et le chargement", async () => {
    setHistory([], true);
    const result = await render(<HistoryScreen />);
    expect(screen.getByText("Chargement de l’historique…")).toBeTruthy();
    setHistory([]);
    await result.rerender(<HistoryScreen />);
    expect(screen.getByText("Aucun historique")).toBeTruthy();
    expect(screen.queryByLabelText("Tout effacer")).toBeNull();
    await fireEvent.press(screen.getByText("Explorer les parfums"));
    expect(mockPush).toHaveBeenCalledWith("/catalog");
  });
});

describe("Favoris", () => {
  it("ouvre une fiche et conserve le bouton de retrait des favoris", async () => {
    await render(<FavoritesScreen />);
    expect(screen.getByText("Vos favoris")).toBeTruthy();
    expect(screen.getByText("1 parfum enregistré")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Voir Un Bois"));
    expect(mockPush).toHaveBeenCalledWith({ pathname: "/perfume/[id]", params: { id: 21 } });
    mockPush.mockClear();
    const stopPropagation = jest.fn();
    await fireEvent.press(screen.getByLabelText("Retirer des favoris"), { stopPropagation });
    expect(toggle).toHaveBeenCalledWith(21);
    expect(stopPropagation).toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("conserve le nombre de favoris en cas d'erreur catalogue et permet de réessayer", async () => {
    favorites.mockReturnValue({
      favoriteIds: [21], favoritePerfumes: [], loading: false, isFavorite: id => id === 21,
      toggle, catalogError: "offline", refreshCatalog,
    });
    await render(<FavoritesScreen />);
    expect(screen.getByText("1 parfum enregistré")).toBeTruthy();
    expect(screen.getByText("Favoris indisponibles")).toBeTruthy();
    expect(screen.queryByText("Chargement des favoris…")).toBeNull();
    await fireEvent.press(screen.getByText("Réessayer"));
    expect(refreshCatalog).toHaveBeenCalledTimes(1);
  });

  it("distingue le chargement des favoris et l’état réellement vide", async () => {
    setFavorites([], true);
    const result = await render(<FavoritesScreen />);
    expect(screen.getByText("Chargement des favoris…")).toBeTruthy();
    setFavorites([]);
    await result.rerender(<FavoritesScreen />);
    expect(screen.getByText("Aucun favori pour l’instant")).toBeTruthy();
    await fireEvent.press(screen.getByText("Explorer le catalogue"));
    expect(mockPush).toHaveBeenCalledWith("/catalog");
  });
});

describe("Statistiques", () => {
  it("présente les indicateurs existants sans perdre une température à zéro", async () => {
    await render(<StatsScreen />);
    await waitFor(() => expect(screen.getByText("Vos statistiques")).toBeTruthy());
    await waitFor(() => expect(screen.getByText("0 °C")).toBeTruthy());
    expect(screen.getByText("Ports enregistrés")).toBeTruthy();
    expect(screen.getByText("7")).toBeTruthy();
    expect(screen.getByText("Parfum le plus porté")).toBeTruthy();
    expect(screen.getByText("Un Bois")).toBeTruthy();
    expect(screen.getByText("Modérée")).toBeTruthy();
    expect(screen.getByText("Automne")).toBeTruthy();
    expect(screen.getByText("5 ports enregistrés")).toBeTruthy();
  });

  it("ne montre pas de température fictive ni de préférences en l’absence de données", async () => {
    stats.mockResolvedValue({ ...exampleStats, totalWorn: 0, averageTemperature: null });
    await render(<StatsScreen />);
    await waitFor(() => expect(screen.getByText("Pas encore de statistiques")).toBeTruthy());
    expect(screen.queryByText("Température moyenne")).toBeNull();
    expect(screen.queryByText("Parfum le plus porté")).toBeNull();
  });

  it("permet de relancer un chargement en échec", async () => {
    stats.mockRejectedValueOnce(new Error("offline"));
    await render(<StatsScreen />);
    await waitFor(() => expect(screen.getByText("Statistiques indisponibles")).toBeTruthy());
    await fireEvent.press(screen.getByText("Réessayer"));
    await waitFor(() => expect(screen.getByText("Parfum le plus porté")).toBeTruthy());
    expect(stats).toHaveBeenCalledTimes(2);
  });
});
