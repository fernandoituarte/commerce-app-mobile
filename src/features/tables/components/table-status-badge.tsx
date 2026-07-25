import React from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/shared/components/ui";
import { TableStatus } from "../types";

type Tone = "success" | "danger" | "warning";

const STATUS_TONES: Record<TableStatus, Tone> = {
  [TableStatus.FREE]:     "success",
  [TableStatus.OCCUPIED]: "danger",
  [TableStatus.RESERVED]: "warning",
};

interface TableStatusBadgeProps {
  status: TableStatus;
}

export function TableStatusBadge({ status }: TableStatusBadgeProps) {
  const { t } = useTranslation();
  const tone = STATUS_TONES[status] ?? "neutral";
  return (
    <Badge
      label={t(`org.tables.status.${status}`, { defaultValue: status })}
      tone={tone}
    />
  );
}
