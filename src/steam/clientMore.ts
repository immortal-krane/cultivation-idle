// What the client draws of the second layer (docs/world-plan/improve/CLIENT.md): what grows in a bed of earth and how far on it is, a
// kept animal, a finished order that waits at its maker, which stop a moving place stands at, and the room they have paid for. It goes
// out with what `changed` tells of a land (engine.ts), so the client asks nothing more. Nothing is kept or changed by asking.
//
// Things in ordinary houses are not here: every inn of a town is one inn to the engine, and nobody could say in which of them a cat sits.
import { CROPS } from '../data/farming';
import { SKILL_ACTIONS } from '../data/skills';
import type { CourseHand } from '../data/steamWorks';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { beastStage } from '../engine/systems/world/beastCare';
import { ordersAt } from '../engine/systems/world/commission';
import { growsFor, plotView } from '../engine/systems/world/plot';
import { stayNow } from '../engine/systems/world/stay';
import { worksShown } from './doorCraft';
import { roamsNow } from './living/roam';
import { all, at, landOf, shown, SPOT_BY_ID } from './spots/run';
import { TASK_BY_ID } from './tasks/list';
import { bestOf, type Hand } from './tasks/run';
import { DEF } from './works/defs';
import { keyOf, type Ctx } from './works/registry';

/** `by`: whoever or whatever of the place it belongs to, and stands beside. `id`: its short name there, which the layout can use too. */
export interface PlotNow { id: string; by: string; /** The herb it looks like, or empty when nothing is sown. */ look: string; /** 0 to 1, how far on it is. */ part: number }
/** `body`: one of the game's own creatures, made `tall` metres high; empty when none of them looks like it. */
export interface BeastNow { id: string; by: string; name: string; body: string; tall: number; stage: number }
export interface OrderNow { id: string; by: string; /** How many are ready. */ n: number }
export interface PlaceView { plots: PlotNow[]; beasts: BeastNow[]; orders: OrderNow[]; /** The objects that are there now by what was done. */ changed: string[] }

/** How a crop looks: as the same herb does in the wild, where it grows there (placeFarm.ts has the same for their own fields). */
const LOOK = new Map(CROPS.map((c) => [c.id, Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.outputs[0]?.itemId === c.harvest)?.id ?? c.id]));
const CROP = new Map(CROPS.map((c) => [c.id, c]));

/** Which of the game's creatures a kept animal is drawn with, by a word of what it is: the first that fits. */
const BODIES: [RegExp, body: string, tall: number][] = [
  [/\b(cat|kitten|tomcat)\b/, 'snowLeopard', 0.32],
  [/\b(dog|hound|puppy|wolf)\b/, 'greyWolf', 0.62],
  [/\bfox\b/, 'mirageFox', 0.45],
  [/\b(buffalo|ox|cow|bull|yak)\b/, 'waterBuffalo', 1.45],
  [/^(?!.*\bcamel\b).*\bcalf\b/, 'waterBuffalo', 0.85], // a camel has no body yet, nor has its calf
  [/\b(goats?|ram|sheep|ewe|kid|lamb)\b/, 'stonehornRam', 0.85],
  [/\b(pig|boar|sow|hog)\b/, 'ironbackBoar', 0.75],
  [/\b(rabbit|hare)\b/, 'spiritRabbit', 0.35],
  [/\b(goose|gander|duck|drake)\b/, 'willowGoose', 0.7],
  [/\b(crane|heron|stork|egret)\b/, 'cloudCrane', 1.3],
  [/\b(eagle|hawk|falcon|kite)\b/, 'thunderEagle', 0.6],
  [/\bvulture\b/, 'highlandVulture', 0.8],
  [/\b(toad|frog)\b/, 'marshToad', 0.2],
  [/\b(turtle|tortoise|terrapin)\b/, 'isleTurtle', 0.4],
  [/\b(crab)\b/, 'paddyCrab', 0.2],
  [/\b(snake|serpent|viper|python)\b/, 'greenSerpent', 0.25],
  [/\bcrocodile\b/, 'blackwaterCrocKing', 0.15],
  [/\bape\b/, 'cliffApe', 1],
  [/\byeti\b/, 'yetiElder', 0.7],
  [/\bscorpion\b/, 'emberScorpion', 0.15],
  // No line for the shellback: the layout of Shellback Strand draws the old one itself (scripts/spots-layout/southernWilds.json).
  [/\b(deer|stag|hind|doe|fawn)\b/, 'whiteStag', 1.3],
];
export function bodyOf(kind: string): { body: string; tall: number } {
  const k = kind.toLowerCase(), found = BODIES.find(([word]) => word.test(k));
  return found ? { body: found[1], tall: found[2] } : { body: '', tall: 0 };
}

