import { METHOD_RANKS_PER_REALM } from '../../data/bodyRoad';
import { heldText, roadHeld } from './routes';
import { PHYSIQUES, TYRANTS_FRAME_ID } from '../../data/roots';
import { HEAVEN_RANK, rankDef } from '../../data/physiqueRanks';
import { abilityValue } from './daoAbilities';
import { BODY_METHOD_BY, PATH_METHOD_OFF_PATH } from '../../data/bodyMethods';
import { TECHNIQUES } from '../../data/combat';
import { oldGradeStep } from '../../data/grades';
import { realmStageName, realmTitle } from '../../data/realms';
import {
  AWAKENED_RANK,
  CLARITY_FOR_TRIAL,
  CLARITY_MAX,
  DEEP_CLARITY_PER_SEC,
  essencePerStage,
  ETERNAL_RANK,
  GATHERING_ESSENCE,
  GATHERING_MANUAL,
  PILL_CLARITY,
  SOUL_ANCHORS,
  SOUL_FOCUS,
  SOUL_GUARD_RANK,
  SOUL_MENDING,
  SOUL_METHOD_BY,
  type SoulMethodTrigger,
  CLEAR_BELL_INSIGHT,
  SOUL_PILL,
  SOUL_RANK_BONUS,
  SOUL_RANK_BY,
  SOUL_RANKS,
  SOUL_REALM,
  SOUL_STAGES,
  SOUL_TALENT,
  SOUL_TRIAL_TO,
  soulDepth,
  stageForce,
  STILL_CLARITY_PER_SEC,
  STILL_PACE,
  type SoulTrialChoice,
} from '../../data/soul';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState, ModifierTotals } from '../state';
import { computeTotals } from '../modifiers';
import type { ModifierSource } from '../modifiers';
import { currentBody } from './ascent';
import { feedDaos } from './dao';
import { addItem, haveForCost, payCost } from './inventory';
import { effectiveLuck, luckDraws } from './luck';
import { nextFloat, randInt } from '../rng';
import { ITEMS } from '../../data/items';
import { MONSTERS, REGIONS } from '../../data/combat';
import { an, theName } from '../numText';
import { localDateKey } from './time';
import { ALL_DAO_ORDER, type DaoId } from '../../data/daos';
import {
  ANCHOR_HOLDS_RANK,
  AVATAR_FOCUS_MULT,
  AVATAR_RANK,
  essenceGrade,
  IMPRINT_RANK,
  INCENSE_ID,
  INCENSE_PACE,
  KEEP_ART_RANK,
  PERSONAL_ANSWERS,
  PERSONAL_CLARITY,
  REMNANT_FROM,
  remnantId,
  SCOUT_RANK,
  PALACE_RANK,
  WORLD_SOUL_RANK,
  type SoulFocus,
} from '../../data/soul';
import { discoverOpportunity } from './opportunities';
import { wallClock } from '../clock';
import { treeEssenceMult } from './garden';

// Soul cultivation, the Soul Road (data/soul.ts, docs/SOUL-ROAD-PLAN.md), and the body method
// (data/bodyMethods.ts).

export function soulOpen(state: GameState): boolean {
  return state.player.realm >= SOUL_REALM && !soulSealedByBody(state);
}

/** Tyrant's Frame (data/roots.ts, stage 54): the Soul Road stays closed while the body is yours. */
export function soulSealedByBody(state: GameState): boolean {
  return state.player.physique === TYRANTS_FRAME_ID;
}

/**
 * The exact block when the body seals the Soul Road, and what lifts it (the Foundations audit, 8 Dec
 * 2026): the body by name, and the rank trial past Heaven that trades it for another, with its realm.
 */
export function soulSealDetail(state: GameState): { body: string; lift: string } | null {
  if (!soulSealedByBody(state)) return null;
  const body = PHYSIQUES.find((p) => p.id === TYRANTS_FRAME_ID)?.name ?? 'Tyrant’s Frame';
  const next = rankDef(HEAVEN_RANK + 1);
  const ready = state.player.realm >= next.realmReq;
  return {
    body,
    lift: `Climb the body to the ${next.name} rank on the Body page: choose ${an(next.name)} physique, temper it and pass its trial${ready ? ', open to you now' : `, open from ${realmTitle(next.realmReq)}`}. The new body leaves the ${body} and its seal behind.`,
  };
}

/** Why the soul is closed to you, in a sentence. */
export function soulClosedReason(state: GameState): string {
  const seal = soulSealDetail(state);
  return seal
    ? `Your ${seal.body}, a Heaven-rank body, keeps the Soul Road shut. ${seal.lift}`
    : `The soul is not yours to sit with until ${realmTitle(SOUL_REALM)}.`;
}

/** The soul's pace and how high it can climb, from the Nascent Soul's strength. */
export function soulTalent(state: GameState): { pace: number; ceiling: number; strength: string } {
  const strength = state.player.soulStrength ?? 'stable';
  return { ...(SOUL_TALENT[strength] ?? SOUL_TALENT.stable), strength };
}

