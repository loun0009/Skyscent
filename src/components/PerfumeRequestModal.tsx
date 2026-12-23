import { useRef, useState } from "react";
import {
  ActivityIndicator, Keyboard, KeyboardAvoidingView, Modal, Platform, ScrollView,
  StyleSheet, Text, TextInput, TouchableOpacity, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../theme";
import type { Perfume } from "../types";
import {
  cleanRequestText, PERFUME_REQUEST_LIMITS, preparePerfumeRequest, submitPerfumeRequest,
} from "../services/perfumeRequestService";

type Props = {
  initialName: string;
  perfumes: Pick<Perfume, "name" | "brand">[];
  onClose: () => void;
};

const identity = (value: string) => cleanRequestText(value).toLocaleLowerCase().normalize("NFC");

export function PerfumeRequestModal({ initialName, perfumes, onClose }: Props) {
  const colors = useAppTheme();
  const styles = makeStyles(colors);
  const [name, setName] = useState(initialName.trim().slice(0, PERFUME_REQUEST_LIMITS.name));
  const [brand, setBrand] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState<"created" | "duplicate" | null>(null);
  const sending = useRef(false);

  const close = () => {
    if (!sending.current) {
      Keyboard.dismiss();
      onClose();
    }
  };

  const submit = async () => {
    if (sending.current) return;
    const input = { name, brand, note };
    const prepared = preparePerfumeRequest(input);
    if ("error" in prepared && prepared.error) {
      setError(prepared.error);
      return;
    }
    if (perfumes.some(p => identity(p.name) === identity(name) && identity(p.brand) === identity(brand))) {
      setError("Ce parfum figure déjà au catalogue. Modifie ta recherche ou retire les filtres pour le retrouver.");
      return;
    }

    sending.current = true;
    setBusy(true);
    setError(null);
    Keyboard.dismiss();
    try {
      const result = await submitPerfumeRequest(input);
      if ("message" in result) {
        setError(result.message);
      } else {
        setCompleted(result.status);
      }
    } catch {
      setError("Impossible d’envoyer la suggestion. Réessaie dans un instant.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={close}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <SafeAreaView style={styles.sheet} edges={["bottom"]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.iconBox}>
              <Ionicons name={completed ? "checkmark-circle-outline" : "sparkles-outline"} color={colors.goldText} size={25} />
            </View>
            <TouchableOpacity style={styles.close} onPress={close} disabled={busy} accessibilityRole="button" accessibilityLabel="Fermer la suggestion">
              <Ionicons name="close" size={23} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            {completed ? (
              <>
                <Text accessibilityRole="header" style={styles.title}>
                  {completed === "created" ? "Merci pour ta suggestion !" : "Suggestion déjà reçue"}
                </Text>
                <Text style={styles.subtitle} accessibilityLiveRegion="polite">
                  {completed === "created"
                    ? "Ta demande est enregistrée. Elle sera vérifiée avant tout ajout au catalogue."
                    : "Tu as déjà proposé ce parfum. Inutile de renvoyer la même demande."}
                </Text>
                <TouchableOpacity style={styles.submit} onPress={close} accessibilityRole="button">
                  <Text style={styles.submitText}>Retour au catalogue</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text accessibilityRole="header" style={styles.title}>Parfum introuvable ?</Text>
                <Text style={styles.subtitle}>Propose-nous une référence manquante. Chaque suggestion est vérifiée avant d’enrichir le catalogue.</Text>
                <Text style={styles.label}>Nom du parfum *</Text>
                <TextInput
                  accessibilityLabel="Nom du parfum"
                  style={styles.input}
                  value={name}
                  onChangeText={value => { setName(value); setError(null); }}
                  placeholder="Ex. Santal 33"
                  placeholderTextColor={colors.textMuted}
                  autoCorrect={false}
                  autoCapitalize="words"
                  editable={!busy}
                  maxLength={PERFUME_REQUEST_LIMITS.name}
                />
                <Text style={styles.label}>Marque *</Text>
                <TextInput
                  accessibilityLabel="Marque"
                  style={styles.input}
                  value={brand}
                  onChangeText={value => { setBrand(value); setError(null); }}
                  placeholder="Ex. Le Labo"
                  placeholderTextColor={colors.textMuted}
                  autoCorrect={false}
                  autoCapitalize="words"
                  editable={!busy}
                  maxLength={PERFUME_REQUEST_LIMITS.brand}
                />
                <View style={styles.noteHeader}>
                  <Text style={styles.label}>Précisions (facultatif)</Text>
                  <Text style={styles.counter}>{note.length}/{PERFUME_REQUEST_LIMITS.note}</Text>
                </View>
                <TextInput
                  accessibilityLabel="Précisions facultatives"
                  style={[styles.input, styles.note]}
                  value={note}
                  onChangeText={value => { setNote(value); setError(null); }}
                  placeholder="Concentration, édition, référence…"
                  placeholderTextColor={colors.textMuted}
                  multiline
                  textAlignVertical="top"
                  maxLength={PERFUME_REQUEST_LIMITS.note}
                  editable={!busy}
                />
                <Text style={styles.disclaimer}>* Champs obligatoires. N’indique aucune donnée personnelle.</Text>
                {error && <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">{error}</Text>}
                <TouchableOpacity
                  style={[styles.submit, busy && styles.disabled]}
                  onPress={() => void submit()}
                  disabled={busy}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: busy, busy }}
                  accessibilityLabel="Envoyer la suggestion"
                >
                  {busy ? <ActivityIndicator color={colors.black} /> : <Ionicons name="send-outline" size={18} color={colors.black} />}
                  <Text style={styles.submitText}>{busy ? "Envoi…" : "Envoyer la suggestion"}</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function makeStyles(colors: ReturnType<typeof useAppTheme>) {
  return StyleSheet.create({
    overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: "flex-end" },
    sheet: { maxHeight: "95%", backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 10 },
    handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 4, backgroundColor: colors.cardBorder, marginBottom: 16 },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
    iconBox: { width: 46, height: 46, borderRadius: 15, backgroundColor: colors.gold15, alignItems: "center", justifyContent: "center" },
    close: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceLight },
    content: { paddingBottom: 18 },
    title: { color: colors.text, fontSize: 24, fontWeight: "700", marginBottom: 8 },
    subtitle: { color: colors.textSecondary, fontSize: 14, lineHeight: 21, marginBottom: 16 },
    label: { color: colors.text, fontWeight: "600", fontSize: 13, marginTop: 8, marginBottom: 7 },
    input: { borderWidth: 1, borderColor: colors.cardBorder, borderRadius: 12, paddingVertical: 11, paddingHorizontal: 13, minHeight: 44, color: colors.text, fontSize: 15, backgroundColor: colors.surfaceLight, marginBottom: 8 },
    note: { minHeight: 82 },
    noteHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
    counter: { color: colors.textMuted, fontSize: 12 },
    disclaimer: { fontSize: 11, lineHeight: 16, color: colors.textMuted, marginBottom: 12 },
    error: { borderRadius: 10, padding: 10, color: colors.error, backgroundColor: colors.error10, fontSize: 13, lineHeight: 19, marginBottom: 12 },
    submit: { minHeight: 49, borderRadius: 14, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 9, paddingHorizontal: 15 },
    disabled: { opacity: 0.65 },
    submitText: { color: colors.black, fontSize: 15, fontWeight: "700" },
  });
}
