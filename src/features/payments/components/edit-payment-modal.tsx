import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { FormModal } from "@/shared/components/ui";
import { radius, spacing, typography, useTheme } from "@/core/theme";
import { useUpdatePayment } from "../hooks";
import { useGetPaymentMethods } from "@/features/payment-methods/hooks";
import type { Payment } from "../types";

// ─── Component ────────────────────────────────────────────────────

interface EditPaymentModalProps {
  payment: Payment | null;
  onClose: () => void;
  onDelete: (payment: Payment) => void;
}

export function EditPaymentModal({
  payment,
  onClose,
  onDelete,
}: EditPaymentModalProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const updateMutation = useUpdatePayment();

  const [selectedMethodId, setSelectedMethodId] = useState("");
  const [selectedMethodName, setSelectedMethodName] = useState("");

  const { data: methodsData } = useGetPaymentMethods({ limit: 50 });
  const methods = methodsData?.items?.filter((m) => m.isActive) ?? [];

  useEffect(() => {
    if (payment) {
      setSelectedMethodId(payment.paymentMethodId ?? "");
      setSelectedMethodName(payment.paymentMethodName ?? "");
    }
  }, [payment]);

  const handleSubmit = () => {
    if (!payment || !selectedMethodId) return;
    updateMutation.mutate(
      {
        id: payment.id,
        data: { paymentMethodId: selectedMethodId },
      },
      { onSuccess: onClose },
    );
  };

  const handleDelete = () => {
    if (!payment) return;
    onClose();
    // Slight defer so the edit modal finishes closing before the dialog mounts.
    setTimeout(() => onDelete(payment), 50);
  };

  return (
    <FormModal
      open={payment !== null}
      onClose={onClose}
      title={t("org.paymentsPage.editTitle")}
      submitLabel={t("org.actions.save")}
      onSubmit={handleSubmit}
    >
      {/* Payment method selector */}
      <Text
        style={[
          typography.caption,
          { color: theme.textMuted, marginBottom: spacing.xs },
        ]}
      >
        {t("org.paymentsPage.form.paymentMethod").toUpperCase()}
      </Text>
      {methods.length === 0 ? (
        <Text
          style={[
            typography.bodySm,
            { color: theme.textMuted, marginBottom: spacing.md },
          ]}
        >
          {t("org.paymentsPage.form.noMethods")}
        </Text>
      ) : (
        <View style={[styles.options, { marginBottom: spacing.md }]}>
          {methods.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => {
                setSelectedMethodId(m.id);
                setSelectedMethodName(m.name);
              }}
              style={[
                styles.option,
                {
                  borderColor:
                    selectedMethodId === m.id ? theme.primary : theme.border,
                  backgroundColor:
                    selectedMethodId === m.id ? theme.primarySoft : theme.surface,
                },
              ]}
            >
              <Text style={[typography.body, { color: theme.text, flex: 1 }]}>
                {m.name}
              </Text>
              {selectedMethodId === m.id && (
                <Ionicons name="checkmark-circle" size={18} color={theme.primary} />
              )}
            </Pressable>
          ))}
        </View>
      )}

      {/* Danger: delete payment */}
      <Pressable
        onPress={handleDelete}
        style={[styles.deleteBtn, { borderColor: theme.border }]}
      >
        <Ionicons name="trash-outline" size={15} color={theme.danger} />
        <Text style={[typography.bodySm, { color: theme.danger }]}>
          {t("org.paymentsPage.deleteTitle")}
        </Text>
      </Pressable>
    </FormModal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────

const styles = StyleSheet.create({
  options: { gap: spacing.sm },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: spacing.xs,
  },
});
