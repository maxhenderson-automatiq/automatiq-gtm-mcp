import type { Request, Response } from "express";

import { searchContactsInputSchema } from "../../domain/planner/validators.js";
import type { QueryPlanner } from "../../domain/planner/queryPlanner.js";
import type { HubSpotContactsService } from "../../services/hubspot/contacts.js";

export async function searchContactsTool(
  request: Request,
  response: Response,
  dependencies: {
    planner: QueryPlanner;
    contactsService: HubSpotContactsService;
  }
) {
  const input = searchContactsInputSchema.parse(request.body ?? {});
  const plan = dependencies.planner.planSearch(input);
  const result = await dependencies.contactsService.searchContacts({
    filters: plan.hubspotFilters,
    properties: plan.properties,
    limit: plan.limit,
    sort: plan.sort
  });

  response.json({
    tool: "search_contacts",
    records: result.records.map((record) => ({
      id: record.id,
      properties: record.properties
    })),
    limit: plan.limit,
    filters: plan.hubspotFilters,
    warnings: result.capped ? ["The configured scan cap was reached, so only partial results are shown."] : []
  });
}
