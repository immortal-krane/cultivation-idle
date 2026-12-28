// What the Steam game's map says of the places on it: what somebody can do there, who stands there, how dangerous the land is,
// and what they have begun and not finished. It adds no rule: every word is worked out from what the doors (doors.ts), the
// crafts (places.ts), the hunts (hunts.ts) and the wilds already know, and nothing here is kept or changed.
//
// The map's marks are the client's own (MortalMap, made from the built world), so this file says which mark each thing stands
// at. It never says that a place exists: the client shows only marks they have found or heard of, and asks these words of them.
import { COMPANION_BY_ID } from '../data/companions';
import { MONSTERS } from '../data/combat';
import { HUNTING_GROUND_BY_ID, HUNTING_GROUNDS } from '../data/hunt';
import { itemName } from '../data/itemNames';
import { REGION_MAP_BY_ID, regionDanger } from '../data/map';
import { ELDER_BY_ID } from '../data/sectElders';
import { SETTLEMENT_BY_ID, SETTLEMENT_BY_REGION, type VenueKind } from '../data/settlements';
import { SKILLS } from '../data/skills';
import type { SkillId } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { wallClock } from '../engine/clock';
import type { Game } from '../engine/game';
import type { GameState, HeldRequest } from '../engine/state';
import { isKnown } from '../engine/systems/companions';
import { currentRegionId, isTravelling } from '../engine/systems/map';
import { maskShut } from '../engine/systems/maskFace';
import { tradeBlocker } from '../engine/systems/settlement';
import { isUnlocked } from '../engine/systems/tutorial';
import { requestProgress, requestsHeld, rumoursHeld, rumourText, terrorOf } from '../engine/systems/wilds';
import { placesOnMap, type PlaceOnMap } from './doorPlace';
import { folkIn } from './folk';
import { plain, shut } from './page';

/** The map's filters. A mark is hidden while a filter is on and the mark does not carry its name. */
export type Tag = 'services' | 'people' | 'resources' | 'danger' | 'business';
/** `line`: what is there, in a few words. `closed`: why something there does not serve them now, or empty. */
export interface MarkWords { land: string; id: string; line: string; closed: string; tags: Tag[] }
export interface LandWords {
  id: string; danger: string;
  /** Why the way there is closed to somebody of their realm, or empty. */
  warn: string;
  line: string;
  /** What each filter writes below the land's name, where it has something to say. */
  under: Partial<Record<Tag, string>>;
  /** What they have begun that this land is part of. */
  begun: string[];
}

type AtMark<T> = Record<string, Record<string, T>>;

/** Every town (`arrival`) and village of a land that deals with them: each has stalls, and whoever keeps a stall trades and knows a doctor. */
export const TOWNS: Record<string, string[]> = {
  azureFoothills: ['arrival', 'town:riverside', 'town:merchant', 'town:farming', 'town:hunter', 'town:mountainVillage', 'town:mining'],
  blackwindMarsh: ['arrival', 'town:wickhamlet', 'town:cinnabarFord', 'town:eelmarket'],
  cloudpiercer: ['arrival', 'town:pinegate', 'town:saddlefields', 'town:starsilver', 'town:seaward'],
  emberWastes: ['arrival', 'town:slagfoot', 'town:coolingFord', 'town:emberhook', 'town:saltash'],
  frostpeak: ['arrival', 'town:pinewatch', 'town:coldforge', 'town:warmwater', 'town:snowmelt'],
  ghostlightFens: ['arrival', 'town:paleford', 'town:tallowEnd', 'town:lastLight'],
  kunlun: ['arrival', 'town:hornfold', 'town:underfall', 'town:seafoot'],
  leviathanCoast: ['arrival', 'town:ribstead', 'town:dewfield', 'town:saltgrass', 'town:stoneshelf', 'town:gullwatch'],
  mirageSands: ['arrival', 'town:palmgate', 'town:pottersShade', 'town:glasswind', 'town:saltferry', 'town:greenEdge'],
  redDust: ['arrival', 'town:ochreWells', 'town:mapleford', 'town:kilnrow', 'town:cinnabarCut', 'town:saltgate', 'town:caravanRest'],
  southernWilds: ['arrival', 'town:cordhaven', 'town:reedmere'],
  thousandIsles: ['arrival', 'town:goldsteps', 'town:netmend', 'town:lotusRing'],
  venomJungle: ['arrival', 'town:fernwater', 'town:mistpen', 'town:saltvine'],
  willowmere: ['arrival', 'town:reedLanding', 'town:paddyford', 'town:dykeEnd', 'town:millrace', 'town:goosewater'],
};
/** Where a guard stands, who keeps the request board (doors.ts, keeps). The Blackwind Marsh and the Ghostlight Fens have none. */
export const BOARDS: Record<string, string[]> = {
  azureFoothills: ['arrival', 'town:hunter', 'town:mountainVillage'], cloudpiercer: ['town:pinegate', 'town:seaward'], emberWastes: ['arrival', 'town:emberhook'],
  frostpeak: ['town:pinewatch', 'town:warmwater'], kunlun: ['town:underfall'], leviathanCoast: ['arrival', 'town:gullwatch'], mirageSands: ['arrival'], redDust: ['arrival'],
  southernWilds: ['arrival'], thousandIsles: ['arrival'], venomJungle: ['arrival', 'town:mistpen'], willowmere: ['arrival'],
};
/**
 * Where a tea master pours and where a kitchen's host stands. A town's teahouse or restaurant on the website is told here only
 * where the world has somebody who keeps it. The auction houses are not told: no auctioneer can be spoken to in them yet.
 */
