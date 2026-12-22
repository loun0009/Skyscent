import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getDailyRecommendations, localDayKey } from "../../utils/recommendations";
import { getWeatherCompatibility, rankRecommendations, type UserPreferences } from "../../utils/recommendationScoring";
import { Perfume, WeatherData } from "../../types";
import { supabase } from "../../services/supabaseClient";

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(), setItem: jest.fn(),
}));
jest.mock("../../services/supabaseClient", () => ({
  supabase: { from: jest.fn() },
}));

const base: Perfume = {
  id: 1, name: "Citrus", brand: "Test", description: "",
  notes: ["bergamote"], intensity: "légère", gender: "mixte",
  season: ["summer"], temp_min: 18, temp_max: 35, weather_conditions: ["clear"], image_url: null,
};
const light = base;
const intense: Perfume = { ...base, id: 2, name: "Amber", notes: ["ambre"], intensity: "intense" };
const citrus2: Perfume = { ...base, id: 3, name: "Neroli" };
const winter: Perfume = { ...base, id: 4, name: "Hiver", temp_min: 0, temp_max: 12, season: ["winter", "autumn"], weather_conditions: ["rain"], intensity: "intense" };
const hot: WeatherData = { temperature: 28, feelsLike: 30, humidity: 80, condition: "Clear", city: "Paris", description: "Soleil", icon: "" };
const cold = { ...hot, temperature: 8, feelsLike: 6, condition: "Rain" };
const prefs: UserPreferences = { gender: null, preferredIntensity: null, preferredSeason: null, collectionIds: [] };
const empty = new Set<number>();
const rank = (weather: WeatherData, perfumes: Perfume[], preferences = prefs, worn = empty, shown = empty) =>
  rankRecommendations(weather, perfumes, preferences, worn, shown, "2026-06-01");

describe("Scoring et classement", () => {
  it("applique les 15 points météo avec la colonne Supabase weather_conditions", () => {
    const matched = getWeatherCompatibility(hot, light);
    const unmatched = getWeatherCompatibility({ ...hot, condition: "Rain" }, light);
    expect(matched.score - unmatched.score).toBe(15);
    expect(matched.reasons).toContain("Conditions météo adaptées");
    expect(unmatched.reasons).not.toContain("Conditions météo adaptées");
  });

  it.each(["Drizzle", "Thunderstorm"])("associe %s aux conditions pluvieuses", condition => {
    const rainy = { ...light, weather_conditions: ["rain"] };
    const reference = getWeatherCompatibility({ ...hot, condition: "Rain" }, rainy);
    const aliased = getWeatherCompatibility({ ...hot, condition }, rainy);
    expect(aliased.score).toBe(reference.score);
    expect(aliased.reasons).toContain("Conditions météo adaptées");
  });

  it("associe le brouillard à la brume sans assimiler la poussière à la pluie", () => {
    const misty = { ...light, weather_conditions: ["mist"] };
    expect(getWeatherCompatibility({ ...hot, condition: "Fog" }, misty).score)
      .toBe(getWeatherCompatibility({ ...hot, condition: "Mist" }, misty).score);
    const rainy = { ...light, weather_conditions: ["rain"] };
    expect(getWeatherCompatibility({ ...hot, condition: "Dust" }, rainy).reasons)
      .not.toContain("Conditions météo adaptées");
  });

  it("est transparent à la limite de la plage de température et exclut au-delà", () => {
    const extreme = { ...hot, temperature: 39, feelsLike: 41, humidity: 40 };
    const near = getWeatherCompatibility(extreme, { ...light, weather_conditions: ["clear"] });
    const outside = getWeatherCompatibility({ ...extreme, temperature: 41 }, light);
    expect(near.eligible).toBe(true);
    expect(near.reasons).toContain("39 °C, en dehors de la plage idéale");
    expect(outside.eligible).toBe(false);
  });

  it.each(["work", "sport"] as const)("favorise un parfum discret par chaleur humide (%s)", occasion => {
    expect(rank(hot, [intense, light], { ...prefs, occasion })[0].id).toBe(light.id);
  });

  it("privilégie une intensité légère quand il fait chaud et humide", () => {
    const results = rank(hot, [intense, light]);
    expect(results.map(x => x.id)).toEqual([1, 2]);
    expect(results[0].recommendation.reasons).toContain("Intensité légère pour la chaleur humide");
    expect(getWeatherCompatibility(hot, intense).score).toBeLessThan(getWeatherCompatibility({ ...hot, humidity: 40 }, intense).score);
  });

  it("écarte un parfum hors plage malgré les préférences", () => {
    expect(rank(hot, [winter], { ...prefs, collectionIds: [4], favoriteIds: [4], occasion: "evening" })).toEqual([]);
    expect(rank(cold, [light, winter]).map(p => p.id)).toEqual([4]);
  });

  it("rejette une plage de température invalide", () => {
    expect(rank(hot, [{ ...light, temp_min: 35, temp_max: 18 }])).toEqual([]);
  });

  it("applique le filtre genre sans exclure les parfums mixtes", () => {
    const feminine: Perfume = { ...base, id: 5, gender: "féminin" };
    expect(rank(hot, [feminine, light], { ...prefs, gender: "masculin" }).map(p => p.id)).toEqual([1]);
  });

  it("personnalise selon les favoris et la collection, avec une raison explicite", () => {
    const results = rank(hot, [light, citrus2], { ...prefs, collectionIds: [3], favoriteIds: [1] });
    expect(results[0].id).toBe(3);
    expect(results[0].recommendation.reasons).toContain("Notes proches de tes favoris");
    expect(results[0].recommendation.reasons).toContain("Déjà dans ta collection");
  });

  it("tient compte de l’occasion sans modifier le score météo", () => {
    const dry = { ...hot, humidity: 40 };
    const evening = rank(dry, [light, intense], { ...prefs, occasion: "evening" });
    expect(evening[0].id).toBe(2);
    expect(evening[0].recommendation.reasons).toContain("Intensité adaptée à une soirée");
    expect(evening[0].recommendation.weatherScore).toBe(getWeatherCompatibility(dry, intense).score);
  });

  it("pénalise les parfums portés ou suggérés récemment", () => {
    expect(rank(hot, [light, citrus2], prefs, new Set([1]))[0].id).toBe(3);
    expect(rank(hot, [light, citrus2], prefs, empty, new Set([3]))[0].id).toBe(1);
  });

  it("trie par score, limite à quinze et stabilise les égalités", () => {
    const perfumes = Array.from({ length: 20 }, (_, i) => ({ ...base, id: i + 1 }));
    const first = rank(hot, perfumes);
    expect(first).toHaveLength(15);
    expect(rank(hot, [...perfumes].reverse()).map(p => p.id)).toEqual(first.map(p => p.id));
    expect(first.every((p, i) => !i || first[i - 1].recommendation.rankingScore >= p.recommendation.rankingScore)).toBe(true);
    expect(rank(hot, [])).toEqual([]);
  });
});

