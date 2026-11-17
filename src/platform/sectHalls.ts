import type { WarOutcome } from '../data/sectHalls';
import type { ExpeditionPlace, ExpeditionRole, OrderKind } from '../data/sectWork';
import { supabase } from './supabase';

/**
 * Sect halls: sects that players run together (supabase/migrations/013_sect_halls.sql). Every call is
 * one of the database's own functions, which check who is asking; nothing here reads a table. One sect
 * to an account. Web only: the itch build has no server.
 */

export interface HallMember {
  id: string;
  name: string;
  realm: number;
  joined_at: string;
  founder: boolean;
  me: boolean;
}

export interface MyHall {
  id: string;
  name: string;
  motto: string;
  founder_name: string;
  realm: number;
  is_open: boolean;
  created_at: string;
  /** Whether you founded it. */
  mine: boolean;
  /** How many it holds, founder included. */
  size: number;
  members: HallMember[];
}

export interface OpenHall {
  id: string;
  name: string;
  motto: string;
  founder_name: string;
  realm: number;
  members: number;
}

export const HALL_NAME_MAX = 30;
export const HALL_MOTTO_MAX = 80;

/** The database's refusals, said in the game's words. */
const SAID: Record<string, string> = {
  'already in a sect': 'You are in a sect already. Leave it first.',
  'no such code': 'No sect has that invite code. Check it letter by letter.',
  'no such sect': 'That sect is no longer there.',
  'not open': 'That sect only takes those with its invite code.',
  'sect is full': 'That sect is full.',
  'founder must disband': 'A founder cannot leave their own sect. Disband it instead.',
  'not a founder': 'Only the founder can do that.',
  'not a member': 'They are no longer in your sect.',
  'could not make a code': 'The server could not make a code. Try again.',
  'no gifts left': 'You have given all you can today.',
  'goal not met': 'The week\'s goal is not met yet.',
  'already claimed': 'You have already claimed that.',
  'no war this week': 'Your sect is not at war this week.',
  'already struck': 'You have struck once today already.',
  'expedition under way': 'Your sect already has a party gathering or on the road.',
  'no expedition': 'No party is gathering now.',
  'already set out': 'The party has already set out.',
  'already in the party': 'You already have a place in this party.',
  'place taken': 'Someone took that place a moment ago.',
  'not in the party': 'Only a member of the party can send it off.',
  'party too small': 'A party needs at least two to set out.',
  "not this week's order": 'The week has turned, and the order with it.',
  'no pieces left today': 'You have handed in all you can today.',
  'order not filled': 'The order is not filled yet.',
};

/** Whether the halls are not there yet: the owner has not run 013. */
export class HallsClosed extends Error {}

async function call<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!supabase) throw new Error('Sect halls need a cloud account.');
  const { data, error } = await supabase.rpc(fn, args);
  if (error) {
    // PostgREST's "no such function": the migration has not been run.
    if (error.code === 'PGRST202' || /could not find the function/i.test(error.message)) throw new HallsClosed('Sect halls are not open yet.');
    throw new Error(Object.entries(SAID).find(([k]) => error.message.includes(k))?.[1] ?? 'The server could not be reached. Try again in a moment.');
  }
  return data as T;
}

const clip = (s: string, n: number) => s.replace(/\s+/g, ' ').trim().slice(0, n);

/** Found a hall from your own sect: its invite code back. */
export const foundHall = (name: string, founder: string, realm: number, motto: string, open: boolean) =>
  call<string>('found_sect_hall', { hall_name: clip(name, HALL_NAME_MAX), founder: clip(founder, 24) || 'A cultivator', founder_realm: realm, hall_motto: clip(motto, HALL_MOTTO_MAX), open_to_all: open });
export const updateHall = (name: string, motto: string, open: boolean) =>
  call<void>('update_sect_hall', { hall_name: clip(name, HALL_NAME_MAX), hall_motto: clip(motto, HALL_MOTTO_MAX), open_to_all: open });
