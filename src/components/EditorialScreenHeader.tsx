import { isDemoMode } from "../demo/mode";
import type { ReactNode } from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../theme";

export const editorialSerif = Platform.select({ ios: "Georgia", android: "serif", default: "serif" });

interface EditorialScreenHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  action?: ReactNode;
}

/** Shared hierarchy for SkyScent's secondary screens. Parent owns safe area and scroll. */
export function EditorialScreenHeader({ eyebrow, title, subtitle, onBack, action }: EditorialScreenHeaderProps) {
  const colors = useAppTheme();
  return (
    <View style={styles.container}>
      <View style={styles.top}>
        {onBack && (
          <TouchableOpacity onPress={onBack} accessibilityRole="button" accessibilityLabel="Retour"
            style={[styles.back, { borderColor: colors.cardBorder, backgroundColor: colors.surface }]}>
            <Ionicons name="chevron-back" size={23} color={colors.goldText} />
          </TouchableOpacity>
        )}
        <Text style={[styles.eyebrow, { color: colors.goldText }]}>{isDemoMode ? "DÉMO · " : ""}{eyebrow.toUpperCase()}</Text>
        {action}
      </View>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>{title}</Text>
      {!!subtitle && <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 7 },
  top: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 26 },
  back: { height: 44, width: 44, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  eyebrow: { flex: 1, fontSize: 10, fontWeight: "700", letterSpacing: 1.7 },
  title: { fontSize: 32, fontFamily: editorialSerif, fontWeight: "400", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, lineHeight: 20 },
});
