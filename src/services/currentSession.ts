import { supabase } from "./supabaseClient";

// Never dispatch a private PostgREST request while the app is signed out.
export async function getCurrentUserId(): Promise<string | null> {
  try {
    const { data, error } = await supabase.auth.getSession();
    return error ? null : data.session?.user.id ?? null;
  } catch {
    return null;
  }
}
