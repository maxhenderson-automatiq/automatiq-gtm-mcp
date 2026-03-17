import { env } from "../../infra/config/env.js";

interface RequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
}

export class HubSpotClient {
  constructor(
    private readonly token = env.HUBSPOT_PRIVATE_APP_TOKEN,
    private readonly baseUrl = env.HUBSPOT_BASE_URL
  ) {}

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    if (!this.token) {
      throw new Error("HUBSPOT_PRIVATE_APP_TOKEN is required for HubSpot requests.");
    }

    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const response = await fetch(`${this.baseUrl}${path}`, {
          method: options.method ?? "GET",
          headers: {
            Authorization: `Bearer ${this.token}`,
            "Content-Type": "application/json"
          },
          body: options.body ? JSON.stringify(options.body) : undefined
        });

        if (response.status === 429 && attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt));
          continue;
        }

        if (!response.ok) {
          throw new Error(`HubSpot request failed with status ${response.status}: ${await response.text()}`);
        }

        return (await response.json()) as T;
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError instanceof Error ? lastError : new Error("Unknown HubSpot request error");
  }
}
