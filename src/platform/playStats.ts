import type { GameState } from '../engine/state';
import { REALMS } from '../data/realms';
import { getSettings } from './settings';
import { supabase } from './supabase';

/**
 * Anonymous play statistics: where players stop. See supabase/migrations/003_play_stats.sql.
 *
 * Once a day, one row: the realm, which life, and hours played. No id of any kind, not even a
 * random one kept on the device: storing one for statistics needs a consent prompt for players in
 * the EU. The only thing kept is the date of the last row, so a device sends one a day. On by
 * default, off in Settings, and described in the privacy policy (data/legal.ts). Web only: the
 * itch build talks to no server at all.
 */

const DAY_KEY = 'ascendant-dao:stats-day';

export interface StatsRow {
  realm: number;
  life: number;
  hours: number;
}

/** The row this cultivator would send. Pure, so it can be tested. */
export function statsRow(state: GameState): StatsRow {
  return {
    realm: Math.max(0, Math.min(REALMS.length - 1, state.player.realm)),
    life: state.legacy.lives + 1,
    hours: Math.round((state.playSec / 3600) * 10) / 10,
  };
}

/** Whether to send today. Pure, so it can be tested. */
export function shouldSend(o: { enabled: boolean; created: boolean; lastDay: string | null; today: string; itch: boolean }): boolean {
  return o.enabled && o.created && !o.itch && o.lastDay !== o.today;
}

const today = () => new Date().toISOString().slice(0, 10);

let inFlight = false;

/** Send today's row if it has not gone yet. Failing quietly is fine: it is only a count. The day is only
 * marked sent after the server accepted the row, so a failed try is retried at the next check. */
export async function sendDailyStats(state: GameState): Promise<void> {
  if (inFlight) return;
  let lastDay: string | null = null;
  try {
    lastDay = localStorage.getItem(DAY_KEY);
  } catch {
    return;
  }
  const day = today();
  if (!supabase || !shouldSend({ enabled: getSettings().shareStats, created: state.created, lastDay, today: day, itch: import.meta.env.MODE === 'itch' })) return;
  inFlight = true;
  try {
    const { error } = await supabase.from('play_stats').insert(statsRow(state));
    if (error) return;
    try {
      localStorage.setItem(DAY_KEY, day);
    } catch {
      /* the row went; only the memory of it failed */
    }
  } catch {
    /* network down: try again at the next check */
  } finally {
    inFlight = false;
  }
}
