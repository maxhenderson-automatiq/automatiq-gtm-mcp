import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { Request, Response } from "express";
import { z } from "zod/v4";

import type { AppDependencies } from "../app/createDependencies.js";
import { getContactMetricInputSchema, searchContactsInputSchema } from "../domain/planner/validators.js";
import { logger } from "../infra/logging/logger.js";
import {
  executeDescribeContactSchema,
  executeGetContactMetric,
  executeRefreshPropertyCatalog,
  executeSearchContacts
} from "./operations.js";

const textBlock = (text: string) => ({
  type: "text" as const,
  text
});

function summarizeSearchResult(result: Awaited<ReturnType<typeof executeSearchContacts>>): string {
  const warningSuffix = result.warnings.length > 0 ? ` Warning: ${result.warnings.join(" ")}` : "";
  return `Found ${result.records.length} contacts.${warningSuffix}`;
}

function summarizeMetricResult(result: Awaited<ReturnType<typeof executeGetContactMetric>>): string {
  const groupSuffix = result.groupBy ? ` Grouped by ${result.groupBy}.` : "";
  const warningSuffix = result.warnings.length > 0 ? ` Warning: ${result.warnings.join(" ")}` : "";
  return `${result.metric}: ${result.value}.${groupSuffix}${warningSuffix}`.trim();
}

function summarizeSchemaResult(result: Awaited<ReturnType<typeof executeDescribeContactSchema>>): string {
  return `Schema includes ${Object.keys(result.approved.metrics).length} metrics, ${Object.keys(result.approved.dimensions).length} dimensions, and ${result.propertyCatalog.length} HubSpot properties.`;
}

function summarizeRefreshResult(result: Awaited<ReturnType<typeof executeRefreshPropertyCatalog>>): string {
  return `Refreshed the contact property catalog. ${result.propertyCount} properties are available.`;
}

function getServer(dependencies: AppDependencies): McpServer {
  const server = new McpServer(
    {
      name: "automatiq-hubspot-mcp",
      version: "0.1.0"
    },
    {
      capabilities: {
        logging: {}
      },
      instructions:
        "This server provides read-only HubSpot contact reporting for the Automatiq GTM team. Prefer describe_contact_schema when you need field discovery, use search_contacts for raw contact lookups, and use get_contact_metric for bounded aggregations."
    }
  );

  server.registerTool(
    "search_contacts",
    {
      description: "Search HubSpot contacts with approved filters and a bounded result set.",
      inputSchema: searchContactsInputSchema
    },
    async (args) => {
      const result = await executeSearchContacts(args, dependencies);
      return {
        content: [textBlock(summarizeSearchResult(result))],
        structuredContent: result
      };
    }
  );

  server.registerTool(
    "get_contact_metric",
    {
      description: "Calculate a bounded read-only contact metric from HubSpot data.",
      inputSchema: getContactMetricInputSchema
    },
    async (args) => {
      const result = await executeGetContactMetric(args, dependencies);
      return {
        content: [textBlock(summarizeMetricResult(result))],
        structuredContent: result
      };
    }
  );

  server.registerTool(
    "describe_contact_schema",
    {
      description: "Describe the approved business schema and the current HubSpot contact property catalog.",
      inputSchema: z.object({}).optional()
    },
    async () => {
      const result = await executeDescribeContactSchema(dependencies);
      return {
        content: [textBlock(summarizeSchemaResult(result))],
        structuredContent: result
      };
    }
  );

  server.registerTool(
    "refresh_property_catalog",
    {
      description: "Refresh the cached HubSpot contact property catalog.",
      inputSchema: z.object({}).optional()
    },
    async () => {
      const result = await executeRefreshPropertyCatalog(dependencies);
      return {
        content: [textBlock(summarizeRefreshResult(result))],
        structuredContent: result
      };
    }
  );

  return server;
}

export async function handleMcpRequest(request: Request, response: Response, dependencies: AppDependencies) {
  const server = getServer(dependencies);
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(request, response, request.body);
  } catch (error) {
    logger.error({ err: error }, "Failed to handle MCP request");

    if (!response.headersSent) {
      response.status(500).json({
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message: "Internal server error"
        },
        id: null
      });
    }
  } finally {
    await transport.close();
    await server.close();
  }
}
