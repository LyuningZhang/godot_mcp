#!/usr/bin/env node
/**
 * Godot MCP Server Entry Point
 *
 * This is the MCP server that AI clients (Claude Code, Cursor, etc.) connect to.
 * It listens on WebSocket port 6505-6509 for Godot plugin connections.
 */

import { createMcpServer } from './core/mcp-server.js';

async function main() {
  try {
    const server = await createMcpServer();

    // Log startup info
    console.error(`[MCP] Server started successfully`);
    console.error(`[MCP] WebSocket port: ${server.getPort()}`);
    console.error(`[MCP] Waiting for Godot plugin connection...`);

    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.error(`[MCP] Received SIGINT, shutting down...`);
      server.stop();
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      console.error(`[MCP] Received SIGTERM, shutting down...`);
      server.stop();
      process.exit(0);
    });

  } catch (error) {
    console.error(`[MCP] Failed to start server:`, error);
    process.exit(1);
  }
}

main();