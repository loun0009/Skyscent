import { fetchWeather, searchWeatherCities, weatherCityLabel } from "../../services/weatherApi";

const previousKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
const previousBase = process.env.EXPO_PUBLIC_WEATHER_BASE_URL;
const response = (data: unknown) => ({ ok: true, json: async () => data }) as Response;

describe("Géocodage et météo par coordonnées", () => {
  beforeEach(() => {
    process.env.EXPO_PUBLIC_WEATHER_API_KEY = "test-key-not-valid";
    process.env.EXPO_PUBLIC_WEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5";
  });
  afterEach(() => {
    jest.restoreAllMocks();
    if (previousKey === undefined) delete process.env.EXPO_PUBLIC_WEATHER_API_KEY;
    else process.env.EXPO_PUBLIC_WEATHER_API_KEY = previousKey;
    if (previousBase === undefined) delete process.env.EXPO_PUBLIC_WEATHER_BASE_URL;
    else process.env.EXPO_PUBLIC_WEATHER_BASE_URL = previousBase;
  });

  it("retrouve des homonymes avec leur région et leur pays, sans choix implicite", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(response([
      { name: "Paris", local_names: { fr: "Paris" }, state: "Île-de-France", country: "FR", lat: 48.8566, lon: 2.3522 },
      { name: "Paris", state: "Texas", country: "US", lat: 33.66, lon: -95.55 },
      { name: "Invalid", country: "US", lat: 999, lon: 0 },
    ]));
    const cities = await searchWeatherCities(" Paris ");
    expect(cities).toHaveLength(2);
    expect(cities.map(weatherCityLabel)).toEqual(["Paris, Île-de-France, FR", "Paris, Texas, US"]);
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.pathname).toBe("/geo/1.0/direct");
    expect(url.searchParams.get("q")).toBe("Paris");
    expect(url.searchParams.get("limit")).toBe("5");
    expect(fetchMock).toHaveBeenCalledTimes(1); // no weather request until selection
  });

  it("accepte un pays précisé et un résultat vide", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(response([]));
    expect(await searchWeatherCities("Paris, FR")).toEqual([]);
    expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.get("q")).toBe("Paris, FR");
    expect(await searchWeatherCities(" ")).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("récupère la météo des coordonnées exactes sélectionnées", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(response({
      main: { temp: 19.5, feels_like: 20.5, humidity: 72 },
      weather: [{ main: "Clouds", description: "nuageux", icon: "04d" }],
      name: "Paris",
    }));
    expect(await fetchWeather(33.66, -95.55)).toMatchObject({
      temperature: 20, feelsLike: 21, humidity: 72, city: "Paris",
    });
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.searchParams.get("lat")).toBe("33.66");
    expect(url.searchParams.get("lon")).toBe("-95.55");
    expect(url.searchParams.get("units")).toBe("metric");
  });

  it("refuse les coordonnées ou les données météo invalides", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(response({
      main: { temp: 20, feels_like: 20, humidity: 200 },
      weather: [{ main: "Clear", description: "soleil" }], name: "Paris",
    }));
    await expect(fetchWeather(100, 2)).rejects.toThrow("Coordonnées météo invalides");
    expect(fetchMock).not.toHaveBeenCalled();
    await expect(fetchWeather(48.8, 2.3)).rejects.toThrow("Réponse météo invalide");
  });
});
