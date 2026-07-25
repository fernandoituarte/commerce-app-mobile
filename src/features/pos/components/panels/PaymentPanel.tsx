import React, { useState } from "react";
import {
  Alert,
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { NumPad } from "../sections/NumPad";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import { useOrderDetails } from "@/features/orders/hooks";
import { useCloseOrder, useRemoveOrderItem } from "@/features/orders/hooks";
import { getOrderActions } from "@/features/orders/utils/getOrderActions";
import { OrderType, type OrderItem } from "@/features/orders/types";
import { useGetAllTables } from "@/features/tables/hooks";
import { useGetPaymentMethods } from "@/features/payment-methods/hooks";
import {
  useOrderPayments,
  useCreateManualPayment,
  useCancelPayment,
} from "@/features/payments/hooks";
import {
  Currency,
  FailureReason,
  PaymentStatus,
} from "@/features/payments/types";
import type { Payment } from "@/features/payments/types";

// ─── Failure reason → i18n key map ───────────────────────────────
// Single source of truth: every FailureReason value maps to one key
// under pos.payment.failureReason.* in each locale.
const FAILURE_REASON_KEY: Record<FailureReason, string> = {
  [FailureReason.ORDER_CANCELLED]: "pos.payment.failureReason.ORDER_CANCELLED",
  [FailureReason.WRONG_AMOUNT]: "pos.payment.failureReason.WRONG_AMOUNT",
  [FailureReason.WRONG_PAYMENT_METHOD]:
    "pos.payment.failureReason.WRONG_PAYMENT_METHOD",
  [FailureReason.CUSTOMER_CANCELLED]:
    "pos.payment.failureReason.CUSTOMER_CANCELLED",
  [FailureReason.DUPLICATE_PAYMENT]:
    "pos.payment.failureReason.DUPLICATE_PAYMENT",
  [FailureReason.PAYMENT_FAILED]: "pos.payment.failureReason.PAYMENT_FAILED",
  [FailureReason.CHECKOUT_SESSION_EXPIRED]:
    "pos.payment.failureReason.CHECKOUT_SESSION_EXPIRED",
  [FailureReason.PAYMENT_CANCELED]:
    "pos.payment.failureReason.PAYMENT_CANCELED",
};

const TERMINAL_PAYMENT_STATUSES = new Set<PaymentStatus>([
  PaymentStatus.CANCELLED,
  PaymentStatus.REFUNDED,
  PaymentStatus.FAILED,
  PaymentStatus.EXPIRED,
]);

// ─── helpers ─────────────────────────────────────────────────────

function applyKey(current: string, key: string): string {
  if (key === "⌫") return current.length > 1 ? current.slice(0, -1) : "0";
  if (key === "." && current.includes(".")) return current;
  if (current === "0" && key !== ".") return key;
  const next = current + key;
  const parts = next.split(".");
  if (parts[1] !== undefined && parts[1].length > 2) return current;
  return next;
}

// ─── PaymentRow ───────────────────────────────────────────────────
// canCancel = canWrite && canEditItems (order is open).
// Backend doesn't guard cancel-on-completed-order, so the frontend
// is the only barrier.

interface PaymentRowProps {
  payment: Payment;
  canCancel: boolean;
  onCancel: () => void;
  isCancelling: boolean;
}

function PaymentRow({
  payment,
  canCancel,
  onCancel,
  isCancelling,
}: PaymentRowProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const amountDollars = payment.amount / 100;
  const isTerminal = TERMINAL_PAYMENT_STATUSES.has(payment.status);
  const reasonKey = payment.failureReason
    ? FAILURE_REASON_KEY[payment.failureReason]
    : null;

  const cancelledDate = payment.cancelledAt
    ? new Date(payment.cancelledAt).toLocaleDateString(i18n.language, {
        month: "short",
        day: "numeric",
      })
    : null;

  const handleCancelPress = () => {
    Alert.alert(
      t("pos.payment.cancel.title"),
      t("pos.payment.cancel.message", { amount: amountDollars.toFixed(2) }),
      [
        { text: t("pos.payment.cancel.dismiss"), style: "cancel" },
        {
          text: t("pos.payment.cancel.confirm"),
          style: "destructive",
          onPress: onCancel,
        },
      ],
    );
  };

  return (
    <View
      style={[
        rowStyles.row,
        {
          backgroundColor: isTerminal ? theme.surface : theme.surfaceAlt,
          borderColor: isTerminal ? theme.danger + "40" : theme.border,
          opacity: isTerminal ? 0.8 : 1,
        },
      ]}
    >
      <View
        style={[
          rowStyles.iconWrap,
          {
            backgroundColor: isTerminal
              ? theme.danger + "18"
              : theme.primarySoft,
          },
        ]}
      >
        <Ionicons
          name={isTerminal ? "close-circle-outline" : "card-outline"}
          size={16}
          color={isTerminal ? theme.danger : theme.primary}
        />
      </View>
      <View style={rowStyles.info}>
        <Text
          style={[typography.bodySm, { color: theme.text, fontFamily: fonts.medium }]}
          numberOfLines={1}
        >
          {payment.paymentMethodName ?? "—"}
        </Text>
        {reasonKey ? (
          <Text
            style={[typography.caption, { color: theme.danger }]}
            numberOfLines={1}
          >
            {t(reasonKey)}
            {cancelledDate ? ` · ${cancelledDate}` : ""}
          </Text>
        ) : (
          <Text style={[typography.caption, { color: theme.textMuted }]}>
            {payment.status}
          </Text>
        )}
      </View>
      <Text
        style={[
          typography.body,
          {
            color: isTerminal ? theme.textMuted : theme.text,
            fontFamily: fonts.semiBold,
            textDecorationLine: isTerminal ? "line-through" : "none",
          },
        ]}
      >
        ${amountDollars.toFixed(2)}
      </Text>

      {/* Cancel X — only on active (non-terminal) payments when order is open */}
      {canCancel && !isTerminal && (
        <Pressable
          onPress={handleCancelPress}
          disabled={isCancelling}
          hitSlop={8}
          style={({ pressed }) => [
            rowStyles.cancelBtn,
            { backgroundColor: theme.danger + "18" },
            pressed && { opacity: 0.6 },
          ]}
        >
          {isCancelling ? (
            <ActivityIndicator size={12} color={theme.danger} />
          ) : (
            <Ionicons name="close" size={14} color={theme.danger} />
          )}
        </Pressable>
      )}
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    width: 24,
    height: 24,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1 },
  cancelBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
});

