import { YELLOW_SPRINGS_FAR_BANK } from './races';
import { seasonAmbushMult, weatherAmbushMult, floodDays } from './weather';
import { checkRumours, terrorSlain } from './wilds';
import { TERROR_SLAIN_AMBUSH_MULT } from '../../data/terrors';
import { spendStones } from '../state';
import { abilityValue, atUnity } from './daoAbilities';
import { MONSTERS, REGIONS } from '../../data/combat';
import { feedDaos } from './dao';
import { ambushChance, daysText, neighboursOf, REGION_MAP_BY_ID, roadDays, roadSupplies, HUNT_KILLS_PER_MINUTE, TELEPORT_KILLS_PER_ROAD, TELEPORT_MIN, TELEPORT_UNVISITED_MULT, type RegionMapDef } from '../../data/map';
import { realmTitle } from '../../data/realms';
import { DAY_REAL_SEC } from '../../data/time';
import { currentRegion, currentRegionId, isTravelling, regionName } from './place';
import { chance, randInt } from '../rng';
import { inSeclusion } from './seclusion';
import type { GameContext, GameState } from '../state';
import { addItem } from './inventory';
import { awareness } from './sense';
import { playerStats } from '../stats';
import { dropCord } from './blessing';
import { greetArrival, nothingDares } from './recognition';
import { notePeakArrival } from './peak';
import { meetPastLife } from './pastLifeMeeting';
import { amount } from '../numText';
import { witness } from './natures';

// The region map. See docs/SPEC.md (M15) §1.

// One definition of "where am I", in a leaf module that the storage ring can also reach. Re-exported
// here so that every page which already asks the map keeps working.
export { currentRegion, currentRegionId, isTravelling, regionName };

/** The day as a number with a fraction: a road at a higher realm ends partway through one. */
function dayNow(state: GameState): number {
  return state.time.worldSec / DAY_REAL_SEC;
}

/** Days still to walk, to a tenth of a day. */
export function travelDaysLeft(state: GameState): number {
  if (!isTravelling(state)) return 0;
  return Math.max(0, Math.ceil((state.map.arrivesOnDay - dayNow(state)) * 10) / 10);
}

/**
 * The length of the journey under way, fixed when you set out: a breakthrough on the road does not
 * rewrite how far you have come. A journey begun before this was kept is measured as it was.
 */
export function journeyDays(state: GameState): number {
  if (!isTravelling(state)) return 0;
  const from = state.map.departedOnDay;
  return from === undefined ? Math.max(travelDaysLeft(state), roadDaysTo(state, state.map.travellingTo!)) : Math.max(0, state.map.arrivesOnDay - from);
}

/** How long the road to a region takes you, at your realm (data/map.ts, roadDays). */
export function roadDaysTo(state: GameState, toId: string, fromId = currentRegionId(state)): number {
  const to = REGION_MAP_BY_ID[toId];
  if (!to) return 0;
  const days = roadDays(to.travelDays, state.player.realm) * (1 - abilityValue(state, 'wind') / 100);
  // Walking on Wind, over flood water too.
  if (days <= 1 && atUnity(state, 'wind')) return 0;
  // Spring floods on the river and marsh roads (roadmap stage 57).
  return days + floodDays(state, fromId, toId);
}

/** Where you can go from here in one leg. */
export function reachable(state: GameState): RegionMapDef[] {
  return neighboursOf(currentRegionId(state)).map((id) => REGION_MAP_BY_ID[id]).filter(Boolean);
}

export function travelBlocker(state: GameState, toId: string): string | null {
  const to = REGION_MAP_BY_ID[toId];
  if (!to) return 'There is no road there.';
  if (isTravelling(state)) return 'You are already on the road.';
  if (toId === currentRegionId(state)) return 'You are already here.';
  if (!neighboursOf(currentRegionId(state)).includes(toId)) {
    return `No road runs straight there from ${regionName(currentRegionId(state))}.`;
  }
  if (state.player.realm < to.realmReq) {
    return `The road there would kill you. It wants ${realmTitle(to.realmReq)}.`;
  }
  const cost = roadSupplies(roadDaysTo(state, toId));
  if (state.spiritStones < cost) return `Supplies for the road cost ${amount(cost)} spirit stones.`;
  // Behind a sealed door you meditate too, so the door is asked first: it used to be this check's
  // refusal of every action that kept a secluded cultivator off the road.
  if (inSeclusion(state)) return 'The door is sealed. Break seclusion first if this cannot wait.';
  if (!restingAction(state.action)) return 'Finish what you are doing first.';
  return null;
}

