import { daoPress } from './beyond';
import { PATHS, TECHNIQUES } from '../../data/combat';
import { MANUALS } from '../../data/manuals';
import { geniusEdge } from '../../data/cast';
import { PACE_REF_MULT, PACE_REF_ROOT, REALMS, stageRequirement } from '../../data/realms';
import { DEPTH_PER_ROOT_PCT, giftShare, ROOT_COUNT, rootPace } from '../../data/roots';
import { DAY_REAL_SEC, YEAR_REAL_SEC } from '../../data/time';
import { epochsToEnter, UNIVERSE_REALM } from '../../data/universe';
import { pickLine, saltOf, type Line } from '../../data/linePicker';
import { fillPronouns } from '../../data/pronouns';
import { GRUDGE_MAX, GRUDGE_STEP, npcEdge, RIVAL_BY_ID, RIVAL_EDGE, RIVAL_GEAR_MULT, RIVAL_HEAD_START_DAYS, RIVAL_LINES, RIVAL_VARIANCE, RIVAL_VOICE, rivalLag, RIVALS, SURGE_LEAD, type RivalCtx, type RivalDef } from '../../data/rivals';
import type { BaseElement, CombatElement, DamageType, RootGrade } from '../../data/types';
import { chance, nextFloat, randRange, type RngState } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { critMultOf, playerStats, stageMult } from '../stats';
import { masteredElements, rootCount } from './character';
import { elementMultiplier, hitChance, instantThrough, masteryMultiplier, realmSuppression } from './combat';
import { effectiveLuck, luckyRoll } from './luck';

// Rival cultivators. See docs/SPEC.md (M4) §3.

const MAX_RIVAL_REALM = REALMS.filter((r) => !r.locked).length - 1;
/** A bout no one has conceded by now goes to whoever has more vitality left. */
export const DUEL_MAX_SEC = 90;
const DUEL_STEP = 0.1;

/** A stable per-save variance for each NPC cultivator, as a share of their pace (±RIVAL_VARIANCE). */
function variance(state: GameState, id: string): number {
  let h = state.createdAt | 0;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 2654435761);
  return (((h >>> 0) % 10000) / 10000 - 0.5) * 2 * RIVAL_VARIANCE;
}

/** Real seconds the reference cultivator of the pace (data/realms.ts), a single root, spends on each stage. */
function referenceStageSec(realm: number, stage: number): number {
  return stageRequirement(realm, stage) / (REALMS[realm].baseRate * PACE_REF_ROOT * PACE_REF_MULT[realm]);
}

/** The reference cultivator's road, as the time each stage ends, built once. */
const ROAD: { realm: number; stage: number; start: number; length: number }[] = [];
{
  let t = 0;
  for (let realm = 0; realm <= MAX_RIVAL_REALM; realm++) {
    for (let stage = 0; stage < REALMS[realm].stageNames.length; stage++) {
      const length = referenceStageSec(realm, stage);
      ROAD.push({ realm, stage, start: t, length });
      t += length;
    }
  }
}

/** How far (in realms) the reference cultivator has come after this many real seconds of cultivating. */
export function referenceProgressAt(sec: number): number {
  if (sec <= 0) return 0;
  const i = ROAD.findIndex((r) => sec < r.start + r.length);
  if (i < 0) return MAX_RIVAL_REALM + 0.999;
  const r = ROAD[i];
  return r.realm + (r.stage + (sec - r.start) / r.length) / REALMS[r.realm].stageNames.length;
}

/** The reverse: real seconds of the reference cultivator's road to reach this progress (in realms). */
export function referenceSecAt(progress: number): number {
  const realm = Math.max(0, Math.min(MAX_RIVAL_REALM, Math.floor(progress)));
  const stages = REALMS[realm].stageNames.length;
  const within = (Math.max(0, progress) - realm) * stages;
  const stage = Math.min(stages - 1, Math.floor(within));
  const r = ROAD.find((x) => x.realm === realm && x.stage === stage);
  if (!r) return ROAD[ROAD.length - 1].start + ROAD[ROAD.length - 1].length;
  return r.start + Math.min(1, within - stage) * r.length;
}

