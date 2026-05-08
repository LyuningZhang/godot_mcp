#!/usr/bin/env node
/**
 * Godot MCP CLI Entry Point
 *
 * Command-line interface for controlling Godot editor.
 * Connects to Godot plugin via WebSocket on ports 6510-6514.
 */

import { createCliApp } from './cli/index.js';

async function main() {
  const program = createCliApp();

  // Parse arguments and execute
  await program.parseAsync(process.argv);
}

main().catch((error) => {
  console.error(`Error: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
});