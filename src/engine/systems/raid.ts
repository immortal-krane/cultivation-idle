import { BURST, STRIKE_SEC } from '../../data/hunt';
import { RAID_FIGHT_SEC } from '../../data/ownSect';
import { REALMS } from '../../data/realms';
import { ELDER_BY_ID } from '../../data/sectElders';
import type { BaseElement, DamageType, MonsterDef } from '../../data/types';
import { critMultOf, playerStats } from '../stats';
import { addStat, type GameContext, type GameState, type IncomingRaid } from '../state';
import { blowAt, blowFrom, damageReduction, hitChance, killExperience, killSpoils, realmSuppression } from './combat';
import { burstCost, handPace, type HandBlow } from './hunt';
import { settleRaid } from './ownSect';
import { amount } from '../numText';

/**
 * A raid met at the gate in person (Roadmap stage 3). A raiding party is sighted on the road and
 * reaches the gate a day later (systems/ownSect.ts). Walk your sect before then and you meet it:
 * its cultivators come up the road, and every one you cut down takes its share off the raid's
 * strength. When the fight is over (all of them down, you driven off, you gone, or its time up),
 * what is left of the raid meets the gate, and the gate holds or breaks as it always would.
 *
 * Its cultivators are sent to match you, whatever your rank and however you are armed, so the fight
 * is a fight at every rank and never a formality: each one takes about RAIDER_SEC of your own
 * strikes to cut down (the one leading them LEADER_SEC), and a blow of theirs that lands takes a
 * small share of your vitality, which several at once make worth stepping out of. What they carry
 * is what a monster of the rank carries: half of it for a disciple, twice it for the elder.
 */

/** Seconds of your own strikes a raider takes to cut down, and the one leading them. */
export const RAIDER_SEC = 15;
export const LEADER_SEC = 35;
/** The share of your vitality a blow of theirs takes when it lands, before luck. */
export const RAIDER_BITE = 0.025;
export const LEADER_BITE = 0.05;

const ARMS: { element: BaseElement; damageType: DamageType }[] = [
  { element: 'metal', damageType: 'physical' },
  { element: 'fire', damageType: 'qi' },
  { element: 'wood', damageType: 'physical' },
  { element: 'water', damageType: 'qi' },
];

const round = (n: number) => Math.max(1, Math.round(n));

/** Whether the raider at this place in the party is the one leading it. */
export function leadsRaid(raid: Pick<IncomingRaid, 'party'>, i: number): boolean {
  return i === raid.party - 1;
}

/**
 * The raider at place `i` in the party, as a fighter, measured against you as you stand: their
 * bulk from how hard you strike, their blows from how much you can take. The averages are the roll's
 * own (combat.ts) without its luck: three in ten of your strikes miss them, or crit; most of theirs
 * land.
 */
export function raiderDef(g: GameContext, raid: IncomingRaid, i: number): MonsterDef {
  const me = playerStats(g.state, g.mods());
  const p = REALMS[Math.min(raid.realm, REALMS.length - 1)].stats;
  const lead = leadsRaid(raid, i);
  const arms = ARMS[i % ARMS.length];
  const worth = lead ? 2 : 0.5;
  const defense = round(p.defense * 0.8);
  // You land about 85% of your strikes on them; they land about 70% of theirs on you.
  const evasion = round(me.accuracy * 0.3);
  const accuracy = round(Math.max(1, me.evasion) / 0.6);
  const strike =
    0.85 *
    me.attack *
    (STRIKE_SEC / Math.max(STRIKE_SEC, me.attackIntervalSec)) *
    (1 + (me.critChance / 100) * (critMultOf(me) - 1)) *
    realmSuppression(me.realm, raid.realm) *
    (1 - damageReduction(defense, raid.realm)) *
    hitChance(me.accuracy, evasion);
  const armour = (1 - damageReduction(me.defense[arms.damageType], me.realm, true)) * realmSuppression(raid.realm, me.realm);
  return {
    id: lead ? 'raidLeader' : 'sectRaider',
    name: lead ? (raid.leader && ELDER_BY_ID[raid.leader] ? `Elder ${ELDER_BY_ID[raid.leader].name}` : `Elder of the ${raid.from}`) : `Disciple of the ${raid.from}`,
    icon: '⚔️',
    realm: raid.realm,
    stage: lead ? 6 : 3,
    hp: round((strike / STRIKE_SEC) * (lead ? LEADER_SEC : RAIDER_SEC)),
    attack: round(((lead ? LEADER_BITE : RAIDER_BITE) * me.maxHp) / (0.85 * armour)),
    accuracy,
    evasion,
    defense,
    attackIntervalSec: lead ? 2.8 : 2.4,
    element: arms.element,
    damageType: arms.damageType,
    pathXp: round(p.hp * 0.9 * worth),
    spiritStones: [round(p.maxQi * 0.6 * worth), round(p.maxQi * 1.1 * worth)],
    loot: [],
    description: lead ? 'Leads the raid.' : 'Sent to take what your sect has.',
  };
}

