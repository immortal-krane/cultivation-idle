// Which building this is, what stands in it and what is seen there now. An id is "<land>/<town or village>/<what the house is
// used for>/<thing>@<hour>#<seed>", as "willowmere/millrace/barn/sacks@14#3071". The seed is the house's own number, so that a
// house stays the house it was; the client gives it, and the hour of its walk.
//
// Kept of all this: on how many days a door in this town was opened to them, and the day's pay for a hand lent.
import { REGION_MAP_BY_ID } from '../../data/map';
import type { GameState } from '../../engine/state';
import { timesMet, walkDay } from '../../engine/systems/known';
import type { WorkPay } from '../../engine/systems/knownGive';
import { calendar } from '../../engine/systems/time';
import { inHours } from '../tasks/run';
import { SHIPPED_ROOMS } from './shipped';
import type { Only, RoomAct, RoomKind, RoomKindId, RoomLine, RoomThing } from './types';

/** Every kind of building that is in the game. The drafts are not (spots/list.ts). */
export const ROOM_BY_ID = new Map<string, RoomKind>(SHIPPED_ROOMS.map((k) => [k.id, k]));

/** What the Steam world calls a room (Unity: Doorway.Kind, Doorway.use, the kit's trades), and the kind of building it is. */
export const CALLED: Record<RoomKindId, string[]> = {
  herbs: ['pharmacy', 'herbHall'],
  shop: ['cloth', 'pottery', 'mixed'],
  // A stall by its wares (art/blender/steamkit/market.py, WARES).
  stall: ['market', 'stallProduce', 'stallFabric', 'stallSteamers', 'stallFish', 'stallTalismans', 'stallLanterns', 'stallWeapons', 'stallTea', 'stallJade', 'stallHerbs', 'stallSpices', 'stallPottery'],
  smithy: ['workshop', 'forge', 'dyer', 'lanternMaker'],
  inn: ['caravanserai', 'guestCourt'],
  teahouse: ['tea'],
  auction: ['auctionHouse'],
  office: ['guard', 'archive', 'registry', 'audience', 'government'],
  hall: ['cultivation', 'union'],
  arena: ['ring', 'duelHall'],
  shrine: ['temple', 'pagoda', 'bellHall'],
  library: ['scriptures', 'study', 'books'],
  sect: ['mission', 'infirmary', 'refectory', 'talismans', 'armoury', 'meditation', 'lecture', 'treasury', 'pills', 'pillHall', 'beastHall', 'starHall', 'quarters', 'council', 'throne', 'dorm', 'schoolKitchen', 'pupils'],
  home: ['house', 'family', 'weaver', 'scholar', 'res', 'residence'],
  farm: ['farmer', 'yard', 'field'],
  barn: ['shed', 'mill', 'granary', 'loft'],
  cavern: ['cave', 'mine', 'spring', 'hermit', 'den', 'tomb', 'ruin'],
  academy: ['martialAcademy', 'drillHall'],
  chamber: ['cultivationChamber', 'seclusion', 'retreat', 'cell'],
  pavilion: ['daoPavilion', 'debate'],
  exam: ['examHall', 'trial'],
  discipline: ['punishment', 'silentCells'],
  clanhall: ['clan', 'ancestralHall'],
  garden: ['herbGarden', 'glasshouse', 'terraceGarden'],
  stable: ['stables', 'mews', 'camelYard'],
  nursery: ['beastNursery', 'beastClinic', 'hatchery'],
  bathhouse: ['bath', 'washhouse', 'hotSpring'],
  alchemist: ['pillShop', 'alchemyShop'],
  refinery: ['artifacts', 'artifactWorkshop'],
  talismanShop: ['talismanSeller'],
  formationShop: ['arrayShop'],
  beastShop: ['beastSeller'],
  armourer: ['armourShop'],
  weaponShop: ['weapons', 'swordShop'],
  appraiser: ['appraisal'],
  clinic: ['doctor'],
  bank: ['moneychanger'],
  strongroom: ['warehouse', 'storage'],
  antiques: ['antiqueShop', 'pawnshop'],
  eatery: ['restaurant', 'spiritKitchen'],
  brewery: ['wineShop'],
  tailor: ['tailorShop'],
  jeweller: ['jewellery'],
  joinery: ['joiner', 'carpenter', 'furnitureShop'],
  potter: ['potteryWorkshop'],
  paperShop: ['paperMaker', 'paperMill'],
  guild: ['merchantGuild'],
  bounty: ['bountyOffice'],
  courier: ['messenger'],
  ferryOffice: ['ferry'],
  shipyard: ['boatyard'],
  fishShop: ['fishmonger', 'netShop'],
  property: ['propertyOffice', 'landOffice'],
};
const KIND_OF = new Map(Object.entries(CALLED).flatMap(([kind, all]) => [kind, ...all].map((x) => [x.toLowerCase(), kind as RoomKindId])));
/** The kind of building a room is by the client's word for it. A dwelling has no word of its own there. */
export const kindOf = (use: string): RoomKindId | null => (use === '' ? 'home' : (KIND_OF.get(use.toLowerCase()) ?? null));

