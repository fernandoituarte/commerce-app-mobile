import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/core/theme";
import {
  useOrderDetails,
  useUpdateOrder,
  useUpdateOrderItem,
  useRemoveOrderItem,
  useCloseOrder,
  useSendToKitchen,
} from "@/features/orders/hooks";
import { getOrderActions } from "@/features/orders/utils/getOrderActions";
import { useOrderPayments } from "@/features/payments/hooks";
import { OrderStatus, OrderItemStatus, type OrderItem } from "@/features/orders/types";
import { useGetPaymentMethods } from "@/features/payment-methods/hooks";
import type { Currency } from "@/features/payments/types";
import type { AddItemModalConfig } from "@/features/pos/components/modals/AddItemModal";
import type { VoidFormValues } from "@/features/pos/components/modals/VoidOrderModal";
import type { Extra, Ingredient } from "@/features/products/product/types";

interface UseOrderDetailPanelArgs {
  orderId: string;
  canWrite: boolean;
  onOrderClosed?: () => void;
  setSelectedOrderId?: (id: string) => void;
}

// Owns every piece of server state, mutation, and derived value the
// OrderDetailPanel needs — the component itself stays presentation-only.
export function useOrderDetailPanel({
  orderId,
  canWrite,
  onOrderClosed,
  setSelectedOrderId,
}: UseOrderDetailPanelArgs) {
  const { t } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  // Mobile: footer must clear the floating PosBottomNav (64px tall, 12px from bottom).
  // Tablet: just clear the gesture bar with a comfortable margin.
  const footerPaddingBottom = theme.isTablet
    ? insets.bottom - 34
    : insets.bottom - 30;

  const { data: order, isLoading } = useOrderDetails(orderId);
  const { data: paymentMethods } = useGetPaymentMethods({});
  const { amountPaid, payments: recordedPayments } = useOrderPayments(orderId);
  const editMutation = useUpdateOrderItem();
  const deleteMutation = useRemoveOrderItem();
  const voidMutation = useUpdateOrder(orderId);
  const kitchenMutation = useSendToKitchen(orderId);
  const {
    state: closeState,
    close: closeOrder,
    reset: resetClose,
  } = useCloseOrder(orderId);
  const isPending = editMutation.isPending || deleteMutation.isPending;

  const [editingItem, setEditingItem] = useState<OrderItem | null>(null);
  const [selectedMethodId, setSelectedMethodId] = useState<string | null>(null);
  const [voidOpen, setVoidOpen] = useState(false);
  const [editOrderOpen, setEditOrderOpen] = useState(false);

  // Reset all state when the selected order changes — prevents error/state bleed.
  useEffect(() => {
    resetClose();
    voidMutation.reset();
    kitchenMutation.reset();
    setEditingItem(null);
    setVoidOpen(false);
    setEditOrderOpen(false);
    setSelectedMethodId(null);
  }, [orderId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Notify parent once the order reaches a terminal state so it can clear selection.
  useEffect(() => {
    if (closeState.phase === "done") onOrderClosed?.();
  }, [closeState.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const orderTotal = order?.total ?? 0;
  const remaining = Math.max(0, orderTotal - amountPaid);
  const fullyPaid = remaining <= 0.001 && recordedPayments.length > 0;

  // Thread amountPaid into getOrderActions — canComplete = active && fully paid.
  const { canComplete, canVoid, canEditItems } = getOrderActions(order, amountPaid);
  const hasUnsentItems =
    order?.items.some((i) => i.status === OrderItemStatus.NEW) ?? false;

  const handleKitchen = () => {
    if (!order || !canWrite) return;
    kitchenMutation.mutate(undefined, {
      onError: () => Alert.alert(t("pos.detail.kitchenError")),
    });
  };

  const selectedMethod = paymentMethods?.items.find((m) => m.id === selectedMethodId);
  const isClosing = closeState.phase === "paying" || closeState.phase === "patching";

  // ─── complete / pay logic ───────────────────────────────────────
  // Three sub-cases for the complete button press:
  //   A. fullyPaid (remaining ≤ 0) — just PATCH, no new payment.
  //   B. remaining > 0 and a method is selected — quick-pay: record remaining, then PATCH.
  //   C. remaining > 0 and no method — button disabled (hint shown).
  const completeEnabled =
    canWrite &&
    !isClosing &&
    (canComplete || (remaining > 0.001 && Boolean(selectedMethod)));

  const completeLabel = (() => {
    if (closeState.phase === "patch_failed") return t("pos.detail.close.retry");
    if (remaining > 0.001 && selectedMethod) {
      return t("pos.detail.payAndComplete", { amount: remaining.toFixed(2) });
    }
    return t("pos.detail.completeOrder");
  })();

  const handleCompleteOrder = () => {
    if (!order || !canWrite || isClosing) return;

    if (closeState.phase === "patch_failed") {
      closeState.retry();
      return;
    }

    if (fullyPaid || !selectedMethod) {
      // Path A: balance already zero — skip payment, just PATCH.
      closeOrder();
      setSelectedOrderId?.("");
      return;
    }

    // Path B: quick-pay the remaining balance, then PATCH.
    const currency = (order.currency?.toLowerCase() ?? "eur") as Currency;
    closeOrder({
      orderId: order.id,
      amount: remaining,
      currency,
      paymentMethodId: selectedMethod.id,
      paymentMethodName: selectedMethod.name,
    });
    setSelectedOrderId?.("");
  };

  const handleVoidConfirm = (values: VoidFormValues) => {
    if (!order || !canWrite) return;
    voidMutation.mutate(
      {
        status: OrderStatus.CANCELLED,
        voidReason: values.voidReason,
        voidReasonDetails: values.voidReasonDetails,
      },
      {
        onSuccess: () => {
          setVoidOpen(false);
          onOrderClosed?.();
        },
        onError: () => Alert.alert(t("pos.void.errors.failed")),
      },
    );
  };

  const handleConfirmEdit = ({
    quantity,
    selectedExtras,
    removedIngredients,
  }: AddItemModalConfig) => {
    if (!editingItem) return;
    editMutation.mutate(
      {
        orderId,
        itemId: editingItem.id,
        dto: {
          quantity,
          extras: selectedExtras.map((e: Extra) => ({
            extraId: e.id,
            name: e.name,
            price: e.price,
            quantity: 1,
          })),
          removedIngredients: removedIngredients.map((i: Ingredient) => ({
            ingredientId: i.id,
            ingredientName: i.name,
          })),
        },
      },
      {
        onSuccess: () => setEditingItem(null),
        onError: () => Alert.alert(t("pos.addItem.error")),
      },
    );
  };

  const handleDelete = (itemId: string) => {
    deleteMutation.mutate(
      { orderId, itemId },
      { onError: () => Alert.alert(t("pos.detail.item.deleteError")) },
    );
  };

  return {
    theme,
    order,
    isLoading,
    footerPaddingBottom,
    paymentMethods,
    amountPaid,
    recordedPayments,
    isPending,
    editingItem,
    setEditingItem,
    selectedMethodId,
    setSelectedMethodId,
    voidOpen,
    setVoidOpen,
    editOrderOpen,
    setEditOrderOpen,
    orderTotal,
    remaining,
    fullyPaid,
    canVoid,
    canEditItems,
    hasUnsentItems,
    handleKitchen,
    kitchenPending: kitchenMutation.isPending,
    closeState,
    isClosing,
    completeEnabled,
    completeLabel,
    handleCompleteOrder,
    handleVoidConfirm,
    voidPending: voidMutation.isPending,
    handleConfirmEdit,
    editPending: editMutation.isPending,
    handleDelete,
  };
}
