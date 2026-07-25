import React, { useState } from "react";
import { View, Text, Pressable, FlatList, Modal, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import { useAvailableSlots } from "@/features/orders/hooks";
import type { AvailableSlot } from "@/features/orders/types";

interface ScheduleOrderPickerProps {
  /** null = as soon as possible (ASAP). */
  scheduledFor: string | null;
  onChange: (scheduledFor: string | null) => void;
}

// null represents the ASAP option in the option list.
type SlotOption = AvailableSlot | null;

function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Only today's slots can be booked — there is no "schedule for a future day"
// option, so this always queries today and never shows a date picker.
export function ScheduleOrderPicker({ scheduledFor, onChange }: ScheduleOrderPickerProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  const { data: slots, isLoading, isError } = useAvailableSlots(todayKey());

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString(i18n.language, { hour: "2-digit", minute: "2-digit" });

  const options: SlotOption[] = [null, ...(Array.isArray(slots) ? slots : [])];

  const selectedSlot =
    scheduledFor === null ? null : (Array.isArray(slots) ? slots : []).find((s) => s.time === scheduledFor);

  const selectedLabel =
    scheduledFor === null ? t("pos.orders.new.schedule.asap") : formatTime(scheduledFor);

  const handleSelect = (option: SlotOption) => {
    onChange(option === null ? null : option.time);
    setOpen(false);
  };

  return (
    <View style={styles.container}>
      <Text style={[typography.caption, { color: theme.textMuted, marginBottom: spacing.sm  }]}>
        {t("pos.orders.new.schedule.label").toUpperCase()}
      </Text>
      {isLoading && (
        <Text style={[typography.caption, { color: theme.textMuted }]}>
          {t("pos.orders.new.schedule.loading")}
        </Text>
      )}
      {isError && (
        <Text style={[typography.caption, { color: theme.danger }]}>
          {t("pos.orders.new.schedule.loadError")}
        </Text>
      )}

      {!isLoading && !isError && (
        <Pressable
          onPress={() => setOpen(true)}
          style={[styles.trigger, { borderColor: theme.border, backgroundColor: theme.surface }]}
        >
          <Ionicons name="time-outline" size={16} color={theme.textMuted} />
          <View style={styles.triggerTextRow}>
            <Text style={[typography.body, { color: theme.text }]}>{selectedLabel}</Text>
            {selectedSlot && (
              <Text style={[typography.caption, { color: theme.textMuted }]}>
                {t("pos.orders.new.schedule.spotsLeft", { count: selectedSlot.remainingCapacity })}
              </Text>
            )}
          </View>
          <Ionicons name="chevron-down" size={16} color={theme.textMuted} />
        </Pressable>
      )}

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={[styles.sheet, { backgroundColor: theme.surfaceAlt }]} onPress={() => {}}>
            <Text style={[typography.h3, { color: theme.text, marginBottom: spacing.sm }]}>
              {t("pos.orders.new.schedule.label")}
            </Text>

            <FlatList
              data={options}
              keyExtractor={(option) => (option === null ? "asap" : option.time)}
              showsVerticalScrollIndicator={false}
              style={styles.list}
              renderItem={({ item: option }) => {
                const isAsap = option === null;
                const active = isAsap ? scheduledFor === null : option.time === scheduledFor;
                const disabled = !isAsap && option.isFull;
                return (
                  <Pressable
                    onPress={() => handleSelect(option)}
                    disabled={disabled}
                    style={[
                      styles.option,
                      active && { backgroundColor: theme.primarySoft },
                      disabled && { opacity: 0.4 },
                    ]}
                  >
                    <View style={styles.optionText}>
                      <Text
                        style={[
                          typography.body,
                          {
                            color: active ? theme.primary : theme.text,
                            fontFamily: active ? fonts.bold : fonts.medium,
                          },
                        ]}
                      >
                        {isAsap ? t("pos.orders.new.schedule.asap") : formatTime(option.time)}
                      </Text>
                      {!isAsap && (
                        <Text style={[typography.caption, { color: theme.textMuted }]}>
                          {option.isFull
                            ? t("pos.orders.new.schedule.spotsFull")
                            : t("pos.orders.new.schedule.spotsLeft", {
                                count: option.remainingCapacity,
                              })}
                        </Text>
                      )}
                    </View>
                    {active && (
                      <Ionicons
                        name="checkmark"
                        size={18}
                        color={theme.primary}
                        style={styles.optionCheck}
                      />
                    )}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
  },
  triggerTextRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing.xs,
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
    maxWidth: 340,
    maxHeight: "70%",
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  list: { flexGrow: 0 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  optionText: {
    flex: 1,
    flexDirection: "row",
    justifyContent: 'space-between',
    alignItems: "baseline",
    gap: spacing.xs,
  },
  optionCheck: { marginLeft: spacing.sm },
});