/** The raid on the road now, if one is (met or not). */
export function raidOnRoad(state: GameState): IncomingRaid | null {
  return state.ownSect.founded ? state.ownSect.raid : null;
}

/** Seconds until the raid on the road reaches the gate (or, met, until the fight's time is up). */
export function raidSecondsLeft(state: GameState): number {
  const r = state.ownSect.raid;
  if (!r) return 0;
  return Math.max(0, (r.endsAt ?? r.dueAt) - state.time.worldSec);
}

/** The fight at the gate is on: met, and not yet over. */
function fighting(state: GameState): IncomingRaid | null {
  const r = raidOnRoad(state);
  return r && r.endsAt !== null ? r : null;
}

/** Whether raider `i` is there to strike or be struck by. */
function standing(raid: IncomingRaid, i: number): boolean {
  return Number.isInteger(i) && i >= 0 && i < raid.party && !raid.cut.includes(i);
}

/**
 * Go and meet the raid on the road: the fight begins, and has RAID_FIGHT_SEC to run. True if there
 * is a fight on (already met counts), false if there is no raid to meet.
 */
export function meetRaid(g: GameContext): boolean {
  const r = raidOnRoad(g.state);
  if (!r) return false;
  if (r.endsAt === null) {
    r.endsAt = g.state.time.worldSec + RAID_FIGHT_SEC;
    g.log(`You go down to the gate to meet the ${r.from}'s raiders.`, 'info');
    g.invalidate();
  }
  return true;
}

/** Raider `i` as a fighter, for an art aimed at them (null if they are not there to be struck). */
export function raidTarget(g: GameContext, i: number): MonsterDef | null {
  const r = fighting(g.state);
  return r && standing(r, i) ? raiderDef(g, r, i) : null;
}

/** Your blow at raider `i`, as a strike in the hunt is (systems/hunt.ts). Null if it cannot be struck. */
export function raidStrike(g: GameContext, i: number, burst = false): HandBlow | null {
  const s = g.state;
  const r = fighting(s);
  if (!r || !standing(r, i)) return null;
  const stats = playerStats(s, g.mods());
  if (burst) {
    const cost = burstCost(g);
    if (s.player.qi < cost) return null;
    s.player.qi -= cost;
  }
  const mult = (STRIKE_SEC / Math.max(STRIKE_SEC, stats.attackIntervalSec)) * (burst ? BURST.mult : 1);
  return blowAt(g, raiderDef(g, r, i), mult);
}

/**
 * Raider `i`'s blow, landing on you. At no health you are driven back from the gate, on your feet
 * with one point of it, and the gate meets what is left of the raid without you.
 */
export function raidStruck(g: GameContext, i: number): (HandBlow & { fell: boolean }) | null {
  const s = g.state;
  const r = fighting(s);
  if (!r || !standing(r, i)) return null;
  const b = blowFrom(g, raiderDef(g, r, i));
  if (b.hit) {
    s.player.hp -= b.amount;
    addStat(s, 'damageTaken', b.amount);
  }
  const fell = s.player.hp <= 0;
  if (fell) {
    s.player.hp = 1;
    addStat(s, 'raidDefeats');
    g.log(`The ${r.from}'s raiders drive you back from the gate. It meets the rest without you.`, 'danger');
    settleRaid(g, s.lastUpdate);
  }
  return { ...b, fell };
}

/**
 * Raider `i` is cut down: what a monster of the rank would give for it, and its share off the
 * raid. The last of them down ends the fight. Returns the stones it left, or null.
 */
export function cutDown(g: GameContext, i: number): { stones: number; left: number } | null {
  const s = g.state;
  const r = fighting(s);
  if (!r || !standing(r, i)) return null;
  const m = raiderDef(g, r, i);
  if (!handPace(g, m)) return null;
  const before = s.spiritStones;
  killExperience(g, m);
  killSpoils(g, m);
  addStat(s, 'raidersCut');
  r.cut.push(i);
  const stones = s.spiritStones - before;
  g.log(`⚔️ ${m.name} falls at your gate: ${amount(stones)} spirit stones.`, 'loot');
  if (r.cut.length >= r.party) settleRaid(g, s.lastUpdate);
  g.invalidate();
  return { stones, left: r.party - r.cut.length };
}

/** Walking away from the gate mid-fight: the gate meets what is left of the raid now. */
export function leaveRaid(g: GameContext): void {
  if (!fighting(g.state)) return;
  settleRaid(g, g.state.lastUpdate);
}
