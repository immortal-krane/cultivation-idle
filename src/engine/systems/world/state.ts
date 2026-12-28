// What the save keeps of the second layer of the Steam world (data/steamWorks.ts): one store inside `kept`, so that the save did
// not change shape a second time (it is all part of 172, which has not shipped). Each part belongs to one file beside this one.
// The shapes and the repair stand here because the state is made with this file, and those files need the state.
import { BOARD_LONGEST, BOOKS_LENT_MOST, LOANS_MOST, ORDERS_MOST, PLOTS_MOST } from '../../../data/steamWorks';

/** A name this store takes, longer than those of known.ts: a town's, a house's and a thing's in a row. */
const NAME = /^[A-Za-z][\w:.-]{0,89}$/;
export const isKey = (x: unknown): x is string => typeof x === 'string' && NAME.test(x) && !(x in Object.prototype);
/**
 * So many names at the most in each list: more than the world has. What stands in every house of a kind writes a name for each town
 * and each kind that has it, and the eyes of the houses alone could come to about 4,000 (src/steam/checks/room.test.ts counts them).
 */
export const WORLD_MOST = 6000;

export interface MadeOrder {
  maker: string;
  /** What is being made, by its item: so a changed list of the maker's is noticed. */
  what: string;
  n: number;
  since: number;
  hours: number;
  /** It came out better than was asked for. */
  fine: boolean;
}
/** `cared`: on how many days it was looked after; `day`: the last of them. */
export interface Plot { at: string; crop: string; since: number; cared: number; day: number }
export interface WorldKept {
  /** Gifts and care, in points. What was done for somebody and how often they spoke is counted from known.ts. */
  bonds: Record<string, { p: number; day: number; today: number }>;
  courses: Record<string, { best: number; runs: number; tier: number }>;
  rungs: Record<string, { rung: number; won: number; lost: number; day: number; today: number }>;
  orders: MadeOrder[];
  shelf: {
    /** The page they are at, by the book. */
    marks: Record<string, number>;
    studied: string[]; copied: string[]; mended: string[];
    lent: { book: string; from: string; day: number }[];
    /** The book open on a desk, and since when by the world's clock. */
    at: { book: string; since: number } | null;
  };
  topics: string[];
  plots: Plot[];
  /** `since`: they sit there now, by the world's clock. 0 is not. */
  grounds: Record<string, { depth: number; since: number }>;
  /** `day` and `today` stand only with what was looked at on the last day (eye.ts takes the others away): there are thousands of these. */
  eyes: Record<string, { right: number; seen: number; day?: number; today?: number }>;
  loans: { lender: string; thing: string; day: number }[];
  contests: Record<string, { day: number; times: number; won: number; best: number }>;
  stay: { inn: string; room: string; until: number } | null;
  supply: Record<string, { times: number; week: number }>;
  /** Games at a board, by the board and who sat across (steam/works/board/run.ts). */
  boards: Record<string, BoardSeat>;
}
/**
 * `even`: games won with nothing given; `fine`: what good games have brought of their regard, `pleased` on which day the last of it, or for
 * a board's own day (".day") the best place; `today`: how many were begun on `day`. `now`: the game that stands there, "horse:r:512:h2e2h9g7", or empty.
 */
export interface BoardSeat { won: number; even: number; lost: number; drawn: number; fine: number; pleased: number; day: number; today: number; now: string }
const GAME = new RegExp(`^[a-zA-Z0-9]{1,24}:[rb]:\\d{1,9}:(?:[a-i]\\d[a-i]\\d){0,${BOARD_LONGEST}}$`);
export const newWorld = (): WorldKept => ({
  bonds: {}, courses: {}, rungs: {}, orders: [], shelf: { marks: {}, studied: [], copied: [], mended: [], lent: [], at: null }, topics: [], plots: [], grounds: {}, eyes: {}, loans: [], contests: {}, stay: null, supply: {}, boards: {},
});

