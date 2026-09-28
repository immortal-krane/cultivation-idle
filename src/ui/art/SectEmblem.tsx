import { SECT_BY_ID } from '../../data/sects';
import { sectArt } from './gameArt';

/**
 * A sect's emblem: the painted crest once it exists (art/sects/<id>.png), and the sect's own
 * symbol until then, so a page with some emblems made still reads as one page.
 *
 * Decorative: the sect's name is always written beside it.
 */
export function SectEmblem({ id, size = 32 }: { id: string; size?: number }) {
  const sect = SECT_BY_ID[id];
  if (!sect) return null;
  const src = sectArt(id);
  return src ? (
    <img className="sect-emblem" src={src} alt="" aria-hidden="true" width={size} height={size} loading="lazy" decoding="async" />
  ) : (
    <span className="sect-emblem-symbol" aria-hidden="true" style={{ fontSize: Math.round(size * 0.75) }}>
      {sect.icon}
    </span>
  );
}
