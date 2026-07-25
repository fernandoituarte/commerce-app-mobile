import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import {
  ScreenContainer,
  ScreenHeader,
  SettingsGroup,
  SettingsRow,
} from "@/shared/components/ui";
import { radius, spacing, typography, useTheme } from "@/core/theme";
import { SUPPORTED_LANGUAGES, LanguageCode, setLanguage } from "@/i18n/config";

export default function LanguageScreen() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const currentLanguage = (i18n.language?.split("-")[0] ?? "en") as LanguageCode;

  const options = Object.keys(SUPPORTED_LANGUAGES) as LanguageCode[];

  function handleSelectLanguage(code: LanguageCode) {
    setLanguage(code);
  }

  return (
    <ScreenContainer scroll>
      <ScreenHeader title={t("account.language.title")} />

      <Text
        style={[
          typography.body,
          { color: theme.textMuted, marginBottom: spacing.md },
        ]}
      >
        {t("account.language.description")}
      </Text>

      <SettingsGroup role="radiogroup">
        {options.map((code) => (
          <SettingsRow
            key={code}
            badgeText={code.toUpperCase()}
            label={SUPPORTED_LANGUAGES[code]}
            subtitle={t(`account.language.subtitles.${code}`)}
            onPress={() => handleSelectLanguage(code)}
            chevron={false}
            checked={currentLanguage === code}
          />
        ))}
      </SettingsGroup>

      <View
        style={[
          styles.preview,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
        ]}
      >
        <Text
          style={[
            typography.caption,
            { color: theme.textMuted, letterSpacing: 0.5 },
          ]}
        >
          {t("account.language.preview").toUpperCase()}
        </Text>
        <Text
          style={[typography.body, { color: theme.text, marginTop: spacing.sm }]}
        >
          {t("account.language.previewSample")}
        </Text>
        <Text
          style={[
            typography.body,
            { color: theme.textMuted, marginTop: spacing.xs },
          ]}
        >
          {t("account.language.previewBody")}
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
