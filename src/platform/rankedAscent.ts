// Ranked Ascent on the page (docs/VERIFIED-RANKING-PLAN.md, step 3): a season character is played here
// and checked on the server (supabase/functions/ranked-ascent).
//
// The page plays as usual, on the server's clock, while the recorder (engine/rankedRecorder.ts) notes
// what the player does. Every few minutes, and on leaving, those notes go to the server as a segment.
// The server replays them with the seed only it knows, and its state replaces the page's: the page's
// rolls were only an estimate. Actions taken while a segment was on its way are played again on the
// server's state, so nothing the player did since is lost.

import { Game } from '../engine/game';
import { setClock } from '../engine/clock';
import { hashState, type RankedChoice, type RankedSegment } from '../engine/rankedAscent';
import { recordCommands, type Recorder } from '../engine/rankedRecorder';
import { deserialize } from '../engine/save';
import { supabase } from './supabase';

/** How often a segment goes while playing. Short, so each replay stays well inside the server's time limit. */
export const SEGMENT_EVERY_MS = 3 * 60_000;
/** A segment ends this far before the page's estimate of the server's now, so a small clock error is never refused. */
const SAFETY_MS = 3_000;

export interface RankedSeason {
  id: string;
  startsAt: number;
  endsAt: number;
  engineVersion: string;
}

/** What the function answers. `state` is the player's copy; `now` the server's clock. */
export interface RankedAnswer {
  now?: number;
  revision?: number;
  lastAt?: number;
  state?: string;
  matched?: boolean;
  refused?: { index: number; why: string }[];
  error?: string;
}
export type RankedSend = (body: Record<string, unknown>) => Promise<{ status: number; answer: RankedAnswer }>;

/** The season open now, if there is one. */
export async function openSeason(): Promise<RankedSeason | null> {
  if (!supabase) return null;
  const now = new Date().toISOString();
  const { data, error } = await supabase.from('ranked_seasons').select('*').lte('starts_at', now).gt('ends_at', now).order('starts_at', { ascending: false }).limit(1);
  if (error || !data?.length) return null;
  const s = data[0];
  return { id: s.id, startsAt: Date.parse(s.starts_at), endsAt: Date.parse(s.ends_at), engineVersion: s.engine_version };
}

/** The season to show on the board: the open one, or else the last one to have started (its final standings). */
export async function seasonToShow(): Promise<RankedSeason | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('ranked_seasons').select('*').lte('starts_at', new Date().toISOString()).order('starts_at', { ascending: false }).limit(1);
  if (error || !data?.length) return null;
  const s = data[0];
  return { id: s.id, startsAt: Date.parse(s.starts_at), endsAt: Date.parse(s.ends_at), engineVersion: s.engine_version };
}

/** One standing on the season board: written by the server's replay, never by a page. */
export interface SeasonStanding {
  userId: string;
  name: string;
  realm: number;
  stage: number;
  reachedAt: number;
}

/** How many standings the season board shows. */
export const SEASON_BOARD_SIZE = 50;

/** The season board, highest first; a tie goes to whoever reached it first. Hidden rows never come (RLS). */
export async function fetchSeasonBoard(season: string): Promise<SeasonStanding[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('ranked_ascent')
    .select('user_id, name, realm, stage, reached_at')
    .eq('season', season)
    .order('realm', { ascending: false })
    .order('stage', { ascending: false })
    .order('reached_at', { ascending: true })
    .limit(SEASON_BOARD_SIZE);
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({ userId: r.user_id, name: r.name, realm: r.realm, stage: r.stage, reachedAt: Date.parse(r.reached_at) }));
}

/** Whether this account has a character in a season (read from its own row, RLS: owner only). */
export async function hasRankedCharacter(season: string): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.from('ranked_characters').select('revision').eq('season', season).maybeSingle();
  if (error) throw new Error(error.message);
  return Boolean(data);
}

/** A season character's start: its state as the server last stored it, and the server's now. */
export interface RankedStart {
  revision: number;
  lastAt: number;
  state: string;
  now: number;
}

/** Ask the function. A refusal comes back as its answer with its status, not as a throw; no network throws. */
export const sendToServer: RankedSend = async (body) => {
  if (!supabase) throw new Error('Not connected.');
  const { data, error } = await supabase.functions.invoke('ranked-ascent', { body });
  if (!error) return { status: 200, answer: data as RankedAnswer };
  const res = (error as { context?: unknown }).context;
  if (res instanceof Response) {
    const answer = (await res.json().catch(() => ({ error: res.statusText }))) as RankedAnswer;
    return { status: res.status, answer };
  }
  throw error;
};

