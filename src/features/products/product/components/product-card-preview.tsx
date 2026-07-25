import React from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { ProductCard } from "@/features/pos/components/cards/ProductCard";
import type { Product } from "@/features/products/product/types";

interface ProductCardPreviewProps {
  name: string;
  price: string;
  imageUrl: string;
  badge: string;
  backgroundColor: string;
  textColor: string;
  highlight: boolean;
  categoryName: string;
  availability?: string;
}

export function ProductCardPreview({
  name,
  price,
  imageUrl,
  badge,
  backgroundColor,
  textColor,
  availability = "AVAILABLE",
}: ProductCardPreviewProps) {
  const { t } = useTranslation();

  const mockProduct: Product = {
    id: "__preview__",
    name: name || t("org.products.name"),
    price: parseFloat(price || "0"),
    stock: 0,
    availability,
    isActive: true,
    deletedAt: null,
    ui: { backgroundColor, textColor, badge },
    image: { url: imageUrl || null, key: null },
    category: null,
    tags: [],
    ingredients: [],
    extras: [],
  };

  return (
    <View style={{ width: 130, height: 120, alignSelf: "center" }}>
      <ProductCard product={mockProduct} />
    </View>
  );
}
