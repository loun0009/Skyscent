import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Perfume } from "../types";
import { AppTheme, useAppTheme } from "../theme";
import type { RecommendationDetails } from "../utils/recommendationScoring";
import { BottleImage } from "./BottleImage";
import { RecommendationReasons } from "./RecommendationReasons";
import { uniquePerfumeNotes } from "../utils/perfumeNotes";

interface Props {
  perfume: Perfume;
  onPress: (perfume: Perfume) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (id: number) => void;
  index?: number;
  rating?: { average: number; count: number };
  isInCollection?: boolean;
  recommendation?: RecommendationDetails;
}

export function PerfumeCard({
  perfume, onPress, isFavorite = false, onToggleFavorite, rating, isInCollection = false, recommendation,
}: Props) {
  const c = useAppTheme();
  const styles = makeStyles(c);
  const notes = uniquePerfumeNotes(perfume.notes);
  const intensityDot = {
    "légère": c.intensityLightDot, "modérée": c.intensityMediumDot, "intense": c.intensityStrongDot,
  }[perfume.intensity] ?? c.gold;
  return (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Voir ${perfume.name}`} style={styles.card} onPress={() => onPress(perfume)} activeOpacity={0.85}>
      <View style={styles.imageContainer}>
        <BottleImage uri={perfume.image_url} label={perfume.name} style={styles.image} />
        {isInCollection && <View style={styles.collectionBadge}><Ionicons name="checkmark" size={14} color={c.goldText} /></View>}
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.title}>
            <Text style={styles.brand} numberOfLines={1}>{perfume.brand}</Text>
            <Text style={styles.name} numberOfLines={2}>{perfume.name}</Text>
          </View>
          {onToggleFavorite && (
            <TouchableOpacity accessibilityRole="button" accessibilityLabel={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"} accessibilityState={{ selected: isFavorite }}
              style={styles.favorite} onPress={event => { event.stopPropagation(); onToggleFavorite(perfume.id); }} hitSlop={6}>
              <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={21} color={isFavorite ? c.goldText : c.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.meta}>
          {recommendation && <View style={styles.scorePill}>
            <Text style={styles.score}>{recommendation.weatherScore}/100 <Text style={styles.scoreCaption}>météo</Text></Text>
          </View>}
          <View style={styles.intensity}>
            <View style={[styles.dot, { backgroundColor: intensityDot }]} />
            <Text style={styles.intensityText}>{perfume.intensity}</Text>
          </View>
          {!!rating && rating.count > 0 && <Text style={styles.rating}>★ {rating.average.toFixed(1)} ({rating.count})</Text>}
        </View>

        {recommendation ? (
          <RecommendationReasons key={perfume.id} reasons={recommendation.reasons} />
        ) : (
          <Text style={styles.description} numberOfLines={2}>{perfume.description}</Text>
        )}

        <View style={styles.notes}>
          {notes.slice(0, 3).map(note => <Text key={note} style={styles.note} numberOfLines={1}>{note}</Text>)}
          {notes.length > 3 && <Text style={styles.noteCount}>+{notes.length - 3}</Text>}
        </View>
        {isInCollection && <Text style={styles.collectionLabel}>Dans ma collection</Text>}
      </View>
    </TouchableOpacity>
  );
}

const makeStyles = (c: AppTheme) => StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10, padding: 11, backgroundColor: c.surface, borderRadius: 19, borderColor: c.cardBorder, borderWidth: 1 },
  imageContainer: { width: 100, height: 116, flexShrink: 0, borderRadius: 13, backgroundColor: c.white, overflow: "hidden", justifyContent: "center", alignItems: "center", position: "relative" },
  image: { width: 92, height: 108 },
  collectionBadge: { position: "absolute", top: 5, left: 5, width: 23, height: 23, borderRadius: 12, backgroundColor: c.surface, borderWidth: 1, borderColor: c.gold20, alignItems: "center", justifyContent: "center" },
  content: { flex: 1, minWidth: 0, gap: 7 },
  header: { flexDirection: "row", alignItems: "flex-start", gap: 4 },
  title: { flex: 1, minWidth: 0, gap: 3 },
  brand: { color: c.goldText, fontSize: 10, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.6 },
  name: { color: c.text, fontSize: 16, fontWeight: "600", lineHeight: 20 },
  favorite: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 17, backgroundColor: c.surfaceLight },
  meta: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 7 },
  scorePill: { backgroundColor: c.gold10, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 7 },
  score: { color: c.goldText, fontSize: 12, fontWeight: "700" },
  scoreCaption: { fontWeight: "500", fontSize: 10, color: c.textSecondary },
  intensity: { flexDirection: "row", alignItems: "center", gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  intensityText: { fontSize: 11, color: c.textSecondary },
  rating: { color: c.goldText, fontSize: 11 },
  description: { color: c.textSecondary, fontSize: 12, lineHeight: 17 },
  notes: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 5 },
  note: { color: c.textSecondary, fontSize: 10, paddingHorizontal: 7, paddingVertical: 4, backgroundColor: c.surfaceLight, borderRadius: 6, maxWidth: "100%", overflow: "hidden" },
  noteCount: { fontSize: 10, color: c.textMuted },
  collectionLabel: { color: c.goldText, fontSize: 10, fontWeight: "600" },
});
