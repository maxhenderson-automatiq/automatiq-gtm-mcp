import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import express from "express";

import { QueryPlanner } from "../domain/planner/queryPlanner.js";
import { SchemaRegistry } from "../domain/schema/registry.js";
import { logger } from "../infra/logging/logger.js";
import { buildMcpRouter } from "../mcp/router.js";
import { HubSpotClient } from "../services/hubspot/client.js";
import { HubSpotContactsService } from "../services/hubspot/contacts.js";
import { HubSpotOwnersService } from "../services/hubspot/owners.js";
import { HubSpotPropertiesService } from "../services/hubspot/properties.js";

const require = createRequire(import.meta.url);
const pinoHttp = require("pino-http") as typeof import("pino-http").default;

export function createApp() {
  const app = express();
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../config");
  const registry = new SchemaRegistry(rootDir);
  const planner = new QueryPlanner(registry);
  const client = new HubSpotClient();
  const contactsService = new HubSpotContactsService(client);
  const propertiesService = new HubSpotPropertiesService(client);
  const ownersService = new HubSpotOwnersService(client);

  app.use(express.json({ limit: "1mb" }));
  app.use(pinoHttp({ logger }));

  app.get("/health", (_request, response) => {
    response.json({
      ok: true,
      service: "gtm-reporting-assistant"
    });
  });

  app.use(
    "/mcp",
    buildMcpRouter({
      registry,
      planner,
      contactsService,
      propertiesService,
      ownersService
    })
  );

  return app;
}
