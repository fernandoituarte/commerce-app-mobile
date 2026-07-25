// ─── Tables API Endpoint Constants ────────────────────────────────

export const TABLE_ENDPOINTS = {
  CREATE:           "/tables",
  FIND_ALL:         "/tables",
  UPDATE_POSITIONS: "/tables/positions",
  UPDATE_ONE:       (id: string) => `/tables/${id}`,
} as const;
