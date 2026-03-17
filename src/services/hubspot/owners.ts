import { MemoryCache } from "../../infra/cache/cache.js";
import { env } from "../../infra/config/env.js";
import { HubSpotClient } from "./client.js";

interface HubSpotOwnersResponse {
  results: Array<{
    id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  }>;
}

export class HubSpotOwnersService {
  private readonly cache = new MemoryCache<Record<string, string>>(env.PROPERTY_CATALOG_TTL_MS, 5);

  constructor(private readonly client: HubSpotClient) {}

  async getOwnerMap(): Promise<Record<string, string>> {
    const cacheKey = "owners";
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const response = await this.client.request<HubSpotOwnersResponse>("/crm/v3/owners");
    const ownerMap = Object.fromEntries(
      response.results.map((owner) => [
        owner.id,
        [owner.firstName, owner.lastName].filter(Boolean).join(" ").trim() || owner.email || owner.id
      ])
    );

    this.cache.set(cacheKey, ownerMap);
    return ownerMap;
  }
}
