import React, { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { OrgShell } from "@/shared/components/OrgShell";
import { Button, EmptyState, FloatingAction } from "@/shared/components/ui";
import { spacing, typography, useTheme } from "@/core/theme";
import { useGetTables, useCreateTable, useUpdateTable, useUpdateTablePositions } from "@/features/tables/hooks";
import { FloorPlanCanvas } from "@/features/tables/components/floor-plan-canvas";
import { CreateTableModal } from "@/features/tables/components/create-table-modal";
import { EditTableModal } from "@/features/tables/components/edit-table-modal";
import type { Table, TablePositionUpdate } from "@/features/tables/types";
import { useSubscriptionAccess } from "@/features/subscription/hooks/useSubscriptionAccess";

// ─── Screen ───────────────────────────────────────────────────────

export default function SectorFloorPlanScreen() {
  const { id: sectorId } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const theme = useTheme();
  const { canWrite } = useSubscriptionAccess();

  const [editMode, setEditMode] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [dirtyPositions, setDirtyPositions] = useState<
    Record<string, { posX: number; posY: number }>
  >({});

  const { data, isLoading, isError, refetch } = useGetTables(sectorId ?? "");
  const { mutate: savePositions, isPending: isSaving } =
    useUpdateTablePositions(sectorId ?? "");
  const { mutate: createTable, isPending: isCreating } =
    useCreateTable(sectorId ?? "");
  const { mutate: updateTable, isPending: isUpdating } =
    useUpdateTable(sectorId ?? "");

  const tables = useMemo<Table[]>(() => {
    if (!data) return [];
    return data.map((table) =>
      dirtyPositions[table.id]
        ? { ...table, ...dirtyPositions[table.id] }
        : table,
    );
  }, [data, dirtyPositions]);

  const hasChanges = Object.keys(dirtyPositions).length > 0;

  const handlePositionChange = (id: string, posX: number, posY: number) => {
    setDirtyPositions((prev) => ({ ...prev, [id]: { posX, posY } }));
  };

  const handleTablePress = (table: Table) => {
    if (!canWrite) return;
    setEditingTable(table);
  };

  const handleSave = () => {
    const updates: TablePositionUpdate[] = Object.entries(dirtyPositions).map(
      ([id, pos]) => ({ id, ...pos }),
    );
    if (updates.length === 0) {
      setEditMode(false);
      return;
    }
    savePositions(updates, {
      onSuccess: () => {
        setDirtyPositions({});
        setEditMode(false);
      },
    });
  };

  const handleToggleEditMode = () => {
    setEditMode((prev) => !prev);
  };

  return (
    <OrgShell
      title={t("org.tables.title")}
      scrollable={false}
      padded={false}
      headerRight={
        <Pressable
          onPress={handleToggleEditMode}
          disabled={isSaving}
          hitSlop={8}
          style={({ pressed }) => [pressed && { opacity: 0.6 }]}
        >
          <Ionicons
            name={editMode ? "checkmark-outline" : "create-outline"}
            size={22}
            color={theme.primary}
          />
        </Pressable>
      }
    >
      <View
        style={{
          flex: 1,
          width: theme.isTablet ? "90%" : "100%",
          alignSelf: "center",
          padding: spacing.lg,
          gap: spacing.md,
        }}
      >
        {isLoading ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator color={theme.primary} />
          </View>
        ) : isError ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.sm }}>
            <Ionicons name="cloud-offline-outline" size={32} color={theme.textMuted} />
            <Text style={[typography.bodySm, { color: theme.textMuted, textAlign: "center" }]}>
              {t("org.tables.loadError")}
            </Text>
            <Pressable
              onPress={() => refetch()}
              style={({ pressed }) => [
                {
                  borderWidth: 1,
                  borderColor: theme.primary,
                  borderRadius: 8,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.xs,
                },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={[typography.bodySm, { color: theme.primary }]}>
                {t("org.tables.retry")}
              </Text>
            </Pressable>
          </View>
        ) : tables.length === 0 ? (
          <EmptyState
            icon="grid-outline"
            title={t("org.tables.empty.title")}
            description={t("org.tables.empty.description")}
            actionLabel={canWrite ? t("org.tables.create") : undefined}
            onAction={canWrite ? () => setCreateOpen(true) : undefined}
          />
        ) : (
          <>
            {/* Always mounted (visibility toggled) so the canvas below never
                resizes when entering/leaving edit mode — a size change here
                landing mid-drag was causing dragged tables to jump. */}
            <Text
              style={[
                typography.bodySm,
                { color: theme.textMuted },
                !editMode && { opacity: 0 },
              ]}
            >
              {t("org.tables.editMode")}
            </Text>
            <FloorPlanCanvas
              tables={tables}
              editable={editMode}
              onPositionChange={handlePositionChange}
              onTablePress={handleTablePress}
            />
            <View
              style={!editMode && { opacity: 0 }}
              pointerEvents={editMode ? "auto" : "none"}
            >
              <Button
                title={t("org.tables.saveLayout")}
                onPress={handleSave}
                loading={isSaving}
                disabled={!hasChanges}
              />
            </View>
          </>
        )}

        {!editMode && (
          <FloatingAction onPress={() => setCreateOpen(true)} disabled={!canWrite} />
        )}

        <CreateTableModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          submitLoading={isCreating}
          onSubmit={(dto) =>
            createTable(
              { ...dto, sectorId: sectorId ?? "" },
              { onSuccess: () => setCreateOpen(false) },
            )
          }
        />

        <EditTableModal
          key={editingTable?.id}
          table={editingTable}
          onClose={() => setEditingTable(null)}
          submitLoading={isUpdating}
          onSubmit={(id, dto) =>
            updateTable(
              { id, data: dto },
              { onSuccess: () => setEditingTable(null) },
            )
          }
        />
      </View>
    </OrgShell>
  );
}
