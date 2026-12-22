import { heldText, roadHeld } from './routes';
import {
  AUTO_GUARD,
  AUTO_PILL_BELOW,
  AWAKEN_COST,
  BATH_TURNS,
  BLOODLINE_BY_ID,
  BLOODLINE_NUMBERS,
  BLOODLINE_REALM,
  BODY_REALMS,
  BODY_STAGES,
  bodyRealmDef,
  CHILD_PURITY_SHARE,
  CHILD_TRAIT_CHANCE,
  BLEND_MAX,
  BLEND_SHARE,
  FOUND_COST,
  FOUND_PURITY,
  FOUND_REALM,
  FOUNDED_BODY_SHARE,
  FOUNDED_GIFTS,
  FOUNDED_ID,
  FOUNDED_PURITY_GIFTS,
  PURITY_GAIN,
  PURITY_KEPT,
  PURITY_MAX,
  PURITY_STEP_NAMES,
  PURITY_STEPS,
  BLOODLINES,
  type BloodFind,
  type BloodlineDef,
  DAO_BODY_REALM,
  DAO_STANCE_MULT,
  FLESH_MAX_HP_PCT,
  HEAVY_CHANCE,
  HEAVY_MULT,
  IMMORTAL_REGEN_PCT,
  INDESTRUCTIBLE_REALM,
  INHERITANCE_BY_ID,
  INHERITANCE_CHANCE,
  INHERITANCES,
  inheritanceSlots,
  INJURY_HP_PCT,
  INJURY_TEMPERING,
  MARROW_TEMPERING,
  MASTERY_MODS_PER_LEVEL,
  MASTERY_NAMES,
  MASTERY_STAGGER_PER_LEVEL,
  MASTERY_XP_GUARD,
  MASTERY_XP_KILL,
  masteryLevel,
  MAX_HP_PCT_PER_REALM,
  METHOD_TURNS,
  MIGRATION_CAP,
  ORGAN_DRAIN,
  ORGAN_HEALS,
  PHYSIQUE_PCT_PER_REALM,
  PIERCE_BY_REALM,
  PLAIN_GUARD,
  REMEMBERED_TURNS,
  REST_HEALS,
  RETRAIN_SHARE,
  SAINT_TURNS,
  SKIN_SOFTENS,
  STANCE_BY_ID,
  STANCE_REALM,
  STANCES,
  stanceInTrial,
  stageProgressNeeded,
  SURPLUS_MAX,
  SURPLUS_TURNS,
  TRIAL_DIFFICULTY,
  TRIAL_PILL_SHARE,
  TRIAL_PILLS_MAX,
  TRIAL_SHAPES,
  TRIAL_SPREAD,
  trialStoneCost,
  type BodyRealmDef,
  type InheritanceDef,
  type StanceId,
  type TrialGifts,
} from '../../data/bodyRoad';
import { ITEMS } from '../../data/items';
import { ORDINARY_BODY, RANKED_BY_ID } from '../../data/physiqueRanks';
import { MONSTERS } from '../../data/combat';
import { realmTitle } from '../../data/realms';
import type { Modifier } from '../../data/types';
import { amount, an, theName } from '../numText';
import { nextFloat } from '../rng';
import { addStat, spendStones, type BodyTrialRun, type GameContext, type GameState, type GuardQuality, type TrialBlow } from '../state';
import { playerStats } from '../stats';
import { addItem, haveForCost, payCost } from './inventory';
import { setAside } from './quietRealms';
import { drawOutOre, stoneTemperMult } from './races';

// The Body Road (data/bodyRoad.ts, docs/BODY-ROAD-PLAN.md): body refining as a second road beside
// the qi realms. Tempered with the same sessions as every body (systems/physique.ts, with the focus on
// `ROAD_BODY`), three stages to a realm, a bath for each stage from Flesh Tempering on, a rare material
// won once a life, and a trial of endurance that is played, or left to an automatic strategy whose
// chance of surviving is the forecast the page shows.

/** The tempering focus that means the Body Road. */
export const ROAD_BODY = 'road';

// ── Where you stand ─────────────────────────────────────────────────────────────────────────────

/** The realm reached, or null before Skin Tempering. */
export function roadRealmDef(state: GameState): BodyRealmDef | null {
  return bodyRealmDef(state.bodyRoad.realm);
}

/** The realm tempered toward next, or null at the end of the road. */
export function nextRoadRealm(state: GameState): BodyRealmDef | null {
  return bodyRealmDef(state.bodyRoad.realm + 1);
}

/** The road shows once your qi realm reaches the first body realm's, or once you stand on it. */
export function roadOpen(state: GameState): boolean {
  return state.bodyRoad.realm > 0 || state.player.realm >= BODY_REALMS[0].qiRealm;
}

/** A realm a past life reached retrains on a share of the tempering. */
export function retraining(state: GameState, realm = state.bodyRoad.realm + 1): boolean {
  return realm <= (state.legacy.bodyRoad?.highest ?? 0);
}

/** Tempering a stage of the next realm needs. */
export function roadStageTarget(state: GameState): number {
  const next = nextRoadRealm(state);
  if (!next?.open || state.bodyRoad.stage >= BODY_STAGES) return 0;
  return Math.ceil(stageProgressNeeded(next) * (retraining(state) ? RETRAIN_SHARE : 1));
}

/** Whether the stage under way needs a bath (every stage from Flesh Tempering on). */
export function needsBath(state: GameState): boolean {
  return !!nextRoadRealm(state)?.bath;
}

/** What a session spends. */
export function roadSessionCost(state: GameState): { itemId: string; qty: number }[] {
  return nextRoadRealm(state)?.materials ?? [];
}

/**
 * What a session may spend of an item: what you hold, less the reserve you keep and what a queued
 * craft still needs (quietRealms.ts, setAside). Before the idle audit (Phase 3, row 2), tempering as
 * the default activity spent a waiting craft's ore, and the craft came up short when its wood came.
 */
export function spendable(state: GameState, itemId: string): number {
  return Math.max(0, haveForCost(state, itemId) - (state.bodyRoad.keep[itemId] ?? 0) - (setAside(state)[itemId] ?? 0));
}

/** What holds a material back from a session, said after "Missing X": your reserve, and the queue's. */
export function heldBackWords(state: GameState, itemId: string, kept = 0): string {
  const queued = setAside(state)[itemId] ?? 0;
  const parts = [kept ? `keeping ${kept}` : '', queued && haveForCost(state, itemId) > kept ? `${queued} set aside for a queued craft` : ''].filter(Boolean);
  return parts.length ? ` (${parts.join('; ')})` : '';
}

/** Sessions your materials cover, above your reserves. */
export function roadSessionsCovered(state: GameState): number {
  const cost = roadSessionCost(state);
  if (!cost.length) return Infinity;
  return Math.min(...cost.map((m) => Math.floor(spendable(state, m.itemId) / m.qty)));
}

/**
 * What the stock pays for, what is kept back and what the trial asks, in one place (the Foundations
 * audit, 8 Dec 2026): sessions funded, baths held against the stages still to bathe, the reserve kept
 * out of sessions, and the trial ahead with its spirit stones. Reads only; spends nothing.
 */
