// The shapes of what the second layer of the Steam world is made of (docs/world-plan/improve/HOW.md): a ladder of opponents, a
// specialist who makes things to order, a library, a kept animal, a ground to sit at, a contest and the rest. Shapes and limits
// only: each one's words and numbers are written beside its place (src/steam/spots/more/<land>.ts), and the engine
// (src/engine/systems/world/) decides what may come of it. Nothing here pays by itself: every reward goes through a limit that
// was there before (knownGain.ts, knownGive.ts, orders.ts).
//
// Every definition has an `id` that is a name for ever, and the `place` it belongs to. For a thing that stands in every house of
// a kind (src/steam/rooms/) `place` is '' and what is kept of it is kept town by town.
import type { DaoId } from './daos';
import type { SkillId } from './types';
import type { Gain } from '../engine/systems/knownGain';

export type Hours = [from: number, until: number];
export type Goods = [itemId: string, qty: number][];

// ---- 1. How close somebody is (world/bond.ts). A person or a kept animal; 0 nothing yet.
export const BOND_NAMES = ['Stranger', 'Acquaintance', 'Friend', 'Trusted friend', 'Close friend', 'Family'];
/** Points for each stage from 1 on. Talk brings 3 at the most, each of their own tasks 3, a keepsake shown 2, gifts 12 in all. */
export const BOND_AT = [1, 4, 9, 15, 24];

// ---- 2. A course (Task.course, world/course.ts): run again and again, the best is written down.
export interface CourseTier {
  name: string;
  /** For a course by time: reached within so many seconds. */
  within?: number;
  /** For a course by marks: reached with so many of them. */
  marks?: number;
  /** Once ever, the first time this is reached. */
  gives?: Gain;
}
/** Worst first. By time: from the first mark to the last. By marks: how many before they came down, and coming down is no failure. */
export interface CourseDef {
  by: 'time' | 'marks';
  tiers: CourseTier[];
  /**
   * By marks only: it is done where one stands, with the hands or by holding out, and each mark is one round of a small game (Unity,
   * Errand.Hand.cs). aim: arrows and throws. breath: a held breath, cold water, heat. steady: standing still, a fine cut, a taut line. tap: a rhythm.
   */
  hand?: CourseHand;
}
export type CourseHand = 'aim' | 'breath' | 'steady' | 'tap';

// ---- 3. A ladder of opponents (world/ladder.ts). Bouts among friends: nobody is hurt.
export type SparWay = 'force' | 'speed' | 'patience' | 'guard';
export interface Rung {
  name: string;
  /** Fought by hand where one stands (the client's FriendlyBout.cs), against somebody who looks like this, and not read on a page. Only these two bodies have the movements for it. */
  look?: 'discipleMale' | 'discipleFemale';
  who: string;
  /** How good they are against somebody held to their own measure: 0.5 to 1.5, rising with the rungs. */
  edge: number;
  /** What one sees of them before the bout. It gives away which way is right. */
  tell: string;
  right: SparWay;
  wins: string;
  loses: string;
  /** Once ever, the first time they are beaten. */
  gives?: Gain;
}
export interface LadderDef { id: string; place: string; name: string; says: string; rungs: Rung[]; /** Said by whoever is at the top, for practice bouts from then on. */ top: string }
export const SPARS_A_DAY = 5;

// ---- 4. Made to order (world/commission.ts): their own materials, a price, some hours.
export interface MadeDef { what: string; n: number; uses: Goods; /** Hours of the world's clock, 1 to 72. */ hours: number; /** How well the maker must know them, 0 to 5. */ bond?: number }
export interface MakerDef { id: string; place: string; /** The person's id at the place, for how well they know you. */ who?: string; name: string; says: string; makes: MadeDef[]; done: string }
export const ORDERS_MOST = 4;

// ---- 5. Reading (world/shelf.ts).
export interface WritingDef {
  id: string; place: string; title: string; by?: string;
  kind: 'history' | 'travel' | 'beasts' | 'herbs' | 'craft' | 'formation' | 'sword' | 'dao' | 'body' | 'soul' | 'letters' | 'stories' | 'records';
  /** 2 to 12 pages of 200 to 700 letters. */
  pages: string[];
  /** Studied at a desk for so many hours of the world's clock, and what is understood then, once ever. */
  study?: { hours: number; gives?: Gain; topic?: string; says: string };
  /** Some pages cannot be read before it is mended with these. */
  damaged?: { pages: number[]; mend: Goods; says: string };
  /** It may not leave the house, and may not be copied. */
  chained?: true;
}
export interface FloorDef<A> { name: string; books: string[]; /** Shelves of the game's own books that stand here too. */ shelves?: string[]; /** What is asked of whoever goes up, and what the rope or the keeper says until then. */ when?: A[]; shut?: string }
export interface LibraryDef<A> { id: string; place: string; name: string; keeper?: string; says: string; floors: FloorDef<A>[]; /** May books be taken away? */ lends?: true; /** A shop: a copy costs so many spirit stones a page, and nobody copies there. */ sells?: number }
export const BOOKS_LENT_MOST = 3;
export const COPY_USES: Goods = [];

