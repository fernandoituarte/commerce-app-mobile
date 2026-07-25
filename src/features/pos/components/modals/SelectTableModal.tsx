import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { Badge, FormModal } from "@/shared/components/ui";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import { useGetAllTables } from "@/features/tables/hooks";
import { useGetSectors } from "@/features/sectors/hooks";
import { TableStatus, type Table } from "@/features/tables/types";
import { useCreatePosOrder } from "@/features/orders/hooks";
import { OrderType, type Order } from "@/features/orders/types";

interface SelectTableModalProps {
  open: boolean;
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
}

const STATUS_TONE: Record<TableStatus, "success" | "danger" | "warning"> = {
  [TableStatus.FREE]: "success",
  [TableStatus.OCCUPIED]: "danger",
  [TableStatus.RESERVED]: "warning",
};

export function SelectTableModal({
  open,
  onClose,
  onOrderCreated,
}: SelectTableModalProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  const {
    data: tables,
    isLoading: tablesLoading,
    isError: tablesError,
    refetch: refetchTables,
  } = useGetAllTables();
  const { data: sectorsData } = useGetSectors({ limit: 100 });
  const {
    mutate: createPosOrder,
    isPending,
    error: createError,
    reset: resetCreate,
  } = useCreatePosOrder();

  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [partySize, setPartySize] = useState("");

  useEffect(() => {
    if (open) {
      setSelectedTableId(null);
      setPartySize("");
      resetCreate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleClose = () => {
    resetCreate();
    onClose();
  };

  const handleSelectTable = (table: Table) => {
    if (table.status !== TableStatus.FREE) return;
    setSelectedTableId(table.id);
    resetCreate();
  };

  const handleSubmit = () => {
    if (!selectedTableId) return;
    const size = Number(partySize);
    createPosOrder(
      {
        orderType: OrderType.DINE_IN,
        tableId: selectedTableId,
        partySize: partySize && size > 0 ? size : undefined,
      },
      {
        onSuccess: (order) => {
          onOrderCreated(order);
        },
        onError: () => {
          // Table was likely taken by someone else between load and submit —
          // refresh the list so its status/color updates immediately.
          refetchTables();
          setSelectedTableId(null);
        },
      },
    );
  };

  const sectorsById = new Map(
    (sectorsData?.items ?? []).map((s) => [s.id, s.name]),
  );
  const tablesBySector = new Map<string, Table[]>();
  for (const table of tables ?? []) {
    const key = table.sectorId ?? "";
    if (!tablesBySector.has(key)) tablesBySector.set(key, []);
    tablesBySector.get(key)!.push(table);
  }

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      title={t("pos.orders.dineIn.title")}
      submitLabel={t("pos.orders.dineIn.confirm")}
      onSubmit={handleSubmit}
      submitLoading={isPending}
    >
      <View style={styles.field}>
        <Text
          style={[
            typography.caption,
            { color: theme.textMuted, marginBottom: spacing.xs },
          ]}
        >
          {t("pos.orders.dineIn.partySize").toUpperCase()}
        </Text>
        <TextInput
          value={partySize}
          onChangeText={setPartySize}
          placeholder={t("pos.orders.dineIn.partySizePlaceholder")}
          placeholderTextColor={theme.textMuted}
          keyboardType="number-pad"
          style={[
            styles.input,
            {
              color: theme.text,
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        />
      </View>

      <Text
        style={[
          typography.caption,
          { color: theme.textMuted, marginBottom: spacing.xs },
        ]}
      >
        {t("pos.orders.dineIn.selectTable").toUpperCase()}
      </Text>
      {tablesLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.primary} />
        </View>
      ) : tablesError ? (
        <View style={styles.center}>
          <Text style={[typography.bodySm, { color: theme.textMuted }]}>
            {t("pos.orders.dineIn.loadError")}
          </Text>
          <Pressable onPress={() => refetchTables()} hitSlop={8}>
            <Text style={[typography.bodySm, { color: theme.primary }]}>
              {t("pos.orders.dineIn.retry")}
            </Text>
          </Pressable>
        </View>
      ) : (tables ?? []).length === 0 ? (
        <View style={styles.center}>
          <Text style={[typography.bodySm, { color: theme.textMuted }]}>
            {t("pos.orders.dineIn.noTables")}
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.tableList} nestedScrollEnabled>
          {Array.from(tablesBySector.entries()).map(
            ([sectorId, sectorTables]) => (
              <View key={sectorId || "unassigned"} style={styles.sectorGroup}>
                <Text
                  style={[
                    typography.caption,
                    { color: theme.textMuted, fontFamily: fonts.semiBold },
                  ]}
                >
                  {sectorsById.get(sectorId) ?? ""}
                </Text>
                <View style={styles.tableColumn}>
                  {sectorTables.map((table) => {
                    const selected = selectedTableId === table.id;
                    const disabled = table.status !== TableStatus.FREE;
                    return (
                      <Pressable
                        key={table.id}
                        onPress={() => handleSelectTable(table)}
                        disabled={disabled}
                        style={({ pressed }) => [
                          styles.tableRow,
                          {
                            backgroundColor: selected
                              ? theme.primarySoft
                              : theme.surface,
                            borderColor: selected
                              ? theme.primary
                              : theme.border,
                            opacity: disabled ? 0.5 : 1,
                          },
                          pressed && !disabled && { opacity: 0.8 },
                        ]}
                      >
                        <View style={styles.tableRowInfo}>
                          <Text
                            style={[
                              typography.bodySm,
                              { color: theme.text, fontFamily: fonts.bold },
                            ]}
                            numberOfLines={1}
                          >
                            {table.name}
                          </Text>
                          {!!table.capacity && (
                            <Text
                              style={[
                                typography.caption,
                                { color: theme.textMuted },
                              ]}
                            >
                              {t("pos.orders.dineIn.capacity", {
                                count: table.capacity,
                              })}
                            </Text>
                          )}
                        </View>
                        <Badge
                          label={table.status}
                          tone={STATUS_TONE[table.status]}
                        />
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ),
          )}
        </ScrollView>
      )}

      {createError && (
        <Text
          style={[
            typography.caption,
            { color: theme.danger, marginTop: spacing.xs },
          ]}
        >
          {(createError as unknown as { statusCode?: number }).statusCode ===
          409
            ? t("pos.orders.dineIn.tableTaken")
            : createError.message}
        </Text>
      )}
    </FormModal>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: spacing.sm, },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  center: {
    paddingVertical: spacing.lg,
    alignItems: "center",
    gap: spacing.xs,
  },
  tableList: { maxHeight: 260, marginBottom: spacing.md },
  sectorGroup: { marginBottom: spacing.sm, gap: spacing.xs },
  tableColumn: { gap: spacing.sm },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  tableRowInfo: { flex: 1, gap: 2 },
});