export function roadLedger(state: GameState): {
  sessions: number;
  baths: { have: number; need: number } | null;
  kept: { itemId: string; qty: number }[];
  trial: { name: string; stones: number } | null;
} {
  const r = state.bodyRoad;
  const next = nextRoadRealm(state);
  const stagesLeft = Math.max(0, BODY_STAGES - r.stage);
  const baths = next?.bath ? { have: haveForCost(state, next.bath), need: Math.max(0, stagesLeft - (r.bath ? 1 : 0)) } : null;
  const kept = roadSessionCost(state)
    .map((m) => ({ itemId: m.itemId, qty: r.keep[m.itemId] ?? 0 }))
    .filter((m) => m.qty > 0);
  const trial = next?.open && next.trial ? { name: next.trial.name, stones: trialStones(next.realm) } : null;
  return { sessions: roadSessionsCovered(state), baths, kept, trial };
}

/** Why the road cannot be tempered now, or null when it can (materials aside). */
export function roadBlocker(state: GameState): string | null {
  const r = state.bodyRoad;
  const next = nextRoadRealm(state);
  if (!next) return 'Your body has walked the whole road';
  if (!next.open) return `${next.name} opens in a later update`;
  if (state.player.realm < next.qiRealm) return `${next.name} needs ${realmTitle(next.qiRealm)}`;
  if (r.stage >= BODY_STAGES) return 'Ready for the trial';
  if (needsBath(state) && !r.bath) return 'Needs a medicinal bath for this stage';
  return null;
}

export function roadCanTemper(state: GameState): { ok: boolean; reason?: string } {
  const blocked = roadBlocker(state);
  if (blocked) return { ok: false, reason: blocked };
  for (const m of roadSessionCost(state)) {
    if (spendable(state, m.itemId) < m.qty) {
      return { ok: false, reason: `Missing ${ITEMS[m.itemId].name}${heldBackWords(state, m.itemId, state.bodyRoad.keep[m.itemId] ?? 0)}` };
    }
  }
  return { ok: true };
}

/** How the road changes every tempering: Marrow Washing quickens it, an injury slows it. */
export function roadTemperingMult(state: GameState): number {
  return (state.bodyRoad.realm >= 7 ? MARROW_TEMPERING : 1) * (state.bodyRoad.injurySec > 0 ? INJURY_TEMPERING : 1);
}

/** How much of a session's vitality drain the body feels: less once the organs are tempered. */
export function roadDrainMult(state: GameState): number {
  return state.bodyRoad.realm >= 6 ? ORGAN_DRAIN : 1;
}

/** A session of road tempering, paid for already (systems/physique.ts, tickTempering). */
export function gainRoad(g: GameContext, gain: number): void {
  const r = g.state.bodyRoad;
  // Ore held in a Stoneborn body quickens it (roadmap stage 63).
  r.progress = Math.min(roadStageTarget(g.state), r.progress + gain * stoneTemperMult(g.state));
}

/** The stage's tempering is done: the next stage begins, or the trial waits. True if the trial waits. */
export function completeRoadStage(g: GameContext): boolean {
  const s = g.state;
  const r = s.bodyRoad;
  const next = nextRoadRealm(s);
  if (!next || r.progress < roadStageTarget(s)) return false;
  r.stage++;
  r.progress = 0;
  // A Stoneborn draws out the ore it held through the stage, as ingots (roadmap stage 63).
  drawOutOre(g);
  // A stage tempered in a bath washes the blood purer (stage 54).
  if (r.bath) raisePurity(g, PURITY_GAIN.bathStage, 'a stage tempered in its bath');
  if (r.stage >= BODY_STAGES) {
    // The third stage's bath soaks on through the trial, and through failed ones, until the realm is won.
    g.log(`Your ${next.part} have taken all the tempering they can. The trial into ${next.name} awaits.`, 'success');
    g.invalidate();
    return true;
  }
  r.bath = false;
  g.log(`The ${['first', 'second'][r.stage - 1]} stage of ${next.name} is done.${needsBath(s) ? ' The next needs a fresh bath.' : ''}`, 'success');
  g.invalidate();
  return false;
}

/** Soak in a medicinal bath for the stage under way. It lasts until the stage ends. */
export function bathBlocker(state: GameState): string | null {
  const next = nextRoadRealm(state);
  const r = state.bodyRoad;
  if (!next?.bath) return 'This realm needs no bath';
  if (r.bath) return 'A bath is already soaking in';
  if (r.stage >= BODY_STAGES) return 'The stages are done; the trial waits';
  if (haveForCost(state, next.bath) < 1) return `Needs ${an(ITEMS[next.bath].name)}, brewed at alchemy`;
  return null;
}

export function takeBath(g: GameContext): boolean {
  const s = g.state;
  if (bathBlocker(s)) return false;
  const next = nextRoadRealm(s)!;
  payCost(s, next.bath!, 1);
  s.bodyRoad.bath = true;
  g.log(`You sink into the ${ITEMS[next.bath!].name}. It will soak in for the whole stage.`, 'info');
  g.invalidate();
  return true;
}

/** Keep a reserve of a material that sessions never spend (cores, food). */
export function setRoadKeep(g: GameContext, itemId: string, qty: number): void {
  const keep = g.state.bodyRoad.keep;
  const n = Math.max(0, Math.floor(Number.isFinite(qty) ? qty : 0));
  if (n) keep[itemId] = n;
  else delete keep[itemId];
}

// ── The rare material ───────────────────────────────────────────────────────────────────────────

/** The next realm's rare material: held in your bag, absorbed already, or still to win. */
export function rareStatus(state: GameState): { itemId: string; holder: string; have: boolean; absorbed: boolean } | null {
  const rare = nextRoadRealm(state)?.rare;
  if (!rare) return null;
  return { ...rare, have: haveForCost(state, rare.itemId) > 0, absorbed: state.bodyRoad.absorbed };
}

// ── Stances and their mastery ───────────────────────────────────────────────────────────────────

export function stancesOpen(state: GameState): boolean {
  return state.bodyRoad.realm >= STANCE_REALM;
}

/** Why the stance cannot change now, or null. You switch outside a fight. */
export function stanceBlocker(state: GameState): string | null {
  if (!stancesOpen(state)) return `Stances open at ${bodyRealmDef(STANCE_REALM)!.name}`;
  if (state.combat) return 'Not in the middle of a fight';
  if (state.bodyRoad.trial) return 'Not in the middle of a trial';
  return null;
}

export function setStance(g: GameContext, id: StanceId | null): boolean {
  const s = g.state;
  if (stanceBlocker(s) || (id && !STANCE_BY_ID[id])) return false;
  s.bodyRoad.stance = id;
  g.invalidate();
  return true;
}

/** The stance worn, once stances are open. */
export function activeStance(state: GameState): StanceId | null {
  return stancesOpen(state) ? state.bodyRoad.stance : null;
}

/** A stance's bonuses at a strength: its gifts grow, its costs (Mountain's slower strikes) do not. */
export function stanceModifiers(id: StanceId, f: number): Modifier[] {
  return STANCE_BY_ID[id].modifiers.map((m) => ({ key: m.key, value: m.value > 0 ? Math.round(m.value * f * 10) / 10 : m.value }));
}

/** How much larger a stance's gifts are: its mastery, and the Dao Body. */
export function stanceStrength(state: GameState, id: StanceId): number {
  return (1 + stanceLevel(state, id) * MASTERY_MODS_PER_LEVEL) * (state.bodyRoad.realm >= DAO_BODY_REALM ? DAO_STANCE_MULT : 1);
}

/** A stance's mastery experience, kept from life to life. */
export function masteryXp(state: GameState, id: StanceId): number {
  return state.legacy.bodyRoad?.mastery?.[id] ?? 0;
}

