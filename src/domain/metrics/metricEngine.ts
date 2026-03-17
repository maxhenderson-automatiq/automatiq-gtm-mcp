import type { Aggregation } from "../types.js";

function toNumericValue(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function aggregate(values: number[], aggregation: Aggregation): number {
  if (aggregation === "count") {
    return values.length;
  }

  if (values.length === 0) {
    return 0;
  }

  switch (aggregation) {
    case "sum":
      return values.reduce((sum, value) => sum + value, 0);
    case "avg":
      return values.reduce((sum, value) => sum + value, 0) / values.length;
    case "min":
      return Math.min(...values);
    case "max":
      return Math.max(...values);
    default:
      return values.length;
  }
}

export function computeMetric(input: {
  rows: Array<Record<string, unknown>>;
  aggregation: Aggregation;
  property?: string;
  groupByProperty?: string;
}): {
  value: number;
  grouped?: Array<{ key: string; rawValue: number }>;
} {
  if (input.groupByProperty) {
    const buckets = new Map<string, number[]>();

    for (const row of input.rows) {
      const bucketKey = String(row[input.groupByProperty] ?? "Unknown");
      const values = buckets.get(bucketKey) ?? [];

      if (input.aggregation === "count") {
        values.push(1);
      } else if (input.property) {
        const numeric = toNumericValue(row[input.property]);
        if (numeric !== null) {
          values.push(numeric);
        }
      }

      buckets.set(bucketKey, values);
    }

    const grouped = Array.from(buckets.entries()).map(([key, values]) => ({
      key,
      rawValue: aggregate(values, input.aggregation)
    }));

    return {
      value: grouped.reduce((sum, item) => sum + item.rawValue, 0),
      grouped
    };
  }

  const values =
    input.aggregation === "count"
      ? input.rows.map(() => 1)
      : input.rows.flatMap((row) => {
          if (!input.property) {
            return [];
          }
          const numeric = toNumericValue(row[input.property]);
          return numeric === null ? [] : [numeric];
        });

  return {
    value: aggregate(values, input.aggregation)
  };
}
