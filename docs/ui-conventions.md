# UI Conventions — `(account)`, `(auth)`, `(organization)`

Read-only audit of the current state of these three route groups, for use as a reference
before making UI/UX changes. Written from what the code actually does — anything that
looked inconsistent is marked **"inconsistente"** instead of being normalized to a single
"correct" convention.

Scope: `app/(account)/**`, `app/(auth)/**`, `app/(organization)/**`.

---

## 1. Sistema de temas

### Dónde viven los tokens

- **`src/core/theme/index.ts`** — fuente de verdad de todos los design tokens:
  - `colors` — paleta completa, con muchas entradas `{ light, dark }` y algunas planas
    (`error`, `success`, `warning`, `info`, `reopened`). Incluye una escala `primary`
    (50–900, lavanda/periwinkle) y dos tokens planos derivados de esa escala —
    `primaryFill` (`#7360e6`, fijo en los dos schemes: es el fill sólido de `Button`
    variant="primary"; `primary[400]` como texto-sobre-fondo da 2.59:1 con blanco, falla
    WCAG AA, así que el fill usa `primary[600]` fijo → 4.63:1 en los dos schemes) y
    `onPrimary` (`#ffffff`, texto/ícono sobre `primaryFill`) —, tokens semánticos
    (`danger`, `success`, `warning`, `info`),
    tokens de superficie (`background`, `surface`, `surfaceAlt`, `card`, `border`,
    `cardBorder`, `divider`), tokens de acento (`accent`, `accentSoft`, `accentText`) y
    tokens de estado de pedido (`statusPending`, `statusReopened`, cada uno con `{ bg, fg }`
    por scheme).
  - `spacing` — escala `xs(4) sm(8) md(16) lg(24) xl(32) 2xl(48)`.
  - `radius` — `sm(8) md(12) lg(16) xl(20) pill(999)`.
  - `fonts` — familias Manrope: `medium/semiBold/bold/extraBold` (cargadas vía
    `@expo-google-fonts/manrope` en `app/_layout.tsx`; se usa `fontFamily`, nunca
    `fontWeight`, porque son fuentes estáticas por peso).
  - `typography` — escala de texto completa (`display h1 h2 h3 body bodySm caption button`),
    cada entrada con `fontSize`, `lineHeight` y `fontFamily` ya resuelto.
  - `layout` — `tabletBreakpoint: 768`, `contentMaxWidth: 640`.
- **`src/core/theme/useTheme.ts`** — hook que resuelve los tokens `{ light, dark }` de
  `colors` al scheme activo y devuelve un objeto `Theme` plano (`bg`, `surface`, `text`,
  `textMuted`, `border`, `primary`, `primaryFill`, `onPrimary`, `danger`, `success`, `card`,
  `divider`, `accent`, `statusPending`, etc.) más `scheme: "light" | "dark"` e
  `isTablet: boolean`. `primaryFill`/`onPrimary` se pasan tal cual desde `colors`
  (son planos, no varían por scheme).

### Cómo se consume desde un componente

```tsx
import { spacing, radius, typography, useTheme } from "@/core/theme";

const theme = useTheme();
<View style={[styles.card, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
  <Text style={[typography.h2, { color: theme.text }]}>...</Text>
</View>
```

Convención dominante (usada en casi todas las pantallas de `(account)` y `(organization)`):
`StyleSheet.create` solo para layout **sin color** (flex, padding, gap, borderRadius fijo),
y color/tipografía inyectados inline vía `useTheme()` + `typography.*` en el array de
`style`. Es decir, los `StyleSheet` nunca contienen valores de color de tema — esos siempre
van en el objeto inline.

### Cómo funciona dark/light

- El modo lo guarda Redux: `src/core/store/slices/themeSlice.ts`, estado
  `{ mode: "system" | "light" | "dark" }`, acción `setThemeMode`.
- `useTheme()` lee `mode` de Redux (`useAppSelector((s) => s.theme.mode)`) y, si es
  `"system"`, resuelve con `useColorScheme()` de React Native.
- Persistencia en disco: `src/shared/utils/storage.ts` (`getThemeMode` / `setThemeMode`,
  AsyncStorage). La pantalla `app/(account)/theme/index.tsx` es la única UI para
  cambiarlo: hace `dispatch(setThemeMode(opt))` **y** `storage.setThemeMode(opt)` a la vez
  (el store no persiste solo).
