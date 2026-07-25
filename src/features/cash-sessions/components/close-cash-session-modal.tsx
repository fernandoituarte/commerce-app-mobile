import React, { useState } from "react";
import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { FormModal, Input, Badge } from "@/shared/components/ui";
import { spacing, typography, useTheme } from "@/core/theme";
import { useCashSessionReport, useCloseCashSession } from "../hooks";
import { formatCents } from "../utils/money";
import type { ClosedCashSession } from "../types";

interface CloseCashSessionModalProps {
  sessionId: string | null;
  onClose: () => void;
}

export function CloseCashSessionModal({ sessionId, onClose }: CloseCashSessionModalProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const open = Boolean(sessionId);

  const { data: report, isLoading: isReportLoading } = useCashSessionReport(sessionId ?? "");
  const { mutate: closeSession, isPending } = useCloseCashSession(sessionId ?? "");

  const [countedCash, setCountedCash] = useState("0.00");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ClosedCashSession | null>(null);

  function reset() {
    setCountedCash("0.00");
    setNotes("");
    setError(null);
    setResult(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  function handleSubmit() {
    if (!sessionId) return;

    // Post-close summary phase: the primary button just dismisses.
    if (result) {
      handleClose();
      return;
    }

    const amount = parseFloat(countedCash.replace(",", "."));
    if (Number.isNaN(amount) || amount < 0) {
      setError(t("cashSession.close.invalidAmount"));
      return;
    }
    setError(null);
    closeSession(
      { countedCash: Math.round(amount * 100), notes: notes.trim() || undefined },
      { onSuccess: (session) => setResult(session) },
    );
  }

  const expectedPreview = report ? report.session.openingCash + report.payments.cashTotal : null;

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      title={t("cashSession.close.title")}
      submitLabel={result ? t("cashSession.close.done") : t("cashSession.close.confirm")}
      onSubmit={handleSubmit}
      submitLoading={isPending}
    >
      {result ? (
        <View style={{ gap: spacing.sm }}>
          <Badge
            label={t("cashSession.close.closedBadge")}
            tone="success"
          />
          <View style={{ gap: 4 }}>
            <SummaryRow label={t("cashSession.close.expectedCash")} value={formatCents(result.expectedCash ?? 0)} />
            <SummaryRow label={t("cashSession.close.countedCash")} value={formatCents(result.countedCash ?? 0)} />
            <SummaryRow
              label={t("cashSession.close.discrepancy")}
              value={formatCents(result.discrepancy ?? 0)}
              danger={Boolean(result.discrepancy)}
            />
          </View>
          {result.cashSummary.unclassifiedTotal > 0 && (
            <Text style={[typography.bodySm, { color: theme.warning }]}>
              {t("cashSession.close.unclassifiedWarning", {
                amount: formatCents(result.cashSummary.unclassifiedTotal),
              })}
            </Text>
          )}
          {!result.cashSummary.hasCashMethodConfigured && (
            <Text style={[typography.bodySm, { color: theme.warning }]}>
              {t("cashSession.close.noCashMethodWarning")}
            </Text>
          )}
        </View>
      ) : (
        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.bodySm, { color: theme.textMuted }]}>
            {t("cashSession.close.description")}
          </Text>
          {isReportLoading ? (
            <Text style={[typography.bodySm, { color: theme.textMuted }]}>
              {t("cashSession.close.loadingPreview")}
            </Text>
          ) : expectedPreview !== null ? (
            <View style={{ gap: 4 }}>
              <SummaryRow label={t("cashSession.close.expectedCashPreview")} value={formatCents(expectedPreview)} />
              {report && report.payments.unclassifiedTotal > 0 && (
                <Text style={[typography.caption, { color: theme.warning }]}>
                  {t("cashSession.close.unclassifiedWarning", {
                    amount: formatCents(report.payments.unclassifiedTotal),
                  })}
                </Text>
              )}
              {report && !report.payments.hasCashMethodConfigured && (
                <Text style={[typography.caption, { color: theme.warning }]}>
                  {t("cashSession.close.noCashMethodWarning")}
                </Text>
              )}
            </View>
          ) : null}
          <Input
            label={t("cashSession.close.countedCashLabel")}
            value={countedCash}
            onChangeText={setCountedCash}
            keyboardType="decimal-pad"
            error={error ?? undefined}
          />
          <Input
            label={t("cashSession.close.notesLabel")}
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>
      )}
    </FormModal>
  );
}

function SummaryRow({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={[typography.bodySm, { color: theme.textMuted }]}>{label}</Text>
      <Text style={[typography.bodySm, { color: danger ? theme.danger : theme.text }]}>
        {value}
      </Text>
    </View>
  );
}