// ─── OrderItemsList ────────────────────────────────────────────────
// Tapping a row pre-fills the amount input with that item's price.
// The trash icon removes the item from the order (gated by canRemove).

interface OrderItemsListProps {
  items: OrderItem[];
  canRemove: boolean;
  onSelectAmount: (item: OrderItem) => void;
  onRemove: (item: OrderItem) => void;
}

function OrderItemsList({ items, canRemove, onSelectAmount, onRemove }: OrderItemsListProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  if (items.length === 0) {
    return (
      <Text style={[typography.bodySm, { color: theme.textMuted, paddingVertical: spacing.md }]}>
        {t("pos.payment.itemsEmpty")}
      </Text>
    );
  }

  return (
    <View style={{ gap: spacing.sm }}>
      {items.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => onSelectAmount(item)}
          style={({ pressed }) => [
            itemsListStyles.row,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
            pressed && { opacity: 0.7 },
          ]}
        >
          <View style={itemsListStyles.info}>
            <Text
              style={[typography.bodySm, { color: theme.text, fontFamily: fonts.medium }]}
              numberOfLines={1}
            >
              {item.name}
            </Text>
            <Text style={[typography.caption, { color: theme.textMuted }]}>×{item.quantity}</Text>
          </View>
          <Text style={[typography.body, { color: theme.text, fontFamily: fonts.semiBold }]}>
            ${item.total.toFixed(2)}
          </Text>
          {canRemove && (
            <Pressable
              onPress={() => onRemove(item)}
              hitSlop={8}
              style={({ pressed }) => [
                itemsListStyles.removeBtn,
                { backgroundColor: theme.danger + "18" },
                pressed && { opacity: 0.6 },
              ]}
            >
              <Ionicons name="trash-outline" size={15} color={theme.danger} />
            </Pressable>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const itemsListStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  info: { flex: 1 },
  removeBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
});

// ─── RecordedPaymentsList ────────────────────────────────────────────
// Shared between the tablet right column and the mobile stacked layout.

interface RecordedPaymentsListProps {
  payments: Payment[];
  isLoading: boolean;
  canCancel: boolean;
  cancellingId: string | null;
  onCancel: (payment: Payment) => void;
}

function RecordedPaymentsList({
  payments,
  isLoading,
  canCancel,
  cancellingId,
  onCancel,
}: RecordedPaymentsListProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <View style={styles.paymentsList}>
      <Text style={[typography.caption, { color: theme.textMuted, letterSpacing: 0.5 }]}>
        {t("pos.payment.recordedPayments").toUpperCase()}
      </Text>
      {isLoading ? (
        <ActivityIndicator color={theme.primary} style={{ alignSelf: "center" }} />
      ) : payments.length > 0 ? (
        payments.map((p) => (
          <PaymentRow
            key={p.id}
            payment={p}
            canCancel={canCancel}
            isCancelling={cancellingId === p.id}
            onCancel={() => onCancel(p)}
          />
        ))
      ) : (
        <Text style={[typography.bodySm, { color: theme.textMuted }]}>{t("pos.payment.noPayments")}</Text>
      )}
    </View>
  );
}

// ─── PaymentPanel ─────────────────────────────────────────────────

interface PaymentPanelProps {
  orderId: string;
  canWrite: boolean;
  onClose?: () => void;
  /** Called when the order is completed — parent should clear selection and,
   * on mobile, navigate back to the orders list (same as OrderDetailPanel's
   * onOrderClosed). */
  onOrderClosed?: () => void;
}

export function PaymentPanel({
  orderId,
  canWrite,
  onClose,
  onOrderClosed,
}: PaymentPanelProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  const { data: order } = useOrderDetails(orderId);
  const { data: paymentMethods } = useGetPaymentMethods({});
  const { data: tables } = useGetAllTables();
  const {
    allPayments,
    payments,
    amountPaid,
    isLoading: isLoadingPayments,
  } = useOrderPayments(orderId);
  const createPayment = useCreateManualPayment();
  const cancelPayment = useCancelPayment();
  const removeItem = useRemoveOrderItem();
  const { state: closeState, close: completeOrder } = useCloseOrder(orderId);

  const orderTotal = order?.total ?? 0;
  const remaining = Math.max(0, orderTotal - amountPaid);

  const { canComplete, canEditItems } = getOrderActions(order, amountPaid);
  // Cancel X is only shown when the order is open and the user can write.
  const canCancel = canWrite && canEditItems;
  const canRemoveItems = canWrite && canEditItems;

  // Title: table name for dine-in orders, customer name otherwise — same
  // convention used in OrdersPanel's card title.
  const tableName =
    order?.tableId ? tables?.find((t) => t.id === order.tableId)?.name : undefined;
  const isDineIn = order?.orderType === OrderType.DINE_IN;
  const orderTitle = isDineIn
    ? tableName
      ? t("pos.orders.tableRef", { name: tableName })
      : `#${order?.orderNumber ?? ""}`
    : (order?.customerName ?? `#${order?.orderNumber ?? ""}`);

  const [amount, setAmount] = useState(() => remaining.toFixed(2));
  const [paymentMethodId, setPaymentMethodId] = useState<string | null>(null);
  const [paymentMethodName, setPaymentMethodName] = useState<string | null>(
    null,
  );
  // Track which payment is currently being cancelled so its row shows a spinner.
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  // Mobile only: which of the 3 sections (items / pay / payments) is showing —
  // mirrors the tab pattern used by the main POS screen's PosBottomNav.
  const [mobileTab, setMobileTab] = useState<"items" | "pay" | "payments">("pay");

  // NumPad ÷ / × operators: pressing one stores the current amount as the
  // first operand; typed digits afterward feed the second operand, and the
  // displayed amount live-updates to the computed result on every keystroke
  // (there's no "=" key, so evaluation has to happen continuously).
  const [pendingOp, setPendingOp] = useState<"÷" | "×" | null>(null);
  const [firstOperand, setFirstOperand] = useState<number>(0);
  const [secondOperandRaw, setSecondOperandRaw] = useState("0");

  const entered = parseFloat(amount) || 0;

  // Amount validation — overpayment not allowed.
  // Backend has no such guard; this is frontend-only. Flagged for backend enforcement.
  const amountExceedsRemaining = entered > remaining + 0.001;
  const amountValid = entered > 0 && !amountExceedsRemaining;

  const canAddPayment =
    canWrite &&
    canEditItems &&
    paymentMethodId !== null &&
    paymentMethodName !== null &&
    amountValid &&
    !createPayment.isPending;

  const isCompleting =
    closeState.phase === "paying" || closeState.phase === "patching";

  const computeResult = (op: "÷" | "×", a: number, rawB: string) => {
    const b = parseFloat(rawB) || 0;
    const result = op === "×" ? a * b : b !== 0 ? a / b : a;
    return Math.max(0, result);
  };

  const handleKey = (key: string) => {
    if (pendingOp) {
      // Mid-operation: digits/backspace feed the second operand. The screen
      // shows the raw operand being typed (any length) — the actual
      // calculation only happens once "=" is pressed.
      setSecondOperandRaw((prev) => {
        const next = applyKey(prev, key);
        setAmount(next);
        return next;
      });
      return;
    }
    setAmount((prev) => applyKey(prev, key));
  };

  const handleOperator = (op: "C" | "÷" | "×" | "%" | "=") => {
    if (op === "C") {
      // Clears the whole pending operation, not just the current digits.
      setAmount("0");
      setPendingOp(null);
      setFirstOperand(0);
      setSecondOperandRaw("0");
      return;
    }
    if (op === "%") {
      // Standard calculator percent — divides the current value by 100.
      setAmount(((parseFloat(amount) || 0) / 100).toFixed(2));
      setPendingOp(null);
      return;
    }
    if (op === "=") {
      if (!pendingOp) return;
      setAmount(computeResult(pendingOp, firstOperand, secondOperandRaw).toFixed(2));
      setPendingOp(null);
      setFirstOperand(0);
      setSecondOperandRaw("0");
      return;
    }
    // ÷ or × — store the current amount as the first operand and wait for
    // the next digits (which replace the display until "=" is pressed).
    setFirstOperand(parseFloat(amount) || 0);
    setPendingOp(op);
    setSecondOperandRaw("0");
  };

  const handleAddPayment = () => {
    if (!canAddPayment || !order) return;

    const currency = (order.currency?.toLowerCase() ?? "eur") as Currency;
    createPayment.mutate(
      {
        orderId,
        amount: entered,
        currency,
        paymentMethodId: paymentMethodId!,
        paymentMethodName: paymentMethodName!,
      },
      {
        onSuccess: () => {
          setPaymentMethodId(null);
          setPaymentMethodName(null);
          setAmount("0");
        },
        onError: (err: any) => {
          Alert.alert(t("pos.payment.errors.addFailed"), err?.message);
        },
      },
    );
  };

  const handleCancelPayment = (payment: Payment) => {
    setCancellingId(payment.id);
    cancelPayment.mutate(
      {
        id: payment.id,
        data: { failureReason: FailureReason.WRONG_AMOUNT },
      },
      {
        onSuccess: () => setCancellingId(null),
        onError: (err: any) => {
          setCancellingId(null);
          console.log("Cancel payment failed:", err);
        },
      },
    );
  };

  const handleCompleteOrder = () => {
    if (!canComplete || !canWrite || isCompleting) return;
    completeOrder();
    onOrderClosed?.();
  };

  // Tapping an item pre-fills the amount input with its price, so the
  // cashier can charge for a single item without typing it in.
  const handleSelectItemAmount = (item: OrderItem) => {
    setAmount(item.total.toFixed(2));
  };

  const handleRemoveItem = (item: OrderItem) => {
    if (!canRemoveItems) return;
    Alert.alert(
      t("pos.detail.item.delete.title"),
      t("pos.detail.item.delete.message", { name: item.name }),
      [
        { text: t("pos.detail.item.delete.cancel"), style: "cancel" },
        {
          text: t("pos.detail.item.delete.confirm"),
          style: "destructive",
          onPress: () => removeItem.mutate({ orderId, itemId: item.id }),
        },
      ],
    );
  };

  // ── Shared JSX sections (reused between the tablet 3-column layout
  // and the mobile single-column stacked layout) ──────────────────

  const amountSection = !canComplete && canWrite && canEditItems && (
    <>
      {/* Amount display */}
      <View style={[styles.amountCard]}>
        <Text style={[typography.caption, { color: theme.textMuted }]}>
          {t("pos.payment.enterAmount")}
        </Text>
        <View style={styles.amountRow}>
          <Text style={[styles.amountText, { color: theme.text }]}>$</Text>
          <Text
            style={[
              styles.amountText,
              {
                color: amountExceedsRemaining
                  ? theme.danger
                  : entered >= remaining - 0.001 && entered > 0
                    ? theme.success
                    : theme.text,
              },
            ]}
          >
            {amount}
          </Text>
        </View>

        {/* Over-remaining error — reserved in a fixed-height slot so
            amountCard's total height never changes (and doesn't reflow
            methodsAndNumpadSection/the numpad) whether it's shown or not. */}
        <View style={styles.errorSlot}>
          {amountExceedsRemaining && (
            <View style={[styles.errorPill, { backgroundColor: theme.danger + "18" }]}>
              <Ionicons name="warning-outline" size={13} color={theme.danger} />
              <Text style={[typography.caption, { color: theme.danger, fontFamily: fonts.semiBold }]}>
                {t("pos.payment.errors.exceedsRemaining", { remaining: remaining.toFixed(2) })}
              </Text>
            </View>
          )}
        </View>
      </View>
    </>
  );

  const summarySection = (
    <View style={[styles.summaryCard, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
      <View style={styles.summaryRow}>
        <Text style={[typography.caption, { color: theme.textMuted }]}>{t("pos.payment.orderTotal")}</Text>
        <Text style={[typography.h3, { color: theme.text }]}>${orderTotal.toFixed(2)}</Text>
      </View>

      {amountPaid > 0 && (
        <View style={styles.summaryRow}>
          <Text style={[typography.caption, { color: theme.textMuted }]}>{t("pos.payment.paid")}</Text>
          <Text style={[typography.body, { color: theme.success }]}>−${amountPaid.toFixed(2)}</Text>
        </View>
      )}

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      <View style={styles.summaryRow}>
        {canComplete ? (
          <>
            <View style={styles.paidBadge}>
              <Ionicons name="checkmark-circle" size={14} color={theme.success} />
              <Text style={[typography.bodySm, { color: theme.success, fontFamily: fonts.bold }]}>
                {t("pos.payment.paidInFull")}
              </Text>
            </View>
            <Text style={[typography.h3, { color: theme.success }]}>$0.00</Text>
          </>
        ) : (
          <>
            <Text style={[typography.caption, { color: theme.textMuted }]}>{t("pos.payment.remaining")}</Text>
            <Text style={[typography.h3, { color: theme.text }]}>${remaining.toFixed(2)}</Text>
          </>
        )}
      </View>
    </View>
  );

  const methodsAndNumpadSection = !canComplete && canWrite && canEditItems && (
    <>
      {/* Payment method grid — fixed height (title + button + padding),
          does not grow, so the numpad below gets the rest of the space. */}
      <View style={styles.methodBlock}>
        <Text style={[typography.caption, { color: theme.textMuted, letterSpacing: 0.5 }]}>
          {t("pos.payment.method").toUpperCase()}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.methodScroll}
          style={styles.methodScrollView}
        >
          {paymentMethods?.items.map((pm) => {
            const active = paymentMethodId === pm.id;
            return (
              <Pressable
                key={pm.id}
                onPress={() => {
                  setPaymentMethodId(pm.id);
                  setPaymentMethodName(pm.name);
                }}
                style={({ pressed }) => [
                  styles.methodBtn,
                  {
                    backgroundColor: active ? theme.primary : theme.surfaceAlt,
                    borderColor: active ? theme.primary : theme.border,
                  },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Ionicons
                  name={(pm.icon as React.ComponentProps<typeof Ionicons>["name"]) || "card-outline"}
                  size={22}
                  color={active ? "#fff" : theme.text}
                />
                <Text style={[typography.caption, { color: active ? "#fff" : theme.text }]}>{pm.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Numpad — takes the remaining height */}
      <View style={styles.numpadWrap}>
        <NumPad onKey={handleKey} onOperator={handleOperator} />
      </View>
    </>
  );

  const footerSection = (
    <View style={[styles.footer, { backgroundColor: theme.surfaceAlt, borderTopColor: theme.border }]}>
      {canComplete ? (
        /* Balance is zero — "Complete Order" */
        <Pressable
          onPress={handleCompleteOrder}
          disabled={!canWrite || isCompleting}
          style={({ pressed }) => [
            styles.confirmBtn,
            {
              backgroundColor: canWrite && !isCompleting ? theme.success : theme.border,
              borderColor: canWrite && !isCompleting ? theme.success : theme.border,
            },
            pressed && canWrite && !isCompleting && { opacity: 0.8 },
          ]}
        >
          {isCompleting ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Ionicons name="checkmark-circle-outline" size={20} color={canWrite ? "#fff" : theme.textMuted} />
          )}
          <Text style={[styles.confirmText, { color: canWrite && !isCompleting ? "#fff" : theme.textMuted }]}>
            {closeState.phase === "patch_failed" ? t("pos.detail.close.retry") : t("pos.payment.completeOrder")}
          </Text>
        </Pressable>
      ) : (
        /* Balance remains — "Add Payment" */
        <Pressable
          onPress={handleAddPayment}
          disabled={!canAddPayment}
          style={({ pressed }) => [
            styles.confirmBtn,
            {
              backgroundColor: canAddPayment ? theme.primary : theme.surface,
              borderColor: canAddPayment ? theme.primary : theme.border,
            },
            pressed && canAddPayment && { opacity: 0.8 },
          ]}
        >
          {createPayment.isPending ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Ionicons name="add-circle-outline" size={20} color={canAddPayment ? "#fff" : theme.textMuted} />
          )}
          <Text style={[styles.confirmText, { color: canAddPayment ? "#fff" : theme.textMuted }]}>
            {t("pos.payment.addPayment")}
          </Text>
        </Pressable>
      )}

      {/* Partial-failure retry banner */}
      {closeState.phase === "patch_failed" && (
        <Pressable
          onPress={() => closeState.phase === "patch_failed" && closeState.retry()}
          style={[styles.retryBanner, { backgroundColor: (theme as any).warning ?? "#f59e0b" }]}
        >
          <Ionicons name="warning-outline" size={15} color="#fff" />
          <Text style={[typography.caption, { color: "#fff", fontFamily: fonts.semiBold, flex: 1 }]}>
            {t("pos.detail.close.patchFailed")}
          </Text>
        </Pressable>
      )}
    </View>
  );

  const itemsColumn = (
    <View
      style={[
        styles.itemsColumn,
        theme.isTablet ? styles.itemsColumnTablet : styles.itemsColumnMobile,
        { borderColor: theme.border },
      ]}
    >
      <Text style={[typography.caption, { color: theme.textMuted, letterSpacing: 0.5 }]}>
        {t("pos.payment.items").toUpperCase()}
      </Text>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.itemsColumnContent}>
        <OrderItemsList
          items={order?.items ?? []}
          canRemove={canRemoveItems}
          onSelectAmount={handleSelectItemAmount}
          onRemove={handleRemoveItem}
        />
      </ScrollView>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {/* Title: customer name (or table for dine-in) + order number + close */}
      {order && (
        <View style={styles.titleRow}>
          <Text style={[typography.h3, { color: theme.text, flex: 1 }]} numberOfLines={1}>
            {orderTitle}
          </Text>
          <Text style={[typography.bodySm, { color: theme.textMuted }]}>#{order.orderNumber}</Text>
          {onClose && (
            <Pressable onPress={onClose} hitSlop={8} style={({ pressed }) => [pressed && { opacity: 0.5 }]}>
              <Ionicons name="close-outline" size={22} color={theme.text} />
            </Pressable>
          )}
        </View>
      )}

      {theme.isTablet ? (
        <View style={[styles.body, styles.bodyRow]}>
          {itemsColumn}

          {/* Middle column: amount, payment methods, numpad, CTA */}
          <View style={[styles.middleColumn, { borderRightColor: theme.border }]}>
            {amountSection}
            {summarySection}
            <View style={styles.methodsNumpadFixed}>{methodsAndNumpadSection}</View>
            {footerSection}
          </View>

          {/* Right column: payments recorded for this order */}
          <View style={styles.rightColumn}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.rightColumnContent}>
              <RecordedPaymentsList
                payments={allPayments}
                isLoading={isLoadingPayments}
                canCancel={canCancel}
                cancellingId={cancellingId}
                onCancel={handleCancelPayment}
              />
            </ScrollView>
          </View>
        </View>
      ) : (
        <View style={styles.body}>
          {/* Mobile tab bar — same 3-section split as the tablet columns,
              switched one at a time since there isn't room to show all 3. */}
          <View style={[styles.mobileTabBar, { borderColor: theme.border }]}>
            {MOBILE_TABS.map((tab) => {
              const active = mobileTab === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => setMobileTab(tab.key)}
                  style={[styles.mobileTab, active && { borderBottomColor: theme.primary, borderBottomWidth: 2 }]}
                >
                  <Ionicons name={tab.icon} size={17} color={active ? theme.primary : theme.textMuted} />
                  <Text
                    style={[
                      typography.caption,
                      { color: active ? theme.primary : theme.textMuted, fontFamily: active ? fonts.bold : fonts.medium },
                    ]}
                  >
                    {t(tab.labelKey)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {mobileTab === "items" && (
            <View style={[styles.itemsColumn, styles.itemsColumnMobileFull]}>
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.itemsColumnContent}>
                <OrderItemsList
                  items={order?.items ?? []}
                  canRemove={canRemoveItems}
                  onSelectAmount={handleSelectItemAmount}
                  onRemove={handleRemoveItem}
                />
              </ScrollView>
            </View>
          )}

          {mobileTab === "pay" && (
            <View style={styles.paymentColumn}>
              {amountSection}
              {summarySection}
              <View style={styles.methodsNumpadFixed}>{methodsAndNumpadSection}</View>
              {footerSection}
            </View>
          )}

          {mobileTab === "payments" && (
            <View style={styles.paymentColumn}>
              <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
              >
                <RecordedPaymentsList
                  payments={allPayments}
                  isLoading={isLoadingPayments}
                  canCancel={canCancel}
                  cancellingId={cancellingId}
                  onCancel={handleCancelPayment}
                />
              </ScrollView>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const MOBILE_TABS: {
  key: "items" | "pay" | "payments";
  icon: React.ComponentProps<typeof Ionicons>["name"];
  labelKey: string;
}[] = [
  { key: "items", icon: "list-outline", labelKey: "pos.payment.tabs.items" },
  { key: "pay", icon: "keypad-outline", labelKey: "pos.payment.tabs.pay" },
  { key: "payments", icon: "card-outline", labelKey: "pos.payment.tabs.payments" },
];

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  body: { flex: 1 },
  bodyRow: { flexDirection: "row" },
  bodyColumn: { flexDirection: "column" },
  itemsColumn: {
    padding: spacing.sm,
  },
  itemsColumnTablet: {
    width: "30%",
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  itemsColumnMobile: {
    maxHeight: 220,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  itemsColumnMobileFull: { flex: 1 },
  itemsColumnContent: { paddingTop: spacing.xs, paddingBottom: spacing.sm },
  paymentColumn: { flex: 1 },
  middleColumn: { width: "40%", borderRightWidth: StyleSheet.hairlineWidth },
  rightColumn: { width: "30%", padding: spacing.sm },
  rightColumnContent: { paddingBottom: spacing.xl },
  mobileTabBar: { flexDirection: "row", borderBottomWidth: StyleSheet.hairlineWidth },
  mobileTab: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    paddingVertical: spacing.sm,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: spacing.sm,
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  // Fixed (non-scrolling) container for payment methods + numpad — fills
  // the remaining width/height of its parent column instead of scrolling.
  methodsNumpadFixed: {
    flex: 1,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  summaryCard: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
    gap: 2,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.xs },
  paidBadge: { flexDirection: "row", alignItems: "center", gap: 4 },
  paymentsList: { gap: spacing.sm },
  amountCard: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  amountRow: { flexDirection: "row", alignItems: "flex-end", gap: 6 },
  amountText: { fontSize: 44, fontFamily: fonts.extraBold, lineHeight: 50 },
  errorSlot: { height: 28, justifyContent: "center" },
  errorPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  // Content-sized block (title + button row + padding) — flexGrow/Shrink 0
  // so it never grows to eat the numpad's space nor shrinks below content.
  methodBlock: { flexGrow: 0, flexShrink: 0, gap: spacing.xs },
  methodScrollView: { flexGrow: 0, flexShrink: 0, height: 60 + spacing.xs * 2 },
  methodScroll: { gap: spacing.sm, paddingVertical: spacing.xs },
  numpadWrap: { flex: 1 },
  methodBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    height: 60,
  },
  quickRow: { flexDirection: "row", gap: spacing.sm },
  quickBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
  },
  footer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  confirmBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    height: 44,
    borderRadius: radius.lg,
    borderWidth: 1.5,
  },
  confirmText: { fontSize: 15, fontFamily: fonts.extraBold },
  retryBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
  },
});
