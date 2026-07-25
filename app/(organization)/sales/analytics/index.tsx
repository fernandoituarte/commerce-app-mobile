import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  View,
  Text,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { OrgShell } from "@/shared/components/OrgShell";
import {
  BarChart,
  DonutChart,
  FilterChips,
  LineChart,
  SectionTitle,
  StatCard,
} from "@/shared/components/ui";
import type { DonutSlice } from "@/shared/components/ui";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import { useAnalytics } from "@/features/analytics/hooks";
import { buildRevenueSeriesData } from "@/features/analytics/utils/formatSeriesLabels";
import type { AnalyticsPeriod } from "@/features/analytics/types";

export default function AnalyticsScreen() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const [period, setPeriod] = useState<AnalyticsPeriod>("month");
  const [chartType, setChartType] = useState<"bar" | "line">("bar");
  const [selectedBar, setSelectedBar] = useState<{
    value: number;
    label: string;
  } | null>(null);

  const changeChartType = (next: "bar" | "line") => {
    setChartType(next);
    setSelectedBar(null);
  };
  const { data: a, isLoading, isError, refetch } = useAnalytics({ period });

  const fmt = (n: number) =>
    new Intl.NumberFormat(i18n.language, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n);

  // Existing theme tokens only (no new hex). Swapped `danger` (red, reads
  // as an error/alarm state) for `statusReopened` (orange) — red as a bare
  // category color for something like "Other" tends to look like a warning.
  const categoricalColors = [
    theme.primary,
    theme.info,
    theme.success,
    theme.warning,
    theme.statusReopened.fg,
  ];

  const salesDistribution: DonutSlice[] = useMemo(
    () =>
      (a?.salesDistribution ?? []).map((s, i) => ({
        key: s.key,
        value: s.value,
        color: categoricalColors[i % categoricalColors.length],
        label: t(`org.analytics.${s.key}`, s.key),
      })),
    [a, t, theme],
  );

  const categoryDistribution: DonutSlice[] = useMemo(
    () =>
      (a?.categoryDistribution ?? []).map((s, i) => ({
        key: s.key,
        value: s.value,
        color: categoricalColors[i % categoricalColors.length],
        label: s.key,
      })),
    [a, theme],
  );

  const paymentBreakdown: DonutSlice[] = useMemo(
    () =>
      (a?.paymentBreakdown ?? []).map((s, i) => ({
        key: s.key,
        value: s.value,
        color: categoricalColors[i % categoricalColors.length],
        label: s.key,
      })),
    [a, theme],
  );

  const maxRevenue = a?.topProducts[0]?.revenue ?? 1;

  const revenueSeriesData = useMemo(
    () =>
      a
        ? buildRevenueSeriesData(
            period,
            a.revenueSeries,
            a.seriesLabels,
            i18n.language,
          )
        : [],
    [a, period, i18n.language],
  );

  if (isError) {
    return (
      <OrgShell title={t("org.analytics.title")} scrollable>
        <View style={styles.centerBlock}>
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
            {t("org.analytics.loadError")}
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
              {t("org.analytics.retry")}
            </Text>
          </Pressable>
        </View>
      </OrgShell>
    );
  }

  if (isLoading || !a) {
    return (
      <OrgShell title={t("org.analytics.title")} scrollable>
        <View style={styles.centerBlock}>
          <ActivityIndicator color={theme.primary} />
        </View>
      </OrgShell>
    );
  }

  return (
    <OrgShell title={t("org.analytics.title")} scrollable>
      {/* Period selector */}
      <View style={styles.periodRow}>
        <FilterChips
          chips={[
            { key: "day", label: t("org.analytics.periodDay") },
            { key: "month", label: t("org.analytics.periodMonth") },
            { key: "year", label: t("org.analytics.periodYear") },
          ]}
          selected={period}
          onSelect={(k) => setPeriod(k as AnalyticsPeriod)}
        />
      </View>

      {/* Stat cards */}
      <View
        style={[styles.statsGrid, theme.isTablet && styles.statsGridTablet]}
      >
        <StatCard
          icon="cash-outline"
          label={t("org.analytics.revenue")}
          value={fmt(a.revenueTotal)}
          change={a.revenueChange}
          changeLabel={t("org.analytics.fromLastPeriod")}
        />
        <StatCard
          icon="receipt-outline"
          label={t("org.analytics.orders")}
          value={String(a.ordersTotal)}
          change={a.ordersChange}
          changeLabel={t("org.analytics.fromLastPeriod")}
        />
        <StatCard
          icon="trending-up-outline"
          label={t("org.analytics.growth")}
          value={`${a.growth.toFixed(1)}%`}
        />
      </View>

      {/* Sales overview chart */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
        ]}
      >
        <View style={styles.cardHeader}>
          <View>
            <Text style={[typography.h3, { color: theme.text }]}>
              {t("org.analytics.salesOverview")}
            </Text>
            <Text style={[typography.caption, { color: theme.textMuted }]}>
              {t(`org.analytics.period${capitalize(period)}`)}
            </Text>
          </View>
          <View style={styles.chartTypeToggleRow}>
            <Text style={[typography.h2, { color: theme.primary }]}>
              {fmt(selectedBar ? selectedBar.value : a.revenueTotal)}
            </Text>
            <View
              style={[styles.chartTypeToggle, { borderColor: theme.border }]}
            >
              <Pressable
                onPress={() => changeChartType("bar")}
                style={[
                  styles.chartTypeBtn,
                  chartType === "bar" && { backgroundColor: theme.primarySoft },
                ]}
              >
                <Ionicons
                  name="bar-chart-outline"
                  size={16}
                  color={chartType === "bar" ? theme.primary : theme.textMuted}
                />
              </Pressable>
              <Pressable
                onPress={() => changeChartType("line")}
                style={[
                  styles.chartTypeBtn,
                  chartType === "line" && {
                    backgroundColor: theme.primarySoft,
                  },
                ]}
              >
                <Ionicons
                  name="trending-up-outline"
                  size={16}
                  color={chartType === "line" ? theme.primary : theme.textMuted}
                />
              </Pressable>
            </View>
          </View>
        </View>
        {chartType === "bar" ? (
          <BarChart
            data={revenueSeriesData}
            height={140}
            color={theme.primary}
            valueFormatter={fmt}
            onSelectionChange={setSelectedBar}
          />
        ) : (
          <LineChart
            data={revenueSeriesData}
            height={140}
            color={theme.primary}
          />
        )}
      </View>

      <View style={[styles.row, theme.isTablet && styles.rowTablet]}>
        {/* Customer growth */}
        <View
          style={[
            styles.card,
            styles.flexCard,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <Text style={[typography.h3, { color: theme.text }]}>
              {t("org.analytics.customerGrowth")}
            </Text>
            <StatChange
              value={a.customerGrowthChange}
              color={theme.success}
              danger={theme.danger}
            />
          </View>
          <Text
            style={[
              typography.display,
              { color: theme.text, marginBottom: spacing.sm },
            ]}
          >
            {a.customerGrowth.toFixed(0)}%
          </Text>
          <View style={[styles.progressBg, { backgroundColor: theme.border }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(100, Math.max(0, a.customerGrowth))}%`,
                  backgroundColor: theme.primary,
                },
              ]}
            />
          </View>
          <Text
            style={[
              typography.caption,
              { color: theme.textMuted, marginTop: spacing.sm },
            ]}
          >
            {a.totalCustomers.toLocaleString(i18n.language)}{" "}
            {t("org.analytics.totalCustomers")}
          </Text>
        </View>
        {/* Payment types */}
        <View
          style={[
            styles.card,
            styles.flexCard,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          <Text
            style={[
              typography.h3,
              { color: theme.text, marginBottom: spacing.md },
            ]}
          >
            {t("org.analytics.paymentTypes")}
          </Text>
          <DonutChart data={paymentBreakdown} variant="pie" />
        </View>
      </View>

      {/* Sales distribution + Products by category */}
      <View style={[styles.row, theme.isTablet && styles.rowTablet]}>
        <View
          style={[
            styles.card,
            styles.flexCard,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          <Text
            style={[
              typography.h3,
              { color: theme.text, marginBottom: spacing.md },
            ]}
          >
            {t("org.analytics.salesDistribution")}
          </Text>
          <DonutChart data={salesDistribution} variant="pie" />
        </View>
        <View
          style={[
            styles.card,
            styles.flexCard,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          <Text
            style={[
              typography.h3,
              { color: theme.text, marginBottom: spacing.md },
            ]}
          >
            {t("org.analytics.productsByCategory")}
          </Text>
          <DonutChart data={categoryDistribution} variant="pie" />
        </View>
      </View>

      {/* Top products */}
      <SectionTitle title={t("org.analytics.topProducts")} />
      <View
        style={[
          styles.topCard,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
        ]}
      >
        {theme.isTablet && (
          <View
            style={[styles.tableHeader, { borderBottomColor: theme.border }]}
          >
            <Text
              style={[
                styles.cellName,
                typography.caption,
                { color: theme.textMuted },
              ]}
            >
              {t("org.analytics.cols.product").toUpperCase()}
            </Text>
            <Text
              style={[
                styles.cellNum,
                typography.caption,
                { color: theme.textMuted },
              ]}
            >
              {t("org.analytics.cols.orders").toUpperCase()}
            </Text>
            <Text
              style={[
                styles.cellNum,
                typography.caption,
                { color: theme.textMuted, textAlign: "right" },
              ]}
            >
              {t("org.analytics.cols.revenue").toUpperCase()}
            </Text>
          </View>
        )}
        {a.topProducts.map((p, i) => (
          <View key={p.name}>
            {theme.isTablet ? (
              <View
                style={[styles.tableRow, { borderBottomColor: theme.border }]}
              >
                <View style={[styles.cellName, styles.nameCellInner]}>
                  <View
                    style={[
                      styles.rank,
                      {
                        backgroundColor:
                          i === 0 ? theme.warning : theme.surface,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: i === 0 ? "#fff" : theme.textMuted,
                          fontFamily: fonts.bold,
                        },
                      ]}
                    >
                      {i + 1}
                    </Text>
                  </View>
                  <Text style={[typography.body, { color: theme.text }]}>
                    {p.name}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.cellNum,
                    typography.body,
                    { color: theme.textMuted },
                  ]}
                >
                  {p.orders}
                </Text>
                <Text
                  style={[
                    styles.cellNum,
                    typography.h3,
                    { color: theme.text, textAlign: "right" },
                  ]}
                >
                  {fmt(p.revenue)}
                </Text>
              </View>
            ) : (
              <>
                <View style={styles.topRow}>
                  <View
                    style={[
                      styles.rank,
                      {
                        backgroundColor:
                          i === 0 ? theme.warning : theme.surface,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: i === 0 ? "#fff" : theme.textMuted,
                          fontFamily: fonts.bold,
                        },
                      ]}
                    >
                      {i + 1}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.body, { color: theme.text }]}>
                      {p.name}
                    </Text>
                    <Text
                      style={[typography.caption, { color: theme.textMuted }]}
                    >
                      {p.orders} {t("org.analytics.orders")}
                    </Text>
                  </View>
                  <Text style={[typography.h3, { color: theme.text }]}>
                    {fmt(p.revenue)}
                  </Text>
                </View>
                <View style={[styles.barBg, { backgroundColor: theme.border }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${(p.revenue / maxRevenue) * 100}%`,
                        backgroundColor:
                          i === 0 ? theme.primary : theme.primarySoft,
                      },
                    ]}
                  />
                </View>
              </>
            )}
            {i < a.topProducts.length - 1 && (
              <View
                style={[styles.divider, { backgroundColor: theme.border }]}
              />
            )}
          </View>
        ))}
      </View>
    </OrgShell>
  );
}

