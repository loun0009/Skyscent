import type { Perfume, Season, WeatherData } from "../types";

export type Occasion = "everyday" | "work" | "sport" | "evening";

export interface UserPreferences {
  userId?: string | null;
  gender: "masculin" | "féminin" | null;
  preferredIntensity: Perfume["intensity"] | null;
  preferredSeason: Season | null;
  collectionIds: number[];
  favoriteIds?: number[];
  occasion?: Occasion;
}

export interface WeatherCompatibility {
  score: number;
  eligible: boolean;
  reasons: string[];
}

export interface RecommendationDetails {
  weatherScore: number;
  rankingScore: number;
  reasons: string[];
}

export type RecommendedPerfume = Perfume & { recommendation: RecommendationDetails };

// This is a rule-based estimate, not a measured perfume performance probability.
const thermalSeason = (temp: number): Season => {
  if (temp <= 5) return "winter";
  if (temp <= 14) return "autumn";
  if (temp <= 22) return "spring";
  return "summer";
};

const normalize = (value: string) => value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// OpenWeather groups drizzle and thunderstorms under rainy conditions for our
// editorial catalogue; fog shares the mist category. Unknown conditions stay distinct.
const weatherFamily = (value: string): string => {
  const key = normalize(value);
  if (key === "drizzle" || key === "thunderstorm") return "rain";
  if (key === "fog") return "mist";
  return key;
};

export function getWeatherCompatibility(weather: WeatherData, perfume: Perfume): WeatherCompatibility {
  const temperature = weather.temperature;
  if (![temperature, perfume.temp_min, perfume.temp_max].every(Number.isFinite) || perfume.temp_min > perfume.temp_max) {
    return { score: 0, eligible: false, reasons: ["Plage de température indisponible"] };
  }
  const gap = Math.max(perfume.temp_min - temperature, temperature - perfume.temp_max, 0);
  // Weather dominates: 70 temperature, 15 conditions, 10 thermal season, 5 intensity.
  let score = Math.max(0, 70 - gap * 12);
  const reasons = [gap === 0
    ? `${temperature} °C, dans la plage idéale`
    : `${temperature} °C, en dehors de la plage idéale`];
  if (perfume.weather_conditions?.some((condition) => weatherFamily(condition) === weatherFamily(weather.condition))) {
    score += 15;
    reasons.push("Conditions météo adaptées");
  }
  if (perfume.season?.includes(thermalSeason(temperature))) {
    score += 10;
    reasons.push("Saison thermique adaptée");
  }
  // Conservative heuristic: richer/intense scents may feel heavier in hot, humid conditions.
  const hotHumid = Math.max(temperature, weather.feelsLike) >= 26 && weather.humidity >= 65;
  if (hotHumid) {
    if (perfume.intensity === "légère") {
      score += 5;
      reasons.push("Intensité légère pour la chaleur humide");
    } else if (perfume.intensity === "modérée") {
      score += 2;
    } else {
      score -= 7;
      reasons.push("Intensité forte par chaleur humide");
    }
  } else {
    score += 5;
  }
  return { score: Math.round(Math.max(0, Math.min(100, score))), eligible: gap <= 5 && score >= 45, reasons };
}

function dailyTieKey(id: number, seed: string): number {
  let hash = 2166136261;
  for (const char of `${seed}:${id}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

export function rankRecommendations(
  weather: WeatherData,
  perfumes: Perfume[],
  prefs: UserPreferences,
  recentlyWorn: ReadonlySet<number>,
  recentlyShown: ReadonlySet<number>,
  seed: string,
  limit = 15,
): RecommendedPerfume[] {
  const collection = new Set(prefs.collectionIds);
  const favorites = new Set(prefs.favoriteIds ?? []);
  const favoriteNotes = new Set(perfumes.flatMap(p => favorites.has(p.id) ? (p.notes ?? []).map(normalize) : []));
  const ranked: RecommendedPerfume[] = [];

  for (const perfume of perfumes) {
    if (prefs.gender && perfume.gender !== prefs.gender && perfume.gender !== "mixte") continue;
    const weatherMatch = getWeatherCompatibility(weather, perfume);
    // Personal preferences cannot rescue a fragrance that is clearly weather-incompatible.
    if (!weatherMatch.eligible) continue;

    const reasons = [...weatherMatch.reasons];
    let rankingScore = weatherMatch.score;
    const add = (points: number, reason: string) => { rankingScore += points; reasons.push(reason); };
    if (perfume.intensity === prefs.preferredIntensity) add(6, "Ton intensité préférée");
    if (prefs.preferredSeason && perfume.season?.includes(prefs.preferredSeason)) add(3, "Ta saison préférée");
    if (collection.has(perfume.id)) add(6, "Déjà dans ta collection");
    if (favorites.has(perfume.id)) add(5, "Dans tes favoris");
    else if (perfume.notes?.some(note => favoriteNotes.has(normalize(note)))) add(4, "Notes proches de tes favoris");
    if (prefs.occasion === "work" && perfume.intensity !== "intense") add(5, "Intensité adaptée au travail");
    if (prefs.occasion === "sport" && perfume.intensity === "légère") add(5, "Intensité discrète pour le sport");
    if (prefs.occasion === "evening" && perfume.intensity !== "légère") add(5, "Intensité adaptée à une soirée");
    if (recentlyWorn.has(perfume.id)) add(-8, "Déjà porté récemment");
    if (recentlyShown.has(perfume.id)) rankingScore -= 3;
    ranked.push({ ...perfume, recommendation: { weatherScore: weatherMatch.score, rankingScore, reasons } });
  }

  return ranked
    .sort((a, b) => b.recommendation.rankingScore - a.recommendation.rankingScore
      || dailyTieKey(a.id, seed) - dailyTieKey(b.id, seed) || a.id - b.id)
    .slice(0, limit);
}
