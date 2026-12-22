import { guardiansTurnPretender } from './imprintExtras';
import {
  AGE_ERAS,
  AGES,
  CORONATION_KILLS,
  HARMONY_INSIGHT_PER,
  INNER_COST_KILLS,
  INNER_FLOW,
  INNER_LAND_MAX,
  INNER_WORLD_REALM,
  KINGDOMS,
  OWN_TOWN_COST_KILLS,
  OWN_TOWN_MAX,
  OWN_TOWN_NAMES,
  OWN_TOWN_TAX_DAYS_MAX,
  OWN_TOWN_TAX_KILLS,
  PHASES,
  PRETENDER_ANSWER_DAYS,
  PRETENDER_EVERY_DAYS,
  PRETENDER_STRENGTH,
  THRONE_FIGHT_SEC,
  THRONE_GUARD,
  THRONE_TAX_KILLS,
  TOWN_TIERS,
  type AgeDef,
  type TownTierDef,
  type KingdomDef,
  type PhaseId,
} from '../../data/arcs';
import { ERA_YEARS } from '../../data/eras';
import { realmTitle } from '../../data/realms';
import { SETTLEMENT_BY_REGION } from '../../data/settlements';
import { DAY_REAL_SEC, YEAR_REAL_SEC } from '../../data/time';
import type { BonusLayer, Modifier } from '../../data/types';
import { amount, an } from '../numText';
import { randInt } from '../rng';
import { addStat, earnStones, freshArcs, spendStones, type ArcsState, type GameContext, type GameState } from '../state';
import { mirror } from './finds';
import { stonesPerKill } from './map';
import { daoLevel } from './dao';
import { ALL_DAO_ORDER } from '../../data/daos';
import { currentRegionId, isTravelling, regionName } from './place';
import { fightOdds, simulateFight } from './quickFight';
import { playerDuelStats } from './rivals';
import { landKillWorth } from './wilds';

/**
 * The long arcs (roadmap stage 57, Release 4; docs/STAGE-57-WORLD-PLAN.md): the age the world is in,
 * a mortal throne to take and hold, a town of your own, and the inner world.
 */

function arcs(state: GameState): ArcsState {
  state.arcs ??= freshArcs();
  return state.arcs;
}

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

// ── Ages ─────────────────────────────────────────────────

/** The age at this world time: four eras long, golden, waning, decline and recovering in turn. */
export function ageAt(worldSec: number): { age: AgeDef; leftSec: number; next: AgeDef } {
  const span = AGE_ERAS * ERA_YEARS * YEAR_REAL_SEC;
  const n = Math.floor(Math.max(0, worldSec) / span);
  return { age: AGES[n % AGES.length], leftSec: span - (Math.max(0, worldSec) % span), next: AGES[(n + 1) % AGES.length] };
}

export function currentAge(state: GameState): AgeDef {
  return ageAt(state.time.worldSec).age;
}

/** What the age adds to cultivation now (systems/cultivation.ts reads it with the era). */
export function ageCultivation(state: GameState): { pct: number; label: string } {
  const age = currentAge(state);
  return { pct: age.cultivationPct, label: age.name };
}

// ── A town of your own ───────────────────────────────────

/** What founding (level 1) or raising your town to the next level costs, in spirit stones. */
export function ownTownCost(state: GameState): number | null {
  const level = arcs(state).town?.level ?? 0;
  if (level >= OWN_TOWN_MAX) return null;
  return Math.round(stonesPerKill(state.player.realm) * OWN_TOWN_COST_KILLS * (level + 1) ** 2);
}

export function ownTownTaxPerDay(state: GameState): number {
  const level = arcs(state).town?.level ?? 0;
  return Math.round(stonesPerKill(state.player.realm) * OWN_TOWN_TAX_KILLS * level * townTier(level).taxMult * currentAge(state).taxMult);
}

/** The tier a town of this level stands in (data/arcs.ts, TOWN_TIERS). */
export function townTier(level: number): TownTierDef {
  return [...TOWN_TIERS].reverse().find((t) => level >= t.from) ?? TOWN_TIERS[0];
}

/** The tier the next level would begin, if it begins one. */
export function nextTownTier(state: GameState): TownTierDef | null {
  const next = (arcs(state).town?.level ?? 0) + 1;
  return TOWN_TIERS.find((t) => t.from === next && t.from > 1) ?? null;
}