- `app/_layout.tsx` usa `theme.scheme` para el color de la `StatusBar` (`"light" | "dark"`).

### Inconsistencias encontradas

- **`useTheme.ts:55`** — la rama `dark` de `primarySoft` es un literal hardcodeado,
  `"rgba(96,165,250,0.16)"` (= Tailwind `blue-400` con 16% de alpha), no derivado de
  ningún key de `colors` en `index.ts` (no existe `colors.primarySoft` — confirmado
  revisando el objeto `colors` completo). Es un azul genérico, fuera de la escala
  lavanda/periwinkle (`colors.primary`) que define el resto de la marca. La rama `light`
  sí usa un token real (`colors.primary[50]`). Afecta el fondo del `iconWrap` (círculo de
  32×32 a la izquierda del label) en toda fila de `SettingsRow` que pasa `icon` sin
  `destructive` — es decir, el chrome de ícono de la gran mayoría de las filas de
  settings de la app, en dark mode.
- **Las pantallas de `(auth)`** (`LoginScreen`, `RegisterScreen`, `ForgotPasswordScreen`,
  `ResetPasswordScreen`, `RestoreAccountScreen`, en `src/features/auth/screens/`) **no usan
  `useTheme()` en absoluto**. Usan `colors.background.light`, `colors.text.light`,
  `colors.primary[600]` fijos, más hex sueltos que no existen en `theme/index.ts`
  (`"#64748b"`, `"#94a3b8"`, `"#e2e8f0"`). Estas pantallas son claras incluso con el
  dispositivo en dark mode — inconsistente con el resto de la app.
  **`VerifyEmailScreen.tsx`** es la excepción: sí usa `useTheme()`, `spacing`, `typography`,
  `radius` correctamente y se adapta a dark mode. Es la única pantalla de auth "moderna".
- Import path de `Button`/`Input` inconsistente pero equivalente: algunas pantallas
  importan desde `@/shared/components/ui` y las de `(auth)` desde
  `../../../shared/components` (que es solo un re-export: `src/shared/components/index.ts`
  → `export { Button, Input } from "./ui"`). Mismo componente, dos rutas de import.
- Existe un `components.json` en la raíz del repo (config de shadcn/ui para web, con
  `tailwind.config.js` referenciado). El proyecto **no tiene Tailwind ni NativeWind
  instalados** (no hay `tailwind.config.js`, no hay `className` en ningún `.tsx` del
  proyecto) — este archivo parece un remanente sin uso real, no una convención vigente.

---

## 2. i18n

- Librería: **i18next** + **react-i18next** (`i18next@^26`, `react-i18next@^17`).
- Init: `src/i18n/index.ts` — `i18n.use(initReactI18next).init({ resources, lng: "en",
  fallbackLng: "en", interpolation: { escapeValue: false } })`.
- Archivos de traducción: `src/i18n/locales/{en,es,pt,fr}.json` (planos, un solo namespace
  `translation` por idioma).
- Idiomas soportados: `en` (default), `es`, `pt`, `fr` — definidos en
  `src/i18n/config.ts` como `SUPPORTED_LANGUAGES`.
- Selección/persistencia del idioma: `src/i18n/config.ts` — `setLanguage(code)` hace
  `AsyncStorage.setItem("app_language", code)` + `i18n.changeLanguage(code)`;
  `getStoredLanguage()` lee de vuelta con fallback a `"en"`. `app/_layout.tsx` llama
  `getStoredLanguage()` al boot y solo renderiza cuando `i18nReady` está en `true`.
  La única UI para cambiarlo es `app/(account)/language/index.tsx`, que llama
  `setLanguage(code)` directo (no pasa por Redux).
- Cómo se accede a una clave, en cada componente:
  ```tsx
  const { t } = useTranslation();
  t("account.profile.title")
  ```
  Con interpolación: `t("account.subscriptionCurrent.cancelsOn", { date: renewal })`.
  Con pluralización (formato i18next `_one`/`_other`): ver
  `pos.orders.new.schedule.spotsLeft_one` / `spotsLeft_other` en `en.json`.
