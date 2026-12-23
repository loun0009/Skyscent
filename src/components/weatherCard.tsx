import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { WeatherData } from "../types";
import { AppTheme, useAppTheme } from "../theme";

function weatherIcon(condition: string): React.ComponentProps<typeof Ionicons>["name"] {
  switch (condition.toLowerCase()) {
    case "snow": return "snow-outline";
    case "rain":
    case "drizzle": return "rainy-outline";
    case "thunderstorm": return "thunderstorm-outline";
    case "clouds": return "cloud-outline";
    case "clear": return "sunny-outline";
    default: return "partly-sunny-outline";
  }
}

export function WeatherCard({ weather }: { weather: WeatherData }) {
  const colors = useAppTheme();
  const styles = makeStyles(colors);
  return (
    <View style={styles.card}>
      <View style={styles.main}>
        <View style={styles.cityBlock}>
          <View style={styles.location}>
            <Ionicons name="location-outline" color={colors.goldText} size={15} />
            <Text style={styles.city} numberOfLines={1}>{weather.city}</Text>
          </View>
          <Text style={styles.description}>{weather.description}</Text>
        </View>
        <View style={styles.reading}>
          <Ionicons name={weatherIcon(weather.condition)} size={30} color={colors.goldText} />
          <Text style={styles.temp}>{weather.temperature}°</Text>
        </View>
      </View>
      <View style={styles.details}>
        <View style={styles.detail}>
          <Ionicons name="thermometer-outline" size={14} color={colors.textMuted} />
          <Text style={styles.detailText}>Ressenti <Text style={styles.value}>{weather.feelsLike}°</Text></Text>
        </View>
        <View style={styles.detail}>
          <Ionicons name="water-outline" size={14} color={colors.textMuted} />
          <Text style={styles.detailText}>Humidité <Text style={styles.value}>{weather.humidity}%</Text></Text>
        </View>
      </View>
    </View>
  );
}

const makeStyles = (colors: AppTheme) => StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.cardBorder, padding: 18, gap: 13 },
  main: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  cityBlock: { flex: 1, gap: 5 },
  location: { flexDirection: "row", gap: 5, alignItems: "center" },
  city: { color: colors.text, fontSize: 16, fontWeight: "700", flexShrink: 1 },
  description: { color: colors.textSecondary, fontSize: 13, textTransform: "capitalize" },
  reading: { flexDirection: "row", gap: 9, alignItems: "center" },
  temp: { color: colors.text, fontSize: 36, fontWeight: "400", letterSpacing: -1 },
  details: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.cardBorder },
  detail: { flexDirection: "row", alignItems: "center", gap: 5 },
  detailText: { color: colors.textSecondary, fontSize: 12 },
  value: { color: colors.text, fontWeight: "700" },
});
