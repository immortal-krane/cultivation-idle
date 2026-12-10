import { ITEMS } from '../../data/items';
import { MANUALS } from '../../data/manuals';
import { ALL_PHYSIQUES } from '../../data/physiques';
import { REALMS } from '../../data/realms';
import { ELEMENT_INFO, ROOT_GRADES } from '../../data/roots';
import type { EquipSlot, Modifier } from '../../data/types';
import type { GameContext, GameState, SpiritRoot } from '../state';
import { AGELESS_REALM, DEFY_ANGER, defyFactor, FORGE_LEVELS, FORGE_PER_LEVEL, forgeMult, QUICKEN_SEC, QUICKENINGS, type Quickening, rewrittenRoot } from './beyond';
import { manualCompatibility } from './cultivation';
import { compatRoot, originElement, sleepsOnRewrite } from './namedRoots';
import { gearModifiers } from './natal';
import { affinity } from './physique';
import { BOLT_GROWTH, stormSetup, simulateLightning, WRATH_MAX, WRATH_MIN } from './tribulation';

// The Foundations audit, 8 Dec 2026: Beyond Heaven's choices did not say what they change before the
// press. These read the same numbers the actions use and change nothing:
//
//   THRONE_NOT_KINGDOM: the Dao Throne is not the mortal kingdom's throne (systems/arcs.ts).
//   defyPreview: what striking back does to the next storm, bolt by bolt and at an average storm.
//   rootRewritePreview: what a rewritten root keeps and lets go, and the manual and bodies it moves.
//   forgePreview: what one more tempering adds to the piece worn there.
//   quickenPreview: what runs twice as fast, until when, and what keeps its pace.

/** One plain line where the Dao Throne appears (the Foundations audit, 8 Dec 2026). */
export const THRONE_NOT_KINGDOM =
  'The Dao Throne is a seat over the Daos themselves, not over people: it is not the throne of a mortal kingdom you may rule in the world.';

export interface DefyPreview {
  targetRealm: number;
  bolts: number;
  /** How much harder the first bolt strikes, as a share (0.15). */
  firstHarder: number;
  /** The first bolt (1-based) that comes softer than heaven would have sent, or null if none does. */
  softerFrom: number | null;
  /** The last bolt as a share of the plain one (0.97 is 3% softer). */
  lastShare: number;
  /** The whole storm's lightning, defied, as a share of the plain storm's. */
  totalShare: number;
  /** At an average storm: whether you stand, and the vitality left, plain and defied. */
  plain: { survived: boolean; hpPct: number };
  defied: { survived: boolean; hpPct: number };
  reward: string;
}

/** What defying the next storm changes, from the real storm (stormSetup), or null with no storm ahead. */
export function defyPreview(g: GameContext): DefyPreview | null {
  const targetRealm = g.state.player.realm + 1;
  if (!REALMS[targetRealm]?.tribulation) return null;
  const st = stormSetup(g, targetRealm);
  const bolts = st.bolts;
  let softerFrom: number | null = null;
  let plainSum = 0;
  let defiedSum = 0;
  for (let i = 0; i < bolts; i++) {
    if (softerFrom === null && defyFactor(i) < 1) softerFrom = i + 1;
    // Each bolt grows as the storm goes on (BOLT_GROWTH); weigh them as the storm does.
    const w = 1 + BOLT_GROWTH * i;
    plainSum += w;
    defiedSum += w * defyFactor(i);
  }
  const average = (WRATH_MIN + WRATH_MAX) / 2;
  // With the wrath fixed, nothing in simulateLightning rolls: the seed is never read.
  const rng = { seed: 1 };
  const run = (defy: boolean) => {
    const r = simulateLightning(rng, { ...st, defy }, average);
    const last = r.bolts[r.bolts.length - 1];
    return { survived: r.survived, hpPct: Math.round(((last?.hpAfter ?? st.hp) / Math.max(1, st.maxHp)) * 100) };
  };
  return {
    targetRealm,
    bolts,
    firstHarder: DEFY_ANGER - 1,
    softerFrom,
    lastShare: defyFactor(Math.max(0, bolts - 1)),
    totalShare: plainSum > 0 ? defiedSum / plainSum : DEFY_ANGER,
    plain: run(false),
    defied: run(true),
    reward: ITEMS.heaven_defying_fruit.name,
  };
}

