import React, { ComponentProps } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import {
  ScreenContainer,
  ScreenHeader,
  SettingsGroup,
  SettingsRow,
} from "@/shared/components/ui";
import { radius, spacing, typography, useTheme } from "@/core/theme";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import { setThemeMode } from "@/core/store/slices/themeSlice";
import { storage } from "@/shared/utils/storage";
import { logger } from "@/core/config/logger";

type Mode = "system" | "light" | "dark";

const ICONS: Record<Mode, ComponentProps<typeof Ionicons>["name"]> = {
  system: "phone-portrait-outline",
  light: "sunny-outline",
  dark: "moon-outline",
};

export default function ThemeScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const mode = useAppSelector((s) => s.theme.mode);

  const options: Mode[] = ["system", "light", "dark"];

  function handleSelectMode(opt: Mode) {
    dispatch(setThemeMode(opt));
    storage.setThemeMode(opt).catch((err) => {
      logger.error("THEME", `Failed to persist theme mode "${opt}"`, err);
    });
  }

  return (
    <ScreenContainer scroll>
      <ScreenHeader title={t("account.theme.title")} />

      <Text
        style={[
          typography.body,
          { color: theme.textMuted, marginBottom: spacing.md },
        ]}
      >
        {t("account.theme.description")}
      </Text>

      <SettingsGroup role="radiogroup">
        {options.map((opt) => (
          <SettingsRow
            key={opt}
            icon={ICONS[opt]}
            label={t(`account.theme.options.${opt}`)}
            subtitle={t(`account.theme.subtitles.${opt}`)}
            onPress={() => handleSelectMode(opt)}
            chevron={false}
            checked={mode === opt}
          />
        ))}
      </SettingsGroup>

      <View
        style={[
          styles.preview,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
        ]}
      >
        <Text style={[typography.caption, { color: theme.textMuted, letterSpacing: 0.5 }]}>
          {t("account.theme.preview").toUpperCase()}
        </Text>
        <Text
          style={[typography.body, { color: theme.text, marginTop: spacing.sm }]}
        >
          {t("account.theme.previewSample")}
        </Text>
        <Text
          style={[typography.body, { color: theme.textMuted, marginTop: spacing.xs }]}
        >
          {t("account.theme.previewBody")}
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  preview: {
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
