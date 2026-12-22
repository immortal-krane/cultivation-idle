import { marksOf, onceIn, owns } from './imprints';
import { ROADS_CAP, ROADS_POINTS } from '../../data/imprints';
import { declineKindness, noteKindDeed, offerKindness, offerRoad, settleKindness } from './carryVisits';
import { earnRescue } from './imprintLife';
import { noteDeclined, notePlace } from './carryRecords';
import { regionName } from './place';
import { KINDNESS_ID } from '../../data/carry';
import { PATHS } from '../../data/combat';
import { atUnity, knottedThread } from './daoAbilities';
import { daoOpen, DAOS, type DaoId } from '../../data/daos';
import { ITEMS } from '../../data/items';
import { MERCHANT_REALM_PRICE, MERCHANTS } from '../../data/merchants';
import {
  OPPORTUNITIES,
  OPPORTUNITY_BY_ID,
  OPPORTUNITY_CHANCE_PER_MIN,
  OPPORTUNITY_EXPIRE_MS,
  OPPORTUNITY_INBOX_MAX,
  type Check,
  type Choice,
  type OpportunitySource,
  type Outcome,
} from '../../data/opportunities';
import { RIVAL_BY_ID } from '../../data/rivals';
import { chance, randInt, weightedPick } from '../rng';
import { addStat, type GameContext, type GameState, type OpportunityInstance, earnStones, spendStones } from '../state';
import { playerStats } from '../stats';
import { addStability, addTurbulence, purityCap, triggerDeviation } from './circulation';
import { fatedDaoId, feedDaos, grantEpiphany, gainInsight, highestDaoLevel, highestOpenDaoPick } from './dao';
import { DAY_REAL_SEC } from '../../data/time';
import { addItem, haveAnyGrade, payAnyGrade } from './inventory';
import { addKarma } from './karma';
import { effectiveLuck, luckDraws, luckyRoll } from './luck';
import { changeRelation, duelOdds, duelRival, eligibleRivals } from './rivals';
import { COMPANION_BY_ID } from '../../data/companions';
import { fillPronouns } from '../../data/pronouns';
import { changeAffinity, dissolveBond, eligibleCompanions, gainBond, liftPartner, meetCompanion } from './companions';
import { nextFloat } from '../rng';
import { grantTreasure, rollTreasureFor, treasureDef } from './treasures';
import { gainTreasureLead } from './treasureLeads';
import { amount } from '../numText';
import { echoFill, echoWaiting, meetEcho, settleEcho } from './lifeEchoes';
import { teachHermitArt } from './roads';
import { witness } from './natures';
import { wallClock } from '../clock';
import { fateCandidates, forkDue, keepAppointment, offerFork } from './imprintFortune';

// Opportunities (机缘). See docs/SPEC.md (M1.5) §2 and docs/SPEC.md (M4) §3–4.

const STONE_SCALE = 4;
const INSIGHT_SCALE = 3;

export function opportunitySource(state: GameState): OpportunitySource | null {
  switch (state.action?.type) {
    case 'meditate':
    case 'nurtureSoul':
    case 'refineDantian':
    case 'contemplate':
    case 'temper':
    case 'tendWorld':
      return 'meditate';
    case 'skill':
      return 'explore';
    case 'combat':
    case 'dungeon':
    case 'invasion':
      return 'combat';
    default:
      return null;
  }
}

export function opportunityChancePerMin(g: GameContext): number {
  return OPPORTUNITY_CHANCE_PER_MIN * (effectiveLuck(g.state, g.mods()) / 50) * (1 + g.mods().opportunityChancePct / 100);
}

/** The engine rolls once a tick (tickOpportunities, 0.05 s steps), so a minute compounds per tick. */
const DISCOVERY_STEP_SEC = 0.05;

