import type { ContactFilter } from "../../domain/types.js";
import { env } from "../../infra/config/env.js";
import { HubSpotClient } from "./client.js";
import type { HubSpotSearchFilter, HubSpotSearchResponse } from "./types.js";

export interface ContactRecord {
  id: string;
  properties: Record<string, unknown>;
}

interface SearchContactsOptions {
  filters: ContactFilter[];
  properties: string[];
  limit: number;
  sort?: {
    propertyName: string;
    direction: "ASCENDING" | "DESCENDING";
  };
}

export class HubSpotContactsService {
  constructor(private readonly client: HubSpotClient) {}

  async searchContacts(options: SearchContactsOptions): Promise<{ records: ContactRecord[]; capped: boolean }> {
    const records: ContactRecord[] = [];
    let after: string | undefined;
    let capped = false;

    do {
      const remaining = Math.min(options.limit - records.length, 100);
      if (remaining <= 0) {
        break;
      }

      const response = await this.client.request<HubSpotSearchResponse<Record<string, unknown>>>(
        "/crm/v3/objects/contacts/search",
        {
          method: "POST",
          body: {
            filterGroups: [
              {
                filters: options.filters.map((filter) => this.toHubSpotFilter(filter))
              }
            ],
            properties: options.properties,
            limit: remaining,
            sorts: options.sort ? [`${options.sort.direction === "DESCENDING" ? "-" : ""}${options.sort.propertyName}`] : undefined,
            after
          }
        }
      );

      records.push(
        ...response.results.map((result) => ({
          id: result.id,
          properties: result.properties
        }))
      );

      after = response.paging?.next?.after;
      if (records.length >= env.MAX_RECORDS_SCANNED) {
        capped = true;
        break;
      }
    } while (after && records.length < options.limit);

    return {
      records,
      capped
    };
  }

  async streamContacts(options: SearchContactsOptions): Promise<AsyncGenerator<ContactRecord, void, undefined>> {
    const result = await this.searchContacts({
      ...options,
      limit: Math.min(options.limit, env.MAX_RECORDS_SCANNED)
    });

    async function* iterate(records: ContactRecord[]): AsyncGenerator<ContactRecord, void, undefined> {
      for (const record of records) {
        yield record;
      }
    }

    return iterate(result.records);
  }

  normalizeHubSpotValue(property: string, value: unknown): unknown {
    if (value === null || value === undefined || value === "") {
      return null;
    }

    if (property === "createdate" && typeof value === "string") {
      return new Date(value).toISOString();
    }

    return value;
  }

  private toHubSpotFilter(filter: ContactFilter): HubSpotSearchFilter {
    if (filter.operator === "IN") {
      return {
        propertyName: filter.field,
        operator: filter.operator,
        values: Array.isArray(filter.value) ? filter.value : [String(filter.value)]
      };
    }

    if (filter.operator === "BETWEEN") {
      const values = Array.isArray(filter.value) ? filter.value : [];
      return {
        propertyName: filter.field,
        operator: filter.operator,
        value: values[0],
        highValue: values[1]
      };
    }

    return {
      propertyName: filter.field,
      operator: filter.operator,
      value: Array.isArray(filter.value) ? filter.value[0] : filter.value
    };
  }
}
