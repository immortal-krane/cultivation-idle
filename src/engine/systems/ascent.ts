import { ITEMS } from '../../data/items';
import { scarSec } from './imprintBody';
import { atUnity } from './daoAbilities';
import { DAOS } from '../../data/daos';
import { PATHS } from '../../data/combat';
import {
  BORN_TEMPERED_CHANCE,
  CATCH_UP_SHARE,
  HEAVEN_RANK,
  ORDINARY_BODY,
  physiquesOfRank,
  RANKED_BY_ID,
  rankDef,
  rankProgressNeeded,
  TOP_RANK,
  type BodyRequirement,
  type RankedPhysiqueDef,
} from '../../data/physiqueRanks';
import { realmTitle } from '../../data/realms';
import { SECRET_BODY_BY_ID } from '../../data/secretBodies';
import { withShares } from '../../data/flatShares';
import { isFallen } from './secretBodies';
import { GIFT_PHYSIQUES, PHYSIQUE_CHANCE, PHYSIQUES, VARIANT_BASE } from '../../data/roots';
import type { Modifier, SkillId } from '../../data/types';
import { chance, nextFloat, weightedPick, type RngState } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { masteredDaos } from './dao';
import { haveForCost, payCost } from './inventory';
import { effectiveLuck } from './luck';
import { skillLevel } from './skills';
import { ancestralSure, noteBody } from './imprintFortune';

// The body that climbs: one physique, Mortal to Transcendent (data/physiqueRanks.ts). You choose
// the next rank's physique among those that fit you, temper the body (the tempering action, with the
// focus on `CORE_BODY`, engine/systems/physique.ts) and face a trial that asks for the rank's realm
// and materials.

/** The tempering focus that means your own body rather than a forged one. */
export const CORE_BODY = 'core';

/** Your physique's id: a Mortal's ordinary body when nothing else has been given. */
export function bodyId(state: GameState): string {
  const id = state.player.physique;
  return id && RANKED_BY_ID[id] ? id : ORDINARY_BODY;
}

export function currentBody(state: GameState): RankedPhysiqueDef {
  return RANKED_BY_ID[bodyId(state)];
}

export function currentRank(state: GameState): number {
  return currentBody(state).rank;
}

/** Born, or awakened, with a body heaven gave: counts as genius talent at the Heavenly Gates. */
export function bornGenius(state: GameState): boolean {
  // Born or awakened of heaven (docs/SPEC.md): an awakening counted for nothing here (review F17).
  if (state.physique.awakened) return true;
  const first = state.physique.ascent.history[0] ?? state.player.physique;
  return !!first && PHYSIQUES.some((p) => p.id === first);
}

/**
 * What each body you climbed past still gives, as a share of its gift (Aaru, 2026-12-03: climbing a
 * rank threw the old body's gift away whole). Only the gift: a body's price goes with it.
 */
export const OUTGROWN_KEEPS = 0.15;

/** The bodies you have climbed past in this life, each leaving OUTGROWN_KEEPS of what it gave. */
export function outgrownModifierSource(state: GameState): { source: string; modifiers: Modifier[] } | null {
  const now = bodyId(state);
  const sum = new Map<string, number>();
  for (const id of new Set(state.physique.ascent.history)) {
    const def = RANKED_BY_ID[id];
    if (!def || id === now) continue;
    for (const m of def.modifiers) if (m.value > 0) sum.set(m.key, (sum.get(m.key) ?? 0) + m.value * OUTGROWN_KEEPS);
  }
  if (!sum.size) return null;
  return { source: 'Bodies outgrown', modifiers: [...sum].map(([key, value]) => ({ key, value: Math.round(value * 100) / 100 }) as Modifier) };
}

