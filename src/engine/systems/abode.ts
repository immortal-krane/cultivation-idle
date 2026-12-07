import { masked } from './maskFace';
import { guardianTurns } from './imprintExtras';
import { buildingPurse, payBuilding } from './imprintFortune';
import {
  CAVE_HEAVEN_DENSITY,
  ABODE_LOCATION_BY_ID,
  ABODE_LOCATIONS,
  ARRAY_HOLD_PER_LEVEL,
  expansionCost,
  GUARD_HOLD_MAX,
  HOLD_CEILING,
  HOLD_FLOOR,
  MAX_EXPANSIONS,
  RAID_EVERY_SEC,
  RAID_LINGER_SEC,
  RAID_MIN_REALM,
  RAID_STACK_SHARE,
  RAID_STACKS_TAKEN,
  RAID_STONE_LOSS,
  RAID_WARNING_SEC,
  RAIDER_KINDS,
  ROOM_BY_ID,
  ROOMS,
  roomCapAt,
  roomUpgradeCost,
  type AbodeLocationDef,
  type RoomDef,
  type RoomId,
} from '../../data/abode';
import { ITEMS } from '../../data/items';
import { PUPPET_BY_ITEM } from '../../data/puppets';
import { realmTitle } from '../../data/realms';
import type { ItemQty, Modifier } from '../../data/types';
import { nextFloat, randInt, randRange } from '../rng';
import { addStat, type AbodeRaid, type GameContext, type GameState, type PersonalDiscipleState, spendStones } from '../state';
import { addItem, haveForCost, itemCount, payCost, removeItem } from './inventory';
import { effectiveLuck } from './luck';
import { isTravelling } from './place';
import { puppetPowerMult } from './puppets';
import { playerDuelStats, playerProgress, simulateDuel, statsAtProgress, type DuelStats } from './rivals';
import { amount } from '../numText';

// Cave abode. See docs/SPEC.md (M6) §1.

export function currentLocation(state: GameState): AbodeLocationDef {
  return ABODE_LOCATION_BY_ID[state.abode.location] ?? ABODE_LOCATIONS[0];
}

export function roomLevel(state: GameState, id: RoomId): number {
  return state.abode.rooms[id] ?? 0;
}

/** What the cave heaven multiplies every location's qi by (1 without one). */
export function caveHeavenDensity(state: GameState): number {
  return 1 + CAVE_HEAVEN_DENSITY * (state.immortal?.caveHeaven ?? 0);
}

export function qiDensity(state: GameState): number {
  // In a mask you cannot go home: the thin qi of an open hillside (systems/maskFace.ts).
  if (masked(state)) return ABODE_LOCATIONS[0].qiDensity;
  // A cave heaven (systems/immortal.ts) thickens the qi of the abode it grew from.
  return currentLocation(state).qiDensity * caveHeavenDensity(state);
}

export interface RoomUpgradeCheck {
  ok: boolean;
  reason?: string;
  cost: { stones: number; items: ItemQty[] } | null;
}

/** How high this room can go where you live, with the grounds as expanded as they are. */
export function roomCap(state: GameState, room: RoomDef): number {
  return roomCapAt(currentLocation(state), room, state.abode.expansions ?? 0);
}

export function roomUpgradeCheck(state: GameState, id: RoomId): RoomUpgradeCheck {
  const room = ROOM_BY_ID[id];
  const level = roomLevel(state, id);
  if (level >= room.maxLevel) return { ok: false, reason: 'Fully upgraded', cost: null };
  const cost = roomUpgradeCost(room, level + 1);
  const cap = roomCap(state, room);
  if (level >= cap) return { ok: false, reason: `Your abode's grounds limit this room to level ${cap}: move somewhere richer, or expand them`, cost };
  if (buildingPurse(state) < cost.stones) return { ok: false, reason: 'Not enough spirit stones', cost };
  const missing = cost.items.find((i) => haveForCost(state, i.itemId) < i.qty);
  if (missing) return { ok: false, reason: `Missing ${ITEMS[missing.itemId].name}`, cost };
  return { ok: true, cost };
}