export function soulRankName(rank: number): string {
  return rank > 0 ? (SOUL_RANK_BY[rank]?.name ?? '') : 'Not yet sensed';
}

export function soulStageName(state: GameState): string {
  const s = state.soul;
  return s.rank > 0 ? `${soulRankName(s.rank)}, ${SOUL_STAGES[s.stage]} Stage` : soulRankName(0);
}

/** The full pace of Deep Contemplation, a second: strength, manual and the Astral Dao. */
export function soulRate(state: GameState, mods?: ModifierTotals): number {
  const method = state.soul.method ? SOUL_METHOD_BY[state.soul.method] : null;
  // Soul cultivation speed (players, 2026-11-21): a pill for a session, an array for a specialist, a
  // glyph and forged gear (systems/gearForge.ts). Read from the same totals every number on the page uses.
  const pace = 1 + Math.max(-90, (mods ?? computeTotals(state)).soulPacePct) / 100;
  return soulTalent(state).pace * (method?.pace ?? 1) * (1 + abilityValue(state, 'astral') / 100) * (state.soul.incense ? INCENSE_PACE : 1) * pace;
}

/** The grade of Soul Essence a Deep sitting spends at this realm (refined from the Divine Soul, dew from the Immortal Soul). */
export function soulFuel(state: GameState): string {
  return essenceGrade(Math.max(1, state.soul.rank)).id;
}

// ── Sitting: Still and Deep Contemplation ───────────────────────────

/** Soul Essence a sitting may spend: what you hold above your reserve. */
export function spendableEssence(state: GameState): number {
  return Math.max(0, haveForCost(state, soulFuel(state)) - state.soul.reserve);
}

/** Whether a sitting now is Deep (chosen, and Essence above the reserve to pay for it). */
export function sittingDeep(state: GameState): boolean {
  return state.soul.deep && state.soul.rank > 0 && spendableEssence(state) >= 1;
}

/** Soul force a second, as you sit now. */
export function sittingRate(state: GameState): number {
  return soulRate(state) * (sittingDeep(state) ? 1 : STILL_PACE);
}

/** Essence a unit of soul force costs at a rank, in Deep Contemplation. */
function essencePerForce(rank: number): number {
  return essencePerStage(rank) / stageForce(rank);
}

/** Hours of Deep Contemplation your Essence above the reserve pays for. */
export function deepHoursFunded(state: GameState): number {
  const rank = Math.max(1, state.soul.rank);
  const perSec = soulRate(state) * essencePerForce(rank) * treeEssenceMult(state);
  return perSec > 0 ? (spendableEssence(state) - state.soul.owed) / perSec / 3600 : 0;
}

/**
 * Still against Deep for the stage under way, side by side (the Foundations audit, 8 Dec 2026): how
 * long each takes, the Essence Deep would burn, and how long what you hold above the reserve keeps
 * Deep going. Null before the soul is sensed or at a stage's peak.
 */
export function sittingCompare(state: GameState): { stillSec: number; deepSec: number; deepEssence: number; fundedSec: number } | null {
  const rank = Math.max(1, state.soul.rank);
  const left = Math.max(0, stageForce(rank) - state.soul.force);
  const rate = soulRate(state);
  if (state.soul.rank < 1 || left <= 0 || rate <= 0) return null;
  return {
    stillSec: left / rate / STILL_PACE,
    deepSec: left / rate,
    deepEssence: Math.ceil(left * essencePerForce(rank) * treeEssenceMult(state)),
    fundedSec: Math.max(0, deepHoursFunded(state) * 3600),
  };
}

/**
 * Soul force from `seconds` of sitting, by hand, behind a sealed door or by the Astral Dao. Deep
 * spends Essence, a whole one at a time, and never below the reserve; without it the sitting is Still.
 */
export function sitForce(g: GameContext, seconds: number): number {
  const s = g.state;
  const soul = s.soul;
  // At the peak of its rank the soul can take no more: no Essence is spent on it.
  if (atPeak(s)) return 0;
  const mods = g.mods();
  if (!sittingDeep(s)) return soulRate(s, mods) * STILL_PACE * seconds;
  const rank = Math.max(1, soul.rank);
  // As far as the Essence above the reserve goes; the rest of the time is Still.
  // The Worldroot's soul training (systems/garden.ts): a quarter less Essence, here and in deepHoursFunded alike.
  const perSec = soulRate(s, mods) * essencePerForce(rank) * treeEssenceMult(s);
  const deepSec = Math.min(seconds, perSec > 0 ? Math.max(0, spendableEssence(s) - soul.owed) / perSec : seconds);
  soul.owed += perSec * deepSec;
  const pay = Math.min(Math.floor(soul.owed), spendableEssence(s));
  if (pay > 0) {
    payCost(s, soulFuel(s), pay);
    soul.owed -= pay;
  }
  return soulRate(s, mods) * (deepSec + (seconds - deepSec) * STILL_PACE);
}

/**
 * Soul force a sitting of this many seconds would bring, nothing spent: Deep as far as your Essence
 * above the reserve pays, Still after. The seclusion page promised the Deep pace for the whole term,
 * so a player without Essence to spare got under half what it said (Inirlan, 2026-11-22).
 */
