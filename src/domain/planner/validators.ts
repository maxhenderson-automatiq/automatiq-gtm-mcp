import { z } from "zod";

const dateRangeSchema = z.object({
  from: z.string().datetime(),
  to: z.string().datetime(),
  label: z.string().optional()
});

const filterSchema = z.object({
  field: z.string().min(1),
  operator: z.enum(["EQ", "NEQ", "GT", "GTE", "LT", "LTE", "IN", "CONTAINS_TOKEN", "BETWEEN"]),
  value: z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.array(z.union([z.string(), z.number()]))
  ])
});

export const searchContactsInputSchema = z.object({
  filters: z.array(filterSchema).optional(),
  properties: z.array(z.string().min(1)).optional(),
  sort: z
    .object({
      field: z.string().min(1),
      direction: z.enum(["ASC", "DESC"])
    })
    .optional(),
  limit: z.number().int().positive().max(500).optional(),
  dateRange: dateRangeSchema.optional()
});

export const getContactMetricInputSchema = z.object({
  metricName: z.string().min(1),
  aggregation: z.enum(["count", "sum", "avg", "min", "max"]).optional(),
  dateField: z.string().min(1).optional(),
  dateRange: dateRangeSchema.optional(),
  filters: z.array(filterSchema).optional(),
  groupBy: z.string().min(1).optional()
});
