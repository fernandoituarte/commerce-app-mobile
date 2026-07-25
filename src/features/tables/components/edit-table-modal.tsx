import React, { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { FormModal, FilterChips, Input } from "@/shared/components/ui";
import { fonts, spacing, typography, useTheme } from "@/core/theme";
import { TableShape, TableStatus, type Table, type UpdateTableDto } from "../types";

const SHAPES = [TableShape.SQUARE, TableShape.RECTANGLE, TableShape.CIRCLE];
const EDITABLE_STATUSES = [TableStatus.FREE, TableStatus.RESERVED];

interface EditTableModalProps {
  table: Table | null;
  onClose: () => void;
  onSubmit: (id: string, data: UpdateTableDto) => void;
  submitLoading?: boolean;
}

export function EditTableModal({
  table,
  onClose,
  onSubmit,
  submitLoading,
}: EditTableModalProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [form, setForm] = useState(() => ({
    name: table?.name ?? "",
    capacity: table?.capacity ? String(table.capacity) : "",
    shape: table?.shape ?? TableShape.SQUARE,
    status: table?.status ?? TableStatus.FREE,
  }));

  if (!table) return null;

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    const capacity = Number(form.capacity);
    onSubmit(table.id, {
      name: form.name.trim(),
      capacity: form.capacity && capacity > 0 ? capacity : undefined,
      shape: form.shape,
      status: form.status,
    });
  };

  return (
    <FormModal
      open={table !== null}
      onClose={onClose}
      title={t("org.tables.edit")}
      submitLabel={t("org.actions.save")}
      onSubmit={handleSubmit}
      submitLoading={submitLoading}
    >
      <Input
        label={t("org.tables.name")}
        value={form.name}
        onChangeText={(name) => setForm((f) => ({ ...f, name }))}
        placeholder={t("org.tables.namePlaceholder")}
      />
      <Input
        label={t("org.tables.capacity")}
        value={form.capacity}
        onChangeText={(capacity) => setForm((f) => ({ ...f, capacity }))}
        placeholder={t("org.tables.capacityPlaceholder")}
        keyboardType="number-pad"
      />
      <View style={{ marginBottom: spacing.md }}>
        <Text style={[typography.bodySm, { color: theme.text, marginBottom: spacing.xs, fontFamily: fonts.medium }]}>
          {t("org.tables.shapeLabel")}
        </Text>
        <FilterChips
          chips={SHAPES.map((shape) => ({ key: shape, label: t(`org.tables.shape.${shape}`) }))}
          selected={form.shape}
          onSelect={(shape) => setForm((f) => ({ ...f, shape: shape as TableShape }))}
        />
      </View>
      <View style={{ marginBottom: spacing.md }}>
        <Text style={[typography.bodySm, { color: theme.text, marginBottom: spacing.xs, fontFamily: fonts.medium }]}>
          {t("org.tables.statusLabel")}
        </Text>
        <FilterChips
          chips={EDITABLE_STATUSES.map((status) => ({ key: status, label: t(`org.tables.status.${status}`) }))}
          selected={form.status === TableStatus.OCCUPIED ? "" : form.status}
          onSelect={(status) => setForm((f) => ({ ...f, status: status as TableStatus }))}
        />
      </View>
    </FormModal>
  );
}
