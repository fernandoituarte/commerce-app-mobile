import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import { EmptyState, Skeleton } from "@/shared/components/ui";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import type { Sector } from "../types";

interface SectorsListProps {
  sectors: Sector[];
  isLoading: boolean;
}

export function SectorsList({ sectors, isLoading }: SectorsListProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();

  const handlePress = (id: string) => {
    console.log(`/(organization)/sales/sectors/${id}`);

    router.push(`/(organization)/sales/sectors/${id}`);
  };

  
  if (isLoading) {
    return (
      <View style={styles.skelList}>
        {[100, 85, 90].map((w, i) => (
          <Skeleton key={i} width={`${w}%`} height={60} />
        ))}
      </View>
    );
  }

  if (sectors.length === 0) {
    return (
      <EmptyState
        icon="grid-outline"
        title={t("org.sectors.empty.title")}
        description={t("org.sectors.empty.description")}
      />
    );
  }

  return (
    <FlatList
      data={sectors}
      keyExtractor={(s) => s.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => handlePress(item.id)}
          style={({ pressed }) => [
            styles.card,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
            pressed && { opacity: 0.8 },
          ]}
        >
          <View style={styles.cardLeft}>
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: theme.primarySoft },
              ]}
            >
              <Ionicons name="grid-outline" size={18} color={theme.primary} />
            </View>
            <Text
              style={[
                typography.body,
                { color: theme.text, fontFamily: fonts.semiBold },
              ]}
            >
              {item.name}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  skelList: { padding: spacing.md, gap: spacing.sm },
  list: { padding: spacing.md, gap: spacing.sm, paddingBottom: 80 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  cardLeft: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
