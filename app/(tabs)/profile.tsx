import {
  ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, ScrollView,
  StyleSheet, Switch, Text, TextInput, TouchableOpacity, View,
} from "react-native";
import { useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../src/context/AuthContext";
import { useAppTheme } from "../../src/theme";
import { useTheme } from "../../src/context/ThemeContext";
import { useCollection } from "../../src/context/CollectionContext";
import { usePerfumes } from "../../src/hooks/usePerfumes";
import { BottleImage } from "../../src/components/BottleImage";
import { EditorialScreenHeader } from "../../src/components/EditorialScreenHeader";
import { matchesCatalogSearch } from "../../src/utils/catalogSearch";
import type { User } from "../../src/types";

type IconName = React.ComponentProps<typeof Ionicons>["name"];
type Gender = NonNullable<User["gender"]>;
type Intensity = NonNullable<User["preferred_intensity"]>;
type Season = NonNullable<User["preferred_season"]>;

const serif = Platform.select({ ios: "Georgia", android: "serif", default: "serif" });
const STEPS = 5;

const GENDER_OPTIONS: { value: Gender; label: string; icon: IconName }[] = [
  { value: "femme", label: "Femme", icon: "female-outline" },
  { value: "homme", label: "Homme", icon: "male-outline" },
  { value: "autre", label: "Autre", icon: "person-outline" },
];
const INTENSITY_OPTIONS: { value: Intensity; label: string; icon: IconName; desc: string }[] = [
  { value: "légère", label: "Légère", icon: "leaf-outline", desc: "Discrète et fraîche" },
  { value: "modérée", label: "Modérée", icon: "flower-outline", desc: "Équilibrée et polyvalente" },
  { value: "intense", label: "Intense", icon: "flame-outline", desc: "Puissante et envoûtante" },
];
const SEASON_OPTIONS: { value: Season; label: string; icon: IconName }[] = [
  { value: "spring", label: "Printemps", icon: "leaf-outline" },
  { value: "summer", label: "Été", icon: "sunny-outline" },
  { value: "autumn", label: "Automne", icon: "partly-sunny-outline" },
  { value: "winter", label: "Hiver", icon: "snow-outline" },
];
const SHORTCUTS = [
  { route: "/history", label: "Historique", desc: "Vos parfums portés", icon: "time-outline" },
  { route: "/favorites", label: "Favoris", desc: "Vos coups de cœur", icon: "heart-outline" },
  { route: "/stats", label: "Statistiques", desc: "Vos habitudes", icon: "stats-chart-outline" },
  { route: "/settings", label: "Paramètres", desc: "Vos préférences", icon: "settings-outline" },
] as const;

const ONBOARDING = [
  { icon: "sparkles-outline", title: "Bienvenue chez SkyScent.", subtitle: "Commençons par faire connaissance. Comment t’appelles-tu ?" },
  { icon: "person-outline", title: "Un peu plus sur toi.", subtitle: "Pour te recommander les parfums qui te correspondent." },
  { icon: "flower-outline", title: "Ton intensité préférée.", subtitle: "Quelle intensité correspond le mieux à ta personnalité ?" },
  { icon: "calendar-outline", title: "Ta saison préférée.", subtitle: "On adaptera les recommandations à ta saison favorite." },
  { icon: "layers-outline", title: "Ta collection.", subtitle: "Sélectionne les parfums que tu possèdes déjà. Tu pourras en ajouter d’autres plus tard." },
] as const;

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut, updateUserProfile } = useAuth();
  const { addMany } = useCollection();
  const { perfumes, loading: perfumesLoading, error: perfumeError, stale: catalogStale, refresh: refreshPerfumes } = usePerfumes(null);
  const colors = useAppTheme();
  const { isDark, themeMode, setThemeMode, toggleTheme } = useTheme();
  const styles = makeStyles(colors);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState(user?.first_name ?? "");
  const [lastName, setLastName] = useState(user?.last_name ?? "");
  const [age, setAge] = useState(user?.age?.toString() ?? "");
  const [gender, setGender] = useState<Gender | null>(user?.gender ?? null);
  const [step, setStep] = useState(1);
  const [intensity, setIntensity] = useState<Intensity | null>(user?.preferred_intensity ?? null);
  const [season, setSeason] = useState<Season | null>(user?.preferred_season ?? null);
  const [selectedPerfumes, setSelectedPerfumes] = useState<number[]>([]);
  const [collectionSearch, setCollectionSearch] = useState("");
  const busy = useRef(false);

  const filteredPerfumes = useMemo(() =>
    step === STEPS && collectionSearch.trim()
      ? perfumes.filter(perfume => matchesCatalogSearch(perfume, collectionSearch))
      : perfumes, [perfumes, step, collectionSearch]);

  const toggleSelectPerfume = (id: number) => {
    setSelectedPerfumes(prev => prev.includes(id) ? prev.filter(value => value !== id) : [...prev, id]);
  };

  function canProceed() {
    if (step === 1) return firstName.trim().length > 0 && lastName.trim().length > 0;
    if (step === 2) return gender !== null;
    if (step === 3) return intensity !== null;
    if (step === 4) return season !== null;
    return step === STEPS;
  }

  function goNext() {
    if (!saving && canProceed()) {
      setFormError(null);
      setStep(value => Math.min(STEPS, value + 1));
    }
  }

  function beginEdit() {
    setFirstName(user?.first_name ?? "");
    setLastName(user?.last_name ?? "");
    setAge(user?.age?.toString() ?? "");
    setGender(user?.gender ?? null);
    setFormError(null);
    setEditing(true);
  }

  async function handleFinish() {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setFormError(null);
    try {
      const updated = await updateUserProfile({
        first_name: firstName.trim(), last_name: lastName.trim(),
        gender: gender ?? undefined, preferred_intensity: intensity ?? undefined,
        preferred_season: season ?? undefined, onboarding_completed: true,
      });
      if (!updated) {
        setFormError("Impossible d’enregistrer ton profil. Réessaie.");
        return;
      }
      if (selectedPerfumes.length > 0) {
        try {
          await addMany(selectedPerfumes);
        } catch {
          Alert.alert("Collection", "Ton profil est enregistré. Réessaie d’ajouter les parfums depuis le catalogue.");
        }
      }
    } catch {
      setFormError("Impossible d’enregistrer ton profil. Réessaie.");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  async function handleSave() {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setFormError(null);
    try {
      const updated = await updateUserProfile({
        first_name: firstName.trim(), last_name: lastName.trim(),
        age: age.trim() ? parseInt(age.trim(), 10) : undefined, gender: gender ?? undefined,
      });
      if (updated) setEditing(false);
      else setFormError("Impossible d’enregistrer tes informations. Réessaie.");
    } catch {
      setFormError("Impossible d’enregistrer tes informations. Réessaie.");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  // First login: the existing five-step onboarding, with a virtualized
  // catalogue on the fifth step (not a FlatList nested in a ScrollView).
  if (!user?.onboarding_completed) {
    const current = ONBOARDING[step - 1];
    const canContinue = canProceed() && !saving;
    return (
      <SafeAreaView style={styles.wrapper} edges={["top"]}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={styles.onboardingTop}>
            <View style={styles.progressHeading}>
              {step > 1 ? (
                <TouchableOpacity style={styles.roundButton} accessibilityRole="button" accessibilityLabel="Étape précédente"
                  disabled={saving} onPress={() => { setFormError(null); setStep(value => Math.max(1, value - 1)); }}>
                  <Ionicons name="arrow-back-outline" size={21} color={colors.goldText} />
                </TouchableOpacity>
              ) : <Text style={styles.wordmark}>SKYSCENT</Text>}
              <Text style={styles.eyebrow}>ÉTAPE {step} SUR {STEPS}</Text>
            </View>
            <View style={styles.progressTrack} accessibilityLabel={`Étape ${step} sur ${STEPS}`}>
              {Array.from({ length: STEPS }, (_, i) => <View key={i} style={[styles.progressPart, i < step && styles.progressActive]} />)}
            </View>
          </View>
          {step === STEPS ? (
            <FlatList
              style={styles.flex}
              contentContainerStyle={styles.onboardingList}
              data={filteredPerfumes}
              keyExtractor={item => item.id.toString()}
              numColumns={2}
              extraData={selectedPerfumes}
              columnWrapperStyle={styles.collectionRow}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                <>
                  <View style={styles.onboardingIcon}><Ionicons name={current.icon} size={29} color={colors.goldText} /></View>
                  <Text style={styles.onboardingTitle} accessibilityRole="header">{current.title}</Text>
                  <Text style={styles.onboardingSubtitle}>{current.subtitle}</Text>
                  <View style={styles.searchBox}>
                    <Ionicons name="search-outline" size={19} color={colors.goldText} />
                    <TextInput style={styles.searchInput} value={collectionSearch} onChangeText={setCollectionSearch}
                      placeholder="Rechercher un parfum ou une marque" placeholderTextColor={colors.textMuted}
                      accessibilityLabel="Rechercher dans la collection" autoCorrect={false} />
                    {!!collectionSearch && (
                      <TouchableOpacity style={styles.clearSearch} accessibilityRole="button" accessibilityLabel="Effacer la recherche"
                        onPress={() => setCollectionSearch("")}>
                        <Ionicons name="close-circle-outline" size={20} color={colors.textSecondary} />
                      </TouchableOpacity>
                    )}
                  </View>
                  <Text style={styles.collectionCount} accessibilityLiveRegion="polite">
                    {selectedPerfumes.length} parfum{selectedPerfumes.length !== 1 ? "s" : ""} sélectionné{selectedPerfumes.length !== 1 ? "s" : ""}
                  </Text>
                  {catalogStale && <Text style={styles.helpText}>Catalogue chargé précédemment. Actualisation indisponible.</Text>}
                </>
              }
              renderItem={({ item }) => {
                const selected = selectedPerfumes.includes(item.id);
                return (
                  <TouchableOpacity
                    style={[styles.collectionCard, selected && styles.selectedSurface]}
                    onPress={() => toggleSelectPerfume(item.id)}
                    accessibilityRole="button" accessibilityLabel={`${item.name}, ${item.brand}`}
                    accessibilityState={{ selected, disabled: saving }} disabled={saving} activeOpacity={0.85}
                  >
                    <View style={styles.collectionImageContainer}>
                      <BottleImage uri={item.image_url} label={item.name} style={styles.collectionImage} />
                      {selected && <View style={styles.collectionCheck}><Ionicons name="checkmark" size={18} color={colors.black} /></View>}
                    </View>
                    <Text style={styles.collectionBrand} numberOfLines={1}>{item.brand}</Text>
                    <Text style={styles.collectionName} numberOfLines={2}>{item.name}</Text>
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                perfumesLoading ? <ActivityIndicator color={colors.goldText} /> :
                <View style={styles.empty}>
                  <Text style={styles.helpText}>{perfumeError ? "Catalogue momentanément indisponible." : "Aucun parfum trouvé."}</Text>
                  {perfumeError && <TouchableOpacity style={styles.roundedAction} onPress={() => void refreshPerfumes()} accessibilityRole="button"><Text style={styles.actionText}>Réessayer</Text></TouchableOpacity>}
                </View>
              }
            />
          ) : (
            <ScrollView style={styles.flex} contentContainerStyle={styles.onboardingBody}
              keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={styles.onboardingIcon}><Ionicons name={current.icon} size={29} color={colors.goldText} /></View>
              <Text style={styles.onboardingTitle} accessibilityRole="header">{current.title}</Text>
              <Text style={styles.onboardingSubtitle}>{current.subtitle}</Text>
              {step === 1 && <>
                <Text style={styles.label}>Prénom</Text>
                <TextInput style={styles.input} value={firstName} onChangeText={setFirstName}
                  placeholder="Ton prénom" placeholderTextColor={colors.textMuted} accessibilityLabel="Prénom" autoCapitalize="words" />
                <Text style={styles.label}>Nom</Text>
                <TextInput style={styles.input} value={lastName} onChangeText={setLastName}
                  placeholder="Ton nom" placeholderTextColor={colors.textMuted} accessibilityLabel="Nom" autoCapitalize="words" />
              </>}
              {step === 2 && <View style={styles.choiceList}>
                {GENDER_OPTIONS.map(option => (
                  <TouchableOpacity key={option.value} style={[styles.optionCard, gender === option.value && styles.selectedSurface]}
                    accessibilityRole="button" accessibilityState={{ selected: gender === option.value }} onPress={() => setGender(option.value)}>
                    <View style={styles.iconBox}><Ionicons name={option.icon} size={22} color={colors.goldText} /></View>
                    <Text style={styles.optionTitle}>{option.label}</Text>
                    {gender === option.value && <Ionicons name="checkmark-circle" size={23} color={colors.goldText} />}
                  </TouchableOpacity>
                ))}
              </View>}
              {step === 3 && <View style={styles.choiceList}>
                {INTENSITY_OPTIONS.map(option => (
                  <TouchableOpacity key={option.value} style={[styles.optionCard, intensity === option.value && styles.selectedSurface]}
                    accessibilityRole="button" accessibilityState={{ selected: intensity === option.value }} onPress={() => setIntensity(option.value)}>
                    <View style={styles.iconBox}><Ionicons name={option.icon} size={22} color={colors.goldText} /></View>
                    <View style={styles.flex}><Text style={styles.optionLabel}>{option.label}</Text><Text style={styles.optionDesc}>{option.desc}</Text></View>
                    {intensity === option.value && <Ionicons name="checkmark-circle" size={23} color={colors.goldText} />}
                  </TouchableOpacity>
                ))}
              </View>}
              {step === 4 && <View style={styles.seasonGrid}>
                {SEASON_OPTIONS.map(option => (
                  <TouchableOpacity key={option.value} style={[styles.seasonCard, season === option.value && styles.selectedSurface]}
                    accessibilityRole="button" accessibilityState={{ selected: season === option.value }} onPress={() => setSeason(option.value)}>
                    <View style={styles.iconBox}><Ionicons name={option.icon} size={26} color={colors.goldText} /></View>
                    <Text style={styles.optionLabel}>{option.label}</Text>
                    {season === option.value && <Ionicons name="checkmark-circle" size={19} color={colors.goldText} />}
                  </TouchableOpacity>
                ))}
              </View>}
            </ScrollView>
          )}
          <View style={styles.onboardingFooter}>
            {formError && <Text accessibilityRole="alert" style={styles.errorText}>{formError}</Text>}
            <TouchableOpacity
              style={[styles.primary, !canContinue && styles.disabled]} accessibilityRole="button"
              accessibilityState={{ disabled: !canContinue, busy: saving }} disabled={!canContinue}
              onPress={step < STEPS ? goNext : () => void handleFinish()}
            >
              {saving ? <ActivityIndicator color={colors.black} /> : <Ionicons name={step < STEPS ? "arrow-forward-outline" : "checkmark-outline"} size={20} color={colors.black} />}
              <Text style={styles.primaryText}>{saving ? "Enregistrement…" : step < STEPS ? "Continuer" : "Commencer l’aventure"}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  const displayName = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.email;
  const initials = ((user.first_name?.charAt(0) ?? "") + (user.last_name?.charAt(0) ?? "") || user.email.charAt(0) || "S").toUpperCase();
  const joined = new Date(user.created_at);
  const joinedText = Number.isNaN(joined.getTime()) ? null : joined.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

  return (
    <SafeAreaView style={styles.wrapper} edges={["top"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <EditorialScreenHeader eyebrow="VOTRE UNIVERS" title="Mon profil" subtitle="Votre compte et vos préférences." />

          <View style={styles.identityCard}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
            <View style={styles.identityText}>
              <Text style={styles.eyebrow}>MON COMPTE</Text>
              <Text style={styles.displayName} numberOfLines={2}>{displayName}</Text>
              {!!user.email && <Text style={styles.email} numberOfLines={2}>{user.email}</Text>}
              {!!joinedText && <Text style={styles.since}>Membre depuis {joinedText}</Text>}
            </View>
          </View>

          <View style={styles.sectionHeading}><Text style={styles.eyebrow}>VOTRE ESPACE</Text><Text style={styles.sectionTitle}>À portée de main.</Text></View>
          <View style={styles.shortcutsGrid}>
            {SHORTCUTS.map(item => (
              <TouchableOpacity key={item.route} style={styles.shortcutCard} onPress={() => router.push(item.route)}
                accessibilityRole="button" accessibilityLabel={item.label} activeOpacity={0.84}>
                <View style={styles.shortcutTop}>
                  <View style={styles.iconBox}><Ionicons name={item.icon} size={22} color={colors.goldText} /></View>
                  <Ionicons name="chevron-forward-outline" size={16} color={colors.textMuted} />
                </View>
                <Text style={styles.shortcutLabel}>{item.label}</Text>
                <Text style={styles.shortcutDesc}>{item.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.card}>
            <View style={styles.panelHeading}>
              <Text style={styles.eyebrow}>PERSONNALISATION</Text>
              <Text style={styles.cardTitle}>Apparence</Text>
            </View>
            <View style={[styles.themeRow, styles.divider]}>
              <View style={styles.iconBox}><Ionicons name={isDark ? "moon-outline" : "sunny-outline"} size={21} color={colors.goldText} /></View>
              <View style={styles.flex}>
                <Text style={styles.themeLabel}>Mode {isDark ? "sombre" : "clair"}</Text>
                <Text style={styles.helpText}>{themeMode === "system" ? "Suit le système" : "Choisi manuellement"}</Text>
              </View>
              <Switch
                accessibilityLabel="Mode sombre" value={isDark} onValueChange={toggleTheme}
                trackColor={{ false: colors.cardBorder, true: colors.gold30 }} thumbColor={isDark ? colors.gold : colors.textSecondary}
              />
            </View>
            <TouchableOpacity style={styles.themeRow} onPress={() => setThemeMode("system")}
              accessibilityRole="button" accessibilityState={{ selected: themeMode === "system" }}>
              <View style={styles.iconBox}><Ionicons name="phone-portrait-outline" size={20} color={colors.goldText} /></View>
              <View style={styles.flex}>
                <Text style={styles.themeLabel}>Suivre le système</Text>
                <Text style={styles.helpText}>S’adapte automatiquement au téléphone.</Text>
              </View>
              {themeMode === "system" && <Ionicons name="checkmark-circle" size={22} color={colors.goldText} />}
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <View style={styles.accountHeader}>
              <View style={styles.flex}>
                <Text style={styles.eyebrow}>VOS INFORMATIONS</Text>
                <Text style={styles.cardTitle}>Informations personnelles</Text>
              </View>
              {!editing && <TouchableOpacity style={styles.roundedAction} onPress={beginEdit} accessibilityRole="button">
                <Ionicons name="create-outline" size={18} color={colors.goldText} /><Text style={styles.actionText}>Modifier</Text>
              </TouchableOpacity>}
            </View>
            {editing ? <>
              <Text style={styles.label}>Prénom</Text>
              <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} placeholder="Ton prénom"
                placeholderTextColor={colors.textMuted} accessibilityLabel="Prénom" editable={!saving} />
              <Text style={styles.label}>Nom</Text>
              <TextInput style={styles.input} value={lastName} onChangeText={setLastName} placeholder="Ton nom"
                placeholderTextColor={colors.textMuted} accessibilityLabel="Nom" editable={!saving} />
              <Text style={styles.label}>Âge</Text>
              <TextInput style={styles.input} value={age} onChangeText={value => setAge(value.replace(/[^0-9]/g, ""))}
                placeholder="Ton âge" placeholderTextColor={colors.textMuted} keyboardType="numeric" maxLength={3}
                accessibilityLabel="Âge" editable={!saving} />
              <Text style={styles.label}>Genre</Text>
              <View style={styles.genderRow}>
                {GENDER_OPTIONS.map(item => (
                  <TouchableOpacity key={item.value} style={[styles.genderPill, gender === item.value && styles.selectedSurface]}
                    accessibilityRole="button" accessibilityState={{ selected: gender === item.value, disabled: saving }}
                    disabled={saving} onPress={() => setGender(item.value)}>
                    <Text style={[styles.genderText, gender === item.value && styles.actionText]}>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              {formError && <Text accessibilityRole="alert" style={styles.errorText}>{formError}</Text>}
              <View style={styles.editActions}>
                <TouchableOpacity style={styles.cancelButton} disabled={saving} accessibilityRole="button"
                  onPress={() => { setFormError(null); setEditing(false); }}><Text style={styles.cancelText}>Annuler</Text></TouchableOpacity>
                <TouchableOpacity style={[styles.primary, styles.saveButton, saving && styles.disabled]} disabled={saving} accessibilityRole="button"
                  accessibilityState={{ disabled: saving, busy: saving }} onPress={() => void handleSave()}>
                  {saving && <ActivityIndicator size="small" color={colors.black} />}
                  <Text style={styles.primaryText}>{saving ? "Enregistrement…" : "Enregistrer"}</Text>
                </TouchableOpacity>
              </View>
            </> : <>
              {[
                ["Prénom", user.first_name],
                ["Nom", user.last_name],
                ["Âge", user.age ? `${user.age} ans` : null],
                ["Genre", GENDER_OPTIONS.find(item => item.value === user.gender)?.label],
              ].map(([label, value], index) => (
                <View key={label} style={[styles.infoRow, index < 3 && styles.divider]}>
                  <Text style={styles.infoLabel}>{label}</Text>
                  <Text style={styles.infoValue}>{value || "Non renseigné"}</Text>
                </View>
              ))}
            </>}
          </View>
          <TouchableOpacity style={styles.signOutButton} onPress={() => void signOut()} accessibilityRole="button">
            <Ionicons name="log-out-outline" size={21} color={colors.error} />
            <Text style={styles.signOutText}>Se déconnecter</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function makeStyles(colors: ReturnType<typeof useAppTheme>) {
  return StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: colors.background },
    flex: { flex: 1 },
    content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 36, gap: 18 },
    eyebrow: { fontSize: 10, fontWeight: "700", color: colors.goldText, letterSpacing: 1.6 },
    identityCard: { flexDirection: "row", alignItems: "center", gap: 15, backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.gold30, padding: 18 },
    avatar: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", backgroundColor: colors.gold15, borderWidth: 1, borderColor: colors.gold40 },
    avatarText: { fontFamily: serif, fontWeight: "400", fontSize: 28, color: colors.goldText },
    identityText: { flex: 1, gap: 4 },
    displayName: { fontFamily: serif, fontWeight: "400", fontSize: 23, color: colors.text },
    email: { fontSize: 13, color: colors.textSecondary },
    since: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
    sectionHeading: { gap: 5, marginTop: 2 },
    sectionTitle: { fontSize: 23, color: colors.text, fontFamily: serif, fontWeight: "400" },
    shortcutsGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10, marginTop: -7 },
    shortcutCard: { width: "48%", minHeight: 116, backgroundColor: colors.surface, padding: 14, borderRadius: 18, borderWidth: 1, borderColor: colors.cardBorder, gap: 3 },
    shortcutTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 5 },
    iconBox: { width: 39, height: 39, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: colors.gold10 },
    shortcutLabel: { fontSize: 14, fontWeight: "700", color: colors.text },
    shortcutDesc: { fontSize: 12, color: colors.textSecondary, lineHeight: 16 },
    card: { backgroundColor: colors.surface, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: colors.cardBorder },
    panelHeading: { gap: 5, paddingBottom: 8 },
    cardTitle: { fontFamily: serif, fontWeight: "400", color: colors.text, fontSize: 22, marginTop: 4 },
    themeRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13, minHeight: 60 },
    divider: { borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
    themeLabel: { fontSize: 15, color: colors.text, fontWeight: "600", marginBottom: 3 },
    helpText: { fontSize: 12, color: colors.textSecondary, lineHeight: 17 },
    accountHeader: { flexDirection: "row", alignItems: "center", gap: 9, paddingBottom: 10 },
    roundedAction: { paddingHorizontal: 11, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, backgroundColor: colors.gold05, borderRadius: 12, borderWidth: 1, borderColor: colors.gold30 },
    actionText: { fontSize: 13, fontWeight: "700", color: colors.goldText },
    infoRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12, minHeight: 44, paddingVertical: 10 },
    infoLabel: { color: colors.textSecondary, fontSize: 14 },
    infoValue: { color: colors.text, fontSize: 14, fontWeight: "600", flexShrink: 1, textAlign: "right" },
    label: { fontSize: 13, fontWeight: "600", color: colors.text, marginTop: 13, marginBottom: 7 },
    input: { backgroundColor: colors.surfaceLight, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, minHeight: 48, fontSize: 15, color: colors.text, borderWidth: 1, borderColor: colors.cardBorder },
    genderRow: { flexDirection: "row", gap: 8 },
    genderPill: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceLight, borderRadius: 12, borderWidth: 1, borderColor: colors.cardBorder },
    genderText: { color: colors.textSecondary, fontSize: 13, fontWeight: "600" },
    editActions: { flexDirection: "row", gap: 9, marginTop: 18 },
    cancelButton: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", borderRadius: 13, borderWidth: 1, borderColor: colors.cardBorder },
    cancelText: { color: colors.textSecondary, fontSize: 14, fontWeight: "600" },
    saveButton: { flex: 2 },
    primary: { minHeight: 51, borderRadius: 14, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8, paddingVertical: 11, paddingHorizontal: 12 },
    primaryText: { color: colors.black, fontSize: 15, fontWeight: "700" },
    disabled: { opacity: 0.43 },
    errorText: { color: colors.error, fontSize: 13, marginVertical: 10, lineHeight: 19 },
    signOutButton: { minHeight: 50, borderRadius: 15, backgroundColor: colors.error10, borderWidth: 1, borderColor: colors.error20, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
    signOutText: { color: colors.error, fontWeight: "700", fontSize: 14 },
    onboardingTop: { paddingHorizontal: 24, paddingTop: 12, gap: 14 },
    progressHeading: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    roundButton: { height: 44, width: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.gold30, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface },
    wordmark: { color: colors.goldText, fontSize: 15, fontWeight: "800", letterSpacing: 2.5 },
    progressTrack: { flexDirection: "row", gap: 5 },
    progressPart: { flex: 1, height: 4, borderRadius: 3, backgroundColor: colors.cardBorder },
    progressActive: { backgroundColor: colors.gold },
    onboardingBody: { flexGrow: 1, padding: 24, paddingTop: 29, paddingBottom: 24 },
    onboardingList: { paddingHorizontal: 24, paddingTop: 29, paddingBottom: 22 },
    onboardingIcon: { width: 58, height: 58, borderRadius: 18, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.gold30, backgroundColor: colors.gold10, marginBottom: 15 },
    onboardingTitle: { fontFamily: serif, fontWeight: "400", fontSize: 32, color: colors.text, lineHeight: 40, marginBottom: 9 },
    onboardingSubtitle: { fontSize: 15, color: colors.textSecondary, lineHeight: 23, marginBottom: 21 },
    choiceList: { gap: 10 },
    optionCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, minHeight: 66, borderRadius: 15, borderWidth: 1, borderColor: colors.cardBorder, backgroundColor: colors.surface },
    selectedSurface: { borderColor: colors.gold, backgroundColor: colors.gold10 },
    optionTitle: { flex: 1, fontSize: 16, color: colors.text, fontWeight: "700" },
    optionLabel: { color: colors.text, fontSize: 16, fontWeight: "600" },
    optionDesc: { fontSize: 12, color: colors.textSecondary, marginTop: 4, lineHeight: 17 },
    seasonGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10 },
    seasonCard: { width: "48%", minHeight: 111, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.cardBorder, alignItems: "center", justifyContent: "center", gap: 8, padding: 12 },
    onboardingFooter: { paddingHorizontal: 24, paddingVertical: 15, backgroundColor: colors.background, borderTopWidth: 1, borderColor: colors.borderSubtle },
    searchBox: { flexDirection: "row", alignItems: "center", gap: 9, paddingLeft: 13, paddingRight: 4, minHeight: 48, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.gold30, borderRadius: 12 },
    searchInput: { flex: 1, color: colors.text, fontSize: 14, paddingVertical: 12 },
    clearSearch: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
    collectionCount: { fontSize: 13, color: colors.goldText, fontWeight: "700", marginVertical: 13 },
    collectionRow: { justifyContent: "space-between", gap: 10, marginBottom: 10 },
    collectionCard: { width: "48%", borderRadius: 16, padding: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.cardBorder, gap: 4 },
    collectionImageContainer: { height: 108, width: "100%", backgroundColor: colors.white, borderRadius: 10, overflow: "hidden", alignItems: "center", justifyContent: "center" },
    collectionImage: { width: "94%", height: "94%" },
    collectionCheck: { position: "absolute", right: 7, top: 7, width: 29, height: 29, borderRadius: 15, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center" },
    collectionName: { fontSize: 13, fontWeight: "600", color: colors.text, paddingHorizontal: 3, marginBottom: 3 },
    collectionBrand: { fontSize: 11, fontWeight: "600", color: colors.goldText, paddingHorizontal: 3, marginTop: 5 },
    empty: { alignItems: "center", paddingVertical: 24, gap: 10 },
  });
}
