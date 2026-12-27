// Auto-reconnecting, keepalive-enabled WebSocket client for Cloud Remote Multiplayer

export class RemoteClient {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.ws = null;
    this.connected = false;
    this.pendingQueue = [];
    this.serverUrl = null;
    this.shouldReconnect = false;
    this.reconnectAttempts = 0;
    this.reconnectTimer = null;
    this.keepaliveTimer = null;
    this.reconnectCredentials = null; // { code, token }
  }

  setSession(code, token) {
    if (code && token) {
      this.reconnectCredentials = { code, token };
      this.shouldReconnect = true;
    } else {
      this.reconnectCredentials = null;
    }
  }

  getWsUrl(customHttpOrigin = null) {
    if (customHttpOrigin) {
      const clean = customHttpOrigin.trim().replace(/\/+$/, '');
      if (clean.startsWith('ws://') || clean.startsWith('wss://')) {
        return clean.endsWith('/ws') ? clean : `${clean}/ws`;
      }
      if (clean.startsWith('https://')) return `${clean.replace('https://', 'wss://')}/ws`;
      if (clean.startsWith('http://')) return `${clean.replace('http://', 'ws://')}/ws`;
      return `wss://${clean}/ws`;
    }
    if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${proto}//${window.location.host}/ws`;
    }
    return 'ws://127.0.0.1:4173/ws';
  }

  startKeepalive() {
    this.stopKeepalive();
    this.keepaliveTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === 1) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 25000);
  }

  stopKeepalive() {
    if (this.keepaliveTimer) {
      clearInterval(this.keepaliveTimer);
      this.keepaliveTimer = null;
    }
  }

  scheduleReconnect() {
    if (!this.shouldReconnect || !this.reconnectCredentials) return;
    if (this.reconnectTimer) return;
    const delay = Math.min(8000, 1000 * Math.pow(2, this.reconnectAttempts));
    this.reconnectAttempts += 1;
    this.handlers.onStatus?.('reconnecting');
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect(this.serverUrl, true);
    }, delay);
  }

  connect(customOrigin = null, isAutoReconnect = false) {
    const url = this.getWsUrl(customOrigin);
    if (this.ws && (this.ws.readyState === 0 || this.ws.readyState === 1) && this.serverUrl === url) {
      return;
    }
    this.cleanupSocketOnly();
    this.serverUrl = url;
    try {
      const ws = new WebSocket(url);
      this.ws = ws;
      ws.onopen = () => {
        this.connected = true;
        this.reconnectAttempts = 0;
        this.startKeepalive();
        this.handlers.onStatus?.('connected');
        // If auto-reconnecting into an active room, re-authenticate immediately!
        if (isAutoReconnect && this.reconnectCredentials) {
          ws.send(
            JSON.stringify({
              type: 'join_room',
              code: this.reconnectCredentials.code,
              token: this.reconnectCredentials.token,
            })
          );
        }
        while (this.pendingQueue.length > 0) {
          const item = this.pendingQueue.shift();
          ws.send(JSON.stringify(item));
        }
      };
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'ping') {
            if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'pong' }));
            return;
          }
          if (msg.type === 'pong') return;
          this.handlers.onMessage?.(msg);
        } catch {
          // ignore malformed frame
        }
      };
      ws.onclose = () => {
        this.connected = false;
        this.stopKeepalive();
        this.handlers.onStatus?.('disconnected');
        this.scheduleReconnect();
      };
      ws.onerror = () => {
        this.connected = false;
        this.handlers.onStatus?.('error');
      };
    } catch {
      this.handlers.onStatus?.('error');
      this.scheduleReconnect();
    }
  }

  send(payload, customOrigin = null) {
    if (!this.ws || this.ws.readyState > 1) {
      this.pendingQueue.push(payload);
      this.connect(customOrigin);
      return;
    }
    if (this.ws.readyState === 0) {
      this.pendingQueue.push(payload);
      return;
    }
    this.ws.send(JSON.stringify(payload));
  }

  cleanupSocketOnly() {
    this.stopKeepalive();
    if (this.ws) {
      try {
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.close();
      } catch {}
      this.ws = null;
    }
    this.connected = false;
  }

  disconnect() {
    this.shouldReconnect = false;
    this.reconnectCredentials = null;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.cleanupSocketOnly();
    this.pendingQueue = [];
  }
}
