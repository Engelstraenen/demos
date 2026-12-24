// PROJEKT EX — Mehrspieler-Engine (WebRTC PeerJS + BroadcastChannel + Solo-Test)
export class RoomNetwork {
  constructor(callbacks = {}) {
    this.cb = callbacks;
    this.localId = 'p-' + Math.random().toString(36).slice(2, 8);
    this.localName = 'Eugen';
    this.localTeam = 'alpha';
    this.roomCode = '';
    this.isHost = false;
    this.mode = 'solo'; // 'solo' | 'ffa' | '2v2'
    this.roundSeconds = 180; // 180 | 300 | 0 (open)
    this.bc = null;
    this.peer = null;
    this.conns = new Map(); // peerId -> DataConnection
    this.hostConn = null;
    this.remotePlayers = new Map(); // id -> playerObj
    this.statusText = 'Bereit (Solo-Test oder Raum)';
  }

  static generateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'PX';
    for (let i = 0; i < 4; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  static normalizeCode(raw) {
    return String(raw || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);
  }

  _setStatus(text, connected = false) {
    this.statusText = text;
    if (this.cb.onStatus) this.cb.onStatus(text, connected);
  }

  disconnect() {
    if (this.bc) {
      try { this.bc.close(); } catch (_) {}
      this.bc = null;
    }
    for (const c of this.conns.values()) {
      try { c.close(); } catch (_) {}
    }
    this.conns.clear();
    if (this.hostConn) {
      try { this.hostConn.close(); } catch (_) {}
      this.hostConn = null;
    }
    if (this.peer) {
      try { this.peer.destroy(); } catch (_) {}
      this.peer = null;
    }
    this.remotePlayers.clear();
  }

  setupSolo({ name, mode = 'ffa', roundSeconds = 180 }) {
    this.disconnect();
    this.localName = (name || 'Eugen').trim().slice(0, 16) || 'Eugen';
    this.mode = 'solo';
    this.isHost = true;
    this.roomCode = 'SOLO';
    this.roundSeconds = roundSeconds;
    this._setStatus('Solo-Test aktiv · 3 Übungsgegner', true);
    if (this.cb.onPlayersChanged) this.cb.onPlayersChanged([]);
  }

  createRoom({ name, roomCode, mode = 'ffa', roundSeconds = 180 }) {
    this.disconnect();
    this.localName = (name || 'Eugen').trim().slice(0, 16) || 'Eugen';
    this.roomCode = RoomNetwork.normalizeCode(roomCode) || RoomNetwork.generateCode();
    this.mode = mode;
    this.roundSeconds = roundSeconds;
    this.isHost = true;
    this.localTeam = 'alpha';

    this._openBroadcast();
    this._initPeerHost();
    this._setStatus(`Raum ${this.roomCode} offen · Warte auf Mitspieler`, true);
    return this.roomCode;
  }

  joinRoom({ name, roomCode }) {
    this.disconnect();
    this.localName = (name || 'Spieler').trim().slice(0, 16) || 'Spieler';
    this.roomCode = RoomNetwork.normalizeCode(roomCode);
    if (this.roomCode.length < 4) {
      this._setStatus('Bitte 4–6-stelligen Raum-Code eingeben', false);
      return false;
    }
    this.isHost = false;
    this.localTeam = 'bravo';
    this.mode = 'ffa';

    this._openBroadcast();
    this._initPeerGuest();
    this._setStatus(`Verbinde mit Raum ${this.roomCode} …`, false);
    return true;
  }

  _openBroadcast() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      this.bc = new BroadcastChannel('px-ar-tf-' + this.roomCode);
      this.bc.onmessage = (ev) => {
        if (!ev.data || ev.data.from === this.localId) return;
        this._handleMessage(ev.data, 'bc');
      };
      this.send('hello', {
        name: this.localName,
        team: this.localTeam,
        weapon: 'm4a1',
        mode: this.mode,
        roundSeconds: this.roundSeconds
      });
    } catch (_) {}
  }

  _initPeerHost() {
    if (typeof window.Peer !== 'function') return;
    const hostPeerId = 'px-tf-' + this.roomCode.toLowerCase() + '-host';
    try {
      const peer = new window.Peer(hostPeerId, { debug: 0 });
      this.peer = peer;
      peer.on('open', () => {
        this._setStatus(`Raum ${this.roomCode} online (WebRTC bereit)`, true);
      });
      peer.on('connection', (conn) => {
        conn.on('open', () => {
          this.conns.set(conn.peer, conn);
          conn.send({
            type: 'welcome',
            from: this.localId,
            payload: {
              hostName: this.localName,
              mode: this.mode,
              roundSeconds: this.roundSeconds,
              players: this.getRosterSummary()
            }
          });
        });
        conn.on('data', (msg) => {
          if (!msg || msg.from === this.localId) return;
          this._handleMessage(msg, 'rtc');
          // Relay to other connected peers
          for (const [pid, other] of this.conns.entries()) {
            if (pid !== conn.peer && other.open) {
              try { other.send(msg); } catch (_) {}
            }
          }
        });
        conn.on('close', () => {
          this.conns.delete(conn.peer);
          for (const [id, p] of this.remotePlayers.entries()) {
            if (p.peerId === conn.peer) this.remotePlayers.delete(id);
          }
          if (this.cb.onPlayersChanged) this.cb.onPlayersChanged(this.getRosterSummary());
        });
      });
      peer.on('error', () => {
        this._setStatus(`Raum ${this.roomCode} bereit (Lokal / Tab-Sync aktiv)`, true);
      });
    } catch (_) {
      this._setStatus(`Raum ${this.roomCode} bereit (Lokal / Tab-Sync aktiv)`, true);
    }
  }

  _initPeerGuest() {
    if (typeof window.Peer !== 'function') return;
    const hostPeerId = 'px-tf-' + this.roomCode.toLowerCase() + '-host';
    try {
      const peer = new window.Peer(undefined, { debug: 0 });
      this.peer = peer;
      peer.on('open', () => {
        const conn = peer.connect(hostPeerId, { reliable: true });
        this.hostConn = conn;
        conn.on('open', () => {
          this._setStatus(`Verbunden mit Raum ${this.roomCode} (WebRTC)`, true);
          conn.send({
            type: 'hello',
            from: this.localId,
            payload: {
              name: this.localName,
              team: this.localTeam,
              weapon: 'm4a1',
              peerId: peer.id
            }
          });
        });
        conn.on('data', (msg) => {
          if (!msg || msg.from === this.localId) return;
          this._handleMessage(msg, 'rtc');
        });
        conn.on('close', () => {
          this._setStatus(`Verbindung zu Raum ${this.roomCode} beendet`, false);
        });
      });
      peer.on('error', () => {
        this._setStatus(`Raum ${this.roomCode} (Lokal / Tab-Sync aktiv)`, true);
      });
    } catch (_) {
      this._setStatus(`Raum ${this.roomCode} (Lokal / Tab-Sync aktiv)`, true);
    }
  }

  getRosterSummary() {
    return Array.from(this.remotePlayers.values());
  }

  send(type, payload = {}) {
    const msg = { type, from: this.localId, name: this.localName, ts: Date.now(), payload };
    if (this.bc) {
      try { this.bc.postMessage(msg); } catch (_) {}
    }
    if (this.isHost) {
      for (const conn of this.conns.values()) {
        if (conn.open) {
          try { conn.send(msg); } catch (_) {}
        }
      }
    } else if (this.hostConn && this.hostConn.open) {
      try { this.hostConn.send(msg); } catch (_) {}
    }
  }

  _handleMessage(msg) {
    const { type, from, payload = {} } = msg;
    if (type === 'hello') {
      const existing = this.remotePlayers.get(from);
      const count = this.remotePlayers.size;
      const team = this.mode === '2v2' ? (count % 2 === 0 ? 'bravo' : 'alpha') : 'enemy';
      this.remotePlayers.set(from, {
        id: from,
        peerId: payload.peerId || null,
        name: payload.name || 'Mitspieler',
        weapon: payload.weapon || 'm4a1',
        team,
        hp: 100,
        kills: existing ? existing.kills : 0,
        deaths: existing ? existing.deaths : 0,
        isRemote: true
      });
      if (this.isHost) {
        this.send('welcome', {
          hostName: this.localName,
          mode: this.mode,
          roundSeconds: this.roundSeconds,
          players: this.getRosterSummary()
        });
      }
      if (this.cb.onPlayersChanged) this.cb.onPlayersChanged(this.getRosterSummary());
      this._setStatus(`Raum ${this.roomCode} · ${this.remotePlayers.size + 1} Spieler verbunden`, true);
    } else if (type === 'welcome') {
      if (payload.mode) this.mode = payload.mode;
      if (typeof payload.roundSeconds === 'number') this.roundSeconds = payload.roundSeconds;
      if (payload.hostName && !this.remotePlayers.has(from)) {
        this.remotePlayers.set(from, {
          id: from,
          name: payload.hostName,
          weapon: 'm4a1',
          team: 'alpha',
          hp: 100,
          kills: 0,
          deaths: 0,
          isRemote: true
        });
      }
      if (Array.isArray(payload.players)) {
        for (const p of payload.players) {
          if (p.id !== this.localId) this.remotePlayers.set(p.id, { ...p, isRemote: true });
        }
      }
      if (this.cb.onPlayersChanged) this.cb.onPlayersChanged(this.getRosterSummary());
      this._setStatus(`Raum ${this.roomCode} · ${this.remotePlayers.size + 1} Spieler verbunden`, true);
    } else if (this.cb.onEvent) {
      this.cb.onEvent(msg);
    }
  }
}
