import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { AddressAutocompleteInput, FormModal } from "@/shared/components/ui";
import { fonts, spacing, typography, useTheme } from "@/core/theme";
import { useCreatePosOrder, useUpdateOrder } from "@/features/orders/hooks";
import {
  posOrderSchema,
  type PosOrderFormValues,
} from "@/features/orders/validations";
import { OrderType, type Order } from "@/features/orders/types";
import { ORDER_ERROR_CODES } from "@/features/orders/api/order-error-codes";
import type { ApiError } from "@/shared/types";
import { CustomerPickerModal } from "@/features/pos/components/modals/CustomerPickerModal";
import type { Customer } from "@/features/customers/types";
import { ScheduleOrderPicker } from "./ScheduleOrderPicker";

// ─── Props ────────────────────────────────────────────────────────────────────

interface CreateModeProps {
  mode?: "create";
  open: boolean;
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
  /** Defaults to TAKEAWAY server-side when omitted. */
  orderType?: OrderType;
  orderId?: never;
  initialCustomerId?: never;
  initialCustomerName?: never;
  initialCustomerPhone?: never;
  initialCustomerAddress?: never;
  initialCustomerEmail?: never;
  initialScheduledFor?: never;
  onOrderUpdated?: never;
}

interface EditModeProps {
  mode: "edit";
  open: boolean;
  onClose: () => void;
  orderId: string;
  initialCustomerId?: string | null;
  initialCustomerName?: string;
  initialCustomerPhone?: string | null;
  initialCustomerAddress?: string | null;
  initialCustomerEmail?: string | null;
  initialScheduledFor?: string | null;
  onOrderUpdated: () => void;
  onOrderCreated?: never;
  orderType?: never;
}

type NewOrderModalProps = CreateModeProps | EditModeProps;

const DEFAULT_VALUES: PosOrderFormValues = {
  customerId: undefined,
  customerName: "",
  customerPhone: "",
  customerAddress: "",
  customerEmail: "",
};

// ─── NewOrderModal ─────────────────────────────────────────────────────────────

