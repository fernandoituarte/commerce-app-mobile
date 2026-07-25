import { useColorScheme, useWindowDimensions } from "react-native";
import { colors, layout } from "./index";
import { useAppSelector } from "../store/hooks";

export interface Theme {
  scheme: "light" | "dark";
  isTablet: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primarySoft: string;
  primaryFill: string;
  onPrimary: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  info: string;
  infoSoft: string;
  divider: string;
  card: string;
  cardBorder: string;
  selectedBg: string;
  selectedBorder: string;
  textFaint: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  statusPending: { bg: string; fg: string };
  statusReopened: { bg: string; fg: string };
}

export function useTheme(): Theme {
  const mode = useAppSelector((s) => s.theme.mode);
  const systemScheme = useColorScheme();
  const scheme = mode === "system" ? (systemScheme === "dark" ? "dark" : "light") : mode;
  const { width } = useWindowDimensions();
  const isDark = scheme === "dark";

  return {
    scheme,
    isTablet: width >= layout.tabletBreakpoint,
    bg: colors.background[scheme],
    surface: colors.surface[scheme],
    surfaceAlt: colors.surfaceAlt[scheme],
    text: colors.text[scheme],
    textMuted: colors.textMuted[scheme],
    border: colors.border[scheme],
    primary: colors.primary[isDark ? 400 : 600],
    primarySoft: isDark ? "rgba(96,165,250,0.16)" : colors.primary[50],
    primaryFill: colors.primaryFill,
    onPrimary: colors.onPrimary,
    danger: colors.danger[scheme],
    dangerSoft: colors.dangerSoft[scheme],
    success: colors.successText[scheme],
    successSoft: colors.successSoft[scheme],
    warning: colors.warning,
    info: colors.infoText[scheme],
    infoSoft: colors.infoSoft[scheme],
    divider: colors.divider[scheme],
    card: colors.card[scheme],
    cardBorder: colors.cardBorder[scheme],
    selectedBg: colors.selectedBg[scheme],
    selectedBorder: colors.selectedBorder[scheme],
    textFaint: colors.textFaint[scheme],
    accent: colors.accent[scheme],
    accentSoft: colors.accentSoft[scheme],
    accentText: colors.accentText[scheme],
    statusPending: colors.statusPending[scheme],
    statusReopened: colors.statusReopened[scheme],
  };
}
