import ANCHOR_DATA from './buildingAnchors.json';
import cloudrest from './towns/cloudrest.json';
import willowmere from './towns/willowmere.json';
import blackwindMarshOut from './outskirts/blackwindMarsh.json';
import cloudpiercerOut from './outskirts/cloudpiercer.json';
import emberWastesOut from './outskirts/emberWastes.json';
import fallenBattlefieldOut from './outskirts/fallenBattlefield.json';
import frostpeakOut from './outskirts/frostpeak.json';
import ghostlightFensOut from './outskirts/ghostlightFens.json';
import kunlunOut from './outskirts/kunlun.json';
import leviathanCoastOut from './outskirts/leviathanCoast.json';
import mirageSandsOut from './outskirts/mirageSands.json';
import redDustOut from './outskirts/redDust.json';
import soulValleyOut from './outskirts/soulValley.json';
import southernWildsOut from './outskirts/southernWilds.json';
import thousandIslesOut from './outskirts/thousandIsles.json';
import venomJungleOut from './outskirts/venomJungle.json';

/**
 * A town laid out by hand (docs/3D-WORLD-PLAN.md, stage 62): one file per town in `towns/`, the one
 * place its positions are edited. Each thing has an id that never changes, what it is, where it
 * stands and which way it faces, and which edition draws it. The file also keeps the town's lanes,
 * the routes the tests walk, and whatever the land had before the town that must not wander
 * (gathering spots, landmarks, farms, ponds).
 *
 * What is inside a building (its door, the foot of its steps, its sign, its keeper, where you stand
 * to be offered the door) belongs to its Blender recipe (art/blender/<name>.py, ANCHORS) and arrives
 * here as buildingAnchors.json (npm run anchors).
 *
 * site.ts works out the rest from this: heights, foundations, doors, what you bump into. The corner
 * map and the Steam layout (npm run layout) read that result, so one edit moves all of them.
 */

export type Edition = 'all' | 'steam';
export type BuildingType = 'auction' | 'restaurant' | 'teahouse' | 'shrine' | 'well' | 'house' | 'hut';

