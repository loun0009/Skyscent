import { WeatherData } from "../types";

const API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
const BASE_URL = process.env.EXPO_PUBLIC_WEATHER_BASE_URL;

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  if (!API_KEY || !BASE_URL) throw new Error("Configuration météo manquante.");
  const params = new URLSearchParams({
    lat: String(lat), lon: String(lon), appid: API_KEY, units: "metric", lang: "fr",
  });
  const response = await fetch(`${BASE_URL.replace(/\/$/, "")}/weather?${params.toString()}`);
  if (!response.ok) throw new Error(`Service météo indisponible (${response.status}).`);
  const data = await response.json();
  if (!data?.main || !data?.weather?.[0]) throw new Error("Réponse météo invalide.");
  return {
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    condition: data.weather[0].main,
    description: data.weather[0].description,
    humidity: data.main.humidity,
    city: data.name,
    icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
  };
}