export function upgradeRoom(g: GameContext, id: RoomId): boolean {
  const s = g.state;
  const check = roomUpgradeCheck(s, id);
  if (!check.ok || !check.cost) {
    if (check.reason) g.log(`Cannot expand the ${ROOM_BY_ID[id].name}: ${check.reason}.`, 'warning');
    return false;
  }
  payBuilding(s, check.cost.stones);
  for (const i of check.cost.items) payCost(s, i.itemId, i.qty);
  s.abode.rooms[id] = roomLevel(s, id) + 1;
  addStat(s, 'roomUpgrades');
  g.log(`Your ${ROOM_BY_ID[id].name} is expanded to level ${s.abode.rooms[id]}.`, 'success');
  g.invalidate();
  return true;
}

export function relocationCheck(state: GameState, locationId: string): { ok: boolean; reason?: string } {
  const loc = ABODE_LOCATION_BY_ID[locationId];
  const current = currentLocation(state);
  if (!loc) return { ok: false, reason: 'Unknown location' };
  if (ABODE_LOCATIONS.indexOf(loc) <= ABODE_LOCATIONS.indexOf(current)) return { ok: false, reason: 'You have already moved beyond this place' };
  if (state.player.realm < loc.realmReq) return { ok: false, reason: `Requires ${realmTitle(loc.realmReq)}` };
  if (state.spiritStones < loc.cost) return { ok: false, reason: 'Not enough spirit stones' };
  return { ok: true };
}

/** Moving carries every room with you, the rooms are carved anew at the better site. */
export function relocate(g: GameContext, locationId: string): boolean {
  const s = g.state;
  const check = relocationCheck(s, locationId);
  if (!check.ok) {
    g.log(`Cannot relocate: ${check.reason}.`, 'warning');
    return false;
  }
  const loc = ABODE_LOCATION_BY_ID[locationId];
  spendStones(s, loc.cost, 'Cave abode');
  s.abode.location = locationId;
  g.log(`You move your cave abode to ${loc.name}. The qi here is ×${loc.qiDensity} as dense.`, 'realm');
  g.invalidate();
  return true;
}

export function abodeModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  for (const room of ROOMS) {
    const level = roomLevel(state, room.id);
    if (level <= 0 || room.perLevel.length === 0) continue;
    out.push({ source: `${room.name} Lv ${level}`, modifiers: room.perLevel.map((m) => ({ key: m.key, value: m.value * level })) });
  }
  return out;
}

// ── Expanding the grounds (data/abode.ts) ────────────────────────────────────────────────────────

/** Why the grounds cannot be expanded now, or null. */
export function expansionBlocker(state: GameState): string | null {
  const done = state.abode.expansions ?? 0;
  if (done >= MAX_EXPANSIONS) return 'The grounds are as wide as they will go';
  if (buildingPurse(state) < expansionCost(done)) return 'Not enough spirit stones';
  return null;
}

export function expandGrounds(g: GameContext): boolean {
  const s = g.state;
  if (expansionBlocker(s)) return false;
  const done = s.abode.expansions ?? 0;
  payBuilding(s, expansionCost(done));
  s.abode.expansions = done + 1;
  g.log(`🏗️ Your abode's grounds are widened. Every room can go a level higher (${s.abode.expansions} of ${MAX_EXPANSIONS}).`, 'success');
  g.invalidate();
  return true;
}

// ── A disciple on guard, and raids ───────────────────────────────────────────────────────────────

/** The disciple set to guard the abode, if they are still yours. */
export function abodeGuard(state: GameState): PersonalDiscipleState | null {
  const uid = state.abode.guard;
  return uid === null || uid === undefined ? null : (state.lineage.disciples.find((d) => d.uid === uid) ?? null);
}

