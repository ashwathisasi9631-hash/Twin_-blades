window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.AudioManager = (function () {
  /**
   * Procedural Web Audio API synthesizer for blade slashes, hits, and state cues.
   */
  class AudioManager {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.muted = false;
    }

    _ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.35;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.35, this.ctx.currentTime);
      }
      return this.muted;
    }

    _tone(freqStart, freqEnd, duration, type = "triangle", volume = 0.25, delay = 0) {
      if (this.muted || !this._ensureContext()) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playSlash(side) {
      if (side === "left") {
        this._tone(440, 150, 0.13, "sawtooth", 0.16);
      } else {
        this._tone(620, 240, 0.13, "triangle", 0.18);
      }
    }

    playHit(isDualSync = false) {
      if (isDualSync) {
        this._tone(523.25, 783.99, 0.16, "sine", 0.28);
        this._tone(783.99, 1046.5, 0.22, "triangle", 0.24, 0.05);
      } else {
        this._tone(380, 620, 0.11, "triangle", 0.22);
      }
    }

    playDeflect() {
      this._tone(210, 110, 0.12, "square", 0.15);
    }

    playDamage() {
      this._tone(160, 52, 0.24, "sawtooth", 0.3);
    }

    playStepClear() {
      this._tone(440, 440, 0.1, "triangle", 0.22, 0);
      this._tone(554.37, 554.37, 0.1, "triangle", 0.22, 0.08);
      this._tone(659.25, 659.25, 0.18, "triangle", 0.25, 0.16);
    }

    playWin() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this._tone(n, n * 1.02, 0.24, "triangle", 0.25, idx * 0.09);
      });
    }

    playLose() {
      const notes = [330, 277.18, 220, 164.81];
      notes.forEach((n, idx) => {
        this._tone(n, n * 0.94, 0.24, "sawtooth", 0.2, idx * 0.11);
      });
    }
  }

  return AudioManager;
})();