/**
 * Progress (in realms) of an NPC cultivator. They walk the same road as everyone, on the same clock:
 * the time since your life began, plus the head start they had on you, at a pace set by their
 * talent and their spirit root: the same rule as yours, so a root of many elements is slower
 * (data/roots.ts, rootPace). They do not follow you: you can pass a slow one in a month, and a
 * genius can stay ahead of you for years. A setback takes a share of their years away, which is what
 * breaking someone in a life-and-death duel means.
 */
export function npcProgress(state: GameState, id: string, talent: number, root: RootGrade, setback = 0, extraSec = 0): number {
  const lived = Math.max(0, state.time.worldSec - (state.player.bornWorldSec ?? 0)) + extraSec;
  const pace = talent * rootPace(ROOT_COUNT[root]);
  const years = (RIVAL_HEAD_START_DAYS * DAY_REAL_SEC + lived) * pace * (1 + variance(state, id));
  return referenceProgressAt(years * (1 - Math.min(0.5, setback)));
}

/** The player's cultivation as a continuous number of realms (2.5 = halfway through Foundation). */
export function playerProgress(state: GameState): number {
  const p = state.player;
  const stages = REALMS[p.realm].stageNames.length;
  const bar = Math.min(1, p.cultivation / stageRequirement(p.realm, p.stage));
  return p.realm + (p.stage + bar) / stages;
}

/**
 * A rival's progress: their own clock (npcProgress), or close behind you if that has left them far
 * behind (rivalLag). A setback in a life-and-death duel costs them ground behind you as well.
 */
export function rivalProgress(state: GameState, rival: RivalDef): number {
  const setback = state.rivals[rival.id]?.setback ?? 0;
  const own = npcProgress(state, rival.id, rival.talent, rival.root, setback);
  const floor = surging(state, rival.id) ? playerProgress(state) + SURGE_LEAD : chaseFloor(state, rival);
  // A rival who is also your Dao companion keeps what your breakthroughs together gave them.
  const lift = state.companions?.lift?.[rival.id] ?? 0;
  // The ceiling holds over all of it, a partner's lifts included: those had no end, and a Dao
  // companion could be carried realms past anywhere you could follow.
  const top = Math.max(rivalCeiling(state), playerProgress(state) + SURGE_LEAD);
  return Math.min(REALMS.length - 0.001, top, Math.max(own, Math.min(MAX_RIVAL_REALM + 0.999, floor)) + lift);
}

/**
 * The highest a rival's own clock can carry them: past Dao Ancestor, no further than the realms your
 * forged epochs let you enter (the owner's choice, 2026-11-15). Your realms there wait days on each
 * epoch while a rival's clock ran on, and one went from Dao Emperor to Chaos Sovereign in a night, a
 * realm the player could not reach (Mostnongenericname). A gifted rival may still stand ahead of you,
 * but never somewhere you cannot follow.
 */
export function rivalCeiling(state: GameState): number {
  const have = state.legacy.universe?.epoch ?? 0;
  let top = UNIVERSE_REALM;
  while (top + 1 < REALMS.length && epochsToEnter(top + 1) <= have) top++;
  return top + 0.999;
}

