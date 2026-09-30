import { useMemo } from 'react';
import { useSettings } from '../../platform/settings';
import { headerArt } from '../art/gameArt';

/**
 * The world behind the front of the game: peaks rising out of a sea of cloud, with the sun caught
 * behind the tallest of them.
 *
 * It is the seal from public/icon.svg, opened out and set moving — the same ridgeline, the same
 * three-stop sky, the same banks of cloud. That is deliberate: the mark on the browser tab and the
 * picture behind the title should obviously be the same place.
 *
 * Drawn rather than painted. A 1600-wide image would be the single largest thing the game ships
 * and would still go soft on a tall phone; this is a few hundred bytes of geometry, sharp at any
 * size, and it themes itself.
 *
 * Two rules carried over from the seal, because both are what separates this from clip art:
 *   - the sun is OCCLUDED. A disc floating in clear sky reads as a sticker; cut by a ridge, it
 *     reads as distance.
 *   - the cloud cuts ACROSS the peaks, never sits at their feet. A mountain with cloud at its foot
 *     is a hill. A mountain rising out of cloud is the image the whole genre runs on.
 *
 * Everything that moves does so on a period of a minute or more. Nothing here is reporting an
 * event, so nothing here is allowed to catch the eye: it should read as weather.
 */

/** One lobe of cloud: how wide it is, and how far it swells above the crest. */
type Lobe = [width: number, rise: number];

/**
 * One bank of cloud, as a run of lobes that repeats exactly every `period` units.
 *
 * Two things keep this from looking like clip art. The lobes are uneven, and mixed large with
 * small — evenly sized ones read as cobblestones. And every arc is ELLIPTICAL, much wider than it
 * is tall; a run of semicircles reads as a row of bubbles, which is what cloud drawn by someone in
 * a hurry always looks like.
 */
function cloudBank(period: number, lobes: Lobe[], crest: number): string {
  const arcs = lobes.map(([w, rise]) => `a${w / 2},${rise} 0 0 1 ${w},0`).join(' ');
  // Three periods wide, so the band can slide one whole period and still fill the frame.
  const runs = [-1, 0, 1].map((i) => `M${i * period} ${crest} ${arcs}`).join(' ');
  return `${runs} L${period * 2} 900 L${-period} 900 Z`;
}

/** A bank plus the shift that makes it loop seamlessly. Negative shifts drift left. */
function bank(period: number, lobes: Lobe[], crest: number, seconds: number, left: boolean) {
  return {
    d: cloudBank(period, lobes, crest),
    style: { '--bd-shift': `${left ? -period : period}px`, animationDuration: `${seconds}s` } as React.CSSProperties,
  };
}

/**
 * Since the redesign (docs/SPEC.md ("The redesign")) there is a painting under it: the cultivator on the cliff
 * above the sea of cloud, from the Cultivation page's header, which is this same picture painted.
 * The drawn peaks and sun step aside for it and the drawn cloud banks stay, drifting across the
 * painting as mist; without the painting, the drawing is whole again.
 */
