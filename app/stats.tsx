import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { getUserStats, type UserStats } from "../src/services/statsService";
import { EditorialScreenHeader } from "../src/components/EditorialScreenHeader";
import { PersonalLibraryEmptyState } from "../src/components/PersonalLibraryEmptyState";
import { useAppTheme, type AppTheme } from "../src/theme";

type Icon = React.ComponentProps<typeof Ionicons>["name"];

const SEASON_LABEL: Record<string, string> = {
  spring: "Printemps",
  summer: "Été",
  autumn: "Automne",
  winter: "Hiver",
};

const INTENSITY_LABEL: Record<string, string> = {
  "légère": "Légère",
  "modérée": "Modérée",
  "intense": "Intense",
};

function PreferenceCard({ icon, title, value, subtitle, colors }: {
  icon: Icon; title: string; value: string; subtitle: string; colors: AppTheme;
}) {
  const styles = makeStyles(colors);
  return (
    <View style={styles.preferenceCard}>
      <View style={styles.iconFrame}>
        <Ionicons name={icon} size={22} color={colors.goldText} />
      </View>
      <View style={styles.preferenceContent}>
        <Text style={styles.preferenceTitle}>{title}</Text>
        <Text style={styles.preferenceValue}>{value}</Text>
        <Text style={styles.preferenceSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

function KeyMetric({ icon, label, value, colors }: { icon: Icon; label: string; value: string | number; colors: AppTheme }) {
  const styles = makeStyles(colors);
  return (
    <View style={styles.metric}>
      <Ionicons name={icon} size={20} color={colors.goldText} />
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

export default function StatsScreen() {
  const router = useRouter();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const c = useAppTheme();
  const styles = makeStyles(c);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    void getUserStats()
      .then(data => { if (active) setStats(data); })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retry]);

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <EditorialScreenHeader eyebrow="VOTRE PROFIL OLFACTIF" title="Vos statistiques"
          subtitle="Vos habitudes et préférences, au fil des parfums portés."
          onBack={() => router.back()} />

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={c.goldText} />
            <Text style={styles.metricLabel}>Chargement des statistiques…</Text>
          </View>
        ) : error ? (
          <PersonalLibraryEmptyState icon="cloud-offline-outline" title="Statistiques indisponibles"
            description="Impossible de charger vos statistiques pour le moment."
            action={{ label: "Réessayer", onPress: () => setRetry(value => value + 1) }} />
        ) : !stats || stats.totalWorn === 0 ? (
          <PersonalLibraryEmptyState icon="stats-chart-outline" title="Pas encore de statistiques"
            description="Marquez vos parfums comme portés pour découvrir vos préférences au fil du temps."
            action={{ label: "Explorer le catalogue", onPress: () => router.push("/catalog") }} />
        ) : (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>EN QUELQUES CHIFFRES</Text>
              <View style={styles.metricGrid}>
                <KeyMetric colors={c} icon="calendar-outline" label="Ports enregistrés" value={stats.totalWorn} />
                <KeyMetric colors={c} icon="layers-outline" label="Parfums différents" value={stats.uniquePerfumes} />
                <KeyMetric colors={c} icon="flame-outline" label="Jours consécutifs" value={stats.currentStreak} />
                {stats.averageTemperature !== null && (
                  <KeyMetric colors={c} icon="thermometer-outline" label="Température moyenne" value={`${stats.averageTemperature} °C`} />
                )}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>VOS PRÉFÉRENCES RÉELLES</Text>
              {stats.favoritePerfume && (
                <PreferenceCard colors={c} icon="trophy-outline" title="Parfum le plus porté"
                  value={stats.favoritePerfume.name}
                  subtitle={[stats.favoritePerfume.brand, `${stats.favoritePerfume.count} fois`].filter(Boolean).join(" · ")} />
              )}
              {stats.favoriteBrand && (
                <PreferenceCard colors={c} icon="ribbon-outline" title="Marque favorite"
                  value={stats.favoriteBrand.name} subtitle={`${stats.favoriteBrand.count} utilisation${stats.favoriteBrand.count > 1 ? "s" : ""}`} />
              )}
              {stats.favoriteIntensity && (
                <PreferenceCard colors={c} icon="options-outline" title="Intensité favorite"
                  value={INTENSITY_LABEL[stats.favoriteIntensity.value] ?? stats.favoriteIntensity.value} subtitle={`${stats.favoriteIntensity.count} fois`} />
              )}
              {stats.favoriteSeason && (
                <PreferenceCard colors={c} icon="leaf-outline" title="Saison la plus active"
                  value={SEASON_LABEL[stats.favoriteSeason.value] ?? stats.favoriteSeason.value}
                  subtitle={`${stats.favoriteSeason.count} port${stats.favoriteSeason.count > 1 ? "s" : ""} enregistré${stats.favoriteSeason.count > 1 ? "s" : ""}`} />
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const serif = Platform.select({ ios: "Georgia", android: "serif", default: "serif" });

const makeStyles = (c: AppTheme) => StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: c.background },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 28, gap: 22 },
  loading: { padding: 28, gap: 12, alignItems: "center", backgroundColor: c.surface, borderRadius: 20, borderWidth: 1, borderColor: c.cardBorder },
  section: { gap: 12 },
  sectionTitle: { fontSize: 10, color: c.goldText, fontWeight: "700", letterSpacing: 1.4 },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metric: { flexBasis: "47%", flexGrow: 1, minHeight: 120, gap: 8, padding: 15, borderRadius: 19, backgroundColor: c.surface, borderColor: c.cardBorder, borderWidth: 1 },
  metricValue: { color: c.goldText, fontSize: 31, fontFamily: serif, lineHeight: 36, fontVariant: ["tabular-nums"] },
  metricLabel: { color: c.textSecondary, fontSize: 12, lineHeight: 18 },
  preferenceCard: { flexDirection: "row", alignItems: "center", gap: 13, borderRadius: 19, padding: 15, backgroundColor: c.surface, borderWidth: 1, borderColor: c.cardBorder },
  iconFrame: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.gold10, borderWidth: 1, borderColor: c.gold20, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  preferenceContent: { flex: 1, minWidth: 0, gap: 4 },
  preferenceTitle: { color: c.textMuted, fontSize: 10, letterSpacing: 0.6, textTransform: "uppercase", fontWeight: "700" },
  preferenceValue: { color: c.text, fontSize: 19, lineHeight: 24, fontFamily: serif },
  preferenceSubtitle: { color: c.goldText, fontSize: 12, lineHeight: 18 },
});
