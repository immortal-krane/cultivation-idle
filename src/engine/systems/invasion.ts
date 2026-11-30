import {
  FALLEN_H,
  INVASION_EVERY_H,
  INVASION_FIRST_H,
  INVASION_GATHERS_H,
  INVASION_KINDS,
  INVASION_LASTS_H,
  INVASION_MIN_HP,
  invasionForce,
  invasionPurse,
  type InvasionKind,
} from '../../data/invasions';
import { realmFightBlocker } from './secretRealm';
import { neighboursOf, REGION_MAP_BY_ID } from '../../data/map';
import { MONSTERS } from '../../data/combat';
import { SETTLEMENT_BY_ID, SETTLEMENTS } from '../../data/settlements';
import { nextFloat, randInt } from '../rng';
import { addStat, type GameContext, type GameState, earnStones } from '../state';
import { playerStats } from '../stats';
import { newCombatState, rollLoot } from './combat';
import { regionName } from './place';
import { currentAge } from './arcs';
import { amount } from '../numText';

// Invasions (data/invasions.ts): a town besieged now and then, held by fighting its line of
// invaders on the Combat page, or lost.

const H = 3_600_000;

function hoursFrom(state: GameState, [lo, hi]: [number, number]): number {
  // A golden age spaces them out, an age of decline brings them sooner (roadmap stage 57, systems/arcs.ts).
  return (lo + nextFloat(state.rng) * (hi - lo)) * H * currentAge(state).invasionGap;
}

/**
 * Whether invasions come at all yet: once you have been shown the Combat page and the World. Read
 * from the reveals you have seen rather than the unlock rules, which reach back into the fight code
 * this file is part of.
 */
export function invasionsOpen(state: GameState): boolean {
  const seen = state.tutorial.announced;
  return seen.includes('combat') && seen.includes('world');
}

/** Whether a town has fallen and is still shut. */
export function townFallen(state: GameState, townId: string, now = Date.now()): boolean {
  return (state.invasion?.fallen[townId] ?? 0) > now;
}

/**
 * Which town is struck: one whose region you could survive the road into, at or a little below
 * your realm, so the line at its gate is worth meeting. Never one already fallen or besieged.
 */
function pickTown(state: GameState, now: number): string | null {
  const realm = state.player.realm;
  const open = SETTLEMENTS.filter((t) => {
    const r = REGION_MAP_BY_ID[t.regionId];
    return r && r.realmReq <= realm && !townFallen(state, t.id, now) && invasionForce(t.regionId).length > 0;
  });
  if (!open.length) return null;
  const top = Math.max(...open.map((t) => REGION_MAP_BY_ID[t.regionId].realmReq));
  const near = open.filter((t) => REGION_MAP_BY_ID[t.regionId].realmReq >= top - 2);
  return near[randInt(state.rng, 0, near.length - 1)].id;
}

function fill(text: string, townId: string): string {
  const t = SETTLEMENT_BY_ID[townId];
  return text.replace(/\{town\}/g, t?.name ?? 'the town').replace(/\{region\}/g, t ? regionName(t.regionId) : 'the wilds');
}

