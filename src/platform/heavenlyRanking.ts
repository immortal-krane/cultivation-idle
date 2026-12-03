import { BOARD_SIZE, BOARDS, PUBLISH_EVERY_MS, YOUNG_MAX_YEARS, type BoardId } from '../data/heavenlyRanking';
import type { Game } from '../engine/game';
import { rankingIneligible, rankingRow, type RankingEntry } from '../engine/systems/heavenlyRanking';
import { sectRow, type SectEntry } from '../engine/systems/sectBouts';
import { isMissingOnServer } from './friends';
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
// The profile card's fields (migration 026). Left out for good once the server says it has not got them.
const CARD_COLUMNS = ', element, alignment, gender, status';
const CARD_KEYS = ['element', 'alignment', 'gender', 'status'] as const;
let cardColumns = true;
// The deeds boards' fields (migration 033): crafted, feared, age. Left out for good once the server says it has not got them.
const DEED_COLUMNS = ', crafted, feared, age';
const DEED_KEYS = ['crafted', 'feared', 'age'] as const;
let deedColumns = true;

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
 *
 * An account stands once (migration 028): adding this cultivator takes the account's other one off.
 * So only the player's own press adds one (`add`); the regular refresh only updates a standing that
 * is still there, and answers false when it is gone. Returns whether the standing is up.
 */
export async function publishStanding(userId: string, slot: number, game: Game, add = true): Promise<boolean> {
  if (!supabase) return false;
  // Never put up a cultivator the game will not rank, whoever asks (the page also refuses first).
  const ineligible = rankingIneligible(game.state);
  if (ineligible) throw new Error(ineligible);
  const full = rankingRow(game);
  try {
    return await write(userId, slot, full, add);
  } catch (e) {
    // Migration 033 has not been run: the deeds' columns are not there. The standing goes up without them.
    if (deedColumns && isMissingOnServer(e as { code?: string; message?: string })) {
      deedColumns = false;
      return await publishStanding(userId, slot, game, add);
    }
    // Migration 026 has not been run: the card's columns are not there. The standing goes up without them.
    if (!cardColumns || !isMissingOnServer(e as { code?: string; message?: string })) throw e;
    cardColumns = false;
    return await write(userId, slot, withoutCard(full), add);
  }
}

function withoutCard(row: ReturnType<typeof rankingRow>): ReturnType<typeof rankingRow> {
  const plain = { ...row };
  for (const k of CARD_KEYS) delete plain[k];
  return plain;
}

function withoutDeeds(row: ReturnType<typeof rankingRow>): ReturnType<typeof rankingRow> {
  const plain = { ...row };
  for (const k of DEED_KEYS) delete plain[k];
  return plain;
}

async function write(userId: string, slot: number, wanted: ReturnType<typeof rankingRow>, add: boolean): Promise<boolean> {
  const carded = cardColumns ? wanted : withoutCard(wanted);
  const row = deedColumns ? carded : withoutDeeds(carded);
  const update = () => supabase!.from(TABLE).update(row).eq('user_id', userId).eq('slot', slot).select('slot');
  const updated = await update();
  if (updated.error) throw updated.error;
  if (updated.data.length) return true;
  if (!add) return false;
  const inserted = await supabase!.from(TABLE).insert({ user_id: userId, slot, ...row });
  // Another tab put the row there first: bring that one up to date instead.
  if (inserted.error?.code === '23505') {
    const again = await update();
    if (again.error) throw again.error;
  } else if (inserted.error) throw inserted.error;
  return true;
}

/**
 * The name of the account's cultivator on the ranking when it is not this one, or null: the one that
 * comes off when this one goes up (migration 028). Null too when it cannot be read.
 */
export async function otherStandingName(userId: string, slot: number): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from(TABLE).select('name').eq('user_id', userId).neq('slot', slot).limit(1);
  if (error || !data?.length) return null;
  return (data[0] as { name: string }).name;
}

/**
 * Take this cultivator (this account, this slot, nobody else) off the ranking and the sects' board.
 * Both are asked even when the first fails, and it throws if either did, so a caller that retries
 * asks both again: taking away a row that is already gone is harmless.
 */
