import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "../../../core/store/hooks";
import type { AnalyticsParams, AnalyticsSnapshot } from "../types";
import { analyticsService } from "../api/analytics.service";

const ANALYTICS_KEY = "analytics";

export function useAnalytics(params: AnalyticsParams) {
  const { currentOrganizationId } = useAppSelector((state) => state.organization);

  return useQuery<AnalyticsSnapshot, Error>({
    queryKey: [ANALYTICS_KEY, currentOrganizationId, params],
    enabled: Boolean(currentOrganizationId),
    queryFn: () => analyticsService.getAnalytics(params),
  });
}
