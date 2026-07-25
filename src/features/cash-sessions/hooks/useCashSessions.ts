import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppSelector } from "../../../core/store/hooks";
import type {
  CashSession,
  CashSessionParams,
  CashSessionReport,
  CashSessions,
  ClosedCashSession,
  CloseCashSessionDto,
  OpenCashSessionDto,
} from "../types";
import { cashSessionsService } from "../api/cash-sessions.service";

const CASH_SESSIONS_KEY = "cash-sessions";

// ─── useCurrentCashSession ───────────────────────────────────

export function useCurrentCashSession() {
  const { currentOrganizationId } = useAppSelector((state) => state.organization);

  return useQuery<CashSession | null, Error>({
    queryKey: [CASH_SESSIONS_KEY, currentOrganizationId, "current"],
    enabled: Boolean(currentOrganizationId),
    queryFn: () => cashSessionsService.getCurrent(),
  });
}

// ─── useCashSessions ─────────────────────────────────────────

export function useCashSessions(pagination: CashSessionParams) {
  const { currentOrganizationId } = useAppSelector((state) => state.organization);

  return useQuery<CashSessions, Error>({
    queryKey: [CASH_SESSIONS_KEY, currentOrganizationId, pagination],
    enabled: Boolean(currentOrganizationId),
    queryFn: () => cashSessionsService.getCashSessions(pagination),
  });
}

// ─── useCashSession ──────────────────────────────────────────

export function useCashSession(id: string) {
  const { currentOrganizationId } = useAppSelector((state) => state.organization);

  return useQuery<CashSession, Error>({
    queryKey: [CASH_SESSIONS_KEY, currentOrganizationId, id],
    enabled: Boolean(id) && Boolean(currentOrganizationId),
    queryFn: () => cashSessionsService.getCashSession(id),
  });
}

// ─── useCashSessionReport ────────────────────────────────────

export function useCashSessionReport(id: string) {
  const { currentOrganizationId } = useAppSelector((state) => state.organization);

  return useQuery<CashSessionReport, Error>({
    queryKey: [CASH_SESSIONS_KEY, currentOrganizationId, id, "report"],
    enabled: Boolean(id) && Boolean(currentOrganizationId),
    queryFn: () => cashSessionsService.getReport(id),
  });
}

// ─── useOpenCashSession ──────────────────────────────────────

export function useOpenCashSession() {
  const queryClient = useQueryClient();
  const { currentOrganizationId } = useAppSelector((state) => state.organization);

  return useMutation<CashSession, Error, OpenCashSessionDto>({
    mutationFn: (data) => cashSessionsService.open(data),
    onSuccess: (session) => {
      queryClient.setQueryData([CASH_SESSIONS_KEY, currentOrganizationId, "current"], session);
      queryClient.invalidateQueries({ queryKey: [CASH_SESSIONS_KEY, currentOrganizationId] });
    },
  });
}

// ─── useCloseCashSession ─────────────────────────────────────

export function useCloseCashSession(id: string) {
  const queryClient = useQueryClient();
  const { currentOrganizationId } = useAppSelector((state) => state.organization);

  return useMutation<ClosedCashSession, Error, CloseCashSessionDto>({
    mutationFn: (data) => cashSessionsService.close(id, data),
    onSuccess: (session) => {
      // The session is now CLOSED — there's no "current" open session anymore.
      queryClient.setQueryData([CASH_SESSIONS_KEY, currentOrganizationId, "current"], null);
      queryClient.setQueryData([CASH_SESSIONS_KEY, currentOrganizationId, id], session);
      queryClient.invalidateQueries({ queryKey: [CASH_SESSIONS_KEY, currentOrganizationId] });
    },
  });
}
