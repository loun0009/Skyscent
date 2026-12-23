import { fetchPerfumes } from "../../services/perfumesApi";
import { supabase } from "../../services/supabaseClient";

jest.mock("../../services/supabaseClient", () => ({ supabase: { from: jest.fn() } }));

describe("Chargement du catalogue", () => {
  it("récupère toutes les pages malgré une limite de lignes côté serveur", async () => {
    const range = jest.fn()
      .mockResolvedValueOnce({ data: [{ id: 1 }, { id: 2 }], count: 3, error: null })
      .mockResolvedValueOnce({ data: [{ id: 3 }], count: 3, error: null });
    const orderId = jest.fn(() => ({ range }));
    const orderName = jest.fn(() => ({ order: orderId }));
    const select = jest.fn(() => ({ order: orderName }));
    (supabase.from as jest.Mock).mockReturnValue({ select });
    expect((await fetchPerfumes()).map(p => p.id)).toEqual([1, 2, 3]);
    expect(range).toHaveBeenNthCalledWith(1, 0, 999);
    expect(range).toHaveBeenNthCalledWith(2, 2, 1001);
    expect(orderId).toHaveBeenCalledWith("id", { ascending: true });
  });
  it("ne lance pas de deuxième requête si tout le catalogue est renvoyé", async () => {
    const range = jest.fn().mockResolvedValue({ data: [{ id: 1 }], count: 1, error: null });
    (supabase.from as jest.Mock).mockReturnValue({ select: () => ({ order: () => ({ order: () => ({ range }) }) }) });
    expect(await fetchPerfumes()).toHaveLength(1);
    expect(range).toHaveBeenCalledTimes(1);
  });
});
