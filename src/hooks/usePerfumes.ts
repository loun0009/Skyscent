import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { Perfume, WeatherData } from "../types";
import { catalogCache } from "../services/catalogCache";
import { AppState } from "react-native";
import { useFocusEffect } from "expo-router";
import { getDailyRecommendations, type RecommendedPerfume, type UserPreferences, type Occasion } from "../utils/recommendations";
import { useAuth } from "../context/AuthContext";
import { useCollection } from "../context/CollectionContext";
import { useFavorites } from "../context/FavoritesContext";
import { useHistory } from "../context/HistoryContext";

const EMPTY_CATALOG: Perfume[] = [];

interface UsePerfumesReturn {
  perfumes: Perfume[];
  recommendations: RecommendedPerfume[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  refreshing: boolean;
  stale: boolean;
}

export const usePerfumes = (weather: WeatherData | null, occasion: Occasion = "everyday"): UsePerfumesReturn => {
  const catalog = useSyncExternalStore(catalogCache.subscribe, catalogCache.getSnapshot, catalogCache.getSnapshot);
  const perfumes = catalog.data ?? EMPTY_CATALOG;
  const [recommendations, setRecommendations] = useState<RecommendedPerfume[]>([]);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [recommendationError, setRecommendationError] = useState<string | null>(null);
  const { user } = useAuth();
  const { collection } = useCollection();
  const { favoriteIds } = useFavorites();
  const { history } = useHistory();

  const loadPerfumes = useCallback(() => catalogCache.load(true), []);
  useFocusEffect(useCallback(() => { void catalogCache.load(); }, []));
  useEffect(() => {
    void catalogCache.load();
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") void catalogCache.load();
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!weather || !perfumes.length) {
      setRecommendations([]);
      setRecommendationLoading(false);
      return;
    }
    let active = true;
    setRecommendationLoading(true);
    setRecommendationError(null);
    const mappedGender = user?.gender === "homme" ? "masculin" : user?.gender === "femme" ? "féminin" : null;
    const prefs: UserPreferences = {
      userId: user?.id,
      gender: mappedGender,
      preferredIntensity: user?.preferred_intensity ?? null,
      preferredSeason: user?.preferred_season ?? null,
      collectionIds: collection.map(p => p.id),
      favoriteIds,
      occasion,
    };
    getDailyRecommendations(weather, perfumes, prefs)
      .then(result => { if (active) setRecommendations(result); })
      .catch(() => { if (active) { setRecommendations([]); setRecommendationError("Impossible de calculer les recommandations."); } })
      .finally(() => { if (active) setRecommendationLoading(false); });
    return () => { active = false; };
  }, [weather, perfumes, user?.id, user?.gender, user?.preferred_intensity, user?.preferred_season, collection, favoriteIds, history, occasion]);

  return {
    perfumes, recommendations,
    loading: (catalog.loading && catalog.data === null) || recommendationLoading,
    error: (catalog.data === null ? catalog.error : null) ?? recommendationError,
    refreshing: catalog.loading && catalog.data !== null,
    stale: catalog.data !== null && catalog.error !== null,
    refresh: loadPerfumes,
  };
};
