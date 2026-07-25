import React, { useState } from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { spacing, typography, useTheme } from "@/core/theme";
import { useCurrentCashSession } from "../hooks";
import { OpenCashSessionModal } from "./open-cash-session-modal";
import { CloseCashSessionModal } from "./close-cash-session-modal";

interface CashSessionTopBarButtonProps {
  compact?: boolean;
}

export function CashSessionTopBarButton({ compact }: CashSessionTopBarButtonProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { data: currentSession } = useCurrentCashSession();
  const [openModalVisible, setOpenModalVisible] = useState(false);
  const [closingSessionId, setClosingSessionId] = useState<string | null>(null);

  const isOpen = Boolean(currentSession);

  function handlePress() {
    if (isOpen && currentSession) setClosingSessionId(currentSession.id);
    else setOpenModalVisible(true);
  }

  return (
    <>
      {compact ? (
        <Pressable onPress={handlePress} hitSlop={8} style={({ pressed }) => [pressed && { opacity: 0.5 }]}>
          <Ionicons
            name={isOpen ? "lock-open-outline" : "lock-closed-outline"}
            size={22}
            color={isOpen ? theme.success : theme.textMuted}
          />
        </Pressable>
      ) : (
        <Pressable
          onPress={handlePress}
          style={({ pressed }) => [styles.navBtn, { borderColor: theme.border }, pressed && { opacity: 0.7 }]}
        >
          <Ionicons
            name={isOpen ? "lock-open-outline" : "lock-closed-outline"}
            size={16}
            color={isOpen ? theme.success : theme.textMuted}
          />
          <Text style={[typography.caption, { color: isOpen ? theme.success : theme.textMuted }]}>
            {isOpen ? t("cashSession.topBar.close") : t("cashSession.topBar.open")}
          </Text>
        </Pressable>
      )}

      <OpenCashSessionModal open={openModalVisible} onClose={() => setOpenModalVisible(false)} />
      <CloseCashSessionModal sessionId={closingSessionId} onClose={() => setClosingSessionId(null)} />
    </>
  );
}

const styles = StyleSheet.create({
  navBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