/**
 * Whether nothing you set going is lost by walking away: meditation, which is where the game leaves
 * you and what the road itself is walked in, or the default activity filling in (startIdle,
 * activityQueue.ts). The same check before seclusion and the immortal's road lets meditation through.
 * A fight, a craft or anything else you or the queue started is finished or stopped first.
 */
function restingAction(a: GameState['action']): boolean {
  return !a || a.type === 'meditate' || ('idle' in a && !!a.idle);
}

/** Set out. Travel takes real in-game days, and you cannot act while walking. */
export function travelTo(ctx: GameContext, toId: string): boolean {
  const s = ctx.state;
  if (travelBlocker(s, toId)) return false;
  const days = roadDaysTo(s, toId);
  const was = s.action;

  spendStones(s, roadSupplies(days), 'Travel');
  s.map.travellingTo = toId;
  // Exact, not rounded to the day: a road shortened by your realm ends partway through one.
  s.map.arrivesOnDay = dayNow(s) + days;
  s.map.departedOnDay = dayNow(s);
  // A cultivator circulates qi as they walk. The road used to stop everything, cultivation too, and
  // a few days on it is a quarter of an hour of play with nothing happening; a player said so.
  // Everything else still waits for the town at the end of it.
  // Meditation already under way goes on as it was, marks and all: a queue's hours of meditation keep
  // counting, and a queue waiting its turn still waits (it tries again on arrival, resumeAfterRoad).
  // The default activity, which the road allows only as meditation, is taken up again on arrival too.
  if (was?.type !== 'meditate') {
    s.action = was && 'idle' in was && was.idle ? { type: 'meditate', idle: true, ...(was.queued ? { queued: true } : {}) } : { type: 'meditate' };
  }
  ctx.log(`🗺️ You set out for ${regionName(toId)}. ${daysText(days)} on the road, circulating qi as you walk.`, 'info');
  ctx.invalidate();
  return true;
}

/** A way there over several roads: the stops in order (not counting where you stand), its days and its supplies. */
export interface Route {
  stops: string[];
  days: number;
  supplies: number;
}

/**
 * The quickest way to a place with no road straight there (a review, 2026-11-18): by days on the road
 * at your realm, through places you can survive. The last stop may still be beyond you; the road says
 * so when you get there. Null when there is no way at all.
 */
export function planRoute(state: GameState, toId: string, fromId = currentRegionId(state)): Route | null {
  if (!REGION_MAP_BY_ID[toId] || fromId === toId) return null;
  const best = new Map<string, number>([[fromId, 0]]);
  const came = new Map<string, string>();
  const open = new Set([fromId]);
  while (open.size) {
    let here = '';
    for (const id of open) if (!here || best.get(id)! < best.get(here)!) here = id;
    open.delete(here);
    if (here === toId) break;
    for (const nb of neighboursOf(here)) {
      const def = REGION_MAP_BY_ID[nb];
      if (!def) continue;
      // Only the destination may want more than your realm: a road through it would kill you.
      if (nb !== toId && state.player.realm < def.realmReq) continue;
      const d = best.get(here)! + roadDaysTo(state, nb, here);
      if (d < (best.get(nb) ?? Infinity)) {
        best.set(nb, d);
        came.set(nb, here);
        open.add(nb);
      }
    }
  }
  if (!came.has(toId)) return null;
  const stops: string[] = [];
  for (let at = toId; at !== fromId; at = came.get(at)!) stops.unshift(at);
  return { stops, days: best.get(toId)!, supplies: stops.reduce((n, id, i) => n + roadSupplies(roadDaysTo(state, id, i ? stops[i - 1] : fromId)), 0) };
}

