import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useHistory } from "../src/context/HistoryContext";
import { useAppTheme } from "../src/theme";
import { BottleImage } from "../src/components/BottleImage";
import { EditorialScreenHeader } from "../src/components/EditorialScreenHeader";
import { PersonalLibraryEmptyState } from "../src/components/PersonalLibraryEmptyState";
import type { HistoryEntry } from "../src/types";

type Icon = React.ComponentProps<typeof Ionicons>["name"];

function weatherCondition(condition: string | null): { icon: Icon; label: string } | null {
  if (!condition) return null;
  switch (condition.toLowerCase()) {
    case "snow": return { icon: "snow-outline", label: "Neige" };
    case "rain":
    case "drizzle": return { icon: "rainy-outline", label: "Pluie" };
    case "thunderstorm": return { icon: "thunderstorm-outline", label: "Orage" };
    case "clouds": return { icon: "cloud-outline", label: "Nuageux" };
    case "clear": return { icon: "sunny-outline", label: "Dégagé" };
    case "mist":
    case "fog": return { icon: "cloud-outline", label: "Brume" };
    default: return { icon: "partly-sunny-outline", label: condition };
  }
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function dateLabel(date: Date): string {
  if (!Number.isFinite(date.getTime())) return "Date inconnue";
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (dayKey(date) === dayKey(today)) return "Aujourd’hui";
  if (dayKey(date) === dayKey(yesterday)) return "Hier";
  return date.toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long",
    ...(date.getFullYear() === today.getFullYear() ? {} : { year: "numeric" }),
  });
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return Number.isFinite(date.getTime()) ? date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "";
}

function groupEntries(history: HistoryEntry[]) {
  const groups = new Map<string, { label: string; entries: HistoryEntry[] }>();
  for (const entry of history) {
    const date = new Date(entry.worn_at);
    const key = dayKey(date);
    if (!groups.has(key)) groups.set(key, { label: dateLabel(date), entries: [] });
    groups.get(key)!.entries.push(entry);
  }
  return [...groups.entries()];
}

