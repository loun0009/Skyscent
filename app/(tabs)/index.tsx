import { isDemoMode } from "../../src/demo/mode";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Platform, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useWeather } from "../../src/hooks/useWeather";
import { usePerfumes } from "../../src/hooks/usePerfumes";
import { WeatherCard } from "../../src/components/weatherCard";
import { WeatherLocationPicker } from "../../src/components/WeatherLocationPicker";
import { PerfumeCard } from "../../src/components/perfumeCard";
import { BottleImage } from "../../src/components/BottleImage";
import { RecommendationReasons } from "../../src/components/RecommendationReasons";
import { Perfume } from "../../src/types";
import { useFavorites } from "../../src/context/FavoritesContext";
import { useAppTheme } from "../../src/theme";
import { useAuth } from "../../src/context/AuthContext";
import { useCollection } from "../../src/context/CollectionContext";
import { useHistory } from "../../src/context/HistoryContext";
import type { Occasion } from "../../src/utils/recommendations";

const OCCASIONS: { value: Occasion; label: string; icon: React.ComponentProps<typeof Ionicons>["name"] }[] = [
  { value: "everyday", label: "Quotidien", icon: "sunny-outline" },
  { value: "work", label: "Travail", icon: "briefcase-outline" },
  { value: "sport", label: "Sport", icon: "fitness-outline" },
  { value: "evening", label: "Soirée", icon: "moon-outline" },
];

