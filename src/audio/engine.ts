import { getSettings, subscribeSettings } from '../platform/settings';
import { load, sample, takes } from './samples';

// Web Audio graph and sound effects: synthesised, and recorded where a recording does it better
// (samples.ts; src/assets/sfx, all CC0). See docs/SPEC.md (M8) §3 and "Sound in the walk".

export type SfxId =
  | 'click'
  | 'gong'
  | 'thunder'
  | 'levelUp'
  | 'chime'
  | 'success'
  | 'danger'
  // The fight (CombatPage), played only while the fight is on screen.
  | 'slash'
  | 'impact'
  | 'spell'
  | 'whoosh'
  | 'crit'
  | 'hurt'
  | 'kill'
  // The walk: a roll's rush of cloth, and a monster's roar on seeing you.
  | 'roll'
  | 'roar';

/** Minimum gap between plays of the same sound, so catch-up and fast combat never flood. */
const MIN_GAP_MS: Record<SfxId, number> = {
  click: 40,
  gong: 1500,
  thunder: 250,
  levelUp: 600,
  chime: 350,
  success: 700,
  danger: 900,
  // A fight lands two or three blows a second; every one of them with a sound is a drum roll.
  // These are spaced so a fight has a rhythm under it rather than a din.
  slash: 220,
  impact: 220,
  spell: 260,
  whoosh: 300,
  crit: 350,
  hurt: 300,
  kill: 500,
  roll: 300,
  roar: 700,
};

/**
 * The recorded takes a sound plays (samples.ts), how loud, and whether its synthesised sound plays
 * under it too (a blade's ring under the slice) or is replaced. A sound whose takes have not arrived
 * plays the synthesised one alone.
 */
const RECORDED: Partial<Record<SfxId, { take: string; gain: number; layer: boolean }>> = {
  impact: { take: 'hit', gain: 0.7, layer: false },
  crit: { take: 'heavy', gain: 0.8, layer: true },
  hurt: { take: 'body', gain: 0.75, layer: false },
  slash: { take: 'slice', gain: 0.35, layer: true },
  roll: { take: 'cloth', gain: 0.6, layer: false },
};

class AudioEngine {
  ctx: AudioContext | null = null;
  master!: GainNode;
  sfxBus!: GainNode;
  musicBus!: GainNode;
  /** The walk's ambience (wind, birds, a river, a town), under the sound effects' volume. */
  ambientBus!: GainNode;
  reverb!: ConvolverNode;
  /**
   * Where music and effects send their echo: into the one reverb, each at its own bus's volume, so
   * the Music slider at 0 silences the music's echo too and not only its dry sound.
   */
  musicReverb!: GainNode;
  sfxReverb!: GainNode;
  private noise: AudioBuffer | null = null;
  private lastPlayed: Partial<Record<SfxId, number>> = {};
  private unlockListeners: (() => void)[] = [];

  constructor() {
    subscribeSettings(() => this.applyVolumes());
  }

  /** Create the context on the first user gesture (browsers block audio before one). */
  installUnlock(): void {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      this.ensure();
      void this.ctx?.resume();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
  }

  onUnlock(fn: () => void): void {
    if (this.ctx) fn();
    else this.unlockListeners.push(fn);
  }