export function forecastForce(state: GameState, seconds: number): number {
  const rate = soulRate(state);
  // The same test the sitting itself makes (sittingDeep), so the forecast and the pay agree.
  if (!sittingDeep(state)) return rate * STILL_PACE * seconds;
  const deepSec = Math.min(seconds, Math.max(0, deepHoursFunded(state)) * 3600);
  return rate * (deepSec + (seconds - deepSec) * STILL_PACE);
}

// ── Where the road goes next ────────────────────────────────────────

/** Whether the soul is full at the peak of its rank. */
export function atPeak(state: GameState): boolean {
  const s = state.soul;
  return s.rank > 0 && s.stage === SOUL_STAGES.length - 1 && s.force >= stageForce(s.rank);
}

/** The qi realm and stage a rank asks for, in words. */
export function rankNeeds(rank: number): string {
  const def = SOUL_RANK_BY[rank];
  if (!def) return '';
  return def.stageReq !== undefined ? realmStageName(def.realmReq, def.stageReq) : realmTitle(def.realmReq);
}

function meetsRank(state: GameState, rank: number): boolean {
  const def = SOUL_RANK_BY[rank];
  if (!def) return false;
  const p = state.player;
  return p.realm > def.realmReq || (p.realm === def.realmReq && p.stage >= (def.stageReq ?? 0));
}

/** Why the front realms (no trial of their own) cannot go on to the next now, or null. */
export function frontBlocker(state: GameState): string | null {
  const s = state.soul;
  if (s.rank >= AWAKENED_RANK || !atPeak(state)) return null;
  if (s.rank === 3 && !s.anchor) return 'Place a memory in the Sea of Consciousness first.';
  if (!meetsRank(state, s.rank + 1)) return `${soulRankName(s.rank + 1)} asks for ${rankNeeds(s.rank + 1)}.`;
  return null;
}

/** A front realm's peak goes on by itself once the qi realm allows (Awakened Soul forms at the Nascent Soul). */
export function advanceFront(g: GameContext): void {
  const s = g.state.soul;
  while (s.rank > 0 && s.rank < AWAKENED_RANK && atPeak(g.state) && !frontBlocker(g.state)) reachRank(g, s.rank + 1);
}

/** A rank reached, by trial or by the front's own way: what it gives comes with it. */
function reachRank(g: GameContext, rank: number): void {
  const st = g.state;
  const s = st.soul;
  s.rank = rank;
  s.stage = 0;
  s.force = 0;
  s.incense = false;
  s.remnant = false;
  const def = SOUL_RANK_BY[rank];
  g.log(`👁️ Your soul becomes ${def.name}. ${def.gives ?? ''}`.trim(), 'realm');
  if (rank === 2) {
    if (!st.player.learnedTechniques.includes(GATHERING_MANUAL)) st.player.learnedTechniques = [...st.player.learnedTechniques, GATHERING_MANUAL];
    s.method ??= GATHERING_MANUAL;
    addItem(st, 'soul_essence', GATHERING_ESSENCE);
    g.log(`🕯️ ${GATHERING_ESSENCE} Soul Essence comes with it: enough for a first Deep Contemplation, at the full pace (the Soul page, "Sit Deep with it").`, 'info');
  }
  g.invalidate();
}

/** Why Soul Nurturing cannot go on now, or null. */
export function nurtureBlocker(state: GameState): string | null {
  if (!soulOpen(state)) return soulClosedReason(state);
  const s = state.soul;
  if (!atPeak(state)) return null;
  // Full at the peak, a clouded Sea can always be cleared by sitting Still, whatever else holds the
  // soul there: trials, routes and lamps ask for Clarity (Inirlan, 2026-11-25; the last rank too).
  if (s.clarity < CLARITY_MAX) return null;
  if (s.rank >= SOUL_RANKS.length) return `${SOUL_RANKS[SOUL_RANKS.length - 1].name} is complete. There is nothing further to nurture.`;
  return frontBlocker(state) ?? (s.rank < AWAKENED_RANK ? null : 'Your soul is full at the peak of its rank. Its trial waits.');
}

/** Nurture the soul for a while: Still or Deep, soul force gathers, the stages fill and Clarity moves. */
export function tickSoul(g: GameContext, dt: number): void {
  const st = g.state;
  const s = st.soul;
  advanceFront(g);
  if (nurtureBlocker(st)) {
    st.action = { type: 'meditate' };
    return;
  }
  if (s.rank === 0) {
    reachRank(g, 1);
    g.log('👁️ Under your pulse, a second one, faint. You can sit with it now.', 'info');
  }
  // Deep clouds the Sea, unless incense burns; Still clears it.
  // At the peak, force cannot grow, so nothing is spent on Deep: it is always a Still sitting.
  const full = atPeak(st);
  const deep = !full && sittingDeep(st);
  const change = deep ? (s.incense ? 0 : DEEP_CLARITY_PER_SEC) : STILL_CLARITY_PER_SEC;
  s.clarity = Math.max(0, Math.min(CLARITY_MAX, s.clarity + change * dt));
  // The Sea is clouded through: Deep gives way to Still by itself, so Clarity can climb back.
  if (s.deep && s.clarity <= 0 && !s.incense) {
    s.deep = false;
    g.log('👁️ Your Clarity is gone. You sit Still instead of Deep until the Sea clears.', 'info');
    g.invalidate();
  }
  if (!full) addSoulForce(g, sitForce(g, dt));
  advanceFront(g);
}