interface Stood {
  /** Never changes once a release has shipped it: saves, tests and the Steam game know things by it. */
  id: string;
  /** Metres as built: x east, z south, from the middle of the square. */
  x: number;
  z: number;
  /** Degrees: 0 faces south, 90 east, 180 north, -90 west. */
  rot: number;
  edition: Edition;
}
export interface TownBuilding extends Stood {
  type: BuildingType;
  /** A house drawn as something else: an apothecary, a pair of shophouses. */
  model?: string;
  /** Its plot, across and front to back, where it is not its type's own: metres as built. */
  size?: [number, number];
  /** What the heads-up display calls the ground round it, where it is a place of its own (a fortress's keep). */
  name?: string;
  /** An arch you walk through, not a building: half the width of its way through, stone either side. */
  through?: number;
  /** Stands in the water by design: on its own island of raised ground, or on stilts over it (no ground raised). */
  inWater?: 'island' | 'stilts';
  /** Metres over the town's ground its own ground stands, where it is not the land's: the Star Halls up level with the Nine Star gate. */
  ground?: number;
}
/** Water the map paints: a river's line, half its bed's width and how far its banks run up. A race is a mill's own narrow channel. */
export interface TownRiver {
  id: string;
  points: [number, number][];
  halfWidth: number;
  bank: number;
  race?: boolean;
}
/** Where a way out crosses the water: the bridge's middle, the way it runs, how long it is and how high it humps. */
export interface TownBridge {
  id: string;
  name?: string;
  x: number;
  z: number;
  rot: number;
  span: number;
  rise: number;
}
/** A named place on the town's walking route: where the heads-up display says you are. */
export interface TownStop {
  id: string;
  name: string;
  x: number;
  z: number;
  r: number;
}
/** Something that is not a building: a pier out over the water, a boat, the mill's great wheel, a planted tree, a prop, a low wall round a courtyard. */
export interface TownExtra extends Stood {
  kind: 'pier' | 'boat' | 'millWheel' | 'tree' | 'prop' | 'wall' | 'bridge';
  /** A tree's or a prop's model. */
  model?: string;
  /** A pier's or a wall's length; a tree's size beside its model's own. */
  length?: number;
  scale?: number;
  /** A wall's height in storeys, where it is not a low garden wall: a fortress's curtain is 2 or 3. */
  storeys?: number;
  /**
   * A bridge over a gorge (site.ts): from `a` to `b`, level with the town's ground, `width` wide,
   * laid as spans of its model `span` metres long; a road along it is carried, not built up under it.
   */
  a?: [number, number];
  b?: [number, number];
  width?: number;
  span?: number;
  /** A bridge's or a prop's name, where it is a place of its own: the heads-up display names it as you reach it. */
  name?: string;
}
/** Ground kept for the Steam game's fuller districts: nothing of the first release is built on it. */
export interface TownReserve {
  id: string;
  name: string;
  edition: 'steam';
  points: [number, number][];
  /** The stop where its lanes join the route again. */
  rejoins?: string;
}
/** A dry way over the water to a house that stands out in it (site.ts, dryGround): a low earth bank, or planks on posts. */
export interface DryWay {
  id: string;
  points: [number, number][];
  width: number;
  planks?: boolean;
  edition: Edition;
}
export interface TownLane {
  id: string;
  /** 'main' for the lane through the square, or the region the road at its end leads to. */
  to: string;
  width: number;
  points: [number, number][];
}
export interface TownRoute {
  id: string;
  name: string;
  /** A building's id (its prompt, in front of its door), a stop's id, or a point. */
  via: (string | [number, number])[];
}
export interface TownPlan {
  id: string;
  regionId: string;
  note?: string;
  buildings: TownBuilding[];
  stalls: Stood[];
  lanterns: Stood[];
  lanes: TownLane[];
  routes: TownRoute[];
  pinned?: { spots?: [number, number][]; landmarks?: Record<string, [number, number]>; farms?: [number, number][]; ponds?: [number, number][]; grounds?: Record<string, [number, number]>; secrets?: Record<string, [number, number]> };
  /** The levelled ground of its square, where that is not its tier's own. */
  ground?: { r: number; falloff: number };
  /** Where you arrive, and the way you face (degrees), where that is not outside the south gate. */
  spawn?: { x: number; z: number; facing: number };
  /** Where the teleportation array stands. */
  array?: [number, number];
  water?: { rivers: TownRiver[] };
  /** A road out drawn by the map, by the region it leads to: from the square to where the plain road begins. */
  ways?: Record<string, [number, number][]>;
  /** The square paved, west, north, east and south edges, a kerb round it with gaps where lanes come in: each the side (n, s, e or w), where along it, and how wide. */
  square?: { x0: number; z0: number; x1: number; z1: number; gaps: [string, number, number][] };
  /** Paths that lead nowhere else: down to a landing, along a bank. */
  paths?: TownLane[];
  bridges?: TownBridge[];
  stops?: TownStop[];
  extras?: TownExtra[];
  banks?: DryWay[];
  /** The props that dress it, each where it stands; without this a town is dressed by rule (site.ts, dress). */
  props?: (Stood & { model: string })[];
  reserved?: TownReserve[];
}

const PLANS = [cloudrest, willowmere] as unknown as TownPlan[];
export const TOWN_PLANS: Record<string, TownPlan> = Object.fromEntries(PLANS.map((p) => [p.regionId, p]));

/**
 * What a region's map sheet paints round a town that is still laid by its size's rule (docs/map-sheets,
 * MORTAL-LANDS-SHEETS.md): its hamlets, farmsteads, mills, manors and shrines, the fields and groves
 * between them. One file per region in `outskirts/`, written like a town plan's buildings and extras
 * (metres as built, the town's square at the origin). It also pins the gathering spots, landmarks,
 * hunting grounds, secrets, farms and ponds where they stood before, since those are searched for
 * clear of everything built and would otherwise wander.
 */