/** Chance of finding at least one encounter in a minute of eligible play: the per-tick rolls compounded. */
export function opportunityChanceAnyPerMin(g: GameContext): number {
  const perTick = Math.min(1, (opportunityChancePerMin(g) / 60) * DISCOVERY_STEP_SEC);
  return 1 - Math.pow(1 - perTick, 60 / DISCOVERY_STEP_SEC);
}

export interface OpportunityStatus {
  state: 'full' | 'ineligible' | 'active';
  /** Discovery rate per active minute (expected finds). */
  ratePerMin: number;
  /** Chance of at least one find in an active minute. */
  anyPerMin: number;
  note: string;
}

/** What discovery is doing right now, read only: never rolls or spends anything. */
export function opportunityStatus(g: GameContext): OpportunityStatus {
  const ratePerMin = opportunityChancePerMin(g);
  const anyPerMin = opportunityChanceAnyPerMin(g);
  if (g.state.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX) {
    return { state: 'full', ratePerMin, anyPerMin, note: 'Inbox full. Answer or dismiss one and discovery resumes.' };
  }
  if (!opportunitySource(g.state)) {
    return { state: 'ineligible', ratePerMin, anyPerMin, note: 'Not discovering now. It resumes when you meditate, temper, explore a skill or fight.' };
  }
  return { state: 'active', ratePerMin, anyPerMin, note: 'Discovering now.' };
}

/**
 * Catch-up for an encounter that has waited too long. Nothing changes until it has gone unmet for as
 * many finds as it would take on average (its share of the draw); past that its weight rises by
 * CATCH_UP_RISE for each further average wait, to at most CATCH_UP_CAP times. Only which encounter is
 * drawn changes, never how often one is found, and a rare one met on time stays rare.
 */
export const CATCH_UP_RISE = 2;
export const CATCH_UP_CAP = 5;

export function catchUpFactor(drought: number, share: number): number {
  const overdue = drought * share - 1;
  return overdue <= 0 ? 1 : Math.min(CATCH_UP_CAP, 1 + CATCH_UP_RISE * overdue);
}

export function discoverOpportunity(g: GameContext, source: OpportunitySource, now = wallClock()): boolean {
  const s = g.state;
  if (s.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX) return false;
  const present = new Set(s.opportunities.inbox.map((o) => o.id));
  const candidates = OPPORTUNITIES.filter(
    (o) =>
      !o.followUpOnly &&
      o.sources.includes(source) &&
      o.minRealm <= s.player.realm &&
      (!o.path || o.path === s.player.activePath) &&
      !present.has(o.id) &&
      (!o.rival || eligibleRivals(s, o.rival).length > 0) &&
      (!o.companion || eligibleCompanions(s, o.companion).length > 0) &&
      (!o.echo || echoWaiting(s, o.echo) !== null),
  );
  if (!candidates.length) return false;
  // An Appointment with Fate (Imprint Tree): the draw comes from the family asked of, when it can.
  const fate = fateCandidates(s, candidates);
  // The encounters written for your own band come first; the early ones still turn up, less often,
  // unless they are about the people in your life, who never stop mattering.
  const base = (o: (typeof candidates)[number]) => (o.minRealm < s.player.realm - 4 && !o.rival && !o.companion ? o.weight * 0.1 : o.weight);
  // One long unmet comes up more often the longer it waits (catchUpFactor): rare stays rare, never lost.
  const drought = (s.opportunities.drought ??= {});
  const pool = fate.list;
  const total = pool.reduce((sum, o) => sum + base(o), 0);
  const def = weightedPick(s.rng, pool, (o) => base(o) * catchUpFactor(drought[o.id] ?? 0, base(o) / total));
  for (const o of candidates) drought[o.id] = o === def ? 0 : (drought[o.id] ?? 0) + 1;
  if (fate.kept) {
    keepAppointment(s);
    g.log(`🌟 Fate keeps its appointment.`, 'info');
  }
  // Fork in the Road (Imprint Tree): the realm's first ordinary find is one of two, and you choose.
  if (forkDue(s, def)) {
    const others = pool.filter((o) => o !== def && forkDue(s, o));
    if (others.length) {
      const other = weightedPick(s.rng, others, (o) => base(o));
      offerFork(g, def, other);
      addStat(s, 'opportunitiesFound');
      return true;
    }
  }
  let rivalId: string | null = null;
  if (def.rival) {
    const rivals = eligibleRivals(s, def.rival);
    rivalId = rivals[randInt(s.rng, 0, rivals.length - 1)].id;
  }
  let companionId: string | null = null;
  if (def.companion) {
    const candidates = eligibleCompanions(s, def.companion);
    companionId = candidates[randInt(s.rng, 0, candidates.length - 1)].id;
  }
  const inst: OpportunityInstance = { uid: s.opportunities.nextUid++, id: def.id, foundAt: now, realm: s.player.realm, rivalId, companionId };
  // An echo of a past life: which one, and the words it fills in (systems/lifeEchoes.ts).
  const echo = def.echo ? echoWaiting(s, def.echo) : null;
  if (echo) {
    inst.echo = echo.uid;
    inst.fill = echoFill(echo);
  }
  s.opportunities.inbox.push(inst);
  addStat(s, 'opportunitiesFound');
  noteMet(s, def.id);
  g.log(`${def.icon} Opportunity: ${fillText(inst, def.title)}. It awaits your decision.`, 'loot');
  return true;
}

