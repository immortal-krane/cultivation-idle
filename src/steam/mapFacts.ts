// Where a place lies and what sort of place it is, for the map (mapMarks.ts): the few numbers of shared/world that the engine has to
// know, worked out by one function. It holds no words of a place and no names.
//
// The engine never reads shared/world itself, for that is every place that was ever planned. What it has is mapShipped.ts, the facts
// of the places whose words the owner has read, written by `node scripts/ship-map.mjs`. The boats and the great stairs, which stand
// in the world already, are here by hand and held to the client's own plans by mapMarks.test.ts.

export type At = [east: number, north: number];
/** The shape in ink. The client's MarkKind (MapPlan.cs) has the same names in the same order: a new one goes last, in both. */
export const PIN_KINDS = ['town', 'village', 'sect', 'hall', 'place', 'under', 'shop', 'craft', 'drill', 'shrine', 'boat', 'cart', 'wild'] as const;
export type PinKind = (typeof PIN_KINDS)[number];
/** From how far a mark is seen: 0 the whole world, 1 a region, 2 the country round, 3 the streets. */
export type Zoom = 0 | 1 | 2 | 3;
export type RideKind = 'lift' | 'cable' | 'sled' | 'boat';

export interface PlaceFact {
  at: At;
  /** Metres above the sea of the maps, where it is known. */
  up?: number;
  reach: number;
  kind: PinKind;
  zoom: Zoom;
  /** Everybody knows what sort of place it is, so its shape may be shown to whoever has only heard of it. */
  plain?: true;
  /** It is never set on the map: somebody who wanders, whom one only meets. */
  never?: true;
  /** The mark of the client's own sheet that is this place already. */
  on?: string;
  /** A way down there. */
  mouth?: At;
  /** The place itself lies under the ground or the water, and not only a cellar of it. */
  under?: true;
  /** What else it goes by: the hour, the weather, the tide, a boat. */
  by?: string[];
  realm?: number;
  /** Whose it is, and from which rank on (data/sects.ts, SECT_RANKS). `part`: only the inner part. */
  sect?: string;
  rank?: number;
  part?: true;
  /** Where whoever or whatever stands there is by day, for the streets. */
  who?: Record<string, At>;
  /** The marks of its tasks that lie far from it, by the word of the task's mark. */
  out?: Record<string, At>;
  rides?: { id: string; kind: RideKind; from: At; to: At; up: [number, number] }[];
}

// ---- What shared/world has of it

interface Day { hours?: [number, number]; at?: At; walk?: At[]; room?: string; inside?: string }
interface Run {
  rooms?: Record<string, At>;
  people?: { id: string; day?: Day[] }[];
  things?: Record<string, { at?: At; inside?: string }>;
  marks?: Record<string, { at?: At; inside?: string }>;
  rides?: { id: string; kind: string; line: At[]; up?: number[] }[];
  down?: { at: At };
}
/** One of shared/world/places.json, sect-districts.json or town-spots.json, whichever it is. */
export interface RawPlace {
  id: string; at: At; reach: number; realm?: number;
  height?: number; category?: string; map?: { depth: number; known: string }; access?: { is: string; by?: string[] };
  needs?: { kind: string }[]; wants?: { kind: string }[];
  sect?: string; opens?: string;
  site?: string; main?: boolean; kind?: string;
}
/** The same place as it was laid out (shared/world/spots/<land>.json). */
export interface LaidPlace { at?: At; reach?: number; run?: Run }

const KIND_OF: Record<string, PinKind> = {
  town: 'village', village: 'village', port: 'boat', 'minor sect': 'sect', 'part of a great sect': 'hall', 'merchant outpost or inn': 'shop', 'hidden market': 'shop',
  'training ground': 'drill', 'temple or shrine': 'shrine', underground: 'under', 'hidden cave': 'under', 'mine or deposit': 'under', 'beast territory': 'wild', 'bandit or rogue camp': 'wild',
  'wandering encounter': 'cart',
};
/** What lies under the ground or the water: these always, and those when the world has an inside or a way down for them. */
const UNDER = ['underground', 'hidden cave', 'hidden island'], MAY_BE_UNDER = ['immortal tomb', 'ruin', 'secret realm'];
const RANKS = ['Servant', 'Outer Disciple', 'Inner Disciple', 'Core Disciple', 'Elder'];
const REALM_NAMES: Record<string, number> = { 'Core Formation': 3, 'Nascent Soul': 4, 'Spirit Severing': 5 };
const FAR = 60;

