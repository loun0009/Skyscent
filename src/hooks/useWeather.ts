import { isDemoMode } from "../demo/mode";
import { demoWeather } from "../demo/demoData";
import { useEffect, useSyncExternalStore } from "react";
import * as Location from "expo-location";
import { AppState } from "react-native";
import type { WeatherData } from "../types";
import { fetchWeather, weatherCityLabel, type WeatherCity } from "../services/weatherApi";

export type WeatherSource = { type: "gps" } | { type: "city"; city: WeatherCity };

interface WeatherState {
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
  source: WeatherSource;
}

interface UseWeatherReturn extends WeatherState {
  refresh: () => Promise<void>;
  useGPS: () => Promise<void>;
  selectCity: (city: WeatherCity) => Promise<void>;
}

const GPS_SOURCE: WeatherSource = { type: "gps" };
const WEATHER_TTL_MS = 10 * 60 * 1000;

// Shared in memory: home, fragrance details and settings use the same explicit city
// selection during this app session and do not request GPS for each mounted screen.
export function createWeatherStore() {
  let sessionVersion = 0;
  let state = { weather: null, loading: true, error: null, source: GPS_SOURCE, sessionVersion } as WeatherState & { sessionVersion: number };
  let started = false;
  let lastSuccessfulAt: number | null = null;
  let request = 0;
  const listeners = new Set<() => void>();

  function publish(next: WeatherState) {
    state = { ...next, sessionVersion };
    listeners.forEach(listener => listener());
  }

  function publishWeather(source: WeatherSource, weather: WeatherData) {
    lastSuccessfulAt = Date.now();
    publish({ source, weather, error: null, loading: false });
  }

  async function load(source: WeatherSource) {
    started = true;
    const id = ++request;
    const isCurrent = () => request === id;
    // Never use the previous city's weather for a new selection, even while loading.
    publish({ source, weather: null, error: null, loading: true });

    try {
      if (source.type === "city") {
        const { city } = source;
        const data = await fetchWeather(city.latitude, city.longitude);
        if (isCurrent()) publishWeather(source, { ...data, city: weatherCityLabel(city) });
      } else {
        if (isDemoMode) {
          if (isCurrent()) publishWeather(source, demoWeather());
          return;
        }
        const permission = await Location.requestForegroundPermissionsAsync();
        if (!isCurrent()) return;
        if (permission.status !== "granted") {
          publish({ source, weather: null, loading: false, error: permission.canAskAgain === false
            ? "Localisation refusée. Choisissez une ville ou autorisez la localisation dans les réglages du téléphone."
            : "Localisation refusée. Choisissez une ville pour obtenir sa météo." });
          return;
        }
        const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (!isCurrent()) return;
        const data = await fetchWeather(position.coords.latitude, position.coords.longitude);
        if (isCurrent()) publishWeather(source, data);
      }
    } catch {
      if (isCurrent()) publish({ source, weather: null, loading: false, error: source.type === "city"
        ? "Impossible de charger la météo de cette ville. Réessayez ou choisissez une autre ville."
        : "Impossible de récupérer votre position ou sa météo. Réessayez ou choisissez une ville." });
    }
  }

  const useGPS = () => load(GPS_SOURCE);
  async function refreshIfStale(now = Date.now()) {
    // Don't automatically retry errors (especially a denied GPS permission).
    // load() publishes loading synchronously, deduplicating simultaneous screen listeners.
    if (!state.loading && state.weather && lastSuccessfulAt !== null && now - lastSuccessfulAt >= WEATHER_TTL_MS) {
      await load(state.source);
    }
  }
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    ensureLoaded: async () => { if (!started) await useGPS(); else await refreshIfStale(); },
    refreshIfStale,
    useGPS,
    selectCity: (city: WeatherCity) => load({ type: "city", city }),
    refresh: () => load(state.source),
    reset() {
      request += 1;
      sessionVersion += 1;
      started = false;
      lastSuccessfulAt = null;
      publish({ source: GPS_SOURCE, weather: null, error: null, loading: true });
    },
  };
}

const weatherStore = createWeatherStore();

export function resetWeatherSession() { weatherStore.reset(); }

export function useWeather(): UseWeatherReturn {
  const snapshot = useSyncExternalStore(weatherStore.subscribe, weatherStore.getSnapshot, weatherStore.getSnapshot);
  useEffect(() => { void weatherStore.ensureLoaded(); }, [snapshot.sessionVersion]);
  useEffect(() => {
    const listener = AppState.addEventListener("change", next => {
      if (next === "active") void weatherStore.refreshIfStale();
    });
    return () => listener.remove();
  }, []);
  return {
    source: snapshot.source,
    weather: snapshot.weather,
    loading: snapshot.loading,
    error: snapshot.error,
    useGPS: weatherStore.useGPS,
    selectCity: weatherStore.selectCity,
    refresh: weatherStore.refresh,
  };
}