export default function HomeScreen() {
  const router = useRouter();
  const { weather, loading: weatherLoading, error, refresh, source, selectCity, useGPS } = useWeather();
  const [occasion, setOccasion] = useState<Occasion>("everyday");
  const { recommendations, loading: perfumesLoading, error: perfumeError, refresh: refreshPerfumes, stale: catalogStale, refreshing: catalogRefreshing } = usePerfumes(weather, occasion);
  const { isFavorite, toggle } = useFavorites();
  const { user } = useAuth();
  const { collection, isInCollection } = useCollection();
  const { addEntry, checkWornToday } = useHistory();
  const [savingId, setSavingId] = useState<number | null>(null);
  const colors = useAppTheme();
  const styles = makeStyles(colors);

  const featured = !weather || weatherLoading || perfumesLoading || perfumeError ? undefined : recommendations[0];
  const others = !weather || weatherLoading || perfumesLoading || perfumeError ? [] : recommendations.slice(1);
  const openPerfume = (perfume: Perfume) => router.push({ pathname: "/perfume/[id]", params: { id: perfume.id } });

  async function wearToday(perfume: Perfume) {
    if (savingId !== null || checkWornToday(perfume.id)) return;
    setSavingId(perfume.id);
    try {
      const saved = await addEntry(perfume.id, weather?.temperature ?? null, weather?.condition ?? null, weather?.city ?? null);
      if (saved) Alert.alert("Parfum du jour", `${perfume.name} a été ajouté à ton historique.`);
      else Alert.alert("Non enregistré", "Vérifie ta connexion et réessaie.");
    } catch {
      Alert.alert("Non enregistré", "Vérifie ta connexion et réessaie.");
    } finally { setSavingId(null); }
  }

  return (
    <SafeAreaView style={styles.wrapper} edges={["top"]}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.masthead}>
          <View style={styles.identity}>
            <Text style={styles.wordmark}>SKYSCENT</Text>
            <Text style={styles.dateLabel}>{isDemoMode ? "MODE DÉMO · DONNÉES FICTIVES" : "PARFUMS & MÉTÉO"}</Text>
          </View>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Actualiser la météo" style={styles.roundButton} onPress={() => void refresh()}>
            <Ionicons name="refresh-outline" size={22} color={colors.goldText} />
          </TouchableOpacity>
        </View>

        <View style={styles.greetingBlock}>
          <Text style={styles.greeting}>Bonjour{user?.first_name ? `, ${user.first_name}` : ""}</Text>
          <Text style={styles.headline}>Votre sillage du jour.</Text>
          <Text style={styles.subtitle}>Un parfum en accord avec le moment.</Text>
        </View>

        {weather && <WeatherCard weather={weather} />}
        <WeatherLocationPicker source={source} weatherLoading={weatherLoading} weatherError={error}
          onSelectCity={selectCity} onUseGPS={useGPS} />
        {weatherLoading && (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.goldText} />
            <Text style={styles.subtitle}>{source.type === "gps" ? "Recherche de votre position et de la météo…" : "Chargement de la météo de la ville…"}</Text>
          </View>
        )}
        {error && (
          <View style={styles.notice}>
            <Text accessibilityLiveRegion="polite" style={styles.subtitle}>{error}</Text>
            <TouchableOpacity accessibilityRole="button" onPress={() => void refresh()} style={styles.retryButton}>
              <Text style={styles.retryText}>Réessayer la météo</Text>
            </TouchableOpacity>
          </View>
        )}

        {catalogStale && (
          <View style={styles.notice}>
            <Text accessibilityLiveRegion="polite" style={styles.subtitle}>Catalogue en cache. Impossible de récupérer les dernières données pour le moment.</Text>
            <TouchableOpacity accessibilityRole="button" disabled={catalogRefreshing} accessibilityState={{ disabled: catalogRefreshing }}
              onPress={() => void refreshPerfumes()} style={styles.retryButton}>
              <Text style={styles.retryText}>{catalogRefreshing ? "Actualisation…" : "Actualiser le catalogue"}</Text>
            </TouchableOpacity>
          </View>
        )}

        {weather && <View style={styles.occasionSection}>
          <Text style={styles.eyebrow}>L'OCCASION</Text>
          <View style={styles.occasionRow}>
            {OCCASIONS.map(option => {
              const selected = occasion === option.value;
              return (
                <TouchableOpacity key={option.value} accessibilityRole="button" accessibilityState={{ selected }}
                  onPress={() => setOccasion(option.value)} style={[styles.occasionChip, selected && styles.occasionSelected]}>
                  <Ionicons name={option.icon} size={15} color={selected ? colors.gold : colors.textSecondary} />
                  <Text style={[styles.occasionText, selected && styles.selectedText]}>{option.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>}

        {!weather ? null : perfumesLoading ? (
          <View style={styles.loading}><ActivityIndicator color={colors.goldText} /><Text style={styles.subtitle}>Sélection en cours…</Text></View>
        ) : perfumeError ? (
          <View style={styles.notice}>
            <Text accessibilityLiveRegion="polite" style={styles.subtitle}>{perfumeError}</Text>
            <TouchableOpacity accessibilityRole="button" onPress={() => void refreshPerfumes()} style={styles.retryButton}>
              <Text style={styles.retryText}>Réessayer les parfums</Text>
            </TouchableOpacity>
          </View>
        ) : featured ? (
          <View style={styles.hero}>
            <View style={styles.heroHeader}>
              <Text style={styles.eyebrow}>LA SUGGESTION DU JOUR</Text>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel={isFavorite(featured.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
                accessibilityState={{ selected: isFavorite(featured.id) }}
                onPress={() => void toggle(featured.id)} style={styles.roundButton}>
                <Ionicons name={isFavorite(featured.id) ? "heart" : "heart-outline"} size={22} color={colors.goldText} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Voir ${featured.name}`} onPress={() => openPerfume(featured)} activeOpacity={0.88} style={styles.bottleStage}>
              <BottleImage uri={featured.image_url} label={featured.name} style={styles.heroBottle} />
            </TouchableOpacity>
            <View style={styles.heroInfo}>
              <View style={styles.heroTitleRow}>
                <View style={styles.heroTitles}>
                  <Text style={styles.brand}>{featured.brand}</Text>
                  <Text style={styles.heroName}>{featured.name}</Text>
                </View>
                <View style={styles.scoreBadge} accessibilityLabel={`Compatibilité météo ${featured.recommendation.weatherScore} sur 100`}>
                  <Text style={styles.score}>{featured.recommendation.weatherScore}<Text style={styles.scoreSuffix}>/100</Text></Text>
                  <Text style={styles.scoreLabel}>MÉTÉO</Text>
                </View>
              </View>
              {isInCollection(featured.id) && <Text style={styles.owned}>Dans votre collection</Text>}
              <RecommendationReasons key={featured.id} reasons={featured.recommendation.reasons} />
              <View style={styles.heroActions}>
                <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: savingId !== null || checkWornToday(featured.id) }}
                  disabled={savingId !== null || checkWornToday(featured.id)} onPress={() => void wearToday(featured)}
                  style={[styles.primary, (savingId !== null || checkWornToday(featured.id)) && styles.primaryDisabled]}>
                  <Ionicons name={checkWornToday(featured.id) ? "checkmark" : "add"} size={19} color={colors.black} />
                  <Text style={styles.primaryText}>{checkWornToday(featured.id) ? "Déjà porté" : savingId === featured.id ? "Enregistrement…" : "Porter aujourd’hui"}</Text>
                </TouchableOpacity>
                <TouchableOpacity accessibilityRole="button" onPress={() => openPerfume(featured)} style={styles.secondary}>
                  <Text style={styles.secondaryText}>La fiche</Text><Ionicons name="arrow-forward-outline" size={16} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : <Text style={styles.subtitle}>Aucun parfum suffisamment compatible pour ces conditions.</Text>}

        <View style={styles.shortcuts}>
          {([
            { label: "Catalogue", icon: "library-outline", route: "/catalog" },
            { label: "Favoris", icon: "heart-outline", route: "/favorites" },
            { label: "Historique", icon: "time-outline", route: "/history" },
          ] as const).map(item => (
            <TouchableOpacity key={item.route} accessibilityRole="button" style={styles.shortcut} onPress={() => router.push(item.route)}>
              <Ionicons name={item.icon} size={20} color={colors.goldText} /><Text style={styles.shortcutLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {collection.length > 0 && (
          <View style={styles.collectionSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Ma collection</Text>
              <Text style={styles.count}>{collection.length} parfum{collection.length > 1 ? "s" : ""}</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.collectionRow}>
              {collection.map(perfume => (
                <TouchableOpacity key={perfume.id} accessibilityRole="button" onPress={() => openPerfume(perfume)} style={styles.collectionTile}>
                  <View style={styles.collectionImage}><BottleImage uri={perfume.image_url} label={perfume.name} style={{ width: "100%", height: "100%" }} /></View>
                  <Text style={styles.collectionName} numberOfLines={1}>{perfume.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {!perfumesLoading && others.length > 0 && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>À découvrir aussi</Text>
              <Text style={styles.count}>{others.length} parfum{others.length > 1 ? "s" : ""}</Text>
            </View>
            {others.map((perfume, index) => (
              <PerfumeCard key={perfume.id} perfume={perfume} onPress={openPerfume} index={index}
                isFavorite={isFavorite(perfume.id)} onToggleFavorite={toggle} isInCollection={isInCollection(perfume.id)}
                recommendation={perfume.recommendation} />
            ))}
          </View>
        )}
        <Text style={styles.disclaimer}>Score météo indicatif, basé sur des règles. Le classement s’adapte à vos préférences et à l’occasion.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const serif = Platform.select({ ios: "Georgia", android: "serif", default: "serif" });

const makeStyles = (c: ReturnType<typeof useAppTheme>) => StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: c.background },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 30, gap: 22 },
  masthead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  identity: { gap: 3 },
  wordmark: { color: c.goldText, fontSize: 19, fontWeight: "600", letterSpacing: 4, fontFamily: serif },
  dateLabel: { color: c.textMuted, fontSize: 9, letterSpacing: 2, fontWeight: "600" },
  roundButton: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: c.surface, borderWidth: 1, borderColor: c.cardBorder },
  greetingBlock: { gap: 5 },
  greeting: { color: c.textSecondary, fontSize: 14, fontWeight: "500" },
  headline: { color: c.text, fontFamily: serif, fontWeight: "400", fontSize: 32, letterSpacing: -0.5 },
  subtitle: { color: c.textSecondary, fontSize: 13, lineHeight: 20 },
  eyebrow: { fontSize: 10, fontWeight: "700", letterSpacing: 1.7, color: c.goldText },
  occasionSection: { gap: 10 },
  occasionRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  occasionChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingVertical: 11, paddingHorizontal: 10, borderRadius: 100, backgroundColor: c.surface, borderColor: c.cardBorder, borderWidth: 1 },
  occasionSelected: { backgroundColor: c.gold10, borderColor: c.gold },
  occasionText: { color: c.textSecondary, fontSize: 12, fontWeight: "500" },
  selectedText: { color: c.goldText, fontWeight: "700" },
  loading: { padding: 24, alignItems: "center", gap: 10, backgroundColor: c.surface, borderRadius: 20 },
  notice: { padding: 16, gap: 10, backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.cardBorder },
  retryButton: { minHeight: 44, alignSelf: "flex-start", justifyContent: "center", paddingHorizontal: 12, borderRadius: 10, backgroundColor: c.gold10 },
  retryText: { color: c.goldText, fontWeight: "600", fontSize: 13 },
  hero: { borderWidth: 1, borderColor: c.gold20, backgroundColor: c.surface, borderRadius: 26, padding: 16, gap: 14 },
  heroHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bottleStage: { height: 206, borderRadius: 18, backgroundColor: c.white, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  heroBottle: { width: "88%", height: "88%" },
  heroInfo: { gap: 12 },
  heroTitleRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  heroTitles: { flex: 1, gap: 4 },
  brand: { textTransform: "uppercase", fontSize: 11, color: c.goldText, fontWeight: "600", letterSpacing: 1.1 },
  heroName: { fontFamily: serif, fontSize: 26, lineHeight: 32, color: c.text },
  scoreBadge: { backgroundColor: c.gold10, borderColor: c.gold20, borderWidth: 1, borderRadius: 15, paddingVertical: 10, paddingHorizontal: 12, alignItems: "center" },
  score: { color: c.goldText, fontSize: 24, fontWeight: "600" },
  scoreSuffix: { fontSize: 12, color: c.textSecondary },
  scoreLabel: { color: c.textMuted, fontSize: 9, fontWeight: "700", letterSpacing: 1 },
  owned: { color: c.goldText, fontSize: 12, fontWeight: "600" },
  heroActions: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingTop: 2 },
  primary: { backgroundColor: c.gold, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 14, flexGrow: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  primaryDisabled: { opacity: 0.55 },
  primaryText: { color: c.black, fontSize: 13, fontWeight: "700" },
  secondary: { backgroundColor: c.surfaceLight, borderColor: c.cardBorder, borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 14, flexDirection: "row", alignItems: "center", gap: 6 },
  secondaryText: { color: c.text, fontSize: 13, fontWeight: "600" },
  shortcuts: { flexDirection: "row", gap: 8 },
  shortcut: { flex: 1, borderWidth: 1, borderColor: c.cardBorder, borderRadius: 14, backgroundColor: c.surface, paddingVertical: 14, alignItems: "center", gap: 7 },
  shortcutLabel: { color: c.text, fontSize: 11, fontWeight: "600" },
  sectionHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginBottom: 13, gap: 8 },
  sectionTitle: { color: c.text, fontSize: 21, fontFamily: serif, flexShrink: 1 },
  count: { color: c.textMuted, fontSize: 11 },
  collectionSection: { gap: 2 },
  collectionRow: { gap: 10 },
  collectionTile: { backgroundColor: c.surface, borderRadius: 14, borderWidth: 1, borderColor: c.cardBorder, padding: 8, width: 98, gap: 8 },
  collectionImage: { aspectRatio: 1, backgroundColor: c.white, borderRadius: 9, padding: 4, overflow: "hidden" },
  collectionName: { fontSize: 11, color: c.text, textAlign: "center", fontWeight: "500" },
  disclaimer: { color: c.textMuted, fontSize: 11, lineHeight: 17, textAlign: "center" },
});