/** Set a personal disciple to guard the abode, or nobody. A disciple at your side cannot also hold the door. */
export function setAbodeGuard(g: GameContext, uid: number | null): boolean {
  const s = g.state;
  if (uid !== null && !s.lineage.disciples.some((d) => d.uid === uid)) return false;
  if (uid !== null && s.lineage.atSide === uid) s.lineage.atSide = null;
  s.abode.guard = uid;
  g.invalidate();
  return true;
}

/** What a disciple on guard adds to the door's hold: all of GUARD_HOLD_MAX at your own realm, less below it. */
export function guardHold(state: GameState): number {
  const d = abodeGuard(state);
  if (!d || state.lineage.atSide === d.uid) return 0;
  return GUARD_HOLD_MAX * Math.min(1, (d.realm + 1) / (state.player.realm + 1));
}

/** The chance the door holds a raid without you: the Guardian Array and the disciple on guard. */
export function holdChance(state: GameState): number {
  const raw = HOLD_FLOOR + roomLevel(state, 'guardianArray') * ARRAY_HOLD_PER_LEVEL + guardHold(state);
  return Math.max(HOLD_FLOOR, Math.min(HOLD_CEILING, raw));
}

/** Whether raids come to this abode yet: Foundation Establishment, and somewhere better than the first hollow. */
export function raidsBegun(state: GameState): boolean {
  return state.player.realm >= RAID_MIN_REALM && ABODE_LOCATIONS.indexOf(currentLocation(state)) >= 1;
}

export function raiderKind(raid: AbodeRaid) {
  return RAIDER_KINDS.find((k) => k.id === raid.kind) ?? RAIDER_KINDS[0];
}

/** The one leading the raid, as a fighter (rivals.ts): about your own rank, a little either side. */
export function raidLeaderStats(raid: AbodeRaid): DuelStats {
  return statsAtProgress(raid.progress, 1, null, raid.kind === 'demonic' ? 'qi' : 'physical', 'human');
}

const oddsCache = new Map<string, number>();

/** Your chance of driving the raid off in person, by the duel's own rules, a hundred and twenty times over. */
export function defendOdds(g: GameContext): number {
  const raid = g.state.abode.raid;
  if (!raid) return 0;
  return oddsAgainst(raid, playerDuelStats(g), effectiveLuck(g.state, g.mods()));
}

/** A fighter's chance against a raid's leader, by the duel's own rules, a hundred and twenty times over. */
export function oddsAgainst(raid: AbodeRaid, me: DuelStats, luck: number): number {
  const them = raidLeaderStats(raid);
  const key = [raid.progress, raid.kind, luck, me.maxHp, me.attack, me.accuracy, me.evasion, me.attackIntervalSec, me.arts ?? 0, me.element ?? '-'].map((v) => (typeof v === 'number' ? Math.round(v * 100) : v)).join('|');
  const hit = oddsCache.get(key);
  if (hit !== undefined) return hit;
  const rng = { seed: 0xab0de };
  let wins = 0;
  for (let i = 0; i < 120; i++) if (simulateDuel(rng, me, them, luck).won) wins++;
  if (oddsCache.size > 200) oddsCache.clear();
  oddsCache.set(key, wins / 120);
  return wins / 120;
}

/** Beast cores of your band, the spoils of a raid turned back. */
function raidSpoils(g: GameContext, qty: number): string {
  const r = g.state.player.realm;
  const tier = r <= 1 ? 1 : r <= 3 ? 2 : r <= 5 ? 3 : r <= 8 ? 4 : r <= 11 ? 5 : r <= 13 ? 6 : r <= 15 ? 7 : 8;
  const id = `beast_core_${tier}`;
  addItem(g.state, id, qty);
  return `${qty} ${ITEMS[id].name}`;
}