/** Why a tier cannot be begun yet, or null: its realm and its Daos. */
export function tierGateBlocker(state: GameState, tier: TownTierDef): string | null {
  const need: string[] = [];
  if (state.player.realm < tier.realm) need.push(realmTitle(tier.realm));
  const have = ALL_DAO_ORDER.filter((id) => daoLevel(state, id) >= tier.daoLevel).length;
  if (have < tier.daos) need.push(tier.daos === 1 ? `a Dao at level ${tier.daoLevel}` : `${tier.daos} Daos at level ${tier.daoLevel} (you have ${have})`);
  return need.length ? `To become ${an(tier.name.replace(/^An? /, '').toLowerCase())}: ${need.join(' and ')}.` : null;
}

/** What the tiers your town has reached add to your totals (each kept by those above it). */
export function townTierSources(state: GameState): { source: string; modifiers: Modifier[]; layer: BonusLayer }[] {
  const level = arcs(state).town?.level ?? 0;
  // Your domain's tiers multiply the pile (the progression rework): a Kingdom's levies were +5% attack
  // in name and 0.4% on a late cultivator's pile.
  return TOWN_TIERS.filter((t) => t.modifiers.length && level >= t.from).map((t) => ({ source: t.id === 'world' ? 'A world of your own' : `Your ${t.name.toLowerCase()}'s ${t.gives.replace(/^its /, '')}`, modifiers: t.modifiers, layer: 'domain' as const }));
}

export function ownTownName(state: GameState): string {
  const level = arcs(state).town?.level ?? 0;
  return level ? OWN_TOWN_NAMES[Math.min(OWN_TOWN_NAMES.length, level) - 1] : '';
}

export function growTownBlocker(state: GameState): string | null {
  const cost = ownTownCost(state);
  if (cost === null) return 'It is a world of your own. There is nothing larger to become.';
  const tier = nextTownTier(state);
  const gate = tier && tierGateBlocker(state, tier);
  if (gate) return gate;
  if (state.spiritStones < cost) return `It costs ${amount(cost)} spirit stones.`;
  return null;
}

/** Found the town below your Cave Abode, or grow it a level. */
export function growTown(g: GameContext): boolean {
  const s = g.state;
  if (growTownBlocker(s)) return false;
  const cost = ownTownCost(s)!;
  spendStones(s, cost, 'Your town');
  const a = arcs(s);
  const founded = !a.town;
  a.town = { level: (a.town?.level ?? 0) + 1, taxDay: a.town?.taxDay ?? today(s) };
  const tier = townTier(a.town.level);
  const newTier = !founded && tier.from === a.town.level;
  g.log(
    founded
      ? '🏘️ You found a hamlet on the slope below your Cave Abode. A few families come for the qi, and stay for the quiet.'
      : newTier
        ? `🏯 What began as a hamlet below your cave is ${ownTownName(s)} now.`
        : `🏘️ Your town grows: it is ${ownTownName(s)} now.`,
    newTier ? 'realm' : 'success',
  );
  g.invalidate();
  return true;
}

// ── Mortal kingdoms ──────────────────────────────────────

export function kingdomOf(regionId: string): KingdomDef | null {
  return KINGDOMS.find((k) => k.lands.includes(regionId)) ?? null;
}

export function throneHeld(state: GameState): KingdomDef | null {
  const t = arcs(state).throne;
  return t ? (KINGDOMS.find((k) => k.id === t.kingdomId) ?? null) : null;
}

export function coronationCost(state: GameState): number {
  return Math.round(stonesPerKill(state.player.realm) * CORONATION_KILLS);
}

/** A throne's tribute follows the cultivator who holds it, like its crown's price, so it never falls behind your realm. */
export function throneTaxPerDay(state: GameState, k: KingdomDef): number {
  const worth = Math.max(landKillWorth(k.capital), stonesPerKill(state.player.realm));
  return Math.round(worth * THRONE_TAX_KILLS * currentAge(state).taxMult);
}

export function throneBlocker(state: GameState, k: KingdomDef): string | null {
  if (throneHeld(state)) return 'You already hold a throne. One kingdom is all a cultivator has time for.';
  if (isTravelling(state) || currentRegionId(state) !== k.capital) return `Its court sits in ${SETTLEMENT_BY_REGION[k.capital]?.name ?? regionName(k.capital)}.`;
  if (state.player.realm < k.realm) return `Its court will not kneel to less than ${realmTitle(k.realm)}.`;
  if (state.spiritStones < coronationCost(state)) return `A crown costs ${amount(coronationCost(state))} spirit stones.`;
  if (state.player.hp <= 1) return 'You are too hurt to face its guard.';
  return null;
}

/** Your odds against a kingdom's guard and against a pretender, from the vitality you have now. */
export function throneOdds(g: GameContext): { guard: number; pretender: number } {
  const me = playerDuelStats(g);
  return {
    guard: fightOdds(me, g.state.player.hp, mirror(me, THRONE_GUARD), THRONE_FIGHT_SEC, 30),
    pretender: fightOdds(me, g.state.player.hp, mirror(me, PRETENDER_STRENGTH), THRONE_FIGHT_SEC, 30),
  };
}