export function TitleBackdrop() {
  const settings = useSettings();
  const painting = headerArt('cultivation');
  const still = settings.reducedMotion || !settings.visualEffects;

  const banks = useMemo(
    () => ({
      high: bank(900, [[160, 26], [60, 12], [110, 20], [44, 9], [190, 32], [70, 14], [130, 22], [50, 10], [86, 16]], 430, 150, false),
      mid: bank(700, [[130, 30], [48, 13], [96, 22], [40, 10], [150, 36], [56, 15], [110, 26], [70, 18]], 545, 96, true),
      low: bank(800, [[170, 40], [56, 16], [120, 30], [44, 12], [200, 46], [64, 18], [100, 24], [46, 14]], 640, 124, false),
    }),
    [],
  );

  // The motes of qi drifting up off the cloud sea. Placed once, or they would jump every time a
  // setting changes.
  const motes = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: `${(i * 97) % 100}%`,
        delay: `${(i * 2.7) % 19}s`,
        duration: `${19 + ((i * 5) % 11)}s`,
        size: 2 + (i % 3),
      })),
    [],
  );

  return (
    <div className={`backdrop ${still ? 'backdrop-still' : ''} ${painting ? 'painted' : ''}`} aria-hidden="true">
      {painting && <img className="backdrop-painting" src={painting} alt="" />}
      <svg className="backdrop-sky" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" focusable="false">
        <defs>
          <radialGradient id="bd-sky" cx="62%" cy="34%" r="80%">
            <stop offset="0%" stopColor="#2c3d37" />
            <stop offset="55%" stopColor="#18201f" />
            <stop offset="100%" stopColor="#0e1113" />
          </radialGradient>
          <linearGradient id="bd-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#358974" />
            <stop offset="100%" stopColor="#18453c" />
          </linearGradient>
          <linearGradient id="bd-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4aa98d" />
            <stop offset="100%" stopColor="#1b4d40" />
          </linearGradient>
          <radialGradient id="bd-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#d8b44a" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#d8b44a" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#d8b44a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {!painting && (
        <>
        <rect width="1200" height="800" fill="url(#bd-sky)" />

        {/* The sun, and the haze that says the air is thick with qi. It is drawn before the near
            mass on purpose — the ridge that comes after it is what cuts the disc. */}
        <circle className="backdrop-glow" cx="840" cy="300" r="300" fill="url(#bd-glow)" />
        <circle cx="840" cy="300" r="76" fill="#d8b44a" opacity="0.9" />

        {/* The far range: cooler, dimmer and much lower in amplitude, so the eye reads depth before
            it reads shape and the drama is left to the one peak that deserves it. */}
        <path
          d="M-40 800 L70 486 L160 530 L270 418 L356 492 L474 396 L566 470 L688 366 L792 480 L904 422 L1014 498 L1126 414 L1240 800 Z"
          fill="url(#bd-far)"
          opacity="0.5"
        />
        </>
        )}

        {/* The high bank, faint, cutting across the far range. */}
        <g className="backdrop-drift" style={banks.high.style}>
          <path d={banks.high.d} fill="#cfd8d4" opacity="0.12" />
        </g>

        {/* The near mass: one dominant peak, one lesser, and a shoulder. Its right flank runs
            straight through the sun. */}
        {!painting && (
          <>
            <path
              d="M-60 800 L120 548 L262 404 L344 472 L470 300 L604 452 L760 180 L884 424 L982 342 L1104 520 L1260 800 Z"
              fill="url(#bd-near)"
              opacity="0.9"
            />
            <path d="M760 180 L806 246 L760 230 L710 256 Z" fill="#eafaf4" opacity="0.82" />
            <path d="M470 300 L506 352 L470 338 L432 362 Z" fill="#eafaf4" opacity="0.6" />
          </>
        )}

        {/* The sea itself: two banks, travelling in opposite directions at different speeds, so
            neither can be mistaken for the page sliding. */}
        <g className="backdrop-drift" style={banks.mid.style}>
          <path d={banks.mid.d} fill="#cfd8d4" opacity="0.2" />
        </g>
        <g className="backdrop-drift" style={banks.low.style}>
          <path d={banks.low.d} fill="#dfe0d8" opacity="0.33" />
        </g>
      </svg>

      {/* Qi rising off the sea. Positioned dots rather than SVG, so each can carry its own duration
          without fourteen separate animate elements. */}
      <div className="backdrop-motes">
        {motes.map((m, i) => (
          <span key={i} style={{ left: m.left, width: m.size, height: m.size, animationDelay: m.delay, animationDuration: m.duration }} />
        ))}
      </div>

      {/* Everything above is decoration; this is what keeps text over it readable. */}
      <div className="backdrop-scrim" />
    </div>
  );
}
