import type { HandSkill } from './handStations';

/**
 * The short games of crafting by hand (engine/systems/handcraft.ts), each a few seconds with one
 * clear goal, played at a station in the cave abode's rooms (RoomMode.tsx).
 *
 * Each game is pure here: where it stands, a step of it, and its score from 0 to 1.
 *
 * Alchemy: the fire under the cauldron. Hold to stoke it and it climbs; let go and it falls. The
 * pill wants its heat in a band that moves through three stages of the refining: keep the fire in
 * the band. The share of the time it was there is the score.
 */

/** How long the refining takes by hand, in seconds. */
export const FIRE_SECONDS = 8;
/** How fast the fire climbs while stoked, and falls when left, in heat a second (0 to 1). */
const STOKE = 0.5;
const COOL = 0.32;
/** The band's half-width, and where its middle sits in each stage of the refining. */
const HALF = 0.1;
const STAGES = [0.34, 0.64, 0.46];
/** How long the band takes to move from one stage's heat to the next. */
const SHIFT = 0.6;

export interface FireGame {
  /** Seconds into the refining. */
  t: number;
  /** The fire, from 0 (embers) to 1 (roaring). */
  heat: number;
  /** Seconds the fire has been in the band. */
  good: number;
}

export const startFire = (): FireGame => ({ t: 0, heat: 0.15, good: 0 });

/** The band the pill wants at time `t`: each stage a third of the refining, moving smoothly to the next. */
export function fireBand(t: number): { lo: number; hi: number; stage: number } {
  const span = FIRE_SECONDS / STAGES.length;
  const stage = Math.min(STAGES.length - 1, Math.floor(t / span));
  const into = t - stage * span;
  const from = STAGES[Math.max(0, stage - 1)];
  const mid = stage > 0 && into < SHIFT ? from + (STAGES[stage] - from) * (into / SHIFT) : STAGES[stage];
  return { lo: mid - HALF, hi: mid + HALF, stage };
}

export function fireStep(g: FireGame, stoking: boolean, dt: number): FireGame {
  if (g.t >= FIRE_SECONDS) return g;
  const step = Math.min(dt, FIRE_SECONDS - g.t);
  const heat = Math.max(0, Math.min(1, g.heat + (stoking ? STOKE : -COOL) * step));
  const band = fireBand(g.t + step / 2);
  const inBand = heat >= band.lo && heat <= band.hi;
  return { t: g.t + step, heat, good: g.good + (inBand ? step : 0) };
}

export const fireDone = (g: FireGame) => g.t >= FIRE_SECONDS;
export const fireScore = (g: FireGame) => Math.min(1, g.good / FIRE_SECONDS);

// ── Forging: the blade on the anvil ──────────────────────────────────────────────────────────────
// Strike as each beat comes to the line: eight, quickening as the metal is worked. A strike near
// the beat counts fully, one at the edge of it a little; a strike at nothing costs a little.

export const FORGE_BEATS = 8;
/** The first beat, the gap between the first two, and between the last two, in seconds. */
const FORGE_FIRST = 1;
const FORGE_GAP = [0.9, 0.62];
/** How far from a beat a strike still counts, in seconds. */
export const FORGE_WINDOW = 0.2;
/** What a strike at nothing costs the score. */
const FORGE_WASTE = 0.05;

export interface ForgeGame {
  t: number;
  /** When each beat comes to the line. */
  beats: number[];
  /** How well each beat was struck, from 0 to 1; null while unstruck. */
  hits: (number | null)[];
  /** Strikes at nothing. */
  wasted: number;
  /** The last strike: when, and how it landed, for the anvil's flash and the word over it. */
  last: { at: number; how: 'clean' | 'close' | 'miss' } | null;
}

export function startForge(): ForgeGame {
  const beats: number[] = [];
  let at = FORGE_FIRST;
  for (let i = 0; i < FORGE_BEATS; i++) {
    beats.push(at);
    at += FORGE_GAP[0] + ((FORGE_GAP[1] - FORGE_GAP[0]) * i) / (FORGE_BEATS - 2);
  }
  return { t: 0, beats, hits: beats.map(() => null), wasted: 0, last: null };
}

export const forgeStep = (g: ForgeGame, dt: number): ForgeGame => (forgeDone(g) ? g : { ...g, t: g.t + dt });

