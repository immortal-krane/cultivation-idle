import { EARLY_EXIT_DAO_HEART, WALL_KARMA_PER_DAY, wallDays } from '../../data/seclusion';
import { alignmentOf, ALIGNMENT_INFO } from '../../data/sects';
import { wallBlocker } from '../../engine/systems/seclusion';
import { ConfirmButton } from '../components';
import { useGame } from '../useGame';

/**
 * Facing the Wall (面壁思过): sit before a bare wall behind a sealed door until heaven stops keeping
 * count, and your karma returns to nothing (data/seclusion.ts). Shown where karma is read and where
 * doors are sealed: the Sects page and the Seclusion page. Nothing to show when karma is already 0.
 */
export function FacingWall() {
  const game = useGame();
  const s = game.state;
  const karma = Math.round(s.player.karma);
  if (karma === 0) return null;
  const days = wallDays(karma);
  const align = ALIGNMENT_INFO[alignmentOf(karma)];
  const blocked = wallBlocker(s);
  return (
    <section className="panel col stack-2 mb-4 facing-wall">
      <div className="spread wrap">
        <h2 className="h3">
          Facing the Wall <span className="han faint" aria-hidden="true">面壁</span>
        </h2>
        <span className="muted text-sm">
          {days} {days === 1 ? 'day' : 'days'} behind a sealed door
        </span>
      </div>
      <p className="muted">
        Your karma stands at <strong style={{ color: align.color }}>{karma > 0 ? '+' : ''}{karma}</strong>. Sit before a bare
        wall and do nothing else, a day for every {WALL_KARMA_PER_DAY} points, and heaven stops keeping count: it returns to
        nothing, whichever side it was on.
      </p>
      <p className="faint text-sm detail-2">
        It is a sealed door like any other: no gathering, fighting or tempering until it opens. Turn away early and only the share
        you served is cleared, and you lose {EARLY_EXIT_DAO_HEART} Dao Heart.
      </p>
      {blocked ? (
        <span className="muted text-sm">{blocked}</span>
      ) : (
        <ConfirmButton
          className="primary"
          question={`Seal the door and face the wall for ${days} ${days === 1 ? 'day' : 'days'}? You cannot act until it opens.`}
          confirm="Face the wall"
          onConfirm={() => game.faceWall()}
        >
          Face the wall
        </ConfirmButton>
      )}
    </section>
  );
}
