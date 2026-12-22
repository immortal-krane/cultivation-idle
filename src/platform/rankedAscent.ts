// Ranked Ascent on the page (docs/VERIFIED-RANKING-PLAN.md, step 3): a season character is played here
// and checked on the server (supabase/functions/ranked-ascent).
//
// The page plays as usual, on the server's clock, while the recorder (engine/rankedRecorder.ts) notes
// what the player does. Every few minutes, and on leaving, those notes go to the server as a segment.
// The server replays them with the seed only it knows, and its state replaces the page's: the page's
// rolls were only an estimate. Actions taken while a segment was on its way are played again on the
// server's state, so nothing the player did since is lost.

import { Game } from '../engine/game';
import { setClock, setSeasonDays } from '../engine/clock';
import { hashState, LATE_PLAY, LATE_PLAY_MS, RANKED_AWAY_MS, RANKED_MAX_COMMANDS, segmentShapeBlocker, type RankedChoice, type RankedCommand, type RankedSegment } from '../engine/rankedAscent';
import { recordCommands, type Recorder } from '../engine/rankedRecorder';
import { deserialize } from '../engine/save';
import type { TribulationReport } from '../engine/systems/tribulation';
import { supabase } from './supabase';

/**
 * How often a segment goes while playing. Short, so each replay stays well inside the server's time limit:
 * at three minutes a strong cultivator's was already close to it (2026-12-15).
 */
export const SEGMENT_EVERY_MS = 90_000;
/** The most play one segment carries: a little over the usual, so an ordinary one is never cut in two. */
export const SEGMENT_MAX_MS = SEGMENT_EVERY_MS + 30_000;
/** A segment ends this far before the page's estimate of the server's now, so a small clock error is never refused. */
const SAFETY_MS = 1_000;
/** How soon a segment the server found ahead of its clock goes again. */
const RETRY_MS = 1_500;
/** How long a segment the server could not take waits before it goes again. */
export const RETRY_FAILED_MS = 30_000;

/** Said while the server works through a long time away. */
export const CATCHING_UP = 'The server is catching up on your time away. Keep the game open: what you do now is kept, and rolls are answered once it is done.';

/** Said when play from before the page was closed is found on the device. */
export const PLAY_KEPT = 'What you did before the page closed was kept, and is on its way to the server.';
/** Said when that play no longer fits: the server has taken other play since it was made. */
export const PLAY_OUTDATED = 'Some play kept on this device was never sent, and your season cultivator has been played elsewhere since, so it could not be used.';
const LATE_HOURS = LATE_PLAY_MS / 3_600_000;
/** Said when play reached the server too late to be taken (engine, LATE_PLAY_MS). */
export const PLAY_LATE = `Some of your play reached the server too late to be taken, so those hours were counted as time away. A season takes up to ${LATE_HOURS} hours a day of play sent late.`;
/** Said when the server cannot be reached. */
export const OFFLINE = `Could not reach the server. What you play is kept and sent when it can be: up to ${LATE_HOURS} hours of it a day, and the rest counts as time away.`;
/** How often, at most, the unsent play is written to the device while notes are being made. */
const KEEP_EVERY_MS = 1_000;

/**
 * Where unsent season play is kept on the device. It used to live in the open page alone, so a reload
 * while the server could not take it lost all of it: nearly four hours, once (2026-12-15).
 */
export interface UnsentStore {
  read(): string | null;
  /** Null when nothing is waiting any more. */
  write(text: string | null): void;
}

