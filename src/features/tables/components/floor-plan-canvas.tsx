import React, { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { radius, useTheme } from "@/core/theme";
import { TableNode } from "./table-node";
import type { Table } from "../types";

interface FloorPlanCanvasProps {
  tables: Table[];
  editable: boolean;
  onPositionChange: (id: string, posX: number, posY: number) => void;
  onTablePress: (table: Table) => void;
}

// Table positions are stored as relative (0..1) coordinates against the
// canvas. A fixed pixel size (identical on every device) keeps that mapping
// consistent everywhere — sizing the canvas to "whatever space is available"
// made the same layout look different (or scrambled) on phone vs. tablet.
// On screens narrower/shorter than this, the canvas scrolls.
const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 650;

export function FloorPlanCanvas({
  tables,
  editable,
  onPositionChange,
  onTablePress,
}: FloorPlanCanvasProps) {
  const theme = useTheme();
  // While a table is being dragged, the surrounding ScrollViews must not
  // also react to the same touch — otherwise moving a table scrolls the
  // canvas instead (or in addition to) repositioning it.
  const [scrollEnabled, setScrollEnabled] = useState(true);

  return (
    <ScrollView
      horizontal
      scrollEnabled={scrollEnabled}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.horizontalContent}
    >
      <ScrollView
        scrollEnabled={scrollEnabled}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.verticalContent}
      >
        <View
          style={[
            styles.canvas,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          {tables.map((table) => (
            <TableNode
              key={table.id}
              table={table}
              canvasWidth={CANVAS_WIDTH}
              canvasHeight={CANVAS_HEIGHT}
              editable={editable}
              onDragEnd={onPositionChange}
              onDragActiveChange={(active) => setScrollEnabled(!active)}
              onPress={onTablePress}
            />
          ))}
        </View>
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  horizontalContent: { flexGrow: 1 },
  verticalContent: { flexGrow: 1 },
  canvas: {
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
});
