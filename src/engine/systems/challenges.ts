import { MONSTERS } from '../../data/combat';
import { GEAR_TRAITS } from '../../data/gearAffixes';
import { ITEMS } from '../../data/items';
import { REALMS, realmTitle } from '../../data/realms';
import { DAY_REAL_SEC } from '../../data/time';
import type { MonsterDef } from '../../data/types';
import { coreOfRealm } from '../../data/highRealms';
import { earnStones, type GameContext, type GameState } from '../state';
import { elementMultiplier } from './combat';
import { addItem } from './inventory';
import { monsterDuelStats } from './quickFight';
import { duelOddsAgainst, playerDuelStats, simulateDuel, type DuelStats } from './rivals';
import { effectiveLuck } from './luck';

// The Proving Grounds (players, 2026-11-21): one optional elite for every cultivation realm, for the
// cultivator who has prepared. Each is its realm's first boss, made into a test: far tougher, and
// with an elemental guard that presses back on any strike that does not overcome its element, so the
// manual you carry, and an art of the right element, matter as much as raw numbers. A first clear
// gives a special crafting material (a trait's, data/gearAffixes.ts) and stones; after that it can be
// faced once a day for a smaller purse. Nothing on the road to the next realm asks for it.

/** How much tougher an elite is than the boss it is made from, and how hard its guard presses. */
export const ELITE_HP = 2.5;
export const ELITE_ATTACK = 1.4;
export const ELITE_GUARD = 0.3;
export const CHALLENGE_REALMS = 18;

/** The boss each realm's elite is made from: the realm's first (least) boss, or its least beast if it has none. */
export function eliteSource(realm: number): MonsterDef | null {
  const here = Object.values(MONSTERS).filter((m) => m.realm === realm);
  const bosses = here.filter((m) => m.boss);
  // The realm's first boss, the one an ordinary cultivator of the realm meets: its lords and its
  // secret realms' last floors are already the hard fights, and an elite of those was out of anyone's reach.
  return (bosses.length ? bosses : here).sort((a, b) => a.hp * a.attack - b.hp * b.attack)[0] ?? null;
}

/** The elite's duel numbers against you: the guard holds unless your strikes overcome its element. */
export function eliteStats(_state: GameState, realm: number, me?: DuelStats): DuelStats | null {
  const m = eliteSource(realm);
  if (!m) return null;
  const base = monsterDuelStats(m);
  const mine = me?.element ?? null;
  const broken = elementMultiplier(mine, m.element ?? null) > 1;
  return { ...base, maxHp: base.maxHp * ELITE_HP, attack: base.attack * ELITE_ATTACK, presses: broken ? 0 : ELITE_GUARD };
}

/** What a clear gives: the first, and each after (once a day). */
export function challengeReward(realm: number): { first: { itemId: string; qty: number }[]; again: { itemId: string; qty: number }[]; stones: number } {
  const trait = [...GEAR_TRAITS].filter((t) => t.realm <= Math.max(4, realm)).sort((a, b) => b.realm - a.realm)[0];
  const core = coreOfRealm(Math.max(2, realm));
  const stones = Math.round(100 * Math.pow(4.2, realm));
  return {
    first: [...(trait ? [{ itemId: trait.itemId, qty: 3 }] : []), { itemId: core, qty: 5 }],
    again: [{ itemId: core, qty: 2 }],
    stones,
  };
}

const today = (s: GameState) => Math.floor(s.time.worldSec / DAY_REAL_SEC);

export function challengeBlocker(state: GameState, realm: number): string | null {
  if (!eliteSource(realm)) return 'No elite stands at that realm.';
  if (state.player.realm < realm) return `Opens at ${realmTitle(realm)}.`;
  const rec = state.challenges?.[realm];
  if (rec?.day === today(state)) return 'Faced today. Again tomorrow.';
  return null;
}

/** Your odds now, from the same duel the fight uses. */
export function challengeOdds(g: GameContext, realm: number): number {
  const me = playerDuelStats(g);
  const them = eliteStats(g.state, realm, me);
  return them ? duelOddsAgainst(g, `elite:${realm}`, them, 120) : 0;
}

/** Face a realm's elite: a duel, once a day. Returns whether you won, or null if it could not be faced. */
export function faceChallenge(g: GameContext, realm: number): boolean | null {
  const s = g.state;
  if (challengeBlocker(s, realm)) return null;
  const me = playerDuelStats(g);
  const them = eliteStats(s, realm, me)!;
  const r = simulateDuel(s.rng, me, them, effectiveLuck(s, g.mods()));
  s.challenges ??= {};
  const rec = (s.challenges[realm] ??= { cleared: 0 });
  rec.day = today(s);
  const name = `the ${eliteSource(realm)!.name}, made elite`;
  if (!r.won) {
    g.log(`⚔️ Proving Grounds: ${name} holds. Prepare, and come back tomorrow.`, 'warning');
    return false;
  }
  const reward = challengeReward(realm);
  const items = rec.cleared === 0 ? reward.first : reward.again;
  for (const i of items) addItem(s, i.itemId, i.qty);
  const stones = rec.cleared === 0 ? reward.stones : Math.round(reward.stones / 4);
  earnStones(s, stones, 'Proving Grounds');
  rec.cleared++;
  g.log(`🏆 Proving Grounds: you overcome ${name}. ${items.map((i) => `${i.qty} ${ITEMS[i.itemId]?.name}`).join(', ')} and ${stones.toLocaleString()} spirit stones.`, 'success');
  g.invalidate();
  return true;
}

/** The realms whose elite can be faced now: reached, standing, and not yet faced today. */
export function readyChallenges(state: GameState): number[] {
  const out: number[] = [];
  for (let r = 0; r < Math.min(CHALLENGE_REALMS, state.player.realm + 1); r++) if (!challengeBlocker(state, r)) out.push(r);
  return out;
}

/**
 * Face every elite that can be faced today, lowest realm first (Agralian: one press instead of one
 * each, every day). Each is the same once-a-day duel as facing it alone.
 */
export function faceAllChallenges(g: GameContext): { faced: number; won: number } {
  let faced = 0;
  let won = 0;
  for (const r of readyChallenges(g.state)) {
    const result = faceChallenge(g, r);
    if (result === null) continue;
    faced++;
    if (result) won++;
  }
  if (faced > 1) g.log(`⚔️ Proving Grounds: ${faced} faced today, ${won} overcome.`, won === faced ? 'success' : 'info');
  return { faced, won };
}

export const challengeName = (realm: number) => `${REALMS[realm]?.name ?? 'Realm'}: ${eliteSource(realm)?.name ?? '—'}`;
