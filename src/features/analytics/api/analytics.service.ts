import { apiClient } from "../../../core/api/client";
import { ANALYTICS_ENDPOINTS } from "./endpoints";
import { logger } from "../../../core/config/logger";
import type { AnalyticsParams, AnalyticsSnapshot } from "../types";

// ─── Analytics Service ─────────────────────────────────────────────

export const analyticsService = {
  async getAnalytics(params: AnalyticsParams): Promise<AnalyticsSnapshot> {
    logger.log("ANALYTICS", `Fetch analytics (${params.period}) started`);
    const res = await apiClient.get<AnalyticsSnapshot>(ANALYTICS_ENDPOINTS.GET, {
      params,
    });
    logger.log("ANALYTICS", "Fetch analytics success");
    return res.data;
  },
};
