import type { GiftKind } from '../data/gifts';
import type { GameState } from '../engine/state';
import { supabase } from './supabase';

/**
 * Friends and gifts on the server (supabase/migrations/006_friends_gifts.sql). Every call is one of
 * the database's own functions, which check who is asking; nothing here reads a table directly.
 * Web only: the itch build has no server.
 */

export interface Friend {
  id: string;
  name: string;
  since: string;
  /** Whether you have sent them today's gift. */
  gifted_today: boolean;
  /** A request waiting on your answer, rather than a friend. */
  waiting: boolean;
}

export interface WaitingGift {
  id: number;
  from_name: string;
  kind: GiftKind;
  line: number;
  sent_on: string;
}

function client() {
  if (!supabase) throw new Error('Friends need a cloud account.');
  return supabase;
}

/** The database's refusals, said in the game's words. */
const SAID: Record<string, string> = {
  'no such code': 'Nobody has that friend code. Check it letter by letter.',
  'that is your own code': 'That is your own code.',
  'already friends': 'You are friends already.',
  'too many waiting': 'You have asked too many people who have not answered yet.',
  'too many friends': 'You have as many friends as one cultivator can keep.',
  'not friends': 'You are not friends.',
  'already sent today': 'You have sent them a gift today already.',
};

async function call<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) throw new Error(Object.entries(SAID).find(([k]) => error.message.includes(k))?.[1] ?? 'The server could not be reached. Try again in a moment.');
  return data as T;
}

/** Your friend code, made the first time; your friends see you by `name`. */
export const myFriendCode = (name: string) => call<string>('my_friend_code', { display_name: name.slice(0, 24) || 'A cultivator' });
/** Ask the owner of a code to be friends: their name back. */
export const requestFriend = (code: string) => call<string>('request_friend', { friend_code: code });
export const answerFriend = (requester: string, accept: boolean) => call<void>('answer_friend', { requester, accept });
export const removeFriend = (friend: string) => call<void>('remove_friend', { friend });
export const myFriends = () => call<Friend[]>('my_friends');
export const sendGift = (friend: string, kind: GiftKind, line: number) => call<void>('send_gift', { friend, gift_kind: kind, gift_line: line });
export const myGifts = () => call<WaitingGift[]>('my_gifts');
/** Mark a gift opened: its kind the first time, null if it was opened already. */
export const openGift = (id: number) => call<GiftKind | null>('open_gift', { gift_id: id });

// ── Your universe, for your friends (supabase/migrations/008_universes.sql) ──

/** Share the shapes your universes took, so friends who cross into them see them. */
export const publishUniverse = (first: string[], second: string[]) => call<void>('publish_universe', { first, second });

/** A friend's universes as they last shared them, or null if they never have. Only a friend's. */
export async function friendUniverse(friend: string): Promise<{ shapes: string[]; shapes2: string[] } | null> {
  const rows = await call<{ shapes: string[]; shapes2: string[] }[]>('friend_universe', { friend });
  return rows[0] ?? null;
}

let lastShared = '';

/** Called after each cloud save: your universe is shared again when it has changed. Failing quietly is fine. */
export async function keepUniverseShared(state: GameState): Promise<void> {
  if (!supabase) return;
  const first = state.legacy.universe.shapes;
  const second = state.legacy.universe2.shapes;
  const now = JSON.stringify([first, second]);
  if (now === lastShared || (!first.length && !second.length)) return;
  lastShared = now;
  try {
    await publishUniverse(first, second);
  } catch {
    lastShared = '';
  }
}
