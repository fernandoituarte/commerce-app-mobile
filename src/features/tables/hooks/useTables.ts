import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppSelector } from "@/core/store/hooks";
import type { CreateTableDto, Table, TablePositionUpdate, TablesResponse, UpdateTableDto } from "../types";
import { tablesService } from "../api/tables.service";

const TABLES_KEY = "tables";
// A sector's floor plan renders every table at once — request a page large
// enough that pagination never kicks in for realistic sector sizes.
const FLOOR_PLAN_LIMIT = 200;

// ─── useGetTables ─────────────────────────────────────────────────

export function useGetTables(sectorId: string) {
  const { currentOrganizationId } = useAppSelector(
    (state) => state.organization,
  );

  return useQuery<TablesResponse, Error, Table[]>({
    queryKey: [TABLES_KEY, currentOrganizationId, sectorId],
    enabled: Boolean(currentOrganizationId) && Boolean(sectorId),
    queryFn: () => tablesService.getTables({ sectorId, limit: FLOOR_PLAN_LIMIT }),
    select: (data) => data.items,
  });
}

// ─── useGetAllTables ──────────────────────────────────────────────
// Fetches every table across every sector in the organization (no sectorId
// filter) — used by flows that need to pick a table without navigating into
// a specific sector's floor plan first, e.g. starting a dine-in order.

export function useGetAllTables() {
  const { currentOrganizationId } = useAppSelector(
    (state) => state.organization,
  );

  return useQuery<TablesResponse, Error, Table[]>({
    queryKey: [TABLES_KEY, currentOrganizationId, "all"],
    enabled: Boolean(currentOrganizationId),
    queryFn: () => tablesService.getTables({ limit: FLOOR_PLAN_LIMIT }),
    select: (data) => data.items,
  });
}

// ─── useCreateTable ───────────────────────────────────────────────

export function useCreateTable(sectorId: string) {
  const queryClient = useQueryClient();
  const { currentOrganizationId } = useAppSelector(
    (state) => state.organization,
  );

  return useMutation<Table, Error, CreateTableDto>({
    mutationFn: (data) => tablesService.createTable(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [TABLES_KEY, currentOrganizationId, sectorId],
      });
    },
  });
}

// ─── useUpdateTable ───────────────────────────────────────────────

export function useUpdateTable(sectorId: string) {
  const queryClient = useQueryClient();
  const { currentOrganizationId } = useAppSelector(
    (state) => state.organization,
  );

  return useMutation<Table, Error, { id: string; data: UpdateTableDto }>({
    mutationFn: ({ id, data }) => tablesService.updateTable(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [TABLES_KEY, currentOrganizationId, sectorId],
      });
    },
  });
}

// ─── useUpdateTablePositions ──────────────────────────────────────

export function useUpdateTablePositions(sectorId: string) {
  const queryClient = useQueryClient();
  const { currentOrganizationId } = useAppSelector(
    (state) => state.organization,
  );

  return useMutation<Table[], Error, TablePositionUpdate[]>({
    mutationFn: (items) => tablesService.updateTablePositions(items),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [TABLES_KEY, currentOrganizationId, sectorId],
      });
    },
  });
}
