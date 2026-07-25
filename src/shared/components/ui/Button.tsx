import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  type TouchableOpacityProps,
  type ViewStyle,
  type TextStyle,
} from "react-native";
import { fonts, useTheme, type Theme } from "../../../core/theme";

// ─── Props ────────────────────────────────────────────────────────

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
}

// ─── Style Maps (depend on theme, so built per-render) ─────────────

function getContainerVariants(theme: Theme): Record<string, ViewStyle> {
  return {
    primary: { backgroundColor: theme.primaryFill },
    secondary: {
      backgroundColor: theme.surfaceAlt,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.border,
    },
    outline: { borderWidth: 2, borderColor: theme.primary, backgroundColor: "transparent" },
    ghost: { backgroundColor: "transparent" },
  };
}

function getTextVariants(theme: Theme): Record<string, TextStyle> {
  return {
    primary: { color: theme.onPrimary },
    secondary: { color: theme.text },
    outline: { color: theme.primary },
    ghost: { color: theme.primary },
  };
}

function getLoadingColor(theme: Theme, variant: string): string {
  switch (variant) {
    case "primary":
      return theme.onPrimary;
    case "secondary":
      return theme.text;
    default:
      return theme.primary;
  }
}

const sizeVariants: Record<string, ViewStyle> = {
  sm: { paddingVertical: 8, paddingHorizontal: 16 },
  md: { paddingVertical: 12, paddingHorizontal: 24 },
  lg: { paddingVertical: 16, paddingHorizontal: 32 },
};

const textSizeVariants: Record<string, TextStyle> = {
  sm: { fontSize: 14 },
  md: { fontSize: 16 },
  lg: { fontSize: 18 },
};

// ─── Component ────────────────────────────────────────────────────

export function Button({
  title,
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = true,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;
  const containerVariants = getContainerVariants(theme);
  const textVariants = getTextVariants(theme);

  return (
    <TouchableOpacity
      style={[
        styles.base,
        containerVariants[variant],
        sizeVariants[size],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style as ViewStyle,
      ]}
      disabled={isDisabled}
      activeOpacity={0.8}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={getLoadingColor(theme, variant)} size="small" />
      ) : (
        <Text
          style={[styles.text, textVariants[variant], textSizeVariants[size]]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  fullWidth: {
    width: "100%",
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontFamily: fonts.semiBold,
  },
});
