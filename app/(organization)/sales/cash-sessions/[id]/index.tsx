import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { OrgShell } from "@/shared/components/OrgShell";
import { Badge, Skeleton, StatCard } from "@/shared/components/ui";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import { useCashSessionReport } from "@/features/cash-sessions/hooks";
import { CashSessionStatus } from "@/features/cash-sessions/types";
import { formatCents } from "@/features/cash-sessions/utils/money";

export default function CashSessionReportScreen() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: report, isLoading } = useCashSessionReport(id);

  const fmtDate = (d: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(d));

  if (isLoading) {
    return (
      <OrgShell title="…" scrollable padded>
        <Skeleton width="50%" height={28} />
        <Skeleton width="35%" height={20} />
        <Skeleton width="100%" height={120} />
        <Skeleton width="100%" height={80} />
      </OrgShell>
    );
  }

  if (!report) return null;

  const { session, window, orders, payments } = report;
  const isOpen = session.status === CashSessionStatus.OPEN;

  return (
    <OrgShell title={t("cashSession.report.title")} scrollable padded>
      {/* Header card */}
      <View style={[styles.card, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
        <View style={styles.row}>
          <Text style={[typography.h3, { color: theme.text }]}>{fmtDate(window.from)}</Text>
          <Badge label={t(`cashSession.status.${session.status}`)} tone={isOpen ? "success" : "neutral"} />
        </View>
        <Text style={[typography.caption, { color: theme.textMuted }]}>
          {t("cashSession.report.window", { from: fmtDate(window.from), to: fmtDate(window.to) })}
        </Text>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <SummaryRow label={t("cashSession.report.openingCash")} value={formatCents(session.openingCash)} />
        {!isOpen && (
          <>
            <SummaryRow label={t("cashSession.report.expectedCash")} value={formatCents(session.expectedCash ?? 0)} />
            <SummaryRow label={t("cashSession.report.countedCash")} value={formatCents(session.countedCash ?? 0)} />
            <SummaryRow
              label={t("cashSession.report.discrepancy")}
              value={formatCents(session.discrepancy ?? 0)}
              danger={Boolean(session.discrepancy)}
            />
          </>
        )}
        {session.notes ? (
          <Text style={[typography.bodySm, { color: theme.textMuted, marginTop: spacing.xs }]}>
            {session.notes}
          </Text>
        ) : null}
      </View>

      {/* Orders */}
      <Text style={[typography.h3, { color: theme.text, marginTop: spacing.lg, marginBottom: spacing.sm }]}>
        {t("cashSession.report.ordersSection")}
      </Text>
      <View style={styles.statsRow}>
        <StatCard icon="receipt-outline" label={t("cashSession.report.totalOrders")} value={String(orders.totalOrders)} />
        <StatCard icon="checkmark-circle-outline" label={t("cashSession.report.completedOrders")} value={String(orders.completedOrders)} />
        <StatCard icon="close-circle-outline" label={t("cashSession.report.cancelledOrders")} value={String(orders.cancelledOrders)} />
      </View>

      {/* Payments */}
      <Text style={[typography.h3, { color: theme.text, marginTop: spacing.lg, marginBottom: spacing.sm }]}>
        {t("cashSession.report.paymentsSection")}
      </Text>
      <View style={styles.statsRow}>
        <StatCard icon="cash-outline" label={t("cashSession.report.grandTotal")} value={formatCents(payments.grandTotal)} />
        <StatCard icon="wallet-outline" label={t("cashSession.report.cashTotal")} value={formatCents(payments.cashTotal)} />
      </View>

      {payments.unclassifiedTotal > 0 && (
        <Text style={[typography.bodySm, { color: theme.warning, marginTop: spacing.sm }]}>
          {t("cashSession.report.unclassifiedWarning", { amount: formatCents(payments.unclassifiedTotal) })}
        </Text>
      )}
      {!payments.hasCashMethodConfigured && (
        <Text style={[typography.bodySm, { color: theme.warning, marginTop: spacing.sm }]}>
          {t("cashSession.close.noCashMethodWarning")}
        </Text>
      )}

      <View
        style={[
          styles.card,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border, marginTop: spacing.md },
        ]}
      >
        {payments.totals.length === 0 ? (
          <Text style={[typography.bodySm, { color: theme.textMuted }]}>
            {t("cashSession.report.noPayments")}
          </Text>
        ) : (
          payments.totals.map((method) => (
            <View key={method.paymentMethodId ?? "unclassified"} style={styles.methodRow}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.body, { color: theme.text }]}>{method.paymentMethodName}</Text>
                <Text style={[typography.caption, { color: theme.textMuted }]}>
                  {t("cashSession.report.paymentCount", { count: method.paymentCount })}
                </Text>
              </View>
              {method.isCash && <Badge label={t("cashSession.report.cashBadge")} tone="primary" />}
              <Text style={[typography.body, { color: theme.text, fontFamily: fonts.semiBold, marginLeft: spacing.sm }]}>
                {formatCents(method.totalAmount)}
              </Text>
            </View>
          ))
        )}
      </View>
    </OrgShell>
  );
}

function SummaryRow({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  const theme = useTheme();
  return (
    <View style={styles.summaryRow}>
      <Text style={[typography.body, { color: theme.textMuted }]}>{label}</Text>
      <Text style={[typography.body, { color: danger ? theme.danger : theme.text, fontFamily: fonts.semiBold }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.xs },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 2,
  },
  statsRow: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
  methodRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.xs,
  },
});
