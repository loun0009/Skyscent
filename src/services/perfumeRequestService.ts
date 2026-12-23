import { isDemoMode } from "../demo/mode";
import { demoData } from "../demo/demoData";
import { getCurrentUserId } from "./currentSession";
import { supabase } from "./supabaseClient";

export const PERFUME_REQUEST_LIMITS = { name: 120, brand: 80, note: 500 } as const;

export interface PerfumeRequestInput {
  name: string;
  brand: string;
  note: string;
}

export type PerfumeRequestResult =
  | { status: "created" | "duplicate" }
  | { status: "invalid" | "signed_out" | "error"; message: string };

export function cleanRequestText(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export function preparePerfumeRequest(input: PerfumeRequestInput) {
  const name = cleanRequestText(input.name);
  const brand = cleanRequestText(input.brand);
  const note = input.note.trim() || null;
  if (!name || !brand) {
    return { error: "Renseigne le nom du parfum et sa marque." } as const;
  }
  if (name.length > PERFUME_REQUEST_LIMITS.name || brand.length > PERFUME_REQUEST_LIMITS.brand ||
      (note?.length ?? 0) > PERFUME_REQUEST_LIMITS.note) {
    return { error: "Les informations dépassent la longueur autorisée." } as const;
  }
  return { data: { name, brand, note } } as const;
}

export async function submitPerfumeRequest(input: PerfumeRequestInput): Promise<PerfumeRequestResult> {
  const prepared = preparePerfumeRequest(input);
  if ("error" in prepared && prepared.error) return { status: "invalid", message: prepared.error };

  if (isDemoMode) return { status: demoData.request(prepared.data!.name, prepared.data!.brand) };

  try {
    const userId = await getCurrentUserId();
    if (!userId) return { status: "signed_out", message: "Reconnecte-toi pour envoyer ta suggestion." };

    // Ownership, timestamps and status are set by PostgreSQL, not the client.
    const { error } = await supabase.from("perfume_requests").insert(prepared.data!);
    if (!error) return { status: "created" };
    if (error.code === "23505") return { status: "duplicate" };
    return { status: "error", message: "Impossible d’envoyer la suggestion. Réessaie dans un instant." };
  } catch {
    return { status: "error", message: "Impossible d’envoyer la suggestion. Vérifie ta connexion et réessaie." };
  }
}
