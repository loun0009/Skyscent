import { getHistory, isWornToday } from "../../services/historyService";
import { getCollection } from "../../services/collectionService";
import { getFavorites } from "../../services/favoritesService";
import { supabase } from "../../services/supabaseClient";

jest.mock("../../services/supabaseClient", () => ({
  supabase: { auth: { getSession: jest.fn() }, from: jest.fn() },
}));

const auth = jest.mocked(supabase.auth.getSession);
const from = supabase.from as unknown as jest.Mock;
describe("Données personnelles et session", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("ne lance aucune requête privée avant la connexion ou après la déconnexion", async () => {
    auth.mockResolvedValue({ data: { session: null }, error: null });
    await expect(getHistory()).resolves.toEqual([]);
    await expect(getCollection()).resolves.toEqual([]);
    await expect(getFavorites()).resolves.toEqual([]);
    await expect(isWornToday(1)).resolves.toBe(false);
    expect(from).not.toHaveBeenCalled();
  });

  it("ne lance aucune requête lorsque la restauration de session échoue", async () => {
    auth.mockRejectedValue(new Error("Session unavailable"));
    await expect(getCollection()).resolves.toEqual([]);
    expect(from).not.toHaveBeenCalled();
  });

  it("filtre les trois lectures par l'identifiant de la session connectée", async () => {
    auth.mockResolvedValue({ data: { session: { user: { id: "test-user" } } }, error: null } as Awaited<ReturnType<typeof supabase.auth.getSession>>);
    const order = jest.fn(() => ({ limit: jest.fn(async () => ({ data: [], error: null })), data: [], error: null }));
    const eq = jest.fn((_column: string, _value: string) => ({ order, data: [], error: null }));
    const select = jest.fn(() => ({ eq }));
    from.mockReturnValue({ select });

    await getHistory();
    await getCollection();
    await getFavorites();
    expect(eq).toHaveBeenCalledTimes(3);
    expect(eq).toHaveBeenCalledWith("user_id", "test-user");
    expect(from.mock.calls.map(([table]) => table)).toEqual(["perfume_history", "collection", "favorites"]);
  });
});