export default function HistoryScreen() {
  const router = useRouter();
  const { history, loading, removeEntry, clearAll } = useHistory();
  const c = useAppTheme();
  const styles = makeStyles(c);

  function handleClearAll() {
    Alert.alert(
      "Effacer l’historique",
      "Souhaitez-vous effacer tout votre historique de parfums portés ? Cette action est irréversible.",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Effacer", style: "destructive", onPress: () => void clearAll() },
      ],
    );
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <EditorialScreenHeader
          eyebrow="VOTRE JOURNAL"
          title="Votre historique"
          subtitle="Retrouvez vos sillages, jour après jour."
          onBack={() => router.back()}
          action={history.length > 0 ? (
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Tout effacer" onPress={handleClearAll} style={styles.clearButton}>
              <Ionicons name="trash-outline" size={16} color={c.error} />
              <Text style={styles.clearText}>Tout effacer</Text>
            </TouchableOpacity>
          ) : undefined}
        />

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={c.goldText} />
            <Text style={styles.meta}>Chargement de l’historique…</Text>
          </View>
        ) : history.length === 0 ? (
          <PersonalLibraryEmptyState icon="book-outline" title="Aucun historique"
            description="Marquez un parfum comme porté depuis sa fiche ou l’accueil pour garder une trace de vos journées."
            action={{ label: "Explorer les parfums", onPress: () => router.push("/catalog") }} />
        ) : (
          <>
            <View style={styles.summary}>
              <View style={styles.summaryMetric}>
                <Text style={styles.summaryNumber}>{history.length}</Text>
                <Text style={styles.meta}>Ports enregistrés</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryMetric}>
                <Text style={styles.summaryNumber}>{new Set(history.map(entry => entry.perfume_id)).size}</Text>
                <Text style={styles.meta}>Parfums différents</Text>
              </View>
            </View>

            {groupEntries(history).map(([key, group]) => (
              <View key={key} style={styles.group}>
                <View style={styles.groupHeader}>
                  <View style={styles.groupDate}>
                    <Ionicons name="calendar-outline" size={15} color={c.goldText} />
                    <Text style={styles.groupTitle}>{group.label}</Text>
                  </View>
                  <Text style={styles.meta}>{group.entries.length} {group.entries.length > 1 ? "ports" : "port"}</Text>
                </View>
                {group.entries.map(entry => {
                  const name = entry.perfume?.name ?? "Parfum inconnu";
                  const climate = weatherCondition(entry.weather_condition);
                  const time = formatTime(entry.worn_at);
                  return (
                    <View key={entry.id} style={styles.card}>
                      <View style={styles.bottleFrame}>
                        <BottleImage uri={entry.perfume?.image_url} label={name} style={styles.bottle} />
                      </View>

                      <View style={styles.cardContent}>
                        {!!entry.perfume?.brand && <Text style={styles.brand} numberOfLines={1}>{entry.perfume.brand}</Text>}
                        <Text style={styles.name} numberOfLines={2}>{name}</Text>
                        <View style={styles.metadata}>
                          {!!time && <View style={styles.metaPair}>
                            <Ionicons name="time-outline" size={13} color={c.textMuted} />
                            <Text style={styles.meta}>{time}</Text>
                          </View>}
                          {climate && <View style={styles.metaPair} accessibilityLabel={climate.label}>
                            <Ionicons name={climate.icon} size={15} color={c.goldText} />
                            {entry.temperature === null && <Text style={styles.meta}>{climate.label}</Text>}
                          </View>}
                          {entry.temperature !== null && <Text style={styles.temperature}>{entry.temperature} °C</Text>}
                        </View>
                        {!!entry.city && (
                          <View style={styles.metaPair}>
                            <Ionicons name="location-outline" size={13} color={c.textMuted} />
                            <Text style={[styles.meta, styles.city]} numberOfLines={2}>{entry.city}</Text>
                          </View>
                        )}
                      </View>

                      <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Supprimer ${name} de l’historique`}
                        style={styles.deleteButton} onPress={() => void removeEntry(entry.id)}>
                        <Ionicons name="close-outline" size={20} color={c.error} />
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const serif = Platform.select({ ios: "Georgia", android: "serif", default: "serif" });

const makeStyles = (c: ReturnType<typeof useAppTheme>) => StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: c.background },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 28, gap: 22 },
  loading: { padding: 28, gap: 12, alignItems: "center", backgroundColor: c.surface, borderRadius: 20, borderWidth: 1, borderColor: c.cardBorder },
  clearButton: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingHorizontal: 10, borderRadius: 12, backgroundColor: c.error10 },
  clearText: { color: c.error, fontSize: 12, fontWeight: "700" },
  summary: { backgroundColor: c.surface, borderColor: c.cardBorder, borderWidth: 1, borderRadius: 20, flexDirection: "row", alignItems: "center", paddingVertical: 16 },
  summaryMetric: { flex: 1, alignItems: "center", paddingHorizontal: 8, gap: 4 },
  summaryNumber: { color: c.goldText, fontSize: 31, fontFamily: serif, fontWeight: "400", fontVariant: ["tabular-nums"] },
  divider: { width: StyleSheet.hairlineWidth, height: 44, backgroundColor: c.cardBorder },
  group: { gap: 10 },
  groupHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 8, paddingHorizontal: 2 },
  groupDate: { flexDirection: "row", alignItems: "center", gap: 7, flexShrink: 1 },
  groupTitle: { color: c.goldText, fontSize: 13, fontWeight: "700", textTransform: "capitalize", flexShrink: 1 },
  card: { flexDirection: "row", alignItems: "center", gap: 12, padding: 11, backgroundColor: c.surface, borderWidth: 1, borderColor: c.cardBorder, borderRadius: 19 },
  bottleFrame: { width: 68, height: 82, borderRadius: 12, backgroundColor: c.white, alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 },
  bottle: { width: 61, height: 74 },
  cardContent: { flex: 1, minWidth: 0, gap: 5 },
  brand: { color: c.goldText, fontWeight: "600", fontSize: 10, letterSpacing: 0.6, textTransform: "uppercase" },
  name: { color: c.text, fontSize: 16, fontWeight: "600", lineHeight: 20 },
  metadata: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 },
  metaPair: { flexDirection: "row", gap: 5, alignItems: "center" },
  meta: { color: c.textSecondary, fontSize: 12, lineHeight: 17 },
  city: { flexShrink: 1, minWidth: 0 },
  temperature: { color: c.goldText, fontSize: 12, fontWeight: "600", fontVariant: ["tabular-nums"] },
  deleteButton: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: c.error10, flexShrink: 0 },
});
