import { COMPANION_BY_ID } from '../data/companions';
import { SECRETS } from '../data/explore';
import { RIVALS } from '../data/rivals';
import { SECT_BY_ID } from '../data/sects';
import { eldersOf } from '../data/sectElders';
import type { DiscipleState, GameState } from '../engine/state';
import { discipleSays } from '../engine/systems/sectLife';
import type { VenueKind } from '../data/settlements';
import { inside } from './controller';
import { BUILD_SCALE, DRILL_SPOTS, HOME_RADIUS, piece, SECT_STYLE, TOWN_RADIUS, type Piece, type Site } from './site';
import { CAST_LINES, DISCIPLE_LINES, GUARD_LINES, KEEPER_LINES, TOWN_LINES } from './talk';
import { alongSegment, heightAt, slopeAt, WALK_RADIUS } from './terrain';

/**
 * Who is in each region, and where (docs/SPEC.md (M19), M19.4).
 *
 * Pure, like the layout it stands in: the scene draws and animates what this says, the heads-up
 * display offers a conversation with whoever you are standing by, and the tests check everybody
 * stands somewhere they can be reached.
 *
 * - **The cast.** Each rival stands in the courtyard of their sect. Each wanderer lives in one region,
 *   at the kind of spot their meeting hint describes: the ferryman at the marsh's edge with his boat,
 *   the harbour ledger at the end of the pier, the ice-walker on the snowy heights, the stone reader
 *   at the fallen god's skull. Walking there is how you meet them.
 * - **Keepers**, one at each venue's door (or behind the market's stalls).
 * - **Townsfolk**, some walking the street and some standing at the market, talking about the
 *   place, and now and then about who else can be found in it.
 * - **Disciples** practising in each sect's courtyard, and guards at a city's gates.
 */

export type NpcKind = 'cast' | 'keeper' | 'townsfolk' | 'disciple' | 'guard' | 'elder';

export interface Look {
  robe: string;
  trim: string;
  hair: string;
  gender: 'male' | 'female';
  /** A wide straw hat: the ferryman, a porter. */
  hat?: boolean;
  /** Taller or shorter than most. */
  height?: number;
}

export interface Npc {
  id: string;
  kind: NpcKind;
  name: string;
  /** The cast: their id in src/data/companions.ts. */
  castId?: string;
  /** A keeper: the venue they keep. */
  venue?: VenueKind;
  x: number;
  z: number;
  facing: number;
  /** Somebody who walks: back and forth along these points, pausing at each end. */
  route?: { x: number; z: number }[];
  /** A disciple drilling forms: swings as they stand. */
  drilling?: boolean;
  look: Look;
  /** Which of the townsfolk models draws them (art/models/townsfolk/<id>.glb), once it is made. */
  model?: TownsfolkModel;
  /**
   * When they are about, in the hours of the day: from the first hour up to the second (a second
   * below the first runs past midnight). Unset: always, as the cast, the keepers and the guards are.
   */
  hours?: [number, number];
  lines: string[];
}

/** Whether somebody is about at this hour of the day (0 to 24). */
export function presentAt(npc: Pick<Npc, 'hours'>, hour: number): boolean {
  if (!npc.hours) return true;
  const [from, to] = npc.hours;
  return from < to ? hour >= from && hour < to : hour >= from || hour < to;
}

/**
 * What somebody standing still is doing, as a clip their model carries (scripts/blender/motions:
 * Quaternius' Universal Animation Library, CC0, put on every townsfolk and cast model). Null: their
 * own standing clip, as before (guards at their post, disciples between forms, anyone walking).
 *
 * Whoever you walk up to talks with you, hands and all. A keeper waits at their post and now and
 * then reaches for their goods; the auctioneer keeps calling bids; about half the townsfolk standing
 * at the market are chatting, the rest wait. `key` changes when a one-off motion begins again, so it
 * plays from its start; each person's day is set apart from the others' by where it starts.
 */
export const ONE_OFF: Record<string, number> = { Use: 2, Lift: 0.83 };

/** Who walks the slow, upright walk of age or office: the old, the monk, the scholar, the elder. */
const STROLLERS = new Set<string>(['oldMan', 'oldWoman', 'monk', 'scholar', 'sectElder']);

/**
 * What a townsperson standing at their spot works at, by trade (2026-12-09): the washerwoman kneels at
 * her washing, the farmer and the fisherman crouch to their work, the porter lifts and pushes his
 * loads, the child plays. Each is a round: the work, then a while just standing.
 */
const TRADE: Partial<Record<string, { round: number; work: [clip: string, sec: number][] }>> = {
  washerwoman: { round: 16, work: [['Kneel', 12]] },
  farmer: { round: 18, work: [['Crouch', 9], ['Lift', 0.83]] },
  fisherman: { round: 20, work: [['Crouch', 14]] },
  porter: { round: 15, work: [['Lift', 0.83], ['Push', 6]] },
  child: { round: 14, work: [['Dance', 8]] },
};

