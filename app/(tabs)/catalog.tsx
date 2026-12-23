import { isDemoMode } from "../../src/demo/mode";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, ScrollView, ActivityIndicator, Platform } from "react-native";
import { useState, useMemo } from "react";
import { useRouter } from "expo-router";
import { usePerfumes } from "../../src/hooks/usePerfumes";
import { useFavorites } from "../../src/context/FavoritesContext";
import { Perfume } from "../../src/types";
import { useAppTheme } from "../../src/theme";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { BottleImage } from "../../src/components/BottleImage";
import { matchesCatalogSearch } from "../../src/utils/catalogSearch";
import { PerfumeRequestModal } from "../../src/components/PerfumeRequestModal";

type SortOption = "name" | "brand" | "intensity";
type GenderFilter = "tous" | "masculin" | "féminin" | "mixte";
type IntensityFilter = "tous" | "légère" | "modérée" | "intense";
type SeasonFilter = "tous" | "spring" | "summer" | "autumn" | "winter";

const INTENSITY_ORDER = { "légère": 1, "modérée": 2, "intense": 3 };

const SEASON_OPTIONS: { value: SeasonFilter; label: string; emoji: string }[] = [
  { value: "tous", label: "Toutes", emoji: "🗓️" },
  { value: "spring", label: "Printemps", emoji: "🌱" },
  { value: "summer", label: "Été", emoji: "☀️" },
  { value: "autumn", label: "Automne", emoji: "🍂" },
  { value: "winter", label: "Hiver", emoji: "❄️" },
];

const GENDER_OPTIONS: { value: GenderFilter; label: string }[] = [
  { value: "tous", label: "Tous" },
  { value: "masculin", label: "Masculin" },
  { value: "féminin", label: "Féminin" },
  { value: "mixte", label: "Mixte" },
];

const INTENSITY_OPTIONS: { value: IntensityFilter; label: string; emoji: string }[] = [
  { value: "tous", label: "Toutes", emoji: "✨" },
  { value: "légère", label: "Légère", emoji: "🌸" },
  { value: "modérée", label: "Modérée", emoji: "🌺" },
  { value: "intense", label: "Intense", emoji: "🔥" },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "name", label: "Nom A→Z" },
  { value: "brand", label: "Marque A→Z" },
  { value: "intensity", label: "Intensité" },
];

// ← fonction car elle dépend des couleurs du thème
const getIntensityDot = (colors: ReturnType<typeof useAppTheme>): Record<string, string> => ({
  "légère": colors.intensityLightDot,
  "modérée": colors.intensityMediumDot,
  "intense": colors.intensityStrongDot,
});

