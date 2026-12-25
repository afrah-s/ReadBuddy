import type { MoodId } from "./moods";

/**
 * Pure Web Audio API procedural soundscape & story SFX engine.
 * - Zero external MP3s, zero copyright concerns, works offline on Cloudflare Pages.
 * - Smooth fade-in/fade-out synced with the Bulbul narrator audio player.
 * - Includes paper page-turn rustle SFX and mood-specific dramatic cues
 *   (e.g., triple wooden knock for Horror).
 */
export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bedGain: GainNode | null = null;
  private bedCleanup: (() => void) | null = null;
  private activeMood: MoodId | null = null;
  private volume = 0.28;
  private isBedPlaying = false;
  private sfxTimer: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1.0;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink-ish filtered noise
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 2.8;
    }
    return buffer;
  }

  setVolume(nextVolume: number) {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.ctx && this.bedGain && this.isBedPlaying) {
      this.bedGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.bedGain.gain.setTargetAtTime(
        this.volume * 0.55,
        this.ctx.currentTime,
        0.18
      );
    }
  }

  startAmbient(mood: MoodId) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (this.isBedPlaying && this.activeMood === mood) {
      this.bedGain?.gain.setTargetAtTime(
        this.volume * 0.55,
        ctx.currentTime,
        0.3
      );
      return;
    }

    this.stopAmbientImmediate();

    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.0001;
    bedGain.connect(this.masterGain);

    const stopFns: Array<() => void> = [];

    const addOsc = (
      type: OscillatorType,
      freq: number,
      gainValue: number,
      filterFreq?: number
    ) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gainValue;

      if (filterFreq) {
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = filterFreq;
        osc.connect(filter);
        filter.connect(g);
      } else {
        osc.connect(g);
      }
      g.connect(bedGain);
      osc.start();
      stopFns.push(() => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore already stopped
        }
      });
      return { osc, gain: g };
    };

    const addLfo = (
      target: AudioParam,
      rateHz: number,
      depth: number
    ) => {
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = rateHz;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = depth;
      lfo.connect(lfoGain);
      lfoGain.connect(target);
      lfo.start();
      stopFns.push(() => {
        try {
          lfo.stop();
          lfo.disconnect();
        } catch {
          // ignore
        }
      });
    };

    const addNoise = (
      filterType: BiquadFilterType,
      freq: number,
      q: number,
      gainValue: number,
      lfoRate?: number,
      lfoDepth?: number
    ) => {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 4);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = freq;
      filter.Q.value = q;

      const g = ctx.createGain();
      g.gain.value = gainValue;

      src.connect(filter);
      filter.connect(g);
      g.connect(bedGain);
      src.start();

      if (lfoRate && lfoDepth) {
        addLfo(filter.frequency, lfoRate, lfoDepth);
      }

      stopFns.push(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore
        }
      });
    };

    if (mood === "horror") {
      // Eerie detuned dark drone + howling wind + periodic distant tension rumble
      const o1 = addOsc("sawtooth", 55, 0.14, 180);
      const o2 = addOsc("sawtooth", 58.27, 0.1, 160); // eerie minor-second beat
      addOsc("sine", 110, 0.06, 220);
      addOsc("triangle", 164.81, 0.025, 340);
      addLfo(o1.gain.gain, 0.12, 0.04);
      addLfo(o2.osc.frequency, 0.09, 0.8);
      addNoise("bandpass", 360, 2.2, 0.24, 0.07, 170);

      // Subtle eerie pulse every ~11s while listening
      this.sfxTimer = window.setInterval(() => {
        if (this.isBedPlaying && this.activeMood === "horror") {
          this.playSubSwell(0.32);
        }
      }, 11000);
    } else if (mood === "mystery") {
      // Midnight rain + moody indigo fifth drone + subtle soft tick
      addOsc("sine", 73.42, 0.11, 240); // D2
      addOsc("triangle", 110, 0.05, 300); // A2
      addOsc("sine", 174.61, 0.03, 400); // F3 (minor)
      addNoise("lowpass", 950, 0.7, 0.16, 0.15, 220);

      this.sfxTimer = window.setInterval(() => {
        if (this.isBedPlaying && this.activeMood === "mystery") {
          this.playSoftTick();
        }
      }, 1800);
    } else if (mood === "adventure") {
      // Open shimmering fantasy chord pad (D - A - E - F#) + breeze
      const p1 = addOsc("triangle", 146.83, 0.06, 520);
      addOsc("sine", 220, 0.05, 620);
      const p3 = addOsc("triangle", 329.63, 0.03, 740);
      addLfo(p1.gain.gain, 0.14, 0.025);
      addLfo(p3.gain.gain, 0.1, 0.015);
      addNoise("bandpass", 720, 0.8, 0.07, 0.11, 240);
    } else if (mood === "warm") {
      // Soft sepia hearth chord (F - A - C)
      const w1 = addOsc("sine", 174.61, 0.065, 420);
      addOsc("sine", 220, 0.045, 480);
      addOsc("sine", 261.63, 0.035, 520);
      addLfo(w1.gain.gain, 0.11, 0.02);
      addNoise("lowpass", 420, 0.5, 0.04);
    } else {
      // Calm study hum (very gentle warm air)
      addOsc("sine", 130.81, 0.035, 260);
      addOsc("sine", 196.0, 0.02, 320);
      addNoise("lowpass", 340, 0.4, 0.03);
    }

    this.bedGain = bedGain;
    this.activeMood = mood;
    this.isBedPlaying = true;
    this.bedCleanup = () => {
      if (this.sfxTimer !== null) {
        window.clearInterval(this.sfxTimer);
        this.sfxTimer = null;
      }
      for (const stop of stopFns) stop();
      try {
        bedGain.disconnect();
      } catch {
        // ignore
      }
    };

    const now = ctx.currentTime;
    bedGain.gain.cancelScheduledValues(now);
    bedGain.gain.setValueAtTime(0.0001, now);
    bedGain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, this.volume * 0.55),
      now + 1.1
    );
  }

  stopAmbient() {
    if (!this.ctx || !this.bedGain) {
      this.stopAmbientImmediate();
      return;
    }

    if (this.sfxTimer !== null) {
      window.clearInterval(this.sfxTimer);
      this.sfxTimer = null;
    }

    const oldCleanup = this.bedCleanup;
    const oldGain = this.bedGain;
    const now = this.ctx.currentTime;
    this.isBedPlaying = false;
    this.activeMood = null;
    this.bedGain = null;
    this.bedCleanup = null;

    oldGain.gain.cancelScheduledValues(now);
    oldGain.gain.setValueAtTime(Math.max(0.0001, oldGain.gain.value), now);
    oldGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    window.setTimeout(() => {
      oldCleanup?.();
    }, 700);
  }

  private stopAmbientImmediate() {
    if (this.sfxTimer !== null) {
      window.clearInterval(this.sfxTimer);
      this.sfxTimer = null;
    }
    this.bedCleanup?.();
    this.bedCleanup = null;
    this.bedGain = null;
    this.activeMood = null;
    this.isBedPlaying = false;
  }

  /** Realistic soft paper-turn rustle when flipping book pages. */
  playPageTurn() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 0.36);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2600, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 0.32);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.35);
  }

  /** Three eerie muffled wooden knocks for horror moments. */
  playTripleKnock() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const delays = [0, 0.38, 0.78];
    const baseNow = ctx.currentTime + 0.03;

    for (const offset of delays) {
      const t = baseNow + offset;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(132, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.11);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.45, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.16);

      // Woody tap transient
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 0.08);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 420;
      bp.Q.value = 2.8;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.28, t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);

      noise.connect(bp);
      bp.connect(ng);
      ng.connect(this.masterGain);
      noise.start(t);
      noise.stop(t + 0.08);
    }
  }

  /** Deep cinematic sub-bass swell for horror climax or suspense beats. */
  playSubSwell(intensity = 0.45) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(68, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 1.4);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(0.01, intensity * 0.4), now + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.6);
  }

  private playSoftTick() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = 920;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.04, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playMoodCue(mood: MoodId) {
    if (mood === "horror") {
      this.playTripleKnock();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    if (mood === "mystery") {
      // Sparse eerie two-note bell
      [293.66, 277.18].forEach((freq, i) => {
        const t = now + i * 0.34;
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.18, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
        osc.connect(g);
        g.connect(this.masterGain!);
        osc.start(t);
        osc.stop(t + 1.05);
      });
    } else if (mood === "adventure") {
      // Uplifting shimmering arpeggio
      [293.66, 369.99, 440, 587.33].forEach((freq, i) => {
        const t = now + i * 0.12;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        osc.connect(g);
        g.connect(this.masterGain!);
        osc.start(t);
        osc.stop(t + 0.95);
      });
    } else if (mood === "warm") {
      // Gentle warm triad
      [261.63, 329.63, 392.0].forEach((freq, i) => {
        const t = now + i * 0.08;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.1, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
        osc.connect(g);
        g.connect(this.masterGain!);
        osc.start(t);
        osc.stop(t + 1.25);
      });
    } else {
      // Soft calm chime
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 523.25;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.85);
    }
  }

  dispose() {
    this.stopAmbientImmediate();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
