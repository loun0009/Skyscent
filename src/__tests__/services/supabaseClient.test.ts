import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "../../services/supabaseClient";

jest.mock("@supabase/supabase-js", () => ({ createClient: jest.fn(() => ({})) }));
jest.mock("react-native", () => ({ Platform: { OS: "ios" } }));

describe("Session native persistante", () => {
  it("configure le stockage persistant et le renouvellement des jetons", () => {
    expect(supabase).toBeDefined();
    expect(createClient).toHaveBeenCalledWith(process.env.EXPO_PUBLIC_SUPABASE_URL, process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY, expect.objectContaining({
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
    }));
  });
});
