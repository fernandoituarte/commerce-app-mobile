import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { OrgShell } from "@/shared/components/OrgShell";
import { useSubscriptionAccess } from "@/features/subscription/hooks/useSubscriptionAccess";
import { useGetPayments } from "@/features/payments/hooks";
import { PaymentStatus } from "@/features/payments/types";
import type { Payment } from "@/features/payments/types";
import { PaymentsFilters } from "@/features/payments/components/payments-filters";
import { PaymentsTable } from "@/features/payments/components/payments-table";
import { EditPaymentModal } from "@/features/payments/components/edit-payment-modal";
import { DeletePaymentDialog } from "@/features/payments/components/delete-payment-dialog";
import { View } from "react-native";
import { useTheme } from "@/core/theme/useTheme";

// ─── Constants ────────────────────────────────────────────────────

const LIMIT = 20;

// ─── Screen ───────────────────────────────────────────────────────

export default function PaymentsScreen() {
  const { t } = useTranslation();
  const { canWrite } = useSubscriptionAccess();
  const theme = useTheme();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [pendingEdit, setPendingEdit] = useState<Payment | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Payment | null>(null);

  useEffect(() => {
    setPage(1);
  }, [query, status]);

  const { data, isLoading } = useGetPayments({
    search: query || undefined,
    status: status === "all" ? undefined : (status as PaymentStatus),
    limit: LIMIT,
    offset: (page - 1) * LIMIT,
  });

  return (
    <OrgShell
      title={t("org.paymentsPage.title")}
      scrollable={false}
      padded={false}
    >
      <View
        style={{
          flex: 1,
          width: theme.isTablet ? "90%" : "100%",
          alignSelf: "center",
        }}
      >
        {/* ── Filters ─────────────────────────────────────────────── */}
        <PaymentsFilters
          query={query}
          onQueryChange={setQuery}
          status={status}
          onStatusChange={setStatus}
        />

        {/* ── List ────────────────────────────────────────────────── */}
        <PaymentsTable
          data={data}
          isLoading={isLoading}
          page={page}
          onPageChange={setPage}
          onEdit={setPendingEdit}
          canWrite={canWrite}
        />

        {/* ── Edit modal ───────────────────────────────────────────── */}
        <EditPaymentModal
          payment={pendingEdit}
          onClose={() => setPendingEdit(null)}
          onDelete={(payment) => setPendingDelete(payment)}
        />

        {/* ── Delete + reopen dialog ───────────────────────────────── */}
        <DeletePaymentDialog
          payment={pendingDelete}
          onClose={() => setPendingDelete(null)}
        />
      </View>
    </OrgShell>
  );
}
