import React from "react";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import { AuthProvider, useAuth } from "../../context/AuthContext";
import { FavoritesProvider, useFavorites } from "../../context/FavoritesContext";
import { CollectionProvider, useCollection } from "../../context/CollectionContext";
import { HistoryProvider, useHistory } from "../../context/HistoryContext";
import { useWeather } from "../../hooks/useWeather";
import { useNotifications } from "../../hooks/useNotifications";
import { fetchPerfumes, fetchPerfumeById } from "../../services/perfumesApi";
import { getUserStats } from "../../services/statsService";
import { getDailyRecommendations } from "../../utils/recommendations";
import { getReviewsForPerfume, upsertReview, getUserReview } from "../../services/reviewsService";
import { submitPerfumeRequest } from "../../services/perfumeRequestService";
import { searchWeatherCities } from "../../services/weatherApi";
import { supabase } from "../../services/supabaseClient";
import * as Location from "expo-location";
import { requestNotificationPermission, scheduleNotification } from "../../services/notificationsService";

jest.mock("../../demo/mode", () => ({ isDemoMode: true }));
jest.mock("../../services/supabaseClient", () => ({
  supabase: { from: jest.fn(() => { throw new Error("Live database must never be reached in demo"); }),
    auth: { getUser: jest.fn(() => { throw new Error("Live auth must never be reached in demo"); }),
      getSession: jest.fn(() => { throw new Error("Live session must never be read in demo"); }),
      onAuthStateChange: jest.fn(() => { throw new Error("Live auth listener must never be started in demo"); }) } },
}));
jest.mock("expo-location", () => ({ requestForegroundPermissionsAsync: jest.fn(), getCurrentPositionAsync: jest.fn(), Accuracy: { Balanced: 1 } }));
jest.mock("../../services/notificationsService", () => ({ requestNotificationPermission: jest.fn(), scheduleNotification: jest.fn(), cancelDailyNotification: jest.fn(), getScheduledNotifications: jest.fn() }));

const providers = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider><FavoritesProvider><HistoryProvider><CollectionProvider>{children}</CollectionProvider></HistoryProvider></FavoritesProvider></AuthProvider>
);

it("affiche un compte fictif déjà renseigné et permet les interactions locales sans écrire en base", async () => {
  const { result } = await renderHook(() => ({ auth: useAuth(), favorites: useFavorites(), history: useHistory(), collection: useCollection() }), { wrapper: providers });
  await waitFor(() => {
    expect(result.current.favorites.favoritePerfumes.length).toBeGreaterThan(0);
    expect(result.current.history.history.length).toBeGreaterThan(0);
    expect(result.current.collection.collection.length).toBeGreaterThan(0);
  });
  expect(result.current.auth.user?.email).toBe("demo@skyscent.invalid");
  expect(result.current.auth.user?.onboarding_completed).toBe(true);
  const catalog = await fetchPerfumes();
  expect(catalog).toHaveLength(18);
  const item = catalog.find(p => !result.current.favorites.favoriteIds.includes(p.id))!;
  await act(async () => { await result.current.favorites.toggle(item.id); });
  expect(result.current.favorites.isFavorite(item.id)).toBe(true);
  const toWear = catalog.find(p => !result.current.history.checkWornToday(p.id))!;
  const before = await getUserStats();
  await act(async () => { expect(await result.current.history.addEntry(toWear.id, 0, "Snow", "Démo")).toBe(true); });
  expect((await getUserStats()).totalWorn).toBe(before.totalWorn + 1);
  const found = result.current.history.history.find(e => e.perfume_id === toWear.id && e.city === "Démo")!;
  await act(async () => { await result.current.history.removeEntry(found.id); });
  expect((await getUserStats()).totalWorn).toBe(before.totalWorn);
  await act(async () => { await result.current.auth.updateUserProfile({ first_name: "Test local" }); });
  expect(result.current.auth.user?.first_name).toBe("Test local");
  expect(await fetchPerfumeById(item.id)).toMatchObject({ name: item.name });
  expect(supabase.from).not.toHaveBeenCalled();
  expect(supabase.auth.onAuthStateChange).not.toHaveBeenCalled();
  expect(supabase.auth.getSession).not.toHaveBeenCalled();
  expect(supabase.auth.getUser).not.toHaveBeenCalled();
});

it("simule météo et recommandations, avis, demandes et rappel sans appels externes", async () => {
  const { result } = await renderHook(() => ({ weather: useWeather(), notifications: useNotifications() }));
  await waitFor(() => expect(result.current.weather.weather?.city).toContain("Paris"));
  expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  const cities = await searchWeatherCities("Marseille");
  await act(async () => { await result.current.weather.selectCity(cities[0]); });
  expect(result.current.weather.weather?.temperature).toBe(18);
  const perfumes = await fetchPerfumes();
  const recommendations = await getDailyRecommendations(result.current.weather.weather!, perfumes, {
    userId: "skyscent-demo-local", gender: null, preferredIntensity: null, preferredSeason: null, collectionIds: [],
  });
  expect(recommendations.length).toBeGreaterThan(0);
  expect(await getReviewsForPerfume(9001)).toHaveLength(2);
  expect(await upsertReview(9001, 4, "Essai local")).toBe(true);
  expect(await getUserReview(9001)).toMatchObject({ rating: 4, comment: "Essai local" });
  expect(await submitPerfumeRequest({ name: "Essai absent", brand: "Marque démo", note: "" })).toEqual({ status: "created" });
  expect(await submitPerfumeRequest({ name: "essai absent", brand: "MARQUE DÉMO", note: "" })).toEqual({ status: "duplicate" });
  await waitFor(() => expect(result.current.notifications.loading).toBe(false));
  await act(async () => { await result.current.notifications.disableNotifications(); });
  expect(result.current.notifications.isScheduled).toBe(false);
  await act(async () => { await result.current.notifications.enableNotifications(9, 15, perfumes[0]); });
  expect(result.current.notifications.settings).toEqual({ enabled: true, hour: 9, minute: 15 });
  expect(requestNotificationPermission).not.toHaveBeenCalled();
  expect(scheduleNotification).not.toHaveBeenCalled();
  expect(supabase.from).not.toHaveBeenCalled();
});