// ── Teleportation arrays ─────────────────────────────────────────────

/** Roads between here and there, the fewest. */
export function roadsBetween(fromId: string, toId: string): number {
  if (fromId === toId) return 0;
  const seen = new Set([fromId]);
  let frontier = [fromId];
  for (let n = 1; frontier.length; n++) {
    const next: string[] = [];
    for (const id of frontier) {
      for (const nb of neighboursOf(id)) {
        if (nb === toId) return n;
        if (!seen.has(nb)) {
          seen.add(nb);
          next.push(nb);
        }
      }
    }
    frontier = next;
  }
  return Infinity;
}

const killWorth = new Map<number, number>();
/** What a kill at this realm pays in spirit stones, on average: the measure a teleport is priced in. */
export function stonesPerKill(realm: number): number {
  const hit = killWorth.get(realm);
  if (hit !== undefined) return hit;
  const at = Object.values(MONSTERS).filter((m) => m.realm === realm);
  const pool = at.length ? at : Object.values(MONSTERS).filter((m) => m.realm === Math.max(...Object.values(MONSTERS).map((x) => x.realm)));
  const worth = pool.reduce((sum, m) => sum + (m.spiritStones[0] + m.spiritStones[1]) / 2, 0) / pool.length;
  killWorth.set(realm, worth);
  return worth;
}

/** What the array asks to send you there from where you stand. */
export function teleportCost(state: GameState, toId: string): number {
  const roads = roadsBetween(currentRegionId(state), toId);
  if (!Number.isFinite(roads)) return Infinity;
  const far = state.map.visited.includes(toId) || atUnity(state, 'space') ? 1 : TELEPORT_UNVISITED_MULT;
  return Math.max(TELEPORT_MIN, Math.round(stonesPerKill(state.player.realm) * TELEPORT_KILLS_PER_ROAD * roads * far * (1 - abilityValue(state, 'space') / 100)));
}

/** What the array's price comes to in hunting at your own realm, in whole minutes (at least one). */
export function teleportMinutes(state: GameState, toId: string): number {
  const cost = teleportCost(state, toId);
  if (!Number.isFinite(cost)) return Infinity;
  return Math.max(1, Math.round(cost / (stonesPerKill(state.player.realm) * HUNT_KILLS_PER_MINUTE)));
}

export function teleportBlocker(state: GameState, toId: string): string | null {
  const to = REGION_MAP_BY_ID[toId];
  if (!to) return 'The array knows no such place.';
  if (isTravelling(state)) return 'You are on the road, nowhere near an array.';
  if (toId === currentRegionId(state)) return 'You are already here.';
  if (state.player.realm < to.realmReq) return `The far array would tear you apart. It wants ${realmTitle(to.realmReq)}.`;
  const cost = teleportCost(state, toId);
  if (state.spiritStones < cost) return `The array burns ${amount(cost)} spirit stones. You have ${amount(Math.floor(state.spiritStones))}.`;
  return null;
}

/**
 * Step onto the array and step off in another region. The array is a heartbeat, not a road, so
 * whatever you were doing carries on (a player who teleports a lot found it reset every time,
 * 2026-11-23). Only defending against an invasion stays behind: that fight is where you stood.
 */
export function teleportTo(ctx: GameContext, toId: string): boolean {
  const s = ctx.state;
  if (teleportBlocker(s, toId)) return false;
  const cost = teleportCost(s, toId);
  spendStones(s, cost, 'Travel');
  if (s.action?.type === 'invasion') {
    s.action = { type: 'meditate' };
    s.combat = null;
  }
  s.map.regionId = toId;
  const first = !s.map.visited.includes(toId);
  if (first) s.map.visited.push(toId);
  // Over the Yellow Springs to the far bank: how the Ghost Cultivator is found (systems/races.ts).
  if (toId === YELLOW_SPRINGS_FAR_BANK) s.stats.crossedYellowSprings = (s.stats.crossedYellowSprings ?? 0) + 1;
  notePeakArrival(ctx, toId);
  ctx.log(`🌀 The array blazes and folds the distance shut: you stand in ${regionName(toId)}. (−${amount(cost)} spirit stones)`, 'info');
  greetArrival(ctx, toId);
  meetPastLife(ctx, toId, first);
  ctx.invalidate();
  return true;
}