export function stanceLevel(state: GameState, id: StanceId): number {
  return masteryLevel(masteryXp(state, id));
}

/** A kill in a stance, or an impact guarded in one, teaches it. A new level is said in the chronicle. */
export function gainMastery(g: GameContext, id: StanceId | null, xp: number): void {
  const lb = g.state.legacy.bodyRoad;
  if (!id || xp <= 0 || !lb) return;
  lb.mastery ??= {};
  const before = masteryLevel(lb.mastery[id] ?? 0);
  lb.mastery[id] = (lb.mastery[id] ?? 0) + xp;
  const after = masteryLevel(lb.mastery[id]!);
  if (after > before) {
    g.log(`Your ${STANCE_BY_ID[id].name} stance is ${MASTERY_NAMES[after]} now.`, 'success');
    g.invalidate();
  }
}

/** A kill in the stance you wear (systems/combat.ts, onKill). */
export function masteryOnKill(g: GameContext): void {
  gainMastery(g, activeStance(g.state), MASTERY_XP_KILL);
}

/** Mountain's stagger, for a plain strike that landed (systems/combat.ts): sharper with mastery. */
export function staggerOnStrike(state: GameState): { chance: number; sec: number } | null {
  const id = activeStance(state);
  const st = id ? STANCE_BY_ID[id].stagger : null;
  if (!id || !st) return null;
  return { chance: st.chance + stanceLevel(state, id) * MASTERY_STAGGER_PER_LEVEL, sec: st.sec };
}

/** Skin Tempering softens the first physical blow of each fight (systems/combat.ts). */
export function skinSoftens(state: GameState): number {
  return state.bodyRoad.realm >= 1 ? SKIN_SOFTENS : 0;
}

// ── What the late realms do in a fight ──────────────────────────────────────────────────────────

/** Golden Body on: the share of armour your physical blows pierce. */
export function roadPierce(state: GameState): number {
  return PIERCE_BY_REALM[Math.min(state.bodyRoad.realm, PIERCE_BY_REALM.length - 1)] ?? 0;
}

/** The Indestructible Body stands once a fight on its last breath. */
export function indestructible(state: GameState): boolean {
  return state.bodyRoad.realm >= INDESTRUCTIBLE_REALM;
}

/** The Saint Body: qi and soul blows take this much less. */
export function saintTurns(state: GameState): number {
  return state.bodyRoad.realm >= 11 ? SAINT_TURNS : 0;
}

// ── Inheritances (release 2) ────────────────────────────────────────────────────────────────────

export function learnedInheritances(state: GameState): InheritanceDef[] {
  return (state.legacy.bodyRoad?.inheritances ?? []).map((id) => INHERITANCE_BY_ID[id]).filter(Boolean);
}

/** The ones practised now: no more than the body realm's slots. */
export function practisedInheritances(state: GameState): InheritanceDef[] {
  const learned = new Set(state.legacy.bodyRoad?.inheritances ?? []);
  return (state.legacy.bodyRoad?.practised ?? [])
    .filter((id) => learned.has(id))
    .slice(0, inheritanceSlots(state.bodyRoad.realm))
    .map((id) => INHERITANCE_BY_ID[id])
    .filter(Boolean);
}

/** Practise an inheritance, or set it down. A full set of slots must set one down first. */
export function togglePractise(g: GameContext, id: string): boolean {
  const s = g.state;
  const lb = s.legacy.bodyRoad;
  if (!lb?.inheritances.includes(id) || s.bodyRoad.trial) return false;
  lb.practised ??= [];
  if (lb.practised.includes(id)) lb.practised = lb.practised.filter((x) => x !== id);
  else {
    if (practisedInheritances(s).length >= inheritanceSlots(s.bodyRoad.realm)) return false;
    lb.practised = [...practisedInheritances(s).map((d) => d.id), id];
  }
  g.invalidate();
  return true;
}

/** A king slain may leave the inheritance it guards, once your body can understand it. */
function inheritanceSpoils(g: GameContext, monsterId: string): void {
  const s = g.state;
  const lb = s.legacy.bodyRoad;
  if (!lb) return;
  for (const d of INHERITANCES) {
    if (d.holder !== monsterId || lb.inheritances.includes(d.id) || s.bodyRoad.realm < d.realm) continue;
    if (nextFloat(s.rng) >= INHERITANCE_CHANCE) continue;
    lb.inheritances = [...lb.inheritances, d.id];
    if (practisedInheritances(s).length < inheritanceSlots(s.bodyRoad.realm)) lb.practised = [...(lb.practised ?? []), d.id];
    g.log(`📜 Where ${theName(MONSTERS[monsterId]?.name ?? 'king')} fell, you find an inheritance: ${theName(d.name)}. It is yours in every life.`, 'realm');
    g.invalidate();
  }
}

// ── Bloodlines (release 3) ──────────────────────────────────────────────────────────────────────

/** The bloodline whose trait you carry: the one chosen this life, or the one you were born into. */
export function traitBloodline(state: GameState): string | null {
  const id = state.bodyRoad.bloodline ?? state.legacy.bodyRoad?.bornTrait ?? null;
  return id && bloodlineDef(state, id) ? id : null;
}

// ── Purity, and a bloodline of your own (roadmap stage 54, Release 2) ─────────────────────────────

/** A bloodline by id: one of the six, or the one a life founded. */
export function bloodlineDef(state: GameState, id: string | null | undefined): BloodlineDef | null {
  if (!id) return null;
  if (id !== FOUNDED_ID) return BLOODLINE_BY_ID[id] ?? null;
  const f = state.legacy.bodyRoad?.founded;
  if (!f) return null;
  const g = FOUNDED_GIFTS[f.stance];
  return {
    id: FOUNDED_ID,
    name: f.name,
    han: '祖',
    family: 'mortal',
    trait: { name: `${STANCE_BY_ID[f.stance].name} Heritage`, text: g.text },
    awakened: `Awakened, its trait grows, and every carrier keeps a share of the ${RANKED_BY_ID[f.body]?.name ?? 'body'} it was founded in.`,
    traitGifts: (f.blended ?? []).reduce((gifts, id) => {
      const other = BLOODLINE_BY_ID[id];
      return other ? addGifts(gifts, scaleGifts(other.traitGifts, BLEND_SHARE)) : gifts;
    }, g.trait),
    awakenedGifts: g.awakened,
    purityGifts: FOUNDED_PURITY_GIFTS,
  };
}

/** How far a deed that reveals a bloodline has gone, and how far it must. */
export function findProgress(state: GameState, f: BloodFind): number {
  switch (f.kind) {
    case 'hatch':
      return state.codex.beasts[f.id] ?? 0;
    case 'kill':
      return state.stats[`kill_${f.id}`] ?? 0;
    case 'stat':
      return state.stats[f.id] ?? 0;
    case 'clear':
      return state.secretRealms.clears[f.id] ?? 0;
    case 'lives':
      return state.legacy.lives;
  }
}

/**
 * Whether a bloodline is known to you: the first six always; the other eighteen once their deed is
 * done in any life, or once you carry one (born with it, chosen, or awakened by a past life).
 */
export function bloodlineFound(state: GameState, b: BloodlineDef): boolean {
  if (!b.find) return true;
  if (state.bodyRoad.bloodline === b.id || state.legacy.bodyRoad?.bornTrait === b.id || state.legacy.bodyRoad?.bloodline === b.id) return true;
  return findProgress(state, b.find) >= b.find.count;
}