function nextPretender(g: GameContext): number {
  const [lo, hi] = PRETENDER_EVERY_DAYS;
  return today(g.state) + Math.round(randInt(g.state.rng, lo, hi) * currentAge(g.state).pretenderGap);
}

/** Take a kingdom's throne: pay for the crown, then beat its guard. Lose, and the crown's price is gone. */
export function claimThrone(g: GameContext, kingdomId: string): boolean {
  const s = g.state;
  const k = KINGDOMS.find((x) => x.id === kingdomId);
  if (!k || throneBlocker(s, k)) return false;
  spendStones(s, coronationCost(s), 'Thrones');
  const me = playerDuelStats(g);
  const r = simulateFight(s.rng, me, s.player.hp, mirror(me, THRONE_GUARD), mirror(me, THRONE_GUARD).maxHp, THRONE_FIGHT_SEC);
  s.player.hp = Math.max(1, Math.round(r.playerHp));
  if (!r.won) {
    g.log(`👑 ${k.ruler}’s guard meets you in the throne hall and throws you out of it. The crown you paid for is melted down.`, 'danger');
    g.invalidate();
    return false;
  }
  const a = arcs(s);
  a.throne = { kingdomId: k.id, sinceDay: today(s), taxDay: today(s) };
  a.pretender = null;
  a.nextPretenderDay = nextPretender(g);
  addStat(s, 'thronesTaken');
  g.log(`👑 ${k.ruler} kneels. ${k.name} is yours to hold, and pays ${amount(throneTaxPerDay(s, k))} spirit stones a day. Someone will want it back.`, 'success');
  g.invalidate();
  return true;
}

export function abdicate(g: GameContext): void {
  const a = arcs(g.state);
  const k = throneHeld(g.state);
  if (!k) return;
  a.throne = null;
  a.pretender = null;
  a.nextPretenderDay = -1;
  g.log(`👑 You set down the crown of ${k.name} and walk out of the hall. The court is relieved, and pretends not to be.`, 'info');
  g.invalidate();
}

/** Set or lift the standing order to answer a pretender yourself when the days run out. */
export function setAnswerAway(g: GameContext, on: boolean): void {
  const a = arcs(g.state);
  if (on) a.answerAway = true;
  else delete a.answerAway;
  g.invalidate();
}

export function answerBlocker(state: GameState): string | null {
  if (!arcs(state).pretender) return 'Nobody contests your throne.';
  if (state.player.hp <= 1) return 'You are too hurt to answer them.';
  return null;
}

/** Answer the pretender: beat them and the throne is still yours; lose, and it is theirs. */
export function answerPretender(g: GameContext): boolean {
  const s = g.state;
  const k = throneHeld(s);
  if (!k || answerBlocker(s)) return false;
  const me = playerDuelStats(g);
  const foe = mirror(me, PRETENDER_STRENGTH);
  const r = simulateFight(s.rng, me, s.player.hp, foe, foe.maxHp, THRONE_FIGHT_SEC);
  s.player.hp = Math.max(1, Math.round(r.playerHp));
  const a = arcs(s);
  a.pretender = null;
  if (r.won) {
    a.nextPretenderDay = nextPretender(g);
    addStat(s, 'pretendersBeaten');
    g.log(`👑 The pretender to ${k.name} kneels in the dust of the palace yard. Your throne is still yours.`, 'success');
  } else {
    a.throne = null;
    a.nextPretenderDay = -1;
    g.log(`👑 The pretender beats you in front of the whole court. ${k.name} has a new ruler, and it is not you.`, 'danger');
  }
  g.invalidate();
  return r.won;
}

// ── The inner world ──────────────────────────────────────

export function innerWorldOpen(state: GameState): boolean {
  return state.player.realm >= INNER_WORLD_REALM;
}

/** A land's strength: its own level and half of what feeds it in the generating cycle. */
export function innerStrength(state: GameState, phase: PhaseId): number {
  const inner = arcs(state).inner;
  const p = PHASES.find((x) => x.id === phase)!;
  return inner[phase] + INNER_FLOW * inner[p.from];
}

/** In harmony when every land is raised and none more than a level from the others. */
export function innerHarmony(state: GameState): number {
  const levels = PHASES.map((p) => arcs(state).inner[p.id]);
  const low = Math.min(...levels);
  return low >= 1 && Math.max(...levels) - low <= 1 ? low : 0;
}