const NONE = (): PlaceView => ({ plots: [], beasts: [], orders: [], changed: [] });
/** One place as it is now. What is under somebody's button and not offered to them yet is not to be seen either. */
export function placeView(g: Game, placeId: string, hour: number): PlaceView {
  const s = g.state, spot = SPOT_BY_ID.get(placeId), out = NONE();
  if (!spot) return out;
  for (const w of [...spot.people, ...spot.things]) {
    if (!w.works?.length || ('hidden' in w && !shown(s, spot, w))) continue;
    const c: Ctx = { id: at(spot, w.id), place: spot.id, land: landOf(spot), hour };
    for (const { work } of worksShown(g, spot, w, c)) {
      if (work.is === 'grow') {
        const v = plotView(s, `${spot.id}.${work.as}`), crop = v && CROP.get(v.crop);
        out.plots.push({ id: work.as, by: w.id, look: v ? (LOOK.get(v.crop) ?? '') : '', part: !v || !crop ? 0 : v.ready ? 1 : Math.round(Math.min(0.99, Math.max(0, 1 - v.nextSec / growsFor(crop))) * 100) / 100 });
      } else if (work.is === 'care') {
        const def = DEF.beasts.get(work.beast);
        if (!def || out.beasts.some((b) => b.id === short(def.id))) continue;
        const stage = beastStage(s, keyOf(c, def));
        out.beasts.push({ id: short(def.id), by: w.id, name: def.name, ...(stage < (def.unseen ?? 0) ? { body: '', tall: 0 } : bodyOf(def.kind)), stage });
      } else if (work.is === 'order') {
        const def = DEF.makers.get(work.maker), n = def ? ordersAt(s, keyOf(c, def)).filter((o) => o.ready).length : 0;
        if (def && n && !out.orders.some((o) => o.id === short(def.id))) out.orders.push({ id: short(def.id), by: w.id, n });
      }
    }
  }
  out.changed = (spot.changed ?? []).filter((x) => all(s, spot, x.when)).map((x) => x.id);
  return out;
}
/** A definition's name without its place: "redDust:someYard.smith" is "smith" to the layout. */
const short = (id: string): string => id.slice(id.lastIndexOf('.') + 1);

/** The room that is theirs now. `room` of `of`: which one down the inn's list, from 0, so that the client gives each a bed of its own. */
export interface StayNow { /** The place, or "<land>:room.<town>.inn" for the inn of a town. */ place: string; room: number; of: number; left: number }
export function stayView(s: GameState): StayNow | null {
  const stay = stayNow(s);
  if (!stay) return null;
  const def = [...DEF.inns.values()].find((d) => (d.place ? d.id === stay.inn : stay.inn.endsWith(`.${d.id}`)));
  const room = def ? def.rooms.findIndex((r) => r.id === stay.room) : -1;
  // An inn that is in the game no more has no bed for them.
  return def && room >= 0 ? { place: def.place || stay.inn.slice(0, -def.id.length - 1), room, of: def.rooms.length, left: Math.ceil(stay.until - s.time.worldSec) } : null;
}

export interface LandMore { roams: ReturnType<typeof roamsNow>; stay: StayNow | null; /** Only places with something of this in them. */ more: Record<string, PlaceView> }
/** What `changed` tells of a land besides who and what is there. */
export function landMore(g: Game, land: string, hour: number): LandMore {
  const more: Record<string, PlaceView> = {}, stay = stayView(g.state);
  for (const spot of SPOT_BY_ID.values()) {
    if (landOf(spot) !== land) continue;
    const v = placeView(g, spot.id, hour);
    if (v.plots.length || v.beasts.length || v.orders.length) more[spot.id] = v;
  }
  return { roams: roamsNow(g.state, land), stay: stay?.place.startsWith(`${land}:`) ? stay : null, more };
}

/** What is in hand, and of a course what it goes by and their best: the client counts, and shows both. */
export type HandMore = Hand & { course?: 'time' | 'marks'; best?: string; /** It is done where they stand, by this small game (Errand.Hand.cs). */ hand?: CourseHand };
export function handMore(s: GameState, h: Hand | null): HandMore | null {
  const t = h && TASK_BY_ID.get(h.id);
  return h && (t?.course ? { ...h, course: t.course.by, best: bestOf(s, t), ...(t.course.hand && { hand: t.course.hand }) } : h);
}
