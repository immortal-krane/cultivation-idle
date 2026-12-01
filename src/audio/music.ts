import { getSettings, subscribeSettings } from '../platform/settings';
import { audio } from './engine';

// Generative ambient guqin music. See docs/SPEC.md (M8) §3.

export type Mood = 'day' | 'night' | 'tribulation';

const ROOT = 146.83; // D3
/** Scale degrees as semitones from D. */
const SCALES: Record<Exclude<Mood, 'tribulation'>, number[]> = {
  day: [0, 2, 4, 7, 9], // D major pentatonic
  night: [0, 3, 5, 7, 10], // D minor pentatonic
};

const LOOKAHEAD_SEC = 1.5;
const TICK_MS = 400;

class Music {
  private timer: ReturnType<typeof setInterval> | null = null;
  private mood: Mood = 'day';
  private nextNoteAt = 0;
  private walk = 5;
  private phraseLeft = 0;
  private droneGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private running = false;

  start(): void {
    if (this.running) return;
    this.running = true;
    audio.onUnlock(() => {
      if (!this.running || this.timer) return;
      this.startDrone();
      this.nextNoteAt = audio.ctx!.currentTime + 2;
      this.timer = setInterval(() => this.schedule(), TICK_MS);
    });
  }

  stop(): void {
    this.running = false;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    const ctx = audio.ctx;
    if (ctx && this.droneGain) {
      this.droneGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.8);
      const oscs = this.droneOscs;
      setTimeout(() => oscs.forEach((o) => o.stop()), 4000);
    }
    this.droneOscs = [];
    this.droneGain = null;
  }

  constructor() {
    // The drone can be switched off on its own, under Settings (settings.drone).
    subscribeSettings(() => this.applyDrone());
  }

  setMood(mood: Mood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.applyDrone();
  }

  /** How loud the drone sits now: by mood, or silent when switched off. */
  private droneLevel(): number {
    if (!getSettings().drone) return 0.0001;
    return this.mood === 'tribulation' ? 0.16 : this.mood === 'night' ? 0.05 : 0.04;
  }

  private applyDrone(): void {
    const ctx = audio.ctx;
    if (!ctx || !this.droneGain) return;
    this.droneGain.gain.setTargetAtTime(this.droneLevel(), ctx.currentTime, 1.5);
  }

  private startDrone(): void {
    const ctx = audio.ctx!;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(this.droneLevel(), ctx.currentTime + 6);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    filter.connect(gain);
    gain.connect(audio.musicBus);
    const send = ctx.createGain();
    send.gain.value = 0.5;
    gain.connect(send);
    send.connect(audio.musicReverb);

    // Root and fifth, gently detuned so they beat slowly; a very slow LFO breathes the filter.
    for (const [freq, detune] of [[ROOT / 2, -4], [ROOT / 2, 5], [(ROOT / 2) * 1.5, 2]] as const) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(filter);
      osc.start();
      this.droneOscs.push(osc);
    }
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.05;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    this.droneOscs.push(lfo);
    this.droneGain = gain;
  }

  private schedule(): void {
    const ctx = audio.ctx;
    if (!ctx) return;
    while (this.nextNoteAt < ctx.currentTime + LOOKAHEAD_SEC) {
      if (this.mood === 'tribulation') {
        this.nextNoteAt += 1;
        continue;
      }
      const night = this.mood === 'night';
      if (this.phraseLeft <= 0) {
        // Breathe between phrases.
        this.phraseLeft = 3 + Math.floor(Math.random() * 5);
        this.nextNoteAt += (night ? 4 : 2.5) + Math.random() * 3;
        continue;
      }
      this.phraseLeft--;
      this.walk = Math.max(0, Math.min(11, this.walk + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
      const scale = SCALES[night ? 'night' : 'day'];
      const octave = Math.floor(this.walk / scale.length);
      const semis = scale[this.walk % scale.length] + 12 * octave;
      const freq = ROOT * (night ? 1 : 2) * Math.pow(2, semis / 12);
      this.pluck(freq, this.nextNoteAt - ctx.currentTime, night);
      // Occasional grace note, as guqin players slide into a tone.
      if (Math.random() < 0.18) this.pluck(freq * Math.pow(2, 2 / 12), this.nextNoteAt - ctx.currentTime - 0.12, night, 0.4);
      const beat = night ? 1.1 : 0.75;
      this.nextNoteAt += beat * [1, 1, 1.5, 2, 0.5][Math.floor(Math.random() * 5)];
    }
  }

  /** A plucked string: fast attack, a slight upward slide into pitch, long decaying body and a soft harmonic. */
  private pluck(freq: number, start: number, night: boolean, level = 1): void {
    if (start < 0) return;
    const gain = (night ? 0.07 : 0.085) * level;
    audio.tone({ freq, bendFrom: freq * 0.97, type: 'triangle', start, attack: 0.004, decay: night ? 3.2 : 2.4, gain, dest: audio.musicBus, reverb: night ? 0.7 : 0.45 });
    audio.tone({ freq: freq * 2, start, attack: 0.002, decay: 0.6, gain: gain * 0.25, dest: audio.musicBus });
  }
}

export const music = new Music();
