/**
 * Recorded sounds (src/assets/sfx, all CC0: see the LICENSE.txt beside them). Each is fetched the
 * first time it is wanted and kept; until it has arrived (or if it never does, offline), whoever
 * asked plays the synthesised sound instead (engine.ts). Ogg Vorbis where the browser plays it,
 * which loops without a gap; MP3 where it does not.
 */

const urls = import.meta.glob('../assets/sfx/*.{ogg,mp3}', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

function canOgg(): boolean {
  try {
    return typeof Audio !== 'undefined' && new Audio().canPlayType('audio/ogg; codecs="vorbis"') !== '';
  } catch {
    return false;
  }
}

let ext: 'ogg' | 'mp3' | null = null;

/** Where a sound's file is, by its name (step-grass-0, amb-river), or null if there is none. */
export function sampleUrl(name: string): string | null {
  ext ??= canOgg() ? 'ogg' : 'mp3';
  return urls[`../assets/sfx/${name}.${ext}`] ?? urls[`../assets/sfx/${name}.mp3`] ?? null;
}

/** How many takes there are of a sound: hit-0 to hit-4 is five. */
export function takes(name: string): number {
  let n = 0;
  while (sampleUrl(`${name}-${n}`)) n++;
  return n;
}

const buffers = new Map<string, AudioBuffer | null>();
const loading = new Map<string, Promise<AudioBuffer | null>>();

/** The sound, if it has arrived; otherwise null, and it is sent for. */
export function sample(ctx: AudioContext, name: string): AudioBuffer | null {
  if (buffers.has(name)) return buffers.get(name)!;
  void load(ctx, name);
  return null;
}

/** The sound, once it has arrived (null if it cannot be had). */
export function load(ctx: AudioContext, name: string): Promise<AudioBuffer | null> {
  const had = loading.get(name);
  if (had) return had;
  const url = sampleUrl(name);
  const p = !url
    ? Promise.resolve(null)
    : fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => null);
  loading.set(name, p);
  void p.then((b) => buffers.set(name, b));
  return p;
}
