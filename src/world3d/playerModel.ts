import type { Move } from './moves';
import { FORM_LOOK } from './swordForms';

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
  /** The fighting moves (moves.ts), where the model has them: the combo's cuts, then the rest. */
  combo: string[];
  heavy: string | null;
  cast: string | null;
  dodge: string | null;
  flinch: string | null;
  /** A monster's falls (Die, Die2: one is picked per creature) and its roar on seeing you. */
  die: string[];
  roar: string | null;
}

const WORDS: Record<'idle' | 'walk' | 'run' | 'strike', string[]> = {
  idle: ['idle', 'breath', 'stand'],
  walk: ['walk'],
  run: ['run', 'sprint', 'jog'],
  strike: ['attack', 'strike', 'slash', 'punch', 'swing', 'hit'],
};

export function pickClips(all: string[]): Clips {
  // The swordsmen's own clips (swordClips.ts) are played by name, never picked by a word in them.
  const names = all.filter((n) => !/^Sword[A-Z]/.test(n));
  const find = (words: string[]) => names.find((n) => words.some((w) => n.toLowerCase().includes(w))) ?? null;
  const exact = (n: string) => names.find((x) => x.toLowerCase() === n) ?? null;
  const strike = exact('attack') ?? find(WORDS.strike);
  const out: Clips = {
    idle: find(WORDS.idle),
    walk: find(WORDS.walk),
    run: find(WORDS.run),
    strike,
    combo: [strike, exact('slash2'), exact('slash3')].filter((c): c is string => !!c),
    heavy: exact('heavy'),
    cast: exact('cast'),
    dodge: exact('dodge'),
    flinch: exact('flinch'),
    die: [exact('die'), exact('die2')].filter((c): c is string => !!c),
    roar: exact('roar'),
  };
  // Whatever is missing borrows the nearest thing there is: a run from the walk, a walk from the
  // run, and a model with one clip of any name uses it for moving.
  out.run ??= out.walk;
  out.walk ??= out.run ?? (names.length === 1 ? names[0] : null);
  out.run ??= out.walk;
  return out;
}

/**
 * The clip for a fighting move (moves.ts), or null to fall back on the plain strike (or nothing, for
 * a roll or a flinch on a model that has no clip for it).
 */
