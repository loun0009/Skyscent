import { isDemoMode } from "../demo/mode";
import { demoCities, demoWeather } from "../demo/demoData";
import type { WeatherData } from "../types";

const GEOCODING_URL = "https://api.openweathermap.org/geo/1.0/direct";

export interface WeatherCity {
  name: string;
  region?: string;
  country: string;
  latitude: number;
  longitude: number;
}

export function weatherCityLabel(city: WeatherCity): string {
  return [city.name, city.region, city.country].filter(Boolean).join(", ");
}

export function weatherCityKey(city: WeatherCity): string {
  return `${city.latitude}:${city.longitude}:${city.country}`;
}

function validCoordinates(latitude: unknown, longitude: unknown): boolean {
  return typeof latitude === "number" && Number.isFinite(latitude) && Math.abs(latitude) <= 90
    && typeof longitude === "number" && Number.isFinite(longitude) && Math.abs(longitude) <= 180;
}

export async function searchWeatherCities(query: string): Promise<WeatherCity[]> {
  if (isDemoMode) {
    const words = query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[ ,]+/).filter(Boolean);
    if (query.trim().length < 2) return [];
    return demoCities.filter(city => words.every(word => weatherCityLabel(city).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(word)));
  }
  const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
  if (!apiKey) throw new Error("Configuration météo manquante.");
  const name = query.trim();
  if (name.length < 2) return [];
  // The geocoding API returns up to five candidates for an ambiguous city name.
  // Never pick the first one implicitly; weather is fetched by the selected coordinates.
  const params = new URLSearchParams({ q: name, limit: "5", appid: apiKey });
  const response = await fetch(`${GEOCODING_URL}?${params.toString()}`);
  if (!response.ok) throw new Error(`Recherche de ville indisponible (${response.status}).`);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Réponse de recherche invalide.");

  const cities = new Map<string, WeatherCity>();
  for (const candidate of data) {
    if (!candidate || typeof candidate.name !== "string" || !candidate.name.trim()
      || typeof candidate.country !== "string" || !/^[a-z]{2}$/i.test(candidate.country)
      || !validCoordinates(candidate.lat, candidate.lon)) continue;
    const localizedName = candidate.local_names?.fr;
    const city: WeatherCity = {
      name: typeof localizedName === "string" && localizedName.trim() ? localizedName.trim() : candidate.name.trim(),
      country: candidate.country.toUpperCase(),
      region: typeof candidate.state === "string" && candidate.state.trim() ? candidate.state.trim() : undefined,
      latitude: candidate.lat,
      longitude: candidate.lon,
    };
    cities.set(weatherCityKey(city), city);
  }
  return [...cities.values()].slice(0, 5);
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  if (isDemoMode) return demoWeather(lat, lon);
  const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
  const baseUrl = process.env.EXPO_PUBLIC_WEATHER_BASE_URL;
  if (!apiKey || !baseUrl) throw new Error("Configuration météo manquante.");
  if (!validCoordinates(lat, lon)) throw new Error("Coordonnées météo invalides.");
  const params = new URLSearchParams({
    lat: String(lat), lon: String(lon), appid: apiKey, units: "metric", lang: "fr",
  });
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/weather?${params.toString()}`);
  if (!response.ok) throw new Error(`Service météo indisponible (${response.status}).`);
  const data = await response.json();
  const reading = data?.main;
  const current = data?.weather?.[0];
  if (!reading || !current
    || ![reading.temp, reading.feels_like, reading.humidity].every(Number.isFinite)
    || reading.humidity < 0 || reading.humidity > 100
    || typeof current.main !== "string" || !current.main.trim()
    || typeof current.description !== "string"
    || typeof data.name !== "string") {
    throw new Error("Réponse météo invalide.");
  }
  return {
    temperature: Math.round(reading.temp),
    feelsLike: Math.round(reading.feels_like),
    condition: current.main,
    description: current.description,
    humidity: reading.humidity,
    city: data.name,
    icon: typeof current.icon === "string" ? `https://openweathermap.org/img/wn/${current.icon}@2x.png` : "",
  };
}
