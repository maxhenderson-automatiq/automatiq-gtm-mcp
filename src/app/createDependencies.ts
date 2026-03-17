import path from "node:path";

import { QueryPlanner } from "../domain/planner/queryPlanner.js";
import { SchemaRegistry } from "../domain/schema/registry.js";
import { HubSpotClient } from "../services/hubspot/client.js";
import { HubSpotContactsService } from "../services/hubspot/contacts.js";
import { HubSpotOwnersService } from "../services/hubspot/owners.js";
import { HubSpotPropertiesService } from "../services/hubspot/properties.js";

export interface AppDependencies {
  registry: SchemaRegistry;
  planner: QueryPlanner;
  client: HubSpotClient;
  contactsService: HubSpotContactsService;
  propertiesService: HubSpotPropertiesService;
  ownersService: HubSpotOwnersService;
}

export function createDependencies(): AppDependencies {
  const configDir = path.resolve(process.cwd(), "config");
  const registry = new SchemaRegistry(configDir);
  const planner = new QueryPlanner(registry);
  const client = new HubSpotClient();
  const contactsService = new HubSpotContactsService(client);
  const propertiesService = new HubSpotPropertiesService(client);
  const ownersService = new HubSpotOwnersService(client);

  return {
    registry,
    planner,
    client,
    contactsService,
    propertiesService,
    ownersService
  };
}
