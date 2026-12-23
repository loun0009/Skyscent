import React from "react";
import { renderHook, waitFor, act } from "@testing-library/react-native";
import { FavoritesProvider, useFavorites } from "../../context/FavoritesContext";
import { getFavorites } from "../../services/favoritesService";
import { fetchPerfumes } from "../../services/perfumesApi";
import { catalogCache } from "../../services/catalogCache";
import type { Perfume } from "../../types";

jest.mock("../../services/favoritesService", () => ({ getFavorites: jest.fn(), toggleFavorite: jest.fn() }));
jest.mock("../../services/perfumesApi", () => ({ fetchPerfumes: jest.fn() }));

it("réutilise le catalogue public déjà demandé, et conserve les favoris filtrés par compte", async () => {
  const first = { id: 1, name: "Premier" } as Perfume;
  const second = { id: 2, name: "Second" } as Perfume;
  jest.mocked(getFavorites).mockResolvedValue([2]);
  let resolve!: (value: Perfume[]) => void;
  jest.mocked(fetchPerfumes).mockImplementationOnce(() => new Promise<Perfume[]>(done => { resolve = done; }));
  const pending = catalogCache.load();
  const { result } = await renderHook(useFavorites, { wrapper: FavoritesProvider });
  await act(async () => { resolve([first, second]); await pending; });
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(fetchPerfumes).toHaveBeenCalledTimes(1);
  expect(result.current.favoriteIds).toEqual([2]);
  expect(result.current.favoritePerfumes).toEqual([second]);
  jest.mocked(fetchPerfumes).mockRejectedValueOnce(new Error("offline"));
  await act(async () => { await result.current.refreshCatalog(); });
  expect(result.current.favoritePerfumes).toEqual([second]);
  expect(result.current.catalogError).not.toBeNull();
});