/** The bloodlines you can choose at Blood Refining: the six, the ones found, and your own once a life has founded it. */
export function bloodlineChoices(state: GameState): BloodlineDef[] {
  const own = bloodlineDef(state, FOUNDED_ID);
  const known = BLOODLINES.filter((b) => bloodlineFound(state, b));
  return own ? [...known, own] : known;
}

/** How pure the blood you carry runs, 0 to 100. */
export function bloodPurity(state: GameState): number {
  return traitBloodline(state) ? (state.bodyRoad.purity ?? 0) : 0;
}

/** How many of the purity gifts are awake (0 to 3). */
export function purityStep(purity: number): number {
  return PURITY_STEPS.filter((p) => purity >= p).length;
}

/** Where a life starts with a bloodline: half the purest any earlier life took it. */
export function startPurity(state: GameState, id: string | null): number {
  if (!id) return 0;
  return Math.floor((state.legacy.bodyRoad?.purity?.[id] ?? 0) * PURITY_KEPT);
}

/** The blood grows purer. Each gift that wakes is said. */
export function raisePurity(g: GameContext, amount: number, why: string): void {
  const s = g.state;
  const id = traitBloodline(s);
  if (!id || amount <= 0) return;
  const before = s.bodyRoad.purity ?? 0;
  const after = Math.min(PURITY_MAX, before + amount);
  if (after === before) return;
  s.bodyRoad.purity = after;
  const was = purityStep(before);
  const now = purityStep(after);
  if (now > was) g.log(`🩸 Your ${bloodlineDef(s, id)!.name} blood runs purer (${why}): ${PURITY_STEP_NAMES[now - 1]} wakes at purity ${after}.`, 'realm');
  g.invalidate();
}

/** Why your own bloodline cannot be founded now, or null. */
export function foundBlocker(state: GameState): string | null {
  const r = state.bodyRoad;
  if (state.legacy.bodyRoad?.founded) return 'Your bloodline is already founded';
  if (r.realm < FOUND_REALM) return `Needs ${bodyRealmDef(FOUND_REALM)!.name}`;
  if (!r.bloodline || !r.awakened) return 'Needs an awakened bloodline';
  if ((r.purity ?? 0) < FOUND_PURITY) return `Needs purity ${FOUND_PURITY} (yours is ${r.purity ?? 0})`;
  const short = FOUND_COST.find((c) => haveForCost(state, c.itemId) < c.qty);
  if (short) return `Needs ${short.qty} ${ITEMS[short.itemId].name}`;
  return null;
}

/** The stance your line is founded in: the one you have mastered furthest. */
export function foundingStance(state: GameState): StanceId {
  return [...STANCES].sort((a, b) => masteryXp(state, b.id) - masteryXp(state, a.id))[0].id;
}

/** The name your line will carry: your family name. */
export function foundedName(state: GameState): string {
  const first = (state.player.name || 'Your').trim().split(/\s+/)[0];
  return `${first.charAt(0).toUpperCase()}${first.slice(1)} bloodline`;
}

/**
 * Found a bloodline of your own: named for your family, its trait from the stance you have mastered
 * furthest, carrying a share of the body you found it in. It replaces the bloodline you carry, already
 * awakened, at the purity you reached, and your children and every later life may carry it.
 */
export function foundBloodline(g: GameContext): boolean {
  const s = g.state;
  if (foundBlocker(s)) return false;
  for (const c of FOUND_COST) payCost(s, c.itemId, c.qty);
  const body = s.player.physique && RANKED_BY_ID[s.player.physique] ? s.player.physique : ORDINARY_BODY;
  const modifiers = RANKED_BY_ID[body].modifiers.map((m) => ({ key: m.key, value: Math.round(m.value * FOUNDED_BODY_SHARE * 10) / 10 })).filter((m) => m.value !== 0);
  s.legacy.bodyRoad.founded = { name: foundedName(s), stance: foundingStance(s), modifiers, body, blended: [] };
  s.bodyRoad.bloodline = FOUNDED_ID;
  s.bodyRoad.awakened = true;
  addStat(s, 'bloodlinesFounded');
  g.log(`🩸 You found a bloodline of your own: the ${s.legacy.bodyRoad.founded.name}. Your children, and your later lives, may carry it.`, 'realm');
  g.invalidate();
  return true;
}

/** The bloodlines that could be blended into your line: carried to FOUND_PURITY in some life, not yet in it. */
export function blendChoices(state: GameState): BloodlineDef[] {
  const f = state.legacy.bodyRoad?.founded;
  if (!f) return [];
  const best = state.legacy.bodyRoad?.purity ?? {};
  return BLOODLINES.filter((b) => !f.blended?.includes(b.id) && Math.max(best[b.id] ?? 0, state.bodyRoad.bloodline === b.id ? (state.bodyRoad.purity ?? 0) : 0) >= FOUND_PURITY);
}

/** Why this bloodline cannot be blended into your line now, or null. */
export function blendBlocker(state: GameState, id: string): string | null {
  const f = state.legacy.bodyRoad?.founded;
  if (!f) return 'Found your own bloodline first';
  if ((f.blended?.length ?? 0) >= BLEND_MAX) return `Your line already holds ${BLEND_MAX} others`;
  if (state.bodyRoad.bloodline !== FOUNDED_ID) return 'Only a life that carries your line can blend another into it';
  if (!blendChoices(state).some((b) => b.id === id)) return `Carry it to purity ${FOUND_PURITY} in some life first`;
  const short = FOUND_COST.find((c) => haveForCost(state, c.itemId) < c.qty);
  if (short) return `Needs ${short.qty} ${ITEMS[short.itemId].name}`;
  return null;
}

/** Fold another bloodline into your own: its trait, at BLEND_SHARE, goes to every carrier of your line. */
export function blendBloodline(g: GameContext, id: string): boolean {
  const s = g.state;
  if (blendBlocker(s, id)) return false;
  for (const c of FOUND_COST) payCost(s, c.itemId, c.qty);
  const f = s.legacy.bodyRoad.founded!;
  f.blended = [...(f.blended ?? []), id];
  addStat(s, 'bloodlinesBlended');
  g.log(`🩸 The ${BLOODLINE_BY_ID[id].name} runs into the ${f.name} now. Every carrier of your line has a share of its trait.`, 'realm');
  g.invalidate();
  return true;
}

/** A trait's gifts at a share of their strength. */
export function scaleGifts(a: TrialGifts, k: number): TrialGifts {
  const out: TrialGifts = {};
  for (const key of ['hp', 'heavy', 'heavyGuarded', 'big', 'pill', 'guard', 'dodge', 'restore'] as const) if (a[key] !== undefined) out[key] = a[key]! * k;
  if (a.first) out.first = { count: a.first.count, share: a.first.share * k };
  if (a.low) out.low = { below: a.low.below, share: a.low.share * k };
  if (a.second) out.second = { below: a.second.below, share: a.second.share * k };
  return out;
}

/** The bloodline awakened this life, if any. */
export function awakenedBloodline(state: GameState): string | null {
  return state.bodyRoad.awakened ? state.bodyRoad.bloodline : null;
}

/** Whether this bloodline's trait, or its awakening, is yours now. */
export function hasTrait(state: GameState, id: string): boolean {
  return traitBloodline(state) === id;
}
export function hasAwakened(state: GameState, id: string): boolean {
  return awakenedBloodline(state) === id;
}

