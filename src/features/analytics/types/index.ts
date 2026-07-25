// ─── Analytics Types ───────────────────────────────────────────────

export type AnalyticsPeriod = "day" | "month" | "year";

export interface AnalyticsParams {
  period: AnalyticsPeriod;
  from?: string;
  to?: string;
}

export interface AnalyticsDistributionItem {
  key: string;
  value: number;
}

export interface AnalyticsTopProduct {
  name: string;
  revenue: number;
  orders: number;
}

export interface AnalyticsSnapshot {
  revenueTotal: number;
  revenueChange: number;
  ordersTotal: number;
  ordersChange: number;
  growth: number;
  growthChange: number;
  // Bounded 0-100 ratio of new-vs-total active customers (progress-bar fill),
  // NOT a growth rate — see auth-ms CustomerService.growthByAdmin.
  customerGrowth: number;
  customerGrowthChange: number;
  totalCustomers: number;
  newClients: number;
  clientsChange: number;
  revenueSeries: number[];
  seriesLabels: string[];
  salesDistribution: AnalyticsDistributionItem[];
  categoryDistribution: AnalyticsDistributionItem[];
  paymentBreakdown: AnalyticsDistributionItem[];
  topProducts: AnalyticsTopProduct[];
}
