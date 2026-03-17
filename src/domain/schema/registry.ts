import fs from "node:fs";
import path from "node:path";

import YAML from "yaml";

import type { DimensionDefinition, MetricDefinition } from "../types.js";

interface MetricsFile {
  metrics: Record<string, MetricDefinition>;
}

interface DimensionsFile {
  dimensions: Record<string, DimensionDefinition>;
}

interface AliasesFile {
  aliases: Record<string, string>;
}

export class SchemaRegistry {
  readonly metrics: Record<string, MetricDefinition>;
  readonly dimensions: Record<string, DimensionDefinition>;
  readonly aliases: Record<string, string>;

  constructor(rootDir: string) {
    this.metrics = this.readYaml<MetricsFile>(rootDir, "metrics.yaml").metrics;
    this.dimensions = this.readYaml<DimensionsFile>(rootDir, "dimensions.yaml").dimensions;
    this.aliases = this.readYaml<AliasesFile>(rootDir, "aliases.yaml").aliases;
  }

  resolveMetric(name: string): MetricDefinition | undefined {
    return this.metrics[this.normalizeAlias(name)];
  }

  resolveDimension(name: string): DimensionDefinition | undefined {
    return this.dimensions[this.normalizeAlias(name)];
  }

  resolveAlias(name: string): string {
    return this.normalizeAlias(name);
  }

  describe(): {
    metrics: Record<string, MetricDefinition>;
    dimensions: Record<string, DimensionDefinition>;
    aliases: Record<string, string>;
  } {
    return {
      metrics: this.metrics,
      dimensions: this.dimensions,
      aliases: this.aliases
    };
  }

  private normalizeAlias(name: string): string {
    const normalized = name.trim().toLowerCase();
    return this.aliases[normalized] ?? normalized;
  }

  private readYaml<T>(rootDir: string, fileName: string): T {
    const filePath = path.join(rootDir, fileName);
    const contents = fs.readFileSync(filePath, "utf8");
    return YAML.parse(contents) as T;
  }
}
