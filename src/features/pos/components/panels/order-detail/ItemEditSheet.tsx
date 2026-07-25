import React, { useMemo } from "react";
import { useGetProductById } from "@/features/products/product/hooks";
import {
  AddItemModal,
  type AddItemModalConfig,
} from "@/features/pos/components/modals/AddItemModal";
import type { OrderItem } from "@/features/orders/types";

interface ItemEditSheetProps {
  item: OrderItem;
  onClose: () => void;
  onConfirm: (config: AddItemModalConfig) => void;
  isPending: boolean;
}

export function ItemEditSheet({
  item,
  onClose,
  onConfirm,
  isPending,
}: ItemEditSheetProps) {
  const {
    data: product,
    isLoading,
    isError,
  } = useGetProductById(item.productId ?? "");

  if (__DEV__) {
    console.log(
      "[POS-sheet] ItemEditSheet — productId:",
      item.productId,
      "| isLoading:",
      isLoading,
      "| isError:",
      isError,
      "| product:",
      product?.name ?? "none",
    );
  }

  const initialExtraIds = useMemo(() => {
    if (!product) return new Set<string>();
    const validIds = new Set(product.extras.map((pe) => pe.id));
    return new Set(
      item.extras
        .map((e) => e.extraId)
        .filter((id): id is string => Boolean(id) && validIds.has(id)),
    );
  }, [item.extras, product]);

  const initialRemovedIngredientIds = useMemo(() => {
    if (!product) return new Set<string>();
    const validIds = new Set(product.ingredients.map((pi) => pi.id));
    return new Set(
      item.removedIngredients
        .map((r) => r.ingredientId)
        .filter((id): id is string => Boolean(id) && validIds.has(id)),
    );
  }, [item.removedIngredients, product]);

  if (!item.productId) {
    if (__DEV__)
      console.warn(
        "[POS-sheet] productId is missing on OrderItem — backend mapOrderResponse must include it.",
      );
    return null;
  }

  if (isLoading || !product) return null;

  return (
    <AddItemModal
      mode="edit"
      product={product}
      open={true}
      onClose={onClose}
      onConfirm={onConfirm}
      isPending={isPending}
      initialQuantity={item.quantity}
      initialExtraIds={initialExtraIds}
      initialRemovedIngredientIds={initialRemovedIngredientIds}
    />
  );
}
