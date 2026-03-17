import test from "node:test";
import assert from "node:assert/strict";

import { extractMcpCredential } from "../dist/infra/auth/mcpAuth.js";

test("extractMcpCredential prefers bearer auth", () => {
  const credential = extractMcpCredential({
    headers: {
      authorization: "Bearer shared-secret",
      "x-api-key": "secondary-secret"
    },
    query: {}
  });

  assert.equal(credential, "shared-secret");
});

test("extractMcpCredential falls back to x-api-key and query params", () => {
  assert.equal(
    extractMcpCredential({
      headers: {
        authorization: undefined,
        "x-api-key": "header-secret"
      },
      query: {}
    }),
    "header-secret"
  );

  assert.equal(
    extractMcpCredential({
      headers: {
        authorization: undefined,
        "x-api-key": undefined
      },
      query: {
        apiKey: "query-secret"
      }
    }),
    "query-secret"
  );
});