export async function withdrawStanding(userId: string, slot: number): Promise<void> {
  if (!supabase) return;
  const standing = await supabase.from(TABLE).delete().eq('user_id', userId).eq('slot', slot);
  // Off the ranking is off the sects' board too. If that table is not there yet, there is nothing to take.
  const sect = await supabase.from(SECTS_TABLE).delete().eq('user_id', userId).eq('slot', slot);
  if (standing.error) throw standing.error;
  if (sect.error && !isMissingOnServer(sect.error)) throw sect.error;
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
  const def = BOARDS.find((b) => b.id === board)!;
  // A deeds board before migration 033 is run: nothing to read yet.
  if (def.deeds && !deedColumns) return [];
  const read = (cols: string) => {
    let query = supabase!.from(TABLE).select(cols).eq('hidden', false);
    if (realms) query = query.gte('realm', realms.min).lte('realm', realms.max);
    if (def.young) query = query.lte('age', YOUNG_MAX_YEARS);
    return query.order(columnOf(board), { ascending: false }).order('power', { ascending: false }).limit(BOARD_SIZE);
  };
  const cols = () => COLUMNS + (cardColumns ? CARD_COLUMNS : '') + (deedColumns ? DEED_COLUMNS : '');
  let { data, error } = await read(cols());
  // Migration 033 has not been run: a deeds board stays empty, any other is read without its columns.
  if (error && deedColumns && isMissingOnServer(error)) {
    deedColumns = false;
    if (def.deeds) return [];
    ({ data, error } = await read(cols()));
  }
  // Migration 026 has not been run: read the board without the card's columns, and stop asking for them.
  if (error && cardColumns && isMissingOnServer(error)) {
    cardColumns = false;
    ({ data, error } = await read(cols()));
  }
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
  if (BOARDS.find((b) => b.id === board)!.young) query = query.lte('age', YOUNG_MAX_YEARS);
  const { count, error } = await query.gt(columnOf(board), value);
  if (error) return null;
  return (count ?? 0) + 1;
}

const SECTS_TABLE = 'player_sects';

/** Bring your sect's row up to date, or take it away (supabase/migrations/010_sect_ranking.sql). */
async function publishSect(userId: string, slot: number, game: Game): Promise<void> {
  if (!supabase) return;
  if (rankingIneligible(game.state)) return;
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

/** When each cultivator (account:slot) was last published, so switching slots does not hold one back. */
const lastPublished = new Map<string, number>();
/** Edited cultivators already taken off both boards since the page opened, and when a failed try may be repeated. */
const withdrawn = new Set<string>();
const withdrawRetryAt = new Map<string, number>();
/** How long after a failed withdrawal the next cloud save tries again. */
export const WITHDRAW_RETRY_MS = 60_000;

/**
 * Called after each cloud save. A cultivator on the ranking has their standing brought up to date,
 * at most every few minutes; failing quietly is fine, the next save tries again. A standing that is
 * gone (another cultivator on the account went up, or it was taken off on another device) is not
 * put back: the cultivator is marked off the ranking, and its player can join again by hand.
 *
 * A cultivator the ranking will not take (rankingIneligible: an edited save) is taken off both
 * boards instead, whether or not this device still thinks it is on them: the save may have been
 * imported or restored while offline, after the `ranked` flag was already cleared, or on another
 * device. Once per page per cultivator, and again after a failure once the retry wait has passed.
 */
export async function keepStandingFresh(userId: string, slot: number, game: Game, now = Date.now()): Promise<void> {
  const key = `${userId}:${slot}`;
  if (rankingIneligible(game.state)) {
    if (withdrawn.has(key) || now < (withdrawRetryAt.get(key) ?? 0)) return;
    try {
      await withdrawStanding(userId, slot);
      withdrawn.add(key);
      withdrawRetryAt.delete(key);
      forgetBoards();
    } catch {
      withdrawRetryAt.set(key, now + WITHDRAW_RETRY_MS);
    }
    return;
  }
  if (!game.state.online.ranked || now - (lastPublished.get(key) ?? 0) < PUBLISH_EVERY_MS) return;
  lastPublished.set(key, now);
  try {
    if (!(await publishStanding(userId, slot, game, false))) {
      game.setRanked(false);
      forgetBoards();
      return;
    }
  } catch {
    lastPublished.delete(key);
  }
  // Apart from the standing: a board not yet open must not cost anyone their place on the other.
  await publishSect(userId, slot, game).catch(() => {});
}
