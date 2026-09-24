import { PATHS } from '../../data/combat';
import { MANUALS } from '../../data/manuals';
import { REALMS, stageRequirement } from '../../data/realms';
import { RIVAL_BY_ID, RIVAL_GEAR_MULT, RIVAL_TALENT_LEAD, RIVAL_VARIANCE, RIVALS, type RivalDef } from '../../data/rivals';
import type { BaseElement, DamageType } from '../../data/types';
import { chance, nextFloat, randRange, type RngState } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { CRIT_MULT, playerStats, stageMult } from '../stats';
import { damageReduction, elementMultiplier, hitChance, realmSuppression } from './combat';
import { effectiveLuck, luckyRoll } from './luck';

// Rival cultivators. See docs/M4_SPEC.md §3.

const MAX_RIVAL_REALM = REALMS.filter((r) => !r.locked).length - 1;
const DUEL_MAX_SEC = 90;
const DUEL_STEP = 0.1;

/** A stable per-save variance for each NPC cultivator (in realms), so they do not move in lockstep. */
function variance(state: GameState, id: string): number {
  let h = state.createdAt | 0;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 2654435761);
  return (((h >>> 0) % 10000) / 10000 - 0.5) * 2 * RIVAL_VARIANCE;
}

/** Progress (in realms) of any NPC cultivator of the given talent, keeping pace with the player. */
export function npcProgress(state: GameState, id: string, talent: number, setback = 0): number {
  const raw = playerProgress(state) * (0.7 + 0.3 * talent) + (talent - 1) * RIVAL_TALENT_LEAD + variance(state, id);
  return Math.max(0, Math.min(MAX_RIVAL_REALM + 0.999, raw * (1 - Math.min(0.5, setback))));
}

/** The player's cultivation as a continuous number of realms (2.5 = halfway through Foundation). */
export function playerProgress(state: GameState): number {
  const p = state.player;
  const stages = REALMS[p.realm].stageNames.length;
  const bar = Math.min(1, p.cultivation / stageRequirement(p.realm, p.stage));
  return p.realm + (p.stage + bar) / stages;
}

/**
 * Rivals keep pace with the player's own journey rather than an absolute clock, so the game's difficulty never
 * leaves them hopelessly ahead or behind. Talent decides whether they walk a step ahead or a step behind.
 */
export function rivalProgress(state: GameState, rival: RivalDef): number {
  return npcProgress(state, rival.id, rival.talent, state.rivals[rival.id]?.setback ?? 0);
}

/** Realm and stage at a progress value. */
export function cultivationAt(progress: number): { realm: number; stage: number } {
  const realm = Math.floor(progress);
  const stages = REALMS[realm].stageNames.length;
  return { realm, stage: Math.min(stages - 1, Math.floor((progress - realm) * stages)) };
}

export function rivalCultivation(state: GameState, rival: RivalDef): { realm: number; stage: number } {
  const progress = rivalProgress(state, rival);
  const realm = Math.floor(progress);
  const stages = REALMS[realm].stageNames.length;
  return { realm, stage: Math.min(stages - 1, Math.floor((progress - realm) * stages)) };
}

export interface DuelStats {
  realm: number;
  maxHp: number;
  attack: number;
  accuracy: number;
  evasion: number;
  defense: Record<DamageType, number>;
  attackIntervalSec: number;
  critChance: number;
  element: BaseElement | null;
  damageType: DamageType;
}

export function rivalStats(state: GameState, rival: RivalDef): DuelStats {
  return statsAtProgress(rivalProgress(state, rival), rival.talent, rival.element, PATHS[rival.path].damageType);
}

/** Combat stats of an NPC cultivator at a given progress (in realms) and talent. */
export function statsAtProgress(progress: number, talent: number, element: BaseElement | null, damageType: DamageType): DuelStats {
  const clamped = Math.max(0, Math.min(MAX_RIVAL_REALM + 0.999, progress));
  const realm = Math.floor(clamped);
  const stage = Math.min(REALMS[realm].stageNames.length - 1, Math.floor((clamped - realm) * REALMS[realm].stageNames.length));
  const base = REALMS[realm].stats;
  const trained = stageMult(stage) * (0.85 + 0.15 * talent);
  // Gear raises vitality, attack and defense, not accuracy or evasion.
  const m = trained * RIVAL_GEAR_MULT;
  return {
    realm,
    maxHp: base.hp * m,
    attack: base.attack * m,
    accuracy: base.accuracy * trained,
    evasion: base.evasion * trained,
    defense: { physical: base.defense * m, qi: base.defense * 0.6 * m, soul: base.defense * 0.3 * m },
    attackIntervalSec: 2.3,
    critChance: 5 * talent,
    element,
    damageType,
  };
}

export function playerDuelStats(g: GameContext): DuelStats {
  const s = g.state;
  const st = playerStats(s, g.mods());
  return {
    realm: s.player.realm,
    maxHp: st.maxHp,
    attack: st.attack,
    accuracy: st.accuracy,
    evasion: st.evasion,
    defense: st.defense,
    attackIntervalSec: st.attackIntervalSec,
    critChance: st.critChance,
    element: MANUALS[s.player.manual]?.element ?? null,
    damageType: PATHS[s.player.activePath].damageType,
  };
}

