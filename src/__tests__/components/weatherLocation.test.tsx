import React from "react";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react-native";
import * as Location from "expo-location";
import { createWeatherStore, resetWeatherSession, useWeather } from "../../hooks/useWeather";
import { WeatherLocationPicker } from "../../components/WeatherLocationPicker";
import { fetchWeather, searchWeatherCities, type WeatherCity } from "../../services/weatherApi";
import type { WeatherData } from "../../types";

jest.mock("expo-location", () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(), getCurrentPositionAsync: jest.fn(),
}));
jest.mock("../../services/weatherApi", () => ({
  ...jest.requireActual("../../services/weatherApi"),
  fetchWeather: jest.fn(), searchWeatherCities: jest.fn(),
}));
jest.mock("@expo/vector-icons", () => ({ Ionicons: () => null }));
jest.mock("../../theme", () => {
  const actual = jest.requireActual("../../theme");
  return { ...actual, useAppTheme: () => actual.darkTheme };
});

const france: WeatherCity = { name: "Paris", region: "Île-de-France", country: "FR", latitude: 48.85, longitude: 2.35 };
const texas: WeatherCity = { name: "Paris", region: "Texas", country: "US", latitude: 33.66, longitude: -95.55 };
const sample: WeatherData = { temperature: 15, feelsLike: 14, humidity: 65, condition: "Clouds", description: "Nuageux", city: "Nearby", icon: "" };
const permission = (status: "granted" | "denied", canAskAgain = true) => ({ status, canAskAgain } as Awaited<ReturnType<typeof Location.requestForegroundPermissionsAsync>>);
const request = jest.mocked(Location.requestForegroundPermissionsAsync);
const weather = jest.mocked(fetchWeather);
const search = jest.mocked(searchWeatherCities);

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(res => { resolve = res; });
  return { promise, resolve };
}

beforeEach(() => { jest.resetAllMocks(); request.mockResolvedValue(permission("denied", false)); });

