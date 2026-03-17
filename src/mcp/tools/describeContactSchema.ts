import type { Request, Response } from "express";

import type { SchemaRegistry } from "../../domain/schema/registry.js";
import type { HubSpotPropertiesService } from "../../services/hubspot/properties.js";

export async function describeContactSchemaTool(
  _request: Request,
  response: Response,
  dependencies: {
    registry: SchemaRegistry;
    propertiesService: HubSpotPropertiesService;
  }
) {
  const propertyCatalog = await dependencies.propertiesService.getPropertyCatalog();

  response.json({
    tool: "describe_contact_schema",
    approved: dependencies.registry.describe(),
    propertyCatalog
  });
}