const num = (x: unknown, most = 1e12): number => (typeof x === 'number' && Number.isFinite(x) ? Math.min(most, Math.max(0, x)) : 0);
const int = (x: unknown, most = 1e9): number => Math.floor(num(x, most));
const obj = (x: unknown): Record<string, unknown> => (typeof x === 'object' && x && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const table = <T>(x: unknown, one: (v: Record<string, unknown>) => T): Record<string, T> =>
  Object.fromEntries(Object.entries(obj(x)).filter(([k, v]) => isKey(k) && typeof v === 'object' && v).slice(0, WORLD_MOST).map(([k, v]) => [k, one(v as Record<string, unknown>)]));
const names = (x: unknown): string[] => [...new Set((Array.isArray(x) ? x : []).filter(isKey))].slice(0, WORLD_MOST);
const rows = <T>(x: unknown, one: (v: Record<string, unknown>) => T | null, most: number): T[] => (Array.isArray(x) ? x : []).map((v) => one(obj(v))).filter((v): v is NonNullable<typeof v> => v !== null).slice(0, most);

/** A store from outside, made safe to read. `now` is the world's clock. */
export function repairWorld(raw: unknown, now: number): WorldKept {
  const r = obj(raw), shelf = obj(r.shelf), at = obj(shelf.at), stay = obj(r.stay);
  // A time that cannot be read starts it again: what it holds is not lost, and not older than it is.
  const since = (x: unknown): number => (typeof x === 'number' && Number.isFinite(x) ? Math.min(now, Math.max(0, x)) : now);
  const plots = rows(r.plots, (v) => (isKey(v.at) && isKey(v.crop) ? { at: v.at, crop: v.crop, since: since(v.since), cared: int(v.cared, 99), day: int(v.day) } : null), PLOTS_MOST);
  return {
    bonds: table(r.bonds, (v) => ({ p: int(v.p, 999), day: int(v.day), today: int(v.today, 99) })),
    courses: table(r.courses, (v) => ({ best: num(v.best), runs: int(v.runs), tier: int(v.tier, 20) })),
    rungs: table(r.rungs, (v) => ({ rung: int(v.rung, 60), won: int(v.won), lost: int(v.lost), day: int(v.day), today: int(v.today, 99) })),
    orders: rows(r.orders, (v) => (isKey(v.maker) && isKey(v.what) ? { maker: v.maker, what: v.what, n: Math.max(1, int(v.n, 99)), since: since(v.since), hours: Math.max(1, num(v.hours, 72)), fine: v.fine === true } : null), ORDERS_MOST),
    shelf: {
      marks: Object.fromEntries(Object.entries(obj(shelf.marks)).filter(([k]) => isKey(k)).slice(0, WORLD_MOST).map(([k, v]) => [k, int(v, 99)])),
      studied: names(shelf.studied), copied: names(shelf.copied), mended: names(shelf.mended),
      lent: rows(shelf.lent, (v) => (isKey(v.book) && isKey(v.from) ? { book: v.book, from: v.from, day: int(v.day) } : null), BOOKS_LENT_MOST),
      at: isKey(at.book) ? { book: at.book, since: since(at.since) } : null,
    },
    topics: names(r.topics),
    plots: plots.filter((p, i) => plots.findIndex((q) => q.at === p.at) === i),
    grounds: table(r.grounds, (v) => ({ depth: int(v.depth, 7), since: typeof v.since === 'number' && v.since > 0 ? since(v.since) : 0 })),
    eyes: table(r.eyes, (v) => ({ right: int(v.right), seen: int(v.seen), ...(int(v.today) ? { day: int(v.day), today: int(v.today, 99) } : {}) })),
    loans: rows(r.loans, (v) => (isKey(v.lender) && isKey(v.thing) ? { lender: v.lender, thing: v.thing, day: int(v.day) } : null), LOANS_MOST),
    contests: table(r.contests, (v) => ({ day: int(v.day), times: int(v.times), won: int(v.won), best: int(v.best, 99) })),
    stay: isKey(stay.inn) && isKey(stay.room) ? { inn: stay.inn, room: stay.room, until: num(stay.until) } : null,
    supply: table(r.supply, (v) => ({ times: int(v.times), week: int(v.week) })),
    boards: table(r.boards, (v) => ({ won: int(v.won), even: int(v.even), lost: int(v.lost), drawn: int(v.drawn), fine: int(v.fine, 99), pleased: int(v.pleased), day: int(v.day), today: int(v.today, 99), now: typeof v.now === 'string' && GAME.test(v.now) ? v.now : '' })),
  };
}

/** Not a maker: what stands in the orders under this name is a pledge of theirs (pledge.ts). */
export const PLEDGED = 'house.pledges';

/** What the next life keeps: records, what was understood, copies and beds of earth. People, lent things and rooms belonged to the old one. */
export function worldAfterRebirth(old: WorldKept): WorldKept {
  const w = structuredClone(old);
  // Whoever sat across was somebody of the old life: the score is kept, the game that stood there is not.
  for (const [k, b] of Object.entries(w.boards)) Object.assign(b, { now: '', today: 0 }, k.endsWith('.day') ? {} : { fine: 0, pleased: 0 });
  // A pledge was the old life's, as its bag was. An order is finished by then, so that no stones or materials of it cross over.
  const orders = w.orders.filter((o) => o.maker !== PLEDGED).map((o) => ({ ...o, since: 0, hours: 1 }));
  return { ...w, orders, bonds: {}, loans: [], stay: null, shelf: { ...w.shelf, lent: [], at: null } };
}
