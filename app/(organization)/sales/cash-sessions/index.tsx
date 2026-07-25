import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { OrgShell } from "@/shared/components/OrgShell";
import { useTheme } from "@/core/theme";
import { useCashSessions } from "@/features/cash-sessions/hooks";
import { CashSessionsTable } from "@/features/cash-sessions/components/cash-sessions-table";

const LIMIT = 20;

export default function CashSessionsScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, []);

  const { data, isLoading } = useCashSessions({
    limit: LIMIT,
    offset: (page - 1) * LIMIT,
  });

  return (
    <OrgShell title={t("cashSession.list.title")} scrollable={false} padded={false}>
      <View
        style={{
          flex: 1,
          width: theme.isTablet ? "90%" : "100%",
          alignSelf: "center",
        }}
      >
        <CashSessionsTable data={data} isLoading={isLoading} page={page} onPageChange={setPage} />
      </View>
    </OrgShell>
  );
}
