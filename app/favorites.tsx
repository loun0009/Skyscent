import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFavorites } from "../src/context/FavoritesContext";
import { PerfumeCard } from "../src/components/perfumeCard";
import { EditorialScreenHeader } from "../src/components/EditorialScreenHeader";
import { PersonalLibraryEmptyState } from "../src/components/PersonalLibraryEmptyState";
import type { Perfume } from "../src/types";
import { useAppTheme } from "../src/theme";

export default function FavoritesScreen() {
  const router = useRouter();
  const { favoritePerfumes, favoriteIds, isFavorite, toggle, loading, catalogError, refreshCatalog } = useFavorites();
  const c = useAppTheme();
  const styles = makeStyles(c);
  const numberOfFavorites = favoriteIds.length;

  function handlePress(perfume: Perfume) {
    router.push({ pathname: "/perfume/[id]", params: { id: perfume.id } });
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.wrapper}>
      <FlatList
        data={loading ? [] : favoritePerfumes}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <EditorialScreenHeader eyebrow="VOS COUPS DE CŒUR" title="Vos favoris"
              subtitle="Les fragrances que vous aimez, réunies au même endroit."
              onBack={() => router.back()} />
            {!loading && numberOfFavorites > 0 && (
              <View style={styles.summary}>
                <View style={styles.iconFrame}><Ionicons name="heart" size={20} color={c.goldText} /></View>
                <View style={styles.summaryText}>
                  <Text style={styles.summaryTitle}>{numberOfFavorites} parfum{numberOfFavorites > 1 ? "s" : ""} enregistré{numberOfFavorites > 1 ? "s" : ""}</Text>
                  <Text style={styles.summarySubtitle}>Votre sélection personnelle</Text>
                </View>
              </View>
            )}
            {!loading && favoritePerfumes.length > 0 && catalogError && (
              <View style={styles.notice}>
                <Text style={styles.summarySubtitle}>Catalogue en cache. Impossible de récupérer les dernières données pour le moment.</Text>
                <TouchableOpacity accessibilityRole="button" onPress={() => void refreshCatalog()} style={styles.retry}>
                  <Text style={styles.retryText}>Actualiser le catalogue</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={c.goldText} />
            <Text style={styles.summarySubtitle}>Chargement des favoris…</Text>
          </View>
        ) : numberOfFavorites > 0 ? (
          <PersonalLibraryEmptyState icon="cloud-offline-outline" title="Favoris indisponibles"
            description="Vos favoris sont enregistrés, mais leurs fiches ne sont pas encore disponibles."
            action={{ label: "Réessayer", onPress: () => void refreshCatalog() }} />
        ) : (
          <PersonalLibraryEmptyState icon="heart-outline" title="Aucun favori pour l’instant"
            description="Touchez le cœur d’un parfum pour l’ajouter à votre sélection."
            action={{ label: "Explorer le catalogue", onPress: () => router.push("/catalog") }} />
        )}
        renderItem={({ item }) => (
          <PerfumeCard perfume={item} onPress={handlePress} isFavorite={isFavorite(item.id)} onToggleFavorite={toggle} />
        )}
      />
    </SafeAreaView>
  );
}

const makeStyles = (c: ReturnType<typeof useAppTheme>) => StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: c.background },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 28 },
  header: { gap: 20, marginBottom: 20 },
  summary: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 18, backgroundColor: c.surface, borderWidth: 1, borderColor: c.cardBorder },
  iconFrame: { width: 44, height: 44, borderRadius: 22, backgroundColor: c.gold10, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: c.gold20 },
  summaryText: { flex: 1, gap: 3 },
  summaryTitle: { color: c.text, fontSize: 15, fontWeight: "700" },
  summarySubtitle: { color: c.textSecondary, fontSize: 12, lineHeight: 18 },
  notice: { padding: 14, gap: 8, backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.cardBorder },
  retry: { minHeight: 44, alignSelf: "flex-start", justifyContent: "center", borderRadius: 10, paddingHorizontal: 10, backgroundColor: c.gold10 },
  retryText: { color: c.goldText, fontSize: 13, fontWeight: "700" },
  loading: { padding: 28, gap: 12, alignItems: "center", backgroundColor: c.surface, borderRadius: 20, borderWidth: 1, borderColor: c.cardBorder },
});
