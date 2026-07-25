import React from "react";
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { fonts, spacing, useTheme } from "@/core/theme";
import type { Order } from "@/features/orders/types";

interface OrderDetailHeaderProps {
  order: Order;
  onBack?: () => void;
  canWrite: boolean;
  canEditItems: boolean;
  hasUnsentItems: boolean;
  kitchenPending: boolean;
  onEdit: () => void;
  onKitchen: () => void;
}

export function OrderDetailHeader({
  order,
  onBack,
  canWrite,
  canEditItems,
  hasUnsentItems,
  kitchenPending,
  onEdit,
  onKitchen,
}: OrderDetailHeaderProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {onBack && (
          <Pressable
            onPress={onBack}
            hitSlop={10}
            style={({ pressed }) => [pressed && { opacity: 0.5 }]}
          >
            <Ionicons name="chevron-back" size={22} color={theme.text} />
          </Pressable>
        )}
        <View>
          <Text style={[styles.orderNumber, { color: theme.text }]}>
            #{order.orderNumber}
          </Text>
          {order.customerName ? (
            <Text style={[styles.customerName, { color: theme.textMuted }]}>
              {order.customerName}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={styles.actions}>
        {/* Print — placeholder, no logic yet */}
        <Pressable
          style={({ pressed }) => [
            styles.actionBtn,
            { backgroundColor: theme.card, borderColor: theme.cardBorder },
            pressed && { opacity: 0.6 },
          ]}
        >
          <Ionicons name="print-outline" size={17} color={theme.textMuted} />
          <Text style={[styles.actionBtnLabel, { color: theme.textMuted }]}>
            {t("pos.detail.print")}
          </Text>
        </Pressable>

        {/* Edit — pre-fill customerName; only when order is editable */}
        {canEditItems && (
          <Pressable
            onPress={() => canWrite && onEdit()}
            disabled={!canWrite}
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
              !canWrite && { opacity: 0.4 },
              pressed && canWrite && { opacity: 0.6 },
            ]}
          >
            <Ionicons name="create-outline" size={17} color={theme.textMuted} />
            <Text style={[styles.actionBtnLabel, { color: theme.textMuted }]}>
              {t("pos.detail.edit")}
            </Text>
          </Pressable>
        )}

        {/* Kitchen — visible whenever the order has unsent items */}
        {hasUnsentItems && (
          <Pressable
            onPress={onKitchen}
            disabled={!canWrite || kitchenPending}
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
              (!canWrite || kitchenPending) && { opacity: 0.4 },
              pressed && canWrite && !kitchenPending && { opacity: 0.6 },
            ]}
          >
            {kitchenPending ? (
              <ActivityIndicator size={14} color={theme.textMuted} />
            ) : (
              <Ionicons name="arrow-redo-outline" size={17} color={theme.textMuted} />
            )}
            <Text style={[styles.actionBtnLabel, { color: theme.textMuted }]}>
              {t("pos.detail.kitchen")}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  orderNumber: { fontSize: 24, lineHeight: 29, fontFamily: fonts.extraBold },
  customerName: {
    fontSize: 14.5,
    lineHeight: 19,
    fontFamily: fonts.semiBold,
    marginTop: 2,
  },
  actions: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
  },
  actionBtnLabel: { fontSize: 13.5, lineHeight: 17, fontFamily: fonts.bold },
});
