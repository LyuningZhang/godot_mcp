import { WebSocketServer, WebSocket } from 'ws';
import {
  parseJsonRpc,
  isErrorResponse,
  isRequest,
  isSuccessResponse,
  isPingMessage,
  isPongMessage,
  createPongResponse,
  createSuccessResponse,
  JsonRpcRequest,
  JsonRpcResponse,
  JsonRpcErrorCodes,
} from './json-rpc.js';

/**
 * Port configuration (from websocket_server.gd)
 * - MCP ports: 6505-6509 (for AI clients)
 * - CLI ports: 6510-6514 (for CLI tool)
 */
export const PORT_CONFIG = {
  MCP_PORT_START: 6505,
  MCP_PORT_END: 6509,
  CLI_PORT_START: 6510,
  CLI_PORT_END: 6514,
  BUFFER_SIZE: 16 * 1024 * 1024, // 16MB
  HEARTBEAT_INTERVAL: 10000, // 10 seconds
  RECONNECT_INTERVAL: 3000, // 3 seconds (Godot side)
  AUTH_TIMEOUT: 5000,
};

export type PortMode = 'mcp' | 'cli';

/**
 * WebSocket connection state
 */
interface ConnectionState {
  ws: WebSocket;
  port: number;
  connectedAt: Date;
  lastActivity: Date;
  isAlive: boolean;
  authenticated: boolean;
}

/**
 * Pending request tracker
 */
interface PendingRequest {
  id: number | string | null;
  resolve: (result: unknown) => void;
  reject: (error: unknown) => void;
  timeout: NodeJS.Timeout;
}

/**
 * WebSocket Server for Godot MCP
 *
 * The Godot plugin acts as a WebSocket CLIENT that connects to this server.
 * This server listens on ports and handles JSON-RPC 2.0 messages.
 */
export class GodotWebSocketServer {
  private server: WebSocketServer | null = null;
  private port: number = 0;
  private portMode: PortMode = 'mcp';
  private connections: Map<WebSocket, ConnectionState> = new Map();
  private pendingRequests: Map<string, PendingRequest> = new Map();
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private commandHandler: ((method: string, params: Record<string, unknown>) => Promise<unknown>) | null = null;
  private requestTimeout: number = 30000; // 30 seconds default
  private requestIdCounter: number = 0; // Counter for generating unique request IDs
  private logEmitter: ((level: string, data: string) => void) | null = null;
  private notificationHandler: ((method: string, params: Record<string, unknown>) => void) | null = null;
  private authToken: string | null = null;

  /** Long-running operations that need extended timeouts (ms) */
  private static readonly LONG_OPERATION_TIMEOUTS: Record<string, number> = {
    play_scene: 60000,
    move_to: 45000,
    navigate_to: 30000,
    capture_frames: 45000,
    monitor_properties: 45000,
    watch_signals: 45000,
    start_recording: 120000,
    replay_recording: 120000,
    execute_game_script: 20000,
    execute_editor_script: 20000,
    export_project: 120000,
    bake_navigation_mesh: 60000,
    wait_for_game_event: 60000,
    wait_for_node: 30000,
  };

  /**
   * Set the command handler for processing JSON-RPC methods
   */
  setCommandHandler(handler: (method: string, params: Record<string, unknown>) => Promise<unknown>): void {
    this.commandHandler = handler;
  }

  /**
   * Set request timeout in milliseconds
   */
  setRequestTimeout(ms: number): void {
    this.requestTimeout = ms;
  }

  /**
   * Set the log emitter for forwarding Godot notifications as MCP log messages
   */
  setLogEmitter(emitter: (level: string, data: string) => void): void {
    this.logEmitter = emitter;
  }

  /**
   * Set the notification handler for Godot push events
   */
  setNotificationHandler(handler: (method: string, params: Record<string, unknown>) => void): void {
    this.notificationHandler = handler;
  }

  /**
   * Set the shared auth token for WebSocket connections.
   * When set, new connections must authenticate by sending an "auth" method
   * with matching token within AUTH_TIMEOUT milliseconds.
   * When null/undefined, authentication is disabled (backward compatible).
   */
  setAuthToken(token: string | null): void {
    this.authToken = token;
  }

