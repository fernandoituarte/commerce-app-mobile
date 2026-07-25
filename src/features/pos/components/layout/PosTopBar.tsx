import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/shared/components/ui";
import { spacing, typography, useTheme } from "@/core/theme";
import { CashSessionTopBarButton } from "@/features/cash-sessions/components/cash-session-topbar-button";

interface PosTopBarProps {
  compact?: boolean;
  onMenuPress?: () => void;
}

export function PosTopBar({ compact, onMenuPress }: PosTopBarProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();

  if (compact) {
    return (
      <View style={[styles.barCompact, { backgroundColor: theme.bg, borderTopColor: theme.border }]}>
        <Pressable onPress={onMenuPress} hitSlop={8} style={({ pressed }) => [pressed && { opacity: 0.5 }]}>
          <Ionicons name="menu" size={24} color={theme.text} />
        </Pressable>
        <View style={styles.right}>
          <CashSessionTopBarButton compact />
          <Pressable
            onPress={() => router.push("/(organization)/sales/sectors")}
            hitSlop={8}
            style={({ pressed }) => [pressed && { opacity: 0.5 }]}
          >
            <Ionicons name="grid-outline" size={22} color={theme.textMuted} />
          </Pressable>
          <Pressable onPress={() => router.push("/(account)/profile")} hitSlop={8}>
            <Avatar name="Alex Morgan" size="sm" />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.bar, { backgroundColor: theme.bg, borderTopColor: theme.border }]}>
      <View style={styles.right}>
        <CashSessionTopBarButton />
        <Pressable
          onPress={() => router.push("/(organization)/sales/sectors")}
          style={({ pressed }) => [styles.navBtn, { borderColor: theme.border }, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="grid-outline" size={16} color={theme.textMuted} />
          <Text style={[typography.caption, { color: theme.textMuted }]}>{t("pos.topBar.sectors")}</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push("/(organization)/profile")}
          style={({ pressed }) => [styles.navBtn, { borderColor: theme.border }, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="storefront-outline" size={16} color={theme.textMuted} />
          <Text style={[typography.caption, { color: theme.textMuted }]}>{t("pos.topBar.org")}</Text>
        </Pressable>
        <Pressable onPress={() => router.push("/(account)/profile")} hitSlop={6}>
          <Ionicons name="settings-outline" size={18} color={theme.textMuted} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  barCompact: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  right: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginLeft: "auto" },
  navBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
