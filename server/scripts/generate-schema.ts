import { writeFileSync } from 'fs';
import { join } from 'path';
import { getAllTools } from '../src/tools/index.js';
import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';

interface ToolParamSchema {
  required: string[];
  properties: Record<string, { type: string; default?: unknown }>;
}

function extractParamInfo(schema: z.ZodTypeAny): ToolParamSchema {
  const jsonSchema = zodToJsonSchema(schema, { target: 'openApi3' }) as Record<string, unknown>;
  const required: string[] = (jsonSchema.required as string[]) ?? [];
  const properties: Record<string, { type: string; default?: unknown }> = {};

  if (jsonSchema.properties) {
    for (const [key, prop] of Object.entries(jsonSchema.properties as Record<string, Record<string, unknown>>)) {
      properties[key] = {
        type: (prop.type as string) ?? 'string',
      };
      if (prop.default !== undefined) {
        properties[key].default = prop.default;
      }
    }
  }

  return { required, properties };
}

function main() {
  const tools = getAllTools();
  const registry: Record<string, ToolParamSchema> = {};

  for (const tool of tools) {
    try {
      registry[tool.name] = extractParamInfo(tool.inputSchema);
    } catch {
      registry[tool.name] = { required: [], properties: {} };
    }
  }

  const outputPath = join(process.cwd(), '..', 'addons', 'godot_mcp', 'tool_schema_registry.json');
  writeFileSync(outputPath, JSON.stringify(registry, null, '\t'), 'utf-8');
  console.error(`[Schema] Generated schema registry for ${Object.keys(registry).length} tools → ${outputPath}`);
}

main();
