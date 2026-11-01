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

/**
 * Put this cultivator's standing on the ranking, or bring it up to date. An update, then an insert
 * if there was no row: an upsert would also write user_id and slot, which 005 does not let a player
 * update, and the database refused every one.
 */
export async function publishStanding(userId: string, slot: number, game: Game): Promise<void> {
  if (!supabase) return;
  const row = rankingRow(game);
  const update = () => supabase!.from(TABLE).update(row).eq('user_id', userId).eq('slot', slot).select('slot');
  const updated = await update();
  if (updated.error) throw updated.error;
  if (updated.data.length) return;
  const inserted = await supabase.from(TABLE).insert({ user_id: userId, slot, ...row });
  // Another tab put the row there first: bring that one up to date instead.
  if (inserted.error?.code === '23505') {
    const again = await update();
    if (again.error) throw again.error;
  } else if (inserted.error) throw inserted.error;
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

/** The realms a board is read for: one tier of them (data/heavenlyRanking.ts), or all. */
type Realms = { min: number; max: number } | null;

/** The top of a board, among the realms given or all of them. */
export async function fetchBoard(board: BoardId, realms: Realms = null): Promise<RankingEntry[]> {
  if (!supabase) return [];
  let query = supabase.from(TABLE).select(COLUMNS).eq('hidden', false);
  if (realms) query = query.gte('realm', realms.min).lte('realm', realms.max);
  const { data, error } = await query
    .order(columnOf(board), { ascending: false })
    .order('power', { ascending: false })
    .limit(BOARD_SIZE);
  if (error) throw error;
  return (data ?? []) as unknown as RankingEntry[];
}

/** Your place on a board, among the realms given or all of them: one more than everyone ahead of you. */
export async function placeOn(board: BoardId, value: number, realms: Realms = null): Promise<number | null> {
  if (!supabase) return null;
  let query = supabase.from(TABLE).select('user_id', { count: 'exact', head: true }).eq('hidden', false);
  if (realms) query = query.gte('realm', realms.min).lte('realm', realms.max);
  const { count, error } = await query.gt(columnOf(board), value);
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
