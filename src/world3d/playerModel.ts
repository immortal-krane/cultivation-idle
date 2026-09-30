/**
 * The 3D player model, when there is one (docs/SPEC.md (M19), M19.7).
 *
 * The model is made by hand, outside the game: an image-to-3D generator from the player portrait,
 * rigged and animated in Mixamo, saved as GLB under art/models/, and shipped by `npm run art`. Until
 * it exists the stand-in figure walks instead, and nothing else changes.
 *
 * A model arrives with whatever its animations were called: Mixamo's are "mixamo.com", a Blender
 * export's are what the actions were named. This picks each one the game needs by the words its
 * name contains, so "Idle", "Breathing Idle" and "idle_01" all serve as the idle, and a model with
 * a single clip still walks rather than standing frozen.
 */

export interface Clips {
  idle: string | null;
  walk: string | null;
  run: string | null;
  strike: string | null;
}

const WORDS: Record<keyof Clips, string[]> = {
  idle: ['idle', 'breath', 'stand'],
  walk: ['walk'],
  run: ['run', 'sprint', 'jog'],
  strike: ['attack', 'strike', 'slash', 'punch', 'swing', 'hit'],
};

export function pickClips(names: string[]): Clips {
  const find = (words: string[]) => names.find((n) => words.some((w) => n.toLowerCase().includes(w))) ?? null;
  const out: Clips = { idle: find(WORDS.idle), walk: find(WORDS.walk), run: find(WORDS.run), strike: find(WORDS.strike) };
  // Whatever is missing borrows the nearest thing there is: a run from the walk, a walk from the
  // run, and a model with one clip of any name uses it for moving.
  out.run ??= out.walk;
  out.walk ??= out.run ?? (names.length === 1 ? names[0] : null);
  out.run ??= out.walk;
  return out;
}

/** Which clip to play, and how fast, for how fast the figure is moving. */
export function clipFor(clips: Clips, speed: number, striking: boolean): { clip: string | null; rate: number } {
  if (striking && clips.strike) return { clip: clips.strike, rate: 1.4 };
  if (speed > 7 && clips.run) return { clip: clips.run, rate: Math.min(1.4, speed / 10) };
  if (speed > 0.4 && clips.walk) return { clip: clips.walk, rate: Math.max(0.6, Math.min(1.5, speed / 5)) };
  return { clip: clips.idle, rate: 1 };
}

/**
 * How to make a model of any size stand the height of the figure it replaces, feet on the ground:
 * the scale, and how far to lift it, from its bounding box.
 */
export function fitToHeight(box: { minY: number; maxY: number }, height = 2.35): { scale: number; lift: number } {
  const h = Math.max(1e-6, box.maxY - box.minY);
  const scale = height / h;
  return { scale, lift: -box.minY * scale };
}

/** The models `npm run art` has shipped, by name: player-male, player-female. */
const MODELS = import.meta.glob('../assets/models/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function modelFor(gender: 'male' | 'female'): string | null {
  const want = `player-${gender}.glb`;
  const hit = Object.entries(MODELS).find(([path]) => path.endsWith(`/${want}`));
  return hit ? hit[1] : null;
}