/** The physique's bonuses, as a modifier source. None for an ordinary body, which gives nothing. */
export function bodyModifierSource(state: GameState): { source: string; modifiers: Modifier[] } | null {
  const def = currentBody(state);
  // The Upright Jade Body clouded by dark karma gives its fallen form (stage 54).
  const fallen = isFallen(state) ? SECRET_BODY_BY_ID[def.id]?.fallen : undefined;
  if (fallen) return { source: `${fallen.name} (${rankDef(def.rank).name})`, modifiers: withShares(fallen.modifiers, 18) };
  if (!def.modifiers.length) return null;
  return { source: `${def.name} (${rankDef(def.rank).name})`, modifiers: def.modifiers };
}

// ── Who you are ─────────────────────────────────────────────────────────────────────────────────

function skillName(id: string): string {
  return id.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
}

/** A requirement as the page says it. */
export function requirementText(req: BodyRequirement): string {
  if ('root' in req) return `${req.root.map((e) => e[0].toUpperCase() + e.slice(1)).join(' or ')} in your root`;
  if ('roots' in req) return `a root of ${req.roots} elements or more`;
  if ('path' in req) return `the ${PATHS[req.path]?.name ?? req.path} path`;
  if ('dao' in req) return `the ${DAOS[req.dao]?.name ?? req.dao} at level ${req.level}`;
  if ('skill' in req) return `${skillName(req.skill)} at level ${req.level}`;
  if ('beasts' in req) return `${req.beasts} tamed beasts`;
  if ('mastered' in req) return `${req.mastered} Daos at Unity`;
  if ('lives' in req) return `${req.lives} lives lived`;
  return `having been the ${req.was.map((id) => RANKED_BY_ID[id]?.name ?? id).join(' or the ')}`;
}

export function requirementMet(state: GameState, req: BodyRequirement): boolean {
  // A Lightning, Ice or Wind root counts as its base element too, as it does for manuals and in a fight.
  if ('root' in req) {
    const wanted = new Set<string>(req.root);
    return state.player.root.elements.some((e) => wanted.has(e.element) || wanted.has(VARIANT_BASE[e.element as keyof typeof VARIANT_BASE]));
  }
  if ('roots' in req) return state.player.root.elements.length >= req.roots;
  if ('path' in req) return state.player.activePath === req.path;
  if ('dao' in req) return (state.daos[req.dao]?.level ?? 0) >= req.level;
  if ('skill' in req) return skillLevel(state, req.skill as SkillId) >= req.level;
  if ('beasts' in req) return state.beasts.owned.length >= req.beasts;
  if ('mastered' in req) return masteredDaos(state) >= req.mastered;
  if ('lives' in req) return state.legacy.lives >= req.lives;
  const been = new Set([...state.physique.ascent.history, bodyId(state)]);
  return req.was.some((id) => been.has(id));
}

/** Whether this physique fits you: any one of its requirements, or none at all. Heaven's own are never chosen. */
export function fitsYou(state: GameState, def: RankedPhysiqueDef): boolean {
  if (def.innateOnly) return false;
  return def.requires.length === 0 || def.requires.some((r) => requirementMet(state, r));
}

/** The next rank's physiques, those that fit you first. */
export function nextRankChoices(state: GameState): RankedPhysiqueDef[] {
  const rank = currentRank(state) + 1;
  if (rank > TOP_RANK) return [];
  const all = physiquesOfRank(rank).filter((d) => !d.innateOnly);
  return [...all.filter((d) => fitsYou(state, d)), ...all.filter((d) => !fitsYou(state, d))];
}

/** The physique you are tempering toward, if it is still the next rank's and still fits you. */
export function ascentTarget(state: GameState): RankedPhysiqueDef | null {
  const id = state.physique.ascent.target;
  const def = id ? RANKED_BY_ID[id] : null;
  return def && def.rank === currentRank(state) + 1 && fitsYou(state, def) ? def : null;
}

/** Choose the physique of the next rank to temper toward. Progress carries over between choices. */
export function chooseAscent(g: GameContext, id: string): boolean {
  const s = g.state;
  const def = RANKED_BY_ID[id];
  if (!def || def.rank !== currentRank(s) + 1 || !fitsYou(s, def)) return false;
  s.physique.ascent.target = id;
  g.invalidate();
  return true;
}