/** Called from the tick, on real time: invaders arrive, a town falls, a fallen town is retaken. */
export function tickInvasion(g: GameContext, now = Date.now()): void {
  const s = g.state;
  const inv = s.invasion;
  if (!invasionsOpen(s)) return;

  for (const [townId, until] of Object.entries(inv.fallen)) {
    if (until <= now) {
      delete inv.fallen[townId];
      g.log(`${SETTLEMENT_BY_ID[townId]?.name ?? 'A town'} has been retaken, and its stalls are open again.`, 'info');
    }
  }

  if (inv.nextAt <= 0) {
    inv.nextAt = now + hoursFrom(s, INVASION_FIRST_H);
    return;
  }

  const a = inv.active;
  if (a && now >= a.endsAt) {
    // Still at the gate when the time ran out: the town falls, whoever was meant to hold it.
    if (s.action?.type === 'invasion') {
      s.action = { type: 'meditate' };
      s.combat = null;
    }
    inv.active = null;
    inv.fallen[a.townId] = now + FALLEN_H * H;
    inv.lost++;
    g.log(`${INVASION_KINDS[a.kind].icon} ${fill(INVASION_KINDS[a.kind].fell, a.townId)} Its stalls and its hall are shut for ${FALLEN_H} hours.`, 'danger');
    inv.nextAt = now + hoursFrom(s, INVASION_EVERY_H);
    g.invalidate();
    return;
  }

  // Seen gathering a road away before it marches (roadmap stage 57): which town, and from where.
  if (!a && !inv.coming && now < inv.nextAt && inv.nextAt - now <= INVASION_GATHERS_H * H) {
    const townId = pickTown(s, now);
    if (townId) {
      const kind: InvasionKind = nextFloat(s.rng) < currentAge(s).demonShare ? 'demons' : 'beasts';
      const near = neighboursOf(SETTLEMENT_BY_ID[townId].regionId);
      const from = near.length ? near[randInt(s.rng, 0, near.length - 1)] : SETTLEMENT_BY_ID[townId].regionId;
      inv.coming = { kind, townId, from };
      g.log(`${INVASION_KINDS[kind].icon} ${INVASION_KINDS[kind].name} gathers in ${regionName(from)}, marching on ${SETTLEMENT_BY_ID[townId].name}. It reaches the gates in about ${INVASION_GATHERS_H} hours.`, 'warning');
      g.invalidate();
    }
    return;
  }

  if (!a && now >= inv.nextAt) {
    const seen = inv.coming && !townFallen(s, inv.coming.townId, now) ? inv.coming : null;
    inv.coming = null;
    const townId = seen?.townId ?? pickTown(s, now);
    inv.nextAt = now + hoursFrom(s, INVASION_EVERY_H);
    if (!townId) return;
    const kind: InvasionKind = seen?.kind ?? (nextFloat(s.rng) < currentAge(s).demonShare ? 'demons' : 'beasts');
    const regionId = SETTLEMENT_BY_ID[townId].regionId;
    inv.active = { kind, townId, regionId, force: invasionForce(regionId), startedAt: now, endsAt: now + INVASION_LASTS_H * H };
    g.log(`${INVASION_KINDS[kind].icon} ${fill(INVASION_KINDS[kind].arrive, townId)} Meet them from the Combat page within ${INVASION_LASTS_H} hours, or the town falls.`, 'warning');
    g.invalidate();
  }
}

/** Why you cannot go out to meet the invaders now, or null. */
export function invasionBlocker(g: GameContext): string | null {
  const s = g.state;
  const a = s.invasion.active;
  if (!a) return 'No town is besieged.';
  if (s.action?.type === 'invasion') return 'You are already at the gate.';
  const inRealm = realmFightBlocker(s);
  if (inRealm) return inRealm;
  if (s.player.hp < playerStats(s, g.mods()).maxHp * INVASION_MIN_HP) return 'Recover at least half your vitality before you go out to meet them.';
  return null;
}

/** Go out and meet the line: the fight runs as a dungeon does, one invader after another. */
export function defendTown(g: GameContext): boolean {
  const s = g.state;
  const a = s.invasion.active;
  if (!a || invasionBlocker(g)) return false;
  s.action = { type: 'invasion', index: 0 };
  s.combat = newCombatState(a.force[0]);
  g.log(`You go out to meet ${INVASION_KINDS[a.kind].name.toLowerCase()} at ${SETTLEMENT_BY_ID[a.townId]?.name}.`, 'info');
  return true;
}

/** The leader is down: the town is held, and pays. */
export function invasionHeld(g: GameContext): void {
  const s = g.state;
  const inv = s.invasion;
  const a = inv.active;
  if (!a) return;
  const purse = invasionPurse(a.force);
  earnStones(s, purse, 'Invasions');
  // The leader's own spoils, twice over and half again as likely: the town's thanks are mostly what
  // it carried. Rolled as every kill is, so luck and loot chance count here too.
  const leader = MONSTERS[a.force[a.force.length - 1]];
  if (leader) {
    const richer = leader.loot.map((l) => ({ ...l, chance: Math.min(1, l.chance * 1.5) }));
    for (let i = 0; i < 2; i++) rollLoot(g, richer, leader.name);
  }
  inv.repelled++;
  addStat(s, 'invasionsRepelled');
  inv.active = null;
  g.log(
    `${INVASION_KINDS[a.kind].icon} ${fill(INVASION_KINDS[a.kind].held, a.townId)} The town pays ${amount(purse)} spirit stones, and the leader’s spoils are yours.`,
    'success',
  );
  s.action = { type: 'meditate' };
  s.combat = null;
  g.invalidate();
}