export function chooseBloodline(g: GameContext, id: string): boolean {
  const s = g.state;
  const def = bloodlineDef(s, id);
  if (s.bodyRoad.realm < BLOODLINE_REALM || s.bodyRoad.bloodline || !def || !bloodlineFound(s, def)) return false;
  // The blood you were born carrying keeps the purity it had; a new choice starts from what past lives left.
  const born = s.legacy.bodyRoad?.bornTrait === id ? (s.bodyRoad.purity ?? 0) : 0;
  s.bodyRoad.bloodline = id;
  s.bodyRoad.purity = Math.max(born, startPurity(s, id));
  g.log(`You choose the ${def.name}${id === FOUNDED_ID ? '' : ' bloodline'}. Its trait is yours now; awaken it for the rest.`, 'realm');
  g.invalidate();
  return true;
}

/** Awakening the chosen bloodline costs its materials, unless a past life awakened the same one. */
export function awakenCost(state: GameState): { itemId: string; qty: number }[] {
  return state.bodyRoad.bloodline && state.legacy.bodyRoad?.bloodline === state.bodyRoad.bloodline ? [] : AWAKEN_COST;
}

export function awakenBlocker(state: GameState): string | null {
  const r = state.bodyRoad;
  if (!r.bloodline) return 'Choose a bloodline first';
  if (r.awakened) return 'Awakened already';
  if (r.realm < BLOODLINE_REALM) return `Needs ${bodyRealmDef(BLOODLINE_REALM)!.name}`;
  const short = awakenCost(state).find((c) => haveForCost(state, c.itemId) < c.qty);
  if (short) return `Needs ${short.qty} ${ITEMS[short.itemId].name}`;
  return null;
}

export function awakenBloodline(g: GameContext): boolean {
  const s = g.state;
  if (awakenBlocker(s)) return false;
  for (const c of awakenCost(s)) payCost(s, c.itemId, c.qty);
  s.bodyRoad.awakened = true;
  g.log(`🩸 Your ${bloodlineDef(s, s.bodyRoad.bloodline)!.name}${s.bodyRoad.bloodline === FOUNDED_ID ? '' : ' bloodline'} awakens.`, 'realm');
  raisePurity(g, PURITY_GAIN.awaken, 'awakened');
  g.invalidate();
  return true;
}

/** A child born to a cultivator with a bloodline carries its trait now and then (systems/clan.ts). */
export function childTrait(state: GameState, roll: number): string | null {
  const id = traitBloodline(state);
  return id && roll < CHILD_TRAIT_CHANCE ? id : null;
}

/** How pure the blood runs in a child born now: half yours. */
export function childPurity(state: GameState): number {
  return Math.floor(bloodPurity(state) * CHILD_PURITY_SHARE);
}

// ── What the road gives ─────────────────────────────────────────────────────────────────────────

export function bodyRoadModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const r = state.bodyRoad;
  const def = roadRealmDef(state);
  if (def) {
    const mods: Modifier[] = [
      { key: 'physiquePct', value: PHYSIQUE_PCT_PER_REALM * r.realm },
      { key: 'maxHpPct', value: MAX_HP_PCT_PER_REALM * r.realm + (r.realm >= 2 ? FLESH_MAX_HP_PCT : 0) },
    ];
    if (r.realm >= 10) mods.push({ key: 'hpRegenPct', value: IMMORTAL_REGEN_PCT });
    out.push({ source: `${def.name} (Body Road)`, modifiers: mods });
  }
  const stance = activeStance(state);
  if (stance) {
    // Mastery makes the stance's own bonuses larger, and the Dao Body larger again.
    const f = stanceStrength(state, stance);
    out.push({ source: `${STANCE_BY_ID[stance].name} stance`, modifiers: stanceModifiers(stance, f) });
  }
  for (const d of practisedInheritances(state)) out.push({ source: `${d.name} (inheritance)`, modifiers: d.modifiers });
  // The blood's own gifts as its purity rises, and a founded line's share of its founding body (stage 54).
  const blood = bloodlineDef(state, traitBloodline(state));
  if (blood) {
    const step = purityStep(bloodPurity(state));
    for (let i = 0; i < step; i++) out.push({ source: `${PURITY_STEP_NAMES[i]} (${blood.name})`, modifiers: blood.purityGifts[i] });
    // The trait's own bonuses, and what awakening adds (the eighteen found in the world).
    if (blood.traitMods?.length) out.push({ source: `${blood.trait.name} (${blood.name})`, modifiers: blood.traitMods });
    const awake = hasAwakened(state, blood.id);
    if (awake && blood.awakenedMods?.length) out.push({ source: `${blood.name}, awakened`, modifiers: blood.awakenedMods });
    // The Ancestral Soul Bell rings once for every life lived.
    if (awake && blood.id === 'ancestralSoulBell' && state.legacy.lives > 0) {
      out.push({ source: `${blood.name}, awakened`, modifiers: [{ key: 'cultivationPct', value: Math.min(BLOODLINE_NUMBERS.bellMaxPct, state.legacy.lives * BLOODLINE_NUMBERS.bellPerLifePct) }] });
    }
    const f = state.legacy.bodyRoad?.founded;
    if (blood.id === FOUNDED_ID && f && f.modifiers.length) out.push({ source: `${f.name}, founded`, modifiers: f.modifiers });
  }
  if (r.injurySec > 0) out.push({ source: 'Trial injury', modifiers: [{ key: 'maxHpPct', value: INJURY_HP_PCT }] });
  return out;
}

// ── The rare material and the inheritances, from a kill ─────────────────────────────────────────

/**
 * A king slain: if it holds the rare material your next body realm needs, and you have not won it yet
 * this life, it leaves it. Won once a life, never bought: the hard part is the king. It may also leave
 * the inheritance it guards.
 */
export function roadSpoils(g: GameContext, monsterId: string): void {
  const s = g.state;
  inheritanceSpoils(g, monsterId);
  const next = nextRoadRealm(s);
  const rare = next?.rare;
  if (!next?.open || !rare || rare.holder !== monsterId) return;
  if (s.bodyRoad.absorbed || haveForCost(s, rare.itemId) > 0) return;
  addItem(s, rare.itemId, 1);
  g.log(`${theName(MONSTERS[monsterId]?.name ?? 'king').replace(/^t/, 'T')} leaves ${theName(ITEMS[rare.itemId].name)}: what your ${next.name} needs.`, 'loot');
}

// ── Injury ──────────────────────────────────────────────────────────────────────────────────────

/** How fast an injury heals now: faster resting, with tempered organs, and for a physician's blood. */
export function healRate(state: GameState): number {
  return (
    (state.bodyRoad.realm >= 6 ? ORGAN_HEALS : 1) *
    (state.action ? 1 : REST_HEALS) *
    (hasTrait(state, 'redDustPhysician') ? BLOODLINE_NUMBERS.physicianHeals : 1)
  );
}

/** Every tick: an injury heals in real time. */
export function tickBodyRoad(g: GameContext, dt: number): void {
  const r = g.state.bodyRoad;
  if (r.injurySec <= 0) return;
  r.injurySec = Math.max(0, r.injurySec - dt * healRate(g.state));
  if (r.injurySec <= 0) {
    r.injuryFullSec = 0;
    g.log('Your trial injury has healed. The trial can be faced again.', 'success');
    g.invalidate();
  }
}