// ── Tempering and the trial ─────────────────────────────────────────────────────────────────────

/** Whether the next rank is one your realm has passed, and so only caught up on (`CATCH_UP_SHARE`). */
export function catchingUp(state: GameState): boolean {
  const rank = currentRank(state) + 1;
  return rank <= TOP_RANK && rankDef(rank).realmReq < state.player.realm;
}

export function ascentProgressTarget(state: GameState): number {
  const rank = currentRank(state);
  if (rank >= TOP_RANK) return 0;
  const full = rankProgressNeeded(rank + 1);
  return catchingUp(state) ? Math.ceil(full * CATCH_UP_SHARE) : full;
}

/** Why your own body cannot be tempered now, or null when it can. */
export function ascentBlocker(state: GameState): string | null {
  if (currentRank(state) >= TOP_RANK) return 'Your body has reached the last rank';
  if (!ascentTarget(state)) return 'Choose the physique to rise into';
  if (state.physique.ascent.progress >= ascentProgressTarget(state)) return 'Ready for the trial';
  return null;
}

export interface AscentPreview {
  chance: number;
  realmReq: number;
  cost: { itemId: string; qty: number; have: number }[];
  ready: boolean;
  reason: string | null;
}

export function ascentPreview(g: GameContext): AscentPreview {
  const s = g.state;
  const rank = currentRank(s) + 1;
  if (rank > TOP_RANK) return { chance: 0, realmReq: 0, cost: [], ready: false, reason: 'Your body has reached the last rank' };
  const r = rankDef(rank);
  const luck = effectiveLuck(s, g.mods());
  const behind = catchingUp(s);
  const raw = behind ? 1 : r.trialChance + (luck - 50) * 0.002 + (s.player.daoHeart - 50) * 0.002;
  const cost = behind ? [] : r.trialCost.map((c) => ({ ...c, have: haveForCost(s, c.itemId) }));
  let reason: string | null = null;
  if (!ascentTarget(s)) reason = 'Choose the physique to rise into';
  else if (s.physique.ascent.progress < ascentProgressTarget(s)) reason = 'Temper your body fully first';
  else if (s.player.realm < r.realmReq) reason = `Requires ${realmTitle(r.realmReq)}`;
  else {
    const short = cost.find((c) => c.have < c.qty);
    if (short) reason = `Needs ${short.qty} ${ITEMS[short.itemId].name} (you have ${short.have})`;
  }
  return { chance: behind ? 1 : Math.max(0.01, Math.min(0.95, raw)), realmReq: r.realmReq, cost, ready: reason === null, reason };
}

/** Face the trial into the next rank. The materials are spent either way. */
export function attemptAscent(g: GameContext): boolean | null {
  const s = g.state;
  const preview = ascentPreview(g);
  const target = ascentTarget(s);
  if (!preview.ready || !target) return null;
  for (const c of preview.cost) payCost(s, c.itemId, c.qty);
  addStat(s, 'temperingTrials');
  if (nextFloat(s.rng) < preview.chance) {
    becomeBody(g, target.id);
    g.log(`✨ Your body rises to the ${rankDef(target.rank).name} rank: the ${target.name}!`, 'realm');
    return true;
  }
  s.physique.ascent.progress *= 0.5;
  s.buffs = s.buffs.filter((x) => x.id !== 'temperingBacklash');
  // The Unbroken Vessel.
  if (!atUnity(s, 'strength')) {
    s.buffs.push({
      id: 'temperingBacklash', name: 'Tempering Backlash', kind: 'injury', remainingSec: scarSec(s, 'temperingBacklash', 1800),
      modifiers: [{ key: 'maxHpPct', value: -25 }, { key: 'attackPct', value: -20 }],
    });
  }
  g.log(`The trial into the ${rankDef(target.rank).name} rank breaks you. Half the tempering unravels.`, 'danger');
  g.invalidate();
  return false;
}

