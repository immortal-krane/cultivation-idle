import { useId } from 'react';
import type { Gender } from '../../data/pronouns';
import type { Alignment } from '../../data/sects';
import type { BaseElement, PathId } from '../../data/types';
import { COMPANION_BY_ID } from '../../data/companions';
import { playerPortraitId, portraitArt } from './gameArt';

// Stylised cultivator portraits: a robed bust with gendered hair, coloured by element and alignment.
// See docs/SPEC.md ("Dao Companions") §8.

const ELEMENT_ROBE: Record<BaseElement, [string, string]> = {
  metal: ['#c9c2a8', '#8f886f'],
  wood: ['#5fae7a', '#2f6b47'],
  water: ['#5a8fd1', '#2e4f86'],
  fire: ['#d0674a', '#8a3322'],
  earth: ['#b58a52', '#6f5230'],
};
const NEUTRAL_ROBE: [string, string] = ['#7b8c93', '#46545a'];
const ALIGNMENT_RING: Record<Alignment, string> = { righteous: '#5aa9e6', neutral: '#9aa39f', demonic: '#e5726c' };
const HAIR = ['#1b1a1f', '#2b211c', '#3a2a20', '#16181f'];
const SKIN = ['#f1d3b3', '#e8c39e', '#dcb48c', '#f3dcc4'];

function hash(seed: string): number {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

export interface PortraitProps {
  gender: Gender | null;
  seed: string;
  element?: BaseElement | null;
  alignment?: Alignment;
  path?: PathId;
  size?: number;
  title?: string;
  /** This is the player: use the player's painted portrait for their gender, once it exists. */
  player?: boolean;
}

export function Portrait({ gender, seed, element, alignment = 'neutral', path, size = 56, title, player }: PortraitProps) {
  const id = useId();
  const h = hash(seed);
  const [robe, robeDark] = element ? ELEMENT_ROBE[element] : NEUTRAL_ROBE;
  // Demonic cultivators often wear pale, bloodless hair.
  const hair = alignment === 'demonic' && h % 2 === 0 ? '#d8d4d0' : HAIR[h % HAIR.length];
  // Unsigned shift: a signed `>>` turns large hashes negative and indexes past the palette.
  const skin = SKIN[(h >>> 3) % SKIN.length];
  const ring = ALIGNMENT_RING[alignment];

  // The painted portrait, for the named cast. Only for an id that IS a cast member: the seed is
  // also the player's own typed name on the creation screen, and a player who called themselves
  // "suMeiyue" should not be handed her face.
  //
  // The player has a portrait of their own, one per gender, since a player can be called anything.
  const painted = player ? (gender ? portraitArt(playerPortraitId(gender)) : undefined) : COMPANION_BY_ID[seed] ? portraitArt(seed) : undefined;
  if (painted) {
    return (
      <span className="portrait painted" style={{ width: size, height: size, borderColor: ring }} role="img" aria-label={title ?? 'Portrait'}>
        <img src={painted} alt="" width={size} height={size} loading="lazy" decoding="async" />
      </span>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={title ?? 'Portrait'} className="portrait">
      <defs>
        <clipPath id={`${id}-clip`}>
          <circle cx="32" cy="32" r="30" />
        </clipPath>
        <radialGradient id={`${id}-bg`} cx="50%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#2a3438" />
          <stop offset="100%" stopColor="#12171a" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill={`url(#${id}-bg)`} />
      <g clipPath={`url(#${id}-clip)`}>
        {/* Long hair falls behind the shoulders */}
        {gender === 'female' && <path d="M17 26 q-3 20 -1 38 h32 q2 -18 -1 -38 z" fill={hair} />}
        {gender === null && <path d="M20 26 q-2 12 0 22 h24 q2 -10 0 -22 z" fill={hair} />}

        {/* Robe with a crossed collar */}
        <path d="M8 64 q2 -17 16 -20 h16 q14 3 16 20 z" fill={robe} />
        <path d="M24 44 L32 58 L40 44 L36 44 L32 51 L28 44 z" fill={robeDark} />
        <path d="M28 44 L32 51 L36 44" fill="none" stroke="#f4efe2" strokeWidth="1.3" opacity="0.8" />

        {/* Neck and face */}
        <rect x="28.5" y="36" width="7" height="9" rx="3" fill={skin} />
        <ellipse cx="32" cy="28" rx="10" ry="12" fill={skin} />
        <path d="M27 29.5 q1.5 -1 3 0 M34 29.5 q1.5 -1 3 0" stroke="#2a2220" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <path d="M30.5 34.5 q1.5 0.8 3 0" stroke="#9c6b5a" strokeWidth="1" strokeLinecap="round" fill="none" />

        {gender === 'male' && (
          <>
            {/* Short swept hair and a crowned topknot */}
            <path d="M21.5 27 q0 -13 10.5 -13 q10.5 0 10.5 13 q-3 -6 -10.5 -7 q-7.5 1 -10.5 7 z" fill={hair} />
            <ellipse cx="32" cy="12.5" rx="4.6" ry="3.8" fill={hair} />
            <rect x="29" y="14.5" width="6" height="2.4" rx="1" fill="#d8b44a" />
          </>
        )}
        {gender === 'female' && (
          <>
            {/* Parted fringe, a high bun and a jade hairpin */}
            <path d="M21.5 28 q-1 -14 10.5 -14.5 q11.5 0.5 10.5 14.5 q-4 -8 -10.5 -8.5 q-6.5 0.5 -10.5 8.5 z" fill={hair} />
            <circle cx="32" cy="11" r="5" fill={hair} />
            <path d="M24 9 L41 14" stroke="#4fbf9f" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="41.5" cy="14.2" r="1.5" fill="#d8b44a" />
          </>
        )}
        {gender === null && <path d="M21.5 27 q0 -13 10.5 -13 q10.5 0 10.5 13 q-4 -7 -10.5 -7.5 q-6.5 0.5 -10.5 7.5 z" fill={hair} />}

        {/* A mark of their path */}
        {path === 'soul' && <path d="M32 18.5 l1.4 2.4 l-1.4 2.4 l-1.4 -2.4 z" fill="#b58cff" />}
        {path === 'quan' && <rect x="21.5" y="21" width="21" height="2.2" rx="1" fill="#c94f4f" />}
        {(path === 'jian' || path === 'dao' || path === 'qiang' || path === 'gun' || path === 'bian' || path === 'shan') && <path d="M46 64 L55 30 M52.5 34 l5 1.5" stroke="#cfd6db" strokeWidth="2" strokeLinecap="round" />}
        {path === 'spell' && <circle cx="51" cy="42" r="3.4" fill="#ffd27a" opacity="0.9" />}
        {path === 'poison' && <circle cx="13" cy="44" r="3" fill="#7fd36b" opacity="0.85" />}
        {path === 'formation' && <path d="M50 38 l4 7 h-8 z" fill="none" stroke="#d8b44a" strokeWidth="1.3" />}
      </g>
      <circle cx="32" cy="32" r="30" fill="none" stroke={ring} strokeWidth="2" />
    </svg>
  );
}
