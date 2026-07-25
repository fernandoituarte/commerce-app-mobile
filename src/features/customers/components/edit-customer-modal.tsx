import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AddressAutocompleteInput, FormModal, Input } from "@/shared/components/ui";
import { useUpdateCustomer } from "@/features/customers/hooks";
import type { Customer } from "@/features/customers/types";

interface EditCustomerModalProps {
  customer: Customer | null;
  onClose: () => void;
}

export function EditCustomerModal({ customer, onClose }: EditCustomerModalProps) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const updateMutation = useUpdateCustomer();

  useEffect(() => {
    if (customer) {
      setName(customer.name ?? "");
      setPhone(customer.phone ?? "");
      setAddress(customer.address ?? "");
    }
  }, [customer]);

  const handleSubmit = () => {
    if (!customer) return;
    updateMutation.mutate(
      {
        id: customer.id,
        data: {
          name,
          phone: phone.trim() || undefined,
          address: address.trim() || undefined,
        },
      },
      { onSuccess: onClose },
    );
  };

  return (
    <FormModal
      open={customer !== null}
      onClose={onClose}
      title={t("org.clients.edit")}
      submitLabel={t("org.actions.save")}
      onSubmit={handleSubmit}
    >
      <Input
        label={t("org.clients.name")}
        value={name}
        onChangeText={setName}
        placeholder={t("org.clients.namePlaceholder")}
      />
      <Input
        label={t("org.clients.phone")}
        value={phone}
        onChangeText={setPhone}
        placeholder={t("org.clients.phonePlaceholder")}
        keyboardType="phone-pad"
      />
      <AddressAutocompleteInput
        label={t("org.clients.address")}
        value={address}
        onChangeText={setAddress}
        placeholder={t("org.clients.addressPlaceholder")}
      />
    </FormModal>
  );
}