/**
 * Arrive, and pay whatever the road asked on the way. A wide spiritual sense is what stops an
 * ambush being a surprise, which is the second time that stat has earned its place.
 */
export function tickTravel(ctx: GameContext): void {
  const s = ctx.state;
  if (!isTravelling(s)) return;
  if (dayNow(s) < s.map.arrivesOnDay) return;

  const toId = s.map.travellingTo!;
  const to = REGION_MAP_BY_ID[toId];
  // Mist over the land you set out from hides you on the road; autumn storms stir more (roadmap stage 57).
  // A land whose terror is dead is quieter for the rest of the life (systems/wilds.ts).
  const fog = weatherAmbushMult(s) * seasonAmbushMult(s) * (terrorSlain(s, toId) ? TERROR_SLAIN_AMBUSH_MULT : 1);
  s.map.travellingTo = null;
  s.map.regionId = toId;
  dropCord(s);
  const first = !s.map.visited.includes(toId);
  if (first) s.map.visited.push(toId);
  // Over the Yellow Springs to the far bank: how the Ghost Cultivator is found (systems/races.ts).
  if (toId === YELLOW_SPRINGS_FAR_BANK) s.stats.crossedYellowSprings = (s.stats.crossedYellowSprings ?? 0) + 1;
  s.map.journeys++;
  notePeakArrival(ctx, toId);

  // Nothing on the roads of a land well below you dares it (systems/recognition.ts). The roll is
  // still made, so the dice fall the same either way.
  const struck = chance(s.rng, ambushChance(to.danger) * (1 - abilityValue(s, 'snow') / 100) * fog);
  if (struck && !nothingDares(s, toId)) {
    if (atUnity(s, 'snow') || chance(s.rng, awareness(s))) {
      s.map.ambushesAvoided++;
      ctx.log(`🗺️ Something waited for you on the road to ${to.id === toId ? regionName(toId) : toId}. You felt it first.`, 'success');
    } else {
      const stats = playerStats(s, ctx.mods());
      const damage = Math.round(stats.maxHp * (0.08 + to.danger * 0.04));
      s.player.hp = Math.max(1, s.player.hp - damage);
      s.map.ambushed++;
      ctx.log(`⚔️ You are ambushed on the road and lose ${damage.toLocaleString('en')} vitality.`, 'danger');
    }
  }

  ctx.log(`🗺️ You arrive at ${regionName(toId)}. ${to.atmosphere}`, 'realm');
  if (first) witness(ctx, 'wander', `Walked into ${regionName(toId)} for the first time`);
  greetArrival(ctx, toId);
  meetPastLife(ctx, toId, first);
  // Teahouse talk about this land is found true or not (systems/wilds.ts).
  checkRumours(ctx, toId);
  feedDaos(ctx, ['space', 'freedom'], 30 * (1 + s.player.realm));
  ctx.invalidate();
}

/**
 * Gathering here turns up what only grows here. Called when a gathering action completes, so the
 * map changes what a skill is worth rather than being a separate minigame.
 */
export function regionGatherBonus(ctx: GameContext): void {
  const s = ctx.state;
  if (isTravelling(s)) return;
  const region = currentRegion(s);
  // A native yield is occasional, not every swing, so it reads as a place rather than a faucet.
  if (!chance(s.rng, 0.12)) return;
  // An even pick from the game's own generator. The seed is a signed number, and reading it directly
  // went below zero half the time and fell back to the first native: three finds in four of it where
  // two things grow, two in three where three do.
  if (!region.natives.length) return;
  const pick = region.natives[randInt(s.rng, 0, region.natives.length - 1)];
  addItem(s, pick.itemId, pick.qty);
}

/** Only the monsters native to where you stand. The map decides what you can hunt. */
export function huntableHere(state: GameState): string[] {
  const region = REGIONS.find((r) => r.id === currentRegionId(state));
  return region?.monsters ?? [];
}
