// Things left to ripen (docs/world-plan/TWO-LANDS-PLAN.md, S7): a hive, a kiln, a jar in a cellar, a crab pot. One list of them
// (systems/kept.ts), and one clock: the world's, which goes on while they are away. When it is ready it waits. It never spoils,
// and nobody is asked to come at a certain time.
import { ITEMS } from '../../data/items';
import { FIRING_MOST, HIVE_GIVES, HIVE_WAX, HIVES_TRUSTED, HONEYS, JAR_CUPS, JAR_USES, LEFT, PIECE_BY_ID, POT_GIVES, SPIRIT_JAR_MULT, type HoneyId, type LeftKind, type Piece } from '../../data/steamCrafts';
import { WINE_AGES, WINES, wineItem, type WineId } from '../../data/steamGoods';
import type { GameContext, GameState } from '../state';
import { RANKED } from './blessing';
import { addItem, payAnyGrade } from './inventory';
import { fits, isSpot, LEFT_MOST, type LeftThing } from './kept';
import { cannotPart, type Given } from './knownGive';
import { craftRank, notePiece, partWhy, partWith, rankWhy } from './steamCraft';

export interface LeaveOpts { n?: number; spiritJar?: boolean }
export interface LeftView {
  kind: LeftKind;
  at: string;
  what: string;
  name: string;
  ready: boolean;
  /** A wine's age in words, once it has one. */
  stage: string;
  /** Real seconds until it is ready, or until a wine's next age. 0 when nothing more comes. */
  nextSec: number;
  /** What is taken out of it now. */
  gives: [itemId: string, qty: number][];
}

const pieceOf = (kind: LeftKind, what: string): Piece | null => PIECE_BY_ID[kind === 'kiln' ? what : kind === 'hive' ? `bees.${what}` : kind === 'jar' ? `brewing.${what}` : ''] ?? null;
const jarNeeds = (p: Piece, spirit: boolean): Given[] => [...(p.uses ?? []), ...JAR_USES, [spirit ? 'spirit_clay_jar' : 'wine_jar', 1] as [string, number]].map(([itemId, qty]) => ({ itemId, qty }));
export const mostOf = (s: GameState, kind: LeftKind): number => (kind === 'hive' && craftRank(s, 'bees') === 4 ? HIVES_TRUSTED : LEFT[kind].most);

/** Why this cannot be left here now, or null. */
export function leaveWhy(s: GameState, kind: LeftKind, at: string, what: string, { n = 1, spiritJar = false }: LeaveOpts = {}): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (!Object.hasOwn(LEFT, kind) || !isSpot(at) || !fits(kind, what)) return 'There is nothing to leave here.';
  const p = pieceOf(kind, what);
  const shut = p && rankWhy(s, p);
  if (shut) return shut;
  const { left } = s.kept;
  if (left.some((x) => x.at === at)) return 'Something of yours is here already.';
  const most = mostOf(s, kind);
  if (left.length >= LEFT_MOST || left.filter((x) => x.kind === kind).length >= most) return most === 1 ? 'You have one of these already, and one is enough to look after.' : `You have ${most} of these already, and that is enough to look after.`;
  if (kind === 'pot') return cannotPart(s, [{ itemId: 'crab_pot', qty: 1 }]);
  if (kind === 'jar') return cannotPart(s, jarNeeds(p!, spiritJar));
  if (kind === 'kiln') return Number.isInteger(n) && n >= 1 && n <= FIRING_MOST ? partWhy(s, p!, n) : `One firing takes ${FIRING_MOST} at the most.`;
  return null;
}
export function leaveThere(g: GameContext, kind: LeftKind, at: string, what: string, opts: LeaveOpts = {}): boolean {
  const s = g.state;
  if (leaveWhy(s, kind, at, what, opts)) return false;
  const p = pieceOf(kind, what);
  const spirit = kind === 'jar' && !!opts.spiritJar;
  if (kind === 'pot') payAnyGrade(s, 'crab_pot', 1);
  else if (kind === 'jar') for (const { itemId, qty } of jarNeeds(p!, spirit)) payAnyGrade(s, itemId, qty);
  else if (kind === 'kiln') partWith(s, p!, opts.n ?? 1);
  s.kept.left.push({ at, kind, what, n: kind === 'kiln' ? (opts.n ?? 1) : 1, since: s.time.worldSec, ...(spirit && { spirit: true as const }) });
  g.invalidate();
  return true;
}

