// ArcadeAudio.js — Zero-dependency procedural Web Audio SFX for Bloxy Rivals
// Eliminates broken .mp3 404s and adds punchy arcade combat feedback.

export class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensure() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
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

  _tone(freqStart, freqEnd, duration, type = 'triangle', gainVal = 0.14) {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playHit(isCrit = false) {
    this._tone(isCrit ? 520 : 280, isCrit ? 190 : 95, isCrit ? 0.12 : 0.08, isCrit ? 'sawtooth' : 'square', isCrit ? 0.16 : 0.1);
  }

  playKill(comboCount = 1) {
    const boost = Math.min(comboCount, 10) * 45;
    this._tone(360 + boost, 720 + boost, 0.16, 'triangle', 0.15);
    setTimeout(() => this._tone(540 + boost, 980 + boost, 0.14, 'sine', 0.12), 55);
  }

  playPowerUp() {
    [440, 554, 659, 880].forEach((f, idx) => {
      setTimeout(() => this._tone(f, f * 1.04, 0.11, 'sine', 0.12), idx * 45);
    });
  }

  playHurt() {
    this._tone(160, 55, 0.18, 'sawtooth', 0.16);
  }

  playStart() {
    [330, 440, 660].forEach((f, idx) => {
      setTimeout(() => this._tone(f, f * 1.02, 0.1, 'triangle', 0.12), idx * 60);
    });
  }
}
