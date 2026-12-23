import { getCurrentUserId } from "../../services/currentSession";
import { supabase } from "../../services/supabaseClient";
import { preparePerfumeRequest, submitPerfumeRequest } from "../../services/perfumeRequestService";

jest.mock("../../services/currentSession", () => ({ getCurrentUserId: jest.fn() }));
jest.mock("../../services/supabaseClient", () => ({ supabase: { from: jest.fn() } }));

const auth = jest.mocked(getCurrentUserId);
const from = supabase.from as unknown as jest.Mock;
const insert = jest.fn();
const input = { name: "  Bois   Impérial  ", brand: " Essential Parfums ", note: "   Edition 2025  " };

describe("Suggestions de parfums", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    auth.mockResolvedValue("test-user");
    from.mockReturnValue({ insert });
    insert.mockResolvedValue({ error: null });
  });

  it("normalise les espaces et limite les champs", () => {
    expect(preparePerfumeRequest(input)).toEqual({ data: { name: "Bois Impérial", brand: "Essential Parfums", note: "Edition 2025" } });
    expect(preparePerfumeRequest({ name: "Y", brand: "YSL", note: " " })).toEqual({ data: { name: "Y", brand: "YSL", note: null } });
    expect(preparePerfumeRequest({ ...input, brand: " \t" })).toHaveProperty("error");
    expect(preparePerfumeRequest({ ...input, name: "x".repeat(121) })).toHaveProperty("error");
    expect(preparePerfumeRequest({ ...input, brand: "x".repeat(81) })).toHaveProperty("error");
    expect(preparePerfumeRequest({ ...input, note: "x".repeat(501) })).toHaveProperty("error");
  });

  it("refuse les champs invalides et les comptes déconnectés sans accès à la table", async () => {
    expect((await submitPerfumeRequest({ ...input, brand: "" })).status).toBe("invalid");
    expect(auth).not.toHaveBeenCalled();
    auth.mockResolvedValue(null);
    expect((await submitPerfumeRequest(input)).status).toBe("signed_out");
    expect(from).not.toHaveBeenCalled();
  });

  it("insère seulement les trois champs autorisés", async () => {
    await expect(submitPerfumeRequest(input)).resolves.toEqual({ status: "created" });
    expect(from).toHaveBeenCalledWith("perfume_requests");
    expect(insert).toHaveBeenCalledTimes(1);
    expect(insert).toHaveBeenCalledWith({ name: "Bois Impérial", brand: "Essential Parfums", note: "Edition 2025" });
  });

  it("traite un doublon sans le modifier", async () => {
    insert.mockResolvedValue({ error: { code: "23505" } });
    await expect(submitPerfumeRequest(input)).resolves.toEqual({ status: "duplicate" });
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it("indique une erreur non technique et autorise un nouvel essai", async () => {
    insert.mockRejectedValueOnce(new Error("requête échouée"));
    expect((await submitPerfumeRequest(input)).status).toBe("error");
    await expect(submitPerfumeRequest(input)).resolves.toEqual({ status: "created" });
  });
});
