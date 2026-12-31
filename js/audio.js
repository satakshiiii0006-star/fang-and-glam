/* Lightweight Web Audio Synthesizer for UI sparkle chimes, clicks, and runway fanfare. */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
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

  tone(freq, start, dur, type = 'triangle', gainPeak = 0.08, endFreq = null) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + start + dur);
    }
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    gain.gain.linearRampToValueAtTime(gainPeak, ctx.currentTime + start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + dur + 0.02);
  }

  click() {
    this.tone(620, 0, 0.055, 'sine', 0.05, 420);
  }

  sparkle() {
    this.tone(784, 0, 0.14, 'triangle', 0.06, 987);
    this.tone(1174, 0.045, 0.18, 'sine', 0.055, 1396);
    this.tone(1568, 0.09, 0.24, 'sine', 0.045, 1760);
  }

  makeup() {
    this.tone(880, 0, 0.1, 'sine', 0.05, 1108);
    this.tone(1318, 0.04, 0.18, 'triangle', 0.045, 1568);
  }

  camera() {
    this.tone(240, 0, 0.045, 'square', 0.06, 90);
    this.tone(1200, 0.04, 0.14, 'sine', 0.045, 1800);
  }

  fanfare(stars = 5) {
    const notes = stars >= 4 ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
    notes.forEach((n, i) => {
      this.tone(n, i * 0.09, 0.42, 'triangle', 0.075);
      this.tone(n * 2, i * 0.09 + 0.02, 0.3, 'sine', 0.03);
    });
  }
}

export const sound = new SoundEngine();
