import React, { useState } from "react";
import { View, Text, Pressable, FlatList, Modal, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import { normalizeTime } from "@/features/organization/utils/opening-hours";

interface TimeSelectProps {
  /** "HH:mm" */
  value: string;
  onChange: (value: string) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];

function parseValue(value: string): { hour: number; minute: number } {
  const normalized = normalizeTime(value) ?? "09:00";
  const [h, m] = normalized.split(":").map(Number);
  // Snap to the nearest preset minute so the picker always has a selection.
  const nearestMinute = MINUTES.reduce((closest, m2) =>
    Math.abs(m2 - m) < Math.abs(closest - m) ? m2 : closest,
  );
  return { hour: h, minute: nearestMinute };
}

export function TimeSelect({ value, onChange }: TimeSelectProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  const parsed = parseValue(value);
  const [draftHour, setDraftHour] = useState(parsed.hour);
  const [draftMinute, setDraftMinute] = useState(parsed.minute);

  const handleOpen = () => {
    const p = parseValue(value);
    setDraftHour(p.hour);
    setDraftMinute(p.minute);
    setOpen(true);
  };

  const handleConfirm = () => {
    const hh = String(draftHour).padStart(2, "0");
    const mm = String(draftMinute).padStart(2, "0");
    onChange(`${hh}:${mm}`);
    setOpen(false);
  };

  const displayValue = normalizeTime(value) ?? value;

  return (
    <>
      <Pressable
        onPress={handleOpen}
        style={[styles.trigger, { borderColor: theme.border, backgroundColor: theme.surface }]}
      >
        <Ionicons name="time-outline" size={15} color={theme.textMuted} />
        <Text style={[typography.bodySm, { color: theme.text, fontFamily: fonts.semiBold }]}>
          {displayValue}
        </Text>
        <Ionicons name="chevron-down" size={14} color={theme.textMuted} />
      </Pressable>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={[styles.sheet, { backgroundColor: theme.surfaceAlt }]} onPress={() => {}}>
            <Text style={[typography.h3, { color: theme.text, marginBottom: spacing.sm }]}>
              {t("org.profile.openingHours.pickTime")}
            </Text>

            <View style={styles.columns}>
              <FlatList
                data={HOURS}
                keyExtractor={(h) => String(h)}
                showsVerticalScrollIndicator={false}
                style={styles.column}
                contentContainerStyle={styles.columnContent}
                renderItem={({ item: h }) => {
                  const active = h === draftHour;
                  return (
                    <Pressable
                      onPress={() => setDraftHour(h)}
                      style={[
                        styles.option,
                        active && { backgroundColor: theme.primarySoft },
                      ]}
                    >
                      <Text
                        style={[
                          typography.body,
                          {
                            color: active ? theme.primary : theme.text,
                            fontFamily: active ? fonts.bold : fonts.medium,
                          },
                        ]}
                      >
                        {String(h).padStart(2, "0")}
                      </Text>
                    </Pressable>
                  );
                }}
              />

              <View style={[styles.divider, { backgroundColor: theme.border }]} />

              <FlatList
                data={MINUTES}
                keyExtractor={(m) => String(m)}
                showsVerticalScrollIndicator={false}
                style={styles.column}
                contentContainerStyle={styles.columnContent}
                renderItem={({ item: m }) => {
                  const active = m === draftMinute;
                  return (
                    <Pressable
                      onPress={() => setDraftMinute(m)}
                      style={[
                        styles.option,
                        active && { backgroundColor: theme.primarySoft },
                      ]}
                    >
                      <Text
                        style={[
                          typography.body,
                          {
                            color: active ? theme.primary : theme.text,
                            fontFamily: active ? fonts.bold : fonts.medium,
                          },
                        ]}
                      >
                        {String(m).padStart(2, "0")}
                      </Text>
                    </Pressable>
                  );
                }}
              />
            </View>

            <View style={styles.footer}>
              <Pressable onPress={() => setOpen(false)} style={styles.footerBtn} hitSlop={8}>
                <Text style={[typography.bodySm, { color: theme.textMuted, fontFamily: fonts.semiBold }]}>
                  {t("org.actions.cancel")}
                </Text>
              </Pressable>
              <Pressable
                onPress={handleConfirm}
                style={[styles.footerBtn, styles.confirmBtn, { backgroundColor: theme.primary }]}
                hitSlop={8}
              >
                <Text style={[typography.bodySm, { color: "#fff", fontFamily: fonts.semiBold }]}>
                  {t("org.actions.confirm")}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
    flex: 1,
    justifyContent: "center",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  sheet: {
    width: "100%",
    maxWidth: 320,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  columns: {
    flexDirection: "row",
    height: 220,
  },
  column: { flex: 1 },
  columnContent: { paddingVertical: 4, alignItems: "center" },
  divider: { width: StyleSheet.hairlineWidth, marginHorizontal: spacing.sm },
  option: {
    width: 64,
    paddingVertical: 10,
    borderRadius: radius.md,
    alignItems: "center",
    marginVertical: 2,
  },
  footer: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  footerBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: "center",
  },
  confirmBtn: {},
});
