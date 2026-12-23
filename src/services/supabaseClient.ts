import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { isDemoMode } from "../demo/mode";

const supabaseUrl = isDemoMode ? "https://skyscent-demo.invalid" : process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = isDemoMode ? "demo-local-no-network" : process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    ...(!isDemoMode && Platform.OS !== "web" ? { storage: AsyncStorage } : {}),
    autoRefreshToken: !isDemoMode,
    persistSession: !isDemoMode,
    detectSessionInUrl: false,
  },
  global: {
    fetch: isDemoMode ? async () => { throw new Error("Supabase désactivé en mode démo local."); } : fetch.bind(globalThis),
  },
});
