import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { FormModal, Input } from "@/shared/components/ui";
import type { CreateSectorDto } from "../types";

const DEFAULT_FORM = { name: "" };

interface CreateSectorModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateSectorDto) => void;
  submitLoading?: boolean;
}

export function CreateSectorModal({
  open,
  onClose,
  onSubmit,
  submitLoading,
}: CreateSectorModalProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState(DEFAULT_FORM);

  const handleClose = () => {
    setForm(DEFAULT_FORM);
    onClose();
  };

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    onSubmit({ name: form.name.trim() });
    setForm(DEFAULT_FORM);
  };

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      title={t("org.sectors.create")}
      submitLabel={t("org.actions.save")}
      onSubmit={handleSubmit}
      submitLoading={submitLoading}
    >
      <Input
        label={t("org.sectors.name")}
        value={form.name}
        onChangeText={(name) => setForm({ name })}
        placeholder={t("org.sectors.namePlaceholder")}
      />
    </FormModal>
  );
}
