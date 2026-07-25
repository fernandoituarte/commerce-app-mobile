import React, { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}

export function Select({ label, value, options, onChange }: SelectProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  const selectedLabel = options.find((o) => o.value === value)?.label ?? "";

  const trigger = (
    <Pressable
      onPress={() => setOpen(true)}
      style={[styles.trigger, { borderColor: theme.border, backgroundColor: theme.surface }]}
    >
      <Text
        style={[typography.bodySm, { color: theme.text, fontFamily: fonts.semiBold, flex: 1 }]}
        numberOfLines={1}
      >
        {selectedLabel}
      </Text>
      <Ionicons name="chevron-down" size={14} color={theme.textMuted} />
    </Pressable>
  );

  const wrapped = (
    <View style={styles.wrap}>
      {label ? (
        <Text style={[typography.caption, { color: theme.textMuted, marginBottom: 4 }]}>
          {label}
        </Text>
      ) : null}
      {trigger}
    </View>
  );

  // Android: the native Picker renders its own trigger + dropdown, so we
  // swap it in for the Pressable trigger instead of wrapping it in a modal.
  if (!theme.isTablet && Platform.OS === "android") {
    return (
      <View style={styles.wrap}>
        {label ? (
          <Text style={[typography.caption, { color: theme.textMuted, marginBottom: 4 }]}>
            {label}
          </Text>
        ) : null}
        <View style={[styles.androidPickerWrap, { borderColor: theme.border, backgroundColor: theme.surface }]}>
          <Picker
            selectedValue={value}
            onValueChange={(v) => onChange(String(v))}
            mode="dropdown"
            style={{ color: theme.text }}
            dropdownIconColor={theme.textMuted}
          >
            {options.map((o) => (
              <Picker.Item key={o.value} label={o.label} value={o.value} />
            ))}
          </Picker>
        </View>
      </View>
    );
  }

  // iOS phone: Pressable trigger opens a modal hosting the native wheel picker.
  if (!theme.isTablet && Platform.OS === "ios") {
    return (
      <>
        {wrapped}
        <Modal
          transparent
          visible={open}
          animationType="fade"
          onRequestClose={() => setOpen(false)}
          statusBarTranslucent
        >
          <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
            <Pressable
              style={[styles.iosSheet, { backgroundColor: theme.surfaceAlt }]}
              onPress={() => {}}
            >
              <Picker selectedValue={value} onValueChange={(v) => onChange(String(v))}>
                {options.map((o) => (
                  <Picker.Item key={o.value} label={o.label} value={o.value} />
                ))}
              </Picker>
              <Pressable
                onPress={() => setOpen(false)}
                style={[styles.doneBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={[typography.bodySm, { color: "#fff", fontFamily: fonts.semiBold }]}>
                  {t("org.actions.confirm")}
                </Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      </>
    );
  }

  // Tablet: custom trigger + modal list, consistent with the rest of the app.
  return (
    <>
      {wrapped}
      <Modal
        transparent
        visible={open}
        animationType="fade"
        onRequestClose={() => setOpen(false)}
        statusBarTranslucent
      >
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable
            style={[styles.sheet, { backgroundColor: theme.surfaceAlt }]}
            onPress={() => {}}
          >
            {options.map((o) => {
              const active = o.value === value;
              return (
                <Pressable
                  key={o.value}
                  onPress={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  style={[styles.option, active && { backgroundColor: theme.primarySoft }]}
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
                    {o.label}
                  </Text>
                  {active ? (
                    <Ionicons name="checkmark" size={16} color={theme.primary} />
                  ) : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { minWidth: 160 },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    height: 44,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
  },
  androidPickerWrap: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    overflow: "hidden",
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
    paddingVertical: spacing.sm,
  },
  iosSheet: {
    width: "100%",
    maxWidth: 340,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  doneBtn: {
    marginTop: spacing.sm,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    alignItems: "center",
  },
});