export function clipForMove(clips: Clips, move: Move): string | null {
  switch (move.kind) {
    case 'strike':
      return clips.combo.length ? clips.combo[move.combo % clips.combo.length] : clips.strike;
    case 'heavy':
      return clips.heavy ?? clips.strike;
    case 'cast': {
      // A sword art with a form plays the cut that is its form (swordForms.ts).
      const look = move.form ? FORM_LOOK[move.form] : null;
      if (look?.clip === 'strike') return clips.strike ?? clips.cast;
      if (look?.clip === 'heavy') return clips.heavy ?? clips.strike;
      if (look?.clip === 'slash2') return clips.combo[1] ?? clips.strike;
      return clips.cast ?? clips.strike;
    }
    case 'parry':
    case 'riposte':
      return clips.strike;
    case 'dodge':
      return clips.dodge;
    case 'flinch':
      return clips.flinch;
  }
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

/**
 * The triangles that get the ink outline. A generated model is built of separate parts, and the
 * small ones (eyes, brows, lips, a loose strand) sit just under another surface, so an outline
 * around each shows through the face as a dark smear. Parts are found by which triangles share a
 * corner (corners at the same place count as shared, however the file splits them); a part with
 * fewer than `minShare` of all the triangles is drawn without one. The silhouette, made by the big
 * parts (body, robe, hair), keeps it.
 */
export function outlinedTriangles(position: ArrayLike<number>, index: ArrayLike<number>, minShare = 0.02): number[] {
  // Every copy of a model (the townsfolk who share one) has the same arrays: worked out once.
  const known = outlined.get(position as object)?.get(index as object);
  if (known && known.minShare === minShare) return known.keep;
  const keep = outlineOf(position, index, minShare);
  let byIndex = outlined.get(position as object);
  if (!byIndex) outlined.set(position as object, (byIndex = new WeakMap()));
  byIndex.set(index as object, { minShare, keep });
  return keep;
}

const outlined = new WeakMap<object, WeakMap<object, { minShare: number; keep: number[] }>>();

function outlineOf(position: ArrayLike<number>, index: ArrayLike<number>, minShare: number): number[] {
  // Corners at the same place (to a hundred-thousandth) are one corner. Found with a table of
  // numbers rather than text keys: a town's worth of models took half a second the other way.
  const n = position.length / 3;
  const q = new Int32Array(n * 3);
  for (let k = 0; k < q.length; k++) q[k] = Math.round(position[k] * 1e5);
  let cap = 1;
  while (cap < n * 2) cap <<= 1;
  const mask = cap - 1;
  const table = new Int32Array(cap).fill(-1);
  const id = new Int32Array(n);
  let corners = 0;
  const first = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const x = q[3 * i], y = q[3 * i + 1], z = q[3 * i + 2];
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & mask;
    for (;;) {
      const at = table[h];
      if (at === -1) {
        table[h] = corners;
        first[corners] = i;
        id[i] = corners++;
        break;
      }
      const j = first[at];
      if (q[3 * j] === x && q[3 * j + 1] === y && q[3 * j + 2] === z) {
        id[i] = at;
        break;
      }
      h = (h + 1) & mask;
    }
  }
  const parent = Int32Array.from({ length: corners }, (_, i) => i);
  const find = (x: number) => {
    while (parent[x] !== x) x = parent[x] = parent[parent[x]];
    return x;
  };
  for (let t = 0; t < index.length; t += 3) {
    const a = find(id[index[t]]);
    parent[find(id[index[t + 1]])] = a;
    parent[find(id[index[t + 2]])] = a;
  }
  const size = new Map<number, number>();
  for (let t = 0; t < index.length; t += 3) {
    const r = find(id[index[t]]);
    size.set(r, (size.get(r) ?? 0) + 1);
  }
  const least = minShare * (index.length / 3);
  const keep: number[] = [];
  for (let t = 0; t < index.length; t += 3) if (size.get(find(id[index[t]]))! >= least) keep.push(index[t], index[t + 1], index[t + 2]);
  return keep;
}

/** The models `npm run art` has shipped, by name: player-male, player-female. */
const MODELS = import.meta.glob('../assets/models/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function modelFor(gender: 'male' | 'female'): string | null {
  const want = `player-${gender}.glb`;
  const hit = Object.entries(MODELS).find(([path]) => path.endsWith(`/${want}`));
  return hit ? hit[1] : null;
}

/** The cast's models `npm run art` has shipped, by cast id (art/models/cast/<id>.glb). */
const CAST_MODELS = import.meta.glob('../assets/models/cast/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** Where a cast member's model is fetched from, or null while they have none. */
export function castModelFor(castId: string): string | null {
  return CAST_MODELS[`../assets/models/cast/${castId}.glb`] ?? null;
}

/** The townsfolk's models, by model id (art/models/townsfolk/<id>.glb, src/world3d/people.ts). */
const TOWNSFOLK_MODELS = import.meta.glob('../assets/models/townsfolk/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** Where a townsperson's model is fetched from, or null while it is unmade and they are drawn. */
export function townsfolkModelFor(model: string): string | null {
  return TOWNSFOLK_MODELS[`../assets/models/townsfolk/${model}.glb`] ?? null;
}

const CHILD_MODELS = import.meta.glob('../assets/models/children/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function childModelFor(model: string): string | null {
  return CHILD_MODELS[`../assets/models/children/${model}.glb`] ?? null;
}

/** The beasts' models `npm run art` has shipped, by monster id (art/models/monsters/<id>.glb). */
const MONSTER_MODELS = import.meta.glob('../assets/models/monsters/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** Where a beast's model is fetched from, or null while it has none and is drawn as its painted card. */
export function monsterModelFor(monsterId: string): string | null {
  return MONSTER_MODELS[`../assets/models/monsters/${monsterId}.glb`] ?? null;
}

/** Tamed beasts' models, by species (art/models/beasts/<species>.glb): they walk with you. */
const BEAST_MODELS = import.meta.glob('../assets/models/beasts/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function beastModelFor(species: string): string | null {
  return BEAST_MODELS[`../assets/models/beasts/${species}.glb`] ?? null;
}
