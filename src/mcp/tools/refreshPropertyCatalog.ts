import type { Request, Response } from "express";

import type { HubSpotPropertiesService } from "../../services/hubspot/properties.js";

export async function refreshPropertyCatalogTool(
  _request: Request,
  response: Response,
  dependencies: {
    propertiesService: HubSpotPropertiesService;
  }
) {
  const propertyCatalog = await dependencies.propertiesService.getPropertyCatalog(true);

  response.json({
    tool: "refresh_property_catalog",
    refreshed: true,
    propertyCount: propertyCatalog.length
  });
}
