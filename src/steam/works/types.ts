// The second layer of the new places (docs/world-plan/improve/HOW.md): what a place can do beyond its first writing, laid over
// it without touching a word the owner has read. `More` is one place's share; a land's file is spots/more/<land>.ts.
// The shapes with rules behind them are data/steamWorks.ts, and each kind of work is one file here with its handler (registry.ts).
import type {
  BeastDef, BoardDef, ContestDef, EyeDef, GroundDef, InnDef, LadderDef, LenderDef, LibraryDef, MakerDef, PoolDef, RideDef, RoamDef, SupplyDef, TopicDef, WritingDef,
} from '../../data/steamWorks';
import type { SkillId } from '../../data/types';
import type { Ask, Changed, Line, Service, SpotPerson, SpotThing, Work } from '../spots/types';
import type { Task } from '../tasks/types';

/** One of their own pages: the ring, their home, their beasts. */
export type OwnPage = 'bag' | 'home' | 'beast';
/** A work of the second layer: one button of whoever or whatever has it. `label` and `when` are as for every Work. */
export type MoreWork =
  /** The page of a profession the game has, opened by the client as at a bench: smithing, alchemy, cooking and the rest. */
  | { is: 'bench'; craft: SkillId }
  /** Bouts among friends, one rung at a time. */
  | { is: 'spar'; ladder: string }
  /** Something made to order, from their own materials. */
  | { is: 'order'; maker: string }
  | { is: 'library'; library: string }
  /** A bed of earth of their own. `as`: a short word of its own at the place. `crops`: only these (data/farming.ts). */
  | { is: 'grow'; as: string; crops?: string[] }
  | { is: 'care'; beast: string }
  /** A ground to sit at, understood deeper each time they come back stronger. */
  | { is: 'dwell'; ground: string }
  /** Telling one thing from another. */
  | { is: 'judge'; eye: string }
  | { is: 'borrow'; lender: string }
  | { is: 'contest'; contest: string }
  /** A game of chess, played out on a board (board/). `who`: only with this one of its people, for their own page. */
  | { is: 'board'; board: string; who?: string }
  /** Being taken somewhere. */
  | { is: 'ride'; line: string }
  /** Rooms to let, and the guest book. */
  | { is: 'rooms'; inn: string }
  | { is: 'pool'; pool: string }
  /** A house that lends on what is left with it. */
  | { is: 'pledge' }
  /** One of the player's own pages, as they have it everywhere. */
  | { is: 'own'; page: OwnPage }
  /** Goods for a house: one of the land's three requests of a week. */
  | { is: 'supply'; house: string }
  /** The board with their own best on it, for these courses (whole task ids). */
  | { is: 'records'; courses: string[] }
  /** Give this person something they like. Only for people. */
  | { is: 'gift'; likes: string[]; says: string };

/** What somebody who is there already has besides. Everything is added after what is there; nothing replaces it. */
export interface MorePerson { lines?: Line[]; asks?: NonNullable<SpotPerson['asks']>; offers?: string[]; serves?: Service[]; goods?: string[]; works?: Work[] }
export interface MoreThing { text?: SpotThing['text']; asks?: NonNullable<SpotThing['asks']>; offers?: string[]; serves?: Service[]; works?: Work[]; seat?: string }

export interface More {
  /** The place, by its id. */
  id: string;
  people?: Record<string, MorePerson>;
  things?: Record<string, MoreThing>;
  /** Somebody or something new there. `by`: whom or what of the place they stand beside, for the layout. */
  newPeople?: (SpotPerson & { by: string })[];
  newThings?: (SpotThing & { by: string })[];
  /** Objects that come or go by what was done. `model`: a name in the kit; `by` as above. */
  changed?: (Changed & { model?: string; by?: string })[];
  tasks?: Task[];
  ladders?: LadderDef[];
  makers?: MakerDef[];
  libraries?: LibraryDef<Ask>[];
  writings?: WritingDef[];
  topics?: TopicDef[];
  beasts?: BeastDef[];
  grounds?: GroundDef<Ask>[];
  eyes?: EyeDef[];
  lenders?: LenderDef[];
  contests?: ContestDef[];
  rides?: RideDef<Ask>[];
  inns?: InnDef<Ask>[];
  pools?: PoolDef<Ask>[];
  supplies?: SupplyDef[];
  roams?: RoamDef[];
  boards?: BoardDef<Ask>[];
}
/** The lists of definitions a More can hold, by the names they are kept under. */
export const DEF_LISTS = ['ladders', 'makers', 'libraries', 'writings', 'topics', 'beasts', 'grounds', 'eyes', 'lenders', 'contests', 'rides', 'inns', 'pools', 'supplies', 'roams', 'boards'] as const;
export type DefList = (typeof DEF_LISTS)[number];
export type Defs = { [K in DefList]: NonNullable<More[K]> };
