import type { CalamityForm } from '../data/heavenBoss';
import type { Receipt } from '../engine/systems/receipts';
import { supabase } from './supabase';

/**
 * Heaven's Calamity on the server (supabase/migrations/021_heaven_calamity.sql, 040_calamity_lasts_the_week.sql): the week's shared
 * foe, its pool, your strikes and the ten who have dealt most. Every call is one of the database's own
 * functions. Web only: the itch build has no server.
 */

export interface CalamityStanding {
  week: string;
  form: CalamityForm;
  pool: number;
  dealt: number;
  fallen_at: string | null;
  ends_at: string;
  strikers: number;
  my_points: number;
  my_strikes: number;
  /** Strikes made today (UTC). */
  today: number;
  /** This week's share already claimed (only a week that fell before 040): no more strikes count. */
  my_claimed?: boolean;
  top: { name: string; points: number; me: boolean }[];
  to_claim: boolean;
}

/** The server does not have the Calamity yet: the owner has not run 021. */
export class CalamityMissing extends Error {}

const SAID: Record<string, string> = {
  'already fallen': 'It has already fallen this week.',
  'no strikes left': 'You have struck three times today already. More tomorrow.',
  'share claimed': 'You have already claimed this week’s share. A new Calamity comes on Monday.',
};

async function call<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!supabase) throw new Error('Heaven’s Calamity needs a cloud account.');
  const { data, error } = await supabase.rpc(fn, args);
  if (error) {
    if (error.code === 'PGRST202' || /could not find the function/i.test(error.message)) throw new CalamityMissing(fn);
    throw new Error(Object.entries(SAID).find(([k]) => error.message.includes(k))?.[1] ?? 'The server could not be reached. Try again in a moment.');
  }
  return data as T;
}

/** The week as it stands; null until the owner runs 021. */
export async function calamityStanding(): Promise<CalamityStanding | null> {
  try {
    return await call<CalamityStanding>('calamity_standing');
  } catch (e) {
    if (e instanceof CalamityMissing) return null;
    throw e;
  }
}
/** Count a strike the game fought: the week as it stands after it. */
export const strikeCalamity = (points: number, name: string, showName: boolean) =>
  call<CalamityStanding>('strike_calamity', { strike_points: points, as_name: name.slice(0, 24) || 'A cultivator', show_name: showName });
export const claimCalamityShare = (slot: number) => call<Receipt | null>('claim_calamity_share', { for_slot: slot });
