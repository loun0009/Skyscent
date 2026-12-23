import { View, Text, Switch, TouchableOpacity, StyleSheet, Modal, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import type { Perfume } from "../types";
import { AppTheme, useAppTheme } from "../theme";
import { editorialSerif } from "./EditorialScreenHeader";

interface Props {
  enabled: boolean;
  hour: number;
  minute: number;
  isScheduled: boolean;
  topPerfumes: Perfume | null;
  onEnable: (hour: number, minute: number, perfume: Perfume) => void | Promise<void>;
  onDisable: () => void | Promise<void>;
  onUpdateTime: (hour: number, minute: number, perfume: Perfume) => void | Promise<void>;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

const formatTime = (h: number, m: number) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

export function NotificationSettings({
  enabled, hour, minute, isScheduled, topPerfumes, onEnable, onDisable, onUpdateTime,
}: Props) {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedHour, setSelectedHour] = useState(hour);
  const [selectedMinute, setSelectedMinute] = useState(minute);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);
  const colors = useAppTheme();
  const styles = makeStyles(colors);

  async function perform(action: () => void | Promise<void>, success?: () => void) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError(null);
    try {
      await action();
      success?.();
    } catch {
      setError("Impossible de mettre à jour le rappel. Réessaie.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function handleToggle(value: boolean) {
    if (!value) {
      // A scheduled notification must remain cancellable even without current weather.
      void perform(onDisable);
    } else if (topPerfumes) {
      void perform(() => onEnable(hour, minute, topPerfumes));
    }
  }

  function openTimePicker() {
    setSelectedHour(hour);
    setSelectedMinute(minute);
    setError(null);
    setModalVisible(true);
  }

  function handleSaveTime() {
    if (!topPerfumes) return;
    void perform(() => onUpdateTime(selectedHour, selectedMinute, topPerfumes), () => setModalVisible(false));
  }

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.iconBox}>
          <Ionicons name="notifications-outline" color={colors.goldText} size={22} />
        </View>
        <View style={styles.rowCopy}>
          <Text style={styles.title}>Parfum du jour</Text>
          <Text style={styles.subtitle}>
            {isScheduled ? `Rappel à ${formatTime(hour, minute)}` : enabled ? "Rappel non programmé" : "Rappel désactivé"}
          </Text>
        </View>
        <Switch
          accessibilityLabel="Rappel quotidien"
          value={enabled}
          disabled={busy || (!enabled && !topPerfumes)}
          onValueChange={handleToggle}
          trackColor={{ false: colors.cardBorder, true: colors.gold40 }}
          thumbColor={enabled ? colors.gold : colors.white}
        />
      </View>

      {enabled && (
        <TouchableOpacity style={[styles.timeButton, !topPerfumes && styles.disabled]} onPress={openTimePicker}
          accessibilityRole="button" accessibilityLabel={`Changer l'heure, ${formatTime(hour, minute)}`}
          disabled={busy || !topPerfumes} accessibilityState={{ disabled: busy || !topPerfumes }}>
          <Ionicons name="time-outline" size={20} color={colors.goldText} />
          <Text style={styles.timeButtonText}>Heure du rappel</Text>
          <Text style={styles.timeValue}>{formatTime(hour, minute)}</Text>
          <Ionicons name="chevron-forward" size={17} color={colors.goldText} />
        </TouchableOpacity>
      )}
      {!topPerfumes && <Text style={styles.subtitle}>Une recommandation météo est nécessaire pour programmer un rappel. Revenez sur l'accueil pour la charger.</Text>}
      {busy && !modalVisible && <ActivityIndicator color={colors.goldText} />}
      {!!error && !modalVisible && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => { if (!busy) setModalVisible(false); }}>
        <View style={styles.modalOverlay}>
          <SafeAreaView edges={["bottom"]} style={styles.modalContent}>
            <View style={styles.handle} />
            <View style={styles.modalHeading}>
              <View style={styles.rowCopy}>
                <Text style={styles.eyebrow}>RAPPEL QUOTIDIEN</Text>
                <Text style={styles.modalTitle}>Choisir l'heure</Text>
              </View>
              <TouchableOpacity style={styles.close} accessibilityLabel="Fermer" accessibilityRole="button"
                disabled={busy} onPress={() => setModalVisible(false)}>
                <Ionicons name="close-outline" size={25} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.timePreview}>
              <Ionicons name="time-outline" size={24} color={colors.goldText} />
              <Text style={styles.timePreviewText}>{formatTime(selectedHour, selectedMinute)}</Text>
            </View>
            <View style={styles.pickerRow}>
              {[
                { label: "Heure", values: HOURS, selected: selectedHour, onSelect: setSelectedHour },
                { label: "Minute", values: MINUTES, selected: selectedMinute, onSelect: setSelectedMinute },
              ].map(picker => (
                <View style={styles.pickerColumn} key={picker.label}>
                  <Text style={styles.pickerLabel}>{picker.label}</Text>
                  <ScrollView style={styles.picker} showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled">
                    {picker.values.map(value => (
                      <TouchableOpacity
                        key={value}
                        style={[styles.pickerItem, picker.selected === value && styles.pickerItemActive]}
                        accessibilityRole="button" accessibilityLabel={`${picker.label} ${String(value).padStart(2, "0")}`}
                        accessibilityState={{ selected: picker.selected === value }}
                        disabled={busy} onPress={() => picker.onSelect(value)}
                      >
                        <Text style={[styles.pickerItemText, picker.selected === value && styles.pickerItemTextActive]}>
                          {String(value).padStart(2, "0")}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              ))}
            </View>
            {!!error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
            <TouchableOpacity style={[styles.saveButton, (busy || !topPerfumes) && styles.disabled]}
              onPress={handleSaveTime} accessibilityRole="button" accessibilityLabel="Confirmer l'heure"
              disabled={busy || !topPerfumes}>
              {busy ? <ActivityIndicator color={colors.black} /> : <Ionicons name="checkmark" size={20} color={colors.black} />}
              <Text style={styles.saveButtonText}>Confirmer · {formatTime(selectedHour, selectedMinute)}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} disabled={busy} onPress={() => setModalVisible(false)} accessibilityRole="button">
              <Text style={styles.cancelButtonText}>Annuler</Text>
            </TouchableOpacity>
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}

const makeStyles = (c: AppTheme) => StyleSheet.create({
  card: { backgroundColor: c.surface, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: c.cardBorder, gap: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 11 },
  iconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: c.gold10, alignItems: "center", justifyContent: "center" },
  rowCopy: { flex: 1, gap: 4 },
  title: { fontSize: 16, fontWeight: "600", color: c.text },
  subtitle: { fontSize: 13, lineHeight: 19, color: c.textSecondary },
  timeButton: { minHeight: 48, borderRadius: 12, padding: 12, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: c.surfaceLight, borderWidth: 1, borderColor: c.cardBorder },
  timeButtonText: { flex: 1, color: c.text, fontSize: 13, fontWeight: "600" },
  timeValue: { color: c.goldText, fontSize: 15, fontWeight: "700" },
  disabled: { opacity: 0.6 },
  error: { borderRadius: 10, padding: 10, color: c.error, backgroundColor: c.error10, fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: c.overlay, justifyContent: "flex-end" },
  modalContent: { backgroundColor: c.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 12, gap: 15 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", backgroundColor: c.cardBorder },
  modalHeading: { flexDirection: "row", alignItems: "center", gap: 12 },
  eyebrow: { color: c.goldText, fontSize: 10, fontWeight: "700", letterSpacing: 1.3 },
  modalTitle: { color: c.text, fontSize: 26, fontFamily: editorialSerif },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: c.surfaceLight, alignItems: "center", justifyContent: "center" },
  timePreview: { flexDirection: "row", gap: 10, alignItems: "center", justifyContent: "center", padding: 14, borderRadius: 14, borderWidth: 1, borderColor: c.gold20, backgroundColor: c.gold05 },
  timePreviewText: { fontSize: 32, fontFamily: editorialSerif, color: c.goldText },
  pickerRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 14 },
  pickerColumn: { flex: 1, alignItems: "center", gap: 7 },
  pickerLabel: { fontSize: 12, fontWeight: "600", color: c.textSecondary },
  picker: { maxHeight: 154, width: "100%", borderRadius: 12, borderWidth: 1, borderColor: c.cardBorder },
  pickerItem: { minHeight: 46, justifyContent: "center", alignItems: "center", borderRadius: 10, margin: 3 },
  pickerItemActive: { backgroundColor: c.gold10 },
  pickerItemText: { fontSize: 18, color: c.text },
  pickerItemTextActive: { color: c.goldText, fontWeight: "700" },
  saveButton: { minHeight: 49, backgroundColor: c.gold, padding: 14, borderRadius: 14, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center" },
  saveButtonText: { color: c.black, fontWeight: "700", fontSize: 15 },
  cancelButton: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  cancelButtonText: { color: c.textSecondary, fontSize: 14, fontWeight: "600" },
});