export function stanceFor(npc: Pick<Npc, 'id' | 'kind' | 'venue' | 'route'> & { model?: string }, seconds: number, attending: boolean, moving: boolean): { clip: string; key: string } | null {
  if (moving) return npc.kind === 'townsfolk' && npc.model && STROLLERS.has(npc.model) ? { clip: 'Stroll', key: 'stroll' } : null;
  if (attending) return { clip: 'Talk', key: 'attending' };
  // Guards keep their post, and disciples their forms (PeopleScene draws the drill), but talk back.
  if (npc.kind === 'disciple' || npc.kind === 'guard') return null;
  let h = 0;
  for (const c of npc.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const t = seconds + (h % 97);
  if (npc.kind === 'keeper') {
    if (npc.venue === 'auction') return { clip: 'Talk', key: 'calling' };
    // Fourteen seconds a round: waiting, then a reach for the goods.
    const round = Math.floor(t / 14);
    return t - round * 14 < 12 ? { clip: 'Wait', key: 'wait' } : { clip: 'Use', key: `use${round}` };
  }
  const trade = npc.kind === 'townsfolk' && !npc.route && npc.model ? TRADE[npc.model] : undefined;
  if (trade) {
    const round = Math.floor(t / trade.round);
    let at = t - round * trade.round;
    for (const [clip, sec] of trade.work) {
      if (at < sec) return { clip, key: ONE_OFF[clip] ? `${clip}${round}` : clip };
      at -= sec;
    }
    return { clip: 'Wait', key: 'wait' };
  }
  if (npc.kind === 'townsfolk' && !npc.route && h % 2 === 0) {
    // Chatting for a while, then a pause.
    return t % 20 < 13 ? { clip: 'Talk', key: 'chat' } : { clip: 'Wait', key: 'wait' };
  }
  return { clip: 'Wait', key: 'wait' };
}

/**
 * Who F talks to when you are also at a door: whoever you are by, unless they are only passing (a
 * townsperson walking their lane), when the door comes first. Otherwise someone strolling past the
 * market at noon would stand between you and it.
 */
export function talkFirst(npc: Pick<Npc, 'kind' | 'route'> | null, atDoor: boolean): boolean {
  return !!npc && !(atDoor && npc.kind === 'townsfolk' && !!npc.route);
}

/** A disciple drills their forms from dawn into the evening; the one who keeps the night watch stands. */
export function drillsAt(npc: Pick<Npc, 'drilling'>, hour: number): boolean {
  return !!npc.drilling && hour >= 5 && hour < 21;
}

/** The ordinary people's models: one each, worn in every region (scripts/design-looks.ts). */
export const TOWNSFOLK_MODELS = [
  'townsman', 'townswoman', 'oldMan', 'oldWoman', 'porter',
  'stallholder', 'auctioneer', 'host', 'teaMaster',
  'discipleMale', 'discipleFemale', 'guard',
  'fisherman', 'merchant', 'scholar', 'monk', 'farmer', 'child', 'washerwoman', 'sectElder',
] as const;
export type TownsfolkModel = (typeof TOWNSFOLK_MODELS)[number];

/** A model drawn shorter than a grown figure (the walk's 2.35): the child is a girl of about eight. */
export const MODEL_HEIGHT: Partial<Record<TownsfolkModel, number>> = { child: 1.5 };

/** The townsfolk whose names say who they are, drawn as that: the fisherman, the scribe, the monk. */
const NAMED_MODEL: Record<string, TownsfolkModel> = {
  'Fisherman Lu': 'fisherman',
  'Merchant Zhou': 'merchant',
  'Scribe Fang': 'scholar',
  'Brother Chen': 'monk',
  'Carter Ma': 'farmer',
  'Little Mei': 'child',
  'Auntie Liu': 'washerwoman',
};

/** Each venue's keeper, and whether they are a man or a woman (the model decides). */
const KEEPER_MODEL: Record<VenueKind, { model: TownsfolkModel; gender: 'male' | 'female' }> = {
  market: { model: 'stallholder', gender: 'female' },
  auction: { model: 'auctioneer', gender: 'male' },
  restaurant: { model: 'host', gender: 'male' },
  teahouse: { model: 'teaMaster', gender: 'female' },
};

export interface People {
  npcs: Npc[];
  /** Things that belong to somebody: the ferryman's boat, the widow's ring of spears. */
  props: Piece[];
}

/** Where each wanderer lives. Every one of them, in exactly one region. */
export const WANDERER_HOME: Record<string, string> = {
  yunQingxuan: 'azureFoothills',
  huaLian: 'azureFoothills',
  muChengfeng: 'blackwindMarsh',
  heiYao: 'blackwindMarsh',
  anQiyue: 'emberWastes',
  luoQingtian: 'frostpeak',
  baiLuoxue: 'frostpeak',
  shangYinniang: 'leviathanCoast',
  duZhanhun: 'leviathanCoast',
  shenYue: 'soulValley',
  gengWuyou: 'soulValley',
  tuobaYe: 'venomJungle',
  lanRuoxi: 'venomJungle',
  fengXiao: 'fallenBattlefield',
  weiZhaoyan: 'fallenBattlefield',
  qiaoWanqing: 'fallenBattlefield',
};

/** Robes in the colour of a cultivator's element, as their portraits are painted. */
const ELEMENT_ROBE: Record<string, [string, string]> = {
  metal: ['#d9dde2', '#b89a4a'],
  wood: ['#4f7a45', '#c9b47a'],
  water: ['#3b6a9a', '#d8e4ee'],
  fire: ['#a8322a', '#e0a03a'],
  earth: ['#9a7a4a', '#e3d6b8'],
};

const PLAIN_ROBES = ['#8a7a62', '#6f7a6a', '#7a5a4a', '#5a6a7a', '#9a8a70', '#6a5a6f', '#7f8a5a', '#8f6f5a'];
const HAIR = ['#17181b', '#2a2320', '#3a3230', '#6f6a66', '#1d1a1e'];
const MEN = ['Old Gao', 'Brother Chen', 'Carter Ma', 'Porter Han', 'Scribe Fang', 'Young Master Pei', 'Fisherman Lu', 'Merchant Zhou', 'Uncle Deng', 'Smith Wu'];
const WOMEN = ['Auntie Liu', 'Grandmother Sun', 'Widow Qin', 'Little Mei', 'Seamstress Tao', 'Hostess Bai', 'Sister Yue', 'Herb-seller Lan', 'Madam Kong', 'Weaver Xu'];
/** The townsfolk whose names make them old, and so are drawn as the elders. */
const ELDERS = new Set(['Old Gao', 'Uncle Deng', 'Grandmother Sun', 'Widow Qin']);

/**
 * A townsperson's hours: the elders keep short ones, the porters start before dawn, the market's
 * customers keep its hours, and the rest stagger home in the evening. In a town or a city the first
 * walker is out all night, so the streets are quiet, not empty.
 */
function townsfolkHours(i: number, model: TownsfolkModel, walks: boolean, tier: 'village' | 'town' | 'city'): [number, number] | undefined {
  if (walks && i === 0 && tier !== 'village') return undefined;
  if (!walks) return [8, 18];
  if (model === 'oldMan' || model === 'oldWoman') return [7, 19];
  // A child is out in the day only, home before dusk.
  if (model === 'child') return [8, 17];
  if (model === 'porter') return [5, 20];
  return [6.5 + (i % 3) * 0.5, 20 + (i % 3)];
}

/** A townsperson's model, from who they are: an elder, a porter under his straw hat, or neither. */
export function townsfolkModel(name: string, gender: 'male' | 'female', hat: boolean): TownsfolkModel {
  if (ELDERS.has(name)) return gender === 'male' ? 'oldMan' : 'oldWoman';
  if (NAMED_MODEL[name]) return NAMED_MODEL[name];
  if (hat && gender === 'male') return 'porter';
  return gender === 'male' ? 'townsman' : 'townswoman';
}

function hash(a: number, b: number): number {
  let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function seedOf(s: string): number {
  let h = 0;
  for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0;
  return h;
}

/** Whether somebody could stand at (x, z): dry, level enough, not in a wall, not in the road. */
function standable(site: Site, x: number, z: number, opts: { avoidPads?: boolean } = {}): boolean {
  if (Math.hypot(x, z) > WALK_RADIUS - 6) return false;
  const h = heightAt(site.land, x, z);
  if (h < site.land.waterLevel + 0.3) return false;
  if (slopeAt(site.land, x, z) > 0.45) return false;
  if (inside(x, z, site.solids, 1)) return false;
  if ((site.land.roads ?? []).some((r) => alongSegment(x, z, r.a, r.b).d < r.width / 2 + 1.5)) return false;
  if (opts.avoidPads && (site.land.pads ?? []).some((p) => Math.hypot(x - p.x, z - p.z) < p.r + 4)) return false;
  // Nobody stands on something waiting to be found, or in front of a waystone.
  if ([...site.spots, ...site.secrets].some((f) => Math.hypot(x - f.x, z - f.z) < 3)) return false;
  if (site.waystones.some((w) => Math.hypot(x - w.x, z - w.z) < w.r + 2)) return false;
  // Nor where the monsters roam: the cast is met, not rescued.
  if (site.grounds.some((g) => Math.hypot(x - g.x, z - g.z) < g.r + 8)) return false;
  return true;
}

/** The highest standable ground, away from towns: a ridge, a peak. `skip` earlier finds. */
function highGround(site: Site, skip: { x: number; z: number }[]): { x: number; z: number } {
  let best = { x: 60, z: 0, h: -Infinity };
  for (let x = -110; x <= 110; x += 4) {
    for (let z = -110; z <= 110; z += 4) {
      const r = Math.hypot(x, z);
      if (r < 40 || r > WALK_RADIUS - 12) continue;
      if (skip.some((p) => Math.hypot(p.x - x, p.z - z) < 30)) continue;
      // The heights with a landmark or a cache on them are theirs.
      if ([...site.landmarks, ...site.secrets].some((p) => Math.hypot(p.x - x, p.z - z) < 20)) continue;
      if (!standable(site, x, z, { avoidPads: true })) continue;
      const h = heightAt(site.land, x, z);
      if (h > best.h) best = { x, z, h };
    }
  }
  return best;
}

/** Somewhere standable out in the wilds, near the bearing and distance asked for. */
function wild(site: Site, bearing: number, dist: number): { x: number; z: number } {
  for (let i = 0; i < 400; i++) {
    const a = bearing + (hash(i, 1) - 0.5) * 0.9 * (1 + i / 80);
    const r = dist + (hash(i, 2) - 0.5) * 20 * (1 + i / 80);
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    if (standable(site, x, z, { avoidPads: true })) return { x, z };
  }
  return { x: 0, z: TOWN_RADIUS.village };
}

/** The last dry ground on the way from the town to the nearest open water, and the water past it. */
function shore(site: Site): { land: { x: number; z: number }; water: { x: number; z: number; a: number } } {
  for (let r = 24; r < 110; r += 1) {
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 48) {
      // Not on the side you arrive from: the ferryman is where nobody walks, not at the gate.
      if (Math.cos(a) > 0.5) continue;
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      if (heightAt(site.land, x, z) >= site.land.waterLevel - 0.8) continue;
      // Step back to dry, standable land.
      for (let back = 1; back < 14; back += 0.5) {
        const lx = Math.sin(a) * (r - back);
        const lz = Math.cos(a) * (r - back);
        if (standable(site, lx, lz, { avoidPads: true })) return { land: { x: lx, z: lz }, water: { x: Math.sin(a) * (r + 3), z: Math.cos(a) * (r + 3), a } };
      }
    }
  }
  const w = wild(site, 1, 50);
  return { land: w, water: { x: w.x + 4, z: w.z, a: 0 } };
}

function facingFrom(x: number, z: number, toX: number, toZ: number): number {
  return Math.atan2(toX - x, toZ - z);
}

export function castLook(id: string): Look {
  const def = COMPANION_BY_ID[id];
  const [robe, trim] = ELEMENT_ROBE[def?.element ?? ''] ?? ['#6a6258', '#b8a47a'];
  return { robe, trim, hair: id === 'baiLuoxue' ? '#e8ecef' : '#17181b', gender: def?.gender === 'female' ? 'female' : 'male', hat: id === 'muChengfeng' };
}

function castNpc(id: string, at: { x: number; z: number }, facing: number): Npc {
  const def = COMPANION_BY_ID[id];
  return { id: `cast:${id}`, kind: 'cast', name: def?.name ?? id, castId: id, x: at.x, z: at.z, facing, look: castLook(id), lines: CAST_LINES[id] ?? [] };
}

/** In a sect's frame (centre, front towards the town), turned into the region's. */
function sectAt(site: Site, lx: number, lz: number) {
  return { x: (site.sect?.x ?? 0) + lx * BUILD_SCALE, z: (site.sect?.z ?? 0) + lz * BUILD_SCALE };
}

/** By the site itself, not its region: a town laid again from an edited plan (townPlan.ts) has its own people. */
const cache = new WeakMap<Site, People>();

export function peopleFor(site: Site): People {
  const hit = cache.get(site);
  if (hit) return hit;
  const npcs: Npc[] = [];
  const props: Piece[] = [];
  const town = site.town;
  const regionSeed = seedOf(site.regionId);
  const plain = (i: number, gender: 'male' | 'female', hat = false): Look => ({
    robe: PLAIN_ROBES[Math.floor(hash(regionSeed, i) * PLAIN_ROBES.length)],
    trim: PLAIN_ROBES[Math.floor(hash(regionSeed, i + 50) * PLAIN_ROBES.length)],
    hair: HAIR[Math.floor(hash(regionSeed, i + 99) * HAIR.length)],
    gender,
    hat,
    height: 0.94 + hash(regionSeed, i + 7) * 0.1,
  });

  // The sect: its rivals by the main hall, its disciples drilling in the courtyard.
  if (site.sect) {
    const sectId = site.sect.id;
    // A seat laid out from the map says where its people stand (site.ts, SEAT_PLAN); every other
    // sect stands them on the plan they all share.
    const stand = site.sect.stand;
    const rivals = RIVALS.filter((r) => r.sect === sectId);
    // A fourth beside the third, mirrored, for a sect with four (the puppeteer joined the Nine Star Pavilion, roadmap stage 41).
    const spots = [[-5.5, -1.5], [5.5, -1.5], [-5, 17], [5, 17]];
    rivals.forEach((r, i) => {
      const s = stand?.rivals[i % stand.rivals.length];
      const at = s ? { x: s[0], z: s[1] } : sectAt(site, spots[i % spots.length][0], spots[i % spots.length][1]);
      npcs.push(castNpc(r.id, at, 0));
    });
    const style = SECT_STYLE[sectId];
    // Its head and elders before the main hall (data/sectElders.ts), either side of its door and
    // clear of it, from morning to evening.
    const eSpots: Record<string, number[][]> = { head: [[-2.3, -4.6]], elder: [[2.3, -4.6], [-4.9, -3.6]] };
    const used: Record<string, number> = {};
    for (const e of eldersOf(sectId)) {
      const k = used[e.role] ?? 0;
      used[e.role] = k + 1;
      const own = stand?.[e.role === 'head' ? 'head' : 'elder'][k];
      const spot = eSpots[e.role][k];
      if (stand ? !own : !spot) continue;
      const at = own ? { x: own[0], z: own[1] } : sectAt(site, spot[0], spot[1]);
      npcs.push({
        id: `elder:${e.id}`,
        kind: 'elder',
        name: `${e.name}, ${e.title}`,
        ...at,
        facing: 0,
        look: { robe: style?.roof ?? '#3a4a5a', trim: style?.wall ?? '#e0dcd0', hair: '#9a9a9a', gender: e.gender },
        // A sect's head in the white and gold of a master; a woman who heads one as an old woman.
        model: e.role === 'head' ? (e.gender === 'female' ? 'oldWoman' : 'sectElder') : e.gender === 'female' ? 'discipleFemale' : 'discipleMale',
        hours: [6, 20],
        lines: e.lines,
      });
    }
    // Three of the four have a practice dummy in front of them (site.ts, sectProps).
    DRILL_SPOTS.forEach(([lx, lz], i) => {
      const own = stand?.drill[i];
      const at = own ? { x: own[0], z: own[1] } : sectAt(site, lx, lz);
      npcs.push({
        id: `disciple:${sectId}:${i}`,
        kind: 'disciple',
        name: `${SECT_BY_ID[sectId]?.name ?? 'Sect'} disciple`,
        ...at,
        facing: own ? own[2] : lx < 0 ? Math.PI / 2 : -Math.PI / 2,
        drilling: true,
        look: { robe: style?.wall ?? '#e0dcd0', trim: style?.roof ?? '#3a4a5a', hair: '#17181b', gender: i % 2 ? 'female' : 'male' },
        model: i % 2 ? 'discipleFemale' : 'discipleMale',
        // One keeps the night watch; the rest go in at nine.
        hours: i === 0 ? undefined : [5, 21],
        lines: DISCIPLE_LINES[sectId] ?? [],
      });
    });
  }

  if (town) {
    const R = TOWN_RADIUS[town.tier];
    // Keepers: beside each venue's door, so the door stays clear; the market's behind a stall.
    for (const d of site.doors) {
      if (!d.venue) continue;
      let at: { x: number; z: number };
      let facing: number;
      if (d.venue === 'market') {
        const stall = site.pieces.find((p) => p.kind === 'stall')!;
        // Behind the stall in a town; in a village, where the huts crowd the stalls, beside it.
        at = town.tier === 'village'
          ? { x: stall.x + Math.cos(stall.rot) * 3.3, z: stall.z - Math.sin(stall.rot) * 3.3 }
          : { x: stall.x - Math.sin(stall.rot) * 1.6, z: stall.z - Math.cos(stall.rot) * 1.6 };
        facing = stall.rot;
      } else {
        const bld = site.pieces.find((p) => p.venue === d.venue && p.kind !== 'stall')!;
        const side = { x: Math.cos(bld.rot), z: -Math.sin(bld.rot) };
        // Where the building's own model stands its keeper (townPlan.ts), or two strides to the door's right.
        at = d.keeper ?? { x: d.x + side.x * 2.6, z: d.z + side.z * 2.6 };
        facing = bld.rot;
      }
      const i = npcs.length;
      const { model, gender } = KEEPER_MODEL[d.venue];
      npcs.push({ id: `keeper:${d.venue}`, kind: 'keeper', name: `${town.name.split(' ')[0]} ${{ market: 'stallholder', auction: 'auctioneer', restaurant: 'host', teahouse: 'tea master' }[d.venue]}`, venue: d.venue, ...at, facing, look: plain(i, gender), model, lines: KEEPER_LINES[d.venue] });
    }
    // Townsfolk: walkers up and down the street (and across a city's), and a few at the market.
    const count = { village: 3, town: 6, city: 10 }[town.tier];
    // Where the street's south end is a wall, not a gate (Cinderforge), they turn short of it.
    const end = site.streetSouth ?? R - 7;
    // Where something stands at the head of the main street (Red Dust's Market Tower), they turn short of it.
    const north = site.streetNorth ?? -end;
    const lanes: { x: number; z: number }[][] = [
      [{ x: -1.6, z: end }, { x: -1.6, z: north }],
      [{ x: 1.6, z: north }, { x: 1.6, z: end }],
      [{ x: -1.2, z: 3 }, { x: -1.2, z: end - 2 }],
      [{ x: 1.2, z: -3 }, { x: 1.2, z: site.streetNorth ?? -(end - 2) }],
    ];
    const across = 17 * BUILD_SCALE;
    if (town.tier === 'city') lanes.push([{ x: -across, z: 1.5 }, { x: across, z: 1.5 }], [{ x: across, z: -1.5 }, { x: -across, z: -1.5 }]);
    // What the town talks about: its own gossip, and the rumours of what is hidden round about (M19.5).
    const lines = [...(TOWN_LINES[site.regionId] ?? []), ...SECRETS.filter((x) => x.regionId === site.regionId).map((x) => x.hint)];
    for (let i = 0; i < count; i++) {
      const gender = i % 2 ? 'female' : 'male';
      const names = gender === 'male' ? MEN : WOMEN;
      const name = names[Math.floor(hash(regionSeed, i + 11) * names.length)];
      // Most walk a lane; the last one or more stand at the market, each at their own spot.
      const walks = i < Math.min(lanes.length, count - 1);
      const route = walks ? lanes[i] : undefined;
      // A village's stalls stand closer to the lane, so its customers do too.
      const sx = town.tier === 'village' ? 2.6 : 3.2;
      const stands = [{ x: -sx, z: 1.4 }, { x: sx, z: -1.4 }, { x: -sx, z: -2.6 }, { x: sx, z: 2.6 }];
      const stand = stands[(i - Math.min(lanes.length, count - 1)) % stands.length];
      const start = route ? route[0] : stand;
      const model = townsfolkModel(name, gender, i % 4 === 2);
      npcs.push({
        id: `townsfolk:${i}`,
        kind: 'townsfolk',
        name,
        ...start,
        facing: route ? facingFrom(route[0].x, route[0].z, route[1].x, route[1].z) : stand.x < 0 ? -Math.PI / 2 : Math.PI / 2,
        route,
        look: plain(i + 20, gender, i % 4 === 2),
        model,
        hours: townsfolkHours(i, model, !!route, town.tier),
        lines: lines.slice(i % lines.length).concat(lines.slice(0, i % lines.length)),
      });
    }
    // The noon crowd: out for the market's busiest hours, down the middle of the street (and across
    // a city's), so the town is fullest at midday and quiet by evening.
    const mid = end - 3;
    const busy: { x: number; z: number }[][] = [
      [{ x: -0.5, z: mid }, { x: -0.5, z: Math.max(-mid, north) }],
      [{ x: 0.5, z: Math.max(-mid, north) }, { x: 0.5, z: mid }],
    ];
    if (town.tier === 'city') busy.push([{ x: -(across - 3), z: 0.5 }, { x: across - 3, z: 0.5 }], [{ x: across - 3, z: -0.5 }, { x: -(across - 3), z: -0.5 }]);
    const crowd = { village: 1, town: 2, city: 4 }[town.tier];
    for (let k = 0; k < crowd; k++) {
      const i = count + k;
      const gender = k % 2 ? 'male' : 'female';
      const names = gender === 'male' ? MEN : WOMEN;
      const name = names[Math.floor(hash(regionSeed, i + 11) * names.length)];
      const route = busy[k % busy.length];
      // A third of the way along, so they do not all set out from the same end.
      const start = { x: route[0].x + (route[1].x - route[0].x) / 3, z: route[0].z + (route[1].z - route[0].z) / 3 };
      npcs.push({
        id: `townsfolk:noon:${k}`,
        kind: 'townsfolk',
        name,
        ...start,
        facing: facingFrom(route[0].x, route[0].z, route[1].x, route[1].z),
        // Walkers set off towards the second point, so from a third of the way they carry on along it.
        route,
        look: plain(i + 20, gender),
        model: townsfolkModel(name, gender, false),
        hours: [9.5 + (k % 2) * 0.5, 14.5 + (k % 2)],
        lines: lines.slice(i % lines.length).concat(lines.slice(0, i % lines.length)),
      });
    }
    // A city's gates are guarded.
    if (town.tier === 'city') {
      // Just outside the south gatehouse, either side of its arch, facing out the way it does
      // (Cinderforge's turns a little east, onto its bridge).
      const gh = site.pieces.find((p) => p.kind === 'gatehouse' && p.z > 0);
      const rot = gh?.rot ?? 0;
      const out = gh ? gh.d / 2 + 1.2 : 0;
      for (const side of [-2.6, 2.6]) {
        const x = gh ? gh.x + side * Math.cos(rot) + out * Math.sin(rot) : side;
        const z = gh ? gh.z - side * Math.sin(rot) + out * Math.cos(rot) : R + 1.2;
        npcs.push({ id: `guard:${side}`, kind: 'guard', name: 'Gate guard', x, z, facing: rot, look: { robe: '#5a4a3e', trim: '#8a2e1e', hair: '#17181b', gender: 'male', height: 1.06 }, model: 'guard', lines: GUARD_LINES });
      }
    }
  }

  // The wanderers who live here, each where their meeting hint says to look.
  const taken: { x: number; z: number }[] = [];
  const place = (id: string, at: { x: number; z: number }, facing?: number) => {
    taken.push(at);
    npcs.push(castNpc(id, at, facing ?? facingFrom(at.x, at.z, 0, 0)));
  };
  const style = SECT_STYLE.azureCloud;
  for (const [id, home] of Object.entries(WANDERER_HOME)) {
    if (home !== site.regionId) continue;
    switch (id) {
      case 'yunQingxuan': {
        // In a pavilion on the highest ground, where the zither carries.
        const at = highGround(site, taken);
        props.push(piece('shrine', at.x, at.z - 0.5, 0, 4.4, 4.4, style, { solid: false }));
        place(id, at, 0);
        break;
      }
      case 'luoQingtian':
      case 'baiLuoxue':
      case 'shenYue':
        place(id, highGround(site, taken));
        break;
      case 'muChengfeng': {
        const s = shore(site);
        // His own ferry: the long sampan with its mat canopy (art/blender/props/ferryBoat.py).
        props.push(piece('boat', s.water.x, s.water.z, s.water.a + Math.PI / 2, 2.4, 7, style, { solid: false, model: 'ferryBoat' }));
        place(id, s.land, facingFrom(s.land.x, s.land.z, s.water.x, s.water.z));
        break;
      }
      case 'shangYinniang': {
        const deck = site.decks.find((d) => !d.stone);
        if (deck) place(id, { x: deck.x + Math.sin(deck.rot) * (deck.hd - 2.5), z: deck.z + Math.cos(deck.rot) * (deck.hd - 2.5) }, deck.rot + Math.PI);
        else place(id, wild(site, 1.5, 40));
        break;
      }
      case 'duZhanhun': {
        // Leaning by the auction house, watching who comes out.
        const bld = site.pieces.find((p) => p.venue === 'auction');
        if (bld) {
          const side = { x: Math.cos(bld.rot), z: -Math.sin(bld.rot) };
          const front = { x: Math.sin(bld.rot), z: Math.cos(bld.rot) };
          place(id, { x: bld.x + front.x * (bld.d / 2 + 1.5) - side.x * 4.5, z: bld.z + front.z * (bld.d / 2 + 1.5) - side.z * 4.5 }, bld.rot);
        } else place(id, wild(site, 2, 30));
        break;
      }
      case 'anQiyue': {
        // Beside a forge chimney.
        const c = site.pieces.find((p) => p.kind === 'chimney');
        place(id, c ? { x: c.x, z: c.z - 2.6 } : wild(site, 1, 40), Math.PI);
        break;
      }
      case 'weiZhaoyan': {
        // In a ring of nine spears, a tenth gap in it.
        const at = wild(site, 2.2, 42);
        for (let i = 0; i < 9; i++) {
          const a = (i / 10) * Math.PI * 2;
          props.push(piece('blade', at.x + Math.sin(a) * 2.6, at.z + Math.cos(a) * 2.6, a, 0.4, 0.4, style, { solid: false }));
        }
        place(id, at);
        break;
      }
      case 'qiaoWanqing': {
        const skull = site.pieces.find((p) => p.kind === 'skull');
        place(id, skull ? { x: skull.x + Math.sin(skull.rot) * (skull.d / 2 + 2.5), z: skull.z + Math.cos(skull.rot) * (skull.d / 2 + 2.5) } : wild(site, 3, 45), skull ? skull.rot + Math.PI : undefined);
        break;
      }
      case 'fengXiao': {
        // By the banner furthest from where you arrive: he is found, not stumbled over.
        const banner = site.pieces
          .filter((p) => p.kind === 'banner')
          .sort((a, b) => Math.hypot(b.x - site.spawn.x, b.z - site.spawn.z) - Math.hypot(a.x - site.spawn.x, a.z - site.spawn.z))[0];
        place(id, banner ? { x: banner.x + 1.8, z: banner.z } : wild(site, 4, 40));
        break;
      }
      case 'heiYao':
        place(id, wild(site, 4.1, 32));
        break;
      case 'tuobaYe':
        place(id, wild(site, 2.4, 30));
        break;
      case 'huaLian':
        place(id, wild(site, 1.9, 62));
        break;
      case 'lanRuoxi':
        place(id, wild(site, 5.2, 70));
        break;
      case 'gengWuyou': {
        const at = wild(site, 1.2, 36);
        props.push(piece('array', at.x + 4, at.z, 0, 6, 6, style, { solid: false }));
        place(id, at, Math.PI / 2);
        break;
      }
      default:
        place(id, wild(site, seedOf(id) % 6, 50));
    }
  }

  for (const p of props) p.y = heightAt(site.land, p.x, p.z);
  const people = { npcs, props };
  cache.set(site, people);
  return people;
}

// ── The sect you founded (Roadmap stage 3) ───────────────────────────────────────────────────────

/** What a disciple of your own sect says to their sect master, by what they are doing. */
/**
 * What one of your sect's disciples says (systems/sectLife.ts): what they most want to tell you, if
 * there is something, and otherwise their bond, their nature and their duty, a different one each day.
 */
function linesOf(state: GameState, d: DiscipleState, raid: boolean): string[] {
  if (raid) return RAID_LINES[d.duty] ?? DUTY_LINES[d.duty] ?? DUTY_LINES.cultivating;
  const says = discipleSays(state, d);
  return says.first ? [says.first] : [...says.rest, ...(DUTY_LINES[d.duty] ?? DUTY_LINES.cultivating)];
}

/** What they say with raiders on the road. */
const RAID_LINES: Record<string, string[]> = {
  guarding: [
    'Raiders on the road, Sect Master. Nothing comes through this gate while we stand.',
    'Let them come. The formation is awake.',
    'Take the ones who come for you, Sect Master. We will hold the rest at the gate.',
  ],
  gathering: [
    'We came in off the slopes when they were sighted.',
    'I carry baskets, not a sword. Today I carry a sword.',
  ],
};

const DUTY_LINES: Record<string, string[]> = {
  guarding: [
    'Nothing comes through this gate that you did not invite, Sect Master.',
    'Quiet on the walls today. I would rather it stayed that way.',
    'The formation hums when somebody tries the wards. It has not hummed since dawn.',
  ],
  alchemy: [
    'The furnace is holding steady. A batch comes out by evening.',
    'I ruined one this morning. I will not ruin the next.',
    'Smell that? That is a good batch, Sect Master.',
  ],
  gathering: [
    'The slopes are generous this season. The baskets come back full.',
    'There is a patch of spirit grass past the rocks that nobody else has found. Yet.',
    'I bring back what the mountain gives. Today it gave a lot.',
  ],
  cultivating: [
    'Forgive me, Sect Master. I was nearly through a bottleneck.',
    'Every form you taught us, a hundred times before the sun is up.',
    'One day I will stand where you stand. Not soon. But one day.',
  ],
};

/** Your own sect's robes: the colours its halls are built in. */
const HOME_ROBE: Record<string, { robe: string; trim: string }> = {
  righteous: { robe: '#ece9e1', trim: '#2f5d8f' },
  neutral: { robe: '#e3d6b8', trim: '#3f6f4f' },
  demonic: { robe: '#5b1d1f', trim: '#1d1a1c' },
};

/**
 * The disciples of the sect you founded, each at their duty (data/ownSect.ts DUTIES): guards at the
 * gate, alchemists by the Alchemy Hall, gatherers out on the meadow before the gate, and those
 * cultivating drilling their forms in the courtyard. As many as there is room for at each.
 */
export function ownSectPeople(state: GameState, _site: Site): People {
  const S = BUILD_SCALE;
  const robe = HOME_ROBE[state.ownSect.alignment] ?? HOME_ROBE.neutral;
  const gateZ = (30 - 4) * S;
  // Raiders on the road (Roadmap stage 3): the guards stand to arms, and the gatherers have come in
  // off the slopes to stand behind them.
  const raid = !!state.ownSect.raid;
  const spots: Record<string, { x: number; z: number; facing: number; route?: { x: number; z: number }[] }[]> = {
    guarding: Array.from({ length: 8 }, (_, k) => ({ x: (k % 2 ? 1 : -1) * (5 + Math.floor(k / 2) * 2.2) * S, z: gateZ, facing: 0 })),
    alchemy: Array.from({ length: 6 }, (_, k) => ({ x: (9.5 + (k % 2) * 2) * S, z: (-3 + Math.floor(k / 2) * 3) * S, facing: Math.PI / 2 })),
    gathering: Array.from({ length: 6 }, (_, k) => {
      if (raid) return { x: ((k % 3) - 1) * 2.6 * S, z: gateZ - (3 + Math.floor(k / 3) * 2) * S, facing: 0 };
      const z = HOME_RADIUS + 6 + (k % 3) * 2.5;
      const a = { x: -9 + (k % 2) * 2, z };
      const b = { x: 9 - (k % 2) * 2, z };
      return { ...(k % 2 ? b : a), facing: k % 2 ? -Math.PI / 2 : Math.PI / 2, route: k % 2 ? [b, a] : [a, b] };
    }),
    cultivating: Array.from({ length: 10 }, (_, k) => ({ x: (k % 5 - 2) * 3.4 * S, z: (k < 5 ? -6 : 7) * S, facing: k < 5 ? 0 : Math.PI })),
  };
  const used: Record<string, number> = {};
  const npcs: Npc[] = [];
  for (const d of state.ownSect.disciples) {
    // Away on an errand, or gone home: not here to be walked up to.
    if (d.away) continue;
    const at = spots[d.duty]?.[used[d.duty] ?? 0];
    if (!at) continue;
    used[d.duty] = (used[d.duty] ?? 0) + 1;
    npcs.push({
      id: `sectmember:${d.uid}`,
      kind: 'disciple',
      name: d.name,
      x: at.x,
      z: at.z,
      facing: at.facing,
      route: at.route,
      drilling: d.duty === 'cultivating' || (raid && (d.duty === 'guarding' || d.duty === 'gathering')),
      look: { robe: robe.robe, trim: robe.trim, hair: '#17181b', gender: d.gender },
      model: d.gender === 'female' ? 'discipleFemale' : 'discipleMale',
      lines: linesOf(state, d, raid),
    });
  }
  return { npcs, props: [] };
}
