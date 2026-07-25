import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { radius, spacing, typography, useTheme } from "@/core/theme";
import type { OrderItem } from "@/features/orders/types";
import { SwipeableItemRow } from "./SwipeableItemRow";

interface OrderItemsListProps {
  items: OrderItem[];
  canWrite: boolean;
  canEditItems: boolean;
  isPending: boolean;
  onEditItem: (item: OrderItem) => void;
  onDeleteItem: (itemId: string) => void;
}

export function OrderItemsList({
  items,
  canWrite,
  canEditItems,
  isPending,
  onEditItem,
  onDeleteItem,
}: OrderItemsListProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <>
      {!canEditItems && (
        <View
          style={[
            styles.cancelledBanner,
            { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
          ]}
        >
          <Ionicons name="ban-outline" size={15} color={theme.danger} />
          <Text style={[typography.caption, { color: theme.danger, flex: 1 }]}>
            {t("pos.detail.cancelledNotice")}
          </Text>
        </View>
      )}

      {items.length === 0 ? (
        <View style={styles.noItems}>
          <Text style={[typography.bodySm, { color: theme.textMuted }]}>
            {t("pos.detail.noItems")}
          </Text>
        </View>
      ) : (
        <View style={styles.section}>
          <View
            style={[
              styles.itemsCard,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
            ]}
          >
            {items.map((item, idx) => (
              <SwipeableItemRow
                key={item.id ?? String(idx)}
                item={item}
                canWrite={canWrite}
                canEditItems={canEditItems}
                isPending={isPending}
                onEditItem={() => onEditItem(item)}
                onDelete={() => onDeleteItem(item.id)}
              />
            ))}
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  cancelledBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.sm,
  },
  section: { gap: spacing.sm },
  itemsCard: {
    overflow: "hidden",
  },
  noItems: { paddingVertical: spacing.xl, alignItems: "center" },
});
