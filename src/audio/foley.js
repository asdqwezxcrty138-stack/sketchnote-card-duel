// Web Audio API procedural sketchnote foley SFX
// Echoes the warm wooden marimba/kalimba + crisp fineliner/paper sound palette of the intro video!

class SketchnoteAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // Soft wooden kalimba/marimba pluck
  playNote(freq = 523.25, dur = 0.16, gainVal = 0.08, type = 'sine') {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  // Crisp paper slide / pen scratch
  playPaper(dur = 0.07, pitch = 1800, gainVal = 0.035) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(pitch, now);
    filter.Q.setValueAtTime(1.8, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  cardPlace() {
    this.playPaper(0.06, 2200, 0.04);
    this.playNote(587.33, 0.11, 0.06, 'triangle');
  }

  cardRemove() {
    this.playPaper(0.05, 1400, 0.03);
    this.playNote(440, 0.09, 0.05, 'sine');
  }

  reveal() {
    this.playPaper(0.09, 2400, 0.05);
    this.playNote(523.25, 0.14, 0.07, 'triangle');
    setTimeout(() => this.playNote(659.25, 0.16, 0.07, 'triangle'), 70);
  }

  clashHit() {
    this.playPaper(0.08, 700, 0.07);
    this.playNote(180, 0.14, 0.1, 'sawtooth');
  }

  block() {
    this.playNote(783.99, 0.14, 0.07, 'triangle');
    setTimeout(() => this.playNote(1046.5, 0.15, 0.05, 'sine'), 45);
  }

  heal() {
    this.playNote(587.33, 0.18, 0.06, 'sine');
    setTimeout(() => this.playNote(880, 0.22, 0.06, 'sine'), 80);
  }

  victory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this.playNote(f, 0.3, 0.08, 'triangle'), idx * 95);
    });
  }
}

export const sfx = new SketchnoteAudio();