const whole = (p: At): At => [Math.round(p[0]), Math.round(p[1])];
const between = (a: At, b: At): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Whom a district lets in, by what sect-districts.json says of it: "Inner Disciples; the bench outside for anyone". */
function letIn(opens: string): Pick<PlaceFact, 'rank' | 'realm' | 'part'> {
  const open = /\banyone\b/i.test(opens);
  const part = open ? { part: true as const } : {};
  const realm = Object.keys(REALM_NAMES).find((r) => opens.includes(r));
  // Beds and lessons are not walls: only what is shut to whoever comes is told here.
  const says = opens.replace(/(beds|desks|lessons) for \w+( Disciples)?/g, '');
  const rank = RANKS.findIndex((r) => says.includes(r));
  return { ...(rank > 0 && { rank, ...part }), ...(realm && { realm: REALM_NAMES[realm], ...part }) };
}

function standsAt(run: Run, days: Day[] | undefined): At | undefined {
  const noon = days?.find((d) => !d.hours || (d.hours[0] <= d.hours[1] ? d.hours[0] <= 12 && d.hours[1] > 12 : d.hours[0] <= 12 || d.hours[1] > 12)) ?? days?.[0];
  return noon?.at ?? noon?.walk?.[0] ?? (noon?.room ? run.rooms?.[noon.room] : undefined);
}

export function factOf(raw: RawPlace, laid: LaidPlace = {}): PlaceFact {
  const at = laid.at ?? raw.at, run = laid.run ?? {}, reach = laid.reach ?? raw.reach;
  const town = raw.site !== undefined, district = !town && raw.opens !== undefined;
  const cavern = [...(raw.needs ?? []), ...(raw.wants ?? [])].some((n) => n.kind === 'cavern');
  const under = UNDER.includes(raw.category ?? '') || (MAY_BE_UNDER.includes(raw.category ?? '') && (cavern || !!run.down));
  const kind: PinKind = under ? 'under' : town ? (raw.main ? 'town' : 'village') : district ? (/Gate$|:lampRoad$|:thunderFoot$/.test(raw.id) ? 'sect' : 'hall') : (KIND_OF[raw.category ?? ''] ?? 'place');
  const depth = town ? (raw.main ? 1 : 2) : district ? (kind === 'sect' ? 2 : 3) : (raw.map?.depth ?? 3);
  const by = (raw.access?.by ?? []).filter((x) => x !== 'realm' && x !== 'rank');
  const who: Record<string, At> = {}, out: Record<string, At> = {};
  for (const p of run.people ?? []) { const q = standsAt(run, p.day); if (q) who[p.id] = whole(q); }
  for (const [id, x] of Object.entries(run.things ?? {})) if (x.at) who[id] = whole(x.at);
  for (const [id, m] of Object.entries(run.marks ?? {})) if (m.at && between(m.at, at) > reach + FAR) out[id] = whole(m.at);
  const rides = (run.rides ?? []).map((r) => ({
    id: r.id, kind: r.kind as RideKind, from: whole(r.line[0]), to: whole(r.line[r.line.length - 1]), up: [r.up?.[0] ?? 0, r.up?.[r.line.length - 1] ?? 0] as [number, number],
  }));
  return {
    at: whole(at), ...(raw.height !== undefined && { up: raw.height }), reach: Math.round(reach), kind, zoom: Math.max(0, Math.min(3, depth - 1)) as Zoom,
    ...((town || district || raw.map?.known === 'common' || raw.map?.known === 'heard') && { plain: true as const }),
    ...(raw.map?.known === 'never' && { never: true as const }),
    ...(town && { on: raw.main ? 'arrival' : `town:${raw.site}` }),
    ...(run.down && { mouth: whole(run.down.at) }), ...(under && { under: true as const }), ...(by.length && { by }),
    ...(raw.access?.by?.includes('realm') && raw.realm && { realm: raw.realm }),
    ...(raw.sect && { sect: raw.sect }), ...(raw.opens && letIn(raw.opens)),
    ...(Object.keys(who).length && { who }), ...(Object.keys(out).length && { out }), ...(rides.length && { rides }),
  };
}