// ---- 6. Something known (world/topic.ts): learned in one place, of use in another.
export interface TopicDef { id: string; place: string; name: string; says: string }

// ---- 7. A bed of earth of their own (world/plot.ts): the game's crops, slower and better looked after.
export const PLOTS_MOST = 8;
export const PLOT_SLOWER = 6;

// ---- 8. A kept animal (world/beastCare.ts). Its stages are those of a bond.
export interface BeastDef {
  id: string; place: string; name: string; kind: string;
  /** What it eats out of the hand: 1 to 4 items. */
  eats: string[];
  /** What it likes: fewer words, more points. */
  likes?: string;
  /** What is seen of it, from the stage `of` on. The first is 0. */
  says: { of: number; says: string }[];
  /** Before this stage the client shows only its bed and bowl: it has not let itself be seen. */
  unseen?: number;
  does: { feed: string; groom?: string; sit?: string };
  gives?: { of: number; gain: Gain }[];
}

// ---- 9. A ground to sit at (world/ground.ts): the same place, understood further each time they come back stronger.
export interface DepthDef<A> { name: string; /** What is asked before it can be sat for. */ when?: A[]; /** What is told while that is not so: what is missing, without giving away what is found. */ hint: string; /** Minutes of sitting, 1 to 30. */ minutes: number; says: string; topic?: string }
export interface GroundDef<A> {
  id: string; place: string; name: string; dao: DaoId;
  kind: 'sword' | 'dao' | 'pressure' | 'soul' | 'body' | 'element' | 'sense' | 'stars' | 'formation';
  says: string;
  /** 2 to 7. One a real day, over all grounds. */
  depths: DepthDef<A>[];
}

// ---- 10. Telling one thing from another (world/eye.ts): goods, ores, birds, forgeries, tracks.
export interface LotDef { id: string; /** What is seen. It holds what gives it away. */ says: string; right: string; /** Why, told afterwards. */ why: string }
export interface EyeDef { id: string; place: string; name: string; says: string; skill?: SkillId; answers: { id: string; label: string }[]; lots: LotDef[]; ranks: [string, string, string]; /** At each rank, once. */ gives?: [Gain?, Gain?, Gain?] }
export const LOTS_A_DAY = 3;
export const EYE_AT = [3, 10, 25];

// ---- 11. Something lent (world/loan.ts). It is not theirs and never lies in the ring: they have it, and bring it back.
export interface LentDef { id: string; name: string; says: string; days: number; back: string }
export interface LenderDef { id: string; place: string; who?: string; name: string; says: string; things: LentDef[]; late: string }
export const LOANS_MOST = 3;

// ---- 12. A contest (world/contest.ts), on its own days.
export interface RivalDef { name: string; /** 0 to 100, against the measure below. */ strength: number; says: string }
export interface ContestDef {
  id: string; place: string; name: string; says: string;
  /** Held on this day of living/drafts/events.ts, or one day in so many. */
  on: { event: string } | { every: number; day: number };
  /** What is measured, 0 to 100: a profession, a craft, a course's best, a ladder's rung, an eye, or the body. */
  by: { skill: SkillId } | { craft: string } | { course: string } | { ladder: string } | { eye: string } | { body: true } | { sword: true };
  /** 1 to 4 decisions on the day. `by` is what each is worth, -10 to 20; `tell` lets it be thought out. */
  turns: { says: string; options: { id: string; label: string; by: number; says: string }[] }[];
  rivals: RivalDef[];
  /** The first time they win it. */
  gives?: Gain;
  won: string; placed: string; last: string;
}

// ---- 13. Being taken somewhere (world/ride.ts). The client carries them.
export interface StopDef<A> { place: string; name: string; when?: A[]; shut?: string }
export interface RideDef<A> {
  id: string; place: string; name: string; by: 'ferry' | 'cart' | 'lift' | 'sled' | 'raft' | 'boat' | 'camel' | 'basket' | 'ship' | 'barrow';
  says: string; stops: StopDef<A>[];
  /** 0 to 5 stones. */
  fare: number; hours?: Hours; sky?: string[];
  /** What is said on the way, one a day. */
  talk: string[];
}

