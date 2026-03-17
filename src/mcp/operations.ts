import { formatMetricResponse } from "../domain/formatting/responseFormatter.js";
import { computeMetric } from "../domain/metrics/metricEngine.js";
import { getContactMetricInputSchema, searchContactsInputSchema } from "../domain/planner/validators.js";
import type { AppDependencies } from "../app/createDependencies.js";

export async function executeSearchContacts(input: unknown, dependencies: AppDependencies) {
  const parsedInput = searchContactsInputSchema.parse(input ?? {});
  const plan = dependencies.planner.planSearch(parsedInput);
  const result = await dependencies.contactsService.searchContacts({
    filters: plan.hubspotFilters,
    properties: plan.properties,
    limit: plan.limit,
    sort: plan.sort
  });

  return {
    tool: "search_contacts",
    records: result.records.map((record) => ({
      id: record.id,
      properties: record.properties
    })),
    limit: plan.limit,
    filters: plan.hubspotFilters,
    warnings: result.capped ? ["The configured scan cap was reached, so only partial results are shown."] : []
  };
}

export async function executeGetContactMetric(input: unknown, dependencies: AppDependencies) {
  const parsedInput = getContactMetricInputSchema.parse(input ?? {});
  const plan = dependencies.planner.planMetric(parsedInput);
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

  return formatMetricResponse({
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
  });
}

export async function executeDescribeContactSchema(dependencies: AppDependencies) {
  const propertyCatalog = await dependencies.propertiesService.getPropertyCatalog();

  return {
    tool: "describe_contact_schema",
    approved: dependencies.registry.describe(),
    propertyCatalog
  };
}

export async function executeRefreshPropertyCatalog(dependencies: AppDependencies) {
  const propertyCatalog = await dependencies.propertiesService.getPropertyCatalog(true);

  return {
    tool: "refresh_property_catalog",
    refreshed: true,
    propertyCount: propertyCatalog.length
  };
}