/** A strike of the hammer, now. */
export function forgeStrike(g: ForgeGame): ForgeGame {
  let best = -1;
  for (let i = 0; i < g.beats.length; i++) {
    if (g.hits[i] !== null || Math.abs(g.beats[i] - g.t) > FORGE_WINDOW) continue;
    if (best < 0 || Math.abs(g.beats[i] - g.t) < Math.abs(g.beats[best] - g.t)) best = i;
  }
  if (best < 0) return { ...g, wasted: g.wasted + 1, last: { at: g.t, how: 'miss' } };
  const off = Math.abs(g.beats[best] - g.t) / FORGE_WINDOW;
  const hits = g.hits.slice();
  hits[best] = 1 - off * 0.6;
  return { ...g, hits, last: { at: g.t, how: off < 0.4 ? 'clean' : 'close' } };
}

export const forgeDone = (g: ForgeGame) => g.t >= g.beats[g.beats.length - 1] + FORGE_WINDOW + 0.3;
export const forgeScore = (g: ForgeGame) => Math.max(0, Math.min(1, g.hits.reduce<number>((a, h) => a + (h ?? 0), 0) / g.beats.length - g.wasted * FORGE_WASTE));

// ── Talismans: the brush on the paper ────────────────────────────────────────────────────────────
// The brush sweeps along the talisman: hold to press it down where its strokes are, lift it over
// the gaps between them. Ink on the strokes counts; ink in the gaps blots the talisman.

export const INK_SECONDS = 8;
/** The talisman's strokes, as stretches of the brush's sweep from 0 to 1. */
export const INK_STROKES: [number, number][] = [
  [0.06, 0.2],
  [0.27, 0.36],
  [0.43, 0.6],
  [0.67, 0.75],
  [0.82, 0.95],
];
/** A moment either side of a stroke's ends that is not held against you: nobody's hand is that quick. */
const INK_GRACE = 0.12;

export interface InkGame {
  t: number;
  /** Seconds inked on the strokes, and on the gaps. */
  onStroke: number;
  blotted: number;
  /** What the brush has laid down so far, for drawing: where along the sweep, and whether on a stroke. */
  marks: { at: number; good: boolean }[];
}

export const startInk = (): InkGame => ({ t: 0, onStroke: 0, blotted: 0, marks: [] });

/** Where the brush is along its sweep, 0 to 1. */
export const inkAt = (g: InkGame) => Math.min(1, g.t / INK_SECONDS);

const strokeAt = (p: number) => INK_STROKES.some(([a, b]) => p >= a && p <= b);
const nearEnd = (p: number) => INK_STROKES.some(([a, b]) => Math.abs(p - a) * INK_SECONDS < INK_GRACE || Math.abs(p - b) * INK_SECONDS < INK_GRACE);
// What there is to ink, and to keep clean, less the forgiven moments at each stroke's ends.
const FORGIVEN = INK_STROKES.length * INK_GRACE;
const STROKE_TIME = INK_STROKES.reduce((sum, [a, b]) => sum + (b - a), 0) * INK_SECONDS - FORGIVEN * 2;
const GAP_TIME = INK_SECONDS - STROKE_TIME - FORGIVEN * 4;

export function inkStep(g: InkGame, pressing: boolean, dt: number): InkGame {
  if (inkDone(g)) return g;
  const step = Math.min(dt, INK_SECONDS - g.t);
  const p = (g.t + step / 2) / INK_SECONDS;
  const on = strokeAt(p);
  const counts = !nearEnd(p);
  return {
    t: g.t + step,
    onStroke: g.onStroke + (pressing && on && counts ? step : 0),
    blotted: g.blotted + (pressing && !on && counts ? step : 0),
    marks: pressing ? [...g.marks, { at: p, good: on }] : g.marks,
  };
}

export const inkDone = (g: InkGame) => g.t >= INK_SECONDS;
/** The strokes inked, less the gaps blotted: all of one and none of the other is full marks. */
export const inkScore = (g: InkGame) => Math.max(0, Math.min(1, g.onStroke / STROKE_TIME - (g.blotted / GAP_TIME) * 1.5));

// ── Spirit cuisine: off the heat at the right moment ─────────────────────────────────────────────
// A needle swings over each ingredient's doneness, quicker for each: take it off the heat while the
// needle is in "just done". Left on too long, it burns.

export const COOK_ITEMS = 4;
const COOK_ZONE = [
  { mid: 0.7, half: 0.09 },
  { mid: 0.55, half: 0.08 },
  { mid: 0.8, half: 0.07 },
  { mid: 0.62, half: 0.06 },
];
/** Swings of the needle a second, for each ingredient. */
const COOK_SPEED = [0.6, 0.75, 0.9, 1.05];
/** How long an ingredient waits on the heat before it burns, in seconds. */
export const COOK_LIMIT = 3;