- Estructura de namespaces (nivel superior de `en.json`): `pos`, `app`, `common`,
  `validation`, `login`, `restore`, `register`, `forgotPassword`, `resetPassword`,
  `verifyEmail`, `home`, `currency`, `user`, `subscription`, `org`, `cashSession`,
  `account`. Las tres áreas de este documento mapean a:
  - `(auth)` → claves sueltas `login.*`, `register.*`, `forgotPassword.*`,
    `resetPassword.*`, `restore.*`, `verifyEmail.*`, `validation.*`, `common.*`
    (no bajo un namespace único `auth.*`).
  - `(account)` → todo bajo `account.*` (`account.profile`, `account.theme`,
    `account.language`, `account.subscriptionCreate`, etc.).
  - `(organization)` → todo bajo `org.*` (`org.products`, `org.categories`, `org.extras`,
    `org.ingredients`, `org.tags`, `org.stock`, `org.payment`, `org.orders`,
    `org.analytics`, `org.clients`, `org.paymentsPage`, `org.sectors`, `org.tables`,
    `org.profile`) más `cashSession.*` para las pantallas de caja (fuera del namespace `org`).
- **Inconsistencia**: `(auth)` no tiene un namespace propio (`auth.*`) como sí lo tienen
  `account` y `org` — sus claves están sueltas en la raíz del JSON.

---

## 3. Componentes UI compartidos

Todos en `src/shared/components/ui/`, re-exportados desde
`src/shared/components/ui/index.ts` (y un subconjunto — solo `Button`/`Input` — también
desde `src/shared/components/index.ts`).

Usados en las tres áreas:

| Componente | Qué es | Notas |
|---|---|---|
| `Button` | Botón con variantes `primary/secondary/outline/ghost`, tamaños `sm/md/lg`, `loading` | Usa `useTheme()`; `primary` sale de `primaryFill`/`onPrimary` (tokens planos, fijos en los dos schemes), `outline`/`ghost` de `primary` adaptativo, `secondary` es un fill neutro (`surfaceAlt` + `border` + `text`) |
| `Input` | Text input con `label`, `error`, `isPassword` (toggle show/hide) | Sí usa `useTheme()` |
| `ScreenContainer` | Wrapper `SafeAreaView` + `ScrollView`/`View` opcional + `KeyboardAvoidingView` opcional, centra contenido a `layout.contentMaxWidth` en tablet | Usado casi siempre en `(account)`, nunca en `(organization)` (que usa `OrgShell` en su lugar) |
| `ScreenHeader` | Título + back button + `right` slot opcional | Patrón estándar de `(account)`: `<ScreenContainer><ScreenHeader title=.../>...` |
| `SettingsGroup` / `SettingsRow` | Lista de settings tipo iOS (grupo con título + filas con icon/label/subtitle/chevron/checked/badgeText) | Núcleo de las pantallas de `(account)`; `checked`/`badgeText`/`role` son para listas de selección única (ver detalle abajo) |
| `DangerZone` | Contenedor visual para acciones destructivas (usado en profile/deactivate/delete) | |
| `ConfirmDialog` | Envuelve `AlertDialog` (`./AlertDialog.tsx`) para confirmaciones sí/no, con `destructive` | Es el único componente de `ui/` que **no** usa `StyleSheet.create` (delega todo el estilo a `AlertDialog`) |
| `AlertDialog` (+ subcomponentes) | Primitivas de diálogo modal (Header/Title/Description/Footer/Action/Cancel) | Base de `ConfirmDialog` |
| `FormModal` | Bottom sheet animado (mobile) / modal centrado (tablet) con header + `ScrollView` de contenido + footer Cancel/Submit | Usado en (organization) para crear/editar categorías, extras, ingredients, tags, payment methods, etc. |
| `Avatar` | Círculo con iniciales/imagen, tamaños incl. `xl` | |
| `Badge` | Chip de estado, `tone: neutral/primary/success/warning/danger` | Muy usado para status de subscripción, pedidos, pagos |
| `Skeleton` | Placeholder de carga (`width/height/circle`) | |
| `ListItem` | Fila de lista genérica (icon, title, subtitle, trailing, right) | |
| `SearchBar` | Input de búsqueda | Usado en casi todas las listas de `(organization)` |
| `FilterChips` | Chips seleccionables (single-select) | Usado para categorías de tags y períodos de analytics |
| `Select` | Picker/dropdown | |
| `StatCard` | Tarjeta de métrica (icon, label, value, `change` opcional) | Usado en analytics y en el reporte de cash session |
| `BarChart` / `LineChart` / `DonutChart` | Charts custom (sin librería externa) | Solo usados en `sales/analytics` |
| `FloatingAction` | FAB de "crear" | Patrón estándar en listas de `(organization)` (categories, extras, ingredients, tags, products, clients, payment-methods, sectors) |
| `SectionTitle` | Título de sección suelto | |
| `EmptyState` | Estado vacío (icon + title + description + acción opcional) | |
| `ReadOnlyBanner` | Banner de aviso de solo-lectura | No se encontró uso directo dentro de los 3 grupos auditados — confirmar antes de asumir que está en uso |
| `AddressAutocompleteInput` | Input con autocomplete de dirección (Mapbox) | No usado en los 3 grupos auditados |