  /**
   * Emit a log message via MCP logging (if emitter is set)
   */
  private emitLog(level: string, data: string): void {
    if (this.logEmitter) {
      try {
        this.logEmitter(level, `[Godot MCP] ${data}`);
      } catch {
        // Don't let log failures break the WebSocket handling
      }
    }
  }

  /**
   * Find an available port in the specified range
   */
  async findAvailablePort(mode: PortMode): Promise<number> {
    this.portMode = mode;
    const start = mode === 'mcp' ? PORT_CONFIG.MCP_PORT_START : PORT_CONFIG.CLI_PORT_START;
    const end = mode === 'mcp' ? PORT_CONFIG.MCP_PORT_END : PORT_CONFIG.CLI_PORT_END;

    for (let port = start; port <= end; port++) {
      try {
        await this.start(port);
        return port;
      } catch {
        // Port not available, try next
        continue;
      }
    }
    throw new Error(`No available port in range ${start}-${end}`);
  }

  /**
   * Start the WebSocket server on a specific port
   */
  async start(port: number): Promise<void> {
    if (this.server) {
      throw new Error('Server already running');
    }

    this.server = new WebSocketServer({
      port,
      maxPayload: PORT_CONFIG.BUFFER_SIZE,
    });

    this.port = port;

    this.server.on('connection', (ws: WebSocket) => {
      this.handleConnection(ws);
    });

    this.server.on('error', (error) => {
      console.error(`[MCP WebSocket] Server error on port ${port}:`, error.message);
    });

    // Start heartbeat timer
    this.startHeartbeat();

    console.error(`[MCP WebSocket] Server started on port ${port}`);
  }

  /**
   * Stop the WebSocket server
   */
  stop(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }

    // Close all connections
    for (const [ws] of this.connections) {
      ws.close(1000, 'Server shutting down');
    }
    this.connections.clear();

    // Clear pending requests
    for (const pending of this.pendingRequests.values()) {
      clearTimeout(pending.timeout);
      pending.reject(new Error('Server shutting down'));
    }
    this.pendingRequests.clear();

    if (this.server) {
      this.server.close();
      this.server = null;
    }

