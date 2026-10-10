import { MONSTERS } from '../../data/combat';
import { turnDefeatAside } from './favours';
import { BURST, STRIKE_SEC } from '../../data/hunt';
import { ITEMS } from '../../data/items';
import { playerStats } from '../stats';
import { addStat, type GameContext, type GameState } from '../state';
import { blowAt, blowFrom, killExperience, killSpoils } from './combat';
import { currentRegionId, huntableHere, isTravelling, regionName } from './map';

/**
 * Hunting by hand (docs/SPEC.md (M19), M19.6; the grounds and the feel of the fight are
 * data/hunt.ts). The 3D world moves the monsters and says who is in reach; this rolls every blow by
 * the idle fight's own formula and pays every kill by the idle kill's own reward, so walking out to
 * hunt is the same hunt with your hands on it.
 *
 * What makes it worth doing by hand is not a better rate: a strike is as strong over a minute as
 * the idle fight's. It is that a monster's blow can be stepped away from.
 */

/** Why a monster cannot be hunted here, or null if it can. */
export function huntBlocker(state: GameState, monsterId: string): string | null {
  if (!MONSTERS[monsterId]) return 'There is nothing there.';
  if (isTravelling(state)) return 'You are on the road.';
  if (!huntableHere(state).includes(monsterId)) return `Nothing like that lives in ${regionName(currentRegionId(state))}.`;
  return null;
}

/** Qi a burst costs. */
export function burstCost(g: GameContext): number {
  return Math.ceil((playerStats(g.state, g.mods()).maxQi * BURST.qiPct) / 100);
}

export interface HandBlow {
  hit: boolean;
  amount: number;
  crit: boolean;
}

/**
 * Your blow. A strike comes every STRIKE_SEC and carries that share of an idle strike, so the two
 * are the same over a minute; a burst is BURST.mult strikes, paid for in qi. Returns null if it
 * could not be struck (nothing here like that; not enough qi for a burst).
 */
export function strike(g: GameContext, monsterId: string, burst = false): HandBlow | null {
  const s = g.state;
  if (huntBlocker(s, monsterId)) return null;
  const stats = playerStats(s, g.mods());
  if (burst) {
    const cost = burstCost(g);
    if (s.player.qi < cost) return null;
    s.player.qi -= cost;
  }
  const mult = (STRIKE_SEC / Math.max(STRIKE_SEC, stats.attackIntervalSec)) * (burst ? BURST.mult : 1);
  return blowAt(g, MONSTERS[monsterId], mult);
}

/**
 * Its blow, landing on you. At no health you are driven off: left on your feet with one point of
 * it, as a defeat in the idle fight leaves you, and whatever you were doing idle goes on.
 */
export function struck(g: GameContext, monsterId: string): (HandBlow & { fell: boolean }) | null {
  const s = g.state;
  if (huntBlocker(s, monsterId)) return null;
  const m = MONSTERS[monsterId];
  const r = blowFrom(g, m);
  if (r.hit) {
    s.player.hp -= r.amount;
    addStat(s, 'damageTaken', r.amount);
  }
  // The Widow of the Ash Gate holds the line once (systems/favours.ts).
  if (s.player.hp <= 0) turnDefeatAside(g);
  const fell = s.player.hp <= 0;
  if (fell) {
    s.player.hp = 1;
    addStat(s, 'huntDefeats');
    g.log(`${m.name} drives you off. You come to where you arrived, with nothing left in you.`, 'danger');
    g.invalidate();
  }
  return { ...r, fell };
}

/** A kill: the idle kill's experience and spoils. Returns what it left. */
export function kill(g: GameContext, monsterId: string): { stones: number; items: { itemId: string; qty: number }[] } | null {
  const s = g.state;
  if (huntBlocker(s, monsterId)) return null;
  const m = MONSTERS[monsterId];
  const stones = s.spiritStones;
  const before = { ...s.bank };
  killExperience(g, m);
  killSpoils(g, m);
  addStat(s, 'huntKills');
  addStat(s, `hunted_${monsterId}`);
  const items = Object.keys(s.bank)
    .map((itemId) => ({ itemId, qty: (s.bank[itemId] ?? 0) - (before[itemId] ?? 0) }))
    .filter((x) => x.qty > 0);
  const got = s.spiritStones - stones;
  g.log(`⚔️ You bring down ${m.name}: ${[`${got} spirit stones`, ...items.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`)].join(', ')}.`, 'loot');
  g.invalidate();
  return { stones: got, items };
}