/** Whether a rival is out of seclusion a step past you (data/rivals.ts, SURGE_LEAD). */
export function surging(state: GameState, rivalId: string): boolean {
  return (state.rivals[rivalId]?.surgeUntilDay ?? -1) >= Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

/** The share a rival's training for the rematch adds to their numbers. */
export function grudgeMult(state: GameState, rivalId: string): number {
  return 1 + GRUDGE_STEP * Math.min(GRUDGE_MAX, state.rivals[rivalId]?.grudge ?? 0);
}

/**
 * How fast (realms a real day) a rival left behind closes the gap. Kept close behind you at once,
 * they kept pace with a cultivator who climbed three realms in two days, and every ten days one of
 * them came to the stele: there was never a quiet day to mine or explore (Mostnongenericname).
 * Climb faster than this and you pull clear; rest, and they are back on your heels in a few days.
 */
export const CHASE_REALMS_PER_DAY = 0.5;

/** Where a rival stands behind you: their place behind you (rivalLag), or as near it as their chase has come. */
function chaseFloor(state: GameState, rival: RivalDef, you = playerProgress(state)): number {
  const r = state.rivals[rival.id];
  const target = you - rivalLag(rival.talent) - Math.min(0.5, r?.setback ?? 0) * 2;
  if (!r || r.chaseAt < 0) return target;
  return Math.min(target, r.chase + (CHASE_REALMS_PER_DAY * Math.max(0, state.time.worldSec - r.chaseAt)) / YEAR_REAL_SEC);
}

/** Keeps each rival's chase where it has come to, so a gap you open stays open while they close it. */
export function tickRivalChase(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.created) return;
  const you = playerProgress(s);
  for (const rival of RIVALS) {
    const r = s.rivals[rival.id];
    if (!r) continue;
    r.chase = chaseFloor(s, rival, you);
    r.chaseAt = s.time.worldSec;
  }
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
  /** How much the arts you carry add to your blows: whole on a secret realm's floor, a share elsewhere (duelArts). */
  arts?: number;
  realm: number;
  maxHp: number;
  attack: number;
  accuracy: number;
  evasion: number;
  defense: Record<DamageType, number>;
  attackIntervalSec: number;
  critChance: number;
  /** A crit's damage, × (stats.ts, critMultOf): 1.5 unless crit chance has passed 100%. */
  critMult?: number;
  /** A beast's may be ice (roadmap stage 65); a cultivator's is their manual's. */
  element: CombatElement | null;
  damageType: DamageType;
  /** Elements this fighter's root has mastered, and how strongly (data/roots.ts, giftShare). */
  mastered?: BaseElement[];
  mastery?: number;
  /** A Dao Emperor's suppression (systems/beyond.ts): the share taken off the other side's blows. */
  presses?: number;
  /**
   * Armour that somebody chose and wears: yours, and another player's on the Heavenly Ranking. It is
   * weighed as a hunt weighs yours (systems/combat.ts, damageReduction, instantThrough), so more of it
   * turns more. A beast's is left unset, and so is a rival's, an elder's and every other cultivator the
   * game plays: nobody set their armour (a rival's is its realm's own times its gear and its years of
   * training, 1.15 to 57 times), and they turn what they always have.
   */
  ward?: boolean;
}

export function rivalStats(state: GameState, rival: RivalDef): DuelStats {
  const base = rivalStatsAt(rivalProgress(state, rival), rival);
  const k = grudgeMult(state, rival.id);
  if (k === 1) return base;
  return { ...base, maxHp: base.maxHp * k, attack: base.attack * k, defense: { physical: base.defense.physical * k, qi: base.defense.qi * k, soul: base.defense.soul * k } };
}

/** A rival's fighting numbers at a given progress: the Martial Stage's and every other page's. */
export function rivalStatsAt(progress: number, rival: RivalDef, trained = true): DuelStats {
  // A genius fights above the realm they stand at (data/cast.ts).
  const base = statsAtProgress(progress + geniusEdge(rival.id), rival.talent, rival.element, PATHS[rival.path].damageType, rival.root);
  // And a rival is equipped and trained as one, which the plain stat line is not (data/rivals.ts).
  // `trained` false is a stranger measured by a rival's numbers (a curse's caster, a garrison): their
  // gear, without a rival's years of training (RIVAL_TRAINING), as those fights were tuned.
  const k = trained ? npcEdge(base.realm) : (RIVAL_EDGE[base.realm] ?? 1);
  return { ...base, maxHp: base.maxHp * k, attack: base.attack * k, defense: { physical: base.defense.physical * k, qi: base.defense.qi * k, soul: base.defense.soul * k } };
}

/**
 * Combat stats of an NPC cultivator at a given progress (in realms), talent and root. A root of many
 * elements is deeper, as yours is: more vitality and attack for the same stage (data/roots.ts).
 */
export function statsAtProgress(progress: number, talent: number, element: BaseElement | null, damageType: DamageType, root: RootGrade): DuelStats {
  const clamped = Math.max(0, Math.min(MAX_RIVAL_REALM + 0.999, progress));
  const realm = Math.floor(clamped);
  const stage = Math.min(REALMS[realm].stageNames.length - 1, Math.floor((clamped - realm) * REALMS[realm].stageNames.length));
  const base = REALMS[realm].stats;
  const trained = stageMult(stage) * (0.85 + 0.15 * talent);
  // Gear raises vitality, attack and defense, not accuracy or evasion.
  const m = trained * RIVAL_GEAR_MULT;
  const roots = ROOT_COUNT[root];
  const depth = 1 + (DEPTH_PER_ROOT_PCT * (roots - 1)) / 100;
  return {
    realm,
    maxHp: base.hp * m * depth,
    attack: base.attack * m * depth,
    accuracy: base.accuracy * trained,
    evasion: base.evasion * trained,
    defense: { physical: base.defense * m, qi: base.defense * 0.6 * m, soul: base.defense * 0.3 * m },
    attackIntervalSec: 2.3,
    critChance: 5 * talent,
    element,
    damageType,
    mastered: element ? [element] : [],
    mastery: giftShare(roots),
  };
}

