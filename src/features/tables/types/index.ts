// ─── Enums ────────────────────────────────────────────────────────

export enum TableStatus {
  FREE     = 'FREE',
  OCCUPIED = 'OCCUPIED',
  RESERVED = 'RESERVED',
}

export enum TableShape {
  SQUARE    = 'SQUARE',
  RECTANGLE = 'RECTANGLE',
  CIRCLE    = 'CIRCLE',
}

// ─── Table Types ─────────────────────────────────────────────────

export interface Table {
  id:             string;
  organizationId: string;
  sectorId:       string | null;
  name:           string;
  status:         TableStatus;
  shape:          TableShape;
  /** Relative horizontal position within the sector canvas, 0..1. */
  posX:           number;
  /** Relative vertical position within the sector canvas, 0..1. */
  posY:           number;
  capacity?:      number | null;
  currentOrderId?: string | null;
  createdAt:      Date;
}

export interface TablesResponse {
  items:       Table[];
  totalItems:  number;
  totalPages:  number;
  currentPage: number;
  hasMore:     boolean;
}

// ─── DTOs ────────────────────────────────────────────────────────

export interface TablePositionUpdate {
  id:   string;
  posX: number;
  posY: number;
}

export interface CreateTableDto {
  sectorId:  string;
  name:      string;
  capacity?: number;
  shape?:    TableShape;
}

export interface UpdateTableDto {
  name?:     string;
  capacity?: number;
  shape?:    TableShape;
  status?:   TableStatus;
}

// ─── Filters ─────────────────────────────────────────────────────

export interface TablesFilters {
  sectorId?: string;
  status?:   TableStatus;
  limit?:    number;
}
