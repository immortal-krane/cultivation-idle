import { coreOfRealm } from '../../data/highRealms';
import {
  AFFIX_FAMILIES,
  AFFIX_MATERIAL_QTY,
  BAND_NAMES,
  familyValue,
  forgeBandRange,
  forgedId,
  GEAR_TRAITS,
  MERGE_CHANCE,
  MERGE_MAX,
  MERGE_MULT,
  parseForged,
  TRAIT_BY_ID,
  TRAIT_MATERIAL_QTY,
  type AffixFamilyId,
  type ForgedParts,
  type TraitId,
} from '../../data/gearAffixes';
import { ITEMS } from '../../data/items';
import type { EquipSlot, Modifier } from '../../data/types';
import { nextFloat } from '../rng';
import { spendStones, type GameContext, type GameState } from '../state';
import { amount } from '../numText';
import { addItem, itemCount, removeItem } from './inventory';
import { carryDeeds } from './lifeMarks';
import { isNatal, natalSpares } from './natal';
import { isLocked } from './settlement';
import { skillLevel } from './skills';

// Gear you build toward, and weapons merged (players, 2026-11-21; data/gearAffixes.ts).

/** What a forged piece is made of: the piece itself, unforged and unmerged, and how. */
export function forgedParts(itemId: string): ForgedParts {
  return parseForged(itemId) ?? { base: itemId, merge: 0 };
}

const realmOf = (itemId: string) => ITEMS[itemId]?.equip?.realmReq ?? 0;

/** Spirit stones forging a stat into a piece takes, by the piece's realm. */
export function forgeStones(itemId: string): number {
  return Math.round(50 * Math.pow(4, Math.max(0, realmOf(itemId))));
}

export interface ForgeOption {
  kind: 'family' | 'trait';
  id: AffixFamilyId | TraitId;
  name: string;
  material: string;
  materialRealm: number;
  qty: number;
  held: number;
  /** The bands your Forging level reaches, and the value at the lowest and highest. */
  bands: [number, number];
  values: [number, number];
  what: string;
  /** For a trait: where its material is found, and its set. */
  source?: string;
  blocked: string | null;
}

/** Why this piece cannot be worked at the forge now, or null. */
export function forgeBlocker(state: GameState, itemId: string): string | null {
  const def = ITEMS[itemId];
  if (!def?.equip) return 'Only gear can be forged.';
  if (itemCount(state, itemId) <= 0) return 'It must be in your Storage Ring, not worn.';
  // A spare of your natal treasure can be worked; the last copy, the bond lives in.
  if (isNatal(state, itemId) && natalSpares(state, itemId) < 1) return 'It is bound as your natal treasure; forging it would break the bond. A spare of it can be forged.';
  return null;
}

/** Every stat and trait this piece could take, with what each costs and how well it would take. */
export function forgeOptions(state: GameState, itemId: string): ForgeOption[] {
  const def = ITEMS[itemId];
  if (!def?.equip) return [];
  const slot = def.equip.slot;
  const bands = forgeBandRange(skillLevel(state, 'forging'));
  const stones = forgeStones(itemId);
  const base = forgeBlocker(state, itemId);
  const out: ForgeOption[] = [];
  for (const f of AFFIX_FAMILIES.filter((x) => x.slot === slot)) {
    for (const m of f.materials) {
      const held = itemCount(state, m.itemId);
      out.push({
        kind: 'family',
        id: f.id,
        name: f.name,
        material: m.itemId,
        materialRealm: m.realm,
        qty: AFFIX_MATERIAL_QTY,
        held,
        bands,
        values: [familyValue(f, bands[0], m.realm), familyValue(f, bands[1], m.realm)],
        what: `% ${f.what}`,
        blocked: base ?? (held < AFFIX_MATERIAL_QTY ? `Needs ${AFFIX_MATERIAL_QTY} ${ITEMS[m.itemId]?.name}` : state.spiritStones < stones ? `Needs ${amount(stones)} spirit stones` : null),
      });
    }
  }
  for (const t of GEAR_TRAITS) {
    const mods = t.piece[slot as EquipSlot] ?? [];
    if (!mods.length) continue;
    const held = itemCount(state, t.itemId);
    out.push({
      kind: 'trait',
      id: t.id,
      name: t.name,
      material: t.itemId,
      materialRealm: t.realm,
      qty: TRAIT_MATERIAL_QTY,
      held,
      bands: [4, 4],
      values: [mods[0].value, mods[0].value],
      what: '',
      source: t.source,
      blocked: base ?? (held < TRAIT_MATERIAL_QTY ? `Needs ${TRAIT_MATERIAL_QTY} ${ITEMS[t.itemId]?.name} (${t.source})` : state.spiritStones < stones ? `Needs ${amount(stones)} spirit stones` : null),
    });
  }
  return out;
}

/**
 * Forge a stat or a trait into one piece from the ring: the material and stones are spent, the band
 * rolled within your Forging level's range, and the piece becomes the forged one. Whatever it had been
 * forged with before is replaced; a merge it has is kept.
 */