export interface Outskirts {
  regionId: string;
  note?: string;
  pinned: NonNullable<TownPlan['pinned']>;
  buildings: TownBuilding[];
  extras?: TownExtra[];
  banks?: DryWay[];
  /**
   * Tracks the map draws out here (a ramp up onto a plateau, a way through a breach): each runs
   * along the land as it lies at its points, so one from the meadow to a shelf climbs its cliff.
   */
  paths?: { id: string; points: [number, number][]; width: number; edition: Edition; heights?: number[]; stairs?: boolean }[];
  /** Pools the map paints out here, filled with the region's own water: x, z and radius. */
  lakes?: [number, number, number][];
  /**
   * A road out the map draws its own way, by the region it leads to: the points it runs through
   * from the town's edge on its way to that region's road stone (site.ts, the wilds).
   */
  ways?: Record<string, [number, number][]>;
}
const OUTSKIRT_FILES = [blackwindMarshOut, cloudpiercerOut, emberWastesOut, fallenBattlefieldOut, frostpeakOut, ghostlightFensOut, kunlunOut, leviathanCoastOut, mirageSandsOut, redDustOut, soulValleyOut, southernWildsOut, thousandIslesOut, venomJungleOut] as unknown as Outskirts[];
export const OUTSKIRTS: Record<string, Outskirts> = Object.fromEntries(OUTSKIRT_FILES.map((o) => [o.regionId, o]));

/** How much bigger buildings are built than their plots are written (site.ts, BUILD_SCALE, which a test holds to this). */
export const BUILT = 1.15;

export const rad = (deg: number): number => (deg * Math.PI) / 180;

/** The lane a plan gives to a road out (or 'main'), if any. */
export function laneTo(plan: TownPlan | undefined, to: string): TownLane | undefined {
  return plan?.lanes.find((l) => l.to === to);
}

/** A building's footprint in metres as built, across and front to back, by what it is. */
export function plotOf(b: Pick<TownBuilding, 'type' | 'model' | 'size'>, scale: number): { w: number; d: number; aside?: number } {
  // A size written in the plan is as built already; `scale` 1 asks for it in the town's own frame.
  if (b.size) return { w: (b.size[0] / BUILT) * scale, d: (b.size[1] / BUILT) * scale };
  if (b.type === 'hut') return { w: 6 * scale, d: 5 * scale };
  if (b.type === 'auction') return { w: 12 * scale, d: 9 * scale };
  if (b.type === 'shrine') return { w: 4 * scale, d: 4 * scale };
  if (b.type === 'well') return { w: 3.6 * scale, d: 3.6 * scale };
  if (b.model === 'shophouse') return { w: 3.5 * scale, d: 7 * scale, aside: 1.95 * scale };
  if (b.model === 'inn') return { w: 10 * scale, d: 7 * scale };
  return { w: 7 * scale, d: 7 * scale };
}

// ---- Anchors ------------------------------------------------------------------------------------

export type AnchorName = 'door' | 'stepFoot' | 'sign' | 'keeper' | 'prompt';
export interface ModelAnchors {
  box: { min: number[]; max: number[] };
  anchors: Record<AnchorName, number[]>;
}
export const BUILDING_ANCHORS = ANCHOR_DATA as unknown as Partial<Record<string, ModelAnchors>>;

/** The eaves every model without its own stands on (buildingModels.ts, EAVES). */
const EAVES = 2;

/**
 * How a model is fitted to a footprint: buildingModels.ts's `fitBuilding`, kept here too so the
 * layout can use it without the drawing code (townPlan.test.ts holds the two together).
 */
export function fitOf(box: { min: number[]; max: number[] }, p: { w: number; d: number }, eaves: [number, number] = [EAVES, EAVES]): { scale: [number, number, number]; offset: [number, number, number] } {
  const sx = (p.w + eaves[0]) / Math.max(1e-6, box.max[0] - box.min[0]);
  const sz = Math.min(sx, (p.d + eaves[1]) / Math.max(1e-6, box.max[2] - box.min[2]));
  const sy = (sx + sz) / 2;
  return { scale: [sx, sy, sz], offset: [-((box.min[0] + box.max[0]) / 2) * sx, -box.min[1] * sy, -((box.min[2] + box.max[2]) / 2) * sz] };
}

