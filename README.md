# GTM Reporting Assistant

Contacts-first, read-only GTM reporting as a remote MCP server backed by HubSpot.

## What this repo includes

- A Railway-friendly TypeScript service
- A remote MCP server surface with four v1 tools
- A semantic registry for business fields, aliases, and metrics
- A read-only HubSpot service wrapper with pagination, retries, and metadata caching
- Guardrails for bounded scans, safe properties, and recent-window reporting

## V1 tools

- `search_contacts`
- `get_contact_metric`
- `describe_contact_schema`
- `refresh_property_catalog`

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy env vars and fill in your HubSpot private app token:

   ```bash
   cp .env.example .env
   ```

3. Run the server:

   ```bash
   npm run dev
   ```

The service starts an HTTP server suitable for Railway and exposes:

- `GET /health`
- `GET /mcp`
- `POST /mcp/search_contacts`
- `POST /mcp/get_contact_metric`
- `POST /mcp/describe_contact_schema`
- `POST /mcp/refresh_property_catalog`

## Design notes

- The semantic layer lives in [`config/metrics.yaml`](/Users/maxwell-coyle/Documents/dev/automatiq-gtm-mcp/config/metrics.yaml), [`config/dimensions.yaml`](/Users/maxwell-coyle/Documents/dev/automatiq-gtm-mcp/config/dimensions.yaml), and [`config/aliases.yaml`](/Users/maxwell-coyle/Documents/dev/automatiq-gtm-mcp/config/aliases.yaml)
- HubSpot-specific API logic is isolated under [`src/services/hubspot`](/Users/maxwell-coyle/Documents/dev/automatiq-gtm-mcp/src/services/hubspot)
- MCP tool definitions live under [`src/mcp/tools`](/Users/maxwell-coyle/Documents/dev/automatiq-gtm-mcp/src/mcp/tools)
- The HTTP adapter in [`src/mcp/router.ts`](/Users/maxwell-coyle/Documents/dev/automatiq-gtm-mcp/src/mcp/router.ts) is intentionally thin so you can swap in a stricter MCP transport later without rewriting the business logic

## Current assumptions

- Contacts are the only supported object in v1
- `createdate` is the default created date field
- `datateam_estimated_gov` is the canonical GOV property
- Grouped metrics are computed server-side after bounded contact retrieval

## Suggested next steps

- Add real owner lookup enrichment for friendlier grouped responses
- Add persisted cache storage if traffic grows beyond in-memory caching
- Add a Redshift-backed analytics service once HubSpot scan limits become restrictive
# automatiq-gtm-mcp
# automatiq-gtm-mcp