### `SettingsRow` / `SettingsGroup` — props de selección (radio pattern)

Agregados para las pantallas de selección única (`theme/index.tsx`, `language/index.tsx`),
de forma aditiva/opt-in — sin cambiar el comportamiento de los ~15 call sites de
navegación que ya usaban estos componentes (Email, Password, Logout, etc.):

- **`SettingsRow.checked?: boolean`** — cuándo usarlo: la fila es una opción dentro de
  una lista de selección única (radio), no una fila de navegación. Si está definido
  (incluso `false`), `SettingsRow` renderiza el indicador de radio él mismo en el slot
  derecho (ya no hace falta armar el círculo a mano ni pasarlo por `right`), y cambia
  `accessibilityRole` de `"button"` a `"radio"` + `accessibilityState={{ checked }}`. Si
  no se pasa, comportamiento idéntico al de antes (`role="button"`, `right` sigue
  disponible para contenido custom).
- **`SettingsRow.badgeText?: string`** — cuándo usarlo: en vez de un ícono de Ionicons,
  la fila necesita un diferenciador de texto corto (2-3 caracteres) en el slot
  izquierdo — p. ej. un código de idioma (`EN`/`ES`/`PT`/`FR`). Renderiza el mismo
  círculo de 32×32 que usa `icon`, pero con `backgroundColor: theme.accentSoft` y texto
  `typography.caption` en `theme.accentText` (no `theme.primarySoft`/`Ionicons`).
  Mutuamente excluyente con `icon`: si se pasan los dos, `icon` gana.
- **`SettingsGroup.role?: "radiogroup"`** — cuándo usarlo: el grupo contiene
  exclusivamente filas con `checked` (selección única). Aplica
  `accessibilityRole="radiogroup"` al contenedor (`card`) que envuelve las filas. Sin
  pasarlo, no setea ningún rol (default de antes, sin cambios para el resto de usos de
  `SettingsGroup`).

Referencia de uso: `app/(account)/theme/index.tsx` y `app/(account)/language/index.tsx`
— las dos pantallas gemelas de selección única, ya migradas a este patrón.

Componentes fuera de `ui/` pero compartidos dentro de `(organization)`:

- **`src/shared/components/OrgShell.tsx`** — layout de pantalla específico de
  `(organization)`: en tablet (`theme.isTablet`, breakpoint 768) renderiza un sidebar fijo
  (`OrgNavContent`) + top bar; en mobile, top bar con botón de menú que abre un
  `Sidebar` modal. Reemplaza a `ScreenContainer`/`ScreenHeader` en todo `(organization)`.
  Props: `title`, `scrollable`, `padded`, `keyboard`, `headerRight`.
- **`src/shared/components/OrgNavContent.tsx`** — contenido de navegación lateral de
  organización (usado dentro de `OrgShell`).
- **`src/shared/components/ui/Sidebar.tsx`** — primitivas de sidebar/drawer genéricas
  usadas por `OrgShell`.

### Inconsistencia de layout raíz por grupo

- `(account)` → cada pantalla se envuelve en `ScreenContainer` + `ScreenHeader`.
- `(auth)` → no usa `ScreenContainer` ni `OrgShell`; cada screen arma su propio
  `KeyboardAvoidingView` + `ScrollView` a mano (ver §4).
- `(organization)` → cada pantalla se envuelve en `OrgShell` (nunca `ScreenContainer`).

