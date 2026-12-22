import { useState } from "react";
import { Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../theme";

export function RecommendationReasons({ reasons }: { reasons: string[] }) {
  const [expanded, setExpanded] = useState(false);
  const colors = useAppTheme();
  if (!reasons.length) return null;
  const personal = reasons.findIndex(reason => /collection|favoris|préférée|travail|sport|soirée/i.test(reason));
  const indices = [0, personal > 0 ? personal : 1].filter(index => index < reasons.length);
  const compact = indices.map(index => reasons[index]);
  const shown = expanded ? reasons : compact;
  const extra = reasons.length - compact.length;
  return (
    <View style={styles.wrapper}>
      {shown.map((reason, index) => (
        <Text key={index} style={[styles.reason, { color: colors.textSecondary }]}>{reason}</Text>
      ))}
      {extra > 0 && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={event => { event.stopPropagation(); setExpanded(value => !value); }}
          style={styles.more}
          hitSlop={6}
        >
          <Text style={[styles.moreText, { color: colors.goldText }]}>
            {expanded ? "Voir moins" : `+${extra} raisons`}
          </Text>
          <Ionicons name={expanded ? "chevron-up" : "chevron-down"} color={colors.goldText} size={12} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 3 },
  reason: { fontSize: 12, lineHeight: 17 },
  more: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", paddingVertical: 5 },
  moreText: { fontSize: 11, fontWeight: "600" },
});