function noteMet(s: GameState, id: string): void {
  const rec = (s.opportunities.record[id] ??= { met: 0, chose: {} });
  rec.met++;
}

/** Encounters coming back whose time has come, while the inbox has room for them. */
export function arriveFollowUps(g: GameContext, now = wallClock()): void {
  const s = g.state;
  const due = s.opportunities.pending.filter((p) => p.dueSec <= s.time.worldSec);
  for (const p of due) {
    if (s.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX) return;
    s.opportunities.pending = s.opportunities.pending.filter((x) => x !== p);
    const def = OPPORTUNITY_BY_ID[p.id];
    if (!def) continue;
    const inst: OpportunityInstance = { uid: s.opportunities.nextUid++, id: def.id, foundAt: now, realm: p.realm, rivalId: p.rivalId ?? null, companionId: p.companionId ?? null };
    s.opportunities.inbox.push(inst);
    noteMet(s, def.id);
    g.log(`${def.icon} Someone from before: ${fillText(inst, def.title)}.`, 'loot');
  }
}

export function tickOpportunities(g: GameContext, dt: number): void {
  offerKindness(g);
  offerRoad(g);
  if (g.state.opportunities.pending.length) arriveFollowUps(g);
  const source = opportunitySource(g.state);
  if (!source || g.state.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX) return;
  if (chance(g.state.rng, (opportunityChancePerMin(g) / 60) * dt)) {
    discoverOpportunity(g, source);
    // Windfall.
    if (atUnity(g.state, 'fortune') && chance(g.state.rng, 0.1)) discoverOpportunity(g, source);
  }
}

export function expireOpportunities(g: GameContext, now: number): void {
  const inbox = g.state.opportunities.inbox;
  // A debt remembered waits for you (systems/carryVisits.ts): it is owed, not found.
  const kept = inbox.filter((o) => o.id === KINDNESS_ID || now - o.foundAt < OPPORTUNITY_EXPIRE_MS);
  if (kept.length < inbox.length) {
    g.state.opportunities.inbox = kept;
    g.log(`${inbox.length - kept.length === 1 ? 'An opportunity' : `${inbox.length - kept.length} opportunities`} slipped away while you hesitated.`, 'warning');
  }
}