No hay un layout raíz común a las tres áreas — son tres convenciones de screen-shell
distintas y ninguna es intercambiable con otra sin adaptar props.

---

## 4. Convención de estilos

**`StyleSheet.create` es la convención dominante en todo el proyecto.** No hay NativeWind,
Tailwind, styled-components ni ningún CSS-in-JS: `grep` de `className=` en las tres áreas
da 0 resultados, y no existe `tailwind.config.js` en el repo (a pesar de que
`components.json` referencia uno — ver §1).

De 27 componentes en `src/shared/components/ui/`, 26 usan `StyleSheet.create`; la única
excepción es `ConfirmDialog.tsx`, que no tiene estilos propios (delega a `AlertDialog`).

Patrón repetido en prácticamente todas las pantallas de `(account)` y `(organization)`:

```tsx
const styles = StyleSheet.create({
  card: { padding: spacing.lg, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth },
});
// ...
<View style={[styles.card, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
```
— es decir, el `StyleSheet` fija **solo** geometría (padding/gap/radius/flex), y los
colores/tipografía dependientes de tema se agregan en un objeto inline al final del array
`style`. `StyleSheet.hairlineWidth` es el estándar para bordes de 1px.

### Inconsistencias

- **`(auth)`** (excepto `VerifyEmailScreen`) no sigue el patrón "solo geometría en
  StyleSheet": mete colores fijos directo en `StyleSheet.create` (`color: colors.text.light`,
  `backgroundColor: colors.background.light`, `color: "#64748b"`), lo cual es coherente con
  que tampoco usan `useTheme()` (ver §1) pero rompe la convención del resto del proyecto.
- Varias pantallas de listado de `(organization)` (`categories`, `extras`, `ingredients`,
  `stock`, `tags`) usan colores de marca hardcodeados en arrays locales
  (`BG_COLORS`/`TEXT_COLORS`, hex tipo `"#2563eb"`, `"#16a34a"`, etc.) para pickers de color
  de categoría/tag — esto es intencional (paleta de color *para el dato*, no para el chrome
  de la UI) y no pasa por `theme.colors`, pero vale la pena saberlo si se toca esa paleta.
- `app/(organization)/create/index.tsx` importa `styles` exportado desde
  `app/(organization)/profile/index.tsx` (`import { styles } from "../profile"`) —
  un archivo de ruta reutilizando el `StyleSheet` de otro archivo de ruta. Es un acoplamiento
  frágil: si se reordena o se borra `profile/index.tsx`, `create/index.tsx` se rompe.

---

## 5. Pantallas de `(account)`, `(auth)`, `(organization)`

Convención de import: `app/(account)/**` y `app/(organization)/**` contienen la
implementación de la pantalla **directamente en el archivo de ruta**. `app/(auth)/**`, en
cambio, son wrappers de una línea que re-exportan desde `src/features/auth/screens/`:

```tsx
// app/(auth)/login.tsx
export { LoginScreen as default } from "@/features/auth/screens/LoginScreen";
```

Esto es una diferencia estructural real, no solo de estilo: **si vas a tocar UI de
`(auth)`, el archivo a editar está en `src/features/auth/screens/`, no en `app/(auth)/`.**

### `(auth)` — 6 pantallas + `_layout.tsx`

Todas en `src/features/auth/screens/`. Patrón común: `KeyboardAvoidingView` +
`ScrollView` armado a mano (no `ScreenContainer`), `react-hook-form` (algunas con
`zodResolver`, otras con `rules` inline — ver abajo), sin componentes compartidos más allá
de `Button`/`Input`.

