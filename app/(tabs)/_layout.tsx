import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../src/theme";

const icons = {
  index: ["home-outline", "home"],
  catalog: ["library-outline", "library"],
  map: ["map-outline", "map"],
  profile: ["person-outline", "person"],
} as const;

export default function TabsLayout() {
  const colors = useAppTheme();
  return (
    <Tabs screenOptions={({ route }) => {
      const pair = icons[route.name as keyof typeof icons] ?? icons.index;
      return {
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.cardBorder,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.goldText,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600", letterSpacing: 0.1 },
        tabBarIcon: ({ focused, size }) => <Ionicons name={focused ? pair[1] : pair[0]} color={focused ? colors.goldText : colors.textMuted} size={Math.min(size, 24)} />,
      };
    }}>
      <Tabs.Screen name="index" options={{ title: "Accueil" }} />
      <Tabs.Screen name="catalog" options={{ title: "Catalogue" }} />
      <Tabs.Screen name="map" options={{ title: "Carte" }} />
      <Tabs.Screen name="profile" options={{ title: "Profil" }} />
    </Tabs>
  );
}
