"use client";

import { DFlowPriceUpdate } from "./types";

type PriceCallback = (update: DFlowPriceUpdate["data"]) => void;

class DFlowWebSocketManager {
  private ws: WebSocket | null = null;
  private url: string;
  private subscribers = new Map<string, Set<PriceCallback>>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private isConnecting = false;

  constructor(url: string) {
    this.url = url;
  }

  connect() {
    if (this.ws?.readyState === WebSocket.OPEN || this.isConnecting) return;
    this.isConnecting = true;

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        // Re-subscribe all active subscriptions
        const tickers = Array.from(this.subscribers.keys());
        if (tickers.length > 0) {
          this.ws?.send(JSON.stringify({ channel: "prices", tickers }));
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.channel === "prices" && msg.data) {
            const data = msg.data as DFlowPriceUpdate["data"];
            const callbacks = this.subscribers.get(data.marketTicker);
            if (callbacks) {
              callbacks.forEach((cb) => cb(data));
            }
            // Also notify "all" subscribers
            const allCallbacks = this.subscribers.get("__all__");
            if (allCallbacks) {
              allCallbacks.forEach((cb) => cb(data));
            }
          }
        } catch {
          // Ignore parse errors (heartbeat messages, etc.)
        }
      };

      this.ws.onclose = () => {
        this.isConnecting = false;
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.isConnecting = false;
        this.ws?.close();
      };
    } catch {
      this.isConnecting = false;
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;
    if (this.reconnectTimer) return;

    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.reconnectAttempts++;
      this.connect();
    }, delay);
  }

  subscribe(ticker: string, callback: PriceCallback) {
    if (!this.subscribers.has(ticker)) {
      this.subscribers.set(ticker, new Set());
    }
    this.subscribers.get(ticker)!.add(callback);

    // Send subscribe message if connected
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ channel: "prices", tickers: [ticker] }));
    }

    this.connect();
  }

  subscribeAll(callback: PriceCallback) {
    this.subscribe("__all__", callback);
  }

  unsubscribe(ticker: string, callback: PriceCallback) {
    const callbacks = this.subscribers.get(ticker);
    if (callbacks) {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.subscribers.delete(ticker);
      }
    }

    // Disconnect if no subscribers
    if (this.subscribers.size === 0) {
      this.disconnect();
    }
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.ws?.close();
    this.ws = null;
    this.reconnectAttempts = 0;
  }
}

// Singleton instance
let instance: DFlowWebSocketManager | null = null;

export function getDFlowWS(): DFlowWebSocketManager {
  if (!instance) {
    const url = process.env.NEXT_PUBLIC_DFLOW_WS_URL || "wss://prediction-markets-api.dflow.net/api/v1/ws";
    instance = new DFlowWebSocketManager(url);
  }
  return instance;
}
