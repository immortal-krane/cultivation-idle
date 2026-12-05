import { useEffect, useState } from 'react';
import { realmStageName } from '../data/realms';
import { fetchSeasonBoard, seasonToShow, type RankedSeason, type SeasonStanding } from '../platform/rankedAscent';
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
  return (
    <section className="panel col" style={{ gap: 6 }} aria-labelledby="ranked-board-title">
      <div className="spread">
        <h3 id="ranked-board-title" style={{ margin: 0 }}>
          Ranked Ascent{ended ? ': final standings' : ''}
        </h3>
        <button className="small" onClick={() => setAsked((n) => n + 1)}>
          Refresh
        </button>
      </div>
      <span className="text-sm muted">
        {ended ? `The season ran to ${new Date(season.endsAt).toLocaleDateString()}.` : `This season runs to ${new Date(season.endsAt).toLocaleDateString()}.`} Each
        cultivator here is a first life whose fate the server rolled, and every realm on this board was reached in the server's own replay of their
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
            return (
              <li key={r.userId} className={`card spread ${mine ? 'active' : ''}`}>
                <span>
                  <strong>
                    {i + 1}. {r.name}
                  </strong>
                  {mine && <span className="muted text-sm"> · you</span>}
                </span>
                <span className="gold text-sm">{realmStageName(r.realm, r.stage)}</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