export const KITCHENS: AtMark<VenueKind[]> = {
  azureFoothills: { arrival: ['teahouse', 'restaurant'], 'teahouse:door': ['teahouse', 'restaurant'] },
  emberWastes: { arrival: ['teahouse', 'restaurant'], 'emberWastes:restaurant:door': ['restaurant'] },
};
/** Where a craft's own bench stands: Acts.cs, Stations, and in the Foothills FoothillsSites.cs, Benches. A kitchen's spare stove counts. */
export const BENCHES_AT: AtMark<SkillId[]> = {
  azureFoothills: { 'sect:alchemy': ['alchemy'], 'sect:artifact': ['forging', 'puppetry'], 'sect:beast': ['beastTaming'], altar: ['divination'], 'teahouse:door': ['cuisine'] },
  emberWastes: { hpFurnace: ['alchemy'], smelterSlagfoot: ['forging'], 'emberWastes:restaurant:door': ['cuisine'] },
  venomJungle: { mbYard: ['beastTaming'] },
  soulValley: { nsTerrace: ['divination'] },
  frostpeak: { westTerrace: ['divination'], eastTerrace: ['divination'] },
};
/** The boats, by the pier each leaves from, and where it goes (the plans' `ferries`). */
export const BOATS: AtMark<string> = {
  leviathanCoast: { ferryPier: 'Pearlhaven, in the Thousand Isles' },
  mirageSands: { mirageFerry: 'Pearlhaven, in the Thousand Isles' },
  thousandIsles: {
    westPier: 'the Leviathan Coast', eastPier: 'the Mirage Sands', pearlQuay: 'the pearl divers', diversHouse: 'Pearlhaven', netmendPier: 'the Pirate Cove', covePier: 'Netmend',
    'town:goldsteps': 'the ring island', ringPier: 'Goldsteps',
    wreckPool: 'the Wreck Pool', wreckHold: 'the shore by the Lotus Pavilion',
  },
};
/** The hunting grounds that lie by a mark. The others are told by the land's own card. */
export const GROUNDS_AT: AtMark<string> = {
  soulValley: { emptyArmoury: 'emptyArmoury' }, fallenBattlefield: { generalsMound: 'generalsMound' }, venomJungle: { mothersNest: 'mothersNest' }, mirageSands: { courtFace: 'buriedCourt' },
  southernWilds: { stoneRing: 'giantsHollow' }, thousandIsles: { pirateHulk: 'pirateCove', eastPier: 'coralShallows' }, kunlun: { colonnadeEast: 'brokenHalls', swordCourt: 'brokenHalls' }, cloudpiercer: { cloudPavilionB: 'cloudLedges' },
};
/** Each land's lair. Told once its trail has led them there, as the website tells it. */
const LAIRS: Record<string, string> = {
  azureFoothills: 'den', blackwindMarsh: 'terror_blackwindMarsh', cloudpiercer: 'stairBreaker', emberWastes: 'widowCrater', fallenBattlefield: 'generalsSeat', frostpeak: 'iceDen', ghostlightFens: 'brideShrine',
  kunlun: 'brokenHall', leviathanCoast: 'terror_leviathanCoast', mirageSands: 'tombMouth', redDust: 'saltTower', soulValley: 'ruinedYamen', southernWilds: 'eldestStump', thousandIsles: 'terror_thousandIsles',
  venomJungle: 'hollowTree', willowmere: 'sunkenFerry',
};
/** Marks with a fishing bank beside them. */
const BANKS_AT: Record<string, string[]> = {
  azureFoothills: ['town:riverside'], blackwindMarsh: ['town:eelmarket'], leviathanCoast: ['greatJaw'], mirageSands: ['sunPagoda'], redDust: ['restAwning'], thousandIsles: ['town:lotusRing'], willowmere: ['grandmotherWillow'],
};
/** Who stands within a few steps of a mark (Folk.cs, Stands). Whoever lives away from every mark is told under the land's name only. */
export const PEOPLE_AT: AtMark<string[]> = {
  azureFoothills: { 'sect:supreme': ['luChangfeng', 'fangYuqing'], 'sect:sword': ['qiuLan', 'linTian', 'meiQingshan'], 'sect:innerHigh': ['guWenshu'] },
  blackwindMarsh: { bloodHall: ['yeWushuang', 'hongLingxi', 'zhaoYin'], bloodStage: ['xueWuhen', 'qinMuyao', 'yanHongluan'], 'town:eelmarket': ['muChengfeng'] },
  emberWastes: { hpHall: ['wenShuyi'], hpFurnace: ['gaoBai'], hpHerbs: ['peiRuolan'], smelterWest: ['anQiyue'] },
  frostpeak: { bellTemple: ['kongJue', 'jingYuan'], bellHall: ['moGang'], blankStele: ['luoQingtian'] },
  leviathanCoast: { tidewatchPier: ['shangYinniang'], arrival: ['duZhanhun'] },
  soulValley: { nsPavilion: ['xuanJi'], nsTerrace: ['linShou'], nsHall: ['huaMian'], gorgePavilion: ['shenYue'], inwardCircle: ['gengWuyou'] },
  venomJungle: { mbHall: ['baTieshan'], mbDorm: ['ningXiu'], mbYard: ['shanHu'] },
  fallenBattlefield: { lastBanner: ['fengXiao'], godCourt: ['qiaoWanqing'] },
};
/** Of the wanderers' own homes (folk.ts, HOME), those no mark lies near. */
export const APART: Record<string, string[]> = {
  azureFoothills: ['yunQingxuan', 'huaLian'], blackwindMarsh: ['heiYao'], frostpeak: ['baiLuoxue'], venomJungle: ['tuobaYe', 'lanRuoxi'], fallenBattlefield: ['weiZhaoyan'],
};

