import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { PerfumeCard } from "../../components/perfumeCard";
import type { Perfume } from "../../types";

jest.mock("@expo/vector-icons", () => ({ Ionicons: () => null }));
jest.mock("../../theme", () => {
  const actual = jest.requireActual("../../theme");
  return { ...actual, useAppTheme: () => actual.darkTheme };
});

const perfume: Perfume = {
  id: 1, name: "Test", brand: "Maison", description: "Description",
  notes: ["bergamote", "ambre", "iris", "musc"], intensity: "modérée",
  gender: "mixte", season: ["spring"], temp_min: 5, temp_max: 25,
  weather_conditions: ["clouds"], image_url: null,
};

const recommendation = {
  weatherScore: 85, rankingScore: 90,
  reasons: ["Température idéale", "Conditions météo adaptées", "Dans tes favoris", "Ta saison préférée"],
};

describe("Carte parfum", () => {
  it("présente deux raisons pertinentes puis permet d'afficher et de replier les autres", async () => {
    await render(<PerfumeCard perfume={perfume} onPress={jest.fn()} recommendation={recommendation} />);
    expect(screen.getByText("Température idéale")).toBeTruthy();
    expect(screen.getByText("Dans tes favoris")).toBeTruthy();
    expect(screen.queryByText("Ta saison préférée")).toBeNull();
    await fireEvent.press(screen.getByText("+2 raisons"), { stopPropagation: jest.fn() });
    expect(screen.getByText("Ta saison préférée")).toBeTruthy();
    await fireEvent.press(screen.getByText("Voir moins"), { stopPropagation: jest.fn() });
    expect(screen.queryByText("Ta saison préférée")).toBeNull();
  });

  it("conserve l'accès à la fiche et le bouton favori", async () => {
    const onPress = jest.fn();
    const onToggleFavorite = jest.fn();
    await render(<PerfumeCard perfume={perfume} onPress={onPress} onToggleFavorite={onToggleFavorite} />);
    await fireEvent.press(screen.getByLabelText("Voir Test"));
    expect(onPress).toHaveBeenCalledWith(perfume);
    onPress.mockClear();
    const stopPropagation = jest.fn();
    await fireEvent.press(screen.getByLabelText("Ajouter aux favoris"), { stopPropagation });
    expect(onToggleFavorite).toHaveBeenCalledWith(1);
    expect(stopPropagation).toHaveBeenCalled();
    expect(onPress).not.toHaveBeenCalled();
  });

  it("affiche chaque note une seule fois et compte uniquement les notes distinctes", async () => {
    const duplicateNotesPerfume = { ...perfume, notes: ["bergamote", "bergamote", " Ambre ", "ambre", "iris", "musc"] };
    await render(<PerfumeCard perfume={duplicateNotesPerfume} onPress={jest.fn()} />);
    expect(screen.getAllByText("bergamote")).toHaveLength(1);
    expect(screen.getByText("Ambre")).toBeTruthy();
    expect(screen.getByText("iris")).toBeTruthy();
    expect(screen.getByText("+1")).toBeTruthy();
  });

  it("conserve un cadre d'image neutre dans le thème sombre", async () => {
    await render(<PerfumeCard perfume={perfume} onPress={jest.fn()} />);
    const image = screen.getByLabelText("Test");
    expect(image.props.resizeMode).toBe("contain");
    expect(screen.getByText("Description")).toBeTruthy();
  });
});