| Pantalla | UI pura | Mezclado con lógica |
|---|---|---|
| `LoginScreen.tsx` | Header, form (email/password), link "forgot password", botón Google, footer link a registro | Validación zod inline, `useLogin()` mutation, manejo de 2 error codes especiales (`ACCOUNT_DEACTIVATED` → abre `ConfirmDialog` y guarda `pendingCredentials` en un `ref`; `EMAIL_NOT_VERIFIED` → redirige a verify-email), `useGoogleAuth()` |
| `RegisterScreen.tsx` | Form (name/email/password/confirm) | Validación con `rules` de RHF inline (no zod, a diferencia del resto — ver inconsistencia abajo), `useRegister()`, `useGoogleAuth()` |
| `ForgotPasswordScreen.tsx` | Form de un campo (email) | zod schema memoizado, `useForgotPassword()`, navega pasando `email` como param |
| `ResetPasswordScreen.tsx` | Form (code/password/confirm) | zod schema con `.refine` para match de password, `useResetPassword()`, manejo especial de status 429 |
| `RestoreAccountScreen.tsx` | Form (email/password) | Lee `consumeRestoreIntent()` (ver `src/features/auth/restore-intent.ts`) una sola vez vía `useRef`, para prellenar el form cuando se llega desde el diálogo de cuenta desactivada de `LoginScreen` |
| `VerifyEmailScreen.tsx` | Form de código (6 dígitos), botón resend con cooldown visual | Countdown de 60s con `setInterval`, `useVerifyEmail()` + `useResendVerification()`, manejo de 429 |
| `_layout.tsx` | `Stack` sin header | — |

### `(account)` — 14 pantallas + `_layout.tsx`

Patrón común: `ScreenContainer` + `ScreenHeader`, casi todas con `SettingsGroup`/
`SettingsRow` o un `card` con `Controller` de `react-hook-form` + `zodResolver`.

| Pantalla | UI pura | Mezclado con lógica |
|---|---|---|
| `profile/index.tsx` | Card de avatar + nombre/email/badge, grupos de settings (Account/Subscription comentado/Sessions), DangerZone | `useUserProfile()`, `useLogout()`, formateo de fecha `Intl.DateTimeFormat` inline. Hay un bloque entero de "Subscription" comentado (código muerto en el archivo) |
| `profile/update/index.tsx` | Avatar + 2 inputs (name/phone) | Estado local `name`/`phone` sincronizado con `useEffect` desde `useUserProfile()`, `useUpdateProfile()` |
| `theme/index.tsx` | Lista de 3 opciones (system/light/dark) con radio custom, card de preview | `dispatch(setThemeMode)` + `storage.setThemeMode` en el mismo handler (ver §1) |
| `language/index.tsx` | Lista de idiomas con radio custom, card de preview | `setLanguage(code)` de `@/i18n/config` (no pasa por Redux) |
| `settings/account/email/index.tsx` | Card actual + form (newEmail/password) | zod schema, `useChangeEmail()`, distingue error 401 (contraseña) de otros (email) para decidir en qué campo mostrar el error de servidor |
| `settings/account/email/confirm/index.tsx` | Input de código de 6 dígitos centrado, botón confirmar | Validación de formato manual (`/^\d{6}$/`, no zod), `useConfirmEmailChange()`, `router.dismiss(2)` al éxito (pop de 2 pantallas) |
| `settings/account/password/index.tsx` | 3 inputs (current/new/confirm) | zod con regex de password fuerte + `.refine` de match, `useChangePassword()` |
| `settings/account/deactivate/index.tsx` | Intro card, bullets, input de confirmación, DangerZone | zod que exige escribir literal `"deactivate"`, doble confirmación (form + `ConfirmDialog`), `useDeactivateAccount()` |
| `settings/account/delete/index.tsx` | Warning card, input DELETE + password, DangerZone | Igual patrón que deactivate: zod exige `"DELETE"` literal + password, doble confirmación, `useDeleteAccount()` |
| `settings/account/logout-all-devices/index.tsx` | Lista de sesiones (`ListItem`), botón refresh en header, botón logout-all | `useGetAllSessions()`, `useLogoutAll()`, `useRevokeSession()`, formateo de fecha inline, 2 `ConfirmDialog` (logout-all / revoke individual) |
| `subscription/create/index.tsx` | Cards de planes con feature list, radio, botón submit | `usePlans()`, `useCreateSubscriptionSession()`, `PLAN_FEATURE_COUNT` hardcodeado por plan (acoplado a claves i18n `plans.{plan}.features.{i}`), formateo de precio inline |
| `subscription/current/index.tsx` | Hero card, badges de status, botones cancel/reactivate | 3 mutations (`useCancelSubscription`, `useResumeSubscription`, `useChangePlan`), lógica de qué botón mostrar según `status`/`cancelAtPeriodEnd`, 2 `ConfirmDialog` |
| `subscription/history/index.tsx` | Lista de invoices con `ListItem` | `useSubscriptionHistory()`, `Linking.openURL` para ver/descargar invoice, comentario `// TODO` en el código sobre el shape del backend |
| `_layout.tsx` | `Stack` sin header, fondo temado | — |

