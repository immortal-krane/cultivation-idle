// A page of the Steam world, as the client draws it (Folk.cs), and the few words every page shares. Text only: the client's
// letters have no pictures in them, and a menu does not scroll, so a page holds about eight things (LONG).
import { REGION_MAP_BY_ID } from '../data/map';
import { realmTitle } from '../data/realms';
import type { SkillId } from '../data/types';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { currentRegionId, isTravelling, regionName } from '../engine/systems/map';

export interface Button { id: string; label: string; under: string; can: boolean }
export interface Page { title: string; sub: string; text: string[]; notes: string[]; buttons: Button[]; /** There is a board on it, and the client draws it (Game/BoardTable.cs). */ board?: BoardView; /** What its words describe can be seen at the place as well: the id of it, for the client to show (School.Shows). */ shows?: string }
/**
 * A game of chess as it stands. `at`: ninety letters, nine to a rank from red's side: K A B N R C P are red's general, guard, elephant,
 * horse, wagon, cannon and soldier, small letters are black's, a full stop is an empty point. A move is "b2e2". What they may do is
 * `legal`, and it is pressed as `press` and the move after it. `think`: the button to press, again and again, for as long as it is there: the
 * other is thinking. Both are ids of this page like those of its buttons, and stand behind the same ">".
 */
export interface BoardView {
  who: string; you: 'red' | 'black'; turn: 'you' | 'them' | ''; at: string; legal: string[]; press: string; think: string;
  /** The move that was made last, and whether the general whose turn it is stands in check. */
  last: string; check: boolean;
  over: '' | 'won' | 'lost' | 'drawn';
  /** How many moves there have been, and what was taken, in the letters of `at`. */
  moves: number; took: string;
}
/** What stands before them. `key`: the use key does something. `line` empty: nothing to say here. */
export interface Near { line: string; under: string; key: boolean; done: boolean; there?: boolean }
/** What came of a press: words across the screen, words under the prompt (what somebody said), a page to read or answer. */
export interface Came {
  toast: string; says: string; page: Page | null;
  /** They slept: the hour the client sets its own clock to, for the world's does not move (engine/systems/steamHome.ts). */
  wakes?: number;
  /** The client opens this craft's own page, as it does at a bench. */
  bench?: SkillId;
  /** The client takes them there: the place's id, and what carries them. The world's day goes on by itself. */
  goes?: { to: string; by: string };
  /** The client lets them fight it out where they stand (FriendlyBout.cs), and presses the same button again with ":won" or ":lost" behind it. `you`, `them`: how many blows end it. */
  bout?: { look: string; name: string; you: number; them: number };
  /** The client seats them where they stand, as on a quiet seat. */
  sits?: true;
}

/** The most rows of one kind on a page. */
export const LONG = 8;

export const came = (c: Partial<Came>): Came => ({ toast: '', says: '', page: null, ...c });
export const button = (id: string, label: string, under = '', can = true): Button => ({ id, label, under, can });

/** The client's letters have no pictures in them. */
export const plain = (t: string): string => t.replace(/[\p{Extended_Pictographic}\u{2600}-\u{27BF}]|\u{FE0F}|\u{200D}/gu, '').replace(/ {2,}/g, ' ').trim();

/** Press something of the website's, and what came of it in the Chronicle's own words. */
export function chronicled(g: Game, press: () => void): string {
  const log = g.state.log;
  const last = log[log.length - 1]?.id;
  press();
  return g.state.log.filter((e) => last === undefined || e.id > last).map((e) => plain(e.text)).join('\n');
}

/** Why a place in this land cannot be found by walking up to it, or empty: they are on the road, or their realm does not open the land. */
export function shut(s: GameState, land: string): string {
  if (isTravelling(s)) return 'You are on the road.';
  const wants = REGION_MAP_BY_ID[land]?.realmReq ?? 0;
  if (currentRegionId(s) !== land && s.player.realm < wants) return `The road there would kill you. It wants ${realmTitle(wants)}.`;
  return '';
}

/** Why nothing here counts for them now, or empty. The same words as the hunting grounds' (hunts.ts). */
export function refused(s: GameState, land: string): string {
  if (shut(s, land) || currentRegionId(s) === land) return shut(s, land);
  return `You have not made the journey to ${regionName(land)}. Open the map and go there by road or by array.`;
}
