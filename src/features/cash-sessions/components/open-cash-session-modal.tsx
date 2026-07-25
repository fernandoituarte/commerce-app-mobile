import React, { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { FormModal, Input } from "@/shared/components/ui";
import { spacing, typography, useTheme } from "@/core/theme";
import { useOpenCashSession } from "../hooks";
import type { CashSession } from "../types";

interface OpenCashSessionModalProps {
  open: boolean;
  onClose: () => void;
  onOpened?: (session: CashSession) => void;
}

export function OpenCashSessionModal({ open, onClose, onOpened }: OpenCashSessionModalProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [openingCash, setOpeningCash] = useState("0.00");
  const [error, setError] = useState<string | null>(null);
  const { mutate: openSession, isPending } = useOpenCashSession();

  function handleClose() {
    setOpeningCash("0.00");
    setError(null);
    onClose();
  }

  function handleSubmit() {
    const amount = parseFloat(openingCash.replace(",", "."));
    if (Number.isNaN(amount) || amount < 0) {
      setError(t("cashSession.open.invalidAmount"));
      return;
    }
    setError(null);
    openSession(
      { openingCash: Math.round(amount * 100) },
      {
        onSuccess: (session) => {
          onOpened?.(session);
          handleClose();
        },
      },
    );
  }

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      title={t("cashSession.open.title")}
      submitLabel={t("cashSession.open.confirm")}
      onSubmit={handleSubmit}
      submitLoading={isPending}
    >
      <View style={{ gap: spacing.sm }}>
        <Text style={[typography.bodySm, { color: theme.textMuted }]}>
          {t("cashSession.open.description")}
        </Text>
        <Input
          label={t("cashSession.open.openingCashLabel")}
          value={openingCash}
          onChangeText={setOpeningCash}
          keyboardType="decimal-pad"
          error={error ?? undefined}
        />
      </View>
    </FormModal>
  );
}
