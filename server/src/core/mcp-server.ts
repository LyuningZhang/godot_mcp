import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { GodotWebSocketServer, createWebSocketServer } from './websocket-server.js';
import { getAllTools } from '../tools/index.js';
import { JsonRpcErrorCodes } from './json-rpc.js';

/**
 * MCP Server for Godot MCP
 *
 * This server:
 * 1. Accepts MCP requests via stdio (from AI clients like Claude Code)
 * 2. Maintains WebSocket connection to Godot plugin
 * 3. Forward tool calls to Godot and returns responses
 */
export class GodotMcpServer {
  private mcpServer: McpServer;
  private wsServer: GodotWebSocketServer;
  private serverName: string = 'godot-mcp';
  private serverVersion: string = '1.0.0';

  constructor() {
    this.wsServer = createWebSocketServer();
    this.mcpServer = new McpServer({
      name: this.serverName,
      version: this.serverVersion,
    });

    this.setupToolHandlers();
  }

  /**
   * Initialize and start the MCP server
   */
  async start(): Promise<void> {
    // Find available port for WebSocket
    const port = await this.wsServer.findAvailablePort('mcp');
    console.error(`[MCP] WebSocket server started on port ${port}`);

    // Set up auth token from environment
    const token = process.env.GODOT_MCP_TOKEN;
    if (token) {
      this.wsServer.setAuthToken(token);
      console.error(`[MCP] Auth token configured (${token.length} chars)`);
    }

    // Set up log emitter so Godot notifications become MCP log messages
    this.wsServer.setLogEmitter(async (level, data) => {
      try {
        await this.mcpServer.sendLoggingMessage({
          level: level as 'debug' | 'info' | 'notice' | 'warning' | 'error' | 'critical' | 'alert' | 'emergency',
          data,
          logger: 'godot-mcp',
        });
      } catch {
        // MCP transport might not be ready yet, fall back to stderr
        console.error(`[MCP Log] ${level}: ${data}`);
      }
    });

    // Set up command handler for requests FROM Godot
    this.wsServer.setCommandHandler(async (method, _params) => {
      // Handle requests from Godot (execute_editor_script results, etc.)
      console.error(`[MCP] Received request from Godot: ${method}`);
      return { handled: true };
    });

    // Start stdio transport
    const transport = new StdioServerTransport();
    await this.mcpServer.connect(transport);

    console.error(`[MCP] MCP Server started (${this.serverName} v${this.serverVersion})`);
  }

  /**
   * Stop the MCP server
   */
  stop(): void {
    this.wsServer.stop();
    console.error(`[MCP] MCP Server stopped`);
  }

  /**
   * Get the WebSocket server port
   */
  getPort(): number {
    return this.wsServer.getPort();
  }

  /**
   * Check if Godot plugin is connected
   */
  isConnected(): boolean {
    return this.wsServer.hasConnections();
  }

  /**
   * Set up all tool handlers
   */
  private setupToolHandlers(): void {
    const tools = getAllTools();

    for (const tool of tools) {
      // Extract raw Zod shape — MCP SDK expects Record<string, ZodTypeAny>
      const schemaShape = this.extractSchemaShape(tool.inputSchema);

      this.mcpServer.tool(
        tool.name,
        tool.description,
        schemaShape,
        async (params: Record<string, unknown>) => {
          return this.handleToolCall(tool.name, params);
        }
      );
    }

    console.error(`[MCP] Registered ${tools.length} tools`);
  }

  /**
   * Extract raw Zod shape from a Zod schema.
   * Handles: z.object() → returns .shape(), z.ZodEffects → unwrap and recurse,
   * z.ZodDefault/z.ZodOptional → unwrap inner, others → empty object.
   * Individual properties retain their types (z.union, z.enum, z.record, etc.)
   * so the MCP SDK can generate accurate JSON Schema for validation.
   */
  private extractSchemaShape(schema: unknown): Record<string, unknown> {
    if (!schema || typeof schema !== 'object') {
      return {};
    }

    const s = schema as Record<string, any>;
    const def = s._def;

    if (!def) {
      return {};
    }

    // z.object() → return the shape directly
    if (def.shape) {
      return def.shape();
    }

    // z.ZodEffects (refine, transform, pipe) → unwrap inner schema
    if (def.schema) {
      return this.extractSchemaShape(def.schema);
    }

    // z.ZodDefault, z.ZodOptional → unwrap inner type
    if (def.innerType) {
      return this.extractSchemaShape(def.innerType);
    }

    return {};
  }

  /**
   * Handle tool call from MCP client
   */
  private async handleToolCall(
    name: string,
    params: Record<string, unknown>
  ): Promise<{ content: Array<{ type: 'text'; text: string }> }> {
    try {
      // Verify this server instance is in MCP mode (not CLI)
      if (this.wsServer.getPortMode() !== 'mcp') {
        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              error: { code: -32603, message: 'This server is in CLI mode, not MCP mode' },
            }),
          }],
        };
      }

      // Check if Godot is connected
      if (!this.wsServer.hasConnections()) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                error: {
                  code: JsonRpcErrorCodes.GODOT_NOT_CONNECTED,
                  message: 'Godot plugin not connected',
                  data: { suggestion: 'Start Godot editor with MCP Pro plugin enabled' },
                },
              }),
            },
          ],
        };
      }

      // Forward to Godot via WebSocket
      const result = await this.wsServer.sendRequest(name, params);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result),
          },
        ],
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              error: {
                code: -32004,
                message: errorMessage,
              },
            }),
          },
        ],
      };
    }
  }
}

/**
 * Create and start MCP server
 */
export async function createMcpServer(): Promise<GodotMcpServer> {
  const server = new GodotMcpServer();
  await server.start();
  return server;
}