const SERVES: Record<VenueKind, string> = { market: 'trade, a doctor', teahouse: 'tea', restaurant: 'meals', auction: 'an auction' };

const sentence = (t: string): string => (t ? `${t.charAt(0).toUpperCase()}${t.slice(1)}.` : '');
const listed = (all: string[]): string => (all.length < 2 ? (all[0] ?? '') : `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}`);
const count = (n: number, what: string): string => `${n} ${what}${n === 1 ? '' : 's'}`;
/** A name in the middle of a sentence. */
const inside = (name: string): string => plain(name).replace(/^The /, 'the ');

/** Why nobody there would sell to them, or empty. The doors' own reason where they are; elsewhere only what the whole world hears: a town that has fallen. */
function closedVenue(s: GameState, land: string, venue: VenueKind): string {
  if (currentRegionId(s) === land && !isTravelling(s)) return tradeBlocker(s, venue) ?? '';
  const town = SETTLEMENT_BY_REGION[land];
  return town && (s.invasion?.fallen[town.id] ?? 0) > wallClock() ? `${town.name} has fallen to invaders, and its doors are shut.` : '';
}

/** Whoever of the land's people they could name: its elders, and those they have met. A stranger is told by nothing but standing there. */
function namesIn(g: Game, land: string): { elders: Set<string>; known: Set<string> } {
  const { people } = folkIn(g, land) as { people: { kind: string; id: string }[] };
  return {
    elders: new Set(people.filter((p) => p.kind === 'elder').map((p) => p.id)),
    known: new Set(people.filter((p) => p.kind === 'cast' && isKnown(g.state, p.id)).map((p) => p.id)),
  };
}

