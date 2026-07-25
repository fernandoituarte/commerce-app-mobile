// ─── Sector Types ─────────────────────────────────────────────────

export interface Sector {
  id:             string;
  organizationId: string;
  name:           string;
  sortOrder:      number | null;
  isDeleted:      boolean;
  createdAt:      Date;
  updatedAt:      Date;
}

export interface SectorsResponse {
  items:       Sector[];
  totalItems:  number;
  totalPages:  number;
  currentPage: number;
  hasMore:     boolean;
}

// ─── DTOs ────────────────────────────────────────────────────────

export interface CreateSectorDto {
  name:       string;
  sortOrder?: number;
}

export interface UpdateSectorDto {
  name?:      string;
  sortOrder?: number;
}

// ─── Filters ─────────────────────────────────────────────────────

export interface SectorsFilters {
  search?: string;
  offset?: number;
  limit?:  number;
}
