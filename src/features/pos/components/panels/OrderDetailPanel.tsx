import React from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { spacing, typography, useTheme } from "@/core/theme";
import { NewOrderModal } from "@/features/pos/components/panels/NewOrderModal";
import { VoidOrderModal } from "@/features/pos/components/modals/VoidOrderModal";
import { OrderDetailHeader } from "./order-detail/OrderDetailHeader";
import { OrderItemsList } from "./order-detail/OrderItemsList";
import { OrderDetailFooter } from "./order-detail/OrderDetailFooter";
import { ItemEditSheet } from "./order-detail/ItemEditSheet";
import { useOrderDetailPanel } from "./order-detail/useOrderDetailPanel";

interface OrderDetailPanelProps {
  orderId: string;
  canWrite: boolean;
  /** Opens the PaymentPanel for split-bill / multi-payment flow. */
  onOpenPaymentPanel?: () => void;
  onBack?: () => void;
  /** Called after a successful complete or void — parent should clear selection. */
  onOrderClosed?: () => void;
  setSelectedOrderId?: (id: string) => void;
}

export function OrderDetailPanel({
  orderId,
  canWrite,
  onOpenPaymentPanel,
  onBack,
  onOrderClosed,
  setSelectedOrderId,
}: OrderDetailPanelProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  const {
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
    kitchenPending,
    closeState,
    isClosing,
    completeEnabled,
    completeLabel,
    handleCompleteOrder,
    handleVoidConfirm,
    voidPending,
    handleConfirmEdit,
    editPending,
    handleDelete,
  } = useOrderDetailPanel({ orderId, canWrite, onOrderClosed, setSelectedOrderId });

  // ─── empty / loading states ─────────────────────────────────────

  if (!orderId) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.bg }]}>
        <Ionicons name="receipt-outline" size={48} color={theme.textMuted} />
        <Text style={[typography.h3, { color: theme.textMuted }]}>
          {t("pos.detail.noOrder")}
        </Text>
      </View>
    );
  }

  if (isLoading || !order) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.bg }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  // ─── main render ────────────────────────────────────────────────

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <OrderDetailHeader
        order={order}
        onBack={onBack}
        canWrite={canWrite}
        canEditItems={canEditItems}
        hasUnsentItems={hasUnsentItems}
        kitchenPending={kitchenPending}
        onEdit={() => setEditOrderOpen(true)}
        onKitchen={handleKitchen}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <OrderItemsList
          items={order.items}
          canWrite={canWrite}
          canEditItems={canEditItems}
          isPending={isPending}
          onEditItem={setEditingItem}
          onDeleteItem={handleDelete}
        />
      </ScrollView>

      <OrderDetailFooter
        orderTotal={orderTotal}
        amountPaid={amountPaid}
        remaining={remaining}
        fullyPaid={fullyPaid}
        hasRecordedPayments={recordedPayments.length > 0}
        closeState={closeState}
        paymentMethods={paymentMethods?.items}
        selectedMethodId={selectedMethodId}
        onSelectMethod={setSelectedMethodId}
        canWrite={canWrite}
        canVoid={canVoid}
        onVoid={() => setVoidOpen(true)}
        voidPending={voidPending}
        completeEnabled={completeEnabled}
        completeLabel={completeLabel}
        isClosing={isClosing}
        onComplete={handleCompleteOrder}
        onOpenPaymentPanel={onOpenPaymentPanel}
        paddingBottom={footerPaddingBottom}
      />

      {/* Edit order modal (customer info) */}
      <NewOrderModal
        mode="edit"
        open={editOrderOpen}
        onClose={() => setEditOrderOpen(false)}
        orderId={orderId}
        initialCustomerId={order.customerId}
        initialCustomerName={order.customerName ?? ""}
        initialCustomerPhone={order.customerPhone}
        initialCustomerAddress={order.customerAddress}
        initialCustomerEmail={order.customerEmail}
        initialScheduledFor={order.scheduledFor}
        onOrderUpdated={() => setEditOrderOpen(false)}
      />

      {/* Edit item modal */}
      {editingItem && (
        <ItemEditSheet
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onConfirm={handleConfirmEdit}
          isPending={editPending}
        />
      )}

      {/* Void order modal */}
      <VoidOrderModal
        open={voidOpen}
        isLoading={voidPending}
        onClose={() => setVoidOpen(false)}
        onConfirm={handleVoidConfirm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingTop: 0,
    paddingBottom: 18,
    paddingLeft: 22,
    paddingRight: 18,
    gap: 8,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  scroll: { flex: 1 },
  scrollContent: {
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
});
