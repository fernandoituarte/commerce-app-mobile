import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";

export type NumPadOperator = "C" | "÷" | "×" | "%" | "=";

interface NumPadProps {
  onKey: (key: string) => void;
  onOperator: (op: NumPadOperator) => void;
}

const ROWS = [
  ["7", "8", "9"],
  ["4", "5", "6"],
  ["1", "2", "3"],
  [".", "0", "⌫"],
];

// One operator per row, rendered as a column to the right of the numpad.
// The column stretches to match the grid's height (flex:1 per button), so
// adding "=" keeps the overall keypad size unchanged — it just splits the
// same vertical space five ways instead of four.
// C is destructive (clears the whole operation); ÷ × % share the primary
// color; = is a solid primary fill since it's the "commit" action.
const OPERATORS: { key: NumPadOperator; bg: (t: ReturnType<typeof useTheme>) => string; fg: (t: ReturnType<typeof useTheme>) => string }[] = [
  { key: "C", bg: (t) => t.dangerSoft, fg: (t) => t.danger },
  { key: "÷", bg: (t) => t.primarySoft, fg: (t) => t.primary },
  { key: "×", bg: (t) => t.primarySoft, fg: (t) => t.primary },
  { key: "%", bg: (t) => t.primarySoft, fg: (t) => t.primary },
  { key: "=", bg: (t) => t.primary, fg: () => "#fff" },
];

export function NumPad({ onKey, onOperator }: NumPadProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {ROWS.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((key) => {
              const isDelete = key === "⌫";
              return (
                <Pressable
                  key={key}
                  onPress={() => onKey(key)}
                  style={({ pressed }) => [
                    styles.key,
                    {
                      backgroundColor: isDelete
                        ? theme.dangerSoft
                        : theme.surface,
                      borderColor: theme.border,
                    },
                    pressed && { opacity: 0.5, transform: [{ scale: 0.94 }] },
                  ]}
                >
                  <Text
                    style={[
                      styles.keyText,
                      {
                        color: isDelete ? theme.danger : theme.text,
                        fontFamily: isDelete ? fonts.semiBold : fonts.medium,
                      },
                    ]}
                  >
                    {key}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.opColumn}>
        {OPERATORS.map((op) => (
          <Pressable
            key={op.key}
            onPress={() => onOperator(op.key)}
            style={({ pressed }) => [
              styles.opKey,
              { backgroundColor: op.bg(theme), borderColor: op.bg(theme) },
              pressed && { opacity: 0.6, transform: [{ scale: 0.94 }] },
            ]}
          >
            <Text style={[styles.keyText, { color: op.fg(theme), fontFamily: fonts.bold }]}>{op.key}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // flex:1 lets NumPad grow to fill whatever space its parent gives it
  // (width and height) instead of sizing to fixed 56px rows.
  container: { flex: 1, flexDirection: "row", gap: spacing.sm },
  grid: { flex: 1, gap: spacing.sm },
  row: { flex: 1, flexDirection: "row", gap: spacing.sm },
  key: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  opColumn: { flex: 0, gap: spacing.sm, width: 56 },
  opKey: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  keyText: { fontSize: 22, lineHeight: 28 },
});
