import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Input } from "@/shared/components/ui";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import { mediaService } from "@/features/media/api/media.service";
import {
  DEFAULT_FORM,
  ProductFormValues,
  buildProductPayload,
} from "../helpers/product.helpers";
import { ProductImageUploader } from "./product-image-uploader";
import { ProductRelationshipsForm } from "./product-relationships-form";
import { ProductIngredientsInput } from "./product-ingredients-input";
import { ProductUIForm } from "./product-ui-form";
import { ProductCardPreview } from "./product-card-preview";
import { useGetCategories } from "@/features/products/category/hooks";

export interface ProductFormRef {
  submit: () => void;
  cancel: () => void;
  markImageSaved: () => void;
}

interface ProductFormProps {
  initialValues?: ProductFormValues;
  originalImageKey: string;
  onSubmit: (payload: ReturnType<typeof buildProductPayload>) => void;
  onCancel: () => void;
}

export const ProductForm = forwardRef<ProductFormRef, ProductFormProps>(
  function ProductForm({ initialValues, originalImageKey, onSubmit, onCancel }, ref) {
    const { t } = useTranslation();
    const theme = useTheme();
    const [form, setForm] = useState<ProductFormValues>(initialValues ?? DEFAULT_FORM);
    const formRef = useRef(form);
    formRef.current = form;

    const imageKeyRef = useRef("");
    imageKeyRef.current = form.imageKey;
    const savedKeyRef = useRef("");

    const { data: cats } = useGetCategories({ limit: 100 });
    const selectedCatName = cats?.items.find((c) => c.id === form.categoryId)?.name ?? "";

    const set = <K extends keyof ProductFormValues>(k: K) => (v: ProductFormValues[K]) =>
      setForm((f) => ({ ...f, [k]: v }));

    // Delete any uploaded-but-unsaved image when this component unmounts.
    // markImageSaved() must be called before navigating away on a successful save
    // so the cleanup skips the key that ended up persisted.
    useEffect(() => {
      return () => {
        const k = imageKeyRef.current;
        if (k && k !== originalImageKey && k !== savedKeyRef.current) {
          mediaService.delete(k).catch(() => {});
        }
      };
    }, []);

    useImperativeHandle(ref, () => ({
      submit: () => {
        onSubmit(buildProductPayload(formRef.current));
      },
      cancel: () => {
        onCancel();
      },
      markImageSaved: () => {
        savedKeyRef.current = imageKeyRef.current;
      },
    }));

    const section = (label: string, children: React.ReactNode) => (
      <View style={[styles.section, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
        <Text style={[typography.caption, { color: theme.textMuted, letterSpacing: 0.5, marginBottom: spacing.md }]}>
          {label.toUpperCase()}
        </Text>
        {children}
      </View>
    );

    return (
      <>
        {section(t("org.products.basics"), (
          <>
            <Input label={t("org.products.name")} value={form.name} onChangeText={set("name")} />
            <Input
              label={t("org.products.description")}
              value={form.description}
              onChangeText={set("description")}
              multiline
              numberOfLines={2}
            />
            <View style={styles.toggleRow}>
              <Text style={[typography.body, { color: theme.text }]}>{t("org.products.availability")}</Text>
              <Pressable
                onPress={() => set("availability")(form.availability === "AVAILABLE" ? "UNAVAILABLE" : "AVAILABLE")}
                style={[
                  styles.availChip,
                  form.availability === "AVAILABLE"
                    ? { backgroundColor: theme.primarySoft, borderColor: theme.primary }
                    : { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
                ]}
              >
                <Text style={[typography.caption, { fontFamily: fonts.semiBold, color: form.availability === "AVAILABLE" ? theme.primary : theme.danger }]}>
                  {form.availability === "AVAILABLE" ? t("org.products.available") : t("org.products.unavailable")}
                </Text>
              </Pressable>
            </View>
          </>
        ))}

        {section(t("org.products.pricing"), (
          <>
            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Input
                  label={t("org.products.price")}
                  value={form.price}
                  onChangeText={set("price")}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label={t("org.products.stock")}
                  value={form.stock}
                  onChangeText={set("stock")}
                  keyboardType="number-pad"
                  placeholder="0"
                />
              </View>
            </View>

            <View style={styles.toggleRow}>
              <View style={styles.toggleLabel}>
                <Text style={[typography.body, { color: theme.text }]}>{t("org.products.trackStock")}</Text>
                <Text style={[typography.caption, { color: theme.textMuted }]}>{t("org.products.trackStockHint")}</Text>
              </View>
              <Switch
                value={form.trackStock}
                onValueChange={set("trackStock")}
                trackColor={{ false: theme.border, true: theme.primary }}
              />
            </View>

            {form.trackStock && (
              <>
                <Input
                  label={t("org.products.reservedStock")}
                  value={form.reservedStock}
                  onChangeText={set("reservedStock")}
                  keyboardType="number-pad"
                  placeholder="0"
                />
                <Input
                  label={t("org.products.lowStockThreshold")}
                  value={form.lowStockThreshold}
                  onChangeText={set("lowStockThreshold")}
                  keyboardType="number-pad"
                  placeholder="0"
                />
                <Text style={[typography.caption, { color: theme.textMuted, marginTop: -spacing.sm, marginBottom: spacing.md }]}>
                  {t("org.products.lowStockThresholdHint")}
                </Text>
              </>
            )}
          </>
        ))}

        {section(t("org.products.image"), (
          <ProductImageUploader
            imageUrl={form.imageUrl}
            onImageChange={(url, key) => {
              const prevKey = formRef.current.imageKey;
              if (prevKey && prevKey !== originalImageKey) {
                mediaService.delete(prevKey).catch(() => {});
              }
              setForm((f) => ({ ...f, imageUrl: url, imageKey: key }));
            }}
          />
        ))}

        {section(t("org.products.relationships"), (
          <ProductRelationshipsForm
            categoryId={form.categoryId}
            tagIds={form.tagIds}
            extraIds={form.extraIds}
            onCategoryChange={set("categoryId")}
            onTagsChange={set("tagIds")}
            onExtrasChange={set("extraIds")}
          />
        ))}

        {section(t("org.products.ingredients"), (
          <ProductIngredientsInput
            lines={form.ingredientLines}
            onChange={set("ingredientLines")}
          />
        ))}

        {section(t("org.products.appearance"), (
          <ProductUIForm
            backgroundColor={form.backgroundColor}
            textColor={form.textColor}
            badge={form.badge}
            // highlight={form.highlight}
            sortOrder={form.sortOrder}
            onBgColorChange={set("backgroundColor")}
            onTextColorChange={set("textColor")}
            onBadgeChange={set("badge")}
            onHighlightChange={set("highlight")}
            onSortOrderChange={set("sortOrder")}
          />
        ))}

        {section(t("org.products.preview"), (
          <ProductCardPreview
            name={form.name}
            price={form.price}
            imageUrl={form.imageUrl}
            badge={form.badge}
            backgroundColor={form.backgroundColor}
            textColor={form.textColor}
            highlight={form.highlight}
            categoryName={selectedCatName}
            availability={form.availability}
          />
        ))}
      </>
    );
  },
);

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.lg,
  },
  row2: { flexDirection: "row", gap: spacing.sm },
  toggleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.md },
  toggleLabel: { flex: 1, gap: 2, paddingRight: spacing.md },
  availChip: { paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
});
