import type { NextFunction, Request, Response } from "express";

import { env } from "../config/env.js";

function readBearerToken(headerValue?: string): string | undefined {
  if (!headerValue) {
    return undefined;
  }

  const [scheme, token] = headerValue.split(/\s+/, 2);
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return undefined;
  }

  return token;
}

export function extractMcpCredential(request: Pick<Request, "headers" | "query">): string | undefined {
  const bearerToken = readBearerToken(request.headers.authorization);
  if (bearerToken) {
    return bearerToken;
  }

  const apiKeyHeader = request.headers["x-api-key"];
  if (typeof apiKeyHeader === "string" && apiKeyHeader.length > 0) {
    return apiKeyHeader;
  }

  const apiKeyQuery = request.query.apiKey;
  if (typeof apiKeyQuery === "string" && apiKeyQuery.length > 0) {
    return apiKeyQuery;
  }

  return undefined;
}

export function requireMcpAuth(request: Request, response: Response, next: NextFunction): void {
  if (!env.MCP_SHARED_SECRET) {
    next();
    return;
  }

  const credential = extractMcpCredential(request);
  if (credential === env.MCP_SHARED_SECRET) {
    next();
    return;
  }

  response.status(401).json({
    error: "Unauthorized"
  });
}
