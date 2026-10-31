import { BOARD_SIZE, BOARDS, PUBLISH_EVERY_MS, type BoardId } from '../data/heavenlyRanking';
import type { Game } from '../engine/game';
import { rankingRow, type RankingEntry } from '../engine/systems/heavenlyRanking';
import { supabase } from './supabase';

/**
 * The Heavenly Ranking's side of the server (supabase/migrations/005_heavenly_ranking.sql):
 * publishing a cultivator who chose to be on it, taking them off, and reading the boards. Web
 * only: the itch build has no server, and the page says so.
 */

const TABLE = 'cultivators';
const COLUMNS = 'user_id, slot, name, title, race, path, realm, stage, power, kills, achievements, wealth, lives, build, updated_at';

/** Put this cultivator's standing on the ranking, or bring it up to date. */
export async function publishStanding(userId: string, slot: number, game: Game): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from(TABLE).upsert({ user_id: userId, slot, ...rankingRow(game) });
  if (error) throw error;
}

/** Take this cultivator off the ranking. */
export async function withdrawStanding(userId: string, slot: number): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from(TABLE).delete().eq('user_id', userId).eq('slot', slot);
  if (error) throw error;
}

function columnOf(board: BoardId): string {
  return BOARDS.find((b) => b.id === board)!.column;
}

/** The top of a board. */
export async function fetchBoard(board: BoardId): Promise<RankingEntry[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from(TABLE)
    .select(COLUMNS)
    .eq('hidden', false)
    .order(columnOf(board), { ascending: false })
    .order('power', { ascending: false })
    .limit(BOARD_SIZE);
  if (error) throw error;
  return (data ?? []) as unknown as RankingEntry[];
}

/** Your place on a board: one more than everyone ahead of you. */
export async function placeOn(board: BoardId, value: number): Promise<number | null> {
  if (!supabase) return null;
  const { count, error } = await supabase.from(TABLE).select('user_id', { count: 'exact', head: true }).eq('hidden', false).gt(columnOf(board), value);
  if (error) return null;
  return (count ?? 0) + 1;
}

let lastPublished = 0;

/**
 * Called after each cloud save: a cultivator on the ranking has their standing brought up to date,
 * at most every few minutes. Failing quietly is fine; the next save tries again.
 */
export async function keepStandingFresh(userId: string, slot: number, game: Game, now = Date.now()): Promise<void> {
  if (!game.state.online.ranked || now - lastPublished < PUBLISH_EVERY_MS) return;
  lastPublished = now;
  try {
    await publishStanding(userId, slot, game);
  } catch {
    lastPublished = 0;
  }
}
