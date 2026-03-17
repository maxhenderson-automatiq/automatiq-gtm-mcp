import type { Aggregation, ValueFormat } from "../types.js";

function formatValue(value: number, format: ValueFormat): string | number {
  switch (format) {
    case "currency":
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2
      }).format(value);
    case "integer":
      return Math.round(value);
    case "number":
      return Number(value.toFixed(2));
    default:
      return value;
  }
}

export function formatMetricResponse(input: {
  metricLabel: string;
  aggregation: Aggregation;
  format: ValueFormat;
  value: number;
  rowsScanned: number;
  dateRange: { from: string; to: string; label?: string };
  appliedFilters: Array<{ field: string; operator: string; value: unknown }>;
  groupBy?: string;
  groupedValues?: Array<{ key: string; value: string | number; rawValue: number }>;
  capped: boolean;
}) {
  return {
    metric: input.metricLabel,
    aggregation: input.aggregation,
    value: formatValue(input.value, input.format),
    rawValue: input.value,
    dateRange: input.dateRange,
    rowsScanned: input.rowsScanned,
    filters: input.appliedFilters,
    groupBy: input.groupBy,
    groupedValues: input.groupedValues,
    assumptions: [
      "The query is read-only and limited to contacts.",
      "The metric was calculated from bounded HubSpot search results."
    ],
    warnings: input.capped ? ["The configured scan cap was reached, so the result may be partial."] : []
  };
}
