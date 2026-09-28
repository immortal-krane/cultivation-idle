import { MONSTERS } from '../../data/combat';
import { monsterArt } from './gameArt';

/**
 * A monster's face.
 *
 * The painted portrait when one exists, and otherwise the monster's emoji set in the same frame,
 * so a page with half its portraits made still looks like one page rather than two. Bosses get a
 * gold frame either way: the frame says "this one is different" before the name is read. An
 * ordinary monster with a portrait loses its frame: the portraits are icons on a transparent
 * ground, and stand on the panel by themselves, the way a bestiary shows them.
 *
 * Decorative: the monster's name is always printed beside it, so the image carries an empty alt
 * rather than making a screen reader say the name twice.
 */
export function MonsterPortrait({ id, size = 64 }: { id: string; size?: number }) {
  const m = MONSTERS[id];
  if (!m) return null;
  const src = monsterArt(id);
  return (
    <span className={`monster-portrait ${m.boss ? 'boss' : ''} ${src ? 'painted' : ''}`} style={{ width: size, height: size }} aria-hidden="true">
      {src ? (
        <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" />
      ) : (
        <span className="monster-portrait-emoji" style={{ fontSize: Math.round(size * 0.5) }}>
          {m.icon}
        </span>
      )}
    </span>
  );
}
