import type { NextFunction, Request, Response } from "express";
import { Router } from "express";

import type { QueryPlanner } from "../domain/planner/queryPlanner.js";
import type { SchemaRegistry } from "../domain/schema/registry.js";
import type { HubSpotContactsService } from "../services/hubspot/contacts.js";
import type { HubSpotOwnersService } from "../services/hubspot/owners.js";
import type { HubSpotPropertiesService } from "../services/hubspot/properties.js";
import { describeContactSchemaTool } from "./tools/describeContactSchema.js";
import { getContactMetricTool } from "./tools/getContactMetric.js";
import { refreshPropertyCatalogTool } from "./tools/refreshPropertyCatalog.js";
import { searchContactsTool } from "./tools/searchContacts.js";

export function buildMcpRouter(dependencies: {
  registry: SchemaRegistry;
  planner: QueryPlanner;
  contactsService: HubSpotContactsService;
  propertiesService: HubSpotPropertiesService;
  ownersService: HubSpotOwnersService;
}) {
  const router = Router();

  router.get("/", (_request, response) => {
    response.json({
      service: "gtm-reporting-assistant",
      protocol: "remote-mcp-compatible-http",
      tools: [
        "search_contacts",
        "get_contact_metric",
        "describe_contact_schema",
        "refresh_property_catalog"
      ]
    });
  });

  router.post("/search_contacts", async (request, response, next) => {
    try {
      await searchContactsTool(request, response, dependencies);
    } catch (error) {
      next(error);
    }
  });

  router.post("/get_contact_metric", async (request, response, next) => {
    try {
      await getContactMetricTool(request, response, dependencies);
    } catch (error) {
      next(error);
    }
  });

  router.post("/describe_contact_schema", async (request, response, next) => {
    try {
      await describeContactSchemaTool(request, response, dependencies);
    } catch (error) {
      next(error);
    }
  });

  router.post("/refresh_property_catalog", async (request, response, next) => {
    try {
      await refreshPropertyCatalogTool(request, response, dependencies);
    } catch (error) {
      next(error);
    }
  });

  router.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    const message = error instanceof Error ? error.message : "Unknown MCP error";
    response.status(400).json({
      error: message
    });
  });

  return router;
}
