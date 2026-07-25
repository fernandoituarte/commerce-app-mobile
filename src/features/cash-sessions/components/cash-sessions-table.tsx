import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Badge, EmptyState } from "@/shared/components/ui";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import { CashSessionStatus } from "../types";
import type { CashSession, CashSessions } from "../types";
import { formatCents } from "../utils/money";

interface CashSessionsTableProps {
  data: CashSessions | undefined;
  isLoading: boolean;
  page: number;
  onPageChange: (p: number) => void;
}

export function CashSessionsTable({ data, isLoading, page, onPageChange }: CashSessionsTableProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const router = useRouter();

  const fmtDate = (d: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(d));

  if (!isLoading && (!data || data.items.length === 0)) {
    return (
      <EmptyState
        icon="wallet-outline"
        title={t("cashSession.list.empty")}
        description={t("cashSession.list.emptyDescription")}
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

  function renderItem({ item }: { item: CashSession }) {
    const isOpen = item.status === CashSessionStatus.OPEN;
    return (
      <Pressable
        onPress={() => router.push(`/(organization)/sales/cash-sessions/${item.id}` as any)}
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          pressed && { opacity: 0.8 },
        ]}
      >
        <View style={styles.cardTop}>
          <View style={styles.cardLeft}>
            <Text style={[typography.body, { color: theme.text, fontFamily: fonts.semiBold }]}>
              {fmtDate(item.openedAt)}
            </Text>
            <Text style={[typography.caption, { color: theme.textMuted }]}>
              {isOpen
                ? t("cashSession.list.stillOpen")
                : (item.closedAt ? fmtDate(item.closedAt) : "—")}
            </Text>
          </View>
          <Badge
            label={t(`cashSession.status.${item.status}`)}
            tone={isOpen ? "success" : "neutral"}
          />
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.cardBottom}>
          <SummaryCell label={t("cashSession.list.openingCash")} value={formatCents(item.openingCash)} />
          {!isOpen && (
            <>
              <SummaryCell label={t("cashSession.list.countedCash")} value={formatCents(item.countedCash ?? 0)} />
              <SummaryCell
                label={t("cashSession.list.discrepancy")}
                value={formatCents(item.discrepancy ?? 0)}
                danger={Boolean(item.discrepancy)}
              />
            </>
          )}
        </View>
      </Pressable>
    );
  }

  return (
    <FlatList
      data={data?.items ?? []}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      ListFooterComponent={pager}
      renderItem={renderItem}
    />
  );
}

function SummaryCell({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Text style={[typography.caption, { color: theme.textMuted }]}>{label}</Text>
      <Text style={[typography.bodySm, { color: danger ? theme.danger : theme.text, fontFamily: fonts.medium }]}>
        {value}
      </Text>
    </View>
  );
}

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
  cardBottom: { flexDirection: "row", gap: spacing.md },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  pageBtn: { padding: spacing.sm },
});
