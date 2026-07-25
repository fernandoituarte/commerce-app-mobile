import React from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import type { CloseOrderState } from "@/features/orders/hooks";
import type { PaymentMethod } from "@/features/payment-methods/types";

interface OrderDetailFooterProps {
  orderTotal: number;
  amountPaid: number;
  remaining: number;
  fullyPaid: boolean;
  hasRecordedPayments: boolean;
  closeState: CloseOrderState;
  paymentMethods: PaymentMethod[] | undefined;
  selectedMethodId: string | null;
  onSelectMethod: (id: string | null) => void;
  canWrite: boolean;
  canVoid: boolean;
  onVoid: () => void;
  voidPending: boolean;
  completeEnabled: boolean;
  completeLabel: string;
  isClosing: boolean;
  onComplete: () => void;
  onOpenPaymentPanel?: () => void;
  paddingBottom: number;
}

export function OrderDetailFooter({
  orderTotal,
  amountPaid,
  remaining,
  fullyPaid,
  hasRecordedPayments,
  closeState,
  paymentMethods,
  selectedMethodId,
  onSelectMethod,
  canWrite,
  canVoid,
  onVoid,
  voidPending,
  completeEnabled,
  completeLabel,
  isClosing,
  onComplete,
  onOpenPaymentPanel,
  paddingBottom,
}: OrderDetailFooterProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <View
      style={[
        styles.footer,
        {
          backgroundColor: theme.bg,
          borderTopColor: theme.border,
          paddingBottom,
        },
      ]}
    >
      {/* Totals + remaining */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: theme.textMuted }]}>
            {t("pos.detail.total")}
          </Text>
          <Text style={[styles.summaryValue, { color: theme.text }]}>
            ${orderTotal.toFixed(2)}
          </Text>
        </View>

        {hasRecordedPayments && (
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.textMuted }]}>
              {t("pos.detail.amountPaid")}
            </Text>
            <Text style={[styles.summaryValue, { color: theme.success }]}>
              −${amountPaid.toFixed(2)}
            </Text>
          </View>
        )}

        <View style={[styles.summaryRow, styles.remainingRow]}>
          {fullyPaid ? (
            <>
              <View style={styles.paidBadge}>
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color={theme.success}
                />
                <Text style={[styles.remainingText, { color: theme.success }]}>
                  {t("pos.detail.paidInFull")}
                </Text>
              </View>
              <Text style={[styles.remainingText, { color: theme.success }]}>
                $0.00
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.remainingText, { color: theme.text }]}>
                {t("pos.detail.remaining")}
              </Text>
              <Text style={[styles.remainingText, { color: theme.text }]}>
                ${remaining.toFixed(2)}
              </Text>
            </>
          )}
        </View>
      </View>

      {/* Partial-failure retry banner */}
      {closeState.phase === "patch_failed" && (
        <Pressable
          onPress={() => closeState.retry()}
          style={[
            styles.retryBanner,
            { backgroundColor: theme.warning ?? "#f59e0b" },
          ]}
        >
          <Ionicons name="warning-outline" size={16} color="#fff" />
          <Text style={[typography.caption, styles.retryBannerText]}>
            {t("pos.detail.close.patchFailed")}
          </Text>
        </Pressable>
      )}

      {/* Quick-pay method chips — shown only when balance remains */}
      {!fullyPaid && canWrite && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          bounces={false}
          contentContainerStyle={styles.paymentMethodsRow}
        >
          {paymentMethods?.map((cat) => {
            const active = selectedMethodId === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => onSelectMethod(active ? null : cat.id)}
                style={({ pressed }) => [
                  styles.paymentMethodChip,
                  {
                    backgroundColor: active ? theme.accentSoft : theme.card,
                    borderColor: active ? theme.accent : theme.cardBorder,
                  },
                  pressed && { opacity: 0.7 },
                ]}
              >
                {cat.icon && (
                  <Ionicons
                    name={
                      cat.icon as React.ComponentProps<typeof Ionicons>["name"]
                    }
                    size={22}
                    color={active ? theme.accentText : theme.textMuted}
                  />
                )}
                <Text
                  style={[
                    styles.paymentMethodLabel,
                    { color: active ? theme.accentText : theme.textMuted },
                  ]}
                  numberOfLines={1}
                >
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      <View style={styles.footerBtnRow}>
        {/* Void button — hidden on cancelled/completed orders */}
        {canVoid && (
          <Pressable
            onPress={onVoid}
            disabled={!canWrite || voidPending}
            style={({ pressed }) => [
              styles.cancelBtn,
              { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
              !canWrite && { opacity: 0.4 },
              pressed && canWrite && { opacity: 0.8 },
            ]}
          >
            <Ionicons name="close" size={26} color={theme.danger} />
          </Pressable>
        )}

        {/* Complete / Pay & Complete */}
        <Pressable
          onPress={onComplete}
          disabled={!completeEnabled}
          style={({ pressed }) => [
            styles.footerBtn,
            { backgroundColor: completeEnabled ? theme.success : theme.border },
            pressed && completeEnabled && { opacity: 0.8 },
          ]}
        >
          {isClosing && <ActivityIndicator color="#08221a" size="small" />}
          <Text
            style={styles.footerBtnCloseLabel}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.9}
          >
            {completeLabel}
          </Text>
        </Pressable>

        {/* Split-payment shortcut → opens PaymentPanel */}
        {onOpenPaymentPanel && (
          <Pressable
            onPress={onOpenPaymentPanel}
            disabled={orderTotal <= 0}
            style={({ pressed }) => [
              styles.calcBtn,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
              orderTotal <= 0 && { opacity: 0.35 },
              pressed && orderTotal > 0 && { opacity: 0.8 },
            ]}
          >
            <Ionicons name="calculator-outline" size={24} color={theme.text} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  summaryCard: { paddingTop: 6, gap: spacing.sm },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: { fontSize: 13, lineHeight: 20, fontFamily: fonts.semiBold },
  summaryValue: { fontSize: 13, lineHeight: 20, fontFamily: fonts.bold },
  remainingRow: { paddingTop: 2 },
  remainingText: { fontSize: 15, lineHeight: 23, fontFamily: fonts.extraBold },
  paidBadge: { flexDirection: "row", alignItems: "center", gap: 6 },
  retryBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
  },
  retryBannerText: { color: "#fff", fontFamily: fonts.semiBold, flex: 1 },
  paymentMethodsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  paymentMethodChip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    height: 58,
    paddingHorizontal: spacing.md,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  paymentMethodLabel: {
    fontSize: 15.5,
    lineHeight: 20,
    fontFamily: fonts.bold,
  },
  footerBtnRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: spacing.sm,
  },
  cancelBtn: {
    width: 90,
    height: 58,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  footerBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    height: 58,
    paddingHorizontal: spacing.sm,
    borderRadius: 14,
    overflow: "hidden",
  },
  footerBtnCloseLabel: {
    flexShrink: 1,
    color: "#08221a",
    fontSize: 17,
    lineHeight: 19,
    fontFamily: fonts.extraBold,
    textAlign: "center",
  },
  calcBtn: {
    width: 64,
    height: 58,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
});