/** The body becomes this physique: the old one goes into its history, and tempering starts again. */
function becomeBody(g: GameContext, id: string): void {
  const s = g.state;
  const a = s.physique.ascent;
  const was = bodyId(s);
  if (!a.history.includes(was)) a.history.push(was);
  s.player.physique = id;
  noteBody(s, id);
  a.target = null;
  a.progress = 0;
  g.invalidate();
}

/**
 * Heaven gives a body (a tribulation's awakening, an inheritance): taken only by a body below the
 * Heaven rank, for it would be a step down for anything higher. True if it was taken.
 */
export function awakenInnate(g: GameContext, id: string): boolean {
  if (currentRank(g.state) >= HEAVEN_RANK || !RANKED_BY_ID[id]) return false;
  becomeBody(g, id);
  if (PHYSIQUES.some((p) => p.id === id)) g.state.physique.awakened = true;
  return true;
}

// ── Bodies asleep in the blood (roadmap stage 54) ─────────────────────────────────────────────────

/** About one life in sixteen born below the Heaven rank carries a gifted body it does not know. */
export const SLEEPING_BODY_CHANCE = 1 / 16;
/** The chance a sleeping body wakes at each moment that can wake it. */
export const WAKE_CHANCE: Record<WakeMoment, number> = { breakthrough: 1 / 3, tribulation: 1 / 3, deathsDoor: 1 / 4 };
/** A fight won with less than this share of your vitality left is death's door. */
export const DEATHS_DOOR_SHARE = 0.1;

export type WakeMoment = 'breakthrough' | 'tribulation' | 'deathsDoor';

const WAKE_TEXT: Record<WakeMoment, string> = {
  breakthrough: 'As the new realm settles, something old stirs in your blood and wakes',
  tribulation: 'The lightning reaches something asleep in your blood, and it wakes',
  deathsDoor: 'At death’s door, something in your blood refuses to die. It wakes',
};

/** Whether a newborn with this body carries one asleep: only a body below the Heaven rank can. */
export function rollSleepingBody(rng: RngState, bornBody: string | null): string | null {
  const rank = RANKED_BY_ID[bornBody ?? ORDINARY_BODY]?.rank ?? 1;
  if (rank >= HEAVEN_RANK || !chance(rng, SLEEPING_BODY_CHANCE)) return null;
  return weightedPick(rng, GIFT_PHYSIQUES, (p) => p.weight).id;
}

/**
 * A moment that can wake a sleeping body. True if it woke. A body that has since climbed to the Heaven
 * rank or past it has no use for it: the sleeper is let go without a word.
 */
export function stirSleepingBody(g: GameContext, moment: WakeMoment): boolean {
  const p = g.state.player;
  const id = p.sleepingBody;
  if (!id) return false;
  if (currentRank(g.state) >= HEAVEN_RANK) {
    p.sleepingBody = null;
    return false;
  }
  // Ancestral Physique (Imprint Tree): a body chosen to sleep there wakes at the first breakthrough.
  const sure = moment === 'breakthrough' && ancestralSure(g.state, id);
  if (!sure && !chance(g.state.rng, WAKE_CHANCE[moment])) return false;
  p.sleepingBody = null;
  if (!awakenInnate(g, id)) return false;
  addStat(g.state, 'sleepingBodiesWoken');
  g.log(`✨ ${WAKE_TEXT[moment]}: the ${RANKED_BY_ID[id].name}!`, 'realm');
  g.invalidate();
  return true;
}

// ── Birth, and the bodies that kept pace ────────────────────────────────────────────────────────

/** The body a new life is born with: one of heaven's now and then, else Mortal or sometimes Tempered. */
export function rollBirthBody(rng: RngState, innateChanceBonus = 0): string {
  if (chance(rng, PHYSIQUE_CHANCE + innateChanceBonus)) return weightedPick(rng, PHYSIQUES, (p) => p.weight).id;
  const rank = chance(rng, BORN_TEMPERED_CHANCE) ? 2 : 1;
  return weightedPick(rng, physiquesOfRank(rank), () => 1).id;
}
