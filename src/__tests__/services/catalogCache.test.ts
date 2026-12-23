import { createCatalogCache } from "../../services/catalogCache";
import type { Perfume } from "../../types";

jest.mock("../../services/perfumesApi", () => ({ fetchPerfumes: jest.fn() }));
const first = [{ id: 1 }] as Perfume[];
const second = [{ id: 2 }] as Perfume[];

describe("Catalogue partagé", () => {
  it("mutualise les requêtes simultanées et notifie tous les écrans", async () => {
    let resolve!: (value: Perfume[]) => void;
    const fetchCatalog = jest.fn(() => new Promise<Perfume[]>(res => { resolve = res; }));
    const cache = createCatalogCache(fetchCatalog);
    const home = jest.fn(); const catalog = jest.fn();
    const unsubscribe = cache.subscribe(home); cache.subscribe(catalog);
    const a = cache.load(); const b = cache.load();
    expect(a).toBe(b);
    await Promise.resolve();
    expect(fetchCatalog).toHaveBeenCalledTimes(1);
    resolve(first); await a;
    expect(cache.getSnapshot().data).toEqual(first);
    expect(home).toHaveBeenCalledTimes(2);
    expect(catalog).toHaveBeenCalledTimes(2);
    unsubscribe();
  });
  it("réutilise le résultat frais et le recharge après expiration ou action manuelle", async () => {
    let time = 0;
    const fetchCatalog = jest.fn().mockResolvedValue(first);
    const cache = createCatalogCache(fetchCatalog, 100, () => time);
    await cache.load(); await cache.load();
    expect(fetchCatalog).toHaveBeenCalledTimes(1);
    time = 100;
    await cache.load(); await cache.load(true);
    expect(fetchCatalog).toHaveBeenCalledTimes(3);
  });
  it("conserve le dernier catalogue valide lors d'une erreur réseau", async () => {
    const fetchCatalog = jest.fn().mockResolvedValueOnce(first)
      .mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(second);
    const cache = createCatalogCache(fetchCatalog);
    await cache.load(); await cache.load(true);
    expect(cache.getSnapshot()).toMatchObject({ data: first, loading: false, error: expect.any(String) });
    await cache.load(true);
    expect(cache.getSnapshot()).toMatchObject({ data: second, error: null });
  });
  it("permet de réessayer après un premier échec", async () => {
    const fetchCatalog = jest.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(first);
    const cache = createCatalogCache(fetchCatalog);
    await cache.load();
    expect(cache.getSnapshot()).toMatchObject({ data: null, loading: false, error: expect.any(String) });
    await cache.load();
    expect(cache.getSnapshot()).toMatchObject({ data: first, error: null });
  });
});