    console.error(`[MCP WebSocket] Server stopped on port ${this.port}`);
  }

  /**
   * Get the current port
   */
  getPort(): number {
    return this.port;
  }

  /**
   * Get the current port mode ('mcp' or 'cli')
   */
  getPortMode(): PortMode {
    return this.portMode;
  }

  /**
   * Get connection count
   */
  getConnectionCount(): number {
    return this.connections.size;
  }

  /**
   * Check if there are any connected clients
   */
  hasConnections(): boolean {
    return this.connections.size > 0;
  }

  /**
   * Handle a new WebSocket connection from Godot plugin
   */
  private handleConnection(ws: WebSocket): void {
    const state: ConnectionState = {
      ws,
      port: this.port,
      connectedAt: new Date(),
      lastActivity: new Date(),
      isAlive: true,
      authenticated: false,
    };

    this.connections.set(ws, state);

    // If there were pending requests from a disconnected session, log a warning
    // but let them time out naturally — the new Godot connection can keep serving
    // fresh requests while stale ones get proper timeout errors.
    if (this.pendingRequests.size > 0) {
      this.emitLog('warning',
        `Godot reconnected with ${this.pendingRequests.size} pending requests from previous session. These will time out naturally.`);
    }

    console.error(`[MCP WebSocket] New connection from Godot plugin (total: ${this.connections.size})`);

    ws.on('message', (data: Buffer) => {
      this.handleMessage(ws, data);
    });

    ws.on('close', () => {
      this.connections.delete(ws);
      console.error(`[MCP WebSocket] Connection closed (remaining: ${this.connections.size})`);
    });

    ws.on('error', (error) => {
      console.error(`[MCP WebSocket] Connection error:`, error.message);
      this.connections.delete(ws);
    });

    // Mark connection as alive on pong response
    ws.on('pong', () => {
      const connState = this.connections.get(ws);
      if (connState) {
        connState.isAlive = true;
        connState.lastActivity = new Date();
      }
    });

    // Auth timeout for connections that don't authenticate
    if (this.authToken) {
      setTimeout(() => {
        const st = this.connections.get(ws);
        if (st && !st.authenticated) {
          ws.close(4001, 'Authentication timeout');
          this.connections.delete(ws);
          console.error(`[MCP WebSocket] Connection closed: auth timeout`);
        }
      }, PORT_CONFIG.AUTH_TIMEOUT);
    }
  }

  /**
   * Handle incoming message from Godot plugin
   * Note: This is a RESPONSE from Godot to our previous request
   */
  private handleMessage(ws: WebSocket, data: Buffer): void {
    const text = data.toString('utf-8');
    const connState = this.connections.get(ws);
    if (connState) {
      connState.lastActivity = new Date();
    }

    try {
      const parsed = parseJsonRpc(text);

      // Auth check: if token required and connection not yet authenticated
      if (this.authToken && connState && !connState.authenticated) {
        // Only accept "auth" method before authentication
        if (isRequest(parsed) && parsed.method === 'auth') {
          const authParams = parsed.params as Record<string, unknown> ?? {};
          const token = authParams.token;
          if (token === this.authToken) {
            connState.authenticated = true;
            ws.send(JSON.stringify({
              jsonrpc: '2.0',
              id: parsed.id,
              result: { authenticated: true },
            }));
            console.error(`[MCP WebSocket] Client authenticated`);
          } else {
            ws.send(JSON.stringify({
              jsonrpc: '2.0',
              id: parsed.id,
              error: { code: -32001, message: 'Authentication failed: invalid token' },
            }));
            ws.close(4002, 'Authentication failed');
          }
        } else {
          // Non-auth message before authentication — reject
          ws.send(JSON.stringify({
            jsonrpc: '2.0',
            id: parsed.id ?? null,
            error: { code: -32001, message: 'Authentication required. Send auth method first with token.' },
          }));
        }
        return;
      }

      // Handle ping from Godot - send pong
      if (isRequest(parsed) && isPingMessage(parsed)) {
        ws.send(createPongResponse());
        return;
      }

      // Handle pong from Godot - ignore
      if (isRequest(parsed) && isPongMessage(parsed)) {
        return;
      }

      // Check if this is a notification FROM Godot (has method, no id)
      if (isRequest(parsed) && (parsed.id === null || parsed.id === undefined)) {
        this.handleNotificationFromGodot(parsed);
        return;
      }

      // Check if this is a response (has result or error)
      if (!isRequest(parsed) && parsed.id !== null && parsed.id !== undefined) {
        this.handleResponseFromGodot(parsed);
        return;
      }

      // This is a request FROM Godot (has method AND id)
      if (isRequest(parsed)) {
        this.handleRequestFromGodot(ws, parsed);
        return;
      }
    } catch (error) {
      console.error(`[MCP WebSocket] Message handling error:`, error);
    }
  }

  /**
   * Handle notification from Godot plugin (push events: dialog, errors, state changes)
   * JSON-RPC notifications have method but no id, and expect no response.
   */
  private handleNotificationFromGodot(notification: JsonRpcRequest): void {
    const { method, params } = notification;
    const safeParams = params ?? {};

    // Map common Godot notifications to log levels
    switch (method) {
      case 'editor.dialog_appeared':
        this.emitLog('warning', `Editor dialog: ${safeParams.title || 'unknown'} — ${safeParams.text || ''}`);
        break;
      case 'editor.dialog_dismissed':
        this.emitLog('info', `Dismissed dialog: ${safeParams.title || 'unknown'}`);
        break;
      case 'game.error_occurred':
        this.emitLog('error', `Runtime error(s): ${JSON.stringify(safeParams.errors || safeParams)}`);
        break;
      case 'game.resumed':
        this.emitLog('info', 'Debugger resumed — game continuing');
        break;
      case 'game.stopped':
        this.emitLog('info', 'Game stopped');
        break;
      case 'editor.state_changed':
        this.emitLog('debug', `Editor state: ${safeParams.previous || '?'} → ${safeParams.current || '?'}`);
        break;
      default:
        this.emitLog('debug', `Godot notification: ${method} ${JSON.stringify(safeParams)}`);
    }

    // Forward to custom notification handler if set
    if (this.notificationHandler) {
      try {
        this.notificationHandler(method, safeParams);
      } catch {
        // Don't let notification handler failures break the server
      }
    }
  }

  /**
   * Handle response from Godot plugin (matching our pending request)
   */
  private handleResponseFromGodot(response: JsonRpcResponse): void {
    const requestId = String(response.id);
    const pending = this.pendingRequests.get(requestId);

    if (!pending) {
      console.warn(`[MCP WebSocket] No pending request for id ${response.id}`);
      return;
    }

    clearTimeout(pending.timeout);
    this.pendingRequests.delete(requestId);

    // Handle error response
    if (isErrorResponse(response)) {
      pending.reject(response.error);
      return;
    }

    // Handle success response
    if (isSuccessResponse(response)) {
      pending.resolve(response.result);
      return;
    }

    // Fallback
    pending.resolve({});
  }

  /**
   * Handle request FROM Godot plugin (execute_editor_script, etc.)
   */
  private async handleRequestFromGodot(ws: WebSocket, request: JsonRpcRequest): Promise<void> {
    if (!this.commandHandler) {
      ws.send(JSON.stringify({
        jsonrpc: '2.0',
        id: request.id,
        error: { code: JsonRpcErrorCodes.INTERNAL_ERROR, message: 'No command handler set' },
      }));
      return;
    }

    try {
      const result = await this.commandHandler(request.method, request.params ?? {});
      ws.send(JSON.stringify(createSuccessResponse(request.id ?? null, result)));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      ws.send(JSON.stringify({
        jsonrpc: '2.0',
        id: request.id ?? null,
        error: { code: JsonRpcErrorCodes.INTERNAL_ERROR, message: errorMessage },
      }));
    }
  }

  /**
   * Send a request to Godot plugin and wait for response
   */
  async sendRequest(method: string, params: Record<string, unknown>): Promise<unknown> {
    if (!this.hasConnections()) {
      throw new Error('No Godot plugin connected');
    }

    // Use counter instead of Date.now() to avoid collisions
    const id = ++this.requestIdCounter;
    const requestId = String(id);

    const request = JSON.stringify({
      jsonrpc: '2.0',
      id,
      method,
      params,
    });

    // Use adaptive timeout for long-running operations
    const timeoutMs = GodotWebSocketServer.LONG_OPERATION_TIMEOUTS[method] ?? this.requestTimeout;

    // Create promise for response
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(requestId);
        reject(new Error(`Request timeout for method ${method} (${timeoutMs}ms)`));
      }, timeoutMs);

      this.pendingRequests.set(requestId, {
        id,
        resolve,
        reject,
        timeout,
      });

      // Send to all connected authenticated clients on this port
      let sentCount = 0;
      for (const [ws, state] of this.connections) {
        if (!this.authToken || state.authenticated) {
          ws.send(request);
          sentCount++;
        }
      }
      if (sentCount === 0) {
        throw new Error('No authenticated Godot plugin connection');
      }
    });
  }

  /**
   * Start heartbeat to keep connections alive
   */
  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      for (const [ws, state] of this.connections) {
        if (!state.isAlive) {
          // Connection didn't respond to ping, terminate
          ws.terminate();
          this.connections.delete(ws);
          console.error(`[MCP WebSocket] Terminated dead connection`);
          continue;
        }

        // Mark as not alive, expect pong response
        state.isAlive = false;
        ws.ping();
      }
    }, PORT_CONFIG.HEARTBEAT_INTERVAL);
  }
}

/**
 * Create a new WebSocket server instance
 */
export function createWebSocketServer(): GodotWebSocketServer {
  return new GodotWebSocketServer();
}