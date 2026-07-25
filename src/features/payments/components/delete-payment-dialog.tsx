import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { FormModal } from "@/shared/components/ui";
import { radius, spacing, typography, useTheme } from "@/core/theme";
import { useDeleteAndReopenPayment } from "../hooks";
import type { Payment } from "../types";

// ─── Component ────────────────────────────────────────────────────

interface DeletePaymentDialogProps {
  payment: Payment | null;
  onClose: () => void;
}

export function DeletePaymentDialog({
  payment,
  onClose,
}: DeletePaymentDialogProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const deleteMutation = useDeleteAndReopenPayment();

  const handleConfirm = () => {
    if (!payment) return;
    deleteMutation.mutate(
      { id: payment.id, orderId: payment.orderId },
      { onSuccess: onClose },
    );
  };

  return (
    <FormModal
      open={payment !== null}
      onClose={onClose}
      title={t("org.paymentsPage.deleteTitle")}
      submitLabel={t("org.paymentsPage.deleteConfirm")}
      onSubmit={handleConfirm}
    >
      {/* Warning banner */}
      <View
        style={[
          styles.warning,
          { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
        ]}
      >
        <Ionicons name="warning-outline" size={18} color={theme.danger} />
        <Text style={[typography.bodySm, { color: theme.danger, flex: 1 }]}>
          {t("org.paymentsPage.deleteWarning")}
        </Text>
      </View>

      {/* Payment summary */}
      {payment?.orderId ? (
        <Text
          style={[typography.caption, { color: theme.textMuted, textAlign: "center" }]}
        >
          {t("org.paymentsPage.deleteOrderRef", {
            orderId: payment.orderId.slice(0, 8),
          })}
        </Text>
      ) : null}
    </FormModal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────

const styles = StyleSheet.create({
  warning: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.md,
  },
});
