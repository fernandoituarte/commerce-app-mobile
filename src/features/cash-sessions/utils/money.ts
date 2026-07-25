// Cash-session amounts are integer minor units (cents), same convention as
// the payments feature (see PaymentPanel.tsx) — plain "$" prefix, no
// locale-aware currency symbol lookup (no currency is returned alongside
// these totals by the backend).
export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