/** A healing pill taken for the injury: it cuts away twice its trial share of the injury's length. */
export function treatInjury(g: GameContext, itemId: string): boolean {
  const s = g.state;
  const r = s.bodyRoad;
  const share = TRIAL_PILL_SHARE[itemId];
  if (r.injurySec <= 0 || !share || !payCost(s, itemId, 1)) return false;
  r.injurySec = Math.max(0, r.injurySec - r.injuryFullSec * share * 2);
  if (r.injurySec <= 0) r.injuryFullSec = 0;
  g.log(`The ${ITEMS[itemId].name} eases your injury.`, 'info');
  g.invalidate();
  return true;
}

// ── The endurance trial ─────────────────────────────────────────────────────────────────────────

/** Everything a trial's outcome depends on, besides how each guard is timed. */
export interface TrialSetup {
  realm: number;
  def: BodyRealmDef;
  /** The vitality stood on: Max vitality, and any gift that adds to it. */
  maxHp: number;
  /** Each impact's force before its spread: Max vitality × the shape × difficulty × what turns it. */
  base: number[];
  guard: { perfect: number; good: number };
  restore: number;
  dodge: number;
  pill: string | null;
  pillShare: number;
  pills: number;
  /** What turns every impact, each as a share: for the page. */
  turns: { label: string; share: number }[];
  /** Inheritances' and bloodline's gifts, summed. */
  gifts: TrialGifts;
  /** Where each gift comes from, for the page. */
  giftSources: string[];
}

/** The pills a trial may bring: the healing pills you hold, best first. */
export function trialPillChoices(state: GameState): string[] {
  return Object.keys(TRIAL_PILL_SHARE)
    .filter((id) => haveForCost(state, id) > 0)
    .sort((a, b) => TRIAL_PILL_SHARE[b] - TRIAL_PILL_SHARE[a]);
}

/** Two sets of gifts as one: shares add, and a once-a-trial or first-impacts gift takes the larger. */
export function addGifts(a: TrialGifts, b: TrialGifts): TrialGifts {
  const sum = (x?: number, y?: number) => (x || y ? (x ?? 0) + (y ?? 0) : undefined);
  const out: TrialGifts = {
    hp: sum(a.hp, b.hp),
    heavy: sum(a.heavy, b.heavy),
    heavyGuarded: sum(a.heavyGuarded, b.heavyGuarded),
    big: sum(a.big, b.big),
    pill: sum(a.pill, b.pill),
    guard: sum(a.guard, b.guard),
    dodge: sum(a.dodge, b.dodge),
    restore: sum(a.restore, b.restore),
  };
  if (a.first || b.first) {
    const f = [a.first, b.first].filter(Boolean) as { count: number; share: number }[];
    out.first = { count: Math.max(...f.map((x) => x.count)), share: f.reduce((m, x) => m + x.share, 0) };
  }
  if (a.low || b.low) {
    const l = [a.low, b.low].filter(Boolean) as { below: number; share: number }[];
    out.low = { below: Math.max(...l.map((x) => x.below)), share: l.reduce((m, x) => m + x.share, 0) };
  }
  if (a.second && b.second) out.second = b.second.share > a.second.share || (b.second.share === a.second.share && b.second.below > a.second.below) ? b.second : a.second;
  else out.second = a.second ?? b.second;
  for (const k of Object.keys(out) as (keyof TrialGifts)[]) if (out[k] === undefined) delete out[k];
  return out;
}

/** Everything that helps in a trial now: practised inheritances, the bloodline's trait and awakening. */
export function trialGifts(state: GameState): { gifts: TrialGifts; sources: string[] } {
  let gifts: TrialGifts = {};
  const sources: string[] = [];
  for (const d of practisedInheritances(state)) {
    gifts = addGifts(gifts, d.gifts);
    sources.push(`${d.name}: ${d.skill}`);
  }
  const trait = traitBloodline(state);
  const b = bloodlineDef(state, trait);
  if (b) {
    gifts = addGifts(gifts, b.traitGifts);
    sources.push(`${b.trait.name} (${b.name})`);
    if (hasAwakened(state, b.id)) {
      gifts = addGifts(gifts, b.awakenedGifts);
      sources.push(`${b.name}, awakened`);
    }
  }
  return { gifts, sources };
}

export function trialSetup(
  g: GameContext,
  opts: { stance?: StanceId | null; pill?: string | null; pills?: number } = {},
): TrialSetup | null {
  const s = g.state;
  const r = s.bodyRoad;
  const def = nextRoadRealm(s);
  if (!def?.open || !def.trial) return null;
  const stance = opts.stance !== undefined ? opts.stance : activeStance(s);
  const st = stance ? stanceInTrial(stance, def.trial.kind, stanceLevel(s, stance), r.realm >= DAO_BODY_REALM) : null;
  const { gifts, sources } = trialGifts(s);
  const pill = opts.pill !== undefined ? opts.pill : r.trialPill;
  const share = pill ? (TRIAL_PILL_SHARE[pill] ?? 0) : 0;
  const pills = share ? Math.max(0, Math.min(TRIAL_PILLS_MAX, opts.pills ?? r.trialPills, haveForCost(s, pill!))) : 0;
  const turns: { label: string; share: number }[] = [];
  if (def.bath && r.bath) turns.push({ label: 'Bath', share: BATH_TURNS });
  if (s.bodyMethod) turns.push({ label: 'Body method', share: METHOD_TURNS });
  const surplus = Math.min(SURPLUS_MAX, Math.max(0, s.player.realm - def.qiRealm));
  if (surplus) turns.push({ label: `${surplus} realm${surplus > 1 ? 's' : ''} past its own`, share: SURPLUS_TURNS * surplus });
  if (s.legacy.bodyRoad?.won.includes(def.realm)) turns.push({ label: 'Won in a past life', share: REMEMBERED_TURNS });
  const kept = turns.reduce((m, t) => m * (1 - t.share), 1);
  const maxHp = playerStats(s, g.mods()).maxHp;
  const diff = TRIAL_DIFFICULTY[def.realm] ?? TRIAL_DIFFICULTY[TRIAL_DIFFICULTY.length - 1];
  const guard = st?.guard ?? PLAIN_GUARD;
  const plus = gifts.guard ?? 0;
  return {
    realm: def.realm,
    def,
    maxHp: Math.round(maxHp * (1 + (gifts.hp ?? 0))),
    base: TRIAL_SHAPES[def.trial.kind].map((x) => maxHp * x * diff * kept),
    guard: { perfect: Math.min(0.9, guard.perfect + plus), good: Math.min(0.8, guard.good + plus) },
    restore: (st?.restore ?? 0) + (st?.restore ? (gifts.restore ?? 0) : 0),
    dodge: (st?.dodge ?? 0) + (gifts.dodge ?? 0),
    pill: share ? pill : null,
    pillShare: share ? share + (gifts.pill ?? 0) : 0,
    pills,
    turns,
    gifts,
    giftSources: sources,
  };
}

/** The forces, dodges and heavy blows of one run, rolled as the trial begins. */
function rollRun(setup: TrialSetup, rand: () => number): { forces: number[]; dodges: boolean[]; heavy: boolean[] } {
  const heavy = setup.base.map(() => rand() < HEAVY_CHANCE);
  return {
    forces: setup.base.map((b, i) => Math.round(b * (1 - TRIAL_SPREAD + 2 * TRIAL_SPREAD * rand()) * (heavy[i] ? HEAVY_MULT : 1))),
    dodges: setup.base.map(() => rand() < setup.dodge),
    heavy,
  };
}

