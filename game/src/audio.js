// audio.js — all of the game's sounds, synthesised live with WebAudio.
// No audio files are shipped: every effect is an original oscillator or
// filtered-noise gesture composed in code.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  /** Must be called from a user gesture at least once; browsers block audio before that. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  _tone({ freq = 440, freqEnd = null, dur = 0.15, type = 'sine', gain = 0.2, when = 0 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  _noise({ dur = 0.2, gain = 0.2, filterFreq = 1200, type = 'bandpass', when = 0, q = 1 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;
    filter.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur);
  }

  /** Soft UI click. */
  click() {
    this._tone({ freq: 660, freqEnd: 520, dur: 0.07, type: 'triangle', gain: 0.12 });
  }

  /** Bright two-note pickup chime. */
  pickup() {
    this._tone({ freq: 880, dur: 0.12, type: 'sine', gain: 0.16 });
    this._tone({ freq: 1318, dur: 0.22, type: 'sine', gain: 0.14, when: 0.08 });
  }

  /** Heavy cabinet clunk. */
  clunk() {
    this._tone({ freq: 140, freqEnd: 70, dur: 0.18, type: 'square', gain: 0.14 });
    this._noise({ dur: 0.1, gain: 0.1, filterFreq: 300, type: 'lowpass' });
  }

  /** A match being struck: a short rasp, then a soft flare. */
  strike() {
    this._noise({ dur: 0.16, gain: 0.25, filterFreq: 3200, type: 'highpass' });
    this._tone({ freq: 190, freqEnd: 320, dur: 0.25, type: 'sawtooth', gain: 0.05, when: 0.1 });
  }

  /** Oil glugging into the reservoir. */
  pour() {
    for (let i = 0; i < 4; i++) {
      this._tone({ freq: 300 - i * 40, freqEnd: 180 - i * 30, dur: 0.14, type: 'sine', gain: 0.12, when: i * 0.13 });
    }
  }

  /** The lamp catching: a warm swell, then a low steady hum underneath. */
  lampLit() {
    this._tone({ freq: 220, freqEnd: 440, dur: 0.7, type: 'sine', gain: 0.12 });
    this._tone({ freq: 330, freqEnd: 660, dur: 0.7, type: 'triangle', gain: 0.07, when: 0.12 });
    this._tone({ freq: 440, freqEnd: 880, dur: 0.9, type: 'sine', gain: 0.08, when: 0.25 });
  }

  /** Mackerel the cat: a small questioning meow. */
  meow() {
    this._tone({ freq: 620, freqEnd: 940, dur: 0.22, type: 'sine', gain: 0.14 });
    this._tone({ freq: 940, freqEnd: 700, dur: 0.16, type: 'sine', gain: 0.1, when: 0.2 });
  }

  /** Distant thunder under a lightning flash. */
  thunder() {
    this._noise({ dur: 1.4, gain: 0.16, filterFreq: 140, type: 'lowpass', q: 0.6 });
  }

  /** The win arpeggio: the light is lit. */
  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this._tone({ freq, dur: 0.5, type: 'triangle', gain: 0.13, when: i * 0.13 });
    });
    this._tone({ freq: 1046.5, dur: 0.9, type: 'sine', gain: 0.1, when: 0.55 });
  }
}
