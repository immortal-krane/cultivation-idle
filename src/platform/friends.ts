import type { GiftKind } from '../data/gifts';
import { BOND_RANKS, type Bond } from '../data/bonds';
import { cleanCard, type ProfileCard } from '../data/profileCard';
import type { GameContext, GameState } from '../engine/state';
import { profileCardOf } from '../engine/systems/profileCard';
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

// ── Ranks between friends and profile cards (supabase/migrations/026_profiles_and_bonds.sql) ──
// Until the owner has run 026 these functions do not exist: each says so by returning nothing, and
// the game hides what it would have shown.

/** Whether an error means 026 has not been run: no such function, or no such column. */
export function isMissingOnServer(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return ['PGRST202', 'PGRST204', '42883', '42703'].includes(error.code ?? '') || /could not find the (function|'\w+' column)|does not exist/i.test(error.message ?? '');
}

let profilesMissing = false;

/** Ask the server something that 026 added: null if it has not been run, or could not be reached. */
async function quiet<T>(fn: string, args: Record<string, unknown> = {}): Promise<{ data: T } | null> {
  if (!supabase || profilesMissing) return null;
  const { data, error } = await supabase.rpc(fn, args);
  if (error) {
    if (isMissingOnServer(error)) profilesMissing = true;
    return null;
  }
  return { data: data as T };
}

interface BondRow {
  friend_id: string;
  rank: number;
  days: number;
  gifts_given: number;
  gifts_received: number;
}

/** Your rank with each friend, by friend id; null while 026 has not been run. */
export async function myFriendBonds(): Promise<Map<string, Bond> | null> {
  const got = await quiet<BondRow[]>('my_friend_bonds');
  if (!got) return null;
  return new Map(
    (got.data ?? []).map((r) => [
      r.friend_id,
      { rank: Math.max(0, Math.min(BOND_RANKS.length - 1, Math.floor(Number(r.rank)) || 0)), days: Number(r.days) || 0, gifts_given: Number(r.gifts_given) || 0, gifts_received: Number(r.gifts_received) || 0 },
    ]),
  );
}

/**
 * A friend's card, saying apart none from could not ask (the interface review, 2026-11-24, finding 3):
 * 'none' when they have no card up (or the server has no cards at all), 'failed' when the question
 * did not get through, which is worth asking again and never to be remembered as none.
 */
export async function readFriendProfile(friend: string): Promise<{ card: ProfileCard } | 'none' | 'failed'> {
  if (!supabase || profilesMissing) return 'none';
  try {
    const { data, error } = await supabase.rpc('friend_profile', { friend });
    if (error) {
      if (isMissingOnServer(error)) {
        profilesMissing = true;
        return 'none';
      }
      return 'failed';
    }
    const card = cleanCard((data as unknown[] | null)?.[0]);
    return card ? { card } : 'none';
  } catch {
    return 'failed';
  }
}

let lastCard = '';

/** Called after each cloud save, and when the friends tab opens: your card is put up again when it has changed. Failing quietly is fine. */
export async function keepProfileShared(ctx: GameContext): Promise<void> {
  if (!supabase || profilesMissing) return;
  const c = profileCardOf(ctx);
  const now = JSON.stringify(c);
  if (now === lastCard) return;
  lastCard = now;
  const done = await quiet('publish_profile', {
    p_title: c.title, p_realm: c.realm, p_stage: c.stage, p_race: c.race, p_path: c.path, p_achievements: c.achievements,
    p_element: c.element, p_alignment: c.alignment, p_gender: c.gender, p_status: c.status,
  });
  if (!done) lastCard = '';
}
