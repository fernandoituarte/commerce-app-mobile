import React, { useState } from "react";
import { ActivityIndicator, FlatList, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { SearchBar } from "@/shared/components/ui";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";
import { useCustomers } from "@/features/customers/hooks";
import type { Customer } from "@/features/customers/types";

interface CustomerPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (customer: Customer) => void;
}

export function CustomerPickerModal({ open, onClose, onSelect }: CustomerPickerModalProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [search, setSearch] = useState("");

  const { data, isLoading, isError, refetch } = useCustomers({ search, limit: 30 });

  return (
    <Modal transparent visible={open} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: theme.surfaceAlt }]} onPress={() => {}}>
          <View style={styles.header}>
            <Text style={[typography.h3, { color: theme.text, flex: 1 }]}>
              {t("pos.orders.customerPicker.title")}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={theme.textMuted} />
            </Pressable>
          </View>

          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder={t("pos.orders.customerPicker.searchPlaceholder")}
          />

          <View style={styles.listWrap}>
            {isLoading ? (
              <View style={styles.center}>
                <ActivityIndicator color={theme.primary} />
              </View>
            ) : isError ? (
              <View style={styles.center}>
                <Text style={[typography.bodySm, { color: theme.textMuted }]}>
                  {t("pos.orders.customerPicker.loadError")}
                </Text>
                <Pressable onPress={() => refetch()} hitSlop={8}>
                  <Text style={[typography.bodySm, { color: theme.primary }]}>
                    {t("pos.orders.customerPicker.retry")}
                  </Text>
                </Pressable>
              </View>
            ) : (data?.customers ?? []).length === 0 ? (
              <View style={styles.center}>
                <Text style={[typography.bodySm, { color: theme.textMuted }]}>
                  {t("pos.orders.customerPicker.empty")}
                </Text>
              </View>
            ) : (
              <FlatList
                data={data?.customers}
                keyExtractor={(c) => c.id}
                style={styles.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => onSelect(item)}
                    style={({ pressed }) => [
                      styles.row,
                      { borderColor: theme.border },
                      pressed && { opacity: 0.7 },
                    ]}
                  >
                    <Text style={[typography.bodySm, { color: theme.text, fontFamily: fonts.bold }]} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={[typography.caption, { color: theme.textMuted }]} numberOfLines={1}>
                      {[item.email, item.phone].filter(Boolean).join(" · ")}
                    </Text>
                  </Pressable>
                )}
              />
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  sheet: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "80%",
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: { flexDirection: "row", alignItems: "center" },
  listWrap: { flexShrink: 1 },
  list: { flexGrow: 0 },
  center: { paddingVertical: spacing.lg, alignItems: "center", gap: spacing.xs },
  row: {
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },
});
