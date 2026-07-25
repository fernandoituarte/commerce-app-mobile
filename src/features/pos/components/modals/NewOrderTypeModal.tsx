import React from "react";
import { View, Text, Pressable, StyleSheet, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Fontisto from "@expo/vector-icons/Fontisto";
import { useTranslation } from "react-i18next";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import { OrderType } from "@/features/orders/types";

interface NewOrderTypeModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (type: OrderType) => void;
}

export function NewOrderTypeModal({ open, onClose, onSelect }: NewOrderTypeModalProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  const options: { type: OrderType; label: string; icon: React.ReactNode }[] = [
    {
      type: OrderType.DINE_IN,
      label: t("pos.orders.chooseType.dineIn"),
      icon: <Ionicons name="restaurant" size={22} color={theme.primary} />,
    },
    {
      type: OrderType.TAKEAWAY,
      label: t("pos.orders.chooseType.takeaway"),
      icon: <Ionicons name="bag" size={22} color={theme.primary} />,
    },
    {
      type: OrderType.DELIVERY,
      label: t("pos.orders.chooseType.delivery"),
      icon: <Fontisto name="motorcycle" size={22} color={theme.primary} />,
    },
  ];

  return (
    <Modal transparent visible={open} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: theme.surfaceAlt }]} onPress={() => {}}>
          <Text style={[typography.h3, { color: theme.text, marginBottom: spacing.md }]}>
            {t("pos.orders.chooseType.title")}
          </Text>
          {options.map((option) => (
            <Pressable
              key={option.type}
              onPress={() => onSelect(option.type)}
              style={({ pressed }) => [
                styles.option,
                { borderColor: theme.border },
                pressed && { opacity: 0.7 },
              ]}
            >
              {option.icon}
              <Text style={[typography.body, { color: theme.text, fontFamily: fonts.semiBold }]}>
                {option.label}
              </Text>
            </Pressable>
          ))}
          <Pressable onPress={onClose} style={({ pressed }) => [styles.cancel, pressed && { opacity: 0.7 }]}>
            <Text style={[typography.bodySm, { color: theme.textMuted }]}>
              {t("pos.orders.chooseType.cancel")}
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  sheet: {
    width: "100%",
    maxWidth: 360,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm + 2,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.sm,
  },
  cancel: {
    alignItems: "center",
    paddingTop: spacing.xs,
  },
});