export interface DuelResult {
  won: boolean;
  playerHpPct: number;
  rivalHpPct: number;
  seconds: number;
}

export function strike(rng: RngState, a: DuelStats, d: DuelStats, form: number): number {
  if (!chance(rng, hitChance(a.accuracy, d.evasion))) return 0;
  const crit = chance(rng, a.critChance / 100);
  return (
    randRange(rng, 0.7, 1) *
    a.attack *
    form *
    (crit ? CRIT_MULT : 1) *
    elementMultiplier(a.element, d.element) *
    realmSuppression(a.realm, d.realm) *
    (1 - damageReduction(d.defense[a.damageType], d.realm))
  );
}

/** Duels are sparring bouts: the first fighter driven below this share of vitality concedes. */
export const DUEL_CONCEDE_AT = 0.5;
/** Each fighter's form on the day swings their strikes by up to this much either way. */
export const DUEL_FORM_SWING = 0.25;

/**
 * A short, decisive exchange. Short bouts and each fighter's form on the day keep close matchups genuinely uncertain;
 * the player's form is biased by their luck.
 */
export function simulateDuel(rng: RngState, player: DuelStats, rival: DuelStats, playerLuck = 50): DuelResult {
  const playerForm = 1 - DUEL_FORM_SWING + 2 * DUEL_FORM_SWING * luckyRoll(rng, playerLuck);
  const rivalForm = 1 - DUEL_FORM_SWING + 2 * DUEL_FORM_SWING * nextFloat(rng);
  const pFloor = player.maxHp * DUEL_CONCEDE_AT;
  const rFloor = rival.maxHp * DUEL_CONCEDE_AT;
  let php = player.maxHp;
  let rhp = rival.maxHp;
  let pt = player.attackIntervalSec * nextFloat(rng);
  let rt = rival.attackIntervalSec * nextFloat(rng);
  let t = 0;
  while (t < DUEL_MAX_SEC && php > pFloor && rhp > rFloor) {
    t += DUEL_STEP;
    pt -= DUEL_STEP;
    rt -= DUEL_STEP;
    if (pt <= 0) {
      pt += player.attackIntervalSec;
      rhp -= strike(rng, player, rival, playerForm);
    }
    if (rt <= 0 && rhp > rFloor) {
      rt += rival.attackIntervalSec;
      php -= strike(rng, rival, player, rivalForm);
    }
  }
  const playerHpPct = Math.max(0, php / player.maxHp);
  const rivalHpPct = Math.max(0, rhp / rival.maxHp);
  const won = rhp <= rFloor || (php > pFloor && playerHpPct >= rivalHpPct);
  return { won, playerHpPct, rivalHpPct, seconds: t };
}

const oddsCache = new Map<string, number>();

/** Estimated win chance. Cached by both fighters' stats, since the UI asks every frame. */
export function duelOdds(g: GameContext, rivalId: string, runs = 150): number {
  const rival = RIVAL_BY_ID[rivalId];
  if (!rival) return 0;
  const me = playerDuelStats(g);
  const them = rivalStats(g.state, rival);
  const luck = effectiveLuck(g.state, g.mods());
  const key = [rivalId, runs, luck, me.realm, me.damageType, me.element, me.maxHp, me.attack, me.accuracy, me.evasion, me.attackIntervalSec, me.critChance, them.realm, them.maxHp]
    .map((v) => (typeof v === 'number' ? Math.round(v) : v))
    .join('|');
  const cached = oddsCache.get(key);
  if (cached !== undefined) return cached;
  const rng = { seed: 0xd0e1 };
  let wins = 0;
  for (let i = 0; i < runs; i++) if (simulateDuel(rng, me, them, luck).won) wins++;
  if (oddsCache.size > 500) oddsCache.clear();
  oddsCache.set(key, wins / runs);
  return wins / runs;
}

export function duelRival(g: GameContext, rivalId: string): DuelResult {
  const s = g.state;
  const rival = RIVAL_BY_ID[rivalId];
  const result = simulateDuel(s.rng, playerDuelStats(g), rivalStats(s, rival), effectiveLuck(s, g.mods()));
  const rec = s.rivals[rivalId];
  if (rec) {
    if (result.won) rec.wins++;
    else rec.losses++;
  }
  addStat(s, result.won ? 'duelsWon' : 'duelsLost');
  return result;
}

export function changeRelation(g: GameContext, rivalId: string, delta: number): void {
  const rec = g.state.rivals[rivalId];
  if (!rec || !delta) return;
  rec.relation = Math.max(-100, Math.min(100, rec.relation + delta));
}

export function eligibleRivals(state: GameState, cond: { minRelation?: number; maxRelation?: number }): RivalDef[] {
  return RIVALS.filter((r) => {
    const rel = state.rivals[r.id]?.relation ?? 0;
    return (cond.minRelation === undefined || rel >= cond.minRelation) && (cond.maxRelation === undefined || rel <= cond.maxRelation);
  });
}

/** Rivals ordered by how close their cultivation is to the player's. */
export function rivalsNearPlayer(state: GameState): RivalDef[] {
  const me = state.player.realm * 10 + state.player.stage;
  const score = (r: RivalDef) => {
    const c = rivalCultivation(state, r);
    return Math.abs(c.realm * 10 + c.stage - me);
  };
  return [...RIVALS].sort((a, b) => score(a) - score(b));
}
