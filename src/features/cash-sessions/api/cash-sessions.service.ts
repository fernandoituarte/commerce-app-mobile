import { apiClient } from "../../../core/api/client";
import { CASH_SESSION_ENDPOINTS } from "./endpoints";
import { logger } from "../../../core/config/logger";
import type {
  CashSession,
  CashSessionParams,
  CashSessionReport,
  CashSessions,
  ClosedCashSession,
  CloseCashSessionDto,
  OpenCashSessionDto,
} from "../types";
import type { ApiError } from "@/shared/types";

// ─── Cash Sessions Service ─────────────────────────────────────────

export const cashSessionsService = {
  async open(data: OpenCashSessionDto): Promise<CashSession> {
    logger.log("CASH_SESSIONS", "Open cash session started");
    const res = await apiClient.post<CashSession>(CASH_SESSION_ENDPOINTS.OPEN, data);
    logger.log("CASH_SESSIONS", "Open cash session success");
    return res.data;
  },

  // Returns null when there's no open session for the org (backend 404s),
  // instead of surfacing that as a query error — "no open session" is a
  // valid, expected state.
  async getCurrent(): Promise<CashSession | null> {
    logger.log("CASH_SESSIONS", "Fetch current cash session started");
    try {
      const res = await apiClient.get<CashSession>(CASH_SESSION_ENDPOINTS.CURRENT);
      logger.log("CASH_SESSIONS", "Fetch current cash session success");
      return res.data;
    } catch (err) {
      if ((err as ApiError)?.statusCode === 404) return null;
      throw err;
    }
  },

  async getCashSessions(pagination: CashSessionParams): Promise<CashSessions> {
    logger.log("CASH_SESSIONS", "Fetch cash sessions started");
    const res = await apiClient.get<CashSessions>(CASH_SESSION_ENDPOINTS.FIND_ALL, {
      params: pagination,
    });
    logger.log("CASH_SESSIONS", "Fetch cash sessions success");
    return res.data;
  },

  async getCashSession(id: string): Promise<CashSession> {
    logger.log("CASH_SESSIONS", `Fetch cash session ${id} started`);
    const res = await apiClient.get<CashSession>(CASH_SESSION_ENDPOINTS.FIND_ONE(id));
    logger.log("CASH_SESSIONS", `Fetch cash session ${id} success`);
    return res.data;
  },

  async getReport(id: string): Promise<CashSessionReport> {
    logger.log("CASH_SESSIONS", `Fetch report for cash session ${id} started`);
    const res = await apiClient.get<CashSessionReport>(CASH_SESSION_ENDPOINTS.REPORT(id));
    logger.log("CASH_SESSIONS", `Fetch report for cash session ${id} success`);
    return res.data;
  },

  async close(id: string, data: CloseCashSessionDto): Promise<ClosedCashSession> {
    logger.log("CASH_SESSIONS", `Close cash session ${id} started`);
    const res = await apiClient.post<ClosedCashSession>(CASH_SESSION_ENDPOINTS.CLOSE(id), data);
    logger.log("CASH_SESSIONS", `Close cash session ${id} success`);
    return res.data;
  },
};
