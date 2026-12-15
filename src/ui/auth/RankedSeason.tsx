import { useEffect, useState } from 'react';
import { PATHS } from '../../data/combat';
import { GENDER_INFO, type Gender } from '../../data/pronouns';
import { SEASON_FORTUNE, SEASON_PURITY, SEASON_REBIRTH_REALM } from '../../data/rankedStart';
import { REALMS } from '../../data/realms';
import { MARTIAL_PATHS, type MartialPathId } from '../../data/types';
import { hasRankedCharacter, onSeasonBoard, openSeason, setOnSeasonBoard, upcomingSeason, type RankedSeason } from '../../platform/rankedAscent';
import { ConfirmButton } from '../components';
import { session } from '../../platform/session';
import { updateSettings, useSettings } from '../../platform/settings';
import { RANKED_CONTINUE_LINE, rankedEntryLine, rankedFolded } from './rankedEntry'; // the Foundations audit, 8 Dec 2026

/**
 * Ranked Ascent on the roster (docs/VERIFIED-RANKING-PLAN.md, step 3): the season open now, and your
 * season cultivator in it. Shown while a season is open, and for two weeks before one opens, counting
 * down, so everyone can begin at the same moment. A season cultivator is a first life
 * born with the same hard fate as everyone's (data/rankedStart.ts); the server checks every few
 * minutes of play by replaying it.
 */