  get ready(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  private ensure(): void {
    if (this.ctx) return;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.connect(ctx.destination);
    this.sfxBus = ctx.createGain();
    this.sfxBus.connect(this.master);
    this.musicBus = ctx.createGain();
    this.musicBus.connect(this.master);
    this.ambientBus = ctx.createGain();
    this.ambientBus.connect(this.master);
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(3.2, 2.4);
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    this.reverb.connect(wet);
    wet.connect(this.master);
    this.musicReverb = ctx.createGain();
    this.musicReverb.connect(this.reverb);
    this.sfxReverb = ctx.createGain();
    this.sfxReverb.connect(this.reverb);
    this.applyVolumes();
    for (const fn of this.unlockListeners.splice(0)) fn();
  }

  applyVolumes(): void {
    if (!this.ctx) return;
    const s = getSettings();
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(s.muted ? 0 : s.masterVolume, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(s.sfxVolume, t, 0.05);
    this.musicBus.gain.setTargetAtTime(s.musicVolume, t, 0.2);
    this.sfxReverb.gain.setTargetAtTime(s.sfxVolume, t, 0.05);
    this.musicReverb.gain.setTargetAtTime(s.musicVolume, t, 0.2);
    this.ambientBus.gain.setTargetAtTime(s.sfxVolume * 0.8, t, 0.2);
  }

  /**
   * A recorded take of `name` (one of name-0, name-1… at random, or name itself), a little higher
   * or lower each time so a repeat is never quite the same. False if it has not arrived yet.
   */
  playTake(name: string, gain: number, pitch = 1): boolean {
    if (!this.ready || getSettings().muted) return false;
    const ctx = this.ctx!;
    const n = takes(name);
    const which = n ? `${name}-${Math.floor(Math.random() * n)}` : name;
    const buf = sample(ctx, which);
    // Send for every take, so the next one asked for is there.
    for (let i = 0; i < n; i++) void load(ctx, `${name}-${i}`);
    if (!buf) return false;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = pitch * (0.93 + Math.random() * 0.14);
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(g);
    g.connect(this.sfxBus);
    src.start();
    return true;
  }

  /** The echo send for a sound going to `dest`: the music's for music, the effects' for the rest. */
  reverbFor(dest?: AudioNode): GainNode {
    return dest === this.musicBus ? this.musicReverb : this.sfxReverb;
  }

  /** A generated reverb tail: decaying stereo noise. */
  private impulse(seconds: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  private noiseBuffer(): AudioBuffer {
    if (this.noise) return this.noise;
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return (this.noise = buf);
  }

  /** One enveloped oscillator partial. */
  tone(opts: {
    freq: number;
    type?: OscillatorType;
    start?: number;
    attack?: number;
    decay: number;
    gain: number;
    bendFrom?: number;
    dest?: AudioNode;
    reverb?: number;
  }): void {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + (opts.start ?? 0);
    const osc = ctx.createOscillator();
    osc.type = opts.type ?? 'sine';
    if (opts.bendFrom) {
      osc.frequency.setValueAtTime(opts.bendFrom, t0);
      osc.frequency.exponentialRampToValueAtTime(opts.freq, t0 + 0.08);
    } else {
      osc.frequency.setValueAtTime(opts.freq, t0);
    }
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(opts.gain, t0 + (opts.attack ?? 0.005));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + (opts.attack ?? 0.005) + opts.decay);
    osc.connect(env);
    env.connect(opts.dest ?? this.sfxBus);
    if (opts.reverb) {
      const send = ctx.createGain();
      send.gain.value = opts.reverb;
      env.connect(send);
      send.connect(this.reverbFor(opts.dest));
    }
    osc.start(t0);
    osc.stop(t0 + (opts.attack ?? 0.005) + opts.decay + 0.05);
  }

  /** Filtered noise burst. */
  noiseBurst(opts: { start?: number; decay: number; gain: number; type: BiquadFilterType; freq: number; freqEnd?: number; q?: number; reverb?: number }): void {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + (opts.start ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer();
    const filter = ctx.createBiquadFilter();
    filter.type = opts.type;
    filter.Q.value = opts.q ?? 0.7;
    filter.frequency.setValueAtTime(opts.freq, t0);
    if (opts.freqEnd) filter.frequency.exponentialRampToValueAtTime(opts.freqEnd, t0 + opts.decay);
    const env = ctx.createGain();
    env.gain.setValueAtTime(opts.gain, t0);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.decay);
    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxBus);
    if (opts.reverb) {
      const send = ctx.createGain();
      send.gain.value = opts.reverb;
      env.connect(send);
      send.connect(this.sfxReverb);
    }
    src.start(t0);
    src.stop(t0 + opts.decay + 0.05);
  }

  play(id: SfxId, pitch = 1): void {
    if (!this.ready || getSettings().muted) return;
    const now = performance.now();
    if (now - (this.lastPlayed[id] ?? 0) < MIN_GAP_MS[id]) return;
    this.lastPlayed[id] = now;
    const rec = RECORDED[id];
    if (rec && this.playTake(rec.take, rec.gain, pitch) && !rec.layer) return;
    RECIPES[id](this, pitch);
  }
}

// Pentatonic pitches (D major) used across the effects so they sit inside the music.
const D5 = 587.33, E5 = 659.25, FS5 = 739.99, A5 = 880, B5 = 987.77, D6 = 1174.66;

const RECIPES: Record<SfxId, (a: AudioEngine, pitch: number) => void> = {
  click: (a) => a.tone({ freq: 1320, type: 'triangle', decay: 0.04, gain: 0.05 }),

  // Temple gong: inharmonic partials over a low fundamental, with a breathy swell.
  gong: (a) => {
    const base = 98;
    [1, 1.52, 2.03, 2.74, 3.19, 4.1].forEach((ratio, i) => {
      a.tone({ freq: base * ratio, attack: 0.02, decay: 4.5 - i * 0.5, gain: 0.22 / (1 + i * 0.7), reverb: 0.5 });
    });
    a.noiseBurst({ decay: 1.4, gain: 0.05, type: 'bandpass', freq: 400, freqEnd: 120, q: 2, reverb: 0.4 });
  },

  // Crack, then a rolling rumble.
  thunder: (a) => {
    a.noiseBurst({ decay: 0.12, gain: 0.55, type: 'highpass', freq: 2500 });
    a.noiseBurst({ start: 0.03, decay: 2.6, gain: 0.5, type: 'lowpass', freq: 900, freqEnd: 60, reverb: 0.6 });
    a.tone({ freq: 45, bendFrom: 70, attack: 0.05, decay: 2, gain: 0.25 });
  },

  // Rising bell arpeggio.
  levelUp: (a) => {
    [D5, E5, FS5, A5, D6].forEach((f, i) => {
      a.tone({ freq: f, type: 'triangle', start: i * 0.075, decay: 0.7, gain: 0.09, reverb: 0.3 });
      a.tone({ freq: f * 2.76, start: i * 0.075, decay: 0.25, gain: 0.02 });
    });
  },

  chime: (a) => {
    a.tone({ freq: B5, decay: 1.2, gain: 0.09, reverb: 0.4 });
    a.tone({ freq: B5 * 2.4, decay: 0.5, gain: 0.03 });
    a.tone({ freq: D6 * 1.5, start: 0.09, decay: 1, gain: 0.06, reverb: 0.4 });
  },

  success: (a) => {
    a.tone({ freq: D5, type: 'sine', decay: 0.5, gain: 0.07, reverb: 0.2 });
    a.tone({ freq: A5, type: 'sine', start: 0.09, decay: 0.6, gain: 0.07, reverb: 0.2 });
  },

  danger: (a) => {
    a.tone({ freq: 196, bendFrom: 262, type: 'sawtooth', attack: 0.01, decay: 0.7, gain: 0.05 });
    a.tone({ freq: 98, type: 'sine', attack: 0.01, decay: 0.9, gain: 0.12 });
  },

  // A blade: a bright hiss that sweeps down, with a thin ring of steel under it.
  slash: (a, pitch) => {
    a.noiseBurst({ decay: 0.14, gain: 0.16, type: 'bandpass', freq: 5200 * pitch, freqEnd: 1600, q: 1.4 });
    a.tone({ freq: 2100 * pitch, type: 'triangle', attack: 0.002, decay: 0.12, gain: 0.018 });
  },

  // A fist or a staff: a low thump and the slap of contact.
  impact: (a, pitch) => {
    a.tone({ freq: 70 * pitch, bendFrom: 140 * pitch, attack: 0.002, decay: 0.16, gain: 0.2 });
    a.noiseBurst({ decay: 0.06, gain: 0.12, type: 'lowpass', freq: 1400 });
  },

  // Qi let loose: a short bell in the element's own pitch (see ELEMENT_PITCH in the battle screen).
  spell: (a, pitch) => {
    a.tone({ freq: A5 * pitch, type: 'sine', decay: 0.35, gain: 0.05, reverb: 0.35 });
    a.tone({ freq: A5 * pitch * 1.5, type: 'triangle', start: 0.03, decay: 0.25, gain: 0.025, reverb: 0.3 });
    a.noiseBurst({ decay: 0.18, gain: 0.03, type: 'highpass', freq: 3000 });
  },

  // Air: a soft rising sweep, for a blow that finds nothing.
  whoosh: (a) => {
    a.noiseBurst({ decay: 0.22, gain: 0.07, type: 'bandpass', freq: 600, freqEnd: 2400, q: 0.9 });
  },

  // A crit: a hard crack with a bright ring after it.
  crit: (a) => {
    a.noiseBurst({ decay: 0.08, gain: 0.3, type: 'highpass', freq: 3200 });
    a.tone({ freq: D6, type: 'triangle', start: 0.02, decay: 0.4, gain: 0.05, reverb: 0.3 });
    a.tone({ freq: 60, bendFrom: 120, attack: 0.002, decay: 0.2, gain: 0.18 });
  },

  // Struck: dull and close, lower than anything you deal.
  hurt: (a) => {
    a.tone({ freq: 55, bendFrom: 95, attack: 0.002, decay: 0.22, gain: 0.22 });
    a.noiseBurst({ decay: 0.1, gain: 0.08, type: 'lowpass', freq: 500 });
  },

  // A roll: a rush of air (cloth, once the recording has arrived).
  roll: (a) => {
    a.noiseBurst({ decay: 0.25, gain: 0.06, type: 'bandpass', freq: 900, freqEnd: 300, q: 0.8 });
  },

  // A beast that has seen you: a rough low growl rising into a bellow and falling away, its throat
  // a band of noise over it. Lower for a bigger beast (`pitch`).
  roar: (a, pitch) => {
    a.tone({ freq: 62 * pitch, bendFrom: 95 * pitch, type: 'sawtooth', attack: 0.12, decay: 0.85, gain: 0.05, reverb: 0.25 });
    a.tone({ freq: 47 * pitch, bendFrom: 70 * pitch, type: 'square', attack: 0.15, decay: 0.75, gain: 0.02 });
    a.noiseBurst({ decay: 0.8, gain: 0.07, type: 'bandpass', freq: 520 * pitch, freqEnd: 170 * pitch, q: 1.3, reverb: 0.3 });
  },

  // The foe falls: a drop of ink, a low bell settling.
  kill: (a) => {
    a.tone({ freq: FS5, type: 'sine', decay: 0.6, gain: 0.05, reverb: 0.5 });
    a.tone({ freq: D5 / 2, type: 'sine', start: 0.05, decay: 0.9, gain: 0.08, reverb: 0.4 });
    a.noiseBurst({ decay: 0.3, gain: 0.04, type: 'lowpass', freq: 800, freqEnd: 200 });
  },
};

export const audio = new AudioEngine();

/** Each element's spell sounds at its own pitch, so the five can be told apart by ear. */
export const ELEMENT_PITCH: Record<'earth' | 'water' | 'wood' | 'fire' | 'metal', number> = { earth: 0.75, water: 0.89, wood: 1, fire: 1.19, metal: 1.33 };

/** `pitch` scales the sound up or down (1 is as written); only some recipes use it. */
export function playSfx(id: SfxId, pitch = 1): void {
  audio.play(id, pitch);
}

/** A footstep on this ground (grass, stone, snow or wood), soft: recorded only, or nothing. */
export function playStep(surface: 'grass' | 'concrete' | 'snow' | 'wood', gain = 0.32): void {
  audio.playTake(`step-${surface}`, gain);
}

/**
 * The walk's ambience: loops (amb-country, amb-birds, amb-river…) each at a loudness from 0 to 1,
 * eased toward whatever it is told, so walking toward a river brings it up and walking into town
 * brings the crowd. A loop not yet arrived starts when it does. `stop` fades everything out.
 */
class Ambience {
  private loops = new Map<string, { src: AudioBufferSourceNode; gain: GainNode } | 'loading'>();
  private want: Record<string, number> = {};

