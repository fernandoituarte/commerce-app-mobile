// ─── Cash Session API Endpoint Constants ───────────────────────────

export const CASH_SESSION_ENDPOINTS = {
  OPEN: "/cash-sessions/open",
  CURRENT: "/cash-sessions/current",
  FIND_ALL: "/cash-sessions",
  FIND_ONE: (id: string) => `/cash-sessions/${id}`,
  REPORT: (id: string) => `/cash-sessions/${id}/report`,
  CLOSE: (id: string) => `/cash-sessions/${id}/close`,
} as const;