export function innerCost(state: GameState, phase: PhaseId): number | null {
  const level = arcs(state).inner[phase];
  if (level >= INNER_LAND_MAX) return null;
  return Math.round(stonesPerKill(state.player.realm) * INNER_COST_KILLS * (level + 1) ** 2);
}

export function raiseBlocker(state: GameState, phase: PhaseId): string | null {
  if (!innerWorldOpen(state)) return `The world inside you opens at ${realmTitle(INNER_WORLD_REALM)}.`;
  if (!PHASES.some((p) => p.id === phase)) return 'No such land within you.';
  const cost = innerCost(state, phase);
  if (cost === null) return 'It is as deep as a land within you can grow.';
  if (state.spiritStones < cost) return `It costs ${amount(cost)} spirit stones.`;
  return null;
}

/** Pour stones' worth of qi into a land of the inner world, raising it a level. */
export function raiseInnerLand(g: GameContext, phase: PhaseId): boolean {
  const s = g.state;
  if (raiseBlocker(s, phase)) return false;
  spendStones(s, innerCost(s, phase)!, 'The inner world');
  arcs(s).inner[phase]++;
  const p = PHASES.find((x) => x.id === phase)!;
  g.log(`${p.icon} ${p.land} in the world inside you deepens to level ${arcs(s).inner[phase]}.`, 'success');
  g.invalidate();
  return true;
}

/** What a town of your own, a throne and the inner world add to your totals (modifiers.ts). */
export function arcSources(state: GameState): { source: string; modifiers: Modifier[]; layer?: BonusLayer }[] {
  const out: { source: string; modifiers: Modifier[]; layer?: BonusLayer }[] = [];
  if (!state.arcs) return out;
  out.push(...townTierSources(state));
  if (!innerWorldOpen(state)) return out;
  const mods = PHASES.map((p) => ({ key: p.key, value: Math.round(innerStrength(state, p.id) * p.per * 10) / 10 })).filter((m) => m.value > 0);
  const harmony = innerHarmony(state);
  if (harmony) mods.push({ key: 'insightPct', value: harmony * HARMONY_INSIGHT_PER });
  if (mods.length) out.push({ source: 'The world inside you', modifiers: mods });
  return out;
}

// ── Every tick ───────────────────────────────────────────

/** Taxes gathered as the days pass, and pretenders rising and, unanswered, taking the throne. */
export function tickArcs(g: GameContext): void {
  const s = g.state;
  const a = s.arcs;
  if (!a) return;
  const day = today(s);
  if (a.town && day > a.town.taxDay) {
    const days = Math.min(OWN_TOWN_TAX_DAYS_MAX, day - a.town.taxDay);
    a.town.taxDay = day;
    const tax = ownTownTaxPerDay(s) * days;
    if (tax > 0) earnStones(s, tax, 'Your town');
  }
  const k = throneHeld(s);
  if (!k || !a.throne) return;
  if (day > a.throne.taxDay) {
    const days = Math.min(OWN_TOWN_TAX_DAYS_MAX, day - a.throne.taxDay);
    a.throne.taxDay = day;
    const tax = throneTaxPerDay(s, k) * days;
    if (tax > 0) earnStones(s, tax, 'Thrones');
  }
  if (a.pretender && day > a.pretender.untilDay) {
    // The standing order: on the last day you answer them yourself, as you are, win or lose. A crown
    // was otherwise lost to every night's sleep (Xie Yang, 2026-12-05).
    if (a.answerAway && !answerBlocker(s)) {
      g.log(`👑 The days ran out, and by your standing order you answer the pretender to ${k.name} yourself.`, 'warning');
      answerPretender(g);
      return;
    }
    a.throne = null;
    a.pretender = null;
    a.nextPretenderDay = -1;
    g.log(`👑 Nobody answered the pretender to ${k.name}, so the court decided you had abdicated. They have a new ruler now.`, 'danger');
    g.invalidate();
    return;
  }
  if (!a.pretender && a.nextPretenderDay >= 0 && day >= a.nextPretenderDay) {
    // Guardian at the Gate (Imprint Tree): the beasts at your side may turn the pretender away.
    const guards = guardiansTurnPretender(g);
    if (guards) {
      a.nextPretenderDay = nextPretender(g);
      g.log(`🐾 A pretender raised a banner over ${k.name}, and ${guards.join(' and ')} met them at the gate. They did not come back.`, 'success');
      g.invalidate();
      return;
    }
    a.pretender = { untilDay: day + PRETENDER_ANSWER_DAYS };
    g.log(`👑 A pretender to the throne of ${k.name} has raised a banner. Answer them within ${PRETENDER_ANSWER_DAYS} days (the World page, under your town), or the throne is theirs.`, 'warning');
    g.invalidate();
  }
}
