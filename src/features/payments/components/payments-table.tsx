import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { EmptyState } from "@/shared/components/ui";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import { PaymentStatusBadge } from "./payment-status-badge";
import { PaymentProviderBadge } from "./payment-provider-badge";
import { PaymentStatus } from "../types";
import type { Payment, PaymentsResponse } from "../types";

// ─── Constants ────────────────────────────────────────────────────

const EDITABLE = new Set<PaymentStatus>([
  PaymentStatus.PENDING,
  PaymentStatus.COMPLETED,
]);

// ─── Helpers ──────────────────────────────────────────────────────

function fmtAmount(cents: number, currency: string): string {
  return `${currency.toUpperCase()} ${(cents / 100).toFixed(2)}`;
}

// ─── Component ────────────────────────────────────────────────────

interface PaymentsTableProps {
  data: PaymentsResponse | undefined;
  isLoading: boolean;
  page: number;
  onPageChange: (p: number) => void;
  onEdit: (item: Payment) => void;
  canWrite?: boolean;
}

export function PaymentsTable({
  data,
  isLoading,
  page,
  onPageChange,
  onEdit,
  canWrite = true,
}: PaymentsTableProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();

  const fmtDate = (d: Date) =>
    new Intl.DateTimeFormat(i18n.language, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(d));

  if (!isLoading && (!data || data.items.length === 0)) {
    return (
      <EmptyState
        icon="card-outline"
        title={t("org.paymentsPage.empty")}
        description={t("org.paymentsPage.emptyDescription")}
        actionLabel={t("org.paymentsPage.create")}
      />
    );
  }

  const pager =
    data && data.totalPages > 1 ? (
      <View style={styles.pagination}>
        <Pressable
          disabled={page <= 1}
          onPress={() => onPageChange(page - 1)}
          style={[styles.pageBtn, page <= 1 && { opacity: 0.4 }]}
        >
          <Ionicons name="chevron-back" size={20} color={theme.primary} />
        </Pressable>
        <Text style={[typography.caption, { color: theme.textMuted }]}>
          {page} / {data.totalPages}
        </Text>
        <Pressable
          disabled={!data.hasMore}
          onPress={() => onPageChange(page + 1)}
          style={[styles.pageBtn, !data.hasMore && { opacity: 0.4 }]}
        >
          <Ionicons name="chevron-forward" size={20} color={theme.primary} />
        </Pressable>
      </View>
    ) : null;

  return (
    <FlatList
      data={data?.items ?? []}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      ListFooterComponent={pager}
      renderItem={({ item }) => (
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          {/* Top row: amount + status */}
          <View style={styles.cardTop}>
            <View style={styles.cardLeft}>
              <Text
                style={[
                  typography.body,
                  { color: theme.text, fontFamily: fonts.semiBold },
                ]}
              >
                {fmtAmount(item.amount, item.currency)}
              </Text>
              <Text style={[typography.caption, { color: theme.textMuted }]}>
                {item.orderId ? `Order #${item.orderId.slice(0, 8)}` : "—"}
              </Text>
            </View>
            <PaymentStatusBadge status={item.status} />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Bottom row: provider, date, edit action */}
          <View style={styles.cardBottom}>
            <View style={styles.providerSlot}>
              <PaymentProviderBadge
                provider={item.provider}
                methodName={item.paymentMethodName}
              />
            </View>
            <Text
              style={[
                styles.dateText,
                typography.caption,
                { color: theme.textMuted },
              ]}
              numberOfLines={1}
            >
              {fmtDate(item.paidAt ?? item.createdAt)}
            </Text>
            <View style={styles.actionSlot}>
              {EDITABLE.has(item.status) && (
                <Pressable
                  hitSlop={8}
                  disabled={!canWrite}
                  onPress={canWrite ? () => onEdit(item) : undefined}
                  style={({ pressed }) => [
                    pressed && canWrite && { opacity: 0.5 },
                    !canWrite && { opacity: 0.4 },
                  ]}
                >
                  <Ionicons
                    name="pencil-outline"
                    size={17}
                    color={theme.primary}
                  />
                </Pressable>
              )}
            </View>
          </View>
        </View>
      )}
    />
  );
}

// ─── Styles ───────────────────────────────────────────────────────

const styles = StyleSheet.create({
  list: { padding: spacing.md, gap: spacing.sm, paddingBottom: 80 },
  card: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  cardLeft: { gap: 2 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.sm },
  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  providerSlot: { flex: 1, minWidth: 0 },
  dateText: { flexShrink: 0, textAlign: "right" },
  actionSlot: { width: 25, alignItems: "flex-end" },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  pageBtn: { padding: spacing.sm },
});
