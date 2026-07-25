import type { BarChartDatum } from "@/shared/components/ui";
import type { AnalyticsPeriod } from "../types";

// Backend label formats (orders-ms AnalyticsService.bucketConfig):
//   day   -> "HH:00"      (e.g. "06:00")
//   month -> "YYYY-MM-DD" (e.g. "2026-07-15")
//   year  -> "YYYY-MM"    (e.g. "2026-07")
// All three are too long to show as-is on a bar's x-axis label, so this
// shortens each one to a compact form (every bar keeps its own label).

function shortenLabel(period: AnalyticsPeriod, raw: string, locale: string): string {
  switch (period) {
    case "day": {
      const hour = parseInt(raw.split(":")[0], 10);
      return Number.isFinite(hour) ? `${hour}h` : raw;
    }
    case "year": {
      const [y, m] = raw.split("-").map(Number);
      if (!y || !m) return raw;
      const d = new Date(Date.UTC(y, m - 1, 1));
      return new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(d);
    }
    case "month":
    default: {
      const day = parseInt(raw.split("-")[2], 10);
      return Number.isFinite(day) ? String(day) : raw;
    }
  }
}

export function buildRevenueSeriesData(
  period: AnalyticsPeriod,
  revenueSeries: number[],
  seriesLabels: string[],
  locale: string
): BarChartDatum[] {
  const shortened = seriesLabels.map((raw) => shortenLabel(period, raw, locale));
  return revenueSeries.map((value, i) => ({
    value,
    label: shortened[i] ?? "",
    tooltipLabel: shortened[i] ?? "",
  }));
}
