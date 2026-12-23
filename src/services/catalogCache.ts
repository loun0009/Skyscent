import { fetchPerfumes } from "./perfumesApi";
import type { Perfume } from "../types";

interface CatalogSnapshot {
  data: Perfume[] | null;
  loading: boolean;
  error: string | null;
  updatedAt: number | null;
}

// Only the public catalogue is shared. No profile, location or private data is cached here.
export function createCatalogCache(fetchCatalog: () => Promise<Perfume[]>, ttlMs = 5 * 60_000, now = Date.now) {
  let snapshot: CatalogSnapshot = { data: null, loading: true, error: null, updatedAt: null };
  let pending: Promise<void> | null = null;
  const listeners = new Set<() => void>();
  const publish = (next: CatalogSnapshot) => {
    snapshot = next;
    listeners.forEach(listener => listener());
  };
  const load = (force = false): Promise<void> => {
    if (pending) return pending;
    if (!force && snapshot.updatedAt !== null && now() - snapshot.updatedAt < ttlMs) return Promise.resolve();
    const request = Promise.resolve().then(fetchCatalog).then(data => {
      publish({ data, loading: false, error: null, updatedAt: now() });
    }).catch(() => {
      // A transient failure must never replace a previously successful catalogue.
      publish({ ...snapshot, loading: false, error: "Impossible de charger les parfums." });
    }).finally(() => { pending = null; });
    pending = request;
    publish({ ...snapshot, loading: true, error: null });
    return request;
  };
  return {
    getSnapshot: () => snapshot,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    load,
  };
}

export const catalogCache = createCatalogCache(fetchPerfumes);
