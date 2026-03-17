import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";

import { QueryPlanner } from "../dist/domain/planner/queryPlanner.js";
import { SchemaRegistry } from "../dist/domain/schema/registry.js";

const registry = new SchemaRegistry(path.resolve(process.cwd(), "config"));
const planner = new QueryPlanner(registry);

test("planSearch resolves approved properties and applies a default date filter", () => {
  const plan = planner.planSearch({
    properties: ["owner", "campaign"],
    limit: 999
  });

  assert.equal(plan.limit, 100);
  assert.ok(plan.properties.includes("hubspot_owner_id"));
  assert.ok(plan.properties.includes("datateam_lysted_utm_campaign"));
  assert.ok(plan.hubspotFilters.some((filter) => filter.field === "createdate" && filter.operator === "BETWEEN"));
});

test("planMetric resolves aliases and groupBy dimensions", () => {
  const plan = planner.planMetric({
    metricName: "gross order value",
    aggregation: "sum",
    groupBy: "owner"
  });

  assert.equal(plan.metric?.name, "gov");
  assert.equal(plan.metric?.property, "datateam_estimated_gov");
  assert.equal(plan.groupBy?.property, "hubspot_owner_id");
  assert.ok(plan.properties.includes("datateam_estimated_gov"));
});

test("planSearch rejects unsupported requested properties", () => {
  assert.throws(() => planner.planSearch({ properties: ["lifecyclestage"] }), /Unsupported property/);
});
