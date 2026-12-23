import { isDemoMode } from "../demo/mode";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { WeatherSource } from "../hooks/useWeather";
import { searchWeatherCities, weatherCityKey, weatherCityLabel, type WeatherCity } from "../services/weatherApi";
import { useAppTheme } from "../theme";

interface Props {
  source: WeatherSource;
  weatherLoading: boolean;
  weatherError: string | null;
  onSelectCity: (city: WeatherCity) => void | Promise<void>;
  onUseGPS: () => void | Promise<void>;
}

export function WeatherLocationPicker({ source, weatherLoading, weatherError, onSelectCity, onUseGPS }: Props) {
  const colors = useAppTheme();
  const styles = makeStyles(colors);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<WeatherCity[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const searchId = useRef(0);

  // The search remains available during a slow GPS request and opens immediately if it fails.
  const open = expanded;
  useEffect(() => { if (weatherError && !weatherLoading) setExpanded(true); }, [weatherError, weatherLoading]);

  useEffect(() => () => { searchId.current += 1; }, []);

  function clearSearch() {
    searchId.current += 1;
    setResults([]);
    setSearching(false);
    setSearchError(null);
  }

  async function search() {
    const term = query.trim();
    clearSearch();
    if (term.length < 2) {
      setSearchError("Saisissez au moins deux caractères.");
      return;
    }
    const id = ++searchId.current;
    setSearching(true);
    try {
      const cities = await searchWeatherCities(term);
      if (searchId.current !== id) return;
      setResults(cities);
      if (!cities.length) setSearchError("Aucune ville trouvée. Vérifiez le nom ou ajoutez le code du pays (ex. Paris, FR).");
    } catch {
      if (searchId.current === id) setSearchError("Recherche indisponible. Réessayez.");
    } finally {
      if (searchId.current === id) setSearching(false);
    }
  }

  function choose(city: WeatherCity) {
    clearSearch();
    setExpanded(false);
    setQuery("");
    Keyboard.dismiss();
    void onSelectCity(city);
  }

  function switchToGPS() {
    clearSearch();
    setExpanded(false);
    setQuery("");
    Keyboard.dismiss();
    void onUseGPS();
  }

  function toggle() {
    if (open) {
      clearSearch();
      setExpanded(false);
    } else {
      setExpanded(true);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.labelBlock}>
          <Text style={styles.label}>MÉTÉO DE RÉFÉRENCE</Text>
          <Text style={styles.source}>{source.type === "city" ? weatherCityLabel(source.city) : isDemoMode ? "Paris (position fictive)" : "Ma position (GPS)"}</Text>
        </View>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: open }}
          accessibilityLabel="Choisir une ville" onPress={toggle} style={styles.button}>
          <Ionicons name="search-outline" size={16} color={colors.goldText} />
          <Text style={styles.buttonText}>Ville</Text>
        </TouchableOpacity>
      </View>
      {open && (
        <View style={styles.form}>
          <Text style={styles.helper}>Recherchez une ville. Vous pouvez préciser le pays : Paris, FR.</Text>
          <View style={styles.inputRow}>
            <TextInput accessibilityLabel="Nom de la ville" placeholder="Nom de la ville"
              placeholderTextColor={colors.textMuted} autoCorrect={false} autoCapitalize="words"
              value={query} onChangeText={value => { clearSearch(); setQuery(value); }}
              returnKeyType="search" onSubmitEditing={() => void search()} style={styles.input} />
            <TouchableOpacity accessibilityRole="button" onPress={() => void search()}
              accessibilityLabel="Rechercher la ville" style={styles.button}>
              {searching ? <ActivityIndicator size="small" color={colors.goldText} /> : <Ionicons name="search" size={16} color={colors.goldText} />}
              <Text style={styles.buttonText}>Rechercher</Text>
            </TouchableOpacity>
          </View>
          {searchError && <Text accessibilityLiveRegion="polite" style={styles.helper}>{searchError}</Text>}
          {results.map(city => {
            const label = weatherCityLabel(city);
            const ambiguousLabel = results.filter(other => weatherCityLabel(other) === label).length > 1;
            return (
              <TouchableOpacity key={weatherCityKey(city)} accessibilityRole="button"
                accessibilityLabel={`Choisir ${label}${ambiguousLabel ? `, ${city.latitude.toFixed(3)}, ${city.longitude.toFixed(3)}` : ""}`}
                onPress={() => choose(city)} style={styles.result}>
                <Ionicons name="location-outline" color={colors.goldText} size={16} />
                <View style={styles.labelBlock}>
                  <Text style={styles.source}>{label}</Text>
                  {ambiguousLabel && <Text style={styles.helper}>{city.latitude.toFixed(3)}, {city.longitude.toFixed(3)}</Text>}
                </View>
                <Ionicons name="chevron-forward" color={colors.textMuted} size={16} />
              </TouchableOpacity>
            );
          })}
        </View>
      )}
      {(source.type === "city" || !!weatherError || open) && (
        <TouchableOpacity accessibilityRole="button" onPress={switchToGPS} style={styles.gpsButton}>
          <Ionicons name="navigate-outline" color={colors.goldText} size={16} />
          <Text style={styles.buttonText}>{isDemoMode ? "Revenir à Paris (démo)" : "Utiliser le GPS"}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const makeStyles = (c: ReturnType<typeof useAppTheme>) => StyleSheet.create({
  container: { gap: 12, padding: 14, borderRadius: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: c.cardBorder },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  labelBlock: { flex: 1, gap: 4 },
  label: { color: c.textMuted, fontSize: 10, fontWeight: "700", letterSpacing: 0.8 },
  source: { color: c.text, fontSize: 13, fontWeight: "600", flexShrink: 1 },
  button: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: c.gold10, paddingHorizontal: 10, borderRadius: 12 },
  buttonText: { color: c.goldText, fontSize: 12, fontWeight: "600" },
  gpsButton: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 7, alignSelf: "flex-start" },
  form: { gap: 9 },
  helper: { color: c.textSecondary, fontSize: 12, lineHeight: 18 },
  inputRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  input: { flex: 1, minHeight: 44, backgroundColor: c.surfaceLight, borderColor: c.cardBorder, borderWidth: 1, borderRadius: 10, color: c.text, padding: 10 },
  result: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44, paddingVertical: 9, borderTopColor: c.cardBorder, borderTopWidth: StyleSheet.hairlineWidth },
});
