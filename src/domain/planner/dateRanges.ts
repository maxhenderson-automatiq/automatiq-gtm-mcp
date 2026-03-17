import type { DateRange } from "../types.js";

export function defaultRecentDateRange(defaultLookbackDays: number): DateRange {
  const now = new Date();
  const from = new Date(now);
  from.setUTCDate(now.getUTCDate() - defaultLookbackDays);

  return {
    from: from.toISOString(),
    to: now.toISOString(),
    label: `last_${defaultLookbackDays}_days`
  };
}
