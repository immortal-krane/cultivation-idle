import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENTS, COUNTS_LABEL, type AchievementDef } from '../../data/achievements';
import type { GameState } from '../../engine/state';
import { achievementProgress } from '../../engine/systems/achievements';
import { Bar, PageHeader } from '../components';
import { fmt, fmtInt } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';
import { earnedTitles, titleName, TITLES } from '../../data/titles';
import { isUnlocked } from '../../engine/systems/tutorial';
import { useGo } from '../go';
import { useState } from 'react';
import { AchievementSetRule } from '../SetRule'; // the Foundations audit, 8 Dec 2026
import { TITLE_SET_RULE } from '../../engine/systems/setRule'; // the Foundations audit, 8 Dec 2026

/** How many of a collection's missing names are listed before "and N more". */
const MISSING_SHOWN = 6;

/** A collection's names still to find, under its bar, until it is earned. */
function StillMissing({ s, a }: { s: GameState; a: AchievementDef }) {
  const left = a.missing?.(s) ?? [];
  if (left.length === 0) return null;
  const shown = left.slice(0, MISSING_SHOWN).join(', ');
  const more = left.length - MISSING_SHOWN;
  return (
    <span className="faint text-xs">
      Still to find: {shown}
      {more > 0 ? `, and ${more} more` : ''}
    </span>
  );
}

/** " · across lives", or nothing for the older deeds that do not say. */
const countsNote = (a: AchievementDef) => (a.counts ? ` · ${COUNTS_LABEL[a.counts]}` : '');

export function AchievementsPage() {
  const game = useGame();
  const s = game.state;
  const go = useGo();
  // On a mature save the earned deeds fill every category (the UI review, 2026-12-09): this leaves
  // only what is still to earn in each, the counts in the summaries unchanged.
  const [toEarn, setToEarn] = useState(false);
  const unlocked = ACHIEVEMENTS.filter((a) => s.legacy.achievements[a.id]);
  const imprintsEarned = unlocked.reduce((sum, a) => sum + a.imprints, 0);
  // The three unfinished deeds you are nearest, by share done: a goal to come back to (a review).
  const closest = ACHIEVEMENTS.filter((a) => !s.legacy.achievements[a.id])
    .map((a) => ({ a, prog: achievementProgress(s, a) }))
    .filter(({ prog }) => prog.target > 0 && prog.value > 0 && prog.value < prog.target)
    .sort((x, y) => y.prog.value / y.prog.target - x.prog.value / x.prog.target)
    .slice(0, 3);

  return (
    <div>
      <PageHeader icon={<PageGlyph name="achievements" size={32} />} title="Achievements" subtitle="Deeds the heavens remember. Each grants Dao Imprints once, and they persist through every rebirth." />

      <section className="panel col mb-4">
        <div className="spread wrap">
          <strong>
            {unlocked.length} / {ACHIEVEMENTS.length} unlocked
          </strong>
          <span className="gold">+{fmt(imprintsEarned)} Dao Imprints earned</span>
        </div>
        <Bar kind="gold" value={unlocked.length} max={ACHIEVEMENTS.length} />
        <span className="muted text-sm">
          {earnedTitles(s).length} of {TITLES.length} titles earned. The deeds marked with a title earn one, worn from your Character page.
          {/* the Foundations audit, 8 Dec 2026 */}
          {` ${TITLE_SET_RULE}`}
        </span>
        <label className="row text-sm" style={{ gap: 'var(--space-1)' }}>
          <input type="checkbox" checked={toEarn} onChange={(e) => setToEarn(e.target.checked)} />
          Show only the deeds still to earn
        </label>
      </section>

      {closest.length > 0 && (
        <section className="panel col mb-4" aria-labelledby="ach-closest">
          <h2 className="h3" id="ach-closest">Closest to completion</h2>
          {closest.map(({ a, prog }) => (
            <div key={a.id} className="col" style={{ gap: 2 }}>
              <div className="spread">
                <strong>
                  {a.icon} {a.name}
                </strong>
                <span className="faint text-xs">
                  {fmtInt(prog.value)} / {fmtInt(prog.target)}
                  {countsNote(a)} · +{fmt(a.imprints)} Dao Imprints
                </span>
              </div>
              <span className="faint text-sm">{a.description}</span>
              <Bar kind="violet" value={prog.value} max={prog.target} />
              {/* The set and what counts toward it (the Foundations audit, 8 Dec 2026). */}
              <AchievementSetRule s={s} id={a.id} value={prog.value} target={prog.target} />
              <StillMissing s={s} a={a} />
            </div>
          ))}
        </section>
      )}

      {ACHIEVEMENT_CATEGORIES.map((cat) => {
        const list = ACHIEVEMENTS.filter((a) => a.category === cat.id);
        const done = list.filter((a) => s.legacy.achievements[a.id]).length;
        const shown = toEarn ? list.filter((a) => !s.legacy.achievements[a.id]) : list;
        return (
          // Folded, all of them. Opening the incomplete ones was the first idea and it made the
          // page LONGER — 4,309px to 4,379px — because early on every category is incomplete.
          // The counts in the summaries are what you came for; the cards are the detail.
          <details key={cat.id} className="panel venue mb-3">
            <summary>
              <span className="venue-title">
                {cat.icon} {cat.name}
              </span>
              <span className={done >= list.length ? 'jade text-xs' : 'faint text-xs'}>
                {done} / {list.length}
                {done >= list.length ? ' · all earned' : ''}
              </span>
            </summary>
            {shown.length === 0 && <span className="jade text-sm">Every deed here is earned.</span>}
            <div className="grid">
              {shown.map((a) => {
                const at = s.legacy.achievements[a.id];
                const prog = achievementProgress(s, a);
                return (
                  <div key={a.id} className={`card ${at ? 'active' : ''}`}>
                    <div className="spread">
                      <strong className={at ? '' : 'muted'}>
                        {a.icon} {a.name}
                      </strong>
                      <span className="tag gold">+{fmt(a.imprints)}</span>
                    </div>
                    <span className="faint text-sm">{a.description}</span>
                    {a.title && <span className={at ? 'gold text-xs' : 'muted text-xs'}>Title: the {titleName(a.id, s.player.gender)}</span>}
                    {a.where && isUnlocked(s, a.where.page) && (
                      <div>
                        <button type="button" className="small" onClick={() => go(a.where!.page, a.where!.focus)}>
                          {a.where.label}
                        </button>
                      </div>
                    )}
                    {at ? (
                      <span className="jade text-xs">✓ Unlocked {new Date(at).toLocaleDateString()}</span>
                    ) : (
                      <>
                        <Bar kind="violet" value={prog.value} max={prog.target} />
                        {(prog.target > 1 || a.counts) && (
                          <span className="faint text-xs">
                            {prog.target > 1 ? `${fmtInt(prog.value)} / ${fmtInt(prog.target)}` : 'Not yet'}
                            {countsNote(a)}
                          </span>
                        )}
                        {/* The set and what counts toward it (the Foundations audit, 8 Dec 2026). */}
                        <AchievementSetRule s={s} id={a.id} value={prog.value} target={prog.target} />
                        <StillMissing s={s} a={a} />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </details>
        );
      })}
    </div>
  );
}
