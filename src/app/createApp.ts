import { createRequire } from "node:module";

import express from "express";

import { createDependencies } from "./createDependencies.js";
import { requireMcpAuth } from "../infra/auth/mcpAuth.js";
import { env } from "../infra/config/env.js";
import { logger } from "../infra/logging/logger.js";
import { handleMcpRequest } from "../mcp/server.js";

const require = createRequire(import.meta.url);
const pinoHttp = require("pino-http") as typeof import("pino-http").default;

export function createApp() {
  const app = express();
  const dependencies = createDependencies();

  app.use(express.json({ limit: "1mb" }));
  app.use(pinoHttp({ logger }));

  app.get("/health", (_request, response) => {
    response.json({
      ok: true,
      service: "automatiq-hubspot-mcp",
      authConfigured: Boolean(env.MCP_SHARED_SECRET)
    });
  });

  app.post("/mcp", requireMcpAuth, async (request, response) => {
    await handleMcpRequest(request, response, dependencies);
  });

  app.get("/mcp", requireMcpAuth, (_request, response) => {
    response.status(405).set("Allow", "POST").send("Method Not Allowed");
  });

  app.delete("/mcp", requireMcpAuth, (_request, response) => {
    response.status(405).set("Allow", "POST").send("Method Not Allowed");
  });

  return app;
}
