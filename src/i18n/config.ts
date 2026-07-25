import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "./index";
import { logger } from "../core/config/logger";

const LANGUAGE_KEY = "app_language";

export const SUPPORTED_LANGUAGES = {
  en: "English",
  es: "Español",
  pt: "Português",
  fr: "Français",
} as const;

export type LanguageCode = keyof typeof SUPPORTED_LANGUAGES;

export const DEFAULT_LANGUAGE: LanguageCode = "en";

/**
 * Apply a new language immediately; persist it in the background.
 * Storage failures are logged, not surfaced — this is a preference toggle.
 */
export function setLanguage(code: LanguageCode): void {
  i18n.changeLanguage(code);
  AsyncStorage.setItem(LANGUAGE_KEY, code).catch((err) => {
    logger.error("I18N", `Failed to persist language "${code}"`, err);
  });
}

/**
 * Read the persisted language (or return the default).
 */
export async function getStoredLanguage(): Promise<LanguageCode> {
  const stored = await AsyncStorage.getItem(LANGUAGE_KEY);
  if (stored && stored in SUPPORTED_LANGUAGES) {
    return stored as LanguageCode;
  }
  return DEFAULT_LANGUAGE;
}