describe("Recommandations quotidiennes", () => {
  const storage = new Map<string, string>();
  beforeEach(() => {
    storage.clear();
    jest.clearAllMocks();
    jest.mocked(AsyncStorage.getItem).mockImplementation(async key => storage.get(key) ?? null);
    jest.mocked(AsyncStorage.setItem).mockImplementation(async (key, value) => { storage.set(key, value); });
  });

  it("recalcule le même jour après un changement de météo", async () => {
    expect((await getDailyRecommendations(hot, [light, winter], prefs))[0].id).toBe(1);
    expect((await getDailyRecommendations(cold, [light, winter], prefs))[0].id).toBe(4);
  });

  it("recalcule le même jour après un changement d’occasion ou de collection", async () => {
    const dry = { ...hot, humidity: 40 };
    await getDailyRecommendations(dry, [light, intense], prefs);
    expect((await getDailyRecommendations(dry, [light, intense], { ...prefs, occasion: "evening" }))[0].id).toBe(2);
    expect((await getDailyRecommendations(dry, [light, intense], { ...prefs, collectionIds: [1] }))[0].id).toBe(1);
  });

  it("isole le stockage et filtre l’historique Supabase par utilisateur", async () => {
    const gte = jest.fn(async () => ({ data: [], error: null }));
    const eq = jest.fn((_column: string, _value: string) => ({ gte }));
    const select = jest.fn(() => ({ eq }));
    (supabase.from as unknown as jest.Mock).mockReturnValue({ select });
    await getDailyRecommendations(hot, [light], { ...prefs, userId: "alice" });
    await getDailyRecommendations(hot, [intense], { ...prefs, userId: "bob" });
    expect(eq).toHaveBeenCalledWith("user_id", "alice");
    expect(eq).toHaveBeenCalledWith("user_id", "bob");
    expect(storage.has("recommendations_history_v2_alice")).toBe(true);
    expect(storage.has("recommendations_history_v2_bob")).toBe(true);
    expect(JSON.parse(storage.get("recommendations_history_v2_alice")!)[localDayKey()]).toEqual([1]);
  });

  it("utilise la date civile locale et ne bloque pas quand le stockage échoue", async () => {
    expect(localDayKey(new Date(2026, 11, 22, 23, 55))).toEqual("2026-12-22");
    jest.mocked(AsyncStorage.getItem).mockRejectedValue(new Error("offline"));
    jest.mocked(AsyncStorage.setItem).mockRejectedValue(new Error("offline"));
    expect((await getDailyRecommendations(hot, [light], prefs))[0].id).toBe(1);
  });
});