const nameOf = (x: LeftThing): string => (x.kind === 'jar' ? WINES[x.what as WineId].name : x.kind === 'hive' ? ITEMS[HONEYS[x.what as HoneyId].itemId].name : x.kind === 'kiln' ? PIECE_BY_ID[x.what].name : ITEMS[POT_GIVES[0]].name);
function view(s: GameState, x: LeftThing): LeftView {
  const mult = x.spirit ? SPIRIT_JAR_MULT : 1;
  const gone = ((s.time.worldSec - x.since) * mult) / 3600;
  const wait = (hours: number): number => Math.max(0, Math.ceil(((hours - gone) * 3600) / mult));
  const base = { kind: x.kind, at: x.at, what: x.what, name: nameOf(x) };
  if (x.kind === 'jar') {
    const age = WINE_AGES.findLast((a) => gone >= a.hours);
    const next = WINE_AGES.find((a) => gone < a.hours);
    return { ...base, ready: !!age, stage: age?.name ?? '', nextSec: next ? wait(next.hours) : 0, gives: age ? [[wineItem(x.what as WineId, age.id), JAR_CUPS]] : [] };
  }
  const ready = gone >= LEFT[x.kind].hours;
  const makes = PIECE_BY_ID[x.what]?.makes;
  const gives: LeftView['gives'] = x.kind === 'hive' ? [[HONEYS[x.what as HoneyId].itemId, HIVE_GIVES], ['beeswax', HIVE_WAX]] : x.kind === 'pot' ? [POT_GIVES] : [[makes![0], makes![1] * x.n]];
  return { ...base, ready, stage: '', nextSec: wait(LEFT[x.kind].hours), gives: ready ? gives : [] };
}
export const leftViews = (s: GameState): LeftView[] => s.kept.left.map((x) => view(s, x));
export const leftAt = (s: GameState, at: string): LeftView | null => leftViews(s).find((x) => x.at === at) ?? null;

/** Take out what is ready. What is told of it, and nothing when nothing is. */
export function takeLeft(g: GameContext, at: string): string[] {
  const s = g.state;
  const x = s.kept.left.find((y) => y.at === at);
  const v = x && view(s, x);
  if (!x || !v?.ready || s.legacy.seasonal) return [];
  for (const [itemId, qty] of v.gives) addItem(s, itemId, qty);
  if (x.spirit) addItem(s, 'spirit_clay_jar', 1);
  const line = `You take out ${v.gives.map(([itemId, qty]) => `${qty} ${ITEMS[itemId].name}`).join(' and ')}.`;
  g.log(line, 'loot');
  // Emptied, a hive and a pot begin again from now: what they could have held beside is not owed.
  if (LEFT[x.kind].stays) x.since = s.time.worldSec;
  else s.kept.left = s.kept.left.filter((y) => y !== x);
  const p = pieceOf(x.kind, x.what);
  const out = [line, ...(p ? notePiece(g, p.id) : [])];
  if (x.kind === 'jar' && WINE_AGES.findIndex((a) => a.name === v.stage) >= WINE_AGES.findIndex((a) => a.id === 'three')) out.push(...notePiece(g, 'brewing.old'));
  g.invalidate();
  return out;
}

/** Carry a hive to other flowers. What is full is taken first, and what is half full begins again. */
export function moveHive(g: GameContext, at: string, what: HoneyId): boolean {
  const s = g.state;
  const x = s.kept.left.find((y) => y.at === at && y.kind === 'hive');
  if (!x || x.what === what || !fits('hive', what) || view(s, x).ready || s.legacy.seasonal) return false;
  x.what = what;
  x.since = s.time.worldSec;
  g.invalidate();
  return true;
}
