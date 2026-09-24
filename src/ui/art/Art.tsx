import { useId } from 'react';
import type { PathId, SkillId } from '../../data/types';

// Hand-built SVG art, coloured from the theme. See docs/M8_SPEC.md §2.

const REALM_COLORS = ['#c08a58', '#5aa9e6', '#4fbf9f', '#d8b44a', '#b58cff', '#e5726c'];

/** The Ascendant Dao seal: a jade mountain and rising sun inside a gold ring. */
export function SealLogo({ size = 40 }: { size?: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" role="img" aria-label="Ascendant Dao" className="seal-logo">
    <defs>
      <radialGradient id={`${id}-sky`} cx="50%" cy="36%" r="66%">
        <stop offset="0%" stopColor="#2a3a35"/>
        <stop offset="70%" stopColor="#151c1e"/>
        <stop offset="100%" stopColor="#0e1113"/>
      </radialGradient>
      <linearGradient id={`${id}-near`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6fd6b6"/>
        <stop offset="100%" stopColor="#37907a"/>
      </linearGradient>
      <linearGradient id={`${id}-far`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3d9c83"/>
        <stop offset="100%" stopColor="#255f50"/>
      </linearGradient>
      <clipPath id={`${id}-disc`}>
        <circle cx="256" cy="256" r="192"/>
      </clipPath>
    </defs>
    <g clipPath={`url(#${id}-disc)`}>
      <circle cx="256" cy="256" r="192" fill={`url(#${id}-sky)`}/>
  
      {/* The sun, set low enough that the ridges cut across it. A disc floating in clear sky read
           as a sticker; occluded, it reads as distance. */}
      <circle cx="330" cy="206" r="46" fill="#d8b44a"/>
  
      {/* The far ridge, dimmer and cooler, so the eye reads depth before it reads shape. */}
      <path d="M10 470 L118 214 L168 268 L232 190 L296 264 L360 202 L500 470 Z" fill={`url(#${id}-far)`} opacity="0.95"/>
  
      {/* The near mass. One dominant peak and one lesser, which is the shape the mark has always
           had and the part worth keeping. It runs past the bottom of the frame so no gap can open
           between the rock and the cloud. */}
      <path d="M16 470 L176 168 L244 256 L300 186 L496 470 Z" fill={`url(#${id}-near)`}/>
      <path d="M176 168 L208 214 L176 202 L144 222 Z" fill="#eafaf4" opacity="0.95"/>
      <path d="M300 186 L326 224 L300 214 L274 230 Z" fill="#eafaf4" opacity="0.9"/>
  
      {/* The cloud sea, cutting ACROSS the peaks rather than sitting beneath them. That is the whole
           trick: a mountain with cloud at its foot is a hill, and a mountain rising out of cloud is
           the image the genre runs on. Lobes of uneven size, or they read as cobbles. */}
      <path d="M6 392 a34,34 0 0 1 68,0 a22,22 0 0 1 44,0 a40,40 0 0 1 80,0 a26,26 0 0 1 52,0 a36,36 0 0 1 72,0 a24,24 0 0 1 48,0 a38,38 0 0 1 76,0 L506 486 L6 486 Z"
            fill="#cfd8d4" opacity="0.30"/>
      <path d="M2 424 a42,42 0 0 1 84,0 a28,28 0 0 1 56,0 a48,48 0 0 1 96,0 a30,30 0 0 1 60,0 a44,44 0 0 1 88,0 a26,26 0 0 1 52,0 a46,46 0 0 1 92,0 L510 492 L2 492 Z"
            fill="#dfe0d8" opacity="0.82"/>
    </g>
  
    {/* One solid ring. Thick enough to survive being three pixels wide. */}
    <circle cx="256" cy="256" r="192" fill="none" stroke="#d8b44a" strokeWidth="20"/>
    </svg>
  );
}

/**
 * The title lockup: the seal, a rule with a gold lozenge, and the name.
 *
 * The ornament is SVG and the words are ordinary text, on purpose. Type set as SVG paths cannot
 * inherit the interface font, cannot be selected, and goes soft at small sizes; leaving it as text
 * keeps it crisp, themable and readable by a screen reader. The whole lockup is one image to
 * assistive technology, so it is announced once as "Ascendant Dao" instead of piecemeal.
 */
export function Wordmark({ size = 76, sub = true }: { size?: number; sub?: boolean }) {
  return (
    <span className="wordmark" role="img" aria-label="Ascendant Dao">
      <SealLogo size={size} />
      <Flourish />
      <span className="wordmark-title">Ascendant Dao</span>
      {sub && <span className="wordmark-sub">Path of Cultivation</span>}
    </span>
  );
}

/** A rule that thins toward both ends, with a lozenge at the centre. */
function Flourish() {
  return (
    <svg viewBox="0 0 220 12" className="wordmark-rule" aria-hidden="true" focusable="false">
      <path d="M4 6 H92" stroke="#d8b44a" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
      <path d="M128 6 H216" stroke="#d8b44a" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
      <path d="M110 1 L116 6 L110 11 L104 6 Z" fill="#d8b44a" />
      <path d="M99 6 L95 3.5 L95 8.5 Z M121 6 L125 3.5 L125 8.5 Z" fill="#d8b44a" opacity="0.8" />
    </svg>
  );
}

/** A medallion for each great realm. */
export function RealmEmblem({ realm, size = 40 }: { realm: number; size?: number }) {
  const id = useId();
  const color = REALM_COLORS[Math.min(realm, REALM_COLORS.length - 1)];
  const motif = MOTIFS[Math.min(realm, MOTIFS.length - 1)];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-hidden="true" className="realm-emblem">
      <defs>
        <radialGradient id={`${id}-g`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor="#12171a" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill={`url(#${id}-g)`} stroke={color} strokeWidth="2" />
      <circle cx="32" cy="32" r="24" fill="none" stroke={color} strokeWidth="0.7" opacity="0.5" />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M32 1.5 L34 5 L32 4.2 L30 5 Z" fill={color} transform={`rotate(${a} 32 32)`} />
      ))}
      <g fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {motif(color)}
      </g>
    </svg>
  );
}

