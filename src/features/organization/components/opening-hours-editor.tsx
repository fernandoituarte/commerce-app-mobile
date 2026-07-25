import React from "react";
import { View, Text, Pressable, StyleSheet, Switch } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import type { OpeningHours, OpeningHoursWindow } from "@/features/organization/types";
import { TimeSelect } from "@/features/organization/components/time-select";

const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
type DayKey = (typeof DAY_KEYS)[number];

interface OpeningHoursEditorProps {
  /** null = no custom hours configured (org is always open). */
  value: OpeningHours | null;
  onChange: (value: OpeningHours | null) => void;
}

const DEFAULT_WINDOW: OpeningHoursWindow = { open: "09:00", close: "18:00" };

export function OpeningHoursEditor({ value, onChange }: OpeningHoursEditorProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  const enabled = value !== null;

  const handleToggleEnabled = (v: boolean) => {
    if (!v) {
      onChange(null);
      return;
    }
    // Seed every day open by default so the editor isn't blank on first use.
    const seeded: OpeningHours = {};
    DAY_KEYS.forEach((day) => {
      seeded[day] = [{ ...DEFAULT_WINDOW }];
    });
    onChange(seeded);
  };

  const dayWindows = (day: DayKey): OpeningHoursWindow[] => value?.[day] ?? [];

  const updateDay = (day: DayKey, windows: OpeningHoursWindow[]) => {
    onChange({ ...(value ?? {}), [day]: windows });
  };

  const toggleDayOpen = (day: DayKey, open: boolean) => {
    updateDay(day, open ? [{ ...DEFAULT_WINDOW }] : []);
  };

  const updateWindow = (
    day: DayKey,
    index: number,
    field: "open" | "close",
    text: string,
  ) => {
    const windows = dayWindows(day).slice();
    windows[index] = { ...windows[index], [field]: text };
    updateDay(day, windows);
  };

  const addWindow = (day: DayKey) => {
    updateDay(day, [...dayWindows(day), { ...DEFAULT_WINDOW }]);
  };

  const removeWindow = (day: DayKey, index: number) => {
    updateDay(day, dayWindows(day).filter((_, i) => i !== index));
  };

  return (
    <View>
      <View style={styles.toggleRow}>
        <View style={{ flex: 1 }}>
          <Text style={[typography.body, { color: theme.text }]}>
            {t("org.profile.openingHours.enable")}
          </Text>
          <Text style={[typography.caption, { color: theme.textMuted }]}>
            {t("org.profile.openingHours.enableHint")}
          </Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={handleToggleEnabled}
          trackColor={{ false: theme.border, true: theme.primary }}
        />
      </View>

      {enabled && (
        <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
          {DAY_KEYS.map((day) => {
            const windows = dayWindows(day);
            const isOpen = windows.length > 0;
            return (
              <View key={day} style={[styles.dayCard, { borderColor: theme.border }]}>
                <View style={styles.dayHeader}>
                  <Text
                    style={[
                      typography.bodySm,
                      { color: theme.text, fontFamily: fonts.semiBold },
                    ]}
                  >
                    {t(`org.profile.openingHours.days.${day}`)}
                  </Text>
                  <Switch
                    value={isOpen}
                    onValueChange={(v) => toggleDayOpen(day, v)}
                    trackColor={{ false: theme.border, true: theme.primary }}
                  />
                </View>

                {isOpen && (
                  <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
                    {windows.map((w, i) => (
                      <View key={i} style={styles.windowRow}>
                        <TimeSelect
                          value={w.open}
                          onChange={(text) => updateWindow(day, i, "open", text)}
                        />
                        <Text style={[typography.bodySm, { color: theme.textMuted }]}>
                          –
                        </Text>
                        <TimeSelect
                          value={w.close}
                          onChange={(text) => updateWindow(day, i, "close", text)}
                        />
                        <Pressable
                          onPress={() => removeWindow(day, i)}
                          hitSlop={8}
                          disabled={windows.length === 1}
                        >
                          <Ionicons
                            name="close-circle-outline"
                            size={20}
                            color={windows.length === 1 ? theme.textMuted : theme.danger}
                          />
                        </Pressable>
                      </View>
                    ))}
                    <Pressable onPress={() => addWindow(day)} style={styles.addBtn} hitSlop={8}>
                      <Ionicons name="add-circle-outline" size={16} color={theme.primary} />
                      <Text
                        style={[
                          typography.caption,
                          { color: theme.primary, fontFamily: fonts.semiBold },
                        ]}
                      >
                        {t("org.profile.openingHours.addWindow")}
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  toggleRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  dayCard: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  windowRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start" },
});