/** The automatic strategy's guard: fair, not perfect. */
function autoGuard(rand: () => number): GuardQuality {
  const x = rand();
  return x < AUTO_GUARD.perfect ? 'perfect' : x < AUTO_GUARD.perfect + AUTO_GUARD.good ? 'good' : 'miss';
}

/** Whether the automatic strategy takes a pill before this impact. */
function autoWantsPill(hp: number, maxHp: number, force: number, pills: number): boolean {
  return pills > 0 && (hp <= force || hp < maxHp * AUTO_PILL_BELOW);
}

/** What a run carries: the trial under way, or one of the forecast's. */
interface RunLike {
  forces: number[];
  dodges: boolean[];
  heavy?: boolean[];
  index: number;
  hp: number;
  maxHp: number;
  secondUsed?: boolean;
}

/** One impact landing, with every gift. Mutates hp; returns the blow. */
function land(
  run: RunLike,
  guard: { perfect: number; good: number },
  restore: number,
  gifts: TrialGifts,
  quality: GuardQuality,
): TrialBlow {
  const i = run.index;
  const force = run.forces[i];
  if (run.dodges[i]) return { force, taken: 0, guard: 'dodge', hpAfter: run.hp };
  const heavy = !!run.heavy?.[i];
  let turned = quality === 'perfect' ? guard.perfect : quality === 'good' ? guard.good : 0;
  if (heavy && quality !== 'miss') turned += gifts.heavyGuarded ?? 0;
  let mult = 1 - Math.min(0.95, turned);
  if (heavy) mult *= 1 - (gifts.heavy ?? 0);
  if (gifts.first && i < gifts.first.count) mult *= 1 - gifts.first.share;
  if (gifts.low && run.hp < run.maxHp * gifts.low.below) mult *= 1 - gifts.low.share;
  if (gifts.big && force * mult >= run.maxHp * BLOODLINE_NUMBERS.reedHeavyAt) mult *= 1 - gifts.big;
  const taken = Math.round(force * mult);
  run.hp -= taken;
  let restored = 0;
  if (run.hp > 0 && quality === 'perfect' && restore) restored += Math.round(run.maxHp * restore);
  if (run.hp > 0 && gifts.second && !run.secondUsed && run.hp < run.maxHp * gifts.second.below) {
    run.secondUsed = true;
    restored += Math.round(run.maxHp * gifts.second.share);
  }
  restored = Math.min(restored, Math.max(0, run.maxHp - run.hp));
  if (run.hp > 0) run.hp += restored;
  return { force, taken, guard: quality, hpAfter: run.hp, ...(restored ? { restored } : {}) };
}

/** A small seeded random, so the forecast is the same number every time it is drawn. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const FORECAST_RUNS = 600;

/**
 * The forecast: the share of runs the automatic strategy survives with this loadout. Not a dice roll:
 * the trial is decided by how it goes, and a player who guards better than the strategy beats it.
 */
export function forecastOf(setup: TrialSetup, runs = FORECAST_RUNS): number {
  const rand = seeded(setup.realm * 7919 + 17);
  const gifts = setup.gifts ?? {};
  let survived = 0;
  for (let n = 0; n < runs; n++) {
    const run: RunLike = { ...rollRun(setup, rand), index: 0, hp: setup.maxHp, maxHp: setup.maxHp };
    let pills = setup.pills;
    let alive = true;
    for (; run.index < run.forces.length; run.index++) {
      if (autoWantsPill(run.hp, run.maxHp, run.forces[run.index], pills)) {
        pills--;
        run.hp = Math.min(run.maxHp, run.hp + run.maxHp * setup.pillShare);
      }
      land(run, setup.guard, setup.restore, gifts, autoGuard(rand));
      if (run.hp <= 0) {
        alive = false;
        break;
      }
    }
    if (alive) survived++;
  }
  return survived / runs;
}

export function trialForecast(g: GameContext, opts: Parameters<typeof trialSetup>[1] = {}): number {
  const setup = trialSetup(g, opts);
  return setup ? forecastOf(setup) : 0;
}

/** Spirit stones an attempt at a realm's trial spends. */
export function trialStones(realm: number): number {
  const def = bodyRealmDef(realm);
  return def ? trialStoneCost(def.qiRealm) : 0;
}

/** Why the trial cannot be faced now, or null. */
export function trialBlocker(state: GameState): string | null {
  const r = state.bodyRoad;
  const next = nextRoadRealm(state);
  if (!next) return 'Your body has walked the whole road';
  if (!next.open) return `${next.name} opens in a later update`;
  if (r.trial) return null;
  // A route under way on the Body road holds its next trial (roadmap stage 64, systems/routes.ts).
  const route = roadHeld(state, 'body');
  if (route) return heldText(route);
  if (r.stage < BODY_STAGES) return 'Temper all three stages first';
  if (state.player.realm < next.qiRealm) return `Needs ${realmTitle(next.qiRealm)}`;
  if (r.injurySec > 0) return 'Your injury has to heal first';
  if (next.rare && !r.absorbed && haveForCost(state, next.rare.itemId) < 1) {
    return `Needs ${theName(ITEMS[next.rare.itemId].name)}, won from ${theName(MONSTERS[next.rare.holder]?.name ?? 'king that holds it')}`;
  }
  const stones = trialStones(next.realm);
  if (state.spiritStones < stones) return `Needs ${amount(stones)} spirit stones`;
  if (state.combat) return 'Not in the middle of a fight';
  return null;
}

/** Choose the healing pill a trial brings, and how many. */
export function setTrialPills(g: GameContext, itemId: string | null, count: number): void {
  const r = g.state.bodyRoad;
  r.trialPill = itemId && TRIAL_PILL_SHARE[itemId] ? itemId : null;
  r.trialPills = r.trialPill ? Math.max(0, Math.min(TRIAL_PILLS_MAX, Math.floor(count))) : 0;
}

/**
 * Begin the trial: the stones are spent, the rare material absorbed (for the rest of this life), and
 * the impacts rolled. Played by hand, or left to the automatic strategy (`played` false runs it out).
 */
export function beginTrial(g: GameContext, played: boolean): boolean {
  const s = g.state;
  const r = s.bodyRoad;
  if (r.trial || trialBlocker(s)) return false;
  const setup = trialSetup(g);
  if (!setup) return false;
  const def = setup.def;
  spendStones(s, trialStones(def.realm), 'Body Road trials');
  if (def.rare && !r.absorbed) {
    payCost(s, def.rare.itemId, 1);
    r.absorbed = true;
    g.log(`You absorb ${theName(ITEMS[def.rare.itemId].name)}. Its strength stays in your ${def.part} for the rest of this life.`, 'realm');
  }
  r.attempts++;
  addStat(s, 'temperingTrials');
  // Rolled with the game's own random, so a trial cannot be drawn again by leaving it.
  const rolled = rollRun(setup, () => nextFloat(s.rng));
  r.trial = {
    realm: def.realm,
    ...rolled,
    index: 0,
    hp: setup.maxHp,
    maxHp: setup.maxHp,
    stance: activeStance(s),
    pill: setup.pill,
    pills: setup.pills,
    pillShare: setup.pillShare,
    guard: setup.guard,
    restore: setup.restore,
    gifts: setup.gifts,
    blows: [],
    played,
  };
  if (s.action?.type === 'temper') s.action = null;
  if (!played) runTrialOut(g);
  g.invalidate();
  return true;
}

function runOf(state: GameState): BodyTrialRun | null {
  return state.bodyRoad.trial;
}

