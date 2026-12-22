import { useState, useEffect, useCallback } from "react";
import { Perfume, WeatherData } from "../types";
import { fetchPerfumes } from "../services/perfumesApi";
import { getDailyRecommendations, type RecommendedPerfume, type UserPreferences, type Occasion } from "../utils/recommendations";
import { useAuth } from "../context/AuthContext";
import { useCollection } from "../context/CollectionContext";
import { useFavorites } from "../context/FavoritesContext";
import { useHistory } from "../context/HistoryContext";

interface UsePerfumesReturn {
  perfumes: Perfume[];
  recommendations: RecommendedPerfume[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export const usePerfumes = (weather: WeatherData | null, occasion: Occasion = "everyday"): UsePerfumesReturn => {
  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendedPerfume[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [recommendationError, setRecommendationError] = useState<string | null>(null);
  const { user } = useAuth();
  const { collection } = useCollection();
  const { favoriteIds } = useFavorites();
  const { history } = useHistory();

  const loadPerfumes = useCallback(async () => {
    try {
      setCatalogLoading(true);
      setCatalogError(null);
      const data = await fetchPerfumes();
      setPerfumes(data);
    } catch {
      setCatalogError("Impossible de charger les parfums.");
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => { void loadPerfumes(); }, [loadPerfumes]);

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

  return { perfumes, recommendations, loading: catalogLoading || recommendationLoading, error: catalogError ?? recommendationError, refresh: loadPerfumes };
};