/** The device's own store, one for each account and season. A full or closed storage keeps nothing, as before. */
export function unsentOnDevice(userId: string, season: string): UnsentStore {
  const key = `ascendant-dao-ranked-unsent:${userId}:${season}`;
  return {
    read() {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    write(text) {
      try {
        if (text === null) localStorage.removeItem(key);
        else localStorage.setItem(key, text);
      } catch {
        // No room: the play is still in the page, and goes from there.
      }
    },
  };
}

/** Season play the server has not answered for, as it is kept on the device. */
interface UnsentPlay {
  /** The server's revision it was played on. */
  revision: number;
  /** The segment sent and not answered, with its id, so it is never counted twice. */
  outstanding: RankedSegment | null;
  outstandingRolled: boolean;
  waiting: RankedCommand[];
  /** The places in `waiting` of the notes that rolled dice. */
  rolled: number[];
}

function readUnsent(text: string | null): UnsentPlay | null {
  if (!text) return null;
  try {
    const u = JSON.parse(text) as UnsentPlay;
    if (!Number.isInteger(u.revision) || !Array.isArray(u.waiting) || !Array.isArray(u.rolled)) return null;
    if (u.outstanding && segmentShapeBlocker(u.outstanding)) return null;
    if (!u.waiting.every((c) => c && typeof c.op === 'string' && Number.isFinite(c.at) && Array.isArray(c.args))) return null;
    return u;
  } catch {
    return null;
  }
}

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
  /** The storm of a breakthrough the server rolled, to be shown now. */
  tribulation?: TribulationReport | null;
  /** Whether this cultivator is off the season board by the player's own choice. */
  hidden?: boolean;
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

/** How far ahead a season's card shows its countdown. */
export const SEASON_NOTICE_MS = 14 * 24 * 3600 * 1000;

/** The next season to open within the notice, so its card can count down to the start; null if none. */
export async function upcomingSeason(): Promise<RankedSeason | null> {
  if (!supabase) return null;
  const now = Date.now();
  const { data, error } = await supabase
    .from('ranked_seasons')
    .select('*')
    .gt('starts_at', new Date(now).toISOString())
    .lte('starts_at', new Date(now + SEASON_NOTICE_MS).toISOString())
    .order('starts_at', { ascending: true })
    .limit(1);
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

/** A season's firsts (key → who holds it) and deeds (who has done what), shown beside the names. */
export interface SeasonMarks {
  firsts: { key: string; userId: string; name: string }[];
  deeds: { userId: string; deed: string }[];
}

/** The season's firsts and deeds, as the server's replays stored them. A hidden cultivator's never come (RLS). */
export async function fetchSeasonMarks(season: string): Promise<SeasonMarks> {
  if (!supabase) return { firsts: [], deeds: [] };
  const [f, d] = await Promise.all([
    supabase.from('ranked_firsts').select('key, user_id, done_at').eq('season', season).order('done_at', { ascending: true }),
    supabase.from('ranked_deeds').select('user_id, deed').eq('season', season).limit(5000),
  ]);
  if (f.error) throw new Error(f.error.message);
  if (d.error) throw new Error(d.error.message);
  // The names of the firsts' holders, who may stand below the board's top rows.
  const holders = [...new Set((f.data ?? []).map((r) => r.user_id as string))];
  const names: Record<string, string> = {};
  if (holders.length) {
    const n = await supabase.from('ranked_ascent').select('user_id, name').eq('season', season).in('user_id', holders);
    if (n.error) throw new Error(n.error.message);
    for (const r of n.data ?? []) names[r.user_id] = r.name;
  }
  return {
    firsts: (f.data ?? []).map((r) => ({ key: r.key, userId: r.user_id, name: names[r.user_id] ?? '' })),
    deeds: (d.data ?? []).map((r) => ({ userId: r.user_id, deed: r.deed })),
  };
}

/** Whether this account has a character in a season (read from its own row, RLS: owner only). */
export async function hasRankedCharacter(season: string): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.from('ranked_characters').select('revision').eq('season', season).maybeSingle();
  if (error) throw new Error(error.message);
  return Boolean(data);
}

/** Whether your cultivator stands on the season board: a row taken off it is not readable (RLS). */
export async function onSeasonBoard(season: string): Promise<boolean> {
  if (!supabase) return false;
  const { data: who } = await supabase.auth.getSession();
  const id = who.session?.user.id;
  if (!id) return false;
  const { data, error } = await supabase.from('ranked_ascent').select('revision').eq('season', season).eq('user_id', id).maybeSingle();
  if (error) throw new Error(error.message);
  return Boolean(data);
}

/**
 * Leave the season board, or come back to it. The character and its play are kept either way, and the
 * server goes on checking it. Answers whether the cultivator is on the board now.
 */
export async function setOnSeasonBoard(season: string, on: boolean, send: RankedSend = sendToServer): Promise<boolean> {
  const { status, answer } = await send({ action: 'board', season, on });
  if (status !== 200 || typeof answer.hidden !== 'boolean') throw new Error(answer.error ?? 'The server could not change it.');
  return !answer.hidden;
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
  /** Something that rolled dice is on its way to the server, whose verdict is the one that counts. */
  verdict?: boolean;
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
  /** The outstanding segment holds a roll awaiting its verdict. */
  private outstandingRolled = false;
  /** The server found the outstanding segment a moment ahead of its clock: send it again soon. */
  private retrySoon = false;
  /** The outstanding segment got no verdict (offline, or the server fell over): wait before the next try. */
  private failed = false;
  /** Some play of the backlog being sent was too late to be taken: said once the last of it is in. */
  private late = false;
  /** The outstanding segment stops short of a backlog of play, and the rest should follow it. */
  private cut = false;
  private lastSent: number;
  private stopped = false;
  /** A storm the server rolled, waiting for the page to take the server's state. */
  private storm: TribulationReport | null = null;
  private store: UnsentStore | null;
  /** What was last kept on the device, and when, so it is written only when something changed. */
  private keptMark = '';
  private keptAt = -Infinity;

  readonly game: Game;
  private send: RankedSend;
  private deviceNow: () => number;

  constructor(
    game: Game,
    season: string,
    start: { revision: number; lastAt: number; now: number },
    send: RankedSend = sendToServer,
    deviceNow: () => number = () => Date.now(),
    store: UnsentStore | null = null,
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
    setSeasonDays(true);
    this.store = store;
    this.bringBack();
    this.keptMark = this.mark();
  }

  /** Take up the play this device kept from before the page was closed, if it still follows on. */
  private bringBack(): void {
    const kept = readUnsent(this.store?.read() ?? null);
    if (!kept) return;
    const sent = kept.outstanding;
    // The segment on its way when the page closed did arrive: what came after it still follows on.
    const arrived = sent !== null && this.revision === sent.base + 1 && this.lastAt === sent.endAt;
    if (kept.revision !== this.revision && !arrived) {
      this.store?.write(null);
      this.status = { ...this.status, problem: PLAY_OUTDATED };
      return;
    }
    if (sent && !arrived) {
      this.outstanding = sent;
      this.outstandingRolled = kept.outstandingRolled;
    }
    this.recorder.restore(kept.waiting, kept.rolled, this.outstanding?.commands ?? []);
    this.cut = kept.waiting.length > 0;
    // At the first tick, not minutes from now.
    this.lastSent = -Infinity;
    this.status = { ...this.status, problem: PLAY_KEPT };
    this.recorder.quietly(() => {
      // The server may have replayed the start of it already.
      this.playAgain([...(this.outstanding?.commands ?? []).filter((c) => c.at >= this.lastAt), ...kept.waiting]);
      this.game.settleAfterAway(this.clock());
    });
  }

  /** Changes whenever the unsent play does. */
  private mark(): string {
    const w = this.recorder.waiting();
    return `${this.revision}|${this.outstanding?.id ?? ''}|${w.length}|${w[w.length - 1]?.at ?? ''}`;
  }

  /** Write the unsent play to the device, if it has changed: now and then while playing, and as the page goes. */
  keep(): void {
    if (!this.store || this.stopped) return;
    const mark = this.mark();
    if (mark === this.keptMark) return;
    this.keptMark = mark;
    this.keptAt = this.deviceNow();
    const waiting = [...this.recorder.waiting()];
    if (!waiting.length && !this.outstanding?.commands.length) return this.store.write(null);
    const unsent: UnsentPlay = {
      revision: this.revision,
      outstanding: this.outstanding,
      outstandingRolled: this.outstandingRolled,
      waiting,
      rolled: waiting.flatMap((c, i) => (this.recorder.hasRolled(c) ? [i] : [])),
    };
    this.store.write(JSON.stringify(unsent));
  }

  /** The server's now, as this page reckons it. */
  clock = (): number => this.deviceNow() + this.offset;

  /** Called by the loop: a segment goes when it is time, or when many notes are waiting. */
  tick(): void {
    if (this.deviceNow() - this.keptAt >= KEEP_EVERY_MS) this.keep();
    const rolled = this.recorder.rolledAt();
    const verdict = rolled !== null || !!this.outstandingRolled;
    if (verdict !== !!this.status.verdict) {
      this.status = { ...this.status, verdict };
      this.onStatus?.();
    }
    // Without the wait, a waiting roll sent the same failing segment again and again (2026-12-12).
    const due = this.failed
      ? this.deviceNow() - this.lastSent >= RETRY_FAILED_MS
      : this.deviceNow() - this.lastSent >= SEGMENT_EVERY_MS ||
      this.recorder.full() ||
      // A roll goes for its verdict as soon as the server's clock is surely past it.
      (rolled !== null && this.clock() - SAFETY_MS >= rolled) ||
      (this.outstanding !== null && this.retrySoon && this.deviceNow() - this.lastSent >= RETRY_MS);
    if (due) void this.flush();
  }

  /**
   * Send what was played up to now (or resend the one that did not arrive). Resolves when answered.
   * A backlog goes in pieces of `SEGMENT_MAX_MS` of play: replaying a longer one in a single request
   * is more than the server's time limit, so it would never be taken.
   */
  async flush(): Promise<void> {
    if (this.sending) return;
    let from: number;
    do {
      from = this.lastAt;
      await this.sendSegment();
    } while (this.cut && !this.stopped && !this.failed && !this.retrySoon && this.lastAt > from);
  }

  private async sendSegment(): Promise<void> {
    if (this.stopped) return;
    if (!this.outstanding) {
      this.cut = false;
      const latest = Math.floor(this.clock() - SAFETY_MS);
      // Time with nothing done in it is left whole (the server takes it in pieces itself); only play is cut.
      const first = this.recorder.waiting()[0]?.at;
      const playFrom = first !== undefined && first - this.lastAt > RANKED_AWAY_MS ? first : this.lastAt;
      const until = first === undefined ? latest : Math.min(latest, playFrom + SEGMENT_MAX_MS);
      if (until <= this.lastAt) return;
      this.cut = until < latest;
      // Never more commands than the server takes in one segment: a refused segment loses its play.
      // Past the limit, this segment ends at its last command and the rest go in the next one.
      this.outstandingRolled = this.recorder.rolledAt() !== null && this.recorder.rolledAt()! <= until;
      const commands = this.recorder.take(until, RANKED_MAX_COMMANDS);
      const more = this.recorder.waiting().some((c) => c.at <= until);
      const endAt = more ? commands[commands.length - 1].at : until;
      this.outstanding = {
        id: `${this.season.slice(0, 16)}-${this.revision}-${crypto.randomUUID().slice(0, 18)}`,
        base: this.revision,
        endAt,
        commands,
        hash: hashState(this.game.state),
      };
    }
    const seg = this.outstanding;
    this.sending = true;
    this.lastSent = this.deviceNow();
    // Kept with its id before it goes: the page may close before the answer comes.
    this.keep();
    try {
      const { status, answer } = await this.send({ action: 'segment', season: this.season, segment: seg });
      // Left meanwhile: the kept copy has it, and the server knows it by its id.
      if (this.stopped) return;
      if (typeof answer.now === 'number') this.offset = answer.now - this.deviceNow();
      // Ahead of the server's clock by a moment (a slow answer, a clock just set): the same segment goes
      // again shortly. Taking the server's state here would throw away the play in it.
      this.retrySoon = status === 409 && /after the server/.test(answer.error ?? '');
      this.failed = false;
      if (this.retrySoon) {
        // A long absence takes the server several requests (engine, awayStep): say so, not the last failure.
        if (/^Catching up/.test(answer.error ?? '')) this.status = { ...this.status, problem: CATCHING_UP };
        return;
      }
      if (answer.state && typeof answer.revision === 'number') {
        // Taken (200), or refused with the server's own revision (409): either way the server's state is the one.
        this.outstanding = null;
        this.outstandingRolled = false;
        this.storm = answer.tribulation ?? this.storm;
        // With more of a backlog to send, the page keeps its own picture until the last of it: catching
        // up hours for each piece would hold the page still again and again.
        if (status === 200 && this.cut) this.follow(answer);
        else this.adopt(answer);
        const refused = answer.refused ?? [];
        if (refused.some((r) => r.why === LATE_PLAY)) this.late = true;
        this.status = {
          checkedAt: this.deviceNow(),
          problem: status === 200 ? (this.cut ? CATCHING_UP : this.late ? PLAY_LATE : null) : `The server did not take the last few minutes (${answer.error ?? 'refused'}), so the game is back where the server last checked it.`,
          corrected: status === 200 && answer.matched === false,
          refused: refused.filter((r) => r.why !== LATE_PLAY).map((r) => `${seg.commands[r.index]?.op ?? 'an action'}: ${r.why}`),
          verdict: this.recorder.rolledAt() !== null,
        };
        if (!this.cut) this.late = false;
      } else if (status === 400 || status === 413) {
        // It can never be taken as it is. Kept, it would hold back everything after it, reload after reload.
        this.outstanding = null;
        this.outstandingRolled = false;
        this.recorder.answered();
        this.status = { ...this.status, problem: `The server could not use some of your play (${answer.error ?? status}).` };
      } else {
        // The season closed, or the server cannot replay it: keep the segment for when it can.
        this.failed = true;
        this.status = { ...this.status, problem: answer.error ?? `The server answered ${status}.` };
      }
    } catch {
      if (this.stopped) return;
      this.failed = true;
      // Offline: the same segment, with the same id, goes again later and is never counted twice.
      this.status = { ...this.status, problem: OFFLINE };
    } finally {
      this.sending = false;
      if (!this.stopped) {
        this.keep();
        this.onStatus?.();
      }
    }
  }

  /** The server has come this far; the page's own picture stays. */
  private follow(answer: RankedAnswer): void {
    this.revision = answer.revision!;
    this.lastAt = answer.lastAt ?? this.lastAt;
    this.recorder.answered();
  }

  /** The server's state in place of the page's, with what was done since played again on top. */
  private adopt(answer: RankedAnswer): void {
    this.follow(answer);
    // Quietly: these are notes already waiting, played again on the server's state, not new ones.
    this.recorder.quietly(() => {
      this.game.replaceState(deserialize(answer.state!));
      this.playAgain(this.recorder.waiting());
      if (this.storm) {
        this.game.tribulationReport = this.storm;
        this.storm = null;
        this.game.emit();
      }
    });
  }

  /**
   * Do noted commands again on the game as it is, each at the time it was done, then bring it to now. All
   * at one moment, casts and kills a season paces (systems/hunt.ts) would look too close together. Called quietly.
   */
  private playAgain(cmds: readonly RankedCommand[]): void {
    const proto = Game.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
    for (const cmd of cmds) {
      // A gamble: still the server's to roll.
      if (this.recorder.isHeld(cmd)) continue;
      setClock(() => cmd.at);
      try {
        proto[cmd.op].apply(this.game, cmd.args);
      } catch {
        // It may not apply to the server's state (a roll went otherwise); the server will say so too.
      } finally {
        setClock(this.clock);
      }
    }
    this.game.update(this.clock());
  }

  /** Stop noting, and give the engine the device clock back. */
  stop(): void {
    this.keep();
    this.stopped = true;
    this.recorder.stop();
    setClock(null);
    setSeasonDays(false);
  }
}
