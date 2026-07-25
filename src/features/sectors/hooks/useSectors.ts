import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppSelector } from "@/core/store/hooks";
import type { CreateSectorDto, Sector, SectorsFilters, SectorsResponse, UpdateSectorDto } from "../types";
import { sectorsService } from "../api/sectors.service";

const SECTORS_KEY = "sectors";

// ─── useGetSectors ────────────────────────────────────────────────

export function useGetSectors(params: SectorsFilters = {}) {
  const { currentOrganizationId } = useAppSelector(
    (state) => state.organization,
  );

  return useQuery<SectorsResponse, Error>({
    queryKey: [SECTORS_KEY, currentOrganizationId, params],
    enabled: Boolean(currentOrganizationId),
    queryFn: () => sectorsService.getSectors(params),
  });
}

// ─── useCreateSector ──────────────────────────────────────────────

export function useCreateSector() {
  const queryClient = useQueryClient();
  const { currentOrganizationId } = useAppSelector(
    (state) => state.organization,
  );

  return useMutation<Sector, Error, CreateSectorDto>({
    mutationFn: (data) => sectorsService.createSector(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [SECTORS_KEY, currentOrganizationId],
      });
    },
  });
}

// ─── useUpdateSector ──────────────────────────────────────────────

export function useUpdateSector() {
  const queryClient = useQueryClient();
  const { currentOrganizationId } = useAppSelector(
    (state) => state.organization,
  );

  return useMutation<Sector, Error, { id: string; data: UpdateSectorDto }>({
    mutationFn: ({ id, data }) => sectorsService.updateSector(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [SECTORS_KEY, currentOrganizationId],
      });
    },
  });
}

// ─── useSoftDeleteSector ──────────────────────────────────────────

export function useSoftDeleteSector() {
  const queryClient = useQueryClient();
  const { currentOrganizationId } = useAppSelector(
    (state) => state.organization,
  );

  return useMutation<Sector, Error, string>({
    mutationFn: (id) => sectorsService.softDeleteSector(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [SECTORS_KEY, currentOrganizationId],
      });
    },
  });
}
