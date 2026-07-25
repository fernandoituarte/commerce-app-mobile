import React from "react";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Select, SearchBar } from "@/shared/components/ui";
import { spacing, useTheme } from "@/core/theme";
import { useGetCategories } from "@/features/products/category/hooks";
import type { ProductStatusFilter } from "../types";

interface ProductsFiltersProps {
  query: string;
  onQueryChange: (q: string) => void;
  categoryFilter: string;
  onCategoryChange: (id: string) => void;
  statusFilter: ProductStatusFilter;
  onStatusChange: (value: ProductStatusFilter) => void;
}

export function ProductsFilters({
  query,
  onQueryChange,
  categoryFilter,
  onCategoryChange,
  statusFilter,
  onStatusChange,
}: ProductsFiltersProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { data } = useGetCategories({ limit: 100 });

  const categoryOptions = [
    { value: "", label: t("org.products.categories.all") },
    ...(data?.items.map((c) => ({ value: c.id, label: c.name })) ?? []),
  ];

  const statusOptions = [
    { value: "", label: t("org.products.categories.all") },
    { value: "AVAILABLE", label: t("org.products.available") },
    { value: "UNAVAILABLE", label: t("org.products.unavailable") },
    { value: "OUT_OF_STOCK", label: t("org.products.outOfStock") },
    { value: "DELETED", label: t("org.products.deletedFilter") },
  ];

  return (
    <View style={[styles.wrap, { borderBottomColor: theme.border }]}>
      <View style={styles.top}>
        <View style={styles.searchWrap}>
          <SearchBar
            value={query}
            onChangeText={onQueryChange}
            placeholder={t("org.products.search")}
          />
        </View>
      </View>
      <View style={styles.selects}>
        <Select
          label={t("org.products.category")}
          value={categoryFilter}
          options={categoryOptions}
          onChange={onCategoryChange}
        />
        <Select
          label={t("org.products.availability")}
          value={statusFilter}
          options={statusOptions}
          onChange={(v) => onStatusChange(v as ProductStatusFilter)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  top: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  searchWrap: { flex: 1 },
  selects: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
});
