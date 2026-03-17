import type { PropertyCatalogItem } from "../../domain/types.js";
import { MemoryCache } from "../../infra/cache/cache.js";
import { env } from "../../infra/config/env.js";
import { HubSpotClient } from "./client.js";

interface HubSpotPropertiesResponse {
  results: Array<{
    name: string;
    label: string;
    type: string;
    fieldType: string;
    hubspotDefined?: boolean;
  }>;
}

export class HubSpotPropertiesService {
  private readonly cache = new MemoryCache<PropertyCatalogItem[]>(env.PROPERTY_CATALOG_TTL_MS, 10);

  constructor(private readonly client: HubSpotClient) {}

  async getPropertyCatalog(forceRefresh = false): Promise<PropertyCatalogItem[]> {
    const cacheKey = "contact-properties";
    if (!forceRefresh) {
      const cached = this.cache.get(cacheKey);
      if (cached) {
        return cached;
      }
    }

    const response = await this.client.request<HubSpotPropertiesResponse>("/crm/v3/properties/contacts");
    const properties = response.results.map((property) => ({
      name: property.name,
      label: property.label,
      type: property.type,
      fieldType: property.fieldType,
      hubspotDefined: property.hubspotDefined
    }));

    this.cache.set(cacheKey, properties);
    return properties;
  }

  clear(): void {
    this.cache.clear();
  }
}
