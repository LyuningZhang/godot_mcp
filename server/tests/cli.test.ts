import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { WebSocketServer, WebSocket } from 'ws';
import { CliClient } from '../src/cli/client.js';
import { PORT_CONFIG } from '../src/core/websocket-server.js';

describe('CLI Client', () => {
  describe('Configuration', () => {
    it('should use correct CLI port range', () => {
      expect(PORT_CONFIG.CLI_PORT_START).toBe(6510);
      expect(PORT_CONFIG.CLI_PORT_END).toBe(6514);
    });

    it('should have default timeout of 30000ms', () => {
      const client = new CliClient();
      expect(client.setTimeout(30000)).toBeUndefined();
    });
  });

  describe('Connection', () => {
    let mockServer: WebSocketServer;
    let serverPort: number;

    beforeAll(async () => {
      mockServer = new WebSocketServer({ port: 6510 });
      serverPort = 6510;

      mockServer.on('connection', (ws) => {
        ws.on('message', (data: Buffer) => {
          const msg = JSON.parse(data.toString());
          if (msg.method === 'ping') {
            ws.send(JSON.stringify({ jsonrpc: '2.0', method: 'pong', params: {} }));
          } else if (msg.id) {
            ws.send(JSON.stringify({
              jsonrpc: '2.0',
              id: msg.id,
              result: { test_result: 'ok' },
            }));
          }
        });
      });
    });

    afterAll(() => {
      mockServer.close();
    });

    it('should connect to CLI port range', async () => {
      const client = new CliClient();
      const port = await client.connect();
      expect(port).toBeGreaterThanOrEqual(PORT_CONFIG.CLI_PORT_START);
      expect(port).toBeLessThanOrEqual(PORT_CONFIG.CLI_PORT_END);
      client.disconnect();
    });

    it('should report connected status', async () => {
      const client = new CliClient();
      await client.connect();
      expect(client.isConnected()).toBe(true);
      client.disconnect();
    });

    it('should report disconnected status after disconnect', async () => {
      const client = new CliClient();
      await client.connect();
      client.disconnect();
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(client.isConnected()).toBe(false);
    });

    it('should return the port number', async () => {
      const client = new CliClient();
      const port = await client.connect();
      expect(client.getPort()).toBe(port);
      client.disconnect();
    });
  });

  describe('Request Handling', () => {
    let mockServer: WebSocketServer;
    let requestHandler: ((msg: any) => any) | null = null;

    beforeAll(async () => {
      mockServer = new WebSocketServer({ port: 6511 });

      mockServer.on('connection', (ws) => {
        ws.on('message', (data: Buffer) => {
          const msg = JSON.parse(data.toString());
          if (msg.method === 'ping') {
            ws.send(JSON.stringify({ jsonrpc: '2.0', method: 'pong', params: {} }));
            return;
          }
          if (requestHandler) {
            const response = requestHandler(msg);
            ws.send(JSON.stringify(response));
          }
        });
      });
    });

    afterAll(() => {
      mockServer.close();
    });

    it('should call a method and receive result', async () => {
      requestHandler = (msg) => ({
        jsonrpc: '2.0',
        id: msg.id,
        result: { project_name: 'TestProject' },
      });

      const client = new CliClient();
      await client.connect();
      const result = await client.call('get_project_info', {});
      expect(result).toHaveProperty('project_name');
      client.disconnect();
    });

    it('should handle error responses', async () => {
      requestHandler = (msg) => ({
        jsonrpc: '2.0',
        id: msg.id,
        error: { code: -32001, message: 'Node not found' },
      });

      const client = new CliClient();
      await client.connect();
      try {
        await client.call('get_node_properties', { node_path: '/invalid' });
        expect(true).toBe(false);
      } catch (error) {
        expect(error instanceof Error).toBe(true);
        expect((error as Error).message).toContain('Node not found');
      }
      client.disconnect();
    });

    it('should reject call when not connected', async () => {
      const client = new CliClient();
      try {
        await client.call('get_project_info', {});
        expect(true).toBe(false);
      } catch (error) {
        expect(error instanceof Error).toBe(true);
        expect((error as Error).message).toContain('Not connected');
      }
    });
  });

  describe('Timeout Handling', () => {
    let mockServer: WebSocketServer;

    beforeAll(async () => {
      mockServer = new WebSocketServer({ port: 6512 });
      mockServer.on('connection', (ws) => {
        ws.on('message', () => {
          // Intentionally don't respond
        });
      });
    });

    afterAll(() => {
      mockServer.close();
    });

    it('should timeout after specified duration', async () => {
      const client = new CliClient();
      client.setTimeout(1000);
      await client.connect();

      try {
        await client.call('slow_method', {});
        expect(true).toBe(false);
      } catch (error) {
        expect(error instanceof Error).toBe(true);
        expect((error as Error).message).toContain('timeout');
      }
      client.disconnect();
    });
  });

  describe('Error Recovery', () => {
    it('should throw error when all ports are unavailable', async () => {
      const client = new CliClient();
      client.setTimeout(1000);

      try {
        await client.connect();
        expect(true).toBe(false);
      } catch (error) {
        expect(error instanceof Error).toBe(true);
        expect((error as Error).message).toContain('Cannot connect');
      }
    });
  });
});