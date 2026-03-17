import { config as loadEnv } from "dotenv";
import { z } from "zod";

loadEnv();

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  LOG_LEVEL: z.string().default("info"),
  MCP_SHARED_SECRET: z.string().min(1).optional(),
  HUBSPOT_PRIVATE_APP_TOKEN: z.string().min(1).optional(),
  HUBSPOT_BASE_URL: z.string().url().default("https://api.hubapi.com"),
  PROPERTY_CATALOG_TTL_MS: z.coerce.number().default(86_400_000),
  QUERY_RESULT_TTL_MS: z.coerce.number().default(60_000),
  MAX_SEARCH_RESULTS: z.coerce.number().default(100),
  MAX_RECORDS_SCANNED: z.coerce.number().default(5_000),
  DEFAULT_LOOKBACK_DAYS: z.coerce.number().default(90)
});

export const env = envSchema.parse(process.env);