const wanted = (r: HeldRequest): string => plain(r.kind === 'deliver' ? itemName(r.target) : (MONSTERS[r.target]?.name ?? r.target));
function begunLine(s: GameState, r: HeldRequest): string {
  const far = `${requestProgress(s, r)} of ${r.qty}`;
  return r.kind === 'deliver' ? `Asked of you: ${wanted(r)} for ${SETTLEMENT_BY_ID[r.townId]?.name ?? 'the town that asked'}, ${far}.` : `Asked of you: ${wanted(r)} put down, ${far}.`;
}

/** What they carry that is not finished, by land: a request where its work is and where it is brought to, a rumour where it points. */
function begunIn(s: GameState, land: string): { lines: string[]; under: string; asks: HeldRequest[]; brings: boolean; comes: boolean } {
  const brought = (r: HeldRequest): boolean => r.kind === 'deliver' && SETTLEMENT_BY_ID[r.townId]?.regionId === land;
  const asks = requestsHeld(s).filter((r) => r.regionId === land || brought(r));
  const rumours = rumoursHeld(s).filter((r) => r.regionId === land);
  return {
    lines: [...asks.map((r) => begunLine(s, r)), ...rumours.map((r) => plain(rumourText(r)))],
    under: [asks.length ? count(asks.length, 'request') : '', rumours.length ? count(rumours.length, 'rumour') : ''].filter(Boolean).join(', '),
    asks, brings: asks.some(brought), comes: rumours.length > 0 || asks.some((r) => r.regionId === land),
  };
}

function marksOf(g: Game, land: string, begun: ReturnType<typeof begunIn>, names: ReturnType<typeof namesIn>): MarkWords[] {
  const s = g.state;
  const found = new Map<string, { parts: string[]; closed: Set<string>; tags: Set<Tag> }>();
  const at = (id: string) => {
    if (!found.has(id)) found.set(id, { parts: [], closed: new Set(), tags: new Set() });
    return found.get(id)!;
  };
  const say = (id: string, tag: Tag, part: string): void => {
    at(id).parts.push(part);
    at(id).tags.add(tag);
  };

  // The town's people: every one of them waits for the same thing first.
  const open = isUnlocked(s, 'world');
  const venue = (id: string, v: VenueKind): void => {
    if (!SETTLEMENT_BY_REGION[land]?.venues.includes(v)) return;
    const why = open ? closedVenue(s, land, v) : `${UNLOCK_BY_KEY.world.requirement} before the town deals with you.`;
    if (why) at(id).closed.add(why);
    else say(id, 'services', SERVES[v]);
  };
  for (const id of TOWNS[land] ?? []) {
    venue(id, 'market');
    for (const v of KITCHENS[land]?.[id] ?? []) venue(id, v);
    if (open && BOARDS[land]?.includes(id)) say(id, 'services', 'requests');
  }
  for (const [id, all] of Object.entries(KITCHENS[land] ?? {})) if (!TOWNS[land].includes(id)) for (const v of all) venue(id, v);

  // The sect's elders hear them; anybody else is only named.
  const mask = maskShut(s, 'sect');
  for (const [id, all] of Object.entries(PEOPLE_AT[land] ?? {})) {
    const elders = all.filter((p) => names.elders.has(p)).map((p) => ELDER_BY_ID[p].name);
    if (elders.length && !isUnlocked(s, 'sect')) at(id).closed.add(`${UNLOCK_BY_KEY.sect.requirement} before a sect will hear you.`);
    else if (elders.length && mask) at(id).closed.add(mask);
    else if (elders.length) {
      say(id, 'services', `sect business with ${listed(elders)}`);
      at(id).tags.add('people');
    }
    const known = all.filter((p) => names.known.has(p)).map((p) => COMPANION_BY_ID[p].name);
    if (known.length) say(id, 'people', listed(known));
  }

  // A craft is told once it is theirs. A place that is nothing but a bench says what opens it.
  for (const [id, crafts] of Object.entries(BENCHES_AT[land] ?? {}))
    for (const craft of crafts) {
      if (isUnlocked(s, `skill:${craft}`)) say(id, 'services', craft === 'cuisine' ? 'a stove to cook at' : SKILLS[craft].name.toLowerCase());
      else if (craft !== 'cuisine') at(id).closed.add(`${SKILLS[craft].name} opens: ${UNLOCK_BY_KEY[`skill:${craft}`].requirement}.`);
    }
  for (const [id, to] of Object.entries(BOATS[land] ?? {})) say(id, 'services', `a boat to ${to}`);
  if (isUnlocked(s, 'skill:fishing')) for (const id of BANKS_AT[land] ?? []) say(id, 'resources', 'fishing');

  for (const [id, ground] of Object.entries(GROUNDS_AT[land] ?? {})) {
    const def = HUNTING_GROUND_BY_ID[ground];
    say(id, 'danger', `hunting at ${inside(def.name)}`);
    if (begun.asks.some((r) => r.kind !== 'deliver' && (def.king === r.target || def.monsters.includes(r.target)))) at(id).tags.add('business');
  }
  const terror = terrorOf(s, land);
  if (terror && (terror.stage === 'lair' || terror.stage === 'studied')) say(LAIRS[land], 'danger', `the lair of ${plain(terror.def.name)}`);

  // What is brought is brought to whoever keeps the board. Everything else ends or begins by coming to the land: its town stands for it.
  if (begun.brings) for (const id of BOARDS[land] ?? ['arrival']) at(id).tags.add('business');
  if (begun.comes) at('arrival').tags.add('business');

  return [...found].map(([id, m]) => ({ land, id, line: sentence(m.parts.join(', ')), closed: [...m.closed].join(' '), tags: [...m.tags] }));
}