/**
 * What each art in your loadout adds to your blows on a secret realm's floor. An instant fight counts
 * plain blows only, and the same cultivator who won on the hunting ground, dealing two to
 * three times as much with four arts, was shown 0% on a secret realm's floor (Inirlan, Laughterer).
 */
export const ARTS_FORM_PER_SLOT = 0.4;

/**
 * What an ordinary damaging art adds in a second, as a share of a plain blow: damage × hits ÷ cooldown,
 * the middle of every art in the game. An art that strikes this hard is worth ARTS_FORM_PER_SLOT; a
 * stronger or weaker one more or less, within ART_WORTH_RANGE (roadmap stage 47, Fairer balance: a
 * technique build should pay off in every fight, and a better art more than a worse one).
 */
export const ART_MEDIAN_PER_SEC = 0.35;
export const ART_WORTH_RANGE: [number, number] = [0.5, 2];

/** What one slotted art adds to your blows in a quick fight. Arts that guard, heal or stun count as ordinary. */
export function artWorth(id: string): number {
  const t = TECHNIQUES[id];
  if (!t?.damageMult) return ARTS_FORM_PER_SLOT;
  const raw = (t.damageMult * (t.hits ?? 1)) / Math.max(1, t.cooldownSec) / ART_MEDIAN_PER_SEC;
  return ARTS_FORM_PER_SLOT * Math.min(ART_WORTH_RANGE[1], Math.max(ART_WORTH_RANGE[0], raw));
}

/** Your arts as a multiplier on your blows, whole: 1 with none slotted, 2.6 with four ordinary ones. */
export function artsForm(state: GameState): number {
  return 1 + state.player.loadout.reduce((sum, id) => sum + (id ? artWorth(id) : 0), 0);
}

/**
 * How much of your arts every other quick fight counts (world bosses, rivals, tournaments, sect wars
 * and the rest). Their foes were set against a cultivator's plain blows, so the count is measured from
 * a full loadout of the arts a path teaches itself (TYPICAL_ARTS, a form of about 2.2 at every realm):
 * that fighter stands where it always stood, one with no arts slotted fights at about four fifths, and
 * one with the strongest arts at about a third more.
 */
export const DUEL_ARTS_SHARE = 0.2;
export const TYPICAL_ARTS = 1.2;

export function duelArts(form: number): number {
  return (1 + DUEL_ARTS_SHARE * (form - 1)) / (1 + DUEL_ARTS_SHARE * TYPICAL_ARTS);
}

/** You as you fight on a secret realm's floor: your arts counted in full. */
export function floorFighter(g: GameContext): DuelStats {
  return { ...playerDuelStats(g), arts: artsForm(g.state) };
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
    critMult: st.critMult,
    element: MANUALS[s.player.manual]?.element ?? null,
    damageType: PATHS[s.player.activePath].damageType,
    presses: daoPress(s),
    // Your armour counts in an instant fight as it does in a hunt (strike). It turned three quarters
    // of every blow from Void Refinement whatever you wore, in every duel, secret realm and assault.
    ward: true,
    mastered: masteredElements(s.player.root),
    mastery: giftShare(rootCount(s.player.root)),
    // Your slotted arts, in the share a quick fight counts (DUEL_ARTS_SHARE).
    arts: duelArts(artsForm(s)),
  };
}

export interface DuelResult {
  won: boolean;
  playerHpPct: number;
  rivalHpPct: number;
  seconds: number;
  /** Every blow of the bout in order, when the duel was asked to keep them (a duel you can watch). */
  blows?: DuelBlow[];
}

/** One blow of a recorded duel: who struck, when, how hard, and where both stood after it. */
export interface DuelBlow {
  /** Seconds into the bout. */
  t: number;
  by: 'you' | 'them';
  /** 0 is a miss. */
  dmg: number;
  crit: boolean;
  /** Vitality left after the blow, 0 to 1. */
  youPct: number;
  themPct: number;
}

