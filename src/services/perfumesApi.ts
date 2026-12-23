import { isDemoMode } from "../demo/mode";
import { demoData } from "../demo/demoData";
import { supabase } from "./supabaseClient";
import { Perfume } from "../types";

const CATALOG_PAGE_SIZE = 1000;

export const fetchPerfumes = async (): Promise<Perfume[]> => {
  if (isDemoMode) return demoData.listPerfumes();
  // Supabase's Data API may cap the returned rows. Read all pages while keeping
  // the existing catalogue/recommendations API stable and deterministic.
  const perfumes: Perfume[] = [];
  let expected: number | null = null;
  do {
    const offset = perfumes.length;
    const { data, error, count } = await supabase
      .from("perfumes")
      .select("*", { count: "exact" })
      .order("name", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + CATALOG_PAGE_SIZE - 1);
    if (error) {
      console.error("Erreur complète :", JSON.stringify(error));
      throw new Error(error.message);
    }
    if (expected === null) expected = count;
    const page = (data ?? []) as Perfume[];
    if (!page.length) {
      if (expected !== null && offset < expected) throw new Error("Catalogue incomplet");
      break;
    }
    perfumes.push(...page);
    if (expected === null && page.length < CATALOG_PAGE_SIZE) break;
  } while (expected === null || perfumes.length < expected);
  return perfumes;
};

export const fetchPerfumeById = async (id: number): Promise<Perfume | null> => {
  if (isDemoMode) return demoData.getPerfume(id);
    const { data, error } = await supabase
        .from("perfumes")
        .select("*")
        .eq("id", id)
        .single();

    if (error) {
        console.error(`Erreur chargement du parfum ${id}:`, error);
        return null;
    }
    return data as Perfume;
};