export function forgeAffix(g: GameContext, itemId: string, kind: 'family' | 'trait', id: string, material: string): string | null {
  const s = g.state;
  const opt = forgeOptions(s, itemId).find((o) => o.kind === kind && o.id === id && o.material === material);
  if (!opt || opt.blocked) return null;
  const was = forgedParts(itemId);
  const band = kind === 'trait' ? 4 : opt.bands[0] + Math.floor(nextFloat(s.rng) * (opt.bands[1] - opt.bands[0] + 1));
  const next: ForgedParts =
    kind === 'family'
      ? { base: was.base, family: id as AffixFamilyId, band, matRealm: opt.materialRealm, merge: was.merge }
      : { base: was.base, trait: id as TraitId, merge: was.merge };
  const out = forgedId(next);
  if (!ITEMS[out]) return null;
  removeItem(s, opt.material, opt.qty);
  spendStones(s, forgeStones(itemId), 'Forging');
  removeItem(s, itemId, 1);
  addItem(s, out, 1);
  // A weapon that has earned a name is still that weapon (systems/lifeMarks.ts).
  const name = carryDeeds(s, itemId, out);
  g.log(`🔨 You forge ${ITEMS[out].name}${kind === 'family' ? `, band ${BAND_NAMES[band]}` : ''}.${name ? ` It is still ${name}.` : ''}`, 'success');
  g.invalidate();
  return out;
}

// ── Merging weapons ──

export interface MergePreview {
  input: string;
  output: string;
  tier: number;
  chance: number;
  stones: number;
  catalyst: string;
  catalystQty: number;
  /** The piece's own numbers before and after; the forged stat or trait is carried as it is. */
  before: Modifier[];
  after: Modifier[];
  blocked: string | null;
}

export function mergePreview(state: GameState, itemId: string): MergePreview | null {
  const def = ITEMS[itemId];
  if (!def?.equip) return null;
  const p = forgedParts(itemId);
  const tier = p.merge + 1;
  const realm = realmOf(itemId);
  const stones = Math.round(2000 * Math.pow(4, Math.max(0, realm)) * tier);
  const catalyst = coreOfRealm(Math.max(2, realm));
  const catalystQty = 3 * tier;
  const output = forgedId({ ...p, merge: Math.min(MERGE_MAX, tier) });
  const blocked =
    def.equip.slot !== 'weapon'
      ? 'Only weapons can be merged, for now.'
      : p.merge >= MERGE_MAX
        ? `Merged ${MERGE_MAX} times already: as far as merging goes.`
        : isNatal(state, itemId) && natalSpares(state, itemId) < 2
          ? 'Bound as your natal treasure: it is never sacrificed. Two spares of it can be merged.'
          : isLocked(state, itemId)
            ? 'Locked in your Storage Ring: unlock it to merge it.'
            : itemCount(state, itemId) < 2
              ? 'Needs two of exactly this piece in your Storage Ring (the one you wear is not counted).'
              : state.spiritStones < stones
                ? `Needs ${amount(stones)} spirit stones.`
                : itemCount(state, catalyst) < catalystQty
                  ? `Needs ${catalystQty} ${ITEMS[catalyst]?.name}.`
                  : null;
  return {
    input: itemId,
    output,
    tier,
    chance: MERGE_CHANCE[Math.min(MERGE_MAX, tier) - 1] ?? 0,
    stones,
    catalyst,
    catalystQty,
    before: ITEMS[itemId].equip!.modifiers,
    after: ITEMS[output]?.equip?.modifiers ?? [],
    blocked,
  };
}

/**
 * Merge two identical weapons. Both are spent, with the stones and the catalyst, whatever happens; on
 * success the merged weapon is given, once. Returns whether it held, or null if it could not be tried.
 * A named weapon's deeds go to the merged one when it holds. When it fails nothing was made, so they
 * are left where they were, as they are for a weapon sold: the life still remembers it.
 */
export function mergeWeapons(g: GameContext, itemId: string, quiet = false): boolean | null {
  const s = g.state;
  const p = mergePreview(s, itemId);
  if (!p || p.blocked || !ITEMS[p.output]) return null;
  removeItem(s, itemId, 2);
  spendStones(s, p.stones, 'Forging');
  removeItem(s, p.catalyst, p.catalystQty);
  const held = nextFloat(s.rng) < p.chance;
  if (held) {
    addItem(s, p.output, 1);
    const name = carryDeeds(s, itemId, p.output);
    if (!quiet) g.log(`⚒️ The merge holds: ${ITEMS[p.output].name}.${name ? ` It is still ${name}.` : ''}`, 'success');
  } else if (!quiet) {
    g.log(`⚒️ The merge fails. Both ${ITEMS[itemId].name}s are lost.`, 'warning');
  }
  g.invalidate();
  return held;
}