export interface RawWorld { places: RawPlace[]; laid: Record<string, LaidPlace> }
/** Whom and what each of these places has words for. What is laid out beyond that has not had its yes. */
export const namedIn = (spots: { id: string; people?: { id: string }[]; things?: { id: string }[] }[]): Record<string, string[]> =>
  Object.fromEntries(spots.map((x) => [x.id, [...(x.people ?? []), ...(x.things ?? [])].map((y) => y.id)]));

const only = (f: PlaceFact, named?: string[]): PlaceFact => {
  if (!named || !f.who) return f;
  const { who, ...rest } = f, left = Object.entries(who).filter(([id]) => named.includes(id));
  return { ...rest, ...(left.length && { who: Object.fromEntries(left) }) };
};

/** The facts of these places, or of all there are. One that shared/world does not know is left out. With `named`, a place there tells of nobody and nothing else. */
export function factsOf(world: RawWorld, ids?: Iterable<string>, named?: Record<string, string[]>): Record<string, PlaceFact> {
  const wanted = ids && new Set(ids);
  return Object.fromEntries(world.places.filter((p) => !wanted || wanted.has(p.id)).sort((a, b) => a.id.localeCompare(b.id)).map((p) => [p.id, only(factOf(p, world.laid[p.id]), named?.[p.id])]));
}

// ---- What stands in the world already

export interface Pier { land: string; mark: string; at: At }
/** The boats that go from pier to pier, five over the open sea and one out to the wreck, by the marks they lie at (the client's plans, `ferries`; mapWords.ts, BOATS). */
export const SAILS: { id: string; ends: [Pier, Pier] }[] = [
  { id: 'coastIsles', ends: [{ land: 'leviathanCoast', mark: 'ferryPier', at: [9114, -750] }, { land: 'thousandIsles', mark: 'westPier', at: [9149, -2155] }] },
  { id: 'mirageIsles', ends: [{ land: 'mirageSands', mark: 'mirageFerry', at: [8163, -2860] }, { land: 'thousandIsles', mark: 'eastPier', at: [9261, -2155] }] },
  { id: 'isleDivers', ends: [{ land: 'thousandIsles', mark: 'pearlQuay', at: [9203, -2135] }, { land: 'thousandIsles', mark: 'diversHouse', at: [8690, -2487] }] },
  { id: 'isleCove', ends: [{ land: 'thousandIsles', mark: 'netmendPier', at: [8764, -2000] }, { land: 'thousandIsles', mark: 'covePier', at: [8520, -2600] }] },
  { id: 'goldRing', ends: [{ land: 'thousandIsles', mark: 'town:goldsteps', at: [9748, -2094] }, { land: 'thousandIsles', mark: 'ringPier', at: [9804, -3110] }] },
  { id: 'poolWreck', ends: [{ land: 'thousandIsles', mark: 'wreckPool', at: [9549, -3037] }, { land: 'thousandIsles', mark: 'wreckHold', at: [9521, -3011] }] },
];
export type High = [east: number, north: number, up: number];
/** The great stairs (the client's plans, `stairs`), each by the marks beside it: one that nobody has stood at is not told of. */
export const STAIRS: { id: string; land: string; name: string; marks: string[]; foot: High; head: High }[] = [
  { id: 'longStair', land: 'cloudpiercer', name: 'the Long Stair', marks: ['stairGate', 'skyHall'], foot: [8485, 3035, 110], head: [8560, 3252, 260] },
  { id: 'sectStair', land: 'kunlun', name: 'the stair of the fallen sect', marks: ['colonnadeEast', 'swordCourt'], foot: [7985, 872, 178], head: [7985, 950, 203] },
  { id: 'palaceStair', land: 'thousandIsles', name: 'the Palace Stair', marks: ['arrival'], foot: [9200, -1944, 4], head: [9200, -1864, 26] },
  { id: 'cliffStair', land: 'thousandIsles', name: 'the stair to the cliff pagoda', marks: ['cliffPagoda'], foot: [9296, -1621, 10], head: [9306, -1667, 24] },
  { id: 'fortStair', land: 'thousandIsles', name: 'the stair to the sea fort', marks: ['seaFort'], foot: [9373, -2188, 4], head: [9349, -2188, 14] },
  { id: 'templeStair', land: 'thousandIsles', name: 'the stair to the hanging temple', marks: ['hangingTemple'], foot: [9313.5, -1663.5, 24], head: [9327, -1652, 32] },
];
