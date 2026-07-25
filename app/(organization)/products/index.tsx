import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import { OrgShell } from "@/shared/components/OrgShell";
import { FloatingAction } from "@/shared/components/ui";
import { useSubscriptionAccess } from "@/features/subscription/hooks/useSubscriptionAccess";
import { useGetProducts, useToggleProductActive } from "@/features/products/product/hooks";
import { ProductsFilters } from "@/features/products/product/components/products-filters";
import { ProductsTable } from "@/features/products/product/components/products-table";
import { DeleteProductDialog } from "@/features/products/product/components/delete-product-dialog";
import type {
  Product,
  ProductSortField,
  ProductStatusFilter,
  SortOrder,
} from "@/features/products/product/types";
import { PRODUCT_LIMIT } from "@/features/products/product/helpers/product.helpers";
import { View } from "react-native";
import { useTheme } from "@/core/theme/useTheme";

export default function ProductsScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const { canWrite } = useSubscriptionAccess();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProductStatusFilter>("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<ProductSortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("DESC");

  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [pendingRestore, setPendingRestore] = useState<Product | null>(null);

  useEffect(() => {
    setPage(1);
  }, [query, categoryFilter, statusFilter]);

  const { data, isLoading, isError, refetch } = useGetProducts({
    search: query || undefined,
    category: categoryFilter || undefined,
    availability:
      statusFilter && statusFilter !== "DELETED"
        ? statusFilter
        : undefined,
    onlyDeleted: statusFilter === "DELETED" ? true : undefined,
    sortBy,
    sortOrder,
    limit: PRODUCT_LIMIT,
    offset: (page - 1) * PRODUCT_LIMIT,
  });

  const toggleActiveMutation = useToggleProductActive();

  const handleSortChange = (field: ProductSortField) => {
    if (field === sortBy) {
      setSortOrder((o) => (o === "ASC" ? "DESC" : "ASC"));
    } else {
      setSortBy(field);
      setSortOrder("ASC");
    }
  };

  return (
    <OrgShell title={t("org.products.title")} scrollable={false} padded={false}>

      <View
        style={{
          flex: 1,
          width: theme.isTablet ? "90%" : "100%",
          alignSelf: "center",
        }}
      >
        <ProductsFilters
          query={query}
          onQueryChange={setQuery}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
        />

        <ProductsTable
          data={data}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
          page={page}
          onPageChange={setPage}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          onEdit={(product) => router.push(`/(organization)/products/${product.id}/edit`)}
          onDelete={setPendingDelete}
          onRestore={setPendingRestore}
          onToggleActive={(product, next) =>
            toggleActiveMutation.mutate({ id: product.id, isActive: next })
          }
          onCreateFirst={() => router.push("/(organization)/products/create")}
          canWrite={canWrite}
        />
      </View>

      <FloatingAction
        onPress={() => router.push("/(organization)/products/create")}
        disabled={!canWrite}
      />

      <DeleteProductDialog
        pendingDelete={pendingDelete}
        pendingRestore={pendingRestore}
        onDeleteClose={() => setPendingDelete(null)}
        onRestoreClose={() => setPendingRestore(null)}
      />
    </OrgShell>
  );
}