### `(organization)` — 21 pantallas + `_layout.tsx`

Dos convenciones claramente distintas conviven en este grupo:

**A) "Delegada a componentes de feature"** — la pantalla en `app/(organization)/**` es
delgada: solo arma queries/mutations y le pasa props a componentes de
`src/features/<dominio>/components/`. Este patrón lo siguen: `products/index.tsx`
(`ProductsFilters`, `ProductsTable`, `DeleteProductDialog`), `payment-methods/index.tsx`
(`PaymentMethodsFilters`, `PaymentMethodsList`, + 4 modales), `sales/clients/index.tsx`
(`CustomersFilters`, `CustomersTable`, + 4 modales), `sales/orders/index.tsx`
(`OrdersFilters`, `OrdersTable`), `sales/payments/index.tsx` (`PaymentsFilters`,
`PaymentsTable`, + 2 modales), `sales/sectors/index.tsx` (`SectorsList`,
`CreateSectorModal`), `sales/sectors/[id]/index.tsx` (`FloorPlanCanvas`,
`CreateTableModal`, `EditTableModal`), `sales/cash-sessions/index.tsx`
(`CashSessionsTable`), `products/create` y `products/[id]/edit` (`ProductForm`).

**B) "Todo inline"** — la pantalla contiene el `FlatList`/`Pressable`/estilos completos,
más el `FormModal` de crear/editar con todos sus campos, directo en el archivo de ruta,
sin extraer a `src/features/*/components/`. Este patrón lo siguen: `products/categories`,
`products/extras`, `products/ingredients`, `products/tags`, `products/stock`
(~350–700 líneas cada una, la mayor parte JSX + `StyleSheet`). Estas 5 pantallas son
prácticamente idénticas en estructura (search bar + toggle "show deleted" + `FlatList`
paginada + `FormModal` + 2 `ConfirmDialog` de delete/restore) pero cada una repite el
boilerplate completo en vez de compartir un componente genérico — es la duplicación más
grande del grupo.

| Pantalla | UI pura | Mezclado con lógica |
|---|---|---|
| `index.tsx` | — | Solo `<Redirect href="/(organization)/profile" />` |
| `_layout.tsx` | `Stack` con fondo temado | Envuelve todo en `SubscriptionGateBoundary` + `OrgGateBoundary` (guards de acceso) |
| `products/index.tsx` | — (delegada, patrón A) | Estado de filtros/paginación/sort, `useGetProducts`, `useToggleProductActive`, orquesta 2 dialogs |
| `products/create/index.tsx` | — (delegada a `ProductForm`) | `useCreateProduct`, expone `formRef.current?.submit()` desde un botón externo al form |
| `products/[id]/edit/index.tsx` | Loading/empty states inline | `useGetProductById`, `useUpdateProduct`, borra la imagen vieja en R2/S3 (`mediaService.delete`) si cambió al guardar |
| `products/categories/index.tsx` | — (todo inline, patrón B) | Full CRUD + color picker + preview en vivo, paginación manual |
| `products/extras/index.tsx` | — (todo inline, patrón B) | Full CRUD, sanitización de input de precio a mano (regex) |
| `products/ingredients/index.tsx` | — (todo inline, patrón B) | Full CRUD, el más simple de los 5 (solo `name`) |
| `products/tags/index.tsx` | — (todo inline, patrón B) | Full CRUD + color picker + `FilterChips` de categoría + preview en vivo |
| `products/stock/index.tsx` | Tabla (tablet) vs. cards (mobile) responsive, barra de progreso de stock | Cálculo de `isLowStock` inline, delega el form de edición a `EditStockModal` |
| `create/index.tsx` | Logo + form (name/address/email/phone) | `useCreateOrganization`, cleanup de imagen huérfana en unmount (`useEffect` return), **importa `styles` de `../profile`** (ver §4) |
| `profile/index.tsx` | Logo + form + secciones (scheduling, dominios) | El screen más grande y mezclado del grupo: form de perfil, editor de horarios de apertura, selector de intervalo de scheduling, integración Stripe Connect (**comentada en el JSX, código muerto**), CRUD de dominios inline con 4 sub-componentes de dominio. Exporta `styles` para que `create/index.tsx` lo reuse |
| `payment-methods/index.tsx` | — (delegada, patrón A) | Estado de filtros/paginación, 4 mutations, orquesta 4 modales/dialogs |
| `sales/sectors/index.tsx` | — (delegada, patrón A) | `useGetSectors`, `useCreateSector`, maneja loading/error state a mano (no usa `Skeleton`) |
| `sales/sectors/[id]/index.tsx` | Canvas de floor plan (delegado a `FloorPlanCanvas`) | Título real es "tables", no "sector": edición de posiciones de mesas con estado `dirtyPositions` acumulado localmente antes de guardar, toggle de "edit mode" |
| `sales/cash-sessions/index.tsx` | — (delegada a `CashSessionsTable`) | Solo pagina |
| `sales/cash-sessions/[id]/index.tsx` | Reporte de solo lectura (cards de resumen, `StatCard`s) | Define un subcomponente local `SummaryRow` dentro del mismo archivo (no extraído) |
| `sales/clients/index.tsx` | — (delegada, patrón A) | Orquesta 3 mutations (pause/restore/permanent-delete) + 4 modales |
| `sales/orders/index.tsx` | — (delegada, patrón A) | El más simple del grupo: filtros + tabla |
| `sales/orders/[id]/index.tsx` | Card de header, lista de items (subcomponente local `ItemRow`), card de summary | `useOrderDetails`, delega el cambio de estado a `UpdateOrderStatusDialog` |
| `sales/payments/index.tsx` | — (delegada, patrón A) | Filtros + tabla + 2 modales |
| `sales/analytics/index.tsx` | La pantalla más "vista" pura del grupo: stat cards, gráficos (`BarChart`/`LineChart`/`DonutChart`), tabla de top products responsive | Cálculo de paleta categórica desde tokens de tema (`categoricalColors`), toggle bar/line con reset de selección, define 2 helpers locales (`StatChange`, `capitalize`) en el mismo archivo |