function scheduleNext(s: GameState): void {
  s.abode.nextRaidAt = s.time.worldSec + randRange(s.rng, RAID_EVERY_SEC[0], RAID_EVERY_SEC[1]);
}

function repelled(g: GameContext, text: string): void {
  const s = g.state;
  s.abode.raidsRepelled = (s.abode.raidsRepelled ?? 0) + 1;
  s.abode.lastRaid = text;
  s.abode.raid = null;
  scheduleNext(s);
  addStat(s, 'abodeRaidsRepelled');
  g.invalidate();
}

/** Raiders who were not stopped leave with a share of your stones and of a few stacks of materials. Never a room. */
function plundered(g: GameContext): void {
  const s = g.state;
  const raid = s.abode.raid!;
  const stones = Math.floor(s.spiritStones * RAID_STONE_LOSS);
  spendStones(s, stones, 'Cave abode');
  const stacks = Object.entries(s.bank).filter(([id, qty]) => qty >= 10 && ['material', 'herb', 'ore', 'wood'].includes(ITEMS[id]?.category ?? ''));
  const taken: string[] = [];
  for (let i = 0; i < RAID_STACKS_TAKEN && stacks.length; i++) {
    const [id, qty] = stacks.splice(randInt(s.rng, 0, stacks.length - 1), 1)[0];
    const n = Math.max(1, Math.floor(qty * RAID_STACK_SHARE));
    removeItem(s, id, n);
    taken.push(`${n} ${ITEMS[id].name}`);
  }
  const what = [stones > 0 ? `${amount(stones)} spirit stones` : null, ...taken].filter(Boolean).join(', ');
  const text = `The ${raiderKind(raid).party} left your abode with ${what || 'nothing worth the trouble'}. Your rooms stand as they were.`;
  g.log(`🏚️ ${text}`, 'warning');
  s.abode.raidsLost = (s.abode.raidsLost ?? 0) + 1;
  s.abode.lastRaid = text;
  s.abode.raid = null;
  scheduleNext(s);
  g.invalidate();
}

/** Raiders on the road, at the door, and inside: the abode's clock (called from the tick). */
export function tickAbode(g: GameContext): void {
  const s = g.state;
  const now = s.time.worldSec;
  if (!raidsBegun(s)) return;
  if (s.abode.nextRaidAt < 0) {
    scheduleNext(s);
    return;
  }
  const raid = s.abode.raid;
  if (!raid) {
    if (now < s.abode.nextRaidAt) return;
    const kind = RAIDER_KINDS[randInt(s.rng, 0, RAIDER_KINDS.length - 1)];
    s.abode.raid = { kind: kind.id, dueAt: now + RAID_WARNING_SEC, leavesAt: null, progress: Math.max(0, playerProgress(s) - 0.2 + nextFloat(s.rng) * 0.4) };
    g.log(`${kind.icon} ${kind.party[0].toUpperCase()}${kind.party.slice(1)} have been seen on the way to your cave abode. The door holds about ${Math.round(holdChance(s) * 100)}% of the time.`, 'warning');
    g.invalidate();
    return;
  }
  if (raid.leavesAt === null) {
    if (now < raid.dueAt) return;
    // Guardian at the Gate (Imprint Tree): the bonded beast turns the realm's first raid while you are secluded.
    const guardian = guardianTurns(g);
    if (guardian) {
      const text = `${guardian} stood at your door while you were sealed away, and the ${raiderKind(raid).party} turned back.`;
      g.log(`🐾 ${text}`, 'success');
      repelled(g, text);
      return;
    }
    if (nextFloat(s.rng) < holdChance(s)) {
      const got = raidSpoils(g, 2);
      const guard = abodeGuard(s);
      const text = `The ${raiderKind(raid).party} broke on your door${guard && guardHold(s) > 0 ? ` and on ${guard.name}` : ''}. They left behind ${got}.`;
      g.log(`🛡️ ${text}`, 'success');
      repelled(g, text);
      return;
    }
    raid.leavesAt = now + RAID_LINGER_SEC;
    g.log(`${raiderKind(raid).icon} The ${raiderKind(raid).party} are through your door and in your abode. Go home and drive them out, or they leave with what they can carry.`, 'danger');
    g.invalidate();
    return;
  }
  if (now >= raid.leavesAt && !answerRaid(g)) plundered(g);
}

