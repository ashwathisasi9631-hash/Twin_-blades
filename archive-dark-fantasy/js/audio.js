window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.AudioManager = (function () {
  const STORAGE_KEY = "twin_blades_audio_v1";

  class AudioManager {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;

      this.musicVolume = 0.7;
      this.sfxVolume = 0.85;
      this.muted = false;

      this.currentTrack = null;
      this.musicTimer = null;
      this.stepIndex = 0;

      this._loadSettings();
    }

    _loadSettings() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          if (typeof data.musicVolume === "number") this.musicVolume = data.musicVolume;
          if (typeof data.sfxVolume === "number") this.sfxVolume = data.sfxVolume;
          if (typeof data.muted === "boolean") this.muted = data.muted;
        }
      } catch (_) {
        // Ignore storage errors
      }
    }

    _saveSettings() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            musicVolume: this.musicVolume,
            sfxVolume: this.sfxVolume,
            muted: this.muted,
          })
        );
      } catch (_) {
        // Ignore storage errors
      }
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();

        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this._createNoiseBuffer();
        this._applyVolumes();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    _createNoiseBuffer() {
      if (!this.ctx) return;
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 1.2;
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    _applyVolumes() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const master = this.muted ? 0 : 1;
      this.masterGain.gain.setTargetAtTime(master, now, 0.02);
      this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.36, now, 0.03);
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume * 0.75, now, 0.02);
    }

    setMusicVolume(val) {
      this.musicVolume = Math.max(0, Math.min(1, val));
      this._applyVolumes();
      this._saveSettings();
    }

    setSfxVolume(val) {
      this.sfxVolume = Math.max(0, Math.min(1, val));
      this._applyVolumes();
      this._saveSettings();
    }

    toggleMute() {
      this.muted = !this.muted;
      this._applyVolumes();
      this._saveSettings();
      return this.muted;
    }

    playUiClick() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(1120, now + 0.05);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playJump() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(490, now + 0.14);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    playCoin() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [987.77, 1318.51].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }

    playSlashLeft() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      this._playWhoosh(now, 1800, 420, 0.13, 0.25);
      // Metallic crimson shimmer
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.11);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.13);
    }

    playSlashRight() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      this._playWhoosh(now, 1250, 260, 0.18, 0.32);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.18);
    }

    playSpecialAttack() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      this._playWhoosh(now, 2400, 180, 0.42, 0.42);
      // Thunder / twin-blade resonance
      [146.83, 220, 440, 880].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = i < 2 ? "sawtooth" : "sine";
        osc.frequency.setValueAtTime(freq * 1.4, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.6, now + 0.45);
        gain.gain.setValueAtTime(0.14 / (i * 0.5 + 1), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.5);
      });
    }

    playHit(heavy = false) {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = heavy ? "square" : "triangle";
      osc.frequency.setValueAtTime(heavy ? 185 : 260, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + (heavy ? 0.14 : 0.09));
      gain.gain.setValueAtTime(heavy ? 0.28 : 0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.15 : 0.1));
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.16);
      this._playWhoosh(now, 1500, 600, 0.06, 0.14);
    }

    playHurt() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.22);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    playEnemyAttack() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      this._playWhoosh(now, 750, 220, 0.14, 0.16);
    }

    playEnemyDefeat() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.28);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.31);
    }

    playBossRoar() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(98, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.65);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.72);
    }

    playVictory() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [293.66, 349.23, 440.0, 587.33]; // D minor -> heroic D5
      notes.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        const t = now + idx * 0.13;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    }

    playDefeat() {
      this.unlock();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [293.66, 261.63, 220.0, 174.61];
      notes.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        const t = now + idx * 0.18;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }

    _playWhoosh(startTime, freqStart, freqEnd, duration, level) {
      if (!this.noiseBuffer || !this.ctx) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(freqStart, startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, freqEnd), startTime + duration);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(level, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(startTime);
      src.stop(startTime + duration + 0.02);
    }

    startMusic(trackName) {
      if (this.currentTrack === trackName && this.musicTimer) return;
      this.stopMusic();
      this.currentTrack = trackName;
      this.stepIndex = 0;

      const tracks = {
        menu: {
          tempoMs: 360,
          bass: [146.83, 0, 110.0, 0, 130.81, 0, 116.54, 110.0],
          lead: [587.33, 0, 523.25, 440, 349.23, 0, 392.0, 440],
          wave: "triangle",
        },
        forest: {
          tempoMs: 310,
          bass: [146.83, 0, 146.83, 130.81, 116.54, 0, 110.0, 130.81],
          lead: [440, 523.25, 587.33, 0, 440, 392.0, 349.23, 0],
          wave: "triangle",
        },
        village: {
          tempoMs: 260,
          bass: [130.81, 130.81, 0, 116.54, 98.0, 98.0, 0, 110.0],
          lead: [392.0, 0, 466.16, 523.25, 392.0, 349.23, 311.13, 0],
          wave: "sawtooth",
        },
        battlefield: {
          tempoMs: 215,
          bass: [110.0, 110.0, 146.83, 110.0, 98.0, 98.0, 130.81, 98.0],
          lead: [440, 0, 523.25, 440, 659.25, 587.33, 523.25, 440],
          wave: "sawtooth",
        },
        castle: {
          tempoMs: 230,
          bass: [98.0, 0, 146.83, 130.81, 98.0, 0, 116.54, 110.0],
          lead: [392.0, 466.16, 587.33, 554.37, 466.16, 392.0, 349.23, 392.0],
          wave: "triangle",
        },
        demon: {
          tempoMs: 185,
          bass: [87.31, 87.31, 110.0, 87.31, 82.41, 82.41, 98.0, 110.0],
          lead: [349.23, 415.3, 523.25, 493.88, 415.3, 349.23, 329.63, 392.0],
          wave: "sawtooth",
        },
        boss: {
          tempoMs: 165,
          bass: [73.42, 73.42, 110.0, 73.42, 87.31, 87.31, 116.54, 110.0],
          lead: [293.66, 349.23, 440.0, 554.37, 587.33, 554.37, 440.0, 349.23],
          wave: "sawtooth",
        },
      };

      const pattern = tracks[trackName] || tracks.forest;
      this.musicTimer = setInterval(() => {
        if (!this.ctx || this.ctx.state !== "running" || this.muted || this.musicVolume <= 0.01) {
          return;
        }
        const i = this.stepIndex % pattern.bass.length;
        const now = this.ctx.currentTime;
        const bassFreq = pattern.bass[i];
        const leadFreq = pattern.lead[i];

        if (bassFreq > 0) {
          this._playMusicNote(bassFreq, now, pattern.tempoMs * 0.0009, "sawtooth", 0.16, 520);
        }
        if (leadFreq > 0) {
          this._playMusicNote(leadFreq, now, pattern.tempoMs * 0.00085, pattern.wave, 0.09, 1400);
        }
        this.stepIndex++;
      }, pattern.tempoMs);
    }

    _playMusicNote(freq, startTime, duration, type, peakGain, cutoff) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoff, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      this.currentTrack = null;
    }
  }

  return AudioManager;
})();
