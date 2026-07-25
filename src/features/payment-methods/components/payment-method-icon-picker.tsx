import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { radius, spacing, typography, useTheme } from "@/core/theme";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

const PAYMENT_ICONS: IoniconName[] = [
  "card-outline",
  "cash-outline",
  "wallet-outline",
  "phone-portrait-outline",
  "qr-code-outline",
  "swap-horizontal-outline",
  "business-outline",
  "barcode-outline",
  "globe-outline",
  "receipt-outline",
];

interface PaymentMethodIconPickerProps {
  value: string;
  onChange: (icon: string) => void;
  label?: string;
}

export function PaymentMethodIconPicker({
  value,
  onChange,
  label,
}: PaymentMethodIconPickerProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      {label && (
        <Text
          style={[
            typography.caption,
            { color: theme.textMuted, marginBottom: spacing.sm },
          ]}
        >
          {label}
        </Text>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {PAYMENT_ICONS.map((icon) => {
          const selected = value === icon;
          return (
            <Pressable
              key={icon}
              onPress={() => onChange(icon)}
              style={[
                styles.iconBtn,
                selected
                  ? { backgroundColor: theme.primarySoft, borderColor: theme.primary }
                  : { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Ionicons
                name={icon}
                size={22}
                color={selected ? theme.primary : theme.textMuted}
              />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  scroll: { gap: spacing.sm, paddingVertical: spacing.xs },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