/** Replaces {rival} and the {companion…} placeholders. */
export function fillText(inst: OpportunityInstance, text: string): string {
  const rival = inst.rivalId ? RIVAL_BY_ID[inst.rivalId] : undefined;
  const companion = inst.companionId ? COMPANION_BY_ID[inst.companionId] : undefined;
  let out = rival ? fillPronouns(text.replaceAll('{rival}', rival.name), 'r', rival.gender) : text;
  for (const [key, value] of Object.entries(inst.fill ?? {})) out = out.replaceAll(`{${key}}`, value);
  if (companion) {
    out = out
      .replaceAll('{companionMeet}', companion.meetText ?? `You cross paths with ${companion.name}, ${companion.title}.`)
      .replaceAll('{companionTitle}', companion.title)
      .replaceAll('{companion}', companion.name);
    out = fillPronouns(out, 'c', companion.gender);
  }
  return out;
}

/** Probability that a luck check passes at the given luck (see luckyRoll). */
export function luckCheckOdds(luck: number, difficulty: number): number {
  // As many draws as luckyRoll takes, between the steps too (the progression rework).
  const draws = luckDraws(luck);
  // A difficulty past 1 read as a negative chance (a secret realm's sneak, -16% on floor 21).
  const d = Math.max(0, Math.min(1, difficulty));
  return luck >= 50 ? 1 - Math.pow(d, draws) : Math.pow(1 - d, draws);
}

/**
 * How hard a luck check is for this cultivator. Fate asks more of the strong: each realm adds a
 * little, so a late-game cultivator with every lucky charm still meets real risk. And no amount of
 * luck makes a check certain: it always keeps at least a one-in-twenty chance to go wrong.
 */
export const CHECK_RISE_PER_REALM = 0.02;
export const CHECK_MAX_DIFFICULTY = 0.9;
export const LUCK_NEVER_SURE = 0.05;

export function checkDifficulty(base: number, realm: number, luck: number): number {
  const d = Math.min(CHECK_MAX_DIFFICULTY, base + realm * CHECK_RISE_PER_REALM);
  if (luck < 50) return d;
  const draws = luckDraws(luck);
  return Math.max(d, Math.pow(LUCK_NEVER_SURE, 1 / draws));
}

/** Luck a check rolls with, shared by the preview and the roll. The Weaver (Fate Unity) adds 10. */
export function checkLuck(g: GameContext): number {
  return effectiveLuck(g.state, g.mods()) + (atUnity(g.state, 'fate') ? 10 : 0);
}

/**
 * Roads Taken (Imprint Tree): an ordinary encounter resolved in any life passes its luck checks
 * ROADS_POINTS more often, never above ROADS_CAP (a check already above it stays as it is). Scripted,
 * carried and echoed encounters are not roads taken.
 */
export function roadsTaken(state: GameState, inst: OpportunityInstance | undefined): boolean {
  const def = inst && OPPORTUNITY_BY_ID[inst.id];
  return !!def && !def.followUpOnly && !def.carried && !inst.echo && owns(state, 'roadNotTaken') && !!state.legacy.marks?.faced?.includes(inst.id);
}
const roadOdds = (odds: number) => Math.max(odds, Math.min(ROADS_CAP, odds + ROADS_POINTS));

export function describeCheck(g: GameContext, check: Check, inst?: OpportunityInstance): { label: string; odds: number | null; met: boolean | null } {
  const s = g.state;
  switch (check.kind) {
    case 'luck': {
      const luck = checkLuck(g);
      const odds = luckCheckOdds(luck, checkDifficulty(check.difficulty, inst?.realm ?? s.player.realm, luck));
      return roadsTaken(s, inst) ? { label: 'Luck check (a road taken before)', odds: roadOdds(odds), met: null } : { label: 'Luck check', odds, met: null };
    }
    case 'daoHeart':
      return { label: `Dao Heart ${check.min}+`, odds: null, met: s.player.daoHeart >= check.min };
    case 'daoLevel':
      return { label: `Any Dao at level ${check.min}+`, odds: null, met: highestDaoLevel(s) >= check.min };
    case 'path':
      return { label: `Walking the ${PATHS[check.path].name} path`, odds: null, met: s.player.activePath === check.path };
    case 'duel': {
      const rival = inst?.rivalId ? RIVAL_BY_ID[inst.rivalId] : undefined;
      return { label: rival ? `Duel against ${rival.name}` : 'Duel', odds: rival ? duelOdds(g, rival.id) : null, met: null };
    }
  }
}

