import React, { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import { OrgShell } from "@/shared/components/OrgShell";
import { Button } from "@/shared/components/ui";
import { spacing, useTheme } from "@/core/theme";
import { useCreateProduct } from "@/features/products/product/hooks";
import {
  ProductForm,
  type ProductFormRef,
} from "@/features/products/product/components/product-form";
import type { ProductPayload } from "@/features/products/product/types";
import { View } from "react-native";

export default function ProductCreateScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const formRef = useRef<ProductFormRef>(null);
  const { mutate: createProduct, isPending } = useCreateProduct();

  function onSubmit(payload: ProductPayload) {
    createProduct(payload, {
      onSuccess: () => {
        formRef.current?.markImageSaved();
        router.back();
      },
    });
  }

  return (
    <OrgShell title={t("org.products.create")} scrollable keyboard>
      <View
        style={{
          width: theme.isTablet ? "90%" : "100%",
          alignSelf: "center",
        }}
      >
        <ProductForm
          ref={formRef}
          originalImageKey=""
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