const MOTIFS: ((c: string) => React.ReactNode)[] = [
  // Body Tempering, a clenched fist
  (c) => (
    <>
      <path d="M22 30 v-4 a3 3 0 0 1 6 0 v2 M28 27 v-3 a3 3 0 0 1 6 0 v3 M34 27 v-2 a3 3 0 0 1 6 0 v5" />
      <path d="M22 30 q-2 10 6 14 h8 q6 -2 6 -10 v-6 a3 3 0 0 0 -6 0" fill={c} fillOpacity="0.2" />
      <path d="M27 36 h9" />
    </>
  ),
  // Qi Refining, gathering swirl
  () => <path d="M32 32 m0 -2 a2 2 0 1 1 -2 2 a5 5 0 0 1 5 -5 a8 8 0 0 1 8 8 a11 11 0 0 1 -11 11 a14 14 0 0 1 -14 -14 a16 16 0 0 1 16 -16" />,
  // Foundation Establishment, a pillar on its base
  (c) => (
    <>
      <path d="M20 18 h24 M22 22 h20 M20 46 h24 M18 50 h28" />
      <path d="M25 22 v24 M32 22 v24 M39 22 v24" />
      <rect x="23" y="22" width="18" height="24" fill={c} fillOpacity="0.15" stroke="none" />
    </>
  ),
  // Core Formation, a golden core with its orbit
  (c) => (
    <>
      <circle cx="32" cy="32" r="8" fill={c} fillOpacity="0.85" />
      <ellipse cx="32" cy="32" rx="17" ry="7" transform="rotate(-25 32 32)" />
      <circle cx="46" cy="25" r="1.8" fill={c} />
    </>
  ),
  // Nascent Soul, a lotus with a seated soul
  (c) => (
    <>
      <path d="M32 46 q-12 -2 -16 -12 q10 0 16 12 q6 -12 16 -12 q-4 10 -16 12 Z" fill={c} fillOpacity="0.25" />
      <path d="M32 46 q-6 -10 0 -20 q6 10 0 20 Z" fill={c} fillOpacity="0.35" />
      <circle cx="32" cy="20" r="3.5" />
    </>
  ),
  // Spirit Severing, a blade cleaving a circle
  () => (
    <>
      <path d="M22 42 a13 13 0 0 1 4 -20 M42 22 a13 13 0 0 1 -4 20" />
      <path d="M20 46 L44 18 M40 18 h4 v4" />
    </>
  ),
];

