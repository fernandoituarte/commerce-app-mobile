# CLAUDE.md

React Native + Expo project (Expo Router). This is NOT web: no CSS, CSS
variables, media queries, or Tailwind classes. The project does not use
NativeWind.

## Before touching UI

Read `docs/ui-conventions.md`. It is the source of truth for tokens, i18n,
and shared components.

## Citations and verification

When citing a token, color, or constant value, include file and line. If you
did not read it in this session, do not cite it: say you could not find it.
Never fill in a plausible value.

Calculate contrast ratios with a script, not by hand.

If you create any temporary, scaffolding, or preview file, say so in the same
message in which you create it.

## Current scope: UI/UX in (account), (auth), (organization)

The UI does not all live under `app/`:
- `app/(account)/**` and `app/(organization)/**` — implementation lives in the
  route file itself
- `src/features/auth/screens/**` — the (auth) UI lives here, not in
  `app/(auth)/`
- `src/features/*/components/**` — components used by delegated screens
- `src/shared/components/ui/**` — only with explicit approval

## Styling convention

`StyleSheet.create` with geometry ONLY (padding, gap, radius, flex). Color and
typography go inline via `useTheme()` + `typography.*` at the end of the
`style` array. 1px borders: `StyleSheet.hairlineWidth`.

## Forbidden without explicit approval

- Business logic, hooks, mutations, zod validation, guards, routes
- Loose hex values: every color comes from `useTheme()`
- `fontWeight` (Manrope fonts are static per weight: use `fontFamily`)
- Font sizes outside `typography.*`
- Literal text in JSX: everything goes through i18n, and new keys must be
  added in all 4 languages
- New dependencies
- Renaming i18n keys
- Touching the `BG_COLORS`/`TEXT_COLORS` arrays in categories/extras/tags:
  those are data palettes, not UI chrome

## Verification

Every change is checked in light and dark. Text contrast: 4.5:1 minimum.