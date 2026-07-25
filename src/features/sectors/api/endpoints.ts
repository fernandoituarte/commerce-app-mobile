// ─── Sectors API Endpoint Constants ────────────────────────────────

export const SECTOR_ENDPOINTS = {
  CREATE:      "/sectors",
  FIND_ALL:    "/sectors",
  FIND_ONE:    (id: string) => `/sectors/${id}`,
  UPDATE:      (id: string) => `/sectors/${id}`,
  SOFT_DELETE: (id: string) => `/sectors/${id}/soft-delete`,
  RESTORE:     (id: string) => `/sectors/${id}/restore`,
} as const;