// ── Who answers a raid you did not (Xie Yang, 2026-12-03) ────────────────────────────────────────
// "The ability to select a made, unassigned puppet or ourselves to answer the raid on our home without
// needing to actively answer it if we're not actively playing": at Grade 4 there are no disciples to
// set on guard. When raiders inside make to leave and nobody went home, the one you chose fights their
// leader by the same duel as going home in person. Going home yourself still pays better: a raid
// answered for you leaves what the door would have taken off them, half what you win in person.

/** The choice that means you answer it yourself. */
export const ANSWER_SELF = 'self';

/** Who answers a raid nobody went home for: ANSWER_SELF, a combat puppet's item id, or nobody. */
export function raidAnswerer(state: GameState): string | null {
  return state.abode.answer ?? null;
}

/** Combat puppets you could set to answer: made, in your ring, not beside you or in the workshop. */
export function answerPuppets(state: GameState): string[] {
  return Object.keys(state.bank).filter((id) => PUPPET_BY_ITEM[id]?.kind === 'combat' && itemCount(state, id) > 0);
}

/**
 * Set who answers: yourself, a combat puppet from your ring, or nobody. A puppet set here leaves the
 * ring, as one set beside you does, so it never also fights beside you; the one it replaces comes back.
 */
export function setRaidAnswerer(g: GameContext, choice: string | null): boolean {
  const s = g.state;
  const was = raidAnswerer(s);
  if (choice === was) return true;
  if (choice !== null && choice !== ANSWER_SELF) {
    const def = PUPPET_BY_ITEM[choice];
    if (!def || def.kind !== 'combat' || itemCount(s, choice) <= 0) return false;
    removeItem(s, choice, 1);
  }
  if (was && was !== ANSWER_SELF) addItem(s, was, 1);
  s.abode.answer = choice;
  g.invalidate();
  return true;
}

/**
 * A puppet as a fighter: your frame and footwork, which it was built to match, and its own share of
 * your blows (its combat power, as beside you in a hunt). None of your arts, element or luck.
 */
export function puppetDuelStats(g: GameContext, itemId: string): DuelStats | null {
  const def = PUPPET_BY_ITEM[itemId];
  if (!def || def.kind !== 'combat' || !def.combatPower) return null;
  const me = playerDuelStats(g);
  return {
    ...me,
    attack: me.attack * def.combatPower * puppetPowerMult(g.state),
    element: null,
    damageType: 'physical',
    mastered: undefined,
    mastery: undefined,
    presses: undefined,
    arts: undefined,
  };
}

/** The chance the one you chose drives a raid out, or null when nobody is chosen or there is no raid. */
export function answerOdds(g: GameContext): number | null {
  const s = g.state;
  const who = raidAnswerer(s);
  const raid = s.abode.raid;
  if (!who || !raid) return null;
  if (who === ANSWER_SELF) return defendOdds(g);
  const stats = puppetDuelStats(g, who);
  return stats ? oddsAgainst(raid, stats, 50) : 0;
}

