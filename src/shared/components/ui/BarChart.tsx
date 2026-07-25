import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, type LayoutChangeEvent } from "react-native";
import { BarChart as GiftedBarChart } from "react-native-gifted-charts";
import { fonts, radius, spacing, typography, useTheme } from "../../../core/theme";

export interface BarChartDatum {
  value: number;
  // Empty string hides the label for that bar (used to thin out dense axes).
  label: string;
  // Always-populated label used for the tap tooltip, in case `label` was
  // blanked out to thin the axis. Falls back to `label` if omitted.
  tooltipLabel?: string;
}

interface BarChartProps {
  data: BarChartDatum[];
  height?: number;
  color?: string;
  // Formats the value shown in the tooltip when a bar is tapped. Defaults to
  // the raw number — pass the screen's currency formatter for revenue bars.
  valueFormatter?: (value: number) => string;
  // Fires with the tapped bar's datum, or null when it's deselected (tapped
  // again) or `data` changes (e.g. the period switched) — lets the parent
  // mirror the selection outside this component (e.g. in a header total).
  onSelectionChange?: (selected: BarChartDatum | null) => void;
}

export function BarChart({ data, height = 140, color, valueFormatter, onSelectionChange }: BarChartProps) {
  const t = useTheme();
  const c = color ?? t.primary;
  const fmt = valueFormatter ?? ((v: number) => String(v));
  const [width, setWidth] = useState(300);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [tooltipWidth, setTooltipWidth] = useState(0);
  const n = Math.max(data.length, 1);
  const spacing_ = Math.max(4, (width - 16) / (n * 2.2));
  const barWidth = spacing_ * 1.3;
  const initialSpacing = spacing_ / 2;

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    setSelectedIndex(null);
    onSelectionChange?.(null);
  }, [data]);

  const selectBar = (i: number) => {
    const next = selectedIndex === i ? null : i;
    setSelectedIndex(next);
    setTooltipWidth(0);
    onSelectionChange?.(next === null ? null : data[next]);
  };

  const selected = selectedIndex !== null ? data[selectedIndex] : null;
  // Matches the chart's own layout: initialSpacing before the first bar,
  // then each bar's width plus a trailing gap of `spacing_`.
  const centerX =
    selectedIndex !== null
      ? initialSpacing + selectedIndex * (barWidth + spacing_) + barWidth
      : 0;

  return (
    <View style={styles.wrap} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <GiftedBarChart
        data={data.map((d, i) => ({
          value: d.value,
          label: d.label,
          // primarySoft is a background-fill tint (near-white in light mode)
          // — using it here made unselected bars blend into the card and
          // look like they'd disappeared. theme.border is guaranteed
          // visible against surfaceAlt in both schemes.
          frontColor: selectedIndex === null || selectedIndex === i ? c : t.border,
          labelTextStyle: { color: t.textMuted, fontFamily: fonts.medium, fontSize: 11 },
          onPress: () => selectBar(i),
        }))}
        width={width}
        height={height}
        barWidth={barWidth}
        spacing={spacing_}
        initialSpacing={initialSpacing}
        endSpacing={initialSpacing}
        barBorderRadius={4}
        hideYAxisText
        yAxisThickness={0}
        xAxisThickness={0}
        hideRules
        isAnimated
        animationDuration={400}
      />
      {/* Rendered as our own overlay, sibling to the chart — not nested
          inside gifted-charts' per-bar rendering, which hardcodes a
          zIndex (data.length - index) on every bar's own wrapper with no
          prop to override it. A taller neighboring bar could always win
          that internal z-index fight against a tooltip nested inside a
          shorter bar. Pinning this near the top of the chart, above the
          tallest possible bar, sidesteps that entirely. */}
      {selected && (
        <View
          pointerEvents="none"
          onLayout={(e: LayoutChangeEvent) => setTooltipWidth(e.nativeEvent.layout.width)}
          style={[
            styles.tooltip,
            {
              backgroundColor: t.text,
              left: tooltipWidth ? centerX - tooltipWidth / 2 : centerX,
              opacity: tooltipWidth ? 1 : 0,
            },
          ]}
        >
          <Text style={[typography.bodySm, { color: t.bg, fontFamily: fonts.bold }]} numberOfLines={1}>
            {fmt(selected.value)}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%" },
  tooltip: {
    position: "absolute",
    top: 4,
    alignItems: "center",
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    minWidth: 56,
  },
});