/** The founder's invite code; `fresh` makes a new one, and the old one stops working. */
export const hallCode = (fresh = false) => call<string>('sect_hall_code', { fresh });
/** Join by invite code, or an open hall by its id. The hall's name back. */
export const joinHall = (member: string, realm: number, by: { code: string } | { hall: string }) =>
  call<string>('join_sect_hall', { invite: 'code' in by ? by.code : null, hall: 'hall' in by ? by.hall : null, member_name: clip(member, 24) || 'A cultivator', member_realm: realm });
export const leaveHall = () => call<void>('leave_sect_hall');
export const disbandHall = () => call<void>('disband_sect_hall');
export const removeMember = (member: string) => call<void>('remove_sect_hall_member', { member });
/** Your hall, with your name and realm brought up to date in it first; null when you are in none. */
export async function myHall(name: string, realm: number): Promise<MyHall | null> {
  await call<void>('touch_sect_hall', { member_name: clip(name, 24) || 'A cultivator', member_realm: realm });
  return call<MyHall | null>('my_sect_hall');
}
export const openHalls = () => call<OpenHall[]>('open_sect_halls');

export interface HallStanding {
  xp: number;
  gifts_today: number;
  week_gifts: number;
  goal_target: number;
  goal_claimed: boolean;
  in_war: boolean;
  entered_next: boolean;
  struck_today: boolean;
  our_points: number;
  foe_name: string | null;
  foe_points: number;
  war_to_claim: boolean;
  roster: { id: string; gifts: number; strikes: number }[];
}

/** Levels, the weekly goal and the war; null when the owner has not run 015 yet, or you are in no sect. */
export async function hallStanding(): Promise<HallStanding | null> {
  try {
    return await call<HallStanding | null>('sect_hall_standing');
  } catch (e) {
    if (e instanceof HallsClosed) return null;
    throw e;
  }
}
export const giveToHall = () => call<number>('give_to_sect_hall');
export const claimHallGoal = () => call<boolean>('claim_sect_goal');
export const enterHallWar = () => call<string>('enter_sect_war');
export const strikeInHallWar = () => call<number>('strike_in_sect_war');
/** Your share of last week's war: null when there was nothing to claim. */
export const claimHallWar = () => call<WarOutcome | null>('claim_sect_war');

// Expeditions and the weekly order (supabase/migrations/020_sect_expeditions_and_orders.sql).

export interface PartyMember {
  role: ExpeditionRole;
  name: string;
  strength: number;
  me: boolean;
}

export interface HallWork {
  /** The party gathering or out on the road; null when none is. */
  expedition: { place: ExpeditionPlace; hours: number; set_out_at: string | null; returns_at: string | null; score: number | null; party: PartyMember[] } | null;
  /** Returned expeditions you went on whose share you have not claimed. */
  shares_waiting: number;
  order: { kind: OrderKind; target: number; pieces: number; mine: number; today: number; to_claim: boolean };
}

/** The hall's expedition and order; null when the owner has not run 020 yet, or you are in no sect. */
export async function hallWork(): Promise<HallWork | null> {
  try {
    return await call<HallWork | null>('sect_hall_work');
  } catch (e) {
    if (e instanceof HallsClosed) return null;
    throw e;
  }
}
/** Take a place in the gathering party, or with `place` start one there. */
export const joinExpedition = (place: ExpeditionPlace | null, role: ExpeditionRole, strength: number, name: string) =>
  call<void>('join_sect_expedition', { to_place: place, party_role: role, member_strength: strength, as_name: clip(name, 24) || 'A cultivator' });
export const leaveExpedition = () => call<void>('leave_sect_expedition');
export const setOutExpedition = () => call<void>('set_out_sect_expedition');
/** Pieces counted toward the week's order: how many you have handed in today, back. */
export const handInToOrder = (kind: OrderKind, pieces: number) => call<number>('hand_in_to_sect_order', { wanted_kind: kind, count_in: pieces });
