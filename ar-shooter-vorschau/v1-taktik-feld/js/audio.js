// PROJEKT EX — Web Audio API Synthesizer & Haptik (AR-Shooter V1 Taktik-Feld)
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;
    this.droneOsc = null;
    this.droneGain = null;
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sr * 1.2, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) this.stopDroneLoop();
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  vibrate(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {}
  }

  playShot(weaponId) {
    const ctx = this._ensureCtx();
    const vibMap = { m4a1: 18, shotgun: [38, 18, 22], glock: 14, ak47: 26 };
    this.vibrate(vibMap[weaponId] || 18);
    if (!ctx) return;

    const now = ctx.currentTime;

    // Noise burst for gunshot crack
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Punchy low body oscillator
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();

    if (weaponId === 'shotgun') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + 0.24);
      gain.gain.setValueAtTime(0.65, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.19);
      oscGain.gain.setValueAtTime(0.62, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      // Subtle pump rack sound after 220ms
      setTimeout(() => this._playClick(420, 0.04, 0.14), 210);
      setTimeout(() => this._playClick(580, 0.045, 0.16), 310);
    } else if (weaponId === 'ak47') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1050, now);
      filter.Q.value = 0.7;
      gain.gain.setValueAtTime(0.55, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
      oscGain.gain.setValueAtTime(0.45, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    } else if (weaponId === 'glock') {
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(750, now);
      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.075);
      oscGain.gain.setValueAtTime(0.32, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    } else {
      // M4A1 crisp tactical 5.56mm
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1450, now);
      filter.Q.value = 0.85;
      gain.gain.setValueAtTime(0.48, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(185, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.09);
      oscGain.gain.setValueAtTime(0.36, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
    }

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.3);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  _playClick(freq, dur = 0.04, vol = 0.15) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  playEmpty() {
    this._playClick(680, 0.03, 0.12);
  }

  playReload() {
    this.vibrate([12, 60, 18]);
    this._playClick(340, 0.05, 0.16);
    setTimeout(() => this._playClick(520, 0.05, 0.18), 260);
    setTimeout(() => this._playClick(760, 0.06, 0.20), 620);
  }

  playHit(isKill = false) {
    const ctx = this._ensureCtx();
    this.vibrate(isKill ? [20, 30, 35] : 14);
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isKill ? 980 : 1320, now);
    osc.frequency.exponentialRampToValueAtTime(isKill ? 1560 : 720, now + (isKill ? 0.14 : 0.055));
    g.gain.setValueAtTime(isKill ? 0.28 : 0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (isKill ? 0.16 : 0.06));
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playShieldToggle(active) {
    const ctx = this._ensureCtx();
    this.vibrate(15);
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(active ? 220 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(active ? 640 : 180, now + 0.18);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playShieldReflect() {
    const ctx = this._ensureCtx();
    this.vibrate([16, 20, 16]);
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  playGrenadeThrow() {
    this._playClick(880, 0.04, 0.15);
    this.vibrate(18);
  }

  playExplosion() {
    const ctx = this._ensureCtx();
    this.vibrate([65, 30, 80]);
    if (!ctx) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(820, now);
    filter.frequency.exponentialRampToValueAtTime(65, now + 0.72);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.8, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.78);

    noise.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.8);

    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(95, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.55);
    subG.gain.setValueAtTime(0.75, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    sub.connect(subG);
    subG.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.62);
  }

  playEmpJammer() {
    const ctx = this._ensureCtx();
    this.vibrate([25, 25, 40]);
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.36);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playDecoyPing() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.14);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  startDroneLoop() {
    const ctx = this._ensureCtx();
    if (!ctx || this.droneOsc) return;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = 112;
    lfo.frequency.value = 18;
    lfoGain.gain.value = 14;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'bandpass';
    filter.frequency.value = 280;
    filter.Q.value = 1.6;

    g.gain.value = 0.045;
    osc.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    osc.start();
    lfo.start();
    this.droneOsc = { osc, lfo };
    this.droneGain = g;
  }

  stopDroneLoop() {
    if (this.droneOsc) {
      try { this.droneOsc.osc.stop(); } catch (_) {}
      try { this.droneOsc.lfo.stop(); } catch (_) {}
      this.droneOsc = null;
      this.droneGain = null;
    }
  }
}
