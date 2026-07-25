import React, { useRef } from "react";
import { View, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { OrgShell } from "@/shared/components/OrgShell";
import { Button, Skeleton } from "@/shared/components/ui";
import { spacing, typography, useTheme } from "@/core/theme";
import { mediaService } from "@/features/media/api/media.service";
import {
  useGetProductById,
  useUpdateProduct,
} from "@/features/products/product/hooks";
import { mapProductToForm } from "@/features/products/product/helpers/product.helpers";
import {
  ProductForm,
  type ProductFormRef,
} from "@/features/products/product/components/product-form";
import type { ProductPayload } from "@/features/products/product/types";

export default function ProductEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const formRef = useRef<ProductFormRef>(null);
  const { data: product, isLoading } = useGetProductById(id ?? "");
  const { mutate: updateProduct, isPending } = useUpdateProduct(id ?? "");

  function onSubmit(payload: ProductPayload) {
    const oldKey = product?.image?.key ?? "";
    updateProduct(payload, {
      onSuccess: () => {
        formRef.current?.markImageSaved();
        if (oldKey && payload.imageKey !== oldKey) {
          mediaService.delete(oldKey).catch(() => {});
        }
        router.back();
      },
    });
  }

  if (isLoading) {
    return (
      <OrgShell title={t("org.products.edit")} scrollable>
        <View style={{ gap: spacing.md, padding: spacing.lg }}>
          <Skeleton height={120} />
          <Skeleton height={80} />
          <Skeleton height={80} />
          <Skeleton height={120} />
          <Skeleton height={80} />
        </View>
      </OrgShell>
    );
  }

  if (!product) {
    return (
      <OrgShell title={t("org.products.edit")} scrollable>
        <View style={{ padding: spacing.lg }}>
          <Text style={[typography.body, { color: theme.textMuted }]}>
            {t("org.products.empty")}
          </Text>
        </View>
      </OrgShell>
    );
  }

  return (
    <OrgShell title={t("org.products.edit")} scrollable keyboard>
      <View
        style={{
          width: theme.isTablet ? "90%" : "100%",
          alignSelf: "center",
        }}
      >
        <ProductForm
          key={product.id}
          ref={formRef}
          initialValues={mapProductToForm(product)}
          originalImageKey={product.image?.key ?? ""}
          onSubmit={onSubmit}
          onCancel={() => router.back()}
        />
        <Button
          title={t("org.actions.save")}
          style={{
            marginTop: spacing.sm,
            width: theme.isTablet ? "80%" : "100%",
            alignSelf: theme.isTablet ? "center" : "flex-start",
          }}
          onPress={() => formRef.current?.submit()}
          loading={isPending}
        />
      </View>
    </OrgShell>
  );
}