/** Soul force gained, by sitting or behind a sealed door; a stage fills and the next begins. */
export function addSoulForce(g: GameContext, amount: number): void {
  const st = g.state;
  const s = st.soul;
  if (s.rank === 0 || amount <= 0) return;
  const wasFull = atPeak(st);
  s.force += amount;
  while (s.stage < SOUL_STAGES.length - 1 && s.force >= stageForce(s.rank)) {
    s.force -= stageForce(s.rank);
    s.stage++;
    s.incense = false;
    // Each stage gives the Soul Dao what buying Sense with stones once did.
    feedDaos(g, ['soul'], 40 * (1 + st.player.realm));
    g.log(`👁️ Your soul reaches the ${SOUL_STAGES[s.stage]} Stage of ${soulRankName(s.rank)}. Your sense reaches further.`, 'success');
    g.invalidate();
  }
  if (s.stage === SOUL_STAGES.length - 1) s.force = Math.min(s.force, stageForce(s.rank));
  if (!wasFull && atPeak(st)) {
    feedDaos(g, ['soul'], 40 * (1 + st.player.realm));
    if (s.rank === ETERNAL_RANK) earnEternalMemory(g);
  }
}

// ── The anchor memory, and Eternal Memory ───────────────────────────

/** A soul past Sea Opening that has not placed its memory yet (a save from before the Soul Road too). */
export function needsAnchor(state: GameState): boolean {
  return state.soul.rank >= 3 && !state.soul.anchor;
}

export function chooseAnchor(g: GameContext, id: string): boolean {
  const anchor = SOUL_ANCHORS.find((a) => a.id === id);
  if (!needsAnchor(g.state) || !anchor) return false;
  g.state.soul.anchor = id;
  g.log(`👁️ You place a memory in the Sea of Consciousness: ${anchor.name.toLowerCase()}. The water holds it.`, 'realm');
  advanceFront(g);
  g.invalidate();
  return true;
}

function earnEternalMemory(g: GameContext): void {
  const lg = g.state.legacy;
  if (lg.soulMemory?.earned) return;
  lg.soulMemory = { earned: true, toRank: null, choice: null };
  g.log('👁️ The Eternal Soul is whole. Eternal Memory: one answer you gave in a trial can be carried into every life after.', 'realm');
  g.invalidate();
}

/** Choose the trial answer Eternal Memory carries. */
export function chooseMemory(g: GameContext, toRank: number, choice: number): boolean {
  const m = g.state.legacy.soulMemory;
  if (!m?.earned || !SOUL_TRIAL_TO[toRank]?.choices[choice]) return false;
  m.toRank = toRank;
  m.choice = choice;
  g.invalidate();
  return true;
}

function remembered(state: GameState, toRank: number, choice: number): boolean {
  const m = state.legacy.soulMemory;
  return !!m?.earned && m.toRank === toRank && m.choice === choice;
}

// ── The trial ───────────────────────────────────────────────────────

/** A trial's answers: its own three, and a fourth from the memory placed at Sea Opening. */
export function trialChoices(state: GameState, toRank: number): SoulTrialChoice[] {
  const trial = SOUL_TRIAL_TO[toRank];
  if (!trial) return [];
  const personal = state.soul.anchor ? PERSONAL_ANSWERS[toRank]?.[state.soul.anchor] : null;
  if (!personal) return trial.choices;
  return [...trial.choices, { label: personal.label, check: { kind: 'clarity', min: PERSONAL_CLARITY }, pass: personal.pass, fail: 'The memory slips through the clouded water.' }];
}

/** Why the next rank's trial cannot be taken now, or null. */
export function soulTrialBlocker(state: GameState): string | null {
  const s = state.soul;
  if (s.rank === 0) return 'Your soul has not yet been sensed.';
  const next = SOUL_RANK_BY[s.rank + 1];
  if (!next) return 'Your soul stands at the highest rank there is.';
  if (s.rank < AWAKENED_RANK) return 'The first realms have no trial: they go on by themselves.';
  if (!atPeak(state)) return `Nurture it to the peak of ${soulRankName(s.rank)} first.`;
  // A route under way on the Soul road holds its next trial (roadmap stage 64, systems/routes.ts).
  const route = roadHeld(state, 'soul');
  if (route) return `${heldText(route)}.`;
  if (state.player.realm < next.realmReq) return `${next.name} asks for ${realmTitle(next.realmReq)}.`;
  const talent = soulTalent(state);
  if (next.rank > talent.ceiling) return `A ${talent.strength} soul goes no higher than ${soulRankName(talent.ceiling)}. Mend it first.`;
  if (s.clarity < CLARITY_FOR_TRIAL) return `Steady the soul first: Clarity ${Math.floor(s.clarity)} of ${CLARITY_FOR_TRIAL}.`;
  if (next.rank >= REMNANT_FROM && !s.remnant && haveForCost(state, remnantId(next.rank)) < 1) {
    const holderId = remnantHolder(next.rank) ?? '';
    const holder = MONSTERS[holderId];
    // Players read the answers' "met" and took the greyed buttons for a bug: say where the king is (2026-12-03).
    const region = REGIONS.find((r) => r.monsters.includes(holderId));
    const where = region ? ` Hunt it in ${region.name}.` : '';
    return `Needs the ${ITEMS[remnantId(next.rank)]?.name ?? 'remnant'} before any answer can be given: ${holder ? theName(holder.name) : 'a king'} leaves it, once a life.${where}`;
  }
  return null;
}

