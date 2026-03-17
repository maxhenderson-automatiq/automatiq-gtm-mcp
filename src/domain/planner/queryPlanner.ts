import { env } from "../../infra/config/env.js";
import type {
  ContactFilter,
  GetContactMetricInput,
  PlannedQuery,
  SearchContactsInput
} from "../types.js";
import { SchemaRegistry } from "../schema/registry.js";
import { defaultRecentDateRange } from "./dateRanges.js";

export class QueryPlanner {
  constructor(private readonly registry: SchemaRegistry) {}

  planSearch(input: SearchContactsInput): PlannedQuery {
    const dateRange = input.dateRange ?? defaultRecentDateRange(env.DEFAULT_LOOKBACK_DAYS);
    const properties = this.resolveSearchProperties(input.properties);

    return {
      object: "contact",
      dateProperty: "createdate",
      dateRange,
      properties,
      hubspotFilters: this.buildFilters(input.filters ?? [], "createdate", dateRange),
      limit: Math.min(input.limit ?? env.MAX_SEARCH_RESULTS, env.MAX_SEARCH_RESULTS),
      sort: input.sort
        ? {
            propertyName: this.resolveProperty(input.sort.field),
            direction: input.sort.direction === "ASC" ? "ASCENDING" : "DESCENDING"
          }
        : undefined
    };
  }

  planMetric(input: GetContactMetricInput): PlannedQuery {
    const metricName = this.registry.resolveAlias(input.metricName);
    const metric = this.registry.resolveMetric(metricName);

    if (!metric) {
      throw new Error(`Unsupported metric: ${input.metricName}`);
    }

    const aggregation = metric.fixedAggregation ?? input.aggregation ?? metric.allowedAggregations?.[0];
    if (!aggregation) {
      throw new Error(`No aggregation available for metric: ${input.metricName}`);
    }

    if (metric.allowedAggregations && !metric.allowedAggregations.includes(aggregation)) {
      throw new Error(`Aggregation ${aggregation} is not allowed for metric ${input.metricName}`);
    }

    const dateProperty = input.dateField
      ? this.resolveProperty(input.dateField)
      : metric.defaultDateProperty;
    const dateRange = input.dateRange ?? defaultRecentDateRange(env.DEFAULT_LOOKBACK_DAYS);
    const properties = new Set<string>([dateProperty]);

    if (metric.property) {
      properties.add(metric.property);
    }

    let groupBy: PlannedQuery["groupBy"];
    if (input.groupBy) {
      const dimension = this.registry.resolveDimension(input.groupBy);
      if (!dimension || !dimension.groupable) {
        throw new Error(`Unsupported groupBy dimension: ${input.groupBy}`);
      }
      groupBy = {
        dimensionName: this.registry.resolveAlias(input.groupBy),
        property: dimension.property
      };
      properties.add(dimension.property);
    }

    for (const filter of input.filters ?? []) {
      properties.add(this.resolveProperty(filter.field));
    }

    return {
      object: "contact",
      dateProperty,
      dateRange,
      properties: Array.from(properties),
      hubspotFilters: this.buildFilters(input.filters ?? [], dateProperty, dateRange),
      limit: env.MAX_RECORDS_SCANNED,
      metric: {
        name: metricName,
        property: metric.property,
        label: metric.label,
        aggregation,
        format: metric.format
      },
      groupBy
    };
  }

  private resolveSearchProperties(requestedProperties?: string[]): string[] {
    const defaultProperties = ["firstname", "lastname", "email", "createdate", "hubspot_owner_id"];
    const safeProperties = new Set(defaultProperties);

    for (const property of requestedProperties ?? []) {
      safeProperties.add(this.resolveApprovedProperty(property));
    }

    return Array.from(safeProperties);
  }

  private buildFilters(filters: ContactFilter[], dateProperty: string, dateRange: { from: string; to: string }): ContactFilter[] {
    const resolved = filters.map((filter) => this.resolveApprovedFilter(filter));

    resolved.push({
      field: dateProperty,
      operator: "BETWEEN",
      value: [Date.parse(dateRange.from), Date.parse(dateRange.to)]
    });

    return resolved;
  }

  private resolveProperty(fieldOrAlias: string): string {
    const dimension = this.registry.resolveDimension(fieldOrAlias);
    if (dimension) {
      return dimension.property;
    }

    return this.registry.resolveAlias(fieldOrAlias);
  }

  private resolveApprovedProperty(fieldOrAlias: string): string {
    const dimension = this.registry.resolveDimension(fieldOrAlias);
    if (!dimension) {
      throw new Error(`Unsupported property: ${fieldOrAlias}`);
    }

    return dimension.property;
  }

  private resolveApprovedFilter(filter: ContactFilter): ContactFilter {
    const dimension = this.registry.resolveDimension(filter.field);
    if (!dimension || !dimension.filterable) {
      throw new Error(`Unsupported filter field: ${filter.field}`);
    }

    if (this.registry.resolveAlias(filter.field) === "email_domain") {
      return {
        field: "email",
        operator: "CONTAINS_TOKEN",
        value: String(Array.isArray(filter.value) ? filter.value[0] : filter.value).replace(/^@/, "")
      };
    }

    return {
      ...filter,
      field: dimension.property
    };
  }
}