export function RankedSeasonCard({ busy, run }: { busy: boolean; run: (fn: () => Promise<string | null | void>) => void }) {
  const [season, setSeason] = useState<RankedSeason | null>(null);
  const [mine, setMine] = useState<boolean | null>(null);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender>('female');
  const [path, setPath] = useState<MartialPathId>('jian');
  const { rankedHidden } = useSettings();

  // Which season, and whether it is open yet; looked for again when a countdown reaches the start.
  const [look, setLook] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let live = true;
    void (async () => {
      const open = await openSeason().catch(() => null);
      const s = open ?? (await upcomingSeason().catch(() => null));
      if (!live || !s) return;
      setSeason(s);
      const has = open ? await hasRankedCharacter(s.id).catch(() => false) : false;
      if (live) setMine(has);
    })();
    return () => {
      live = false;
    };
  }, [look]);
  const waiting = !!season && now < season.startsAt;
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(() => {
      const t2 = Date.now();
      setNow(t2);
      if (season && t2 >= season.startsAt) setLook((n) => n + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [waiting, season]);

  if (!season || mine === null) return null;
  // Folded to one button for a player not taking part: the form sat under their thumb on a phone.
  if (rankedFolded(rankedHidden, mine))
    return (
      <button type="button" className="small" style={{ alignSelf: 'center' }} onClick={() => updateSettings({ rankedHidden: false })}>
        Show Ranked Ascent
      </button>
    );
  const ends = new Date(season.endsAt).toLocaleDateString();
  const opens = new Date(season.startsAt).toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  return (
    <section className="panel col ranked-season backdrop-plate" aria-label="Ranked Ascent" style={{ gap: 8 }}>
      <div className="spread">
        <h2 className="slot-name">Ranked Ascent</h2>
        {!mine && (
          <button type="button" className="small" onClick={() => updateSettings({ rankedHidden: true })}>
            Hide<span className="sr-only"> Ranked Ascent</span>
          </button>
        )}
      </div>
      <span className="muted text-sm">
        A season to {ends}. A new first life, born like everyone else in the season: a Pseudo Root of all five elements at purity {SEASON_PURITY}, fortune {SEASON_FORTUNE} and an ordinary body, with no legacy, gifts or imports. Every few minutes the server replays what
        you did and keeps its own result, so the season board shows only what was earned. Be the first to a realm or to slay a boss, and do the season deeds, for
        marks beside your name (listed on the Heavenly Ranking). From {REALMS[SEASON_REBIRTH_REALM].name} you may end a life and be born again to the same fate,
        each time from deeper than before; the board keeps your furthest.
      </span>
      {waiting && (
        <span className="text-sm" role="timer" aria-live="off">
          Opens {opens}, in <strong>{untilWords(season.startsAt - now)}</strong>. Everyone begins at the same moment: fill in your cultivator now, and Begin opens at the start.
        </span>
      )}
      {mine ? (
        <button className="primary" disabled={busy} onClick={() => run(() => session.playRanked(season.id, null))}>
          Play your season cultivator
        </button>
      ) : null}
      {/* The Foundations audit, 8 Dec 2026: who, which mode, and what it touches, before entering. */}
      {mine && <span className="muted text-xs">{RANKED_CONTINUE_LINE}</span>}
      {mine && <BoardPlace season={season.id} busy={busy} />}
      {mine ? null : (
        <form
          className="row wrap"
          style={{ gap: 8, alignItems: 'end' }}
          onSubmit={(e) => {
            e.preventDefault();
            if (waiting) return;
            run(() => session.playRanked(season.id, { name: name.trim(), gender, path }));
          }}
        >
          <label className="col text-sm" style={{ gap: 4 }}>
            Name
            <input value={name} maxLength={24} required onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="col text-sm" style={{ gap: 4 }}>
            Who you are
            <select value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
              {(Object.keys(GENDER_INFO) as Gender[]).map((g) => (
                <option key={g} value={g}>
                  {GENDER_INFO[g].name}
                </option>
              ))}
            </select>
          </label>
          <label className="col text-sm" style={{ gap: 4 }}>
            Martial path
            <select value={path} onChange={(e) => setPath(e.target.value as MartialPathId)}>
              {MARTIAL_PATHS.map((p) => (
                <option key={p} value={p}>
                  {PATHS[p]?.name ?? p}
                </option>
              ))}
            </select>
          </label>
          <button className="primary" type="submit" disabled={busy || waiting || !name.trim()}>
            Begin a season cultivator
          </button>
          {/* The Foundations audit, 8 Dec 2026: who, which mode, and what it touches, before entering. */}
          <span className="muted text-xs" style={{ flexBasis: '100%' }}>
            {rankedEntryLine(name, PATHS[path]?.name ?? path, ends)}
          </span>
        </form>
      )}
    </section>
  );
}

/** Your place on the season board: leave it, or come back (a player's ask, 2026-12-14). The cultivator is kept either way. */
function BoardPlace({ season, busy }: { season: string; busy: boolean }) {
  const [on, setOn] = useState<boolean | null>(null);
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void onSeasonBoard(season).then((v) => live && setOn(v)).catch(() => {});
    return () => {
      live = false;
    };
  }, [season]);
  if (on === null) return null;
  const change = async (want: boolean) => {
    setWorking(true);
    setProblem(null);
    try {
      const now = await setOnSeasonBoard(season, want);
      setOn(now);
      if (now !== want) setProblem('This cultivator cannot be shown on the board.');
    } catch {
      setProblem('The server did not change it. Try again in a while.');
    } finally {
      setWorking(false);
    }
  };
  return (
    <div className="row wrap" style={{ gap: 8 }}>
      {on ? (
        <ConfirmButton
          className="small"
          disabled={busy || working}
          question="Leave the season board? Your name, standing, firsts and deeds are no longer shown. Your cultivator is kept, and you can come back to the board whenever you like."
          confirm="Leave the board"
          onConfirm={() => void change(false)}
        >
          Leave the season board
        </ConfirmButton>
      ) : (
        <>
          <span className="muted text-sm">Your cultivator is not shown on the season board.</span>
          <button type="button" className="small" disabled={busy || working} onClick={() => void change(true)}>
            Return to the board
          </button>
        </>
      )}
      <span className="warning-text text-xs" role="status">{problem}</span>
    </div>
  );
}

/** Time to the start in words: 3 d 4 h, 2 h 14 min, 4 min 09 s. */
export function untilWords(ms: number): string {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (d > 0) return `${d} d ${h} h`;
  if (h > 0) return `${h} h ${m} min`;
  return `${m} min ${String(s).padStart(2, '0')} s`;
}