// ── Remnants: once a realm, won from a king ─────────────────────────

const holders = new Map<number, string | null>();
/**
 * The king that leaves a realm's remnant: a boss that hunts the soul if one can be found, of the two
 * qi realms below the one the soul realm asks, so it can be beaten by then (the Body Road report found
 * kings fall a realm after their own).
 */
export function remnantHolder(rank: number): string | null {
  if (holders.has(rank)) return holders.get(rank)!;
  const need = SOUL_RANK_BY[rank]?.realmReq ?? 0;
  const huntable = new Set(REGIONS.flatMap((r) => r.monsters));
  const kings = Object.values(MONSTERS)
    .filter((m) => m.boss && huntable.has(m.id) && m.realm < need && m.realm >= need - 2)
    .sort((a, b) => Number(b.damageType === 'soul') - Number(a.damageType === 'soul') || b.realm - a.realm || a.id.localeCompare(b.id));
  const id = kings[0]?.id ?? null;
  holders.set(rank, id);
  return id;
}

/** A king slain: if it holds the next realm's remnant and you have not won it yet, it leaves it (systems/combat.ts). */
export function soulSpoils(g: GameContext, monsterId: string): void {
  const s = g.state;
  const next = s.soul.rank + 1;
  if (s.soul.rank < AWAKENED_RANK || next < REMNANT_FROM || !SOUL_RANK_BY[next] || s.soul.remnant) return;
  if (remnantHolder(next) !== monsterId || haveForCost(s, remnantId(next)) > 0) return;
  addItem(s, remnantId(next), 1);
  g.log(`🕯️ Where ${theName(MONSTERS[monsterId]?.name ?? 'the king')} fell, something of a soul remains: the ${ITEMS[remnantId(next)].name}.`, 'loot');
}

/** Light soul-calming incense for the stage under way. */
export function lightIncense(g: GameContext): boolean {
  const s = g.state;
  if (s.soul.rank === 0 || s.soul.incense || !payCost(s, INCENSE_ID, 1)) return false;
  s.soul.incense = true;
  g.log('🪔 The incense is lit. It will burn through the stage.', 'info');
  g.invalidate();
  return true;
}

/** The share of rolls at this Luck that reach `difficulty` (luck.ts, luckyRoll: the best or worst of several draws). */
export function luckChance(luck: number, difficulty: number): number {
  // As many draws as luckyRoll takes, between the steps too (the progression rework).
  const draws = luckDraws(luck);
  return luck >= 50 ? 1 - Math.pow(difficulty, draws) : Math.pow(1 - difficulty, draws);
}

/** The chance an answer passes now: 1 or 0 for the Dao Heart and karma, the real chance for Luck. */
export function trialChance(g: GameContext, toRank: number, choice: number): number {
  const s = g.state;
  const c = trialChoices(s, toRank)[choice];
  if (!c) return 0;
  if (remembered(s, toRank, choice)) return 1;
  switch (c.check.kind) {
    case 'heart':
      return s.player.daoHeart >= c.check.min ? 1 : 0;
    case 'karma':
      return (c.check.min === undefined || s.player.karma >= c.check.min) && (c.check.max === undefined || s.player.karma <= c.check.max) ? 1 : 0;
    case 'luck':
      return luckChance(effectiveLuck(s, g.mods()), c.check.difficulty);
    case 'clarity':
      return s.soul.clarity >= c.check.min ? 1 : 0;
  }
}

/** What a choice asks, said plainly, and whether you meet it (null for luck). */
export function trialCheckLine(g: GameContext, c: SoulTrialChoice): { text: string; met: boolean | null } {
  const s = g.state;
  switch (c.check.kind) {
    case 'heart':
      return { text: `Dao Heart ${c.check.min} (yours ${Math.floor(s.player.daoHeart)})`, met: s.player.daoHeart >= c.check.min };
    case 'karma': {
      const { min, max } = c.check;
      const text = min !== undefined && max !== undefined ? `Karma between ${min} and ${max}` : min !== undefined ? `Karma ${min} or more` : `Karma ${max} or less`;
      return { text: `${text} (yours ${Math.round(s.player.karma)})`, met: (min === undefined || s.player.karma >= min) && (max === undefined || s.player.karma <= max) };
    }
    case 'luck':
      return { text: 'Luck', met: null };
    case 'clarity':
      return { text: `Clarity ${c.check.min} (yours ${Math.floor(s.soul.clarity)})`, met: s.soul.clarity >= c.check.min };
  }
}