/** Line glyphs for skills, drawn on a 24-unit grid with the current text colour. */
export function SkillGlyph({ id, size = 20 }: { id: SkillId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="glyph" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {SKILL_PATHS[id]}
    </svg>
  );
}

const SKILL_PATHS: Record<SkillId, React.ReactNode> = {
  herbGathering: (
    <>
      <path d="M12 21 v-9" />
      <path d="M12 12 C 6 12 4 7 5 3 c 5 0 8 3 7 9 Z" />
      <path d="M12 15 c 3 0 6 -2 7 -6 c -4 -1 -6 2 -7 6" />
    </>
  ),
  mining: (
    <>
      <path d="M4 8 q8 -6 16 0" />
      <path d="M12 5 L 7 20" />
      <path d="M14 18 l3 3 l3 -3 l-3 -3 Z" />
    </>
  ),
  woodcutting: (
    <>
      <path d="M6 21 L 15 7" />
      <path d="M13 4 q6 0 7 6 l-5 -1 Z" />
      <path d="M3 21 h6" />
    </>
  ),
  divination: (
    <>
      <circle cx="5" cy="17" r="1.6" />
      <circle cx="11" cy="9" r="1.6" />
      <circle cx="19" cy="5" r="1.6" />
      <circle cx="17" cy="15" r="1.6" />
      <path d="M6.2 15.8 L 9.9 10.3 M12.5 8.3 L 17.5 5.8 M12 10.4 L 16 13.8" />
      <path d="M21 20 l-1 -1.5 l-1.5 -1 l1.5 -1 l1 -1.5 l1 1.5 l1.5 1 l-1.5 1 Z" strokeWidth="1.1" />
    </>
  ),
  farming: (
    <>
      <path d="M3 20 h18" />
      <path d="M12 20 v-8" />
      <path d="M12 12 c -1 -4 -4 -5 -7 -5 c 0 3 2 6 7 5 Z" />
      <path d="M12 14 c 1 -3 3 -5 6 -5 c 0 3 -2 5 -6 5 Z" />
    </>
  ),
  beastTaming: (
    <>
      <ellipse cx="12" cy="16" rx="4.5" ry="3.8" />
      <circle cx="5.5" cy="10.5" r="1.8" />
      <circle cx="9.5" cy="6.5" r="1.8" />
      <circle cx="14.5" cy="6.5" r="1.8" />
      <circle cx="18.5" cy="10.5" r="1.8" />
    </>
  ),
  alchemy: (
    <>
      <path d="M5 11 h14 l-1.5 7 a3 3 0 0 1 -3 2 h-5 a3 3 0 0 1 -3 -2 Z" />
      <path d="M7 20 l-1 2 M17 20 l1 2" />
      <path d="M9 8 q-1 -2 1 -3 q2 -1 1 -3 M14 8 q-1 -2 1 -3 q2 -1 1 -3" />
    </>
  ),
  forging: (
    <>
      <path d="M4 17 h13 q0 3 -3 3 h-7 q-3 0 -3 -3 Z" />
      <path d="M17 17 q3 -1 3 -3 h-4" />
      <path d="M9 13 L 15 4" />
      <path d="M12.5 3 l5 3.4 l-1.6 2.3 l-5 -3.4 Z" />
    </>
  ),
  talismans: (
    <>
      <path d="M8 2 h8 v20 l-4 -3 l-4 3 Z" />
      <circle cx="12" cy="9" r="2.6" />
      <path d="M10 14 h4 M10 16.5 h4" />
    </>
  ),
  formations: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 4 L 19 16 H 5 Z" />
      <path d="M12 20 L 5 8 H 19 Z" />
    </>
  ),
  cuisine: (
    <>
      <path d="M3 12 h18 a9 8 0 0 1 -18 0 Z" />
      <path d="M8 9 q-1 -2 1 -3.5 q2 -1.5 0 -3.5 M13 9 q-1 -2 1 -3.5 q2 -1.5 0 -3.5" />
      <path d="M17 3 L 21 9" />
    </>
  ),
  puppetry: (
    <>
      <path d="M4 3 h16" />
      <path d="M8 3 v5 M16 3 v8 M12 3 v3" strokeWidth="1" />
      <circle cx="12" cy="8" r="2" />
      <path d="M12 10 v6 M12 12 L 8 9 M12 12 L 16 11 M12 16 L 9 21 M12 16 L 15 21" />
    </>
  ),
};