function StatChange({
  value,
  color,
  danger,
}: {
  value: number;
  color: string;
  danger: string;
}) {
  const up = value >= 0;
  return (
    <Text
      style={[
        typography.bodySm,
        { color: up ? color : danger, fontFamily: fonts.semiBold },
      ]}
    >
      {up ? "+" : ""}
      {value.toFixed(1)}%
    </Text>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const styles = StyleSheet.create({
  centerBlock: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing["2xl"],
  },
  chartTypeToggleRow: { alignItems: "flex-end", gap: spacing.xs },
  chartTypeToggle: {
    flexDirection: "row",
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.sm,
    overflow: "hidden",
  },
  chartTypeBtn: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  retryBtn: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  periodRow: { marginBottom: spacing.lg },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statsGridTablet: { flexWrap: "nowrap" },
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.lg,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.md,
  },
  progressBg: { height: 8, borderRadius: 4, overflow: "hidden" },
  progressFill: { height: 8, borderRadius: 4 },
  row: { flexDirection: "column", gap: spacing.lg },
  rowTablet: { flexDirection: "row" },
  flexCard: { flex: 1 },
  topCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  rank: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  barBg: {
    height: 4,
    borderRadius: 2,
    marginBottom: spacing.sm,
    overflow: "hidden",
  },
  barFill: { height: 4, borderRadius: 2 },
  divider: { height: StyleSheet.hairlineWidth },
  tableHeader: {
    flexDirection: "row",
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.xs,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cellName: { flex: 2 },
  nameCellInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  cellNum: { flex: 1 },
});
