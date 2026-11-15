import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENTS } from '../../data/achievements';
import { achievementProgress } from '../../engine/systems/achievements';
import { Bar, PageHeader } from '../components';
import { fmt, fmtInt } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';
import { earnedTitles, titleName, TITLES } from '../../data/titles';

export function AchievementsPage() {
  const game = useGame();
  const s = game.state;
  const unlocked = ACHIEVEMENTS.filter((a) => s.legacy.achievements[a.id]);
  const imprintsEarned = unlocked.reduce((sum, a) => sum + a.imprints, 0);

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
        </span>
      </section>

      {ACHIEVEMENT_CATEGORIES.map((cat) => {
        const list = ACHIEVEMENTS.filter((a) => a.category === cat.id);
        const done = list.filter((a) => s.legacy.achievements[a.id]).length;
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
            <div className="grid">
              {list.map((a) => {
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
                    {at ? (
                      <span className="jade text-xs">✓ Unlocked {new Date(at).toLocaleDateString()}</span>
                    ) : (
                      <>
                        <Bar kind="violet" value={prog.value} max={prog.target} />
                        {prog.target > 1 && (
                          <span className="faint text-xs">
                            {fmtInt(prog.value)} / {fmtInt(prog.target)}
                          </span>
                        )}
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