/** The guard a run was begun with (older runs, from before release 2, work it out again). */
function runGuard(run: BodyTrialRun): { guard: { perfect: number; good: number }; restore: number } {
  if (run.guard) return { guard: run.guard, restore: run.restore ?? 0 };
  const kind = bodyRealmDef(run.realm)?.trial?.kind ?? 'grind';
  const st = run.stance ? stanceInTrial(run.stance, kind) : null;
  return { guard: st?.guard ?? PLAIN_GUARD, restore: st?.restore ?? 0 };
}

/** Take one of the pills brought, now. */
export function trialTakePill(g: GameContext): boolean {
  const s = g.state;
  const run = runOf(s);
  if (!run || run.pills <= 0 || !run.pill || run.hp >= run.maxHp) return false;
  if (!payCost(s, run.pill, 1)) {
    run.pills = 0;
    return false;
  }
  run.pills--;
  run.hp = Math.min(run.maxHp, run.hp + run.maxHp * (run.pillShare ?? TRIAL_PILL_SHARE[run.pill] ?? 0));
  return true;
}

/** The impact under way lands, met with a guard timed this well. */
export function trialGuard(g: GameContext, quality: GuardQuality): void {
  const s = g.state;
  const run = runOf(s);
  if (!run) return;
  const { guard, restore } = runGuard(run);
  const blow = land(run, guard, restore, run.gifts ?? {}, quality);
  run.blows.push(blow);
  // An impact guarded in a stance teaches it.
  if (blow.guard === 'perfect' || blow.guard === 'good') gainMastery(g, run.stance, MASTERY_XP_GUARD);
  run.index++;
  if (run.hp <= 0) endTrial(g, false);
  else if (run.index >= run.forces.length) endTrial(g, true);
}

/** The rest of the trial, run by the automatic strategy. */
export function runTrialOut(g: GameContext): void {
  const s = g.state;
  for (let guardRun = 0; runOf(s) && guardRun < 50; guardRun++) {
    const run = runOf(s)!;
    if (autoWantsPill(run.hp, run.maxHp, run.forces[run.index], run.pills)) trialTakePill(g);
    trialGuard(g, autoGuard(() => nextFloat(s.rng)));
  }
}

const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const COUNTS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/** What a failed trial says: what happened, and what would have helped. */
function failureLines(state: GameState, run: BodyTrialRun, def: BodyRealmDef): string[] {
  const k = run.blows.length - 1;
  const blow = run.blows[k];
  const before = blow.hpAfter + blow.taken;
  const lines = [
    k === 0 ? 'The first impact broke you.' : `You stood through the first ${COUNTS[k] ?? k} impact${k > 1 ? 's' : ''} of ${COUNTS[run.forces.length] ?? run.forces.length}.`,
    `The ${ORDINALS[k] ?? `${k + 1}th`} dealt ${amount(blow.taken)} with ${amount(before)} vitality left.`,
  ];
  const { guard } = runGuard(run);
  const quality = blow.guard === 'dodge' ? 'good' : blow.guard;
  if (quality === 'miss') lines.push(`A guard in time would have turned ${amount(blow.force * guard.good)} of it, a perfect one ${amount(blow.force * guard.perfect)}.`);
  const kind = def.trial!.kind;
  const suited = STANCES.find((x) => x.suits === kind)!;
  if (stancesOpen(state) && run.stance !== suited.id) {
    const q = quality === 'miss' ? 'good' : quality;
    const its = stanceInTrial(suited.id, kind, stanceLevel(state, suited.id));
    lines.push(`${suited.name} suits this trial: its ${q} guard would have absorbed ${amount(blow.force * its.guard[q])}.`);
  }
  if (run.pills > 0) lines.push(`You still had ${COUNTS[run.pills] ?? run.pills} pill${run.pills > 1 ? 's' : ''}: take one before the blow you cannot stand.`);
  else if (!run.pill) lines.push('Bring healing pills: each gives back a share of your vitality in the middle of the trial.');
  return lines;
}

function endTrial(g: GameContext, won: boolean): void {
  const s = g.state;
  const r = s.bodyRoad;
  const run = r.trial!;
  const def = bodyRealmDef(run.realm)!;
  r.trial = null;
  if (won) {
    r.realm = run.realm;
    r.stage = 0;
    r.progress = 0;
    r.bath = false;
    r.absorbed = false;
    r.attempts = 0;
    r.last = { realm: run.realm, won: true, lines: [`You stood through all ${COUNTS[run.forces.length] ?? run.forces.length} impacts with ${amount(run.hp)} vitality left.`, def.effect] };
    g.log(`✨ Your body reaches ${def.name}! ${def.effect}`, 'realm');
    raisePurity(g, PURITY_GAIN.trial, `the trial into ${def.name}`);
    g.invalidate();
    return;
  }
  // Failure keeps every stage's tempering, the bath and the absorbed material: only the body is hurt.
  // A physician's awakened blood diagnoses it as it happens, and it heals in half the time.
  const physician = hasAwakened(s, 'redDustPhysician') ? BLOODLINE_NUMBERS.physicianInjury : 1;
  r.injuryFullSec = r.injurySec = (def.injuryMin ?? 30) * 60 * physician;
  r.last = { realm: run.realm, won: false, lines: failureLines(s, run, def) };
  g.log(`The trial into ${def.name} breaks you. The stages you tempered hold; the injury needs time.`, 'danger');
  g.invalidate();
}

// ── Across lives ────────────────────────────────────────────────────────────────────────────────

/** Migration (save 124): one body realm for every two ranks your body had, up to Bone Forging, and never past what your qi realm opens. */
export function creditedBodyRealm(rank: number, qiRealm: number): number {
  const byQi = BODY_REALMS.filter((d) => d.open && d.qiRealm <= qiRealm).length;
  return Math.max(0, Math.min(Math.floor(rank / 2), MIGRATION_CAP, byQi));
}

/**
 * What the next life keeps of the road: the highest realm and the realms whose material was won; every
 * inheritance and the ones practised; each stance's mastery; the bloodline awakened (regained free at
 * Blood Refining); and a trait carried from birth when a child of the clan you are born into had it.
 */
export function roadLegacy(old: GameState): GameState['legacy']['bodyRoad'] {
  const prev = old.legacy.bodyRoad ?? { highest: 0, won: [], inheritances: [], practised: [], mastery: {}, bloodline: null, bornTrait: null, purity: {}, founded: null };
  // The purest this life took the blood it carried, kept for the next (stage 54).
  const carried = traitBloodline(old);
  const purity = { ...(prev.purity ?? {}) };
  if (carried) purity[carried] = Math.max(purity[carried] ?? 0, old.bodyRoad.purity ?? 0);
  const r = old.bodyRoad;
  const reached = Array.from({ length: r.realm }, (_, i) => i + 1).filter((n) => bodyRealmDef(n)?.rare);
  if (r.absorbed) reached.push(r.realm + 1);
  const childTraits = old.clan.founded ? old.clan.children.map((c) => c.trait).filter((t): t is string => !!t) : [];
  return {
    ...prev,
    highest: Math.max(prev.highest, r.realm),
    won: [...new Set([...prev.won, ...reached])].sort((a, b) => a - b),
    inheritances: prev.inheritances ?? [],
    practised: prev.practised ?? [],
    mastery: prev.mastery ?? {},
    bloodline: r.awakened && r.bloodline ? r.bloodline : (prev.bloodline ?? null),
    bornTrait: childTraits[0] ?? prev.bornTrait ?? null,
    purity,
    founded: prev.founded ?? null,
  };
}