export function passes(g: GameContext, check: Check, inst: OpportunityInstance): boolean {
  const s = g.state;
  switch (check.kind) {
    case 'luck': {
      const luck = checkLuck(g);
      const difficulty = checkDifficulty(check.difficulty, inst.realm, luck);
      if (luckyRoll(s.rng, luck) >= difficulty) return true;
      if (!roadsTaken(s, inst)) return false;
      // A second chance, sized so the whole comes to the raised odds exactly.
      const odds = luckCheckOdds(luck, difficulty);
      return odds < 1 && chance(s.rng, (roadOdds(odds) - odds) / (1 - odds));
    }
    case 'daoHeart':
      return s.player.daoHeart >= check.min;
    case 'daoLevel':
      return highestDaoLevel(s) >= check.min;
    case 'path':
      return s.player.activePath === check.path;
    case 'duel':
      return inst.rivalId ? duelRival(g, inst.rivalId).won : false;
  }
}

/**
 * The most a stall may ask for goods it hands over, at a realm: the goods' worth at the dearest
 * travelling merchant's markup and realm rise (data/merchants.ts). Stones scale 4x a realm because
 * rewards do; an item's worth does not, so uncapped a tea cost a quadrillion at a late realm.
 */
export function itemPriceCeiling(items: { itemId: string; qty: number }[], realm: number): number {
  const worth = items.reduce((sum, it) => sum + (ITEMS[it.itemId]?.sellPrice ?? 0) * it.qty, 0);
  const markup = Math.max(...MERCHANTS.map((m) => m.markup));
  return Math.ceil(worth * markup * Math.pow(MERCHANT_REALM_PRICE, realm));
}

export function choiceCost(choice: Choice, realm: number): { stones: number; items: { itemId: string; qty: number }[]; hpPct: number } {
  let stones = (choice.cost?.stones ?? 0) * Math.pow(STONE_SCALE, realm);
  const bought = choice.success.items;
  // A choice that buys goods is priced by the goods, once the stone scale would pass what they are worth.
  if (stones > 0 && bought?.length) stones = Math.min(stones, itemPriceCeiling(bought, realm));
  return {
    stones,
    items: choice.cost?.items ?? [],
    hpPct: choice.cost?.hpPct ?? 0,
  };
}

export function canAfford(g: GameContext, choice: Choice, realm: number): { ok: boolean; reason?: string } {
  const s = g.state;
  const cost = choiceCost(choice, realm);
  if (s.spiritStones < cost.stones) return { ok: false, reason: `Needs ${amount(cost.stones)} spirit stones` };
  for (const it of cost.items) {
    // Any grade answers: a Masterwork Fireball Talisman was refused where a plain one was asked for
    // (Agralian, 2026-11-27). The plainest goes first, so the best are kept.
    if (haveAnyGrade(s, it.itemId) < it.qty) return { ok: false, reason: `Needs ${it.qty}× ${ITEMS[it.itemId].name}` };
  }
  if (cost.hpPct > 0 && s.player.hp <= playerStats(s, g.mods()).maxHp * cost.hpPct) return { ok: false, reason: 'Too wounded' };
  return { ok: true };
}