/** Line glyphs for combat paths. */
export function PathGlyph({ id, size = 20 }: { id: PathId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="glyph" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {PATH_PATHS[id]}
    </svg>
  );
}

const PATH_PATHS: Record<PathId, React.ReactNode> = {
  jian: (
    <>
      <path d="M19 3 L 8 14" />
      <path d="M19 3 l-1 4 l-3 -3 Z" />
      <path d="M6 12 l6 6 M7 17 l-4 4" />
    </>
  ),
  quan: (
    <>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M5 10 q3 -3 7 -3 q4 0 7 3" />
      <path d="M12 7 v8 M12 15 L 8 21 M12 15 L 16 21" />
      <path d="M5 10 v3 M19 10 v3" />
    </>
  ),
  dao: (
    <>
      <path d="M18 4 C 20 9, 19 15, 9 21" />
      <path d="M9 21 l-3 -1 l1 -3" />
    </>
  ),
  qiang: (
    <>
      <path d="M5 20 L 18 6" />
      <path d="M18 6 l2 -3 l-3 2 Z" />
      <path d="M14 8 l3 3" />
    </>
  ),
  gun: (
    <>
      <path d="M5 20 L 19 5" />
      <path d="M4 18 l3 3 M17 3 l3 3" />
    </>
  ),
  bian: (
    <>
      <path d="M4 20 c4 -2, 2 -6, 6 -8 s2 -6, 6 -8" />
      <circle cx="17" cy="4" r="1.6" />
    </>
  ),
  shan: (
    <>
      <path d="M12 20 L5 8 A 8 8 0 0 1 19 8 Z" />
      <path d="M12 20 L12 10 M8 11 L9.5 19 M16 11 L14.5 19" />
    </>
  ),
  soul: (
    <>
      <path d="M2 12 q10 -9 20 0 q-10 9 -20 0 Z" />
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2 v2 M4.5 4.5 l1.4 1.4 M19.5 4.5 l-1.4 1.4" />
    </>
  ),
  spell: (
    <>
      <path d="M12 3 L 20.5 9.2 L 17.3 19.3 H 6.7 L 3.5 9.2 Z" />
      <circle cx="12" cy="3" r="1.3" fill="currentColor" />
      <circle cx="20.5" cy="9.2" r="1.3" fill="currentColor" />
      <circle cx="17.3" cy="19.3" r="1.3" fill="currentColor" />
      <circle cx="6.7" cy="19.3" r="1.3" fill="currentColor" />
      <circle cx="3.5" cy="9.2" r="1.3" fill="currentColor" />
    </>
  ),
  poison: (
    <>
      <path d="M12 3 q7 8 7 12 a7 7 0 0 1 -14 0 q0 -4 7 -12 Z" />
      <circle cx="10" cy="15" r="1.4" />
      <circle cx="14" cy="12.5" r="0.9" />
    </>
  ),
  formation: (
    <>
      <path d="M6 21 V 3" />
      <path d="M6 4 h11 l-3 4 l3 4 H 6" />
      <circle cx="18" cy="19" r="2.5" />
    </>
  ),
};

/** A cloud-scroll divider for page headers. */
export function CloudDivider() {
  return (
    <svg className="ornament-divider" viewBox="0 0 240 14" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
        <path d="M0 7 H 96" />
        <path d="M144 7 H 240" />
        <path d="M96 7 q4 -6 9 -2 q-3 4 -6 1 M144 7 q-4 -6 -9 -2 q3 4 6 1" />
      </g>
      <path d="M120 1.5 L 125.5 7 L 120 12.5 L 114.5 7 Z" fill="currentColor" />
    </svg>
  );
}

/** Line glyphs for navigation and page headings. Emoji stay for game content (items, beasts, monsters). */
export type PageGlyphName =
  | 'cultivation' | 'meridians' | 'dao' | 'physique' | 'opportunities' | 'sect' | 'companions'
  | 'events' | 'abode' | 'character' | 'techniques' | 'almanac' | 'legacy' | 'achievements' | 'codex'
  | 'storage' | 'settings' | 'treasure' | 'ownSect' | 'auction' | 'seclusion' | 'lineage' | 'map' | 'gu'
  | 'martial';