export interface RootRewritePreview {
  fromGrade: string;
  toGrade: string;
  kept: { element: string; purity: number }[];
  letGo: { element: string; purity: number };
  /** Your manual's match, before and after, when it changes. */
  manual: { name: string; from: string; to: string; fromMult: number; toMult: number } | null;
  /** Forged bodies whose share of strength changes (0 is asleep: the root no longer feeds it). */
  bodies: { name: string; fromPct: number; toPct: number }[];
  /** A named root that falls asleep for the rest of this life. */
  namedSleeps: string | null;
}

const elementName = (e: string) => ELEMENT_INFO[e as keyof typeof ELEMENT_INFO]?.name ?? e;

/** What rewriting the root keeps, lets go, and moves: the manual's match and each forged body's share. */
export function rootRewritePreview(state: GameState): RootRewritePreview | null {
  const root = state.player.root;
  const next = rewrittenRoot(root);
  if (!next) return null;
  const gone = root.elements.find((e) => !next.elements.includes(e)) ?? root.elements[0];
  const withRoot = (r: SpiritRoot): GameState => ({ ...state, player: { ...state.player, root: r } });
  const sleeps = sleepsOnRewrite(state);
  const named = compatRoot(state);
  const origin = originElement(state);
  const manualDef = MANUALS[state.player.manual];
  const before = manualCompatibility(root, state.player.manual, named, origin);
  // A named root put to sleep no longer changes the match.
  const after = manualCompatibility(next, state.player.manual, sleeps ? null : named, origin);
  const bodies: RootRewritePreview['bodies'] = [];
  for (const b of state.physique.bodies) {
    const def = ALL_PHYSIQUES.find((d) => d.id === b.id);
    if (!def || b.stage <= 0) continue;
    const fromPct = Math.round(affinity(state, def) * 100);
    const toPct = Math.round(affinity(withRoot(next), def) * 100);
    if (fromPct !== toPct) bodies.push({ name: def.name, fromPct, toPct });
  }
  return {
    fromGrade: ROOT_GRADES[root.grade].name,
    toGrade: ROOT_GRADES[next.grade].name,
    kept: next.elements.map((e) => ({ element: elementName(e.element), purity: Math.round(e.purity) })),
    letGo: { element: elementName(gone.element), purity: Math.round(gone.purity) },
    manual:
      manualDef && Math.abs(before.mult - after.mult) > 1e-9
        ? { name: manualDef.name, from: before.label, to: after.label, fromMult: before.mult, toMult: after.mult }
        : null,
    bodies,
    namedSleeps: sleeps?.name ?? null,
  };
}

export interface ForgePreview {
  item: string;
  level: number;
  next: number;
  max: number;
  /** Each of the piece's gifts, now and after this tempering. */
  lines: { key: string; from: number; to: number }[];
}

/** What one more tempering adds to the piece worn in this place, or null with nothing worn or nothing left. */
export function forgePreview(state: GameState, slot: EquipSlot): ForgePreview | null {
  const item = state.equipment[slot];
  if (!item) return null;
  const level = state.beyond.forged[slot] ?? 0;
  if (level >= FORGE_LEVELS) return null;
  const now: Modifier[] = gearModifiers(state, slot, item);
  // The same gear read with the next level of tempering; only this place's own multiplier changes.
  const share = (1 + FORGE_PER_LEVEL * (level + 1)) / forgeMult(state, slot);
  return {
    item: ITEMS[item]?.name ?? item,
    level,
    next: level + 1,
    max: FORGE_LEVELS,
    lines: now.map((m) => ({ key: m.key, from: m.value, to: m.value * share })),
  };
}

export interface QuickenPreview {
  says: string;
  until: number;
  /** The other parts of your life, which keep their own pace. */
  others: string[];
  /** A step outside time still running, which this one replaces, with the seconds it had left. */
  replaces: { name: string; sec: number } | null;
}

/** What stepping outside time this way does, and until when. */
export function quickenPreview(state: GameState, kind: Quickening, now: number): QuickenPreview | null {
  if (state.player.realm < AGELESS_REALM || !QUICKENINGS[kind]) return null;
  const running = state.buffs.find((b) => b.id === 'outsideTime');
  return {
    says: QUICKENINGS[kind].says,
    until: now + QUICKEN_SEC * 1000,
    others: (Object.keys(QUICKENINGS) as Quickening[]).filter((k) => k !== kind).map((k) => QUICKENINGS[k].name),
    replaces: running ? { name: running.name, sec: Math.round(running.remainingSec) } : null,
  };
}