/** An anchor of `model` on a piece, in the piece's own frame: x along its front, y up, z out of its front. */
export function anchorLocal(model: string, name: AnchorName, p: { w: number; d: number }): [number, number, number] | null {
  const m = BUILDING_ANCHORS[model];
  if (!m) return null;
  const { scale, offset } = fitOf(m.box, p);
  const a = m.anchors[name];
  return [a[0] * scale[0] + offset[0], a[1] * scale[1] + offset[1], a[2] * scale[2] + offset[2]];
}

/** The same anchor in the region: where it is on the ground, and how far above the building's foot. */
export function anchorAt(model: string, name: AnchorName, p: { x: number; z: number; rot: number; w: number; d: number }): { x: number; z: number; up: number } | null {
  const l = anchorLocal(model, name, p);
  if (!l) return null;
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  return { x: p.x + l[0] * c + l[2] * s, z: p.z - l[0] * s + l[2] * c, up: l[1] };
}

// ---- Checking a plan ----------------------------------------------------------------------------

interface Rect { x: number; z: number; w: number; d: number; rot: number }

function corners(r: Rect) {
  const c = Math.cos(r.rot);
  const s = Math.sin(r.rot);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
    const lx = (u * r.w) / 2;
    const lz = (v * r.d) / 2;
    return { x: r.x + lx * c + lz * s, z: r.z - lx * s + lz * c };
  });
}

/** Two turned rectangles overlap unless some edge direction separates them. */
export function rectsOverlap(a: Rect, b: Rect): boolean {
  const ca = corners(a);
  const cb = corners(b);
  for (const poly of [ca, cb]) {
    for (let i = 0; i < 4; i++) {
      const p1 = poly[i];
      const p2 = poly[(i + 1) % 4];
      const nx = p2.z - p1.z;
      const nz = p1.x - p2.x;
      const pa = ca.map((p) => p.x * nx + p.z * nz);
      const pb = cb.map((p) => p.x * nx + p.z * nz);
      if (Math.max(...pa) <= Math.min(...pb) + 1e-6 || Math.max(...pb) <= Math.min(...pa) + 1e-6) return false;
    }
  }
  return true;
}

/** How far a point is from a turned rectangle (0 inside it). */
function distToRect(x: number, z: number, r: Rect): number {
  const c = Math.cos(r.rot);
  const s = Math.sin(r.rot);
  const lx = (x - r.x) * c - (z - r.z) * s;
  const lz = (x - r.x) * s + (z - r.z) * c;
  return Math.hypot(Math.max(0, Math.abs(lx) - r.w / 2), Math.max(0, Math.abs(lz) - r.d / 2));
}

/** How far a point is from a line of points. */
export function distToLine(x: number, z: number, pts: [number, number][]): number {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i];
    const dx = pts[i + 1][0] - ax;
    const dz = pts[i + 1][1] - az;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - (ax + dx * t), z - (az + dz * t)));
  }
  return best;
}