describe("Source météo", () => {
  it("offre le choix manuel après refus GPS et actualise cette ville sans permissions", async () => {
    const store = createWeatherStore();
    await store.ensureLoaded();
    expect(store.getSnapshot().error).toContain("Localisation refusée");
    weather.mockResolvedValue(sample);
    await store.selectCity(texas);
    expect(store.getSnapshot()).toMatchObject({ source: { type: "city", city: texas }, weather: { city: "Paris, Texas, US" }, loading: false, error: null });
    await store.refresh();
    expect(weather.mock.calls).toEqual([[texas.latitude, texas.longitude], [texas.latitude, texas.longitude]]);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("ignore une réponse GPS lente ou une ancienne ville lors d'un changement", async () => {
    const store = createWeatherStore();
    const waitingGPS = deferred<Awaited<ReturnType<typeof Location.requestForegroundPermissionsAsync>>>();
    request.mockReturnValueOnce(waitingGPS.promise);
    const gps = store.useGPS();
    const waitingFrance = deferred<WeatherData>();
    weather.mockReturnValueOnce(waitingFrance.promise).mockResolvedValueOnce({ ...sample, temperature: 24 });
    const first = store.selectCity(france);
    await store.selectCity(texas);
    waitingFrance.resolve({ ...sample, temperature: 9 });
    waitingGPS.resolve(permission("granted"));
    await Promise.all([gps, first]);
    expect(store.getSnapshot().weather).toMatchObject({ city: "Paris, Texas, US", temperature: 24 });
    expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
  });

  it("permet de revenir au GPS et ne conserve pas la météo d'une ville en échec", async () => {
    const store = createWeatherStore();
    weather.mockResolvedValueOnce(sample).mockRejectedValueOnce(new Error("offline"));
    await store.selectCity(france);
    await store.selectCity(texas);
    expect(store.getSnapshot()).toMatchObject({ weather: null, error: expect.stringContaining("Réessayez"), source: { type: "city", city: texas } });
    request.mockResolvedValue(permission("granted"));
    jest.mocked(Location.getCurrentPositionAsync).mockResolvedValue({ coords: { latitude: 49, longitude: 3 } } as Awaited<ReturnType<typeof Location.getCurrentPositionAsync>>);
    weather.mockResolvedValue({ ...sample, city: "Reims" });
    await store.useGPS();
    expect(store.getSnapshot()).toMatchObject({ source: { type: "gps" }, weather: { city: "Reims" } });
  });

  it("efface la ville et annule les requêtes à la réinitialisation de session", async () => {
    const store = createWeatherStore();
    const pending = deferred<WeatherData>();
    weather.mockReturnValueOnce(pending.promise);
    const loading = store.selectCity(texas);
    store.reset();
    pending.resolve(sample);
    await loading;
    expect(store.getSnapshot()).toMatchObject({ source: { type: "gps" }, weather: null, error: null });
  });

  it("actualise une météo expirée une seule fois après reprise, sans relancer un GPS refusé", async () => {
    const clock = jest.spyOn(Date, "now").mockReturnValue(100_000);
    try {
      const store = createWeatherStore();
      await store.ensureLoaded();
      await store.refreshIfStale(100_000 + 20 * 60_000);
      expect(request).toHaveBeenCalledTimes(1);
      expect(weather).not.toHaveBeenCalled();
      weather.mockResolvedValue(sample);
      await store.selectCity(france);
      await store.refreshIfStale(100_000 + 5 * 60_000);
      expect(weather).toHaveBeenCalledTimes(1);
      clock.mockReturnValue(100_000 + 11 * 60_000);
      await Promise.all([store.refreshIfStale(), store.refreshIfStale()]);
      expect(weather).toHaveBeenCalledTimes(2);
      expect(weather).toHaveBeenLastCalledWith(france.latitude, france.longitude);
      expect(request).toHaveBeenCalledTimes(1);
    } finally { clock.mockRestore(); }
  });

  it("partage la ville entre les écrans sans une nouvelle demande GPS", async () => {
    resetWeatherSession();
    const first = await renderHook(useWeather);
    await waitFor(() => expect(first.result.current.error).toContain("Localisation refusée"));
    weather.mockResolvedValue(sample);
    await act(async () => { await first.result.current.selectCity(france); });
    const second = await renderHook(useWeather);
    expect(second.result.current.weather?.city).toBe("Paris, Île-de-France, FR");
    expect(request).toHaveBeenCalledTimes(1);
  });
});

describe("Sélecteur de météo", () => {
  it("montre les homonymes, attend un choix explicite et permet le retour au GPS", async () => {
    const select = jest.fn();
    const gps = jest.fn();
    search.mockResolvedValue([france, texas]);
    await render(<WeatherLocationPicker source={{ type: "gps" }} weatherLoading={false}
      weatherError="Localisation refusée" onSelectCity={select} onUseGPS={gps} />);
    await fireEvent.changeText(screen.getByLabelText("Nom de la ville"), "Paris");
    await fireEvent.press(screen.getByLabelText("Rechercher la ville"));
    await waitFor(() => expect(screen.getByLabelText("Choisir Paris, Texas, US")).toBeTruthy());
    expect(select).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText("Choisir Paris, Texas, US"));
    expect(select).toHaveBeenCalledWith(texas);
    await fireEvent.press(screen.getByText("Utiliser le GPS"));
    expect(gps).toHaveBeenCalledTimes(1);
  });

  it("ignore une recherche devenue obsolète quand la saisie change", async () => {
    const pending = deferred<WeatherCity[]>();
    search.mockReturnValueOnce(pending.promise);
    await render(<WeatherLocationPicker source={{ type: "gps" }} weatherLoading={true}
      weatherError={null} onSelectCity={jest.fn()} onUseGPS={jest.fn()} />);
    await fireEvent.press(screen.getByLabelText("Choisir une ville"));
    await fireEvent.changeText(screen.getByLabelText("Nom de la ville"), "Paris");
    await fireEvent.press(screen.getByLabelText("Rechercher la ville"));
    await fireEvent.changeText(screen.getByLabelText("Nom de la ville"), "Lyon");
    await act(async () => { pending.resolve([france]); });
    expect(screen.queryByLabelText("Choisir Paris, Île-de-France, FR")).toBeNull();
  });
});