export interface CookGame {
  t: number;
  /** Which ingredient is on the heat, and how long it has been. */
  item: number;
  on: number;
  /** How each came off: 1 just done, less further from it, 0 burnt or raw. */
  results: number[];
}

export const startCook = (): CookGame => ({ t: 0, item: 0, on: 0, results: [] });

/** The zone where the ingredient on the heat is just done. */
export const cookZone = (g: CookGame) => COOK_ZONE[Math.min(g.item, COOK_ITEMS - 1)];

/** Where the needle is, 0 (raw) to 1 (burnt): there and back, starting raw. */
export function cookNeedle(g: CookGame): number {
  const phase = (g.on * COOK_SPEED[Math.min(g.item, COOK_ITEMS - 1)]) % 1;
  return phase < 0.5 ? phase * 2 : 2 - phase * 2;
}

export function cookStep(g: CookGame, dt: number): CookGame {
  if (cookDone(g)) return g;
  const on = g.on + dt;
  if (on >= COOK_LIMIT) return { t: g.t + dt, item: g.item + 1, on: 0, results: [...g.results, 0] };
  return { ...g, t: g.t + dt, on };
}

/** Takes the ingredient off the heat, now. */
export function cookTake(g: CookGame): CookGame {
  if (cookDone(g)) return g;
  const zone = cookZone(g);
  const off = Math.abs(cookNeedle(g) - zone.mid) / zone.half;
  return { ...g, item: g.item + 1, on: 0, results: [...g.results, off <= 1 ? 1 - off * 0.5 : 0] };
}

export const cookDone = (g: CookGame) => g.item >= COOK_ITEMS;
export const cookScore = (g: CookGame) => g.results.reduce((a, r) => a + r, 0) / COOK_ITEMS;

// ── Formations: the array's points, in order ─────────────────────────────────────────────────────
// The array lights its points one after another; then lay them as it did, in the same order. A
// wrong point costs a little; the array waits only so long.

export const ARRAY_POINTS = 8;
export const ARRAY_LENGTH = 5;
/** How long each point is lit, and the dark between, while the array shows itself, in seconds. */
const ARRAY_LIT = 0.55;
const ARRAY_DARK = 0.18;
/** How long you have to lay the points once shown, in seconds. */
export const ARRAY_WAIT = 7;
const ARRAY_WRONG = 0.15;

export interface ArrayGame {
  t: number;
  /** The points in the order the array shows them. */
  order: number[];
  /** How many of them you have laid, in order, and how many wrong points you touched. */
  laid: number;
  wrong: number;
  /** The last point you touched, and when, for its flash. */
  last: { point: number; right: boolean; at: number } | null;
}

/** A new array, its order drawn with `rand`: no point twice in a row. */
export function startArray(rand: () => number = Math.random): ArrayGame {
  const order: number[] = [];
  while (order.length < ARRAY_LENGTH) {
    const p = Math.floor(rand() * ARRAY_POINTS);
    if (p !== order[order.length - 1]) order.push(p);
  }
  return { t: 0, order, laid: 0, wrong: 0, last: null };
}

const ARRAY_SHOW = ARRAY_LENGTH * (ARRAY_LIT + ARRAY_DARK);

/** While the array shows itself: the point lit now, or null between them. Null once it has shown them all. */
export function arrayLit(g: ArrayGame): number | null {
  if (g.t >= ARRAY_SHOW) return null;
  const i = Math.floor(g.t / (ARRAY_LIT + ARRAY_DARK));
  return g.t - i * (ARRAY_LIT + ARRAY_DARK) < ARRAY_LIT ? g.order[i] : null;
}

/** Whether the array is waiting for you to lay its points. */
export const arrayYourTurn = (g: ArrayGame) => g.t >= ARRAY_SHOW && !arrayDone(g);

export const arrayStep = (g: ArrayGame, dt: number): ArrayGame => (arrayDone(g) ? g : { ...g, t: g.t + dt });

/** Touches point `p`: the next in the order lays it, any other is wrong. Ignored while the array shows itself. */
export function arrayTouch(g: ArrayGame, p: number): ArrayGame {
  if (!arrayYourTurn(g)) return g;
  const right = g.order[g.laid] === p;
  return { ...g, laid: g.laid + (right ? 1 : 0), wrong: g.wrong + (right ? 0 : 1), last: { point: p, right, at: g.t } };
}

