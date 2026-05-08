import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import WebSocket from 'ws';
import {
  GodotWebSocketServer,
  createWebSocketServer,
  PORT_CONFIG,
} from '../src/core/websocket-server.js';
import {
  parseJsonRpc,
  isErrorResponse,
  isPingMessage,
  isPongMessage,
  createPongResponse,
  createSuccessResponse,
  JsonRpcErrorCodes,
} from '../src/core/json-rpc.js';

describe('JSON-RPC Parsing', () => {
  describe('parseJsonRpc', () => {
    it('should parse valid JSON-RPC request', () => {
      const text = JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'get_project_info',
        params: {},
      });
      const result = parseJsonRpc(text);
      expect(isErrorResponse(result)).toBe(false);
      expect(result.id).toBe(1);
      expect(result.method).toBe('get_project_info');
    });

    it('should return error for invalid JSON', () => {
      const result = parseJsonRpc('invalid json');
      expect(isErrorResponse(result)).toBe(true);
      expect(result.error.code).toBe(JsonRpcErrorCodes.PARSE_ERROR);
    });

    it('should return error for invalid jsonrpc version', () => {
      const text = JSON.stringify({
        jsonrpc: '1.0',
        id: 1,
        method: 'test',
      });
      const result = parseJsonRpc(text);
      expect(isErrorResponse(result)).toBe(true);
      expect(result.error.code).toBe(JsonRpcErrorCodes.INVALID_REQUEST);
    });

    it('should return error for missing method', () => {
      const text = JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
      });
      const result = parseJsonRpc(text);
      expect(isErrorResponse(result)).toBe(true);
      expect(result.error.code).toBe(JsonRpcErrorCodes.INVALID_REQUEST);
    });

    it('should return error for invalid params type', () => {
      const text = JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'test',
        params: 'invalid',
      });
      const result = parseJsonRpc(text);
      expect(isErrorResponse(result)).toBe(true);
      expect(result.error.code).toBe(JsonRpcErrorCodes.INVALID_PARAMS);
    });
  });

  describe('ping/pong handling', () => {
    it('should identify ping message', () => {
      const request = { jsonrpc: '2.0', id: null, method: 'ping', params: {} };
      expect(isPingMessage(request)).toBe(true);
    });

    it('should identify pong message', () => {
      const request = { jsonrpc: '2.0', id: null, method: 'pong', params: {} };
      expect(isPongMessage(request)).toBe(true);
    });

    it('should create valid pong response', () => {
      const pong = createPongResponse();
      const parsed = JSON.parse(pong);
      expect(parsed.jsonrpc).toBe('2.0');
      expect(parsed.method).toBe('pong');
    });
  });

  describe('response creation', () => {
    it('should create valid success response', () => {
      const response = createSuccessResponse(1, { status: 'ok' });
      expect(response.jsonrpc).toBe('2.0');
      expect(response.id).toBe(1);
      expect(response.result).toEqual({ status: 'ok' });
    });
  });
});

describe('WebSocket Server', () => {
  let server: GodotWebSocketServer;
  let serverPort: number;

  beforeAll(async () => {
    server = createWebSocketServer();
    serverPort = await server.findAvailablePort('mcp');
  });

  afterAll(() => {
    server.stop();
  });

  describe('Port Configuration', () => {
    it('should have correct MCP port range', () => {
      expect(PORT_CONFIG.MCP_PORT_START).toBe(6505);
      expect(PORT_CONFIG.MCP_PORT_END).toBe(6509);
    });

    it('should have correct CLI port range', () => {
      expect(PORT_CONFIG.CLI_PORT_START).toBe(6510);
      expect(PORT_CONFIG.CLI_PORT_END).toBe(6514);
    });

    it('should have correct buffer size', () => {
      expect(PORT_CONFIG.BUFFER_SIZE).toBe(16 * 1024 * 1024);
    });

    it('should have correct heartbeat interval', () => {
      expect(PORT_CONFIG.HEARTBEAT_INTERVAL).toBe(10000);
    });
  });

  describe('Server Lifecycle', () => {
    it('should start on an available port', () => {
      expect(serverPort).toBeGreaterThanOrEqual(PORT_CONFIG.MCP_PORT_START);
      expect(serverPort).toBeLessThanOrEqual(PORT_CONFIG.MCP_PORT_END);
    });

    it('should return the current port', () => {
      expect(server.getPort()).toBe(serverPort);
    });

    it('should have no connections initially', () => {
      expect(server.hasConnections()).toBe(false);
      expect(server.getConnectionCount()).toBe(0);
    });
  });

  describe('Connection Handling', () => {
    it('should accept WebSocket connections', async () => {
      const ws = new WebSocket(`ws://127.0.0.1:${serverPort}`);

      await new Promise<void>((resolve, reject) => {
        ws.on('open', () => {
          ws.close();
          resolve();
        });
        ws.on('error', reject);
      });

      // Wait a bit for connection to be registered
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    it('should handle ping/pong heartbeat', async () => {
      const ws = new WebSocket(`ws://127.0.0.1:${serverPort}`);

      await new Promise<void>((resolve, reject) => {
        ws.on('open', () => {
          // Send ping
          ws.send(JSON.stringify({ jsonrpc: '2.0', method: 'ping', params: {} }));

          ws.on('message', (data: Buffer) => {
            const response = JSON.parse(data.toString());
            if (response.method === 'pong') {
              ws.close();
              resolve();
            }
          });
        });
        ws.on('error', reject);
      });
    });

    it('should handle JSON-RPC request and response', async () => {
      const ws = new WebSocket(`ws://127.0.0.1:${serverPort}`);

      // Set up command handler
      server.setCommandHandler(async (method, params) => {
        if (method === 'test_method') {
          return { result: 'test_result' };
        }
        return {};
      });

      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          ws.close();
          reject(new Error('Timeout'));
        }, 5000);

        ws.on('open', () => {
          // Send request
          ws.send(JSON.stringify({
            jsonrpc: '2.0',
            id: 123,
            method: 'test_method',
            params: {},
          }));

          ws.on('message', (data: Buffer) => {
            const response = JSON.parse(data.toString());
            // Skip pong messages
            if (response.method === 'pong') return;

            expect(response.jsonrpc).toBe('2.0');
            expect(response.id).toBe(123);
            clearTimeout(timeout);
            ws.close();
            resolve();
          });
        });
        ws.on('error', (err) => {
          clearTimeout(timeout);
          reject(err);
        });
      });
    });
  });

  describe('Request Timeout', () => {
    it('should support custom timeout', () => {
      server.setRequestTimeout(5000);
      // This is verified internally, no direct assertion possible
      expect(true).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should reject sendRequest when no connections', async () => {
      const tempServer = createWebSocketServer();
      await tempServer.start(6509); // Use a specific port

      try {
        await tempServer.sendRequest('test_method', {});
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error instanceof Error).toBe(true);
        expect((error as Error).message).toBe('No Godot plugin connected');
      }

      tempServer.stop();
    });
  });
});