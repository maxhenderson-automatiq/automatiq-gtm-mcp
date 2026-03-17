import type { Request, Response } from "express";

import { formatMetricResponse } from "../../domain/formatting/responseFormatter.js";
import { computeMetric } from "../../domain/metrics/metricEngine.js";
import { getContactMetricInputSchema } from "../../domain/planner/validators.js";
import type { QueryPlanner } from "../../domain/planner/queryPlanner.js";
import type { HubSpotContactsService } from "../../services/hubspot/contacts.js";
import type { HubSpotOwnersService } from "../../services/hubspot/owners.js";

export async function getContactMetricTool(
  request: Request,
  response: Response,
  dependencies: {
    planner: QueryPlanner;
    contactsService: HubSpotContactsService;
    ownersService: HubSpotOwnersService;
  }
) {
  const input = getContactMetricInputSchema.parse(request.body ?? {});
  const plan = dependencies.planner.planMetric(input);
  const result = await dependencies.contactsService.searchContacts({
    filters: plan.hubspotFilters,
    properties: plan.properties,
    limit: plan.limit
  });

  const rows = result.records.map((record) => record.properties);
  const metricResult = computeMetric({
    rows,
    aggregation: plan.metric!.aggregation,
    property: plan.metric?.property,
    groupByProperty: plan.groupBy?.property
  });

  const ownerMap = plan.groupBy?.property === "hubspot_owner_id" ? await dependencies.ownersService.getOwnerMap() : {};
  const groupedValues = metricResult.grouped?.map((item) => ({
    key: ownerMap[item.key] ?? item.key,
    rawValue: item.rawValue,
    value: item.rawValue
  }));

  response.json(
    formatMetricResponse({
      metricLabel: plan.metric!.label,
      aggregation: plan.metric!.aggregation,
      format: plan.metric!.format,
      value: metricResult.value,
      rowsScanned: result.records.length,
      dateRange: plan.dateRange,
      appliedFilters: plan.hubspotFilters,
      groupBy: plan.groupBy?.dimensionName,
      groupedValues,
      capped: result.capped
    })
  );
}
