import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Fontisto from "@expo/vector-icons/Fontisto";
import { useTranslation } from "react-i18next";
import { fonts, spacing, typography, useTheme } from "@/core/theme";
import { useOrders } from "@/features/orders/hooks";
import { useGetAllTables } from "@/features/tables/hooks";
import { useSubscriptionAccess } from "@/features/subscription/hooks/useSubscriptionAccess";
import { NewOrderModal } from "./NewOrderModal";
import { SelectTableModal } from "../modals/SelectTableModal";
import { NewOrderTypeModal } from "../modals/NewOrderTypeModal";
import { OrderStatus, OrderType, type Order } from "@/features/orders/types";
import { POS_ACTIVE_ORDER_STATUSES } from "@/features/orders/types";
import type { Theme } from "@/core/theme";

function elapsed(iso: string | Date): string {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${m}m`;
  return `${Math.round(m / 60)}h`;
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function formatTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
}

// Countdown to `scheduledFor`, formatted as -MM:SS while under an hour late,
// switching to -HHh MM:SS once the delay passes an hour.
function scheduleCountdown(scheduledFor: string, now: number): string | null {
  const diffMs = new Date(scheduledFor).getTime() - now;
  if (diffMs > 0) return null;
  const totalSeconds = Math.floor(-diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `-${hours}h${pad(minutes)}:${pad(seconds)}`;
  return `-${pad(minutes)}:${pad(seconds)}`;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: "€",
  USD: "$",
  GBP: "£",
};

function currencySymbol(currency?: string): string {
  if (!currency) return "";
  return CURRENCY_SYMBOLS[currency.toUpperCase()] ?? currency.toUpperCase();
}

function StatusBadge({ status, theme }: { status: string; theme: Theme }) {
  const { t } = useTranslation();
  const c =
    status === OrderStatus.PENDING
      ? theme.statusPending
      : status === OrderStatus.REOPENED
        ? theme.statusReopened
        : { bg: theme.accentSoft, fg: theme.accentText };
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.badgeText, { color: c.fg }]}>
        {t(`org.orders.status.${status}`, { defaultValue: status })}
      </Text>
    </View>
  );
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
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { canWrite } = useSubscriptionAccess();
  const [showTypeChooser, setShowTypeChooser] = useState(false);
  const [showTakeawayModal, setShowTakeawayModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [showDineInModal, setShowDineInModal] = useState(false);
  const [typeFilter, setTypeFilter] = useState<OrderType | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const { data, isLoading, isError, refetch } = useOrders({
    limit: 50,
    offset: 0,
    status: POS_ACTIVE_ORDER_STATUSES,
  });
  const { data: tables } = useGetAllTables();
  const tableNameById = new Map((tables ?? []).map((table) => [table.id, table.name]));

  const visibleOrders = (
    typeFilter
      ? (data?.items ?? []).filter((o) => o.orderType === typeFilter)
      : (data?.items ?? [])
  ).slice().sort((a, b) => {
    if (a.orderType !== OrderType.TAKEAWAY || b.orderType !== OrderType.TAKEAWAY) return 0;
    if (!a.scheduledFor || !b.scheduledFor) return 0;
    return new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime();
  });

  const handleToggleFilter = (type: OrderType) => {
    setTypeFilter((prev) => (prev === type ? null : type));
  };

  const handleOrderCreated = (order: Order) => {
    setShowTakeawayModal(false);
    setShowDeliveryModal(false);
    setShowDineInModal(false);
    onOrderCreated?.(order.id);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <NewOrderTypeModal
        open={showTypeChooser}
        onClose={() => setShowTypeChooser(false)}
        onSelect={(type) => {
          setShowTypeChooser(false);
          if (type === OrderType.DINE_IN) setShowDineInModal(true);
          else if (type === OrderType.TAKEAWAY) setShowTakeawayModal(true);
          else setShowDeliveryModal(true);
        }}
      />

      <NewOrderModal
        open={showTakeawayModal}
        onClose={() => setShowTakeawayModal(false)}
        orderType={OrderType.TAKEAWAY}
        onOrderCreated={handleOrderCreated}
      />

      <NewOrderModal
        open={showDeliveryModal}
        onClose={() => setShowDeliveryModal(false)}
        orderType={OrderType.DELIVERY}
        onOrderCreated={handleOrderCreated}
      />

      <SelectTableModal
        open={showDineInModal}
        onClose={() => setShowDineInModal(false)}
        onOrderCreated={handleOrderCreated}
      />

      {/* Header: order type filters */}
      <View style={styles.header}>
        <Pressable
          onPress={() => handleToggleFilter(OrderType.DINE_IN)}
          style={({ pressed }) => [
            styles.headerBtn,
            {
              backgroundColor: typeFilter === OrderType.DINE_IN ? theme.accentSoft : theme.card,
              borderColor: typeFilter === OrderType.DINE_IN ? theme.accentText : theme.cardBorder,
            },
            pressed && { opacity: 0.75 },
          ]}
        >
          <Ionicons
            name="restaurant"
            size={20}
            color={typeFilter === OrderType.DINE_IN ? theme.accentText : theme.textFaint}
          />
        </Pressable>
        <Pressable
          onPress={() => handleToggleFilter(OrderType.TAKEAWAY)}
          style={({ pressed }) => [
            styles.headerBtn,
            {
              backgroundColor: typeFilter === OrderType.TAKEAWAY ? theme.accentSoft : theme.card,
              borderColor: typeFilter === OrderType.TAKEAWAY ? theme.accentText : theme.cardBorder,
            },
            pressed && { opacity: 0.75 },
          ]}
        >
          <Ionicons
            name="bag"
            size={20}
            color={typeFilter === OrderType.TAKEAWAY ? theme.accentText : theme.textFaint}
          />
        </Pressable>
        <Pressable
          onPress={() => handleToggleFilter(OrderType.DELIVERY)}
          style={({ pressed }) => [
            styles.headerBtn,
            {
              backgroundColor: typeFilter === OrderType.DELIVERY ? theme.accentSoft : theme.card,
              borderColor: typeFilter === OrderType.DELIVERY ? theme.accentText : theme.cardBorder,
            },
            pressed && { opacity: 0.75 },
          ]}
        >
          <Fontisto
            name="motorcycle"
            size={24}
            color={typeFilter === OrderType.DELIVERY ? theme.accentText : theme.textFaint}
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
          data={visibleOrders}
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
          renderItem={({ item: o }: { item: Order }) => {
            const tableName = o.tableId ? tableNameById.get(o.tableId) : undefined;
            const isDineIn = o.orderType === OrderType.DINE_IN;

            // Title: table for dine-in orders, customer name for takeaway/delivery.
            // Dine-in orders never fall back to showing the order number.
            const titleText = isDineIn
              ? tableName
                ? t("pos.orders.tableRef", { name: tableName })
                : "—"
              : (o.customerName ?? `#${o.orderNumber}`);

            // Only show the order number as a secondary reference when the
            // title above didn't already fall back to it. Never for dine-in.
            const showOrderRef = isDineIn ? false : Boolean(o.customerName);
            const refPrefix = showOrderRef ? `#${o.orderNumber}` : "";

            const isTakeaway = o.orderType === OrderType.TAKEAWAY;

            const countdown =
              isTakeaway && o.scheduledFor ? scheduleCountdown(o.scheduledFor, now) : null;

            // Takeaway orders show their scheduled pickup time instead of
            // elapsed time since creation.
            const timeText =
              isTakeaway && o.scheduledFor
                ? formatTime(o.scheduledFor, i18n.language)
                : elapsed(o.createdAt);

            const isSelected = selectedId === o.id;

            return (
              <Pressable
                onPress={() => onSelect(o.id)}
                style={({ pressed }) => [
                  styles.card,
                  {
                    backgroundColor: isSelected ? theme.selectedBg : theme.card,
                    borderColor: isSelected ? theme.selectedBorder : theme.cardBorder,
                    borderWidth: isSelected ? 2 : 1,
                  },
                  pressed && { opacity: 0.82 },
                ]}
              >
                {/* Title row: table (dine-in) or customer name (takeaway/delivery) */}
                <View style={styles.cardRow}>
                  <Text
                    style={[styles.cardTitle, { color: theme.text, flex: 1 }]}
                    numberOfLines={1}
                  >
                    {titleText}
                  </Text>
                  <Text style={[styles.cardTitle, styles.cardAmount, { color: theme.text }]}>
                    {currencySymbol(o.currency)}{o.total.toFixed(2)}
                  </Text>
                </View>
                {/* Secondary row: order ref + elapsed + items count + status */}
                <View style={styles.cardRow}>
                  <Text
                    style={[styles.cardMeta, { color: theme.textFaint, flex: 1 }]}
                    numberOfLines={1}
                  >
                    {refPrefix ? `${refPrefix} · ` : ""}
                    {timeText} · {o.items.length}{" "}
                    {t("pos.detail.items")}
                  </Text>
                  <StatusBadge status={o.status} theme={theme} />
                </View>
                {countdown && (
                  <Text style={[styles.cardMeta, { color: theme.danger }]}>
                    {countdown}
                  </Text>
                )}
              </Pressable>
            );
          }}
        />
      )}
      {/* Footer */}
      <View style={styles.footer}>
        <Pressable
          onPress={() => setShowTypeChooser(true)}
          disabled={!canWrite}
          style={({ pressed }) => [
            styles.newBtn,
            { backgroundColor: canWrite ? theme.accent : theme.cardBorder },
            pressed && canWrite && { opacity: 0.75 },
          ]}
        >
          <Ionicons name="add" size={20}  color="#fff" />
          <Text style={styles.newBtnText}>{t("pos.orders.newOrder")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingTop: 18,
    paddingBottom: 18,
    paddingLeft: 8,
    paddingRight: 10,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 64,
    height: 56,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 58,
    borderRadius: 14,
  },
  newBtnText: {
    fontSize: 16,
    lineHeight: 20,
    fontFamily: fonts.bold,
    color: "#fff",
  },
  list: { gap: spacing.sm },
  center: {
    paddingVertical: spacing.xl,
    alignItems: "center",
    gap: spacing.sm,
  },
  retryBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  card: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 8,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  cardTitle: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.bold,
  },
  cardAmount: {
    fontVariant: ["tabular-nums"],
  },
  cardMeta: {
    fontSize: 12.5,
    lineHeight: 16,
    fontFamily: fonts.medium,
  },
  badge: {
    height: 24,
    paddingHorizontal: 10,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 12,
    lineHeight: 14,
    fontFamily: fonts.bold,
  },
  footer: {},
});