/**
 * Everything the map can say of every land and its marks at once: it is small, and the map is opened to compare. `places`: the new
 * places they know, have heard of or guess at (doorPlace.ts), by their ids in shared/world.
 */
export function mapWords(g: Game): { lands: LandWords[]; marks: MarkWords[]; places: PlaceOnMap[] } {
  const s = g.state;
  const lands: LandWords[] = [];
  const marks: MarkWords[] = [];
  // Too weak for a land is too weak for it on the road as well: only the realm is asked here.
  const still: GameState = { ...s, map: { ...s.map, travellingTo: null } };
  for (const land of Object.keys(LAIRS)) {
    const def = REGION_MAP_BY_ID[land];
    const seen = currentRegionId(s) === land || s.map.visited.includes(land);
    const begun = begunIn(s, land);
    const names = namesIn(g, land);
    const people = [...(APART[land] ?? []), ...Object.values(PEOPLE_AT[land] ?? {}).flat()].filter((p) => names.known.has(p)).map((p) => COMPANION_BY_ID[p].name);
    // What grows in a land is known once they have been there, as on the website's place sheet.
    const grows = seen ? def.natives.map((n) => plain(itemName(n.itemId))) : [];
    const danger = regionDanger(def.danger);
    const under: LandWords['under'] = { danger };
    if (people.length) under.people = people.length > 3 ? `${people.slice(0, 3).join(', ')} and ${people.length - 3} more` : listed(people);
    if (grows.length) under.resources = grows.length > 3 ? `${grows.slice(0, 3).join(', ')} and more` : listed(grows);
    if (begun.under) under.business = begun.under;
    lands.push({
      id: land, danger, warn: shut(still, land), under, begun: begun.lines,
      // Its hunting grounds are places like any other: not named before they have set foot in the land.
      line: seen ? `${sentence(`hunting at ${listed(HUNTING_GROUNDS.filter((h) => h.regionId === land).map((h) => inside(h.name)))}`)} What grows here: ${listed(grows)}.` : '',
    });
    marks.push(...marksOf(g, land, begun, names));
  }
  return { lands, marks, places: placesOnMap(s) };
}
