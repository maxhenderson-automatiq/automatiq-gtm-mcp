# Automatiq HubSpot MCP

Read-only HubSpot contact reporting exposed as a hosted MCP server for Claude Desktop, Claude.ai remote integrations, and other MCP clients that support Streamable HTTP.

## What this repo includes

- A Railway-friendly TypeScript service
- A real MCP Streamable HTTP endpoint at `POST /mcp`
- Four v1 tools:
  - `search_contacts`
  - `get_contact_metric`
  - `describe_contact_schema`
  - `refresh_property_catalog`
- A semantic registry for business fields, aliases, and metrics
- A read-only HubSpot service wrapper with pagination, retries, and metadata caching

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example env file and fill in the secrets:

   ```bash
   cp .env.example .env
   ```

3. Run the server:

   ```bash
   npm run dev
   ```

4. Validate the project:

   ```bash
   npm run check
   npm run test
   npm run build
   ```

## Railway deployment

Set these environment variables in Railway:

- `HUBSPOT_PRIVATE_APP_TOKEN`
- `MCP_SHARED_SECRET`
- `LOG_LEVEL` (optional)

After deploy, your MCP endpoint will be:

```text
https://<your-railway-domain>/mcp
```

## Team install guidance

Preferred auth:

- `Authorization: Bearer <MCP_SHARED_SECRET>`

Fallback auth:

- `X-API-Key: <MCP_SHARED_SECRET>`
- `https://<your-railway-domain>/mcp?apiKey=<MCP_SHARED_SECRET>`

Header-based auth is preferred because it avoids putting the shared secret in the URL.

## Service endpoints

- `GET /health`
- `POST /mcp`

`GET /mcp` returns `405 Method Not Allowed` because this server is exposed as a stateless Streamable HTTP MCP endpoint.

## Design notes

- The semantic layer lives in [config/metrics.yaml](/Users/mxwellhenderson/dev/automatiq-gtm-mcp/config/metrics.yaml), [config/dimensions.yaml](/Users/mxwellhenderson/dev/automatiq-gtm-mcp/config/dimensions.yaml), and [config/aliases.yaml](/Users/mxwellhenderson/dev/automatiq-gtm-mcp/config/aliases.yaml)
- HubSpot API logic is isolated under [src/services/hubspot](/Users/mxwellhenderson/dev/automatiq-gtm-mcp/src/services/hubspot)
- MCP execution and transport live under [src/mcp](/Users/mxwellhenderson/dev/automatiq-gtm-mcp/src/mcp)

## Current assumptions

- Contacts are the only supported object in v1
- `createdate` is the default created date field
- `datateam_estimated_gov` is the canonical GOV property
- Grouped metrics are computed server-side after bounded contact retrieval
