import React from "react";
import { BlurView } from "expo-blur";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { fonts, spacing, typography, useTheme } from "@/core/theme";

export type PosTab = "orders" | "detail" | "products";

interface PosBottomNavProps {
  activeTab: PosTab;
  onTabChange: (tab: PosTab) => void;
  pendingCount?: number;
}

const TABS: {
  key: PosTab;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  labelKey: string;
}[] = [
  { key: "orders", icon: "list-outline", labelKey: "pos.nav.orders" },
  { key: "detail", icon: "receipt-outline", labelKey: "pos.nav.order" },
  { key: "products", icon: "grid-outline", labelKey: "pos.nav.products" },
];

export function PosBottomNav({
  activeTab,
  onTabChange,
  pendingCount,
}: PosBottomNavProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <BlurView intensity={40} tint={theme.scheme === "dark" ? "dark" : "light"} style={[styles.bar, { bottom: insets.bottom + 12, backgroundColor: theme.surfaceAlt + "cc", borderColor: theme.border }]}>
      {TABS.map((tab) => {
        const active = activeTab === tab.key;
        const showBadge = tab.key === "orders" && (pendingCount ?? 0) > 0;

        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabChange(tab.key)}
            style={[
              styles.tab,
              active && {
                transform: [{ scale: 1.05 }],
              },
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
          >
            <View
              style={[
                styles.iconWrap,
                active && {
                  backgroundColor: theme.primary + "22",
                },
              ]}
            >
              <Ionicons
                name={tab.icon}
                size={26}
                color={active ? theme.primary : theme.textMuted}
              />
              {showBadge && (
                <View style={[styles.badge, { backgroundColor: theme.danger }]}>
                  <Text style={styles.badgeText}>{pendingCount}</Text>
                </View>
              )}
            </View>
          </Pressable>
        );
      })}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 16,
    right: 16,
    height: 64,
    flexDirection: "row",
    borderRadius: 32,
    overflow: "hidden",
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingTop: spacing.sm,
    gap: 3,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: { color: "#fff", fontSize: 10, fontFamily: fonts.bold },
});
