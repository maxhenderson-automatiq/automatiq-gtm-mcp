export type ObjectType = "contact";

export type Aggregation = "count" | "sum" | "avg" | "min" | "max";

export type ValueFormat = "integer" | "number" | "currency" | "string" | "date";

export type FilterOperator =
  | "EQ"
  | "NEQ"
  | "GT"
  | "GTE"
  | "LT"
  | "LTE"
  | "IN"
  | "CONTAINS_TOKEN"
  | "BETWEEN";

export interface MetricDefinition {
  object: ObjectType;
  property?: string;
  label: string;
  format: ValueFormat;
  allowedAggregations?: Aggregation[];
  fixedAggregation?: Aggregation;
  defaultDateProperty: string;
}

export interface DimensionDefinition {
  object: ObjectType;
  property: string;
  label: string;
  type: "string" | "date" | "number" | "derived";
  filterable: boolean;
  groupable: boolean;
}

export interface DateRange {
  from: string;
  to: string;
  label?: string;
}

export interface ContactFilter {
  field: string;
  operator: FilterOperator;
  value: string | number | boolean | Array<string | number>;
}

export interface SearchContactsInput {
  filters?: ContactFilter[];
  properties?: string[];
  sort?: {
    field: string;
    direction: "ASC" | "DESC";
  };
  limit?: number;
  dateRange?: DateRange;
}

export interface GetContactMetricInput {
  metricName: string;
  aggregation?: Aggregation;
  dateField?: string;
  dateRange?: DateRange;
  filters?: ContactFilter[];
  groupBy?: string;
}

export interface PropertyCatalogItem {
  name: string;
  label: string;
  type: string;
  fieldType: string;
  hubspotDefined?: boolean;
}

export interface PlannedQuery {
  object: ObjectType;
  dateProperty: string;
  dateRange: DateRange;
  properties: string[];
  hubspotFilters: ContactFilter[];
  limit: number;
  sort?: {
    propertyName: string;
    direction: "ASCENDING" | "DESCENDING";
  };
  metric?: {
    name: string;
    property?: string;
    label: string;
    aggregation: Aggregation;
    format: ValueFormat;
  };
  groupBy?: {
    dimensionName: string;
    property: string;
  };
}
