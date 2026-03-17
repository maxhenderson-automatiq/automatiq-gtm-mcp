export interface HubSpotSearchFilter {
  propertyName: string;
  operator: string;
  value?: string | number | boolean;
  values?: Array<string | number>;
  highValue?: string | number;
}

export interface HubSpotSearchResponse<TProperties extends Record<string, unknown>> {
  total?: number;
  results: Array<{
    id: string;
    properties: TProperties;
    createdAt?: string;
    updatedAt?: string;
    archived?: boolean;
  }>;
  paging?: {
    next?: {
      after: string;
    };
  };
}
