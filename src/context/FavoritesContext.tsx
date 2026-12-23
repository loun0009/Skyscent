import { createContext, useContext, useState, useEffect, useCallback, useSyncExternalStore, useMemo, ReactNode } from "react";
import { getFavorites, toggleFavorite } from "../services/favoritesService";
import { Perfume } from "../types";
import { catalogCache } from "../services/catalogCache";

interface FavoritesContextType {
  favoriteIds: number[];
  favoritePerfumes: Perfume[];
  isFavorite: (id: number) => boolean;
  toggle: (id: number) => Promise<void>;
  loading: boolean;
  catalogError: string | null;
  refreshCatalog: () => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | null>(null);

export const FavoritesProvider = ({ children }: { children: ReactNode }) => {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const catalog = useSyncExternalStore(catalogCache.subscribe, catalogCache.getSnapshot, catalogCache.getSnapshot);
  const loading = favoritesLoading || (favoriteIds.length > 0 && catalog.loading && catalog.data === null);

  useEffect(() => {
    let active = true;
    // Catalogue data is public and shared with Home and Catalogue; private IDs stay per account.
    void catalogCache.load();
    void getFavorites().then(ids => {
      if (active) setFavoriteIds(ids);
    }).catch(() => {
      // Preserve current state when the private query fails unexpectedly.
    }).finally(() => {
      if (active) setFavoritesLoading(false);
    });
    return () => { active = false; };
  }, []);
  const refreshCatalog = useCallback(() => catalogCache.load(true), []);

  const toggle = async (id: number) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((fid) => fid !== id) : [...prev, id]
    );
    await toggleFavorite(id);
  };

  const isFavorite = (id: number) => favoriteIds.includes(id);

  const favoritePerfumes = useMemo(() => {
    const ids = new Set(favoriteIds);
    return (catalog.data ?? []).filter(p => ids.has(p.id));
  }, [catalog.data, favoriteIds]);

  return (
    <FavoritesContext.Provider
      value={{ favoriteIds, favoritePerfumes, isFavorite, toggle, loading, catalogError: catalog.error, refreshCatalog }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = (): FavoritesContextType => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites doit être utilisé dans un FavoritesProvider");
  }
  return context;
};