/** Begin a season character on the server (with a choice), or open the one there is. */
export async function startRanked(season: string, choice: RankedChoice | null, send: RankedSend = sendToServer): Promise<RankedStart> {
  const { status, answer } = await send(choice ? { action: 'create', season, ...choice } : { action: 'open', season });
  if (status !== 200 || typeof answer.state !== 'string' || typeof answer.revision !== 'number')
    throw new Error(answer.error ?? (choice ? 'The server would not begin it.' : 'The server could not open it.'));
  return { revision: answer.revision, lastAt: answer.lastAt ?? answer.now ?? Date.now(), state: answer.state, now: answer.now ?? Date.now() };
}

export interface RankedStatus {
  /** When the server last took a segment (page time), or null before the first. */
  checkedAt: number | null;
  /** The last thing that went wrong, said for the player, or null. */
  problem: string | null;
  /** The server's state differed from the page's at the last check (expected: the page cannot know its rolls). */
  corrected: boolean;
  /** Notes refused at the last check, said plainly. */
  refused: string[];
}

/**
 * One season character being played: the game on the server's clock, its notes, and the segments.
 * The session (session.ts) makes one, ticks it and stops it; the transport is given, so tests run it
 * against the core without a server.
 */
export class RankedPlay {
  readonly season: string;
  revision: number;
  lastAt: number;
  status: RankedStatus = { checkedAt: null, problem: null, corrected: false, refused: [] };
  onStatus: (() => void) | null = null;
  private offset: number;
  private recorder: Recorder;
  private outstanding: RankedSegment | null = null;
  private sending = false;
  private lastSent: number;

  readonly game: Game;
  private send: RankedSend;
  private deviceNow: () => number;

  constructor(
    game: Game,
    season: string,
    start: { revision: number; lastAt: number; now: number },
    send: RankedSend = sendToServer,
    deviceNow: () => number = () => Date.now(),
  ) {
    this.game = game;
    this.send = send;
    this.deviceNow = deviceNow;
    this.season = season;
    this.revision = start.revision;
    this.lastAt = start.lastAt;
    this.offset = start.now - deviceNow();
    this.lastSent = deviceNow();
    this.recorder = recordCommands(game, this.clock, () => this.lastAt);
    setClock(this.clock);
  }

  /** The server's now, as this page reckons it. */
  clock = (): number => this.deviceNow() + this.offset;

  /** Called by the loop: a segment goes when it is time, or when many notes are waiting. */
  tick(): void {
    if (this.deviceNow() - this.lastSent >= SEGMENT_EVERY_MS || this.recorder.full()) void this.flush();
  }

  /** Send what was played up to now (or resend the one that did not arrive). Resolves when answered. */
  async flush(): Promise<void> {
    if (this.sending) return;
    if (!this.outstanding) {
      const endAt = Math.floor(this.clock() - SAFETY_MS);
      if (endAt <= this.lastAt) return;
      this.outstanding = {
        id: `${this.season.slice(0, 16)}-${this.revision}-${crypto.randomUUID().slice(0, 18)}`,
        base: this.revision,
        endAt,
        commands: this.recorder.take(endAt),
        hash: hashState(this.game.state),
      };
    }
    const seg = this.outstanding;
    this.sending = true;
    this.lastSent = this.deviceNow();
    try {
      const { status, answer } = await this.send({ action: 'segment', season: this.season, segment: seg });
      if (typeof answer.now === 'number') this.offset = answer.now - this.deviceNow();
      if (answer.state && typeof answer.revision === 'number') {
        // Taken (200), or refused with the server's own revision (409): either way the server's state is the one.
        this.outstanding = null;
        this.adopt(answer);
        this.status = {
          checkedAt: this.deviceNow(),
          problem: status === 200 ? null : `The server did not take the last few minutes (${answer.error ?? 'refused'}), so the game is back where the server last checked it.`,
          corrected: status === 200 && answer.matched === false,
          refused: (answer.refused ?? []).map((r) => `${seg.commands[r.index]?.op ?? 'an action'}: ${r.why}`),
        };
      } else {
        // The season closed, or the server cannot replay it: keep the segment for when it can.
        this.status = { ...this.status, problem: answer.error ?? `The server answered ${status}.` };
      }
    } catch {
      // Offline: the same segment, with the same id, goes again later and is never counted twice.
      this.status = { ...this.status, problem: 'Could not reach the server. What you play is kept and sent when it can be.' };
    } finally {
      this.sending = false;
      this.onStatus?.();
    }
  }

  /** The server's state in place of the page's, with what was done since played again on top. */
  private adopt(answer: RankedAnswer): void {
    this.revision = answer.revision!;
    this.lastAt = answer.lastAt ?? this.lastAt;
    this.game.replaceState(deserialize(answer.state!));
    const proto = Game.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
    for (const cmd of this.recorder.waiting()) {
      try {
        proto[cmd.op].apply(this.game, cmd.args);
      } catch {
        // It may not apply to the server's state (a roll went otherwise); the server will say so too.
      }
    }
    this.game.update(this.clock());
  }

  /** Stop noting, and give the engine the device clock back. */
  stop(): void {
    this.recorder.stop();
    setClock(null);
  }
}