/** Whether a point is inside a ring of points. */
export function inPolygon(x: number, z: number, pts: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, zi] = pts[i];
    const [xj, zj] = pts[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/** How far a lane's middle keeps from any plot: what you bump into starts 0.3 m inside a plot, so 1.2 m of clear ground. */
export const LANE_CLEAR = 0.9;
const TYPES: BuildingType[] = ['auction', 'restaurant', 'teahouse', 'shrine', 'well', 'house', 'hut'];
const ID = /^[a-z][A-Za-z0-9]*(\.[A-Za-z0-9]+)+$/;

/** The rectangles a plan's buildings stand on, as built (a pair of shophouses is two). */
export function plotsOf(plan: TownPlan, scale: number, edition: Edition = 'all'): (Rect & { id: string })[] {
  const out: (Rect & { id: string })[] = [];
  for (const b of plan.buildings) {
    if (b.edition === 'steam' && edition !== 'steam') continue;
    const plot = plotOf(b, scale);
    const r = rad(b.rot);
    for (const side of plot.aside ? [-plot.aside, plot.aside] : [0]) out.push({ id: b.id, x: b.x + Math.cos(r) * side, z: b.z - Math.sin(r) * side, w: plot.w, d: plot.d, rot: r });
  }
  for (const st of plan.stalls) if (st.edition !== 'steam' || edition === 'steam') out.push({ id: st.id, x: st.x, z: st.z, w: 3 * scale, d: 2 * scale, rot: rad(st.rot) });
  return out;
}

/**
 * What is wrong with a plan, in words, before anything is built from it: its shape, its ids, two
 * things on one spot, a lane through a wall. An empty list is a plan that can be laid.
 * `scale` is how much bigger buildings are built than their plots are written (site.ts, BUILD_SCALE).
 */
export function checkPlan(plan: TownPlan, scale: number, edition: Edition = 'steam'): string[] {
  const bad: string[] = [];
  const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
  if (!plan.id || !plan.regionId) bad.push('the plan needs an id and a regionId');
  const seen = new Set<string>();
  const stood = (kind: string, s: Stood) => {
    if (typeof s.id !== 'string' || !ID.test(s.id)) bad.push(`${kind} id "${s.id}" is not like "town.thing"`);
    else if (!s.id.startsWith(`${plan.id}.`)) bad.push(`${s.id} does not start with the town's id "${plan.id}."`);
    if (seen.has(s.id)) bad.push(`${s.id} is used twice`);
    seen.add(s.id);
    if (!num(s.x) || !num(s.z) || !num(s.rot)) bad.push(`${s.id} needs x, z and rot as numbers`);
    else if (Math.abs(s.rot) > 360) bad.push(`${s.id} has rot ${s.rot}: degrees, not radians`);
    if (s.edition !== 'all' && s.edition !== 'steam') bad.push(`${s.id} has edition "${s.edition}": 'all' or 'steam'`);
  };
  for (const b of plan.buildings) {
    stood('building', b);
    if (!TYPES.includes(b.type)) bad.push(`${b.id} is a "${b.type}", which no town has`);
    if (b.model && b.type !== 'house' && b.type !== 'hut') bad.push(`${b.id}: only a house or a hut is drawn as another model`);
  }
  for (const s of plan.stalls) stood('stall', s);
  for (const l of plan.lanterns) stood('lantern', l);
  for (const type of ['auction', 'restaurant', 'teahouse'] as const) {
    if (plan.buildings.filter((b) => b.type === type && b.edition === 'all').length > 1) bad.push(`two ${type}s: a town has one door for each venue`);
  }
  for (const l of plan.lanes) {
    if (seen.has(l.id)) bad.push(`${l.id} is used twice`);
    seen.add(l.id);
    if (!Array.isArray(l.points) || l.points.length < 2 || l.points.some((p) => !Array.isArray(p) || p.length !== 2 || !num(p[0]) || !num(p[1]))) bad.push(`${l.id} needs two or more [x, z] points`);
    if (!num(l.width) || l.width < 2) bad.push(`${l.id} is narrower than a person and a companion (2 m)`);
  }
  if (plan.lanes.filter((l) => l.to === 'main').length !== 1) bad.push('a town has exactly one main lane');
  for (const st of plan.stops ?? []) if (!num(st.x) || !num(st.z) || !st.name) bad.push(`${st.id} needs a name, x and z`);
  for (const r of plan.routes) {
    if (seen.has(r.id)) bad.push(`${r.id} is used twice`);
    seen.add(r.id);
    for (const v of r.via) if (typeof v === 'string' && !plan.buildings.some((b) => b.id === v) && !(plan.stops ?? []).some((st) => st.id === v)) bad.push(`${r.id} goes by "${v}", which is not a building or a stop here`);
  }
  for (const e of plan.extras ?? []) stood('extra', e);
  for (const pr of plan.props ?? []) stood('prop', pr);
  for (const list of [plan.water?.rivers ?? [], plan.bridges ?? [], plan.stops ?? [], plan.paths ?? [], plan.reserved ?? []]) {
    for (const x of list) {
      if (seen.has(x.id)) bad.push(`${x.id} is used twice`);
      seen.add(x.id);
      if (!x.id.startsWith(`${plan.id}.`)) bad.push(`${x.id} does not start with the town's id "${plan.id}."`);
    }
  }
  for (const r of plan.reserved ?? []) {
    if (r.edition !== 'steam') bad.push(`${r.id}: ground is only ever kept for 'steam'`);
    if (r.rejoins && !(plan.stops ?? []).some((st) => st.id === r.rejoins)) bad.push(`${r.id} rejoins "${r.rejoins}", which is not a stop`);
  }
  if (bad.length) return bad;

  // Nothing of the first release stands on ground kept for the Steam districts.
  for (const r of plan.reserved ?? []) {
    for (const b of [...plan.buildings, ...(plan.extras ?? [])]) {
      if (b.edition === 'all' && inPolygon(b.x, b.z, r.points)) bad.push(`${b.id} stands on ${r.id}, which is kept for Steam`);
    }
  }
  // No building stands in the water or on its bank; a way out crosses water only on a bridge.
  for (const rv of plan.water?.rivers ?? []) {
    for (const b of plotsOf(plan, scale, edition)) {
      const reach = Math.hypot(b.w, b.d) / 2;
      if (distToLine(b.x, b.z, rv.points) < rv.halfWidth + rv.bank * 0.5 + reach * 0.7) bad.push(`${b.id} stands in ${rv.id} or on its bank`);
    }
    for (const [to, pts] of [...Object.entries(plan.ways ?? {}), ...(plan.paths ?? []).map((pa) => [pa.id, pa.points] as const), ...plan.lanes.map((l) => [l.id, l.points] as const)]) {
      for (let i = 0; i < pts.length - 1; i++) {
        const n = Math.max(1, Math.ceil(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])));
        for (let k = 0; k <= n; k++) {
          const x = pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * k) / n;
          const z = pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * k) / n;
          if (distToLine(x, z, rv.points) > rv.halfWidth + rv.bank * 0.4) continue;
          const onBridge = (plan.bridges ?? []).some((br) => {
            const c = Math.cos(rad(br.rot)), sn = Math.sin(rad(br.rot));
            return Math.abs((x - br.x) * c - (z - br.z) * sn) <= 2.5 && Math.abs((x - br.x) * sn + (z - br.z) * c) <= br.span / 2;
          });
          if (!onBridge) {
            bad.push(`the way "${to}" enters ${rv.id} near ${x.toFixed(0)}, ${z.toFixed(0)} with no bridge`);
            k = n;
            i = pts.length;
          }
        }
      }
    }
  }

  // Nothing stands on anything else.
  const plots = plotsOf(plan, scale, edition);
  for (let i = 0; i < plots.length; i++) {
    for (let j = i + 1; j < plots.length; j++) {
      if (plots[i].id !== plots[j].id && rectsOverlap(plots[i], plots[j])) bad.push(`${plots[i].id} stands on ${plots[j].id}`);
    }
  }
  // Every lane's middle keeps a person and a companion's room off every plot, all the way along.
  for (const l of plan.lanes) {
    for (let i = 0; i < l.points.length - 1; i++) {
      const [ax, az] = l.points[i];
      const [bx, bz] = l.points[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5));
      for (let k = 0; k <= steps; k++) {
        const x = ax + ((bx - ax) * k) / steps;
        const z = az + ((bz - az) * k) / steps;
        const hit = plots.find((p) => distToRect(x, z, p) < LANE_CLEAR);
        if (hit) {
          bad.push(`${l.id} runs within ${LANE_CLEAR} m of ${hit.id} near ${x.toFixed(1)}, ${z.toFixed(1)}`);
          k = steps;
        }
      }
    }
  }
  return bad;
}
