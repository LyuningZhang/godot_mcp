/**
 * JSON-RPC 2.0 Error Codes
 * Based on addons/godot_mcp/commands/base_command.gd
 */
export const JsonRpcErrorCodes = {
  // Standard JSON-RPC errors
  PARSE_ERROR: -32700,
  INVALID_REQUEST: -32600,
  METHOD_NOT_FOUND: -32601,
  INVALID_PARAMS: -32602,
  INTERNAL_ERROR: -32603,

  // Server-defined errors (-32000 to -32099)
  NO_SCENE: -32000,
  NOT_FOUND: -32001,
  SCRIPT_COMPILE_ERROR: -32002,
  GAME_NOT_RUNNING: -32003,
  TIMEOUT: -32004,
  GODOT_NOT_CONNECTED: -32005,
} as const;

export type JsonRpcErrorCode = (typeof JsonRpcErrorCodes)[keyof typeof JsonRpcErrorCodes];

/**
 * JSON-RPC Error object
 */
export interface JsonRpcError {
  code: JsonRpcErrorCode | number;
  message: string;
  data?: Record<string, unknown>;
}

/**
 * JSON-RPC Request
 */
export interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: number | string | null;
  method: string;
  params?: Record<string, unknown>;
}

/**
 * JSON-RPC Success Response
 */
export interface JsonRpcSuccessResponse {
  jsonrpc: '2.0';
  id: number | string | null;
  result: Record<string, unknown> | unknown;
}

/**
 * JSON-RPC Error Response
 */
export interface JsonRpcErrorResponse {
  jsonrpc: '2.0';
  id: number | string | null;
  error: JsonRpcError;
}

export type JsonRpcResponse = JsonRpcSuccessResponse | JsonRpcErrorResponse;

/**
 * Parse JSON-RPC message from raw JSON string
 * Handles both requests (have method) and responses (have result or error)
 */
export function parseJsonRpc(text: string): JsonRpcRequest | JsonRpcResponse {
  try {
    const data = JSON.parse(text);

    // Validate basic structure
    if (typeof data !== 'object' || data === null) {
      return createErrorResponse(null, JsonRpcErrorCodes.INVALID_REQUEST, 'Invalid request object');
    }

    // Check jsonrpc version
    if (data.jsonrpc !== '2.0') {
      return createErrorResponse(
        data.id ?? null,
        JsonRpcErrorCodes.INVALID_REQUEST,
        'Invalid jsonrpc version'
      );
    }

    // Check if this is a response (has result or error, no method)
    if (data.result !== undefined || data.error !== undefined) {
      if (data.error !== undefined) {
        return {
          jsonrpc: '2.0',
          id: data.id ?? null,
          error: data.error,
        };
      }
      return {
        jsonrpc: '2.0',
        id: data.id ?? null,
        result: data.result ?? {},
      };
    }

    // This is a request - check method
    if (typeof data.method !== 'string' || data.method.length === 0) {
      return createErrorResponse(data.id ?? null, JsonRpcErrorCodes.INVALID_REQUEST, 'Missing method');
    }

    // Validate params if present
    if (data.params !== undefined && typeof data.params !== 'object') {
      return createErrorResponse(data.id ?? null, JsonRpcErrorCodes.INVALID_PARAMS, 'Invalid params');
    }

    return {
      jsonrpc: '2.0',
      id: data.id ?? null,
      method: data.method,
      params: data.params ?? {},
    };
  } catch {
    return createErrorResponse(null, JsonRpcErrorCodes.PARSE_ERROR, 'Parse error');
  }
}

/**
 * Check if parsed result is an error response
 */
export function isErrorResponse(result: JsonRpcRequest | JsonRpcResponse): result is JsonRpcErrorResponse {
  return 'error' in result;
}

/**
 * Check if parsed result is a success response (has result field)
 */
export function isSuccessResponse(result: JsonRpcRequest | JsonRpcResponse): result is JsonRpcSuccessResponse {
  return 'result' in result && !('method' in result);
}

/**
 * Check if parsed result is a request (has method field)
 */
export function isRequest(result: JsonRpcRequest | JsonRpcResponse): result is JsonRpcRequest {
  return 'method' in result;
}

/**
 * Create a success response
 */
export function createSuccessResponse(
  id: number | string | null,
  result: Record<string, unknown> | unknown
): JsonRpcSuccessResponse {
  return {
    jsonrpc: '2.0',
    id,
    result: result ?? {},
  };
}

/**
 * Create an error response
 */
export function createErrorResponse(
  id: number | string | null,
  code: JsonRpcErrorCode | number,
  message: string,
  data?: Record<string, unknown>
): JsonRpcErrorResponse {
  const response: JsonRpcErrorResponse = {
    jsonrpc: '2.0',
    id,
    error: { code, message },
  };
  if (data) {
    response.error.data = data;
  }
  return response;
}

/**
 * Check if this is a ping message (no response needed from us, just send pong)
 */
export function isPingMessage(request: JsonRpcRequest): boolean {
  return request.method === 'ping';
}

/**
 * Check if this is a pong message (ignore it)
 */
export function isPongMessage(request: JsonRpcRequest): boolean {
  return request.method === 'pong';
}

/**
 * Create pong response for ping message
 */
export function createPongResponse(): string {
  return JSON.stringify({ jsonrpc: '2.0', method: 'pong', params: {} });
}

/**
 * Create ping message for heartbeat
 */
export function createPingMessage(): string {
  return JSON.stringify({ jsonrpc: '2.0', method: 'ping', params: {} });
}

/**
 * Helper functions for common errors (matching base_command.gd patterns)
 */
export const ErrorHelpers = {
  notFound: (what: string, suggestion?: string): JsonRpcError => {
    const error: JsonRpcError = {
      code: JsonRpcErrorCodes.NOT_FOUND,
      message: `${what} not found`,
    };
    if (suggestion) {
      error.data = { suggestion };
    }
    return error;
  },

  noScene: (suggestion?: string): JsonRpcError => {
    return {
      code: JsonRpcErrorCodes.NO_SCENE,
      message: 'No scene is currently open',
      data: { suggestion: suggestion ?? 'Use open_scene to open a scene first' },
    };
  },

  invalidParams: (message: string): JsonRpcError => {
    return {
      code: JsonRpcErrorCodes.INVALID_PARAMS,
      message,
    };
  },

  internal: (message: string): JsonRpcError => {
    return {
      code: JsonRpcErrorCodes.INTERNAL_ERROR,
      message,
    };
  },

  methodNotFound: (method: string, availableMethods?: string[]): JsonRpcError => {
    const error: JsonRpcError = {
      code: JsonRpcErrorCodes.METHOD_NOT_FOUND,
      message: `Method not found: ${method}`,
    };
    if (availableMethods) {
      error.data = { available_methods: availableMethods };
    }
    return error;
  },

  gameNotRunning: (): JsonRpcError => {
    return {
      code: JsonRpcErrorCodes.GAME_NOT_RUNNING,
      message: 'Game is not currently running',
      data: { suggestion: 'Use play_scene to start the game first' },
    };
  },

  timeout: (operation: string, ms: number): JsonRpcError => {
    return {
      code: JsonRpcErrorCodes.TIMEOUT,
      message: `Operation timed out: ${operation}`,
      data: { timeout_ms: ms },
    };
  },

  godotNotConnected: (): JsonRpcError => {
    return {
      code: JsonRpcErrorCodes.GODOT_NOT_CONNECTED,
      message: 'Godot plugin not connected',
      data: { suggestion: 'Start Godot editor with MCP Pro plugin enabled' },
    };
  },
};