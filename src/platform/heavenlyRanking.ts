import { BOARD_SIZE, BOARDS, PUBLISH_EVERY_MS, type BoardId } from '../data/heavenlyRanking';
import type { Game } from '../engine/game';
import { rankingRow, type RankingEntry } from '../engine/systems/heavenlyRanking';
import { sectRow, type SectEntry } from '../engine/systems/sectBouts';
import { supabase } from './supabase';

/**
 * The Heavenly Ranking's side of the server (supabase/migrations/005_heavenly_ranking.sql):
 * publishing a cultivator who chose to be on it, taking them off, and reading the boards. Web
 * only: the itch build has no server, and the page says so.
 */

const TABLE = 'cultivators';
// Not the build: fifty of them with every look at a board was most of what the game downloaded, and
// a player only wants the one they are weighing up or fighting (fetchBuild).
const COLUMNS = 'user_id, slot, name, title, race, path, realm, stage, power, kills, achievements, wealth, lives, eternity, updated_at';

/** How long a board is kept before it is read again, and how soon Refresh will read it again. */
const BOARD_KEEP_MS = 3 * 60_000;
const BOARD_REFRESH_MS = 30_000;
const boards = new Map<string, { at: number; rows: RankingEntry[] }>();

/** Forget what has been read: you have just joined or left, and the boards should show it. */
export function forgetBoards(): void {
  boards.clear();
}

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
  // Off the ranking is off the sects' board too. If that table is not there yet, there is nothing to take.
  await supabase.from(SECTS_TABLE).delete().eq('user_id', userId).eq('slot', slot);
}

function columnOf(board: BoardId): string {
  return BOARDS.find((b) => b.id === board)!.column;
}

/** The realms a board is read for: one tier of them (data/heavenlyRanking.ts), or all. */
type Realms = { min: number; max: number } | null;

/** The top of a board, among the realms given or all of them. `refresh` is somebody asking for it again. */
export async function fetchBoard(board: BoardId, realms: Realms = null, refresh = false, now = Date.now()): Promise<RankingEntry[]> {
  if (!supabase) return [];
  const key = `${board}:${realms ? `${realms.min}-${realms.max}` : 'all'}`;
  const kept = boards.get(key);
  if (kept && now - kept.at < (refresh ? BOARD_REFRESH_MS : BOARD_KEEP_MS)) return kept.rows;
  let query = supabase.from(TABLE).select(COLUMNS).eq('hidden', false);
  if (realms) query = query.gte('realm', realms.min).lte('realm', realms.max);
  const { data, error } = await query
    .order(columnOf(board), { ascending: false })
    .order('power', { ascending: false })
    .limit(BOARD_SIZE);
  if (error) throw error;
  const rows = (data ?? []) as unknown as RankingEntry[];
  boards.set(key, { at: now, rows });
  return rows;
}

/** One cultivator's published build, when somebody weighs them up or challenges them. */
export async function fetchBuild(e: Pick<RankingEntry, 'user_id' | 'slot'>): Promise<RankingEntry['build'] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from(TABLE).select('build').eq('user_id', e.user_id).eq('slot', e.slot).maybeSingle();
  if (error) throw error;
  return (data?.build as RankingEntry['build'] | undefined) ?? null;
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

const SECTS_TABLE = 'player_sects';

/** Bring your sect's row up to date, or take it away (supabase/migrations/010_sect_ranking.sql). */
async function publishSect(userId: string, slot: number, game: Game): Promise<void> {
  if (!supabase) return;
  if (!game.state.ownSect.founded) {
    await supabase.from(SECTS_TABLE).delete().eq('user_id', userId).eq('slot', slot);
    return;
  }
  const row = sectRow(game);
  const updated = await supabase.from(SECTS_TABLE).update(row).eq('user_id', userId).eq('slot', slot).select('slot');
  if (updated.error) throw updated.error;
  if (!updated.data.length) {
    const inserted = await supabase.from(SECTS_TABLE).insert({ user_id: userId, slot, ...row });
    if (inserted.error) throw inserted.error;
  }
}

/** The strongest sects whose founders stand in these realms. Throws while 010 has not been run. */
export async function fetchSects(realms: { min: number; max: number }): Promise<SectEntry[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from(SECTS_TABLE)
    .select('user_id, slot, name, founder, realm, might, reputation, disciples, conquered')
    .eq('hidden', false)
    .gte('realm', realms.min)
    .lte('realm', realms.max)
    .order('might', { ascending: false })
    .limit(BOARD_SIZE);
  if (error) throw error;
  return (data ?? []) as unknown as SectEntry[];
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
  // Apart from the standing: a board not yet open must not cost anyone their place on the other.
  await publishSect(userId, slot, game).catch(() => {});
}