/**
 * One blow of an instant fight. `out.crit` says whether the blow was a critical one, for a duel that
 * is being recorded. A cultivator's own armour (`ward`) is weighed as a hunt weighs it, then set so
 * that the realm's usual armour takes what it always took here (instantThrough): the fight is the
 * same for a cultivator in usual armour, and better or worse armour now changes it.
 */
export function strike(rng: RngState, a: DuelStats, d: DuelStats, form: number, out?: { crit: boolean }): number {
  if (out) out.crit = false;
  if (!chance(rng, hitChance(a.accuracy, d.evasion))) return 0;
  const crit = chance(rng, a.critChance / 100);
  if (out) out.crit = crit;
  return (
    randRange(rng, 0.7, 1) *
    a.attack *
    form *
    (crit ? critMultOf(a) : 1) *
    elementMultiplier(a.element, d.element) *
    masteryMultiplier(a, d, a.element) *
    realmSuppression(a.realm, d.realm) *
    instantThrough(d.defense[a.damageType], d.realm, d.ward, a.damageType)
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
export function simulateDuel(rng: RngState, player: DuelStats, rival: DuelStats, playerLuck = 50, record = false): DuelResult {
  const playerForm = 1 - DUEL_FORM_SWING + 2 * DUEL_FORM_SWING * luckyRoll(rng, playerLuck);
  const rivalForm = 1 - DUEL_FORM_SWING + 2 * DUEL_FORM_SWING * nextFloat(rng);
  const pFloor = player.maxHp * DUEL_CONCEDE_AT;
  const rFloor = rival.maxHp * DUEL_CONCEDE_AT;
  let php = player.maxHp;
  let rhp = rival.maxHp;
  let pt = player.attackIntervalSec * nextFloat(rng);
  let rt = rival.attackIntervalSec * nextFloat(rng);
  let t = 0;
  // Recording reads nothing extra from the dice: the same bout watched or not ends the same way.
  const blows: DuelBlow[] | undefined = record ? [] : undefined;
  const out = record ? { crit: false } : undefined;
  const note = (by: DuelBlow['by'], dmg: number) =>
    blows?.push({ t, by, dmg, crit: out!.crit, youPct: Math.max(0, php / player.maxHp), themPct: Math.max(0, rhp / rival.maxHp) });
  while (t < DUEL_MAX_SEC && php > pFloor && rhp > rFloor) {
    t += DUEL_STEP;
    pt -= DUEL_STEP;
    rt -= DUEL_STEP;
    if (pt <= 0) {
      pt += player.attackIntervalSec;
      // Each side's suppression softens the other's blows (systems/beyond.ts): it was the player's alone.
      const dmg = strike(rng, player, rival, playerForm * (player.arts ?? 1) * (1 - (rival.presses ?? 0)), out);
      rhp -= dmg;
      note('you', dmg);
    }
    if (rt <= 0 && rhp > rFloor) {
      rt += rival.attackIntervalSec;
      const dmg = strike(rng, rival, player, rivalForm * (rival.arts ?? 1) * (1 - (player.presses ?? 0)), out);
      php -= dmg;
      note('them', dmg);
    }
  }
  const playerHpPct = Math.max(0, php / player.maxHp);
  const rivalHpPct = Math.max(0, rhp / rival.maxHp);
  const won = rhp <= rFloor || (php > pFloor && playerHpPct >= rivalHpPct);
  return { won, playerHpPct, rivalHpPct, seconds: t, ...(blows && { blows }) };
}

const oddsCache = new Map<string, number>();

/** Every number and choice of a fighter that a duel reads, for the odds cache. Three significant figures. */
function fighterKey(d: DuelStats): string {
  const n = (v: number | undefined) => (v === undefined ? '-' : Number(v.toPrecision(3)));
  return [
    d.realm, n(d.maxHp), n(d.attack), n(d.accuracy), n(d.evasion), n(d.defense.physical), n(d.defense.qi), n(d.defense.soul),
    n(d.attackIntervalSec), n(d.critChance), n(critMultOf(d)), d.element ?? '-', d.damageType, (d.mastered ?? []).join(','), n(d.mastery),
    n(d.presses), d.ward ? 1 : 0, n(d.arts),
  ].join(':');
}

/** Estimated win chance. Cached by both fighters' stats, since the UI asks every frame. */
export function duelOdds(g: GameContext, rivalId: string, runs = 150): number {
  const rival = RIVAL_BY_ID[rivalId];
  if (!rival) return 0;
  return duelOddsAgainst(g, rivalId, rivalStats(g.state, rival), runs);
}

/** Estimated win chance against any fighter, named by `key` for the cache (the Upper Slab's names too). */
export function duelOddsAgainst(g: GameContext, rivalId: string, them: DuelStats, runs = 150): number {
  const me = playerDuelStats(g);
  const luck = effectiveLuck(g.state, g.mods());
  // Everything a duel reads, on both sides: a key with only the opponent's realm and vitality kept
  // showing 100% after their attack had changed enough to make it 0% (a review, 2026-11-10).
  const key = [rivalId, runs, Math.round(luck), fighterKey(me), fighterKey(them)].join('|');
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
  const result = simulateDuel(s.rng, playerDuelStats(g), rivalStats(s, rival), effectiveLuck(s, g.mods()), true);
  const rec = s.rivals[rivalId];
  if (rec) {
    if (result.won) {
      rec.wins++;
      // Beaten, they go back to train for the rematch; a breakthrough past you is answered.
      rec.grudge = Math.min(GRUDGE_MAX, (rec.grudge ?? 0) + 1);
      rec.surgeUntilDay = -1;
    } else {
      rec.losses++;
      rec.grudge = 0;
    }
  }
  addStat(s, result.won ? 'duelsWon' : 'duelsLost');
  return result;
}

export function changeRelation(g: GameContext, rivalId: string, delta: number): void {
  const rec = g.state.rivals[rivalId];
  if (!rec || !delta) return;
  rec.relation = Math.max(-100, Math.min(100, rec.relation + delta));
}

/**
 * Rivals the story ends (data/story.ts): a choice that kills one. Killing Xue Wuhen in the orchard
 * changed the story's later roads, and he went on standing on the Martial Stage, challenging you and
 * courting like anyone else (a review, 2026-11-10). Only a choice the player made counts, not a default.
 */
const STORY_DEATHS: { rival: string; beat: string; choice: string }[] = [{ rival: 'xueWuhen', beat: 'a2_wuhen_fate', choice: 'strike' }];

/** Whether the story has ended this rival, this life. */
export function rivalGone(state: GameState, id: string): boolean {
  const st = state.story;
  return STORY_DEATHS.some((d) => d.rival === id && !!st?.seen?.includes(d.beat) && st.choices?.[d.beat] === d.choice);
}

/** The rivals still walking the road, this life. */
export function livingRivals(state: GameState): RivalDef[] {
  return RIVALS.filter((r) => !rivalGone(state, r.id));
}

export function eligibleRivals(state: GameState, cond: { minRelation?: number; maxRelation?: number }): RivalDef[] {
  return livingRivals(state).filter((r) => {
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
  return livingRivals(state).sort((a, b) => score(a) - score(b));
}

/** What the game remembers about you and this rival, as their lines read it. */
export function rivalCtx(state: GameState, rival: RivalDef): RivalCtx {
  const rec = state.rivals[rival.id];
  const day = Math.floor(state.time.worldSec / DAY_REAL_SEC);
  const c = rivalCultivation(state, rival);
  return {
    wins: rec?.wins ?? 0,
    losses: rec?.losses ?? 0,
    beaten: rec?.grudge ?? 0,
    relation: rec?.relation ?? 0,
    daysSince: rec && rec.lastDuelDay >= 0 ? Math.max(0, day - rec.lastDuelDay) : null,
    ahead: c.realm * 10 + c.stage > state.player.realm * 10 + state.player.stage,
  };
}

/**
 * Something this rival says about the two of you today: a line that fits your duels and how you stand
 * with them if there is one, else a plain one. It turns over each in-game day and never repeats the
 * day before while two or more lines fit. Reads memory only; nothing is saved.
 */
export function rivalLine(state: GameState, rival: RivalDef): string {
  const voice = RIVAL_VOICE[rival.id] ?? 'plain';
  const day = Math.floor(state.time.worldSec / DAY_REAL_SEC);
  const lines: Line<RivalCtx>[] = RIVAL_LINES[voice];
  const text = pickLine(lines, rivalCtx(state, rival), day, saltOf(rival.id)) ?? '';
  return fillPronouns(text.replaceAll('{name}', rival.name), 'c', rival.gender);
}
