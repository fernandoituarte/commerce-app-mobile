import React, { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { OrgShell } from "@/shared/components/OrgShell";
import { FloatingAction } from "@/shared/components/ui";
import { spacing, typography, useTheme } from "@/core/theme";
import { useGetSectors, useCreateSector } from "@/features/sectors/hooks";
import { SectorsList } from "@/features/sectors/components/sectors-list";
import { CreateSectorModal } from "@/features/sectors/components/create-sector-modal";
import { useSubscriptionAccess } from "@/features/subscription/hooks/useSubscriptionAccess";

// ─── Screen ───────────────────────────────────────────────────────

export default function SectorsScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { canWrite } = useSubscriptionAccess();
  const [createOpen, setCreateOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useGetSectors({ limit: 100 });
  const { mutate: createSector, isPending: isCreating } = useCreateSector();

  return (
    <OrgShell title={t("org.sectors.title")} scrollable={false} padded={false}>
      <View
        style={{
          flex: 1,
          width: theme.isTablet ? "90%" : "100%",
          alignSelf: "center",
        }}
      >
        {isError ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.sm }}>
            <Ionicons name="cloud-offline-outline" size={32} color={theme.textMuted} />
            <Text style={[typography.bodySm, { color: theme.textMuted, textAlign: "center" }]}>
              {t("org.sectors.loadError")}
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
                {t("org.sectors.retry")}
              </Text>
            </Pressable>
          </View>
        ) : isLoading && !data ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator color={theme.primary} />
          </View>
        ) : (
          <SectorsList sectors={data?.items ?? []} isLoading={isLoading} />
        )}

        <FloatingAction onPress={() => setCreateOpen(true)} disabled={!canWrite} />

        <CreateSectorModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          submitLoading={isCreating}
          onSubmit={(dto) =>
            createSector(dto, { onSuccess: () => setCreateOpen(false) })
          }
        />
      </View>
    </OrgShell>
  );
}