// ── Merging every pair at once ──
// "Having to press combine and then confirm hundreds of times is incredibly inconvenient"
// (allhailgingging, 2026-12-03). The same merge, the same odds and costs, once per pair in the ring.

export interface MergeAllLine {
  input: string;
  output: string;
  /** Merges this weapon gets: its pairs, as far as the stones and cores reach. */
  times: number;
  chance: number;
  stones: number;
  catalyst: string;
  catalystQty: number;
}

export interface MergeAllPlan {
  lines: MergeAllLine[];
  merges: number;
  stones: number;
  /** Cores spent, by kind. */
  catalysts: Record<string, number>;
  /** Weapons with pairs left out because they carry a name: those are merged one at a time. */
  named: string[];
}

/**
 * Every pair of weapons in the ring that one merge would take now, merged lowest tier first, each
 * paid for in turn until the stones or cores run out. Locked pieces, the natal treasure's last copy
 * and what you wear stay out, as for one merge; so do named weapons, whose name a bulk merge should
 * not risk unasked. Pieces this run makes are not merged again in it.
 */
export function mergeAllPlan(state: GameState): MergeAllPlan {
  let stonesLeft = state.spiritStones;
  const cores: Record<string, number> = {};
  const plan: MergeAllPlan = { lines: [], merges: 0, stones: 0, catalysts: {}, named: [] };
  const weapons = Object.keys(state.bank)
    .filter((id) => (state.bank[id] ?? 0) >= 2 && ITEMS[id]?.equip?.slot === 'weapon')
    .sort((a, b) => forgedParts(a).merge - forgedParts(b).merge || a.localeCompare(b));
  for (const id of weapons) {
    const p = mergePreview(state, id);
    if (!p || !ITEMS[p.output] || p.tier > MERGE_MAX) continue;
    // Blocked only by what it costs: those are counted below, as the run spends them.
    if (p.blocked && !/spirit stones|^Needs \d+ /.test(p.blocked)) continue;
    if (state.weaponDeeds[id]?.name) {
      plan.named.push(id);
      continue;
    }
    const pairs = Math.floor(natalSpares(state, id) / 2);
    cores[p.catalyst] ??= itemCount(state, p.catalyst);
    // Worked out, not counted off one pair at a time: the forge asks on every refresh, and a stack of
    // millions froze the page (2026-12-14).
    const times = Math.max(0, Math.min(pairs, Math.floor(stonesLeft / p.stones), Math.floor(cores[p.catalyst] / p.catalystQty)));
    stonesLeft -= times * p.stones;
    cores[p.catalyst] -= times * p.catalystQty;
    if (!times) continue;
    plan.lines.push({ input: id, output: p.output, times, chance: p.chance, stones: p.stones, catalyst: p.catalyst, catalystQty: p.catalystQty });
    plan.merges += times;
    plan.stones += times * p.stones;
    plan.catalysts[p.catalyst] = (plan.catalysts[p.catalyst] ?? 0) + times * p.catalystQty;
  }
  return plan;
}

/** Carry out mergeAllPlan: each merge rolled on its own, as one at a time would be. What held, by output. */
export function mergeAllWeapons(g: GameContext): { tried: number; held: number; made: Record<string, number> } {
  const plan = mergeAllPlan(g.state);
  const out = { tried: 0, held: 0, made: {} as Record<string, number> };
  for (const line of plan.lines) {
    for (let i = 0; i < line.times; i++) {
      const r = mergeWeapons(g, line.input, true);
      if (r === null) break;
      out.tried++;
      if (r) {
        out.held++;
        out.made[line.output] = (out.made[line.output] ?? 0) + 1;
      }
    }
  }
  if (out.tried) {
    const made = Object.entries(out.made).map(([id, n]) => `${n}× ${ITEMS[id].name}`).join(', ');
    g.log(`⚒️ ${out.tried} merges: ${out.held} held${made ? ` (${made})` : ''}, ${out.tried - out.held} failed.`, out.held ? 'success' : 'warning');
  }
  return out;
}

/** What a merged weapon's own numbers are multiplied by, for the page. */
export const mergeMult = (tier: number) => MERGE_MULT[tier] ?? 1;

// ── Sets ──

/** The traits on what you wear, and how many pieces carry each. */
export function wornTraits(state: GameState): Partial<Record<TraitId, number>> {
  const out: Partial<Record<TraitId, number>> = {};
  for (const id of Object.values(state.equipment)) {
    const t = id ? parseForged(id)?.trait : undefined;
    if (t) out[t] = (out[t] ?? 0) + 1;
  }
  return out;
}

/** The set bonuses that hold now, for collectSources. */
export function gearSetSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  for (const [id, n] of Object.entries(wornTraits(state)) as [TraitId, number][]) {
    const t = TRAIT_BY_ID[id];
    for (const set of t.sets) if (n >= set.pieces) out.push({ source: `${t.name} set (${set.pieces} pieces)`, modifiers: set.modifiers });
  }
  return out;
}
