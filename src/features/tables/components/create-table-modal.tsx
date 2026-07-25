import React, { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { FormModal, FilterChips, Input } from "@/shared/components/ui";
import { fonts, spacing, typography, useTheme } from "@/core/theme";
import { TableShape, type CreateTableDto } from "../types";

const SHAPES = [TableShape.SQUARE, TableShape.RECTANGLE, TableShape.CIRCLE];

const DEFAULT_FORM = { name: "", capacity: "", shape: TableShape.SQUARE as TableShape };

interface CreateTableModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<CreateTableDto, "sectorId">) => void;
  submitLoading?: boolean;
}

export function CreateTableModal({
  open,
  onClose,
  onSubmit,
  submitLoading,
}: CreateTableModalProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [form, setForm] = useState(DEFAULT_FORM);

  const handleClose = () => {
    setForm(DEFAULT_FORM);
    onClose();
  };

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    const capacity = Number(form.capacity);
    onSubmit({
      name: form.name.trim(),
      capacity: form.capacity && capacity > 0 ? capacity : undefined,
      shape: form.shape,
    });
    setForm(DEFAULT_FORM);
  };

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      title={t("org.tables.create")}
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
    </FormModal>
  );
}