**Nota sobre subcomponentes locales**: varias pantallas (`sales/orders/[id]`,
`sales/cash-sessions/[id]`, `sales/analytics`) definen componentes auxiliares (`ItemRow`,
`SummaryRow`, `StatChange`) en el mismo archivo de ruta en vez de extraerlos a
`src/features/*/components/` — a diferencia de las pantallas "delegadas" (patrón A), que sí
extraen todo. Es una zona gris entre los patrones A y B: ni completamente inline como
`categories`/`extras`, ni completamente delegado como `products`/`clients`.

---

## Resumen de inconsistencias para tener en cuenta antes de tocar UI

1. `(auth)` (salvo `VerifyEmailScreen`) no usa el sistema de temas: colores hardcodeados,
   sin dark mode, con hex sueltos que no están en `theme/index.ts`.
2. `(auth)` no tiene namespace i18n propio (`auth.*`); sus claves están sueltas en la raíz.
3. Tres shells de pantalla distintos y no intercambiables: `ScreenContainer` (`account`),
   armado a mano (`auth`), `OrgShell` (`organization`).
4. Dentro de `(organization)`, conviven un patrón "delegado a componentes" y un patrón
   "todo inline" — 5 pantallas de products (categories/extras/ingredients/tags/stock)
   duplican el mismo boilerplate de CRUD+FormModal en vez de compartir un componente.
5. `create/index.tsx` importa el `StyleSheet` de `profile/index.tsx` por ruta relativa
   (acoplamiento frágil entre dos archivos de ruta).
6. Código muerto comentado dentro del JSX en `(account)/profile/index.tsx` (sección
   Subscription) y `(organization)/profile/index.tsx` (sección Stripe completa).
7. `components.json` (shadcn/Tailwind) en la raíz del repo no corresponde a ninguna
   dependencia instalada — probablemente un remanente sin uso.
8. `useTheme.ts:55` — la rama `dark` de `primarySoft` es un hex hardcodeado
   (`rgba(96,165,250,0.16)`, Tailwind `blue-400`), fuera de la escala lavanda de
   `colors.primary` y no derivado de ningún key de `index.ts`. Afecta el `iconWrap` de
   las filas de `SettingsRow` (con `icon`, sin `destructive`) en dark mode.