/** `use`: the client's own word for the room, by which one house of a kind differs from another. */
export interface Room { land: string; town: string; kind: RoomKind; thing: RoomThing; hour: number; seed: number; use?: string }
/** Whether a line, a thing or an act belongs to this house. */
export const isIn = (r: { land: string; use?: string }, o: Only): boolean => (!o.lands || o.lands.includes(r.land)) && (!o.uses || o.uses.some((x) => x.toLowerCase() === r.use?.toLowerCase()));
const TOWN = /^[A-Za-z][A-Za-z0-9_-]{0,23}$/;

export function roomAt(id: string): Room | null {
  const m = /^([^/]+)\/([^/]+)\/([^/]*)\/([^/@#]+)(?:@([\d.]*))?(?:#(-?\d+))?$/.exec(id);
  if (!m || !Object.hasOwn(REGION_MAP_BY_ID, m[1]) || !TOWN.test(m[2])) return null;
  const kind = ROOM_BY_ID.get(kindOf(m[3]) ?? '');
  const thing = kind?.things.find((x) => x.id === m[4]);
  if (!kind || !thing || !isIn({ land: m[1], use: m[3] }, thing)) return null;
  const h = m[5] ? Number(m[5]) : NaN;
  return { land: m[1], town: m[2], kind, thing, hour: h >= 0 && h <= 24 ? h % 24 : NaN, seed: Math.abs(Number(m[6] ?? 0)), use: m[3] };
}

/** The same number for the same words, always. */
export function pick(words: string, of: number): number {
  let h = 2166136261;
  for (const c of words) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 13;
  return (Math.imul(h, 0x5bd1e995) >>> 0) % of;
}

// ---- The families of a town

/** Under this name the days are counted on which a door was opened to them here. One for the whole town, not one for a house. */
export const homesId = (r: Room): string => `${r.land}:room.${r.town}.homes`;
export const daysKnown = (s: GameState, r: Room): number => timesMet(s, homesId(r));
/** Whether they may touch it. */
export const mayUse = (s: GameState, r: Room): boolean => !r.thing.leave || daysKnown(s, r) >= r.thing.leave.days;
/** One house in twelve has a story, and it is always the same house and the same story. */
export const storyOf = (r: Room): string => {
  const all = r.kind.stories ?? [];
  return all.length && r.seed % 12 === 5 ? all[pick(`${r.land}/${r.town}#${r.seed}`, all.length)] : '';
};
export const STORY_DAYS = 3;

// ---- What is seen

/** The line of this house this week, of those that fit now. What is said only to somebody known comes before what anybody is told. */
export function sayOf(s: GameState, r: Room): string {
  const season = calendar(s).season, known = daysKnown(s, r);
  const fits = (l: RoomLine) => isIn(r, l) && (!l.hours || (!Number.isNaN(r.hour) && inHours(r.hour, l.hours))) && (!l.seasons || l.seasons.includes(season)) && known >= (l.known ?? 0);
  const all = r.thing.says.filter(fits);
  const best = Math.max(0, ...all.map((l) => l.known ?? 0));
  const from = all.filter((l) => (l.known ?? 0) === best);
  return from.length ? from[pick(`${r.kind.id}/${r.thing.id}#${r.seed}/${Math.floor(walkDay(s) / 7)}`, from.length)].says : '';
}

// ---- A hand lent

type Work = Extract<RoomAct, { is: 'work' }>;
/** Whoever works in a room anywhere in a land is paid once that day: more doors are not more pay. */
export const workId = (r: Room): string => `${r.land}:room.work`;
/** Nothing in Willowmere, whose own places pay what a day there may. */
export const workPay = (r: Room): WorkPay | null => (r.land === 'willowmere' ? null : { stones: r.land === 'azureFoothills' ? 2 : 4 });
/** Which answer is right in this house today. */
export const rightOf = (s: GameState, r: Room, w: Work): Work['among'][number] => w.among[pick(`${r.land}/${r.town}#${r.seed}/${walkDay(s)}`, w.among.length)];