/** Raiders making to leave and nobody went home: the one you chose answers. False when nobody did. */
function answerRaid(g: GameContext): boolean {
  const s = g.state;
  const raid = s.abode.raid!;
  const who = raidAnswerer(s);
  if (!who) return false;
  const kind = raiderKind(raid);
  const Leader = `${kind.leader[0].toUpperCase()}${kind.leader.slice(1)}`;
  if (who === ANSWER_SELF) {
    // Only the road keeps you from your own door, as it does when you go home by hand.
    if (isTravelling(s)) {
      g.log(`${kind.icon} You were on the road and could not get home to answer the ${kind.party}.`, 'warning');
      return false;
    }
    const result = simulateDuel(s.rng, playerDuelStats(g), raidLeaderStats(raid), effectiveLuck(s, g.mods()));
    addStat(s, result.won ? 'duelsWon' : 'duelsLost');
    if (!result.won) {
      g.log(`${kind.icon} You came home to the ${kind.party}, and ${kind.leader} threw you back.`, 'danger');
      return false;
    }
    const text = `You came home before the ${kind.party} could leave and drove them out. ${Leader} left behind ${raidSpoils(g, 2)}.`;
    g.log(`⚔️ ${text}`, 'success');
    repelled(g, text);
    return true;
  }
  const def = PUPPET_BY_ITEM[who];
  const stats = puppetDuelStats(g, who);
  if (!def || !stats) return false;
  if (!simulateDuel(s.rng, stats, raidLeaderStats(raid), 50).won) {
    g.log(`${kind.icon} Your ${def.name} met the ${kind.party}, and ${kind.leader} beat it down. It stands again, but they go with what they came for.`, 'danger');
    return false;
  }
  const text = `Your ${def.name} drove the ${kind.party} out of your abode. ${Leader} left behind ${raidSpoils(g, 2)}.`;
  g.log(`🛡️ ${text}`, 'success');
  repelled(g, text);
  return true;
}

/** Why you cannot go home and face the raiders now, or null. */
export function defendBlocker(state: GameState): string | null {
  const raid = state.abode.raid;
  if (!raid || raid.leavesAt === null) return 'Nobody is in your abode';
  return null;
}

/**
 * Go home and face the one leading them, by the duel's rules (rivals.ts). Win and they are driven
 * out, leaving more than the door would have taken off them; lose and they leave at once with their
 * plunder. One try: a raid is not a sparring partner.
 */
export function defendAbode(g: GameContext): boolean | null {
  const s = g.state;
  if (defendBlocker(s)) return null;
  const raid = s.abode.raid!;
  const result = simulateDuel(s.rng, playerDuelStats(g), raidLeaderStats(raid), effectiveLuck(s, g.mods()));
  addStat(s, result.won ? 'duelsWon' : 'duelsLost');
  if (result.won) {
    const got = raidSpoils(g, 4);
    const text = `You came home and drove the ${raiderKind(raid).party} out yourself. ${raiderKind(raid).leader[0].toUpperCase()}${raiderKind(raid).leader.slice(1)} left behind ${got}.`;
    g.log(`⚔️ ${text}`, 'success');
    repelled(g, text);
    return true;
  }
  g.log(`${raiderKind(raid).icon} ${raiderKind(raid).leader[0].toUpperCase()}${raiderKind(raid).leader.slice(1)} throws you back, and they go with what they came for.`, 'danger');
  plundered(g);
  return false;
}

/**
 * The room you can build up next (roadmap stage 52): the first you can afford now, else the one
 * closest to it and what it lacks. Null when every room is as high as it can go here.
 */
export function nextRoomUpgrade(state: GameState): { id: RoomId; ok: boolean; reason?: string } | null {
  let blocked: { id: RoomId; reason: string; stones: number } | null = null;
  for (const room of ROOMS) {
    const check = roomUpgradeCheck(state, room.id);
    if (check.ok) return { id: room.id, ok: true };
    if (!check.cost || check.reason === 'Fully upgraded' || roomLevel(state, room.id) >= roomCap(state, room)) continue;
    if (!blocked || check.cost.stones < blocked.stones) blocked = { id: room.id, reason: check.reason ?? '', stones: check.cost.stones };
  }
  return blocked ? { id: blocked.id, ok: false, reason: blocked.reason } : null;
}
