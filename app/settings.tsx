import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useNotifications } from "../src/hooks/useNotifications";
import { usePerfumes } from "../src/hooks/usePerfumes";
import { useWeather } from "../src/hooks/useWeather";
import { NotificationSettings } from "../src/components/NotificationSettings";
import { EditorialScreenHeader, editorialSerif } from "../src/components/EditorialScreenHeader";
import { useAppTheme } from "../src/theme";

export default function SettingsScreen() {
  const router = useRouter();
  const { weather } = useWeather();
  const { recommendations, loading: recommendationLoading } = usePerfumes(weather);
  const { settings, isScheduled, loading, enableNotifications, disableNotifications, updateTime } = useNotifications();
  const topPerfume = weather && !recommendationLoading ? recommendations[0] ?? null : null;
  const colors = useAppTheme();
  const styles = makeStyles(colors);

  return (
    <SafeAreaView style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <EditorialScreenHeader eyebrow="Votre espace" title="Paramètres"
          subtitle="SkyScent s'adapte à votre rythme." onBack={() => router.back()} />

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
          {loading ? (
            <View style={styles.loading} accessibilityLiveRegion="polite">
              <ActivityIndicator color={colors.goldText} />
              <Text style={styles.infoText}>Chargement des préférences…</Text>
            </View>
          ) : (
            <NotificationSettings
              enabled={settings.enabled}
              hour={settings.hour}
              minute={settings.minute}
              isScheduled={isScheduled}
              topPerfumes={topPerfume}
              onEnable={enableNotifications}
              onDisable={disableNotifications}
              onUpdateTime={updateTime}
            />
          )}
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoHeading}>
            <View style={styles.iconBox}>
              <Ionicons name="information-circle-outline" size={22} color={colors.goldText} />
            </View>
            <Text style={styles.infoTitle}>Votre rituel quotidien</Text>
          </View>
          <Text style={styles.infoText}>
            Programmez un rappel à l'heure de votre choix. Le rappel utilise la suggestion disponible au moment de la programmation ; ouvrez SkyScent pour découvrir la recommandation actualisée selon la météo et vos préférences.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (c: ReturnType<typeof useAppTheme>) => StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: c.background },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 30, gap: 24 },
  section: { gap: 10 },
  sectionLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 1.7, color: c.goldText },
  loading: { padding: 22, borderRadius: 18, backgroundColor: c.surface, borderWidth: 1, borderColor: c.cardBorder, alignItems: "center", gap: 10 },
  infoCard: { padding: 18, borderWidth: 1, borderColor: c.cardBorder, borderRadius: 18, backgroundColor: c.surface, gap: 12 },
  infoHeading: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBox: { width: 42, height: 42, borderRadius: 14, backgroundColor: c.gold10, alignItems: "center", justifyContent: "center" },
  infoTitle: { flex: 1, fontSize: 20, fontFamily: editorialSerif, color: c.text },
  infoText: { fontSize: 14, color: c.textSecondary, lineHeight: 22 },
});