  set(levels: Record<string, number>): void {
    this.want = levels;
    if (!audio.ready) return;
    const ctx = audio.ctx!;
    const t = ctx.currentTime;
    for (const [name, level] of Object.entries(levels)) {
      const have = this.loops.get(name);
      if (!have && level > 0.01) {
        this.loops.set(name, 'loading');
        void load(ctx, name).then((buf) => {
          // Stopped while it was on its way: it is not wanted now.
          if (this.loops.get(name) !== 'loading') return;
          if (!buf || !audio.ready) {
            this.loops.delete(name);
            return;
          }
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          const gain = ctx.createGain();
          gain.gain.value = 0;
          src.connect(gain);
          gain.connect(audio.ambientBus);
          src.start();
          this.loops.set(name, { src, gain });
          gain.gain.setTargetAtTime(this.want[name] ?? 0, ctx.currentTime, 1.2);
        });
      } else if (have && have !== 'loading') {
        have.gain.gain.setTargetAtTime(level, t, 1.2);
      }
    }
    for (const [name, have] of this.loops) {
      if (have !== 'loading' && !(name in levels)) have.gain.gain.setTargetAtTime(0, t, 1.2);
    }
  }

  stop(): void {
    this.want = {};
    if (!audio.ctx) return;
    const t = audio.ctx.currentTime;
    for (const [name, have] of this.loops) {
      this.loops.delete(name);
      if (have === 'loading') continue;
      have.gain.gain.setTargetAtTime(0, t, 0.6);
      have.src.stop(t + 3);
    }
  }
}

export const ambience = new Ambience();
