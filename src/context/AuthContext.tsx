import { isDemoMode } from "../demo/mode";
import { demoData } from "../demo/demoData";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { AppState, Platform, Alert } from "react-native";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { supabase } from "../services/supabaseClient";
import { User } from "../types";
import { resetWeatherSession } from "../hooks/useWeather";
import { fetchProfile, updateProfile } from "../services/profileService";


interface AuthContextType {
    user: User | null;
    loading: boolean;
    error: string | null;
    signIn: (email: string, password: string) => Promise<boolean>;
    signUp: (email: string, password: string) => Promise<boolean>;
    signOut: () => Promise<void>;
    clearError: () => void;
    updateUserProfile: (updates: {
        first_name?: string;
        last_name?:string;
        age?: number;
        gender?: "homme" | "femme" | "autre";
        preferred_intensity?: "légère" | "modérée" | "intense";
        preferred_season?: "spring" | "summer" | "autumn" | "winter";
        onboarding_completed?: boolean;
    }) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const LiveAuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [sessionLoading, setSessionLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const loading = sessionLoading || busy;
    const [error, setError] = useState<string | null>(null);
    const buildUser = async (supabaseUser: SupabaseUser): Promise<User> => {
        const profile = await fetchProfile(supabaseUser.id).catch(() => null);
        return {
            id: supabaseUser.id,
            email: supabaseUser.email ?? "",
            created_at: supabaseUser.created_at,
            first_name: profile?.first_name ?? null,
            last_name: profile?.last_name ?? null,
            age: profile?.age ?? null,
            gender: profile?.gender ?? null,
            preferred_intensity: profile?.preferred_intensity ?? null,
            preferred_season: profile?.preferred_season ?? null,
            onboarding_completed: profile?.onboarding_completed ?? false,
        };
  };

    // Refresh tokens while the native app is active, with one listener per provider.
    useEffect(() => {
      if (Platform.OS === "web") return;
      const syncRefresh = (state: string | null | undefined) => {
        if (state === "active") void supabase.auth.startAutoRefresh();
        else void supabase.auth.stopAutoRefresh();
      };
      syncRefresh(AppState.currentState);
      const subscription = AppState.addEventListener("change", syncRefresh);
      return () => {
        subscription.remove();
        void supabase.auth.stopAutoRefresh();
      };
    }, []);

    // INITIAL_SESSION is delivered after Supabase restores the session.
    // Avoid waiting on another Supabase request inside onAuthStateChange.
    useEffect(() => {
      let alive = true;
      let generation = 0;
      let lastAccount: string | null | undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        const authenticatedUser = session?.user ?? null;
        const accountId = authenticatedUser?.id ?? null;
        if (accountId === lastAccount) return; // token refresh does not reload private providers
        lastAccount = accountId;
        const current = ++generation;
        if (timer) clearTimeout(timer);
        setUser(null);
        resetWeatherSession();

        if (!authenticatedUser) {
          setSessionLoading(false);
          return;
        }

        setSessionLoading(true);
        timer = setTimeout(() => {
          void buildUser(authenticatedUser).then(profile => {
            if (alive && generation === current) setUser(profile);
          }).finally(() => {
            if (alive && generation === current) setSessionLoading(false);
          });
        }, 0);
      });
      return () => {
        alive = false;
        if (timer) clearTimeout(timer);
        subscription.unsubscribe();
      };
    }, []);

    const signUp = async (email: string, password: string): Promise<boolean> => {
        try {
            setError(null);
            setBusy(true);
            const { error } = await supabase.auth.signUp({ email, password });
            if (error) throw error;
            return true;
        } catch (error: any) {
            setError(error.message || "Une erreur est survenue lors de l'inscription.");
            return false;
        } finally {
            setBusy(false);
        }
    };

    const signIn = async (email: string, password: string): Promise<boolean> => {
        try {
            setError(null);
            setBusy(true);
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
            return true;
        } catch (error: any) {
            setError(error.message || "Une erreur est survenue lors de la connexion.");
            return false;
        } finally {
            setBusy(false);
        }
    };

    const signOut = async () => {
        // Do not pretend to sign out if the persistent session could not be revoked.
        try {
            const { error } = await supabase.auth.signOut({ scope: "local" });
            if (error) throw error;
            setUser(null);
        } catch {
            Alert.alert("Déconnexion impossible", "Vérifie ta connexion puis réessaie.");
        }
    };
    
    const clearError = () => setError(null);

    const updateUserProfile = async (updates: {
        first_name?: string;
        last_name?: string;
        age?: number;
        gender?: "homme" | "femme" | "autre";
        preferred_intensity?: "légère" | "modérée" | "intense";
        preferred_season?: "spring" | "summer" | "autumn" | "winter";
        onboarding_completed?: boolean;
    }): Promise<boolean> => {
        if (!user) return false;
        const success = await updateProfile(user.id, updates);
        if (success) {
            setUser((prev) => (prev ? {...prev, ...updates} : null));
        }
        return success;
    };

    return (
        <AuthContext.Provider value={{ user, loading, error, signIn, signUp, signOut, clearError, updateUserProfile }}>
            {children}
        </AuthContext.Provider>
    );
};

function DemoAuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(() => demoData.getUser());
    const [error, setError] = useState<string | null>(null);
    const signIn = async () => { setError(null); resetWeatherSession(); setUser(demoData.getUser()); return true; };
    const signUp = async () => { setError("Aucune inscription réelle n'est envoyée en mode démo."); return false; };
    const signOut = async () => { setUser(null); resetWeatherSession(); };
    const updateUserProfile: AuthContextType["updateUserProfile"] = async updates => {
        if (!user) return false;
        setUser(demoData.updateUser(updates));
        return true;
    };
    return (
        <AuthContext.Provider value={{ user, loading: false, error, signIn, signUp, signOut,
            clearError: () => setError(null), updateUserProfile }}>
            {children}
        </AuthContext.Provider>
    );
}

export function AuthProvider({ children }: { children: ReactNode }) {
    return isDemoMode ? <DemoAuthProvider>{children}</DemoAuthProvider> : <LiveAuthProvider>{children}</LiveAuthProvider>;
}

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider");
    }
    return context;
};
