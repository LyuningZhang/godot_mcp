import WebSocket from 'ws';

/**
 * CLI WebSocket Client
 * Connects to Godot plugin on ports 6510-6514
 */
export class CliClient {
  private ws: WebSocket | null = null;
  private port: number = 0;
  private timeout: number = 30000;
  private pendingRequests: Map<number, {
    resolve: (value: unknown) => void;
    reject: (error: Error) => void;
    timer: NodeJS.Timeout;
  }> = new Map();

  /**
   * Connect to Godot plugin
   */
  async connect(): Promise<number> {
    const startPort = 6510;
    const endPort = 6514;

    for (let port = startPort; port <= endPort; port++) {
      try {
        await this.tryConnect(port);
        this.port = port;
        return port;
      } catch {
        // Try next port
        continue;
      }
    }

    throw new Error(`Cannot connect to Godot plugin on ports ${startPort}-${endPort}. Make sure Godot is running with MCP Pro plugin enabled.`);
  }

  /**
   * Try to connect on a specific port
   */
  private async tryConnect(port: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(`ws://127.0.0.1:${port}`);

      const timer = setTimeout(() => {
        ws.close();
        reject(new Error(`Connection timeout on port ${port}`));
      }, 5000);

      ws.on('open', () => {
        clearTimeout(timer);
        this.ws = ws;
        this.setupMessageHandler();
        resolve();
      });

      ws.on('error', () => {
        clearTimeout(timer);
        reject(new Error(`Connection failed on port ${port}`));
      });
    });
  }

  /**
   * Setup message handler for responses
   */
  private setupMessageHandler(): void {
    if (!this.ws) return;

    this.ws.on('message', (data: Buffer) => {
      try {
        const response = JSON.parse(data.toString());

        // Handle pong (ignore)
        if (response.method === 'pong') {
          return;
        }

        // Handle response to our request
        if (response.id !== undefined && response.id !== null) {
          const pending = this.pendingRequests.get(response.id);
          if (pending) {
            clearTimeout(pending.timer);
            this.pendingRequests.delete(response.id);

            if (response.error) {
              pending.reject(new Error(response.error.message || 'Unknown error'));
            } else {
              pending.resolve(response.result || response.params || {});
            }
          }
        }
      } catch (error) {
        console.error('Failed to parse response:', error);
      }
    });

    this.ws.on('close', () => {
      this.ws = null;
      // Reject all pending requests
      for (const pending of this.pendingRequests.values()) {
        clearTimeout(pending.timer);
        pending.reject(new Error('Connection closed'));
      }
      this.pendingRequests.clear();
    });
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /**
   * Get current port
   */
  getPort(): number {
    return this.port;
  }

  /**
   * Call a method on Godot plugin
   */
  async call(method: string, params: Record<string, unknown> = {}): Promise<unknown> {
    if (!this.isConnected()) {
      throw new Error('Not connected to Godot plugin');
    }

    const id = Date.now();
    const request = {
      jsonrpc: '2.0',
      id,
      method,
      params,
    };

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pendingRequests.delete(id);
        reject(new Error(`Request timeout for method ${method}`));
      }, this.timeout);

      this.pendingRequests.set(id, { resolve, reject, timer });

      this.ws!.send(JSON.stringify(request));
    });
  }

  /**
   * Disconnect
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  /**
   * Set request timeout
   */
  setTimeout(ms: number): void {
    this.timeout = ms;
  }
}