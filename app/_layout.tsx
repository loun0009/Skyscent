import { Stack, Redirect, useSegments } from "expo-router";
import { FavoritesProvider } from "../src/context/FavoritesContext";
import { AuthProvider, useAuth } from "../src/context/AuthContext";
import { HistoryProvider } from "../src/context/HistoryContext";
import { ReviewsProvider } from "../src/context/ReviewsContext";
import { CollectionProvider } from "../src/context/CollectionContext";
import { ThemeProvider, useTheme } from "../src/context/ThemeContext";
import { StatusBar } from "expo-status-bar";

const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const segments = useSegments();

  const inAuthScreen = segments[0] === "auth";
  if (loading) return inAuthScreen ? <>{children}</> : null;

  if (!user && !inAuthScreen) {
    return <Redirect href="/auth" />;
  }

  if (user && inAuthScreen) {
    return <Redirect href="/(tabs)" />;
  }

  return <>{children}</>;
};

function AppNavigator() {
  const { isDark } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <AuthGuard>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="perfume/[id]" />
          <Stack.Screen name="history" />
          <Stack.Screen name="favorites" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="stats" />
        </Stack>
      </AuthGuard>
    </>
  );
}

function UserDataProviders() {
  const { user } = useAuth();
  // Private providers must not mount on the login screen or while restoring a session.
  if (!user) return <AppNavigator />;
  return (
    <FavoritesProvider key={user.id}>
      <HistoryProvider>
        <ReviewsProvider>
          <CollectionProvider>
            <AppNavigator />
          </CollectionProvider>
        </ReviewsProvider>
      </HistoryProvider>
    </FavoritesProvider>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserDataProviders />
      </AuthProvider>
    </ThemeProvider>
  );
}