export const arrayDone = (g: ArrayGame) => g.laid >= ARRAY_LENGTH || g.t >= ARRAY_SHOW + ARRAY_WAIT;
export const arrayScore = (g: ArrayGame) => Math.max(0, Math.min(1, g.laid / ARRAY_LENGTH - g.wrong * ARRAY_WRONG));

// ── Puppetry: winding the joints ─────────────────────────────────────────────────────────────────
// Each of the puppet's joints has a spring: hold to wind it, and let go when its tension is in the
// mark. Past the top it snaps; a joint left too long goes slack.

export const WIND_JOINTS = 4;
const WIND_MARK = [
  { mid: 0.55, half: 0.08 },
  { mid: 0.75, half: 0.07 },
  { mid: 0.4, half: 0.07 },
  { mid: 0.85, half: 0.06 },
];
/** How fast the spring winds while held, in tension a second. */
const WIND_RATE = 0.55;
/** How long a joint waits to be wound before it goes slack, in seconds. */
export const WIND_LIMIT = 4;

export interface WindGame {
  t: number;
  joint: number;
  /** The spring's tension, 0 to 1, and how long this joint has waited. */
  tension: number;
  waited: number;
  /** Whether it was held a moment ago: letting go is what sets the joint. */
  held: boolean;
  /** How each joint was set: 1 in the middle of the mark, less nearer its edges, 0 off it or snapped. */
  results: number[];
  /** How the last joint went, for the word over it. */
  last: 'set' | 'loose' | 'tight' | 'snapped' | null;
}

export const startWind = (): WindGame => ({ t: 0, joint: 0, tension: 0, waited: 0, held: false, results: [], last: null });

/** The mark the joint being wound wants its tension in. */
export const windMark = (g: WindGame) => WIND_MARK[Math.min(g.joint, WIND_JOINTS - 1)];

const nextJoint = (g: WindGame, result: number, last: WindGame['last']): WindGame => ({ ...g, joint: g.joint + 1, tension: 0, waited: 0, held: false, results: [...g.results, result], last });

export function windStep(g: WindGame, holding: boolean, dt: number): WindGame {
  if (windDone(g)) return g;
  const t = g.t + dt;
  const waited = g.waited + dt;
  if (holding) {
    const tension = g.tension + WIND_RATE * dt;
    if (tension > 1) return nextJoint({ ...g, t }, 0, 'snapped');
    return { ...g, t, waited, tension, held: true };
  }
  if (g.held && g.tension > 0.05) {
    const mark = windMark(g);
    const off = Math.abs(g.tension - mark.mid) / mark.half;
    return nextJoint({ ...g, t }, off <= 1 ? 1 - off * 0.5 : 0, off <= 1 ? 'set' : g.tension < mark.mid ? 'loose' : 'tight');
  }
  if (waited >= WIND_LIMIT) return nextJoint({ ...g, t }, 0, 'loose');
  return { ...g, t, waited, held: false };
}

export const windDone = (g: WindGame) => g.joint >= WIND_JOINTS;
export const windScore = (g: WindGame) => g.results.reduce((a, r) => a + r, 0) / WIND_JOINTS;

// ── Any of them ──────────────────────────────────────────────────────────────────────────────────
// The game under way at a station, whichever craft's it is: started, stepped a frame with what is
// held, pressed, and scored, for the one loop that runs them all (HandWork.tsx).

// ── Enchanting: sealing the glyph's nodes (roadmap stage 58) ────────────────────────────────────
// A light runs round the glyph's ring. Press as it crosses a node not yet sealed, and the node takes
// it; a press on bare ring is a slip of the stylus. Each lap the light runs a little faster.

export const GLYPH_NODES = 6;
/** How long the light runs, in seconds. */
export const GLYPH_SECONDS = 10;
/** Turns a second on the first lap, and how much faster each lap after. */
const GLYPH_SPEED = 0.32;
const GLYPH_SPEEDUP = 0.06;
/** How close to a node the light must be, in turns either side. */
export const GLYPH_WINDOW = 0.035;
/** What a slip of the stylus costs the score. */
const GLYPH_SLIP = 0.12;

export interface GlyphGame {
  t: number;
  /** Where the light is round the ring, in turns (it only grows). */
  at: number;
  sealed: boolean[];
  slips: number;
  /** The last press, for the panel's word. */
  last: { at: number; node: number | null } | null;
}

export const startGlyph = (): GlyphGame => ({ t: 0, at: 0, sealed: Array(GLYPH_NODES).fill(false), slips: 0, last: null });