/**
 * Answer the trial at the peak of your rank. An answer that cannot pass is refused, never a free
 * failure. A failed one keeps every stage, empties Clarity and says what unsettled the soul; it waits
 * until Clarity is back to half (Still Contemplation, or a Soul Nourishing Pill).
 */
export function attemptSoulTrial(g: GameContext, choiceIndex: number): { ok: boolean; text: string } {
  const st = g.state;
  const blocked = soulTrialBlocker(st);
  const toRank = st.soul.rank + 1;
  const trial = SOUL_TRIAL_TO[toRank];
  const choice = trialChoices(st, toRank)[choiceIndex];
  if (blocked || !trial || !choice) return { ok: false, text: blocked ?? 'No such answer.' };
  const chance = trialChance(g, toRank, choiceIndex);
  if (chance <= 0) return { ok: false, text: `${trialCheckLine(g, choice).text}: this answer cannot pass yet.` };
  // The remnant is bound at the first attempt, and stays bound through failures.
  if (toRank >= REMNANT_FROM && !st.soul.remnant) {
    payCost(st, remnantId(toRank), 1);
    st.soul.remnant = true;
  }
  if (chance >= 1 || nextFloat(st.rng) < chance) {
    st.soul.answers = { ...st.soul.answers, [toRank]: choiceIndex };
    st.soul.shaken = null;
    const line = remembered(st, toRank, choiceIndex) ? `You remember this answer from another life. ${choice.pass}` : choice.pass;
    reachRank(g, toRank);
    return { ok: true, text: `${line} Your soul becomes ${soulRankName(toRank)}.` };
  }
  st.soul.clarity = 0;
  st.soul.shaken = `Luck turned away: it was ${an(`${Math.round(chance * 100)}%`)} chance.`;
  g.log(`👁️ ${choice.fail} Your soul is unsettled.`, 'warning');
  return {
    ok: false,
    text: `${choice.fail} ${st.soul.shaken} Every stage is kept. Clarity is spent: sit in Still Contemplation (about 25 minutes) or take a Soul Nourishing Pill to steady the soul.`,
  };
}

/** Steady the soul with a Soul Nourishing Pill: Clarity back faster. */
export function steadySoul(g: GameContext): boolean {
  const s = g.state;
  if (s.soul.clarity >= CLARITY_MAX || !payCost(s, SOUL_PILL, 1)) return false;
  s.soul.clarity = Math.min(CLARITY_MAX, s.soul.clarity + PILL_CLARITY);
  g.log(`👁️ The pill settles the Sea. Clarity ${Math.floor(s.soul.clarity)}.`, 'info');
  g.invalidate();
  return true;
}

/** Why Deep Contemplation cannot be chosen now, or null: it clouds the Sea, so it needs some Clarity left. */
export function deepBlocker(state: GameState): string | null {
  return state.soul.clarity <= 0 ? 'Your Clarity is 0: Deep Contemplation would cloud the Sea further. Sit Still until it clears.' : null;
}

export function setSoulDeep(g: GameContext, deep: boolean): void {
  if (deep && deepBlocker(g.state)) return;
  g.state.soul.deep = deep;
  g.invalidate();
}

export function setSoulReserve(g: GameContext, qty: number): void {
  g.state.soul.reserve = Math.max(0, Math.floor(Number.isFinite(qty) ? qty : 0));
  g.invalidate();
}

// ── Mending ─────────────────────────────────────────────────────────

export function mendingCost(state: GameState): { to: string; realmReq: number; items: { itemId: string; qty: number }[] } | null {
  return SOUL_MENDING[soulTalent(state).strength] ?? null;
}

export function mendBlocker(state: GameState): string | null {
  const m = mendingCost(state);
  if (!m) return 'A Divine Nascent Soul has nothing to mend.';
  if (state.player.realm < m.realmReq) return `Mending it asks for ${realmTitle(m.realmReq)}.`;
  for (const i of m.items) if (haveForCost(state, i.itemId) < i.qty) return 'You lack what it asks for.';
  return null;
}

/** Mend the soul one step stronger: a faster pace, and a higher rank it may reach. */
export function mendSoul(g: GameContext): boolean {
  const s = g.state;
  const m = mendingCost(s);
  if (!m || mendBlocker(s)) return false;
  for (const i of m.items) payCost(s, i.itemId, i.qty);
  s.player.soulStrength = m.to;
  g.log(`👁️ Your Nascent Soul is mended: it is ${m.to} now.`, 'realm');
  g.invalidate();
  return true;
}

/** A Soul Manual of this focus held, from Condensed Soul: each focus brings one ability of its own. */
export function focusHeld(state: GameState, focus: SoulFocus): boolean {
  const method = state.soul.method ? SOUL_METHOD_BY[state.soul.method] : null;
  return method?.focus === focus && state.soul.rank >= SOUL_GUARD_RANK;
}

