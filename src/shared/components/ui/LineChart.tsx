import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { LineChart as GiftedLineChart } from "react-native-gifted-charts";
import { fonts, useTheme } from "../../../core/theme";
import type { BarChartDatum } from "./BarChart";

interface LineChartProps {
  data: BarChartDatum[];
  height?: number;
  color?: string;
}

export function LineChart({ data, height = 140, color }: LineChartProps) {
  const t = useTheme();
  const c = color ?? t.primary;
  const [width, setWidth] = useState(300);

  return (
    <View style={styles.wrap} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <GiftedLineChart
        data={data.map((d) => ({
          value: d.value,
          label: d.label,
          labelTextStyle: { color: t.textMuted, fontFamily: fonts.medium, fontSize: 11 },
        }))}
        width={width}
        height={height}
        // Stretches the line's own spacing/initialSpacing/endSpacing to fill
        // exactly `width` — a manual spacing calc left the line stopping
        // partway across (the library's default spacing is a fixed value,
        // not width-derived, unless this is set).
        adjustToWidth
        disableScroll
        color={c}
        thickness={2.5}
        curved
        areaChart
        startFillColor={c}
        endFillColor={c}
        startOpacity={0.25}
        endOpacity={0.02}
        dataPointsColor={c}
        dataPointsRadius={3}
        hideYAxisText
        yAxisThickness={0}
        xAxisThickness={0}
        hideRules
        isAnimated
        animationDuration={400}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%" },
});