/** Where node `i` sits round the ring, in turns: the first at the top, a little ahead of the light. */
export const glyphNode = (i: number) => (i + 0.5) / GLYPH_NODES;

export function glyphStep(g: GlyphGame, dt: number): GlyphGame {
  if (glyphDone(g)) return g;
  const lap = Math.floor(g.at);
  return { ...g, t: g.t + dt, at: g.at + dt * (GLYPH_SPEED + lap * GLYPH_SPEEDUP) };
}

/** Presses the stylus down where the light is. */
export function glyphPress(g: GlyphGame): GlyphGame {
  if (glyphDone(g)) return g;
  const where = g.at % 1;
  const node = g.sealed.findIndex((done, i) => {
    const d = Math.abs(where - glyphNode(i));
    return !done && Math.min(d, 1 - d) <= GLYPH_WINDOW;
  });
  if (node < 0) return { ...g, slips: g.slips + 1, last: { at: g.t, node: null } };
  const sealed = g.sealed.slice();
  sealed[node] = true;
  return { ...g, sealed, last: { at: g.t, node } };
}

export const glyphDone = (g: GlyphGame) => g.t >= GLYPH_SECONDS || g.sealed.every(Boolean);
export const glyphScore = (g: GlyphGame) => Math.max(0, Math.min(1, g.sealed.filter(Boolean).length / GLYPH_NODES - g.slips * GLYPH_SLIP));

export type HandPlay =
  | { skill: 'alchemy'; g: FireGame }
  | { skill: 'forging'; g: ForgeGame }
  | { skill: 'talismans'; g: InkGame }
  | { skill: 'cuisine'; g: CookGame }
  | { skill: 'formations'; g: ArrayGame }
  | { skill: 'puppetry'; g: WindGame }
  | { skill: 'enchanting'; g: GlyphGame };

export function startPlay(skill: HandSkill): HandPlay {
  switch (skill) {
    case 'alchemy': return { skill, g: startFire() };
    case 'forging': return { skill, g: startForge() };
    case 'talismans': return { skill, g: startInk() };
    case 'cuisine': return { skill, g: startCook() };
    case 'formations': return { skill, g: startArray() };
    case 'puppetry': return { skill, g: startWind() };
    case 'enchanting': return { skill, g: startGlyph() };
  }
}

/** A frame of the game, with whether its button (or Space) is held. */
export function stepPlay(p: HandPlay, held: boolean, dt: number): HandPlay {
  switch (p.skill) {
    case 'alchemy': return { skill: p.skill, g: fireStep(p.g, held, dt) };
    case 'forging': return { skill: p.skill, g: forgeStep(p.g, dt) };
    case 'talismans': return { skill: p.skill, g: inkStep(p.g, held, dt) };
    case 'cuisine': return { skill: p.skill, g: cookStep(p.g, dt) };
    case 'formations': return { skill: p.skill, g: arrayStep(p.g, dt) };
    case 'puppetry': return { skill: p.skill, g: windStep(p.g, held, dt) };
    case 'enchanting': return { skill: p.skill, g: glyphStep(p.g, dt) };
  }
}

/** A press: a hammer strike, taking an ingredient off the heat, touching one of the array's points, or sealing a node. */
export function pressPlay(p: HandPlay, point = -1): HandPlay {
  switch (p.skill) {
    case 'forging': return { skill: p.skill, g: forgeStrike(p.g) };
    case 'cuisine': return { skill: p.skill, g: cookTake(p.g) };
    case 'formations': return point >= 0 ? { skill: p.skill, g: arrayTouch(p.g, point) } : p;
    case 'enchanting': return { skill: p.skill, g: glyphPress(p.g) };
    default: return p;
  }
}

/** The score, once the game is over; null while it is under way. */
export function playScore(p: HandPlay): number | null {
  switch (p.skill) {
    case 'alchemy': return fireDone(p.g) ? fireScore(p.g) : null;
    case 'forging': return forgeDone(p.g) ? forgeScore(p.g) : null;
    case 'talismans': return inkDone(p.g) ? inkScore(p.g) : null;
    case 'cuisine': return cookDone(p.g) ? cookScore(p.g) : null;
    case 'formations': return arrayDone(p.g) ? arrayScore(p.g) : null;
    case 'puppetry': return windDone(p.g) ? windScore(p.g) : null;
    case 'enchanting': return glyphDone(p.g) ? glyphScore(p.g) : null;
  }
}