/** Soul Guard: a War Soul Manual held, from Condensed Soul (systems/combat.ts). */
export function soulGuardHeld(state: GameState): boolean {
  return focusHeld(state, 'war');
}

// ── What the later realms let the soul do ───────────────────────────

/** Why the soul cannot walk out and scout today (Yang Spirit), or null. */
export function scoutBlocker(state: GameState, now = wallClock()): string | null {
  if (state.soul.rank < SCOUT_RANK) return `The soul walks out of the body from ${soulRankName(SCOUT_RANK)}.`;
  if (state.soul.scoutDay === localDateKey(now)) return 'It has walked out once today already.';
  if (!scoutPlaces(state).length) return 'There is nowhere you have been that it could scout.';
  return null;
}

function scoutPlaces(state: GameState) {
  return REGIONS.filter((r) => state.map.visited.includes(r.id) && r.monsters.some((id) => MONSTERS[id] && MONSTERS[id].realm <= state.player.realm));
}

/** Yang Spirit: the soul walks out to a place you have been, and brings back what a beast there would have left. */
export function scoutWithSoul(g: GameContext, now = wallClock()): string | null {
  const s = g.state;
  if (scoutBlocker(s, now)) return null;
  const places = scoutPlaces(s);
  const region = places[randInt(s.rng, 0, places.length - 1)];
  const beasts = region.monsters.filter((id) => MONSTERS[id] && MONSTERS[id].realm <= s.player.realm);
  const m = MONSTERS[beasts[randInt(s.rng, 0, beasts.length - 1)]];
  const found: string[] = [];
  for (const l of m.loot) {
    if (nextFloat(s.rng) >= l.chance) continue;
    const qty = randInt(s.rng, l.min, l.max);
    addItem(s, l.itemId, qty);
    found.push(`${qty}× ${ITEMS[l.itemId]?.name ?? l.itemId}`);
  }
  s.soul.scoutDay = localDateKey(now);
  const line = `👁️ Your soul walks out of the body to ${region.name}, finds where ${theName(m.name)} sleeps, and comes back with ${found.length ? found.join(', ') : 'nothing but the way there'}.`;
  g.log(line, found.length ? 'loot' : 'info');
  g.invalidate();
  return line;
}

/** Dao Soul: imprint one Dao on the avatar; it learns faster (systems/dao.ts). */
export function setImprint(g: GameContext, id: string | null): boolean {
  if (g.state.soul.rank < IMPRINT_RANK || (id && !ALL_DAO_ORDER.includes(id as DaoId))) return false;
  g.state.soul.imprint = id;
  g.invalidate();
  return true;
}

/** The Eternal Soul: one art you have learned, carried into every life after (systems/legacy.ts). */
export function setKeptArt(g: GameContext, id: string | null): boolean {
  const s = g.state;
  if (s.soul.rank < KEEP_ART_RANK || (id && !s.player.learnedTechniques.includes(id))) return false;
  s.legacy.soulKept = id;
  g.invalidate();
  return true;
}

/** Soul Palace: the soul art at the palace's centre, made stronger, then echoed and evolved. */
export function setPalaceArt(g: GameContext, id: string | null): boolean {
  const s = g.state;
  if (s.soul.rank < PALACE_RANK || (id && (!s.player.learnedTechniques.includes(id) || TECHNIQUES[id]?.path !== 'soul'))) return false;
  s.soul.palaceArt = id;
  g.invalidate();
  return true;
}

/** Why the World Soul cannot reach out today, or null. */
export function worldBlocker(state: GameState, now = wallClock()): string | null {
  if (state.soul.rank < WORLD_SOUL_RANK) return `Your sense reaches into the world from ${soulRankName(WORLD_SOUL_RANK)}.`;
  if (state.soul.worldDay === localDateKey(now)) return 'It has reached out once today already.';
  return null;
}

/** World Soul: once a day, your sense goes out into the world and draws a chance encounter to you. */
export function reachWithSoul(g: GameContext, now = wallClock()): boolean {
  const s = g.state;
  if (worldBlocker(s, now)) return false;
  if (!discoverOpportunity(g, 'explore', now)) return false;
  s.soul.worldDay = localDateKey(now);
  g.log('👁️ Your sense spreads out as wide as the world it has seen, and something answers.', 'realm');
  g.invalidate();
  return true;
}

/** Immortal Soul: the anchor holds once a fight against a soul blow that would end you. */
export function anchorHolds(state: GameState): boolean {
  return state.soul.rank >= ANCHOR_HOLDS_RANK;
}

/** Read the Echo: a Sight Soul Manual held, from Condensed Soul, sees down one passage of each fork free. */
export function sightManualHeld(state: GameState): boolean {
  return focusHeld(state, 'sight');
}

// ── Methods ─────────────────────────────────────────────────────────

