import React from "react";
import {
  Image as RNImage,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { EmptyState, Skeleton } from "@/shared/components/ui";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import type { Product, ProductSortField, Products, SortOrder } from "../types";

interface ProductsTableProps {
  data: Products | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  page: number;
  onPageChange: (p: number) => void;
  sortBy: ProductSortField;
  sortOrder: SortOrder;
  onSortChange: (field: ProductSortField) => void;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
  onRestore: (p: Product) => void;
  onToggleActive: (p: Product, next: boolean) => void;
  onCreateFirst: () => void;
  canWrite?: boolean;
}

function availabilityTone(availability: string): "success" | "warning" | "danger" | "neutral" {
  if (availability === "AVAILABLE") return "success";
  if (availability === "OUT_OF_STOCK") return "danger";
  return "neutral";
}

const AVAILABILITY_KEY: Record<string, string> = {
  AVAILABLE: "org.products.available",
  UNAVAILABLE: "org.products.unavailable",
  OUT_OF_STOCK: "org.products.outOfStock",
};

export function ProductsTable({
  data,
  isLoading,
  isError,
  onRetry,
  page,
  onPageChange,
  sortBy,
  sortOrder,
  onSortChange,
  onEdit,
  onDelete,
  onRestore,
  onToggleActive,
  onCreateFirst,
  canWrite = true,
}: ProductsTableProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  if (isLoading) {
    return (
      <View style={styles.skelList}>
        {[100, 85, 90, 75, 95].map((w, i) => (
          <Skeleton key={i} width={`${w}%`} height={64} />
        ))}
      </View>
    );
  }

  if (isError) {
    return (
      <EmptyState
        icon="cloud-offline-outline"
        title={t("org.products.errorTitle")}
        description={t("org.products.errorDescription")}
        actionLabel={t("org.products.retry")}
        onAction={onRetry}
      />
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <EmptyState
        icon="fast-food-outline"
        title={t("org.products.empty")}
        description={t("org.products.emptyDescription")}
        actionLabel={t("org.products.create")}
        onAction={onCreateFirst}
      />
    );
  }

  const pager =
    data.totalPages > 1 ? (
      <View style={styles.pagination}>
        <Pressable
          disabled={page <= 1}
          onPress={() => onPageChange(page - 1)}
          style={[styles.pageBtn, page <= 1 && { opacity: 0.4 }]}
        >
          <Ionicons name="chevron-back" size={20} color={theme.primary} />
        </Pressable>
        <Text style={[typography.caption, { color: theme.textMuted }]}>
          {page} / {data.totalPages}
        </Text>
        <Pressable
          disabled={!data.hasMore}
          onPress={() => onPageChange(page + 1)}
          style={[styles.pageBtn, !data.hasMore && { opacity: 0.4 }]}
        >
          <Ionicons name="chevron-forward" size={20} color={theme.primary} />
        </Pressable>
      </View>
    ) : null;

  const stockCell = (item: Product) => {
    if (item.trackStock === false) {
      return (
        <Text style={[typography.caption, { color: theme.textMuted }]}>
          {t("org.products.notTracked")}
        </Text>
      );
    }
    const reserved = item.reservedStock ?? 0;
    const available = (item.stock ?? 0) - reserved;
    const isLow =
      item.lowStockThreshold != null && available <= item.lowStockThreshold;
    return (
      <Text
        style={[
          typography.body,
          {
            color: isLow ? theme.danger : theme.text,
            fontFamily: isLow ? fonts.semiBold : fonts.medium,
          },
        ]}
      >
        {item.stock}
        {isLow ? ` · ${t("org.products.lowStock")}` : ""}
      </Text>
    );
  };

  const nameCell = (item: Product) => (
    <View style={styles.nameCell}>
      <View style={[styles.thumb, { backgroundColor: theme.surface }]}>
        {item.image?.url ? (
          <RNImage
            source={{ uri: item.image.url }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : (
          <Ionicons name="fast-food-outline" size={18} color={theme.textMuted} />
        )}
      </View>
      <View style={styles.nameTextWrap}>
        <Text
          style={[typography.body, { color: theme.text }]}
          numberOfLines={1}
        >
          {item.name}
        </Text>
        <View style={styles.badgeRow}>
          {item.deletedAt !== null ? (
            <View style={[styles.uiBadge, { backgroundColor: theme.dangerSoft }]}>
              <Text style={[typography.caption, { color: theme.danger }]} numberOfLines={1}>
                {t("org.products.deletedBadge")}
              </Text>
            </View>
          ) : null}
          {item.ui?.badge ? (
            <View
              style={[
                styles.uiBadge,
                { backgroundColor: item.ui.backgroundColor || theme.primarySoft },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  { color: item.ui.textColor || theme.text },
                ]}
                numberOfLines={1}
              >
                {item.ui.badge}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );

  const activeToggle = (item: Product) => (
    <Switch
      value={item.isActive ?? true}
      onValueChange={(v) => onToggleActive(item, v)}
      disabled={!canWrite || item.deletedAt !== null}
      trackColor={{ false: theme.border, true: theme.primary }}
    />
  );

  const rowActions = (item: Product) =>
    item.deletedAt !== null ? (
      <Pressable
        hitSlop={8}
        disabled={!canWrite}
        onPress={canWrite ? () => onRestore(item) : undefined}
        style={[!canWrite && { opacity: 0.4 }]}
      >
        <Ionicons name="refresh-outline" size={18} color={theme.primary} />
      </Pressable>
    ) : (
      <Pressable
        hitSlop={8}
        disabled={!canWrite}
        onPress={canWrite ? () => onDelete(item) : undefined}
        style={[!canWrite && { opacity: 0.4 }]}
      >
        <Ionicons name="trash-outline" size={16} color={theme.textMuted} />
      </Pressable>
    );

  if (theme.isTablet) {
    const sortableHeader = (
      label: string,
      field: ProductSortField,
      flex: number,
    ) => {
      const active = sortBy === field;
      return (
        <Pressable
          style={[styles.cell, { flex }]}
          onPress={() => onSortChange(field)}
        >
          <View style={styles.headerLabel}>
            <Text
              style={[
                typography.caption,
                { color: active ? theme.primary : theme.textMuted },
              ]}
            >
              {label.toUpperCase()}
            </Text>
            {active ? (
              <Ionicons
                name={sortOrder === "ASC" ? "arrow-up" : "arrow-down"}
                size={12}
                color={theme.primary}
              />
            ) : null}
          </View>
        </Pressable>
      );
    };

    return (
      <ScrollView contentContainerStyle={styles.tableWrap}>
        <View
          style={[
            styles.table,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          <View
            style={[
              styles.tableHeader,
              { backgroundColor: theme.surface, borderBottomColor: theme.border },
            ]}
          >
            <Text style={[styles.cell, styles.toggleCol, typography.caption, { color: theme.textMuted }]}>
              {t("org.products.cols.active").toUpperCase()}
            </Text>
            {sortableHeader(t("org.products.cols.name"), "name", 2.4)}
            {sortableHeader(t("org.products.cols.price"), "price", 1)}
            {sortableHeader(t("org.products.cols.stock"), "stock", 1.2)}
            <Text style={[styles.cell, typography.caption, { color: theme.textMuted, flex: 1.4 }]}>
              {t("org.products.cols.category").toUpperCase()}
            </Text>
            <Text style={[styles.cell, typography.caption, { color: theme.textMuted, flex: 1.2 }]}>
              {t("org.products.cols.availability").toUpperCase()}
            </Text>
            <View style={[styles.cell, styles.actionsCol]} />
          </View>

          {data.items.map((item, idx) => (
            <Pressable
              key={item.id}
              onPress={canWrite ? () => onEdit(item) : undefined}
              style={({ pressed }) => [
                styles.tableRow,
                { borderBottomColor: theme.border },
                idx % 2 === 0 && { backgroundColor: theme.surface },
                item.ui?.highlight && { backgroundColor: theme.accentSoft },
                !item.isActive && { opacity: 0.55 },
                item.deletedAt !== null && styles.deletedRow,
                item.deletedAt !== null && { borderLeftColor: theme.danger },
                pressed && canWrite && { opacity: 0.8 },
              ]}
            >
              <View style={[styles.cell, styles.toggleCol]}>{activeToggle(item)}</View>
              <View style={[styles.cell, { flex: 2.4 }]}>{nameCell(item)}</View>
              <View style={[styles.cell, { flex: 1 }]}>
                <Text style={[typography.body, { color: theme.text, fontFamily: fonts.semiBold }]}>
                  ${item.price.toFixed(2)}
                </Text>
              </View>
              <View style={[styles.cell, { flex: 1.2 }]}>{stockCell(item)}</View>
              <Text
                style={[typography.body, { color: theme.textMuted, flex: 1.4 }]}
                numberOfLines={1}
              >
                {item.category?.name ?? "—"}
              </Text>
              <View style={[styles.cell, { flex: 1.2 }]}>
                <View
                  style={[
                    styles.availabilityBadge,
                    {
                      backgroundColor:
                        availabilityTone(item.availability) === "success"
                          ? theme.successSoft
                          : availabilityTone(item.availability) === "danger"
                            ? theme.dangerSoft
                            : theme.surface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.caption,
                      {
                        color:
                          availabilityTone(item.availability) === "success"
                            ? theme.success
                            : availabilityTone(item.availability) === "danger"
                              ? theme.danger
                              : theme.textMuted,
                      },
                    ]}
                  >
                    {t(AVAILABILITY_KEY[item.availability] ?? item.availability)}
                  </Text>
                </View>
              </View>
              <View style={[styles.cell, styles.actionsCol]}>{rowActions(item)}</View>
            </Pressable>
          ))}
        </View>
        {pager}
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.list}>
      {data.items.map((item) => (
        <Pressable
          key={item.id}
          onPress={canWrite ? () => onEdit(item) : undefined}
          style={({ pressed }) => [
            styles.card,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
            item.ui?.highlight && { borderColor: theme.accent },
            !item.isActive && { opacity: 0.55 },
            item.deletedAt !== null && { borderColor: theme.danger, borderWidth: 1.5 },
            pressed && canWrite && { opacity: 0.85 },
          ]}
        >
          <View style={styles.cardTop}>
            {nameCell(item)}
            {activeToggle(item)}
          </View>
          <View style={[styles.cardDivider, { backgroundColor: theme.border }]} />
          <View style={styles.cardBottom}>
            <Text style={[typography.h3, { color: theme.text }]}>
              ${item.price.toFixed(2)}
            </Text>
            {stockCell(item)}
            <View
              style={[
                styles.availabilityBadge,
                {
                  backgroundColor:
                    availabilityTone(item.availability) === "success"
                      ? theme.successSoft
                      : availabilityTone(item.availability) === "danger"
                        ? theme.dangerSoft
                        : theme.surface,
                },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  {
                    color:
                      availabilityTone(item.availability) === "success"
                        ? theme.success
                        : availabilityTone(item.availability) === "danger"
                          ? theme.danger
                          : theme.textMuted,
                  },
                ]}
              >
                {t(AVAILABILITY_KEY[item.availability] ?? item.availability)}
              </Text>
            </View>
          </View>
          <View style={styles.cardFooter}>
            <Text
              style={[typography.caption, { color: theme.textMuted, flex: 1 }]}
              numberOfLines={1}
            >
              {item.category?.name ?? "—"}
            </Text>
            {rowActions(item)}
          </View>
        </Pressable>
      ))}
      {pager}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  skelList: { padding: spacing.md, gap: spacing.sm },
  list: { padding: spacing.md, gap: spacing.sm, paddingBottom: 80 },
  card: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.sm,
  },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  cardDivider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.sm },
  cardBottom: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  cardFooter: { flexDirection: "row", alignItems: "center", marginTop: spacing.sm, gap: spacing.sm },
  nameCell: { flexDirection: "row", alignItems: "center", gap: spacing.sm, flex: 1 },
  nameTextWrap: { flex: 1, gap: 2 },
  thumb: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  badgeRow: { flexDirection: "row", gap: 4, flexWrap: "wrap" },
  uiBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  deletedRow: { borderLeftWidth: 3 },
  availabilityBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  tableWrap: { padding: spacing.md },
  table: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerLabel: { flexDirection: "row", alignItems: "center", gap: 4 },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cell: { paddingRight: spacing.sm },
  toggleCol: { width: 52, flex: undefined },
  actionsCol: { width: 32, flex: undefined, alignItems: "flex-end" },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  pageBtn: { padding: spacing.sm },
});
