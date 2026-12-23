import { isDemoMode } from "../demo/mode";
import { demoData } from "../demo/demoData";
import type { Perfume, WeatherData } from "../types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "../services/supabaseClient";
import { rankRecommendations, type UserPreferences } from "./recommendationScoring";

export type { UserPreferences, RecommendedPerfume, Occasion } from "./recommendationScoring";

const HISTORY_PREFIX = "recommendations_history_v2";
const HISTORY_DAYS = 7;

export function localDayKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function historyKey(userId?: string | null): string {
  return `${HISTORY_PREFIX}_${userId ?? "guest"}`;
}

type History = Record<string, number[]>;

async function loadHistory(userId?: string | null): Promise<History> {
  try {
    const raw = await AsyncStorage.getItem(historyKey(userId));
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([date, ids]) =>
      /^\d{4}-\d{2}-\d{2}$/.test(date) && Array.isArray(ids) && ids.every(Number.isFinite)
    )) as History;
  } catch {
    return {};
  }
}

async function getRecentlyWornIds(userId?: string | null): Promise<Set<number>> {
  if (!userId) return new Set();
  try {
    const since = new Date();
    since.setDate(since.getDate() - HISTORY_DAYS);
    const { data, error } = await supabase
      .from("perfume_history")
      .select("perfume_id")
      .eq("user_id", userId)
      .gte("worn_at", since.toISOString());
    if (error) return new Set();
    return new Set((data ?? []).map((entry) => entry.perfume_id));
  } catch {
    return new Set();
  }
}

export async function getDailyRecommendations(
  weather: WeatherData,
  perfumes: Perfume[],
  prefs: UserPreferences,
) {
  const now = new Date();
  const day = localDayKey(now);
  if (isDemoMode) {
    const recent = now.getTime() - HISTORY_DAYS * 86400_000;
    const worn = new Set(demoData.history().filter(entry => new Date(entry.worn_at).getTime() >= recent).map(entry => entry.perfume_id));
    return rankRecommendations(weather, perfumes, prefs, worn, new Set(), day + ":demo");
  }
  const since = new Date(now);
  since.setDate(since.getDate() - HISTORY_DAYS);
  const earliest = localDayKey(since);
  const [history, worn] = await Promise.all([
    loadHistory(prefs.userId),
    getRecentlyWornIds(prefs.userId),
  ]);
  const shown = new Set(
    Object.entries(history).filter(([date]) => date >= earliest && date < day).flatMap(([, ids]) => ids),
  );
  // Recompute for every input; the history only helps diversify recommendations across days.
  const recommendations = rankRecommendations(weather, perfumes, prefs, worn, shown, `${day}:${prefs.userId ?? "guest"}`);
  if (recommendations.length > 0) {
    try {
      const current = await loadHistory(prefs.userId);
      const recent = Object.fromEntries(Object.entries(current).filter(([date]) => date >= earliest && date <= day));
      recent[day] = recommendations.map(perfume => perfume.id);
      await AsyncStorage.setItem(historyKey(prefs.userId), JSON.stringify(recent));
    } catch {
      // Storage failure must not prevent recommendations.
    }
  }
  return recommendations;
}
