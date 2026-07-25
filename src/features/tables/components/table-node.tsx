import React, { useEffect, useRef } from "react";
import { Animated, PanResponder, Pressable, StyleSheet, Text } from "react-native";
import { fonts, radius, typography, useTheme } from "@/core/theme";
import { TableShape, TableStatus, type Table } from "../types";

const NODE_SIZE = 64;
const RECT_WIDTH = 88;
const RECT_HEIGHT = 56;

function nodeDimensions(shape: TableShape) {
  return shape === TableShape.RECTANGLE
    ? { width: RECT_WIDTH, height: RECT_HEIGHT }
    : { width: NODE_SIZE, height: NODE_SIZE };
}

interface TableNodeProps {
  table: Table;
  canvasWidth: number;
  canvasHeight: number;
  editable: boolean;
  onDragEnd: (id: string, posX: number, posY: number) => void;
  onDragActiveChange?: (active: boolean) => void;
  onPress: (table: Table) => void;
}

export function TableNode({
  table,
  canvasWidth,
  canvasHeight,
  editable,
  onDragEnd,
  onDragActiveChange,
  onPress,
}: TableNodeProps) {
  const theme = useTheme();

  const statusColors: Record<TableStatus, { bg: string; border: string }> = {
    [TableStatus.FREE]: {
      bg: theme.scheme === "dark" ? "rgba(34,197,94,0.18)" : "#dcfce7",
      border: theme.success,
    },
    [TableStatus.OCCUPIED]: { bg: theme.dangerSoft, border: theme.danger },
    [TableStatus.RESERVED]: {
      bg: theme.scheme === "dark" ? "rgba(245,158,11,0.18)" : "#fef3c7",
      border: theme.warning,
    },
  };
  const colorsForStatus = statusColors[table.status];
  const { width: nodeWidth, height: nodeHeight } = nodeDimensions(table.shape);

  const maxX = Math.max(canvasWidth - nodeWidth, 0);
  const maxY = Math.max(canvasHeight - nodeHeight, 0);

  const pan = useRef(
    new Animated.ValueXY({ x: table.posX * maxX, y: table.posY * maxY }),
  ).current;
  const basePos = useRef({ x: table.posX * maxX, y: table.posY * maxY });
  const livePos = useRef({ x: table.posX * maxX, y: table.posY * maxY });
  const editableRef = useRef(editable);

  useEffect(() => {
    editableRef.current = editable;
  }, [editable]);

  useEffect(() => {
    const x = table.posX * maxX;
    const y = table.posY * maxY;
    basePos.current = { x, y };
    livePos.current = { x, y };
    pan.setValue({ x, y });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table.posX, table.posY, maxX, maxY]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => editableRef.current,
      onMoveShouldSetPanResponder: () => editableRef.current,
      onPanResponderGrant: () => {
        pan.setOffset(basePos.current);
        pan.setValue({ x: 0, y: 0 });
        onDragActiveChange?.(true);
      },
      onPanResponderMove: (_, gesture) => {
        const clampedDx = Math.min(
          Math.max(gesture.dx, -basePos.current.x),
          maxX - basePos.current.x,
        );
        const clampedDy = Math.min(
          Math.max(gesture.dy, -basePos.current.y),
          maxY - basePos.current.y,
        );
        pan.setValue({ x: clampedDx, y: clampedDy });
        livePos.current = {
          x: basePos.current.x + clampedDx,
          y: basePos.current.y + clampedDy,
        };
      },
      onPanResponderRelease: () => {
        pan.flattenOffset();
        basePos.current = livePos.current;
        onDragActiveChange?.(false);

        const relX = maxX > 0 ? livePos.current.x / maxX : 0;
        const relY = maxY > 0 ? livePos.current.y / maxY : 0;
        onDragEnd(table.id, relX, relY);
      },
      onPanResponderTerminate: () => {
        pan.flattenOffset();
        pan.setValue(basePos.current);
        livePos.current = basePos.current;
        onDragActiveChange?.(false);
      },
    }),
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.node,
        {
          width: nodeWidth,
          height: nodeHeight,
          borderRadius: table.shape === TableShape.CIRCLE ? nodeWidth / 2 : radius.md,
        },
        { transform: pan.getTranslateTransform() },
        { backgroundColor: colorsForStatus.bg, borderColor: colorsForStatus.border },
      ]}
    >
      <Pressable
        style={styles.pressable}
        disabled={editable}
        onPress={() => onPress(table)}
        hitSlop={4}
      >
        <Text
          style={[typography.caption, { color: theme.text, fontFamily: fonts.bold }]}
          numberOfLines={1}
        >
          {table.name}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  node: {
    position: "absolute",
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  pressable: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
});