export function NewOrderModal(props: NewOrderModalProps) {
  const { open, onClose } = props;
  const isEdit = props.mode === "edit";

  const { t } = useTranslation();
  const theme = useTheme();
  const [pickerOpen, setPickerOpen] = useState(false);
  // null = ASAP (unscheduled), ISO string = a chosen same-day slot.
  const [scheduledFor, setScheduledFor] = useState<string | null>(null);

  const createMutation = useCreatePosOrder();
  // Hooks must be called unconditionally; orderId is "" in create mode and
  // the mutation is never called on that path.
  const updateMutation = useUpdateOrder(isEdit ? props.orderId : "");

  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
    setValue,
    reset,
  } = useForm<PosOrderFormValues>({
    resolver: zodResolver(posOrderSchema),
    defaultValues: DEFAULT_VALUES,
  });

  // Reset form to correct initial value each time the modal opens, so state
  // never bleeds between create→edit→create transitions.
  useEffect(() => {
    if (open) {
      reset(
        isEdit
          ? {
              customerId: props.initialCustomerId ?? undefined,
              customerName: props.initialCustomerName ?? "",
              customerPhone: props.initialCustomerPhone ?? "",
              customerAddress: props.initialCustomerAddress ?? "",
              customerEmail: props.initialCustomerEmail ?? "",
            }
          : DEFAULT_VALUES,
      );
      setScheduledFor(isEdit ? (props.initialScheduledFor ?? null) : null);
      createMutation.reset();
      updateMutation.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleClose = () => {
    reset();
    setScheduledFor(null);
    createMutation.reset();
    updateMutation.reset();
    onClose();
  };

  const handleSelectCustomer = (customer: Customer) => {
    setValue("customerId", customer.id, { shouldDirty: true });
    setValue("customerName", customer.name, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("customerPhone", customer.phone ?? "", { shouldDirty: true });
    setValue("customerAddress", customer.address ?? "", { shouldDirty: true });
    setValue("customerEmail", customer.email ?? "", { shouldDirty: true });
    setPickerOpen(false);
  };

  const handleOrderError = (err: Error) => {
    const apiErr = err as unknown as ApiError;
    if (apiErr.code === ORDER_ERROR_CODES.SLOT_CAPACITY_EXCEEDED) {
      setError("root", { message: t("pos.orders.new.schedule.slotFull") });
    } else {
      setError("root", { message: err.message });
    }
  };

  const onSubmit = (values: PosOrderFormValues) => {
    const payload = {
      customerId: values.customerId || undefined,
      customerName: values.customerName.trim(),
      customerPhone: values.customerPhone?.trim() || undefined,
      customerAddress: values.customerAddress?.trim() || undefined,
      customerEmail: values.customerEmail?.trim() || undefined,
    };

    if (isEdit) {
      updateMutation.mutate(
        { ...payload, scheduledFor },
        {
          onSuccess: () => {
            props.onOrderUpdated();
            handleClose();
          },
          onError: handleOrderError,
        },
      );
    } else {
      createMutation.mutate(
        {
          ...payload,
          orderType: props.orderType,
          scheduledFor: scheduledFor ?? undefined,
        },
        {
          onSuccess: (order) => {
            reset();
            props.onOrderCreated!(order);
          },
          onError: handleOrderError,
        },
      );
    }
  };

  const isPending = isEdit
    ? updateMutation.isPending
    : createMutation.isPending;

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      title={isEdit ? t("pos.orders.edit.title") : t("pos.orders.new.title")}
      submitLabel={
        isEdit ? t("pos.orders.edit.confirm") : t("pos.orders.new.confirm")
      }
      onSubmit={handleSubmit(onSubmit)}
      submitLoading={isPending}
    >
      <CustomerPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handleSelectCustomer}
      />
      <ScheduleOrderPicker
        scheduledFor={scheduledFor}
        onChange={setScheduledFor}
      />
      <View style={styles.field}>
        <View style={styles.labelRow}>
          <Text style={[typography.caption, { color: theme.textMuted }]}>
            {t("pos.orders.new.customerName").toUpperCase()}
          </Text>
          <Pressable
            onPress={() => setPickerOpen(true)}
            hitSlop={8}
            style={styles.pickerBtn}
          >
            <Ionicons name="people-outline" size={16} color={theme.primary} />
            <Text
              style={[
                typography.caption,
                { color: theme.primary, fontFamily: fonts.semiBold },
              ]}
            >
              {t("pos.orders.new.pickCustomer")}
            </Text>
          </Pressable>
        </View>
        <Controller
          control={control}
          name="customerName"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t("pos.orders.new.customerNamePlaceholder")}
              placeholderTextColor={theme.textMuted}
              autoCapitalize="words"
              returnKeyType="next"
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.surface,
                  borderColor: errors.customerName
                    ? theme.danger
                    : theme.border,
                },
              ]}
            />
          )}
        />
        {errors.customerName && (
          <Text
            style={[typography.caption, { color: theme.danger, marginTop: 4 }]}
          >
            {errors.customerName.message}
          </Text>
        )}
      </View>

      <View style={styles.field}>
        <Text
          style={[
            typography.caption,
            { color: theme.textMuted, marginBottom: spacing.xs },
          ]}
        >
          {t("pos.orders.new.customerPhone").toUpperCase()}
        </Text>
        <Controller
          control={control}
          name="customerPhone"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t("pos.orders.new.customerPhonePlaceholder")}
              placeholderTextColor={theme.textMuted}
              keyboardType="phone-pad"
              returnKeyType="next"
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            />
          )}
        />
      </View>

      <View style={styles.field}>
        <Text
          style={[
            typography.caption,
            { color: theme.textMuted, marginBottom: spacing.xs },
          ]}
        >
          {t("pos.orders.new.customerAddress").toUpperCase()}
        </Text>
        <Controller
          control={control}
          name="customerAddress"
          render={({ field: { value, onChange, onBlur } }) => (
            <AddressAutocompleteInput
              value={value ?? ""}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t("pos.orders.new.customerAddressPlaceholder")}
              returnKeyType="next"
            />
          )}
        />
      </View>

      <View style={styles.field}>
        <Text
          style={[
            typography.caption,
            { color: theme.textMuted, marginBottom: spacing.xs },
          ]}
        >
          {t("pos.orders.new.customerEmail").toUpperCase()}
        </Text>
        <Controller
          control={control}
          name="customerEmail"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t("pos.orders.new.customerEmailPlaceholder")}
              placeholderTextColor={theme.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleSubmit(onSubmit)}
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.surface,
                  borderColor: errors.customerEmail
                    ? theme.danger
                    : theme.border,
                },
              ]}
            />
          )}
        />
        {errors.customerEmail && (
          <Text
            style={[typography.caption, { color: theme.danger, marginTop: 4 }]}
          >
            {t("pos.orders.new.customerEmailInvalid")}
          </Text>
        )}
      </View>

      {errors.root && (
        <Text
          style={[
            typography.caption,
            { color: theme.danger, marginTop: spacing.xs },
          ]}
        >
          {errors.root.message}
        </Text>
      )}
    </FormModal>
  );
}

const styles = StyleSheet.create({
  field: { gap: 0, marginBottom: spacing.md },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xs,
  },
  pickerBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
});