function applyOutcome(g: GameContext, outcome: Outcome, inst: OpportunityInstance): string[] {
  const s = g.state;
  const realm = inst.realm;
  const gained: string[] = [];
  if (outcome.stones) {
    // A fine or a loss can take what you have, never more.
    const stones = Math.max(-s.spiritStones, Math.round(outcome.stones * Math.pow(STONE_SCALE, realm)));
    earnStones(s, stones, 'Encounters');
    gained.push(stones >= 0 ? `💠 ${amount(stones)} spirit stones` : `💠 −${amount(-stones)} spirit stones`);
  }
  const give = (itemId: string, qty: number) => {
    addItem(s, itemId, qty);
    gained.push(`${ITEMS[itemId].icon} ${qty}× ${ITEMS[itemId].name}`);
  };
  for (const it of outcome.items ?? []) give(it.itemId, it.qty);
  if (outcome.lootTable?.length) {
    const pick = weightedPick(s.rng, outcome.lootTable, (e) => e.weight);
    give(pick.itemId, pick.qty);
  }
  // Resolved once, so an insight and an epiphany in the same outcome land on the same Dao.
  let fated: DaoId | null = null;
  let best: DaoId | null = null;
  // A Dao named by the encounter but not yet open to your realm (the cosmological Daos open at Earth
  // Immortal) teaches what it can to your best open Dao instead: Mostnongenericname was told of
  // insight into Heavenly Tribulation at Great Ascension, which the Dao could not take, and lost it.
  const daoFor = (target: DaoId | 'highest' | 'fated'): DaoId => {
    const id = target === 'highest' ? (best ??= highestOpenDaoPick(s)) : target === 'fated' ? (fated ??= fatedDaoId(s)) : target;
    return daoOpen(s.player.realm, id) ? id : (best ??= highestOpenDaoPick(s));
  };
  if (outcome.insight) {
    const dao = daoFor(outcome.insight.dao);
    const amount = outcome.insight.amount * Math.pow(INSIGHT_SCALE, realm);
    gainInsight(g, dao, amount);
    gained.push(`☯️ ${Math.round(amount)} insight (${DAOS[dao].name})`);
  }
  if (outcome.epiphany) {
    const dao = daoFor(outcome.epiphany);
    grantEpiphany(g, dao);
    gained.push(`✨ Epiphany (${DAOS[dao].name})`);
  }
  if (outcome.purity) {
    s.circulation.purity = Math.max(0, Math.min(purityCap(g), s.circulation.purity + outcome.purity));
    gained.push(`${outcome.purity > 0 ? '+' : ''}${outcome.purity} Qi Purity`);
  }
  if (outcome.stability) {
    addStability(g, outcome.stability);
    gained.push(`+${outcome.stability} stability`);
  }
  if (outcome.daoHeart) {
    s.player.daoHeart = Math.max(0, Math.min(100, s.player.daoHeart + outcome.daoHeart));
    gained.push(`${outcome.daoHeart > 0 ? '+' : ''}${outcome.daoHeart} Dao Heart`);
  }
  if (outcome.karma) {
    addKarma(g, outcome.karma, OPPORTUNITY_BY_ID[inst.id]?.title ?? 'An opportunity');
    witness(g, outcome.karma > 0 ? 'kind' : 'cruel', OPPORTUNITY_BY_ID[inst.id]?.title ?? 'An encounter');
    gained.push(`${outcome.karma > 0 ? '+' : ''}${outcome.karma} karma`);
  }
  const rival = inst.rivalId ? RIVAL_BY_ID[inst.rivalId] : undefined;
  if (rival && outcome.rivalRelation) {
    changeRelation(g, rival.id, outcome.rivalRelation);
    gained.push(`${outcome.rivalRelation > 0 ? '+' : ''}${outcome.rivalRelation} relationship with ${rival.name}`);
  }
  if (rival && outcome.rivalSetback) {
    s.rivals[rival.id].setback += outcome.rivalSetback;
    gained.push(`${rival.name}’s cultivation is set back`);
  }
  const companion = inst.companionId ? COMPANION_BY_ID[inst.companionId] : undefined;
  if (companion && outcome.meetCompanion) {
    meetCompanion(g, companion.id);
    gained.push(`🌸 Met ${companion.name}`);
  }
  if (companion && outcome.companionAffinity) {
    changeAffinity(g, companion.id, outcome.companionAffinity);
    gained.push(`${outcome.companionAffinity > 0 ? '+' : ''}${outcome.companionAffinity} affinity with ${companion.name}`);
  }
  if (outcome.distanceOthers) {
    for (const id of Object.keys(s.companions.affinity)) if (id !== s.companions.partner) changeAffinity(g, id, -outcome.distanceOthers);
    gained.push(`−${outcome.distanceOthers} affinity with everyone else`);
  }
  if (outcome.partnerBreakthrough) {
    const at = liftPartner(g);
    if (at) gained.push(`${COMPANION_BY_ID[s.companions.partner!]?.name ?? 'Your companion'} reaches ${at}`);
  }
  if (outcome.bond && s.companions.partner) {
    if (outcome.bond > 0) gainBond(g, outcome.bond);
    else s.companions.bond = Math.max(0, s.companions.bond + outcome.bond);
    gained.push(`${outcome.bond > 0 ? '+' : ''}${outcome.bond} bond`);
  }
  if (outcome.dissolveBond && s.companions.partner) {
    dissolveBond(g, 'Betrayal.');
    gained.push('💔 Dao vow broken');
  }
  if (outcome.turbulence) {
    addTurbulence(g, outcome.turbulence);
    gained.push(`+${outcome.turbulence} turbulence`);
  }
  if (outcome.damagePct) {
    const dmg = playerStats(s, g.mods()).maxHp * outcome.damagePct;
    s.player.hp = Math.max(1, s.player.hp - dmg);
    gained.push(`−${Math.round(dmg)} vitality`);
  }
  if (outcome.buff) {
    const b = outcome.buff;
    s.buffs = s.buffs.filter((x) => x.id !== b.id);
    s.buffs.push({ id: b.id, name: b.name, kind: b.kind, modifiers: b.modifiers, remainingSec: b.durationSec });
    gained.push(`${b.kind === 'injury' ? '⚠️' : '✨'} ${b.name}`);
    g.invalidate();
  }
  if (outcome.treasure) {
    const id = outcome.treasure === 'random' ? rollTreasureFor(s, () => nextFloat(s.rng)) : outcome.treasure;
    const inst = id ? grantTreasure(g, id, s.lastUpdate) : null;
    if (inst) gained.push(`${treasureDef(inst).icon} ${treasureDef(inst).name} (unsubdued)`);
  }
  if (outcome.deviation) {
    triggerDeviation(g, 'The encounter shakes your meridians.');
    gained.push('⚠️ Qi Deviation');
  }
  if (outcome.treasureLead) {
    const lead = gainTreasureLead(g);
    if (lead) gained.push(`🗺️ ${lead}`);
  }
  if (outcome.echo) gained.push(...meetEcho(g, outcome.echo, inst));
  if (outcome.hermit) gained.push(...teachHermitArt(g));
  if (outcome.followUp) {
    s.opportunities.pending.push({ id: outcome.followUp.id, dueSec: s.time.worldSec + outcome.followUp.hours * 3600, realm: inst.realm, rivalId: inst.rivalId, companionId: inst.companionId });
    gained.push('⏳ This is not the end of it');
  }
  return gained;
}