/** The Soul Arts you have learned, and so may hold as your Soul Manual. */
export function knownSoulMethods(state: GameState): string[] {
  return [...state.player.learnedTechniques, ...(state.player.foundMethods ?? [])].filter((id) => SOUL_METHOD_BY[id]);
}

export function knownBodyMethods(state: GameState): string[] {
  return [...state.player.learnedTechniques, ...(state.player.foundMethods ?? [])].filter((id) => BODY_METHOD_BY[id]);
}

/** The fight-or-sitting trigger of the soul method held, for a method of its own (stage 64), or null. */
export function soulTrigger(state: GameState): SoulMethodTrigger | null {
  return (state.soul.method && SOUL_METHOD_BY[state.soul.method]?.own?.trigger) || null;
}

/** A body or soul method's name: its art's, or its own for one learned from its own scroll (stage 64). */
export function methodName(id: string): string {
  return BODY_METHOD_BY[id]?.own?.name ?? SOUL_METHOD_BY[id]?.own?.name ?? TECHNIQUES[id]?.name ?? id;
}

export function setSoulMethod(g: GameContext, id: string | null): void {
  if (id && !knownSoulMethods(g.state).includes(id)) return;
  g.state.soul.method = id;
  g.invalidate();
}

export function setBodyMethod(g: GameContext, id: string | null): void {
  if (id && !knownBodyMethods(g.state).includes(id)) return;
  g.state.bodyMethod = id;
  g.invalidate();
}

/**
 * How strong a method of this art is: ×0.7 for a Body Tempering art up to ×1.33 for an Immortal
 * Emperor one, by the old twelve-step grade of its realm, so the numbers did not move when the grades
 * became bands (2026-11-11).
 */
function methodPower(techniqueId: string): number {
  const realm = TECHNIQUES[techniqueId]?.realm ?? BODY_METHOD_BY[techniqueId]?.own?.realm ?? SOUL_METHOD_BY[techniqueId]?.own?.realm;
  return realm !== undefined ? 0.7 + 0.07 * oldGradeStep(realm) : 1;
}

/** What the soul gives: its depth, and its manual's focus at that depth. */
export function soulModifiers(state: GameState): Modifier[] {
  const s = state.soul;
  const depth = soulDepth(s.rank, s.stage);
  if (depth <= 0) return [];
  const out = new Map<Modifier['key'], number>();
  for (const [key, v] of SOUL_RANK_BONUS) out.set(key, v * depth);
  const method = s.method ? SOUL_METHOD_BY[s.method] : null;
  // From the Primordial Spirit, a soul avatar works the manual too: its focus gives a quarter more.
  const avatar = s.rank >= AVATAR_RANK ? AVATAR_FOCUS_MULT : 1;
  if (method) for (const [key, v] of SOUL_FOCUS[method.focus].perRank) out.set(key, (out.get(key) ?? 0) + v * depth * methodPower(method.techniqueId) * avatar);
  return [...out].map(([key, value]) => ({ key, value: Math.round(value * 10) / 10 }));
}

/** What the body method gives, at the body's rank. */
export function bodyMethodModifiers(state: GameState): Modifier[] {
  return state.bodyMethod ? bodyMethodModifiersFor(state, state.bodyMethod) : [];
}

/** What a body method would give if held, at the body's rank and on your path now. */
export function bodyMethodModifiersFor(state: GameState, id: string): Modifier[] {
  const def = BODY_METHOD_BY[id];
  if (!def) return [];
  // It grows with the body's rank, and with each body realm on the Body Road (data/bodyRoad.ts).
  const rank = currentBody(state).rank + (state.bodyRoad?.realm ?? 0) * METHOD_RANKS_PER_REALM;
  // A path's own method (stage 64) gives all of itself on its path, PATH_METHOD_OFF_PATH elsewhere; its drawback too.
  const share = def.own && def.own.path !== state.player.activePath ? PATH_METHOD_OFF_PATH : 1;
  const parts = [...def.perRank, ...(def.own?.drawback ?? [])];
  return parts.map(([key, v]) => ({ key, value: Math.round(v * rank * methodPower(def.techniqueId) * share * 10) / 10 }));
}

export function soulModifierSources(state: GameState): ModifierSource[] {
  const out: ModifierSource[] = [];
  const soul = soulModifiers(state);
  if (soul.length) out.push({ source: soulStageName(state), modifiers: soul });
  const body = bodyMethodModifiers(state);
  if (body.length && state.bodyMethod) out.push({ source: `${methodName(state.bodyMethod)} (body method)`, modifiers: body });
  // A soul method of its own (stage 64): what it gives in a sitting, and what it costs, while held.
  const own = state.soul.method ? SOUL_METHOD_BY[state.soul.method]?.own : undefined;
  if (own) {
    const mods: Modifier[] = [...(own.givesMods ?? []), ...(own.drawbackMods ?? [])].map(([key, value]) => ({ key, value }));
    if (own.trigger === 'clearBell') mods.unshift({ key: 'insightPct', value: CLEAR_BELL_INSIGHT });
    if (mods.length) out.push({ source: `${own.name} (soul method)`, modifiers: mods });
  }
  return out;
}