// ← reçoit styles et colors en props car défini en dehors du composant
const PerfumeGridCard = ({
  perfume,
  onPress,
  isFavorite,
  onToggleFavorite,
  styles,
  colors,
}: {
  perfume: Perfume;
  onPress: (p: Perfume) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  styles: ReturnType<typeof makeStyles>;
  colors: ReturnType<typeof useAppTheme>;
}) => {
  const intensityDot = getIntensityDot(colors);
  return (
    <TouchableOpacity
      style={styles.gridCard}
      onPress={() => onPress(perfume)}
      activeOpacity={0.8}
    >
      <View style={styles.gridImageContainer}>
        <BottleImage uri={perfume.image_url} label={perfume.name} style={styles.gridImage} />
        <TouchableOpacity
          style={styles.gridHeart}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
          accessibilityState={{ selected: isFavorite }}
          onPress={event => { event.stopPropagation(); onToggleFavorite(perfume.id); }}
        >
          <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={19} color={colors.goldText} />
        </TouchableOpacity>
      </View>

      <View style={styles.gridContent}>
        <Text style={styles.gridName} numberOfLines={1}>{perfume.name}</Text>
        <Text style={styles.gridBrand} numberOfLines={1}>{perfume.brand}</Text>
        <View style={styles.gridFooter}>
          <View style={styles.gridDot}>
            <View style={[styles.dot, { backgroundColor: intensityDot[perfume.intensity] }]} />
            <Text style={styles.gridIntensity}>{perfume.intensity}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const ThemePerfumeCard = ({
  perfume,
  onPress,
  styles,
}: {
  perfume: Perfume;
  onPress: (p: Perfume) => void;
  styles: ReturnType<typeof makeStyles>;
}) => (
  <TouchableOpacity
    style={styles.themeCard}
    onPress={() => onPress(perfume)}
    activeOpacity={0.85}
  >
    <View style={styles.themeImageWrapper}>
      <BottleImage uri={perfume.image_url} label={perfume.name} style={styles.themeImage} />
    </View>
    <View style={styles.themeCardText}>
      <Text style={styles.themeName} numberOfLines={1}>{perfume.name}</Text>
      <Text style={styles.themeBrand} numberOfLines={1}>{perfume.brand}</Text>
    </View>
  </TouchableOpacity>
);

export default function CatalogScreen() {
  const router = useRouter();
  const { perfumes, loading, refreshing, stale, error, refresh } = usePerfumes(null);
  const { isFavorite, toggle } = useFavorites();

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("name");
  const [gender, setGender] = useState<GenderFilter>("tous");
  const [intensity, setIntensity] = useState<IntensityFilter>("tous");
  const [season, setSeason] = useState<SeasonFilter>("tous");
  const [showFilters, setShowFilters] = useState(false);
  const [showRequest, setShowRequest] = useState(false);

  const colors = useAppTheme();
  const styles = makeStyles(colors);

  const activeFilterCount = [
    gender !== "tous",
    intensity !== "tous",
    season !== "tous",
  ].filter(Boolean).length;

  const filtered = useMemo(() => {
    let result = [...perfumes];

    if (search.trim()) {
      result = result.filter(p => matchesCatalogSearch(p, search));
    }

    if (gender !== "tous") result = result.filter((p) => p.gender === gender);
    if (intensity !== "tous") result = result.filter((p) => p.intensity === intensity);
    if (season !== "tous") result = result.filter((p) => p.season.includes(season));

    result.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "brand") return a.brand.localeCompare(b.brand);
      if (sortBy === "intensity")
        return (INTENSITY_ORDER[a.intensity] ?? 0) - (INTENSITY_ORDER[b.intensity] ?? 0);
      return 0;
    });

    return result;
  }, [perfumes, search, gender, intensity, season, sortBy]);

  const handlePress = (perfume: Perfume) => {
    router.push({ pathname: "/perfume/[id]", params: { id: perfume.id } });
  };

  const resetFilters = () => {
    setGender("tous");
    setIntensity("tous");
    setSeason("tous");
  };

  const canShowThemeSections = !search.trim() && activeFilterCount === 0;

  const themeSections = useMemo(
    () => {
      const usedIds = new Set<number>();

      const sectionTemplates = [
        {
          key: "favorite",
          title: "Mes favoris",
          subtitle: "Ceux que tu aimes déjà",
          items: perfumes.filter((p) => isFavorite(p.id)),
        },
        {
          key: "ysl",
          title: "Collection Yves Saint Laurent",
          subtitle: "Chic et sensuel",
          items: perfumes.filter((p) =>
            p.brand.toLowerCase().includes("yves saint laurent") ||
            p.brand.toLowerCase().includes("ysl")
          ),
        },
        {
          key: "creators",
          title: "Grands créateurs",
          subtitle: "Marques iconiques à découvrir",
          items: perfumes.filter((p) => {
            const brand = p.brand.toLowerCase();
            return ["tom ford", "le labo", "dior", "chanel", "yves saint laurent", "ysl"].some((name) => brand.includes(name));
          }),
        },
        {
          key: "summer",
          title: "Senteurs d’été",
          subtitle: "Fraîcheur et légèreté",
          items: perfumes.filter((p) => p.season.includes("summer")),
        },
        {
          key: "light",
          title: "Parfums légers",
          subtitle: "Subtils et faciles à porter",
          items: perfumes.filter((p) => p.intensity === "légère"),
        },
        {
          key: "winter",
          title: "Charmes d’hiver",
          subtitle: "Enveloppants et chaleureux",
          items: perfumes.filter((p) => p.season.includes("winter")),
        },
        {
          key: "intense",
          title: "Intenses à découvrir",
          subtitle: "Puissance et caractère",
          items: perfumes.filter((p) => p.intensity === "intense"),
        },
        {
          key: "mixte",
          title: "Essentiels unisexe",
          subtitle: "Parfums pour tous",
          items: perfumes.filter((p) => p.gender === "mixte"),
        },
      ];

      const sections = sectionTemplates.reduce<typeof sectionTemplates>((acc, section) => {
        const uniqueItems = section.items.filter((perfume) => {
          if (usedIds.has(perfume.id)) return false;
          usedIds.add(perfume.id);
          return true;
        });

        if (uniqueItems.length > 0) {
          acc.push({ ...section, items: uniqueItems });
        }

        return acc;
      }, []);

      return sections;
    },
    [perfumes, isFavorite]
  );

  if (loading && perfumes.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.gold} />
      </View>
    );
  }

  if (error && perfumes.length === 0) {
    return (
      <SafeAreaView style={styles.unavailable} edges={["top"]}>
        <Ionicons name="cloud-offline-outline" size={40} color={colors.goldText} />
        <Text style={styles.emptyText}>Le catalogue est momentanément indisponible.</Text>
        <TouchableOpacity style={styles.requestButton} onPress={() => void refresh()} accessibilityRole="button">
          <Text style={styles.requestButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.wrapper} edges={["top"]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={refresh}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <>
            {/* Header */}
            <View style={styles.header}>
              <View><Text style={styles.catalogEyebrow}>{isDemoMode ? "DÉMO · ÉCHANTILLON LOCAL" : "LA COLLECTION"}</Text><Text style={styles.headline}>Le catalogue</Text></View>
              <Text style={styles.counter}>
                {filtered.length} parfum{filtered.length > 1 ? "s" : ""}
              </Text>
            </View>

            {stale && (
              <View style={styles.staleBanner}>
                <Ionicons name="cloud-offline-outline" size={19} color={colors.goldText} />
                <Text style={styles.staleText}>Catalogue chargé précédemment. Actualisation indisponible.</Text>
                <TouchableOpacity onPress={() => void refresh()} accessibilityRole="button" accessibilityLabel="Réactualiser le catalogue">
                  <Text style={styles.requestButtonText}>Réessayer</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Barre de recherche */}
            <View style={styles.searchContainer}>
              <Ionicons name="search-outline" size={20} color={colors.goldText} />
              <TextInput
                style={styles.searchInput}
                placeholder="Rechercher un parfum ou une marque..."
                placeholderTextColor={colors.textMuted}
                value={search}
                onChangeText={setSearch}
                autoCorrect={false}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Ionicons name="close-circle-outline" size={19} color={colors.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            {/* Tri + ouverture des filtres */}
            <View style={styles.controlsRow}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.sortRow}
              >
                {SORT_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[styles.sortPill, sortBy === option.value && styles.sortPillActive]}
                    onPress={() => setSortBy(option.value)}
                  >
                    <Text style={[styles.sortText, sortBy === option.value && styles.sortTextActive]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <TouchableOpacity
                style={[styles.filterButton, activeFilterCount > 0 && styles.filterButtonActive]}
                onPress={() => setShowFilters(true)}
              >
                <Ionicons name="options-outline" size={19} color={colors.goldText} />
                {activeFilterCount > 0 && <Text style={styles.filterButtonText}>{activeFilterCount}</Text>}
              </TouchableOpacity>
            </View>

            {filtered.length > 0 && (
              <TouchableOpacity style={styles.requestBanner} onPress={() => setShowRequest(true)} accessibilityRole="button" accessibilityLabel="Parfum introuvable ? Proposer une référence">
                <Ionicons name="add-circle-outline" size={21} color={colors.goldText} />
                <View style={styles.requestBannerCopy}>
                  <Text style={styles.requestButtonText}>Parfum introuvable ?</Text>
                  <Text style={styles.requestCaption}>Propose une référence à ajouter.</Text>
                </View>
                <Ionicons name="chevron-forward" size={17} color={colors.goldText} />
              </TouchableOpacity>
            )}

            {canShowThemeSections && themeSections.length > 0 && (
              <>
                <View style={styles.themeSections}>
                  {themeSections.map((section) => (
                    <View key={section.key} style={styles.themeSection}>
                      <View style={styles.themeHeader}>
                        <View>
                          <Text style={styles.themeTitle}>{section.title}</Text>
                          <Text style={styles.themeSubtitle}>{section.subtitle}</Text>
                        </View>
                      </View>
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.themeCardsRow}
                      >
                        {section.items.slice(0, 5).map((perfume) => (
                          <ThemePerfumeCard
                            key={perfume.id}
                            perfume={perfume}
                            styles={styles}
                            onPress={handlePress}
                          />
                        ))}
                      </ScrollView>
                    </View>
                  ))}
                </View>
                <View style={styles.sectionDivider}>
                  <Text style={styles.sectionDividerText}>Catalogue complet</Text>
                </View>
              </>
            )}
          </>
        }
        renderItem={({ item }) => (
          <PerfumeGridCard
            perfume={item}
            onPress={handlePress}
            isFavorite={isFavorite(item.id)}
            onToggleFavorite={toggle}
            styles={styles}
            colors={colors}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={40} color={colors.goldText} />
            <Text style={styles.emptyText}>Aucun parfum trouvé</Text>
            {activeFilterCount > 0 && (
              <TouchableOpacity onPress={resetFilters} accessibilityRole="button" style={styles.requestButton}>
                <Text style={styles.requestButtonText}>Réinitialiser les filtres</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => setShowRequest(true)} style={styles.requestButton} accessibilityRole="button" accessibilityLabel="Parfum introuvable ? Proposer une référence">
              <Ionicons name="add-circle-outline" size={19} color={colors.goldText} />
              <Text style={styles.requestButtonText}>Parfum introuvable ?</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {showRequest && (
        <PerfumeRequestModal initialName={search} perfumes={perfumes} onClose={() => setShowRequest(false)} />
      )}

      {/* Modal filtres */}
      <Modal
        visible={showFilters}
        animationType="slide"
        transparent
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filtres</Text>
              {activeFilterCount > 0 && (
                <TouchableOpacity onPress={resetFilters}>
                  <Text style={styles.resetText}>Réinitialiser</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Genre */}
            <Text style={styles.filterLabel}>Genre</Text>
            <View style={styles.pillsRow}>
              {GENDER_OPTIONS.map((o) => (
                <TouchableOpacity
                  key={o.value}
                  style={[styles.pill, gender === o.value && styles.pillActive]}
                  onPress={() => setGender(o.value)}
                >
                  <Text style={[styles.pillText, gender === o.value && styles.pillTextActive]}>
                    {o.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Intensité */}
            <Text style={styles.filterLabel}>Intensité</Text>
            <View style={styles.pillsRow}>
              {INTENSITY_OPTIONS.map((o) => (
                <TouchableOpacity
                  key={o.value}
                  style={[styles.pill, intensity === o.value && styles.pillActive]}
                  onPress={() => setIntensity(o.value)}
                >
                  <Text style={[styles.pillText, intensity === o.value && styles.pillTextActive]}>
                    {o.emoji} {o.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Saison */}
            <Text style={styles.filterLabel}>Saison</Text>
            <View style={styles.pillsRow}>
              {SEASON_OPTIONS.map((o) => (
                <TouchableOpacity
                  key={o.value}
                  style={[styles.pill, season === o.value && styles.pillActive]}
                  onPress={() => setSeason(o.value)}
                >
                  <Text style={[styles.pillText, season === o.value && styles.pillTextActive]}>
                    {o.emoji} {o.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.applyButton}
              onPress={() => setShowFilters(false)}
            >
              <Text style={styles.applyText}>
                Afficher {filtered.length} parfum{filtered.length > 1 ? "s" : ""}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ReturnType<typeof useAppTheme>) =>
  StyleSheet.create({
    wrapper: {
      flex: 1,
      backgroundColor: colors.background,
    },
    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 12,
    },
    catalogEyebrow: { fontSize: 10, fontWeight: "700", color: colors.goldText, letterSpacing: 1.7, marginBottom: 5 },
    headline: {
      fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
      fontSize: 31,
      fontWeight: "400",
      color: colors.text,
    },
    counter: {
      fontSize: 13,
      color: colors.goldText,
      fontWeight: "600",
    },
    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      marginHorizontal: 20,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.gold30,
      gap: 10,
    },
    searchIcon: {
      fontSize: 16,
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
    },
    searchClear: {
      fontSize: 14,
      color: colors.textMuted,
    },
    controlsRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingRight: 20,
      marginBottom: 12,
      gap: 8,
    },
    sortRow: {
      paddingLeft: 20,
      gap: 8,
    },
    sortPill: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    sortPillActive: {
      backgroundColor: colors.gold15,
      borderColor: colors.gold,
    },
    sortText: {
      fontSize: 12,
      color: colors.textSecondary,
      fontWeight: "600",
    },
    sortTextActive: {
      color: colors.goldText,
    },
    filterButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 13,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    filterButtonActive: {
      backgroundColor: colors.gold10,
      borderColor: colors.gold,
    },
    filterButtonText: {
      fontSize: 14,
      color: colors.goldText,
    },
    listContent: {
      paddingHorizontal: 12,
      paddingBottom: 40,
    },
    row: {
      justifyContent: "space-between",
      paddingHorizontal: 8,
    },
    gridCard: {
      width: "48%",
      backgroundColor: colors.surface,
      borderRadius: 16,
      marginBottom: 12,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    gridImageContainer: {
      height: 154,
      margin: 8,
      borderRadius: 12,
      backgroundColor: colors.white,
      position: "relative",
      overflow: "hidden",
      justifyContent: "center",
      alignItems: "center",
    },
    gridImage: {
      width: "90%",
      height: "90%",
    },
    gridHeart: {
      position: "absolute",
      top: 8,
      right: 8,
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.background,
      justifyContent: "center",
      alignItems: "center",
    },
    gridHeartText: {
      fontSize: 14,
    },
    gridContent: {
      padding: 10,
    },
    gridName: {
      fontSize: 13,
      fontWeight: "bold",
      color: colors.text,
      marginBottom: 2,
    },
    gridBrand: {
      fontSize: 11,
      color: colors.goldText,
      marginBottom: 6,
    },
    gridFooter: {
      flexDirection: "row",
      alignItems: "center",
    },
    gridDot: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    gridIntensity: {
      fontSize: 10,
      color: colors.textSecondary,
    },
    empty: {
      alignItems: "center",
      marginTop: 60,
    },
    emptyEmoji: {
      fontSize: 48,
      marginBottom: 12,
    },
    emptyText: {
      fontSize: 15,
      color: colors.textSecondary,
    },
    unavailable: {
      flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center", padding: 24, gap: 12,
    },
    staleBanner: {
      flexDirection: "row", alignItems: "center", gap: 8, marginHorizontal: 20, marginBottom: 12,
      padding: 12, borderWidth: 1, borderColor: colors.gold30, borderRadius: 12, backgroundColor: colors.gold05,
    },
    staleText: { flex: 1, fontSize: 12, lineHeight: 17, color: colors.textSecondary },
    requestBanner: {
      marginHorizontal: 20, marginBottom: 12, padding: 12, borderWidth: 1, borderColor: colors.gold30,
      borderRadius: 12, backgroundColor: colors.gold05, flexDirection: "row", alignItems: "center", gap: 10,
    },
    requestBannerCopy: { flex: 1 },
    requestCaption: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
    requestButton: {
      marginTop: 12, minHeight: 44, paddingHorizontal: 14, paddingVertical: 9, flexDirection: "row", gap: 8,
      justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: colors.gold30, borderRadius: 12,
      backgroundColor: colors.gold05,
    },
    requestButtonText: { color: colors.goldText, fontSize: 13, fontWeight: "700" },
    modalOverlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: "flex-end",
    },
    modalContainer: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 24,
      paddingBottom: 40,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 24,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.text,
    },
    themeSections: {
      paddingTop: 8,
      paddingBottom: 16,
    },
    themeSection: {
      marginBottom: 16,
    },
    themeHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
      paddingHorizontal: 20,
    },
    themeTitle: {
      fontSize: 18,
      fontWeight: "bold",
      color: colors.text,
    },
    themeSubtitle: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 4,
    },
    themeCardsRow: {
      paddingLeft: 20,
      paddingRight: 20,
    },
    sectionDivider: {
      marginTop: 18,
      marginBottom: 10,
      paddingHorizontal: 20,
      paddingVertical: 12,
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.cardBorder,
    },
    sectionDividerText: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.text,
    },
    themeCard: {
      width: 170,
      backgroundColor: colors.surface,
      borderRadius: 18,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.cardBorder,
      marginRight: 12,
    },
    themeImageWrapper: {
      height: 120,
      margin: 8,
      borderRadius: 12,
      backgroundColor: colors.white,
      overflow: "hidden",
      justifyContent: "center",
      alignItems: "center",
    },
    themeImage: {
      width: "90%",
      height: "90%",
    },
    themeCardText: {
      padding: 12,
    },
    themeName: {
      fontSize: 13,
      fontWeight: "bold",
      color: colors.text,
    },
    themeBrand: {
      fontSize: 11,
      color: colors.goldText,
      marginTop: 4,
    },
    resetText: {
      fontSize: 13,
      color: colors.error,
      fontWeight: "600",
    },
    filterLabel: {
      fontSize: 12,
      fontWeight: "bold",
      color: colors.goldText,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 10,
      marginTop: 16,
    },
    pillsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    pill: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.surfaceLight,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    pillActive: {
      backgroundColor: colors.gold15,
      borderColor: colors.gold,
    },
    pillText: {
      fontSize: 13,
      color: colors.textSecondary,
      fontWeight: "500",
    },
    pillTextActive: {
      color: colors.goldText,
      fontWeight: "600",
    },
    applyButton: {
      backgroundColor: colors.gold,
      padding: 16,
      borderRadius: 12,
      alignItems: "center",
      marginTop: 24,
    },
    applyText: {
      color: colors.white,
      fontWeight: "bold",
      fontSize: 15,
    },
  });