export function PageGlyph({ name, size = 20 }: { name: PageGlyphName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="glyph" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {PAGE_PATHS[name]}
    </svg>
  );
}

const PAGE_PATHS: Record<PageGlyphName, React.ReactNode> = {
  // A folded map with a road wandering across it.
  map: (
    <>
      <path d="M3 6.2 l6 -2.4 6 2.4 6 -2.4 v13.6 l-6 2.4 -6 -2.4 -6 2.4 Z" />
      <path d="M9 3.8 V19.8" />
      <path d="M15 6.2 V22" />
      <path d="M5.6 12.4 q3.4 -2.6 6.4 0 t6.4 -1" />
    </>
  ),
  // A worm curled in an aperture.
  gu: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M8.4 14.6 q1.6 -3.4 4 -2.2 t3.4 -2.6" />
      <circle cx="16.2" cy="9.2" r="1" />
      <path d="M7.6 10.4 q1.2 1.4 2.6 0.8" />
    </>
  ),
  // A ring of sand seen edge-on, with two blades crossed over it.
  martial: (
    <>
      <ellipse cx="12" cy="18.6" rx="8.8" ry="3.1" />
      <path d="M7.2 15.4 L16.4 4.4" />
      <path d="M16.8 15.4 L7.6 4.4" />
      <path d="M5.6 13.4 l2.6 2.6" />
      <path d="M18.4 13.4 l-2.6 2.6" />
    </>
  ),
  // Two figures, one seated and one bowing: the whole relationship in one mark.
  lineage: (
    <>
      <circle cx="7.4" cy="6.4" r="2.2" />
      <path d="M3.6 19 q3.8 -5.4 7.6 0" />
      <path d="M5 11.6 q2.4 2 4.8 0" />
      <circle cx="17" cy="9.4" r="1.8" />
      <path d="M13.8 19 q3.2 -4.4 6.4 0" />
      <path d="M15 13.4 q2 1.6 4 0" />
    </>
  ),
  // A sealed cave mouth with a barred door.
  seclusion: (
    <>
      <path d="M3.6 20.4 h16.8" />
      <path d="M5.4 20.4 V10.6 a6.6 6.6 0 0 1 13.2 0 v9.8" />
      <path d="M12 20.4 V7.2" />
      <path d="M6.6 13.4 h10.8" />
      <path d="M6.6 17 h10.8" />
    </>
  ),
  // A gavel resting on its block.
  auction: (
    <>
      <path d="M4.2 20.4 h9" />
      <path d="M5.6 17.6 h6.2" />
      <path d="M8.7 17.6 V12" />
      <path d="M13.2 4.6 l6.2 6.2" />
      <path d="M15.4 2.4 l2.1 2.1 -4.3 4.3 -2.1 -2.1 Z" />
      <path d="M19.6 6.6 l2.1 2.1 -4.3 4.3 -2.1 -2.1 Z" />
    </>
  ),
  // A cut gem with an inner spark: something the world made, not something forged.
  treasure: (
    <>
      <path d="M12 2.6 L20 8.4 L17 19.4 H7 L4 8.4 Z" />
      <path d="M4 8.4 h16" />
      <path d="M9.4 8.4 L12 19.4 L14.6 8.4" />
      <path d="M12 2.6 L9.4 8.4 M12 2.6 L14.6 8.4" />
    </>
  ),
  // A mountain gate with a banner: a sect that is yours rather than one you joined.
  ownSect: (
    <>
      <path d="M3 20 h18" />
      <path d="M5.5 20 V11 l6.5 -5 6.5 5 v9" />
      <path d="M10 20 v-5 h4 v5" />
      <path d="M12 6 V2.8" />
      <path d="M12 3.2 h4 l-1.3 1.6 L16 6.4 h-4" />
    </>
  ),
  // A seated cultivator: crossed legs under a straight back.
  cultivation: (
    <>
      <circle cx="12" cy="4.6" r="2.1" />
      <path d="M12 7 v7" />
      <path d="M4.5 19 q7.5 -5 15 0" />
      <path d="M6 14 q6 3 12 0" />
    </>
  ),
  meridians: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5 a8.5 8.5 0 0 1 0 17 a4.2 4.2 0 0 1 0 -8.5 a4.2 4.2 0 0 0 0 -8.5" />
      <circle cx="12" cy="7.7" r="1" fill="currentColor" />
      <circle cx="12" cy="16.3" r="1" fill="currentColor" />
    </>
  ),
  dao: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3 a9 9 0 0 1 0 18 a4.5 4.5 0 0 1 0 -9 a4.5 4.5 0 0 0 0 -9" fill="currentColor" stroke="none" />
    </>
  ),
  physique: (
    <>
      <path d="M12 21 q-6 0 -6 -5.5 q0 -4 4 -6.5 q-1 3 1 4 q1.5 -3 0 -8 q6 3 7 10 q0 6 -6 6 z" />
    </>
  ),
  opportunities: (
    <>
      <path d="M12 12 q-4 -4 -1.5 -6.5 Q12 3.5 12 7 q0 -3.5 1.5 -1.5 Q16 8 12 12 z" />
      <path d="M12 12 q4 4 1.5 6.5 Q12 20.5 12 17 q0 3.5 -1.5 1.5 Q8 16 12 12 z" />
      <path d="M12 12 h8 M12 12 h-8" strokeWidth="1.2" />
    </>
  ),
  sect: (
    <>
      <path d="M3 9 L12 3.5 L21 9" />
      <path d="M5.5 9 v9 M18.5 9 v9 M12 9 v9" />
      <path d="M3.5 13 h17 M2.5 18.5 h19" />
    </>
  ),
  // Two vows bound together.
  companions: (
    <>
      <circle cx="9" cy="14" r="5.5" />
      <circle cx="15" cy="10" r="5.5" />
    </>
  ),
  events: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2 v3.5 M12 18.5 V22 M2 12 h3.5 M18.5 12 H22" />
      <path d="M5 5 l2.4 2.4 M16.6 16.6 L19 19 M19 5 l-2.4 2.4 M7.4 16.6 L5 19" strokeWidth="1.2" />
    </>
  ),
  abode: (
    <>
      <path d="M2.5 14 L9 6 l4 5 l2.5 -3 L21.5 14" />
      <path d="M4 14 v6 h16 v-6" />
      <path d="M10 20 v-4.5 h4 V20" />
    </>
  ),
  character: (
    <>
      <circle cx="12" cy="7.5" r="3.6" />
      <path d="M4.5 20 q0 -6 7.5 -6 t7.5 6" />
    </>
  ),
  techniques: (
    <>
      <path d="M6 3.5 h11 a2 2 0 0 1 2 2 v15 H8 a2 2 0 0 1 -2 -2 z" />
      <path d="M6 18.5 a2 2 0 0 0 -2 2 M9.5 8 h6 M9.5 11.5 h6 M9.5 15 h4" />
    </>
  ),
  almanac: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 9.5 h17 M8 3 v4 M16 3 v4" />
      <circle cx="12" cy="15" r="2.6" />
      <path d="M12 12.4 a2.6 2.6 0 0 0 0 5.2" fill="currentColor" stroke="none" />
    </>
  ),
  // The wheel of reincarnation.
  legacy: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M12 3.5 v6 M12 14.6 v6 M3.5 12 h6 M14.6 12 h6" strokeWidth="1.2" />
    </>
  ),
  achievements: (
    <>
      <circle cx="12" cy="9" r="5.5" />
      <path d="M8.4 13.6 L6.5 21 l5.5 -3 l5.5 3 l-1.9 -7.4" />
    </>
  ),
  codex: (
    <>
      <path d="M4 4.5 h6 a2 2 0 0 1 2 2 v13 a2 2 0 0 0 -2 -2 H4 z" />
      <path d="M20 4.5 h-6 a2 2 0 0 0 -2 2 v13 a2 2 0 0 1 2 -2 h6 z" />
    </>
  ),
  storage: (
    <>
      <path d="M7 8.5 h10 l2 11 H5 z" />
      <path d="M9.5 8.5 V6 a2.5 2.5 0 0 1 5 0 v2.5" />
    </>
  ),
  settings: (
    <>
      <path d="M5 7 h14 M5 12 h14 M5 17 h14" />
      <circle cx="9" cy="7" r="2" fill="var(--panel)" />
      <circle cx="15" cy="12" r="2" fill="var(--panel)" />
      <circle cx="10.5" cy="17" r="2" fill="var(--panel)" />
    </>
  ),
};
