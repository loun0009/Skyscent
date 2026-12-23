import { View, Text, StyleSheet, Platform, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../theme";

interface Props {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  description: string;
  action?: { label: string; onPress: () => void };
}

export function PersonalLibraryEmptyState({ icon, title, description, action }: Props) {
  const c = useAppTheme();
  const styles = makeStyles(c);
  return (
    <View style={styles.card}>
      <View style={styles.iconFrame}>
        <Ionicons name={icon} size={29} color={c.goldText} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {action && (
        <TouchableOpacity accessibilityRole="button" onPress={action.onPress} style={styles.action}>
          <Text style={styles.actionText}>{action.label}</Text>
          <Ionicons name="arrow-forward-outline" size={17} color={c.goldText} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const serif = Platform.select({ ios: "Georgia", android: "serif", default: "serif" });

const makeStyles = (c: ReturnType<typeof useAppTheme>) => StyleSheet.create({
  card: { alignItems: "center", gap: 12, paddingVertical: 36, paddingHorizontal: 24, borderRadius: 22, backgroundColor: c.surface, borderWidth: 1, borderColor: c.cardBorder },
  iconFrame: { width: 66, height: 66, borderRadius: 33, alignItems: "center", justifyContent: "center", backgroundColor: c.gold10, borderWidth: 1, borderColor: c.gold20, marginBottom: 4 },
  title: { color: c.text, fontSize: 23, lineHeight: 28, textAlign: "center", fontFamily: serif },
  description: { color: c.textSecondary, textAlign: "center", fontSize: 14, lineHeight: 22 },
  action: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 14, marginTop: 6, borderRadius: 12, backgroundColor: c.gold10, borderWidth: 1, borderColor: c.gold20 },
  actionText: { color: c.goldText, fontSize: 13, fontWeight: "700" },
});