// ---- 14. Rooms to let (world/stay.ts).
export interface RoomDef<A> { id: string; name: string; says: string; /** How many times the price of a plain bed: 1, 3 or 8. */ price: 1 | 3 | 8; when?: A[]; /** Quiet enough to cultivate in. */ quiet?: true }
export interface InnDef<A> { id: string; place: string; name: string; rooms: RoomDef<A>[]; /** What travellers wrote in the guest book. */ book: string[] }

// ---- 15. Pools (world/pool.ts): the body road's own bath, or a rest.
export interface PoolDef<A> { id: string; place: string; name: string; says: string; pools: { id: string; name: string; heat: 1 | 2 | 3 | 4 | 5; says: string; when?: A[]; shut?: string; /** Herbs put in: the day's body lesson. */ herbs?: Goods }[] }

// ---- 16. Supplying a house (world/supply.ts): one of the land's three requests of a week, and a name that grows.
export interface SupplyDef { id: string; place: string; name: string; says: string; wants: { goods: Goods; says: string }[]; ranks: [string, string, string]; thanks: [string, string, string] }
export const SUPPLY_AT = [1, 4, 10];

// ---- 17. A place that moves (living/roam.ts).
export interface RoamDef { id: string; place: string; name: string; /** Days at each stop. */ days: number; /** The activity by which it comes to rest: once that is done it goes round no more. */ rests?: string; stops: { id: string; /** In words, for whoever asks where it is. */ near: string; says: string }[] }

// ---- 18. A board of the general's chess (steam/works/board/): the whole game, played out against people of the place.
/** What one of the two plays without. */
export type Handicap = 'even' | 'horse' | 'cannon' | 'wagon' | 'horses';
/** What somebody says at the board, one of the lines at a time. `open` the game begins, `take` they take something, `lose` something of theirs is taken, `check` they give check, `checked` they are in it, `slip` you have made a mistake that they have seen, `wins` and `loses` are theirs, `refuse` no draw, `back` you come back to a game left standing. */
export type BoardWord = 'open' | 'take' | 'lose' | 'check' | 'checked' | 'slip' | 'wins' | 'loses' | 'drawn' | 'refuse' | 'back';
export interface BoardPlayer<A> {
  id: string; name: string; who: string;
  /** The person of the place that they are: their regard grows with good games, and nobody plays who is not there. */
  person?: string;
  hours?: Hours;
  /** How many moves ahead they look, 1 to 5; how often in a hundred they overlook something; and what they are like, 0 to 2 each (works/board/think.ts). */
  sees: 1 | 2 | 3 | 4 | 5; misses: number;
  attack?: number; guard?: number; greed?: number; keep?: number;
  /** What they offer to play without. An even game is always to be had. */
  gives?: Handicap[];
  /** They do not come before this, and `shut` is what is told of them until then; without it nothing is. */
  when?: A[]; shut?: string;
  /** How they sit there: something to see of the way they play. */
  tell: string;
  says: Record<BoardWord, string[]>;
  /** Once ever, the first time they are beaten. */
  first?: Gain;
}
/** A game that somebody left standing: red, below, is yours and to move. `at` as works/board/rules.ts writes it. `mate`: won in so many moves; `hold`: still standing after so many. */
export interface BoardStudy { id: string; name: string; at: string; says: string; goal: { mate: 1 | 2 | 3 } | { hold: 2 | 3 | 4 }; done: string; again: string }
/** One of them against everybody on one day: how many moves one lasts is one's place among the others. */
export interface BoardDay { event: string; who: string; without: Handicap; name: string; says: string; rivals: { name: string; lasts: number; says: string }[]; first?: Gain; won: string; placed: string; last: string }
export interface BoardDef<A> {
  id: string; place: string; name: string; says: string;
  /** The weakest first. */
  players: BoardPlayer<A>[];
  studies?: BoardStudy[];
  day?: BoardDay;
  /** What they are called there, by how many of the players they have beaten. */
  names: { beaten: number; name: string }[];
}
/** New games on one board on a day of the walk. */
export const BOARDS_A_DAY = 5;
/** Moves of one's own that make a game a good one, won or lost, and the most that all good games are worth to somebody's regard. */
export const GOOD_GAME = 20;
export const BOARD_REGARD = 6;
/** So long, both sides counted, and it is called a draw. */
export const BOARD_LONGEST = 400;
