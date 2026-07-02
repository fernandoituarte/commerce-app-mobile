import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { radius, spacing, typography, useTheme } from "@/core/theme";
import { useOrders } from "@/features/orders/hooks";
import { useSubscriptionAccess } from "@/features/subscription/hooks/useSubscriptionAccess";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";
import { NewOrderModal } from "./NewOrderModal";
import type { Order } from "@/features/orders/types";
import { POS_ACTIVE_ORDER_STATUSES } from "@/features/orders/types";

function elapsed(iso: string | Date): string {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${m}m`;
  return `${Math.round(m / 60)}h`;
}

interface OrdersPanelProps {
  selectedId: string;
  onSelect: (id: string) => void;
  onOrderCreated?: (id: string) => void;
}

export function OrdersPanel({
  selectedId,
  onSelect,
  onOrderCreated,
}: OrdersPanelProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { canWrite } = useSubscriptionAccess();
  const [showModal, setShowModal] = useState(false);

  const { data, isLoading, isError, refetch } = useOrders({
    limit: 50,
    offset: 0,
    status: POS_ACTIVE_ORDER_STATUSES,
  });

  const orders = data?.items ?? [];

  return (
    <View style={[styles.root, { backgroundColor: theme.surface }]}>
      <NewOrderModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onOrderCreated={(order) => {
          setShowModal(false);
          onOrderCreated?.(order.id);
        }}
      />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Pressable
          onPress={() => setShowModal(true)}
          disabled={!canWrite}
          style={({ pressed }) => [
            styles.headerBtn,
            {
              borderColor: canWrite ? theme.primary : theme.border,
            },
            pressed && canWrite && { opacity: 0.75 },
          ]}
        >
          <Ionicons
            name="restaurant"
            size={20}
            color={canWrite ? theme.primary : theme.border}
          />
        </Pressable>
        <Pressable
          onPress={() => setShowModal(true)}
          disabled={!canWrite}
          style={({ pressed }) => [
            styles.headerBtn,
            {
              borderColor: canWrite ? theme.primary : theme.border,
            },
            pressed && canWrite && { opacity: 0.75 },
          ]}
        >
          <Ionicons
            name="bag"
            size={20}
            color={canWrite ? theme.primary : theme.border}
          />
        </Pressable>
      </View>

      {/* Content: loading / error / list */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.primary} />
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Ionicons
            name="cloud-offline-outline"
            size={32}
            color={theme.textMuted}
          />
          <Text
            style={[
              typography.bodySm,
              { color: theme.textMuted, textAlign: "center" },
            ]}
          >
            {t("pos.orders.error")}
          </Text>
          <Pressable
            onPress={() => refetch()}
            style={({ pressed }) => [
              styles.retryBtn,
              { borderColor: theme.primary },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={[typography.bodySm, { color: theme.primary }]}>
              {t("pos.orders.retry")}
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={data?.items}
          keyExtractor={(o) => o.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons
                name="receipt-outline"
                size={32}
                color={theme.textMuted}
              />
              <Text
                style={[
                  typography.bodySm,
                  { color: theme.textMuted, textAlign: "center" },
                ]}
              >
                {t("pos.orders.empty")}
              </Text>
            </View>
          }
          renderItem={({ item: o }: { item: Order }) => (
            <Pressable
              onPress={() => onSelect(o.id)}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor:
                    selectedId === o.id ? theme.primarySoft : theme.surfaceAlt,
                  borderColor:
                    selectedId === o.id ? theme.primary : theme.border,
                },
                pressed && { opacity: 0.82 },
              ]}
            >
              {/* Title row: customerName (bold) or order number as fallback */}
              <View style={styles.cardRow}>
                <Text
                  style={[
                    typography.body,
                    { color: theme.text, fontWeight: "700", flex: 1 },
                  ]}
                  numberOfLines={1}
                >
                  {o.customerName ?? `#${o.orderNumber}`}
                </Text>
                <Text
                  style={[
                    typography.body,
                    { color: theme.text, fontWeight: "600" },
                  ]}
                >
                  {(o.currency ?? "").toUpperCase()} {o.total.toFixed(2)}
                </Text>
              </View>
              {/* Secondary row: order ref + elapsed + items count + status */}
              <View style={styles.cardRow}>
                <Text
                  style={[
                    typography.caption,
                    { color: theme.textMuted, flex: 1 },
                  ]}
                  numberOfLines={1}
                >
                  {o.customerName ? `#${o.orderNumber} · ` : ""}
                  {elapsed(o.createdAt)} · {o.items.length}{" "}
                  {t("pos.detail.items")}
                </Text>
                <OrderStatusBadge status={o.status} />
              </View>
            </Pressable>
          )}
        />
      )}
      {/* Footer */}
      <View
        style={[
          styles.footer,
          { backgroundColor: theme.surfaceAlt, borderTopColor: theme.border },
        ]}
      >
        <Pressable
          onPress={() => setShowModal(true)}
          disabled={!canWrite}
          style={({ pressed }) => [
            styles.newBtn,
            {
              borderColor: canWrite ? theme.primary : theme.border,
              backgroundColor: canWrite ? theme.primary : theme.border,
            },
            pressed && canWrite && { opacity: 0.75 },
          ]}
        >
          <Ionicons name="add" size={18} color="#fff" />
          <Text
            style={[typography.bodySm, { color: "#fff", fontWeight: "700" }]}
          >
            {t("pos.orders.newOrder")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    height: 50,
    width: 50,
    justifyContent: "center",
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 4,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    height: 53,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 4,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  filterWrap: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  list: { padding: spacing.sm, gap: spacing.xs },
  center: {
    paddingVertical: spacing.xl,
    alignItems: "center",
    gap: spacing.sm,
  },
  retryBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderLeftWidth: 3,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 12,
    gap: 3,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  footer: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
});
