import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { PieChart } from "react-native-gifted-charts";
import { fonts, spacing, typography, useTheme } from "../../../core/theme";

export interface DonutSlice {
  key: string;
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutSlice[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerValue?: string;
  // "pie" renders a solid disc with no hole/center text — centerLabel and
  // centerValue are ignored in that variant.
  variant?: "donut" | "pie";
}

export function DonutChart({
  data,
  size = 120,
  strokeWidth = 16,
  centerLabel,
  centerValue,
  variant = "donut",
}: DonutChartProps) {
  const t = useTheme();
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  const isDonut = variant === "donut";

  const pieData = data.map((d) => ({ value: d.value, color: d.color }));
  const showCenter = isDonut && Boolean(centerLabel || centerValue);

  return (
    <View style={styles.row}>
      <PieChart
        data={pieData}
        donut={isDonut}
        radius={size / 2}
        innerRadius={isDonut ? Math.max(0, size / 2 - strokeWidth) : 0}
        innerCircleColor={t.surfaceAlt}
        strokeWidth={2}
        strokeColor={t.surfaceAlt}
        centerLabelComponent={
          showCenter
            ? () => (
                <View style={styles.center}>
                  {centerValue && (
                    <Text style={[typography.h3, { color: t.text }]} numberOfLines={1}>
                      {centerValue}
                    </Text>
                  )}
                  {centerLabel && (
                    <Text style={[typography.caption, { color: t.textMuted }]} numberOfLines={1}>
                      {centerLabel}
                    </Text>
                  )}
                </View>
              )
            : undefined
        }
      />
      <View style={styles.legend}>
        {data.map((d) => {
          const pct = Math.round((d.value / total) * 100);
          return (
            <View key={d.key} style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: d.color }]} />
              <Text style={[typography.bodySm, { color: t.text, flex: 1 }]} numberOfLines={1}>
                {d.label}
              </Text>
              <Text style={[typography.bodySm, { color: t.textMuted, fontFamily: fonts.semiBold }]}>
                {pct}%
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  center: { alignItems: "center", justifyContent: "center" },
  legend: { flex: 1, gap: spacing.sm },
  legendRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
