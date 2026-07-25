// ─── Theme Constants ──────────────────────────────────────────────
// Centralized design tokens used across all StyleSheet definitions.

export const colors = {
  // Pastel lavender/periwinkle — soft y moderno.
  // (para cambiar el "hue" de la marca, solo reemplazá esta escala)
  primary: {
    50: "#f4f3ff",
    100: "#e9e7ff",
    200: "#d6d2ff",
    300: "#bcb4fb",
    400: "#a394f6",
    500: "#8b7cf6",
    600: "#7360e6",
    700: "#5b48c9",
    800: "#48399e",
    900: "#392e7a",
  },
  // Fill sólido de Button variant="primary". Fijo en ambos schemes: dark
  // usa primary[400] para texto/acento (contraste vs fondo), pero como
  // relleno con texto encima eso da 2.59:1 (falla WCAG AA) — primary[600]
  // fijo da 4.63:1 en los dos schemes.
  primaryFill: "#7360e6",
  // Texto/ícono sobre `primaryFill`. Plano porque `primaryFill` también lo es.
  onPrimary: "#ffffff",
  background: {
    light: "#fbfbfd",
    dark: "#0a0a0a", // negro neutro, sin tinte azul
  },
  surface: {
    light: "#f4f4f7",
    dark: "#151515",
  },
  surfaceAlt: {
    light: "#ffffff",
    dark: "#1e1e1e", // fondo de inputs/cards en dark → ya no se ven blancos
  },
  text: {
    light: "#18181b",
    dark: "#fafafa",
  },
  textMuted: {
    light: "#71717a",
    dark: "#a1a1aa", // gris neutro (zinc), sin azul
  },
  border: {
    light: "#e7e7ec",
    dark: "#2a2a2a",
  },
  // Semánticos: 4 estados de pedido (Sent/New/Pending/Reopened) + error/success
  // ajustados a algo más de saturación para que el texto sobre badge pastel
  // siga siendo legible.
  error: "#f0655d",
  success: "#34c98f",
  warning: "#e8a33d",
  info: "#5b9df5",     // badge "New"
  reopened: "#e8734a", // badge "Reopened"
  // Tarjetas de pedido (POS OrdersPanel) — accent propio, más saturado que
  // `primary`, para diferenciar tarjetas seleccionadas del resto de la UI.
  card: {
    light: "#ffffff",
    dark: "#1e1e28",
  },
  cardBorder: {
    light: "rgba(20,20,30,.09)",
    dark: "rgba(255,255,255,.07)",
  },
  selectedBg: {
    light: "#efecfe",
    dark: "#2a2a3f",
  },
  selectedBorder: {
    light: "#6f5be0",
    dark: "#8b7cf6",
  },
  textFaint: {
    light: "rgba(24,24,31,.4)",
    dark: "rgba(242,241,246,.36)",
  },
  accent: {
    light: "#6f5be0",
    dark: "#8b7cf6",
  },
  accentSoft: {
    light: "rgba(111,91,224,.12)",
    dark: "rgba(139,124,246,.16)",
  },
  accentText: {
    light: "#5a45cf",
    dark: "#b6aafb",
  },
  // Badges de estado (bg/fg) — colores por status, no cubiertos por warning/reopened
  // porque esos son planos (no varían por scheme) y este diseño sí lo requiere.
  statusPending: {
    light: { bg: "rgba(175,116,15,.12)", fg: "#af740f" },
    dark: { bg: "rgba(232,163,61,.17)", fg: "#e8a33d" },
  },
  statusReopened: {
    light: { bg: "rgba(200,96,47,.12)", fg: "#c8602f" },
    dark: { bg: "rgba(232,115,74,.17)", fg: "#e8734a" },
  },
  // Separador sutil (OrderDetailPanel) — distinto de `border` (más sólido,
  // usado en inputs/cards). El dark value coincide con `error`/`success`
  // planos de arriba; `divider`/`danger`/`success` por-scheme son la versión
  // corregida de esos mismos tokens para contextos con fondo claro.
  divider: {
    light: "rgba(20,20,30,.09)",
    dark: "rgba(255,255,255,.08)",
  },
  danger: {
    light: "#d9463d",
    dark: "#f0655d", // = colors.error
  },
  dangerSoft: {
    light: "rgba(217,70,61,.10)",
    dark: "rgba(240,101,93,.14)",
  },
  successText: {
    light: "#1f9d6c",
    dark: "#34c98f", // = colors.success
  },
  successSoft: {
    light: "rgba(31,157,108,.10)",
    dark: "rgba(52,201,143,.16)",
  },
  infoText: {
    light: "#2f7fd1",
    dark: "#5b9df5", // = colors.info
  },
  infoSoft: {
    light: "rgba(47,127,209,.12)",
    dark: "rgba(91,157,245,.16)",
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;
// Manrope (Google Fonts) — sans-serif geométrica, pesos 500 a 800.
// Los archivos se cargan vía @expo-google-fonts/manrope (ver app/_layout.tsx);
// fontFamily debe usarse en vez de fontWeight porque son fuentes estáticas.
export const fonts = {
  medium: "Manrope_500Medium",
  semiBold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
  extraBold: "Manrope_800ExtraBold",
} as const;

export const typography = {
  display: { fontSize: 32, lineHeight: 38, fontFamily: fonts.extraBold },
  h1: { fontSize: 26, lineHeight: 32, fontFamily: fonts.bold },
  h2: { fontSize: 20, lineHeight: 26, fontFamily: fonts.bold },
  h3: { fontSize: 17, lineHeight: 22, fontFamily: fonts.semiBold },
  body: { fontSize: 15, lineHeight: 22, fontFamily: fonts.medium },
  bodySm: { fontSize: 13, lineHeight: 18, fontFamily: fonts.medium },
  caption: { fontSize: 12, lineHeight: 16, fontFamily: fonts.medium },
  button: { fontSize: 15, lineHeight: 20, fontFamily: fonts.semiBold },
} as const;

export const layout = {
  tabletBreakpoint: 768,
  contentMaxWidth: 640,
} as const;

export { useTheme } from "./useTheme";
export type { Theme } from "./useTheme";