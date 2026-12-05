import { useEffect, useState } from 'react';
import { PATHS } from '../../data/combat';
import { GENDER_INFO, type Gender } from '../../data/pronouns';
import { MARTIAL_PATHS, type MartialPathId } from '../../data/types';
import { hasRankedCharacter, openSeason, type RankedSeason } from '../../platform/rankedAscent';
import { session } from '../../platform/session';

/**
 * Ranked Ascent on the roster (docs/VERIFIED-RANKING-PLAN.md, step 3): the season open now, and your
 * season cultivator in it. Shown only while a season is open. A season cultivator is a first life
 * whose fate the server rolls; the server checks every few minutes of play by replaying it.
 */
export function RankedSeasonCard({ busy, run }: { busy: boolean; run: (fn: () => Promise<string | null | void>) => void }) {
  const [season, setSeason] = useState<RankedSeason | null>(null);
  const [mine, setMine] = useState<boolean | null>(null);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender>('female');
  const [path, setPath] = useState<MartialPathId>('jian');

  useEffect(() => {
    let live = true;
    void openSeason().then(async (s) => {
      if (!live || !s) return;
      setSeason(s);
      const has = await hasRankedCharacter(s.id).catch(() => false);
      if (live) setMine(has);
    });
    return () => {
      live = false;
    };
  }, []);

  if (!season || mine === null) return null;
  const ends = new Date(season.endsAt).toLocaleDateString();
  return (
    <section className="panel col ranked-season backdrop-plate" aria-label="Ranked Ascent" style={{ gap: 8 }}>
      <h2 className="slot-name">Ranked Ascent</h2>
      <span className="muted text-sm">
        A season to {ends}. A new first life whose fate the server rolls, with no legacy, gifts or imports. Every few minutes the server replays what
        you did and keeps its own result, so the season board shows only what was earned.
      </span>
      {mine ? (
        <button className="primary" disabled={busy} onClick={() => run(() => session.playRanked(season.id, null))}>
          Play your season cultivator
        </button>
      ) : (
        <form
          className="row wrap"
          style={{ gap: 8, alignItems: 'end' }}
          onSubmit={(e) => {
            e.preventDefault();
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
          <button className="primary" type="submit" disabled={busy || !name.trim()}>
            Begin a season cultivator
          </button>
        </form>
      )}
    </section>
  );
}
