import { useEffect, useState } from 'react';
import { realmStageName } from '../data/realms';
import { firstWords, SEASON_DEEDS } from '../engine/seasonMarks';
import { fetchSeasonBoard, fetchSeasonMarks, seasonToShow, type RankedSeason, type SeasonMarks, type SeasonStanding } from '../platform/rankedAscent';
import { session } from '../platform/session';

/**
 * The Ranked Ascent board (docs/VERIFIED-RANKING-PLAN.md, step 4), first on the Heavenly Ranking. Every
 * standing on it was reached in the server's own replay of that player's season (supabase/functions/
 * ranked-ascent), so unlike the open boards below it, nothing on it came from a page's own numbers.
 * Shown only once a season has begun; after one ends, its final standings stay until the next.
 */
export function RankedBoard({ playing }: { playing: boolean }) {
  const [season, setSeason] = useState<RankedSeason | null>(null);
  const [rows, setRows] = useState<SeasonStanding[] | null>(null);
  const [marks, setMarks] = useState<SeasonMarks>({ firsts: [], deeds: [] });
  const [error, setError] = useState<string | null>(null);
  const [asked, setAsked] = useState(0);

  useEffect(() => {
    let live = true;
    void (async () => {
      const s = await seasonToShow();
      if (!live || !s) return;
      setSeason(s);
      try {
        const got = await fetchSeasonBoard(s.id);
        if (!live) return;
        setRows(got);
        setError(null);
        // Firsts and deeds are extra: the board stands without them.
        const m = await fetchSeasonMarks(s.id).catch(() => null);
        if (live && m) setMarks(m);
      } catch {
        if (!live) return;
        setRows([]);
        setError('The season board could not be reached. Check your connection and look again.');
      }
    })();
    return () => {
      live = false;
    };
  }, [asked]);

  if (!season) return null;
  const ended = Date.now() >= season.endsAt;
  const me = session.userId;
  const firstsOf = (id: string) => marks.firsts.filter((f) => f.userId === id).length;
  const deedsOf = (id: string) => marks.deeds.filter((d) => d.userId === id).length;
  const deedCount = (deed: string) => marks.deeds.filter((d) => d.deed === deed).length;
  return (
    <section className="panel col" style={{ gap: 6 }} aria-labelledby="ranked-board-title">
      <div className="spread">
        <h2 className="h3" id="ranked-board-title" style={{ margin: 0 }}>
          Ranked Ascent{ended ? ': final standings' : ''}
        </h2>
        <button className="small" onClick={() => setAsked((n) => n + 1)}>
          Refresh
        </button>
      </div>
      <span className="text-sm muted">
        {ended ? `The season ran to ${new Date(season.endsAt).toLocaleDateString()}.` : `This season runs to ${new Date(season.endsAt).toLocaleDateString()}.`} Each
        cultivator here is a first life born with the same hard fate as everyone, and every realm on this board was reached in the server's own replay of their
        play. A tie goes to whoever got there first.
        {!ended && !playing && ' Begin a season cultivator from Your Cultivators to stand on it.'}
      </span>
      {error && <span className="warning-text text-sm">{error}</span>}
      {rows === null ? (
        <span className="muted text-sm">Reading the season board…</span>
      ) : rows.length === 0 ? (
        !error && <span className="muted text-sm">Nobody has climbed this season yet.</span>
      ) : (
        <ol className="col" aria-label="Ranked Ascent standings" style={{ gap: 4, margin: 0, padding: 0, listStyle: 'none' }}>
          {rows.map((r, i) => {
            const mine = r.userId === me;
            const firsts = firstsOf(r.userId);
            const deeds = deedsOf(r.userId);
            return (
              <li key={r.userId} className={`card spread ${mine ? 'active' : ''}`}>
                <span>
                  <strong>
                    {i + 1}. {r.name}
                  </strong>
                  {mine && <span className="muted text-sm"> · you</span>}
                  {(firsts > 0 || deeds > 0) && (
                    <span className="muted text-sm">
                      {firsts > 0 && ` · ${firsts} ${firsts === 1 ? 'first' : 'firsts'}`}
                      {deeds > 0 && ` · ${deeds} of ${SEASON_DEEDS.length} deeds`}
                    </span>
                  )}
                </span>
                <span className="gold text-sm">{realmStageName(r.realm, r.stage)}</span>
              </li>
            );
          })}
        </ol>
      )}
      <details className="text-sm">
        <summary className="muted">Firsts and season deeds</summary>
        <div className="col" style={{ gap: 6, marginTop: 6 }}>
          <span className="muted">
            A first goes to the first cultivator this season to reach a realm, from Foundation Establishment on, or to slay a boss. Deeds can be done by
            anyone. Both are read from the server's replay, and neither changes the order above.
          </span>
          {marks.firsts.length === 0 ? (
            <span className="muted">No firsts taken yet.</span>
          ) : (
            <ul className="col" aria-label="Season firsts" style={{ gap: 2, margin: 0, paddingLeft: 18 }}>
              {marks.firsts.map((f) => (
                <li key={f.key}>
                  {firstWords(f.key)}: <strong>{f.name || 'a hidden cultivator'}</strong>
                  {f.userId === me && <span className="muted"> (you)</span>}
                </li>
              ))}
            </ul>
          )}
          <ul className="col" aria-label="Season deeds" style={{ gap: 2, margin: 0, paddingLeft: 18 }}>
            {SEASON_DEEDS.map((d) => {
              const mineDone = !!me && marks.deeds.some((x) => x.userId === me && x.deed === d.id);
              const n = deedCount(d.id);
              return (
                <li key={d.id}>
                  <strong>{d.name}</strong>: {d.how}{' '}
                  <span className="muted">
                    {n === 0 ? 'Nobody yet.' : `${n} ${n === 1 ? 'cultivator' : 'cultivators'}.`}
                    {mineDone && ' Done by you.'}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </details>
    </section>
  );
}
