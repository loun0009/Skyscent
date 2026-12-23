import { isDemoMode } from "../demo/mode";
import { demoData } from "../demo/demoData";
import { supabase } from "./supabaseClient";
import { getCurrentUserId } from "./currentSession";
import { Perfume } from "../types";

export const getCollection = async (): Promise<Perfume[]> => {
  if (isDemoMode) return demoData.collection();
  const userId = await getCurrentUserId();
  if (!userId) return [];
  const { data, error } = await supabase
    .from("collection")
    .select(`perfume:perfumes(*)`)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erreur getCollection:", error.message);
    return [];
  }

  return data.map((e: any) => e.perfume) as Perfume[];
};

export const addToCollection = async (perfumeId: number): Promise<boolean> => {
  if (isDemoMode) return demoData.addCollection(perfumeId);
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { error } = await supabase
    .from("collection")
    .insert({ user_id: user.id, perfume_id: perfumeId });

  return !error;
};

export const removeFromCollection = async (perfumeId: number): Promise<boolean> => {
  if (isDemoMode) return demoData.removeCollection(perfumeId);
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { error } = await supabase
    .from("collection")
    .delete()
    .eq("user_id", user.id)
    .eq("perfume_id", perfumeId);

  return !error;
};

export const addManyToCollection = async (perfumeIds: number[]): Promise<boolean> => {
  if (isDemoMode) return demoData.addManyCollection(perfumeIds);
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const rows = perfumeIds.map((perfume_id) => ({
    user_id: user.id,
    perfume_id,
  }));

  const { error } = await supabase
    .from("collection")
    .upsert(rows, { onConflict: "user_id,perfume_id", ignoreDuplicates: true });

  return !error;
};