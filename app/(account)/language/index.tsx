import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import {
  ScreenContainer,
  ScreenHeader,
  SettingsGroup,
  SettingsRow,
} from "@/shared/components/ui";
import { spacing, typography, useTheme } from "@/core/theme";
import { SUPPORTED_LANGUAGES, LanguageCode, setLanguage } from "@/i18n/config";

const ICON: React.ComponentProps<typeof Ionicons>["name"] = "globe-outline";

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

      <SettingsGroup>
        {options.map((code) => (
          <SettingsRow
            key={code}
            icon={ICON}
            label={SUPPORTED_LANGUAGES[code]}
            subtitle={t(`account.language.subtitles.${code}`)}
            onPress={() => handleSelectLanguage(code)}
            chevron={false}
            right={
              <View
                style={[
                  styles.radio,
                  {
                    borderColor:
                      currentLanguage === code ? theme.primary : theme.border,
                  },
                ]}
              >
                {currentLanguage === code ? (
                  <View
                    style={[
                      styles.radioDot,
                      { backgroundColor: theme.primary },
                    ]}
                  />
                ) : null}
              </View>
            }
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
          style={[typography.h2, { color: theme.text, marginTop: spacing.sm }]}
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
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  preview: {
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