export interface OpportunityResult {
  title: string;
  success: boolean;
  text: string;
  gained: string[];
}

/** Most parts kept in a choice's remembered outcome, so the record stays one short line. */
const SUMMARY_PARTS = 4;

/** One short line for the record: what the choice cost, what it gave, and whether it went wrong. */
export function outcomeSummary(cost: ReturnType<typeof choiceCost>, gained: string[], success: boolean, checked: boolean): string {
  const paid: string[] = [];
  if (cost.stones > 0) paid.push(`💠 −${amount(cost.stones)} spirit stones`);
  for (const it of cost.items) paid.push(`−${it.qty}× ${ITEMS[it.itemId]?.name ?? it.itemId}`);
  if (cost.hpPct > 0) paid.push(`−${Math.round(cost.hpPct * 100)}% vitality`);
  const parts = [...paid, ...gained];
  const shown = parts.slice(0, SUMMARY_PARTS).join(', ') + (parts.length > SUMMARY_PARTS ? `, and ${parts.length - SUMMARY_PARTS} more` : '');
  if (checked && !success) return shown ? `it went wrong, ${shown}` : 'it went wrong';
  return shown || 'nothing came of it';
}

export function resolveOpportunity(g: GameContext, uid: number, choiceId: string): OpportunityResult | null {
  const s = g.state;
  const inst = s.opportunities.inbox.find((o) => o.uid === uid);
  const def = inst ? OPPORTUNITY_BY_ID[inst.id] : undefined;
  const choice = def?.choices.find((c) => c.id === choiceId);
  if (!inst || !def || !choice || !canAfford(g, choice, inst.realm).ok) return null;

  const cost = choiceCost(choice, inst.realm);
  spendStones(s, cost.stones, 'Encounters');
  for (const it of cost.items) payAnyGrade(s, it.itemId, it.qty);
  if (cost.hpPct) s.player.hp -= playerStats(s, g.mods()).maxHp * cost.hpPct;

  const success = choice.check ? passes(g, choice.check, inst) || knottedThread(g) : true;
  const outcome = success ? choice.success : (choice.failure ?? { text: 'Nothing comes of it.' });
  const gained = applyOutcome(g, outcome, inst);
  if (inst.id === 'partnerJealousy') s.companions.jealousDay = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  if (inst.id === KINDNESS_ID) gained.push(...settleKindness(g, choice.id));
  noteKindDeed(s, inst, choice.id, success);
  // Gentle Fate (Imprint Tree): a kindness to someone with a name earns a rescue.
  const kind = success && s.legacy.carry?.life.deeds?.find((d) => d.key === `${s.legacy.lives + 1}:${inst.uid}`);
  if (kind) earnRescue(g, kind.who);
  notePlace(s, inst.id, inst.uid, choice.id, success, regionName(s.map.regionId));
  settleEcho(s, inst.echo);
  // Roads Taken remembers every encounter resolved, in every life.
  marksOf(s).faced = onceIn(s.legacy.marks?.faced, inst.id);
  s.opportunities.inbox = s.opportunities.inbox.filter((o) => o.uid !== uid);
  addStat(s, 'opportunitiesResolved');
  const rec = (s.opportunities.record[def.id] ??= { met: 1, chose: {} });
  rec.chose[choice.id] = (rec.chose[choice.id] ?? 0) + 1;
  (rec.last ??= {})[choice.id] = outcomeSummary(cost, gained, success, !!choice.check);
  feedDaos(g, ['fortune', 'fate'], 60 * (1 + s.player.realm));
  const text = fillText(inst, outcome.text);
  g.log(`${def.icon} ${fillText(inst, def.title)}: ${text}`, success ? 'success' : 'warning');
  return { title: fillText(inst, def.title), success, text, gained };
}

export function dismissOpportunity(g: GameContext, uid: number): void {
  if (g.state.opportunities.inbox.some((o) => o.uid === uid && o.id === KINDNESS_ID)) declineKindness(g.state);
  const passed = g.state.opportunities.inbox.find((o) => o.uid === uid);
  if (passed) noteDeclined(g.state, passed.id);
  if (passed) notePlace(g.state, passed.id, passed.uid, 'pass', false, regionName(g.state.map.regionId));
  g.state.opportunities.inbox = g.state.opportunities.inbox.filter((o) => o.uid !== uid);
}
