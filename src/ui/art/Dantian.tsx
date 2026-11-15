import { useEffect, useRef, useState } from 'react';
import { DANTIAN_ORDER, type DantianLook } from '../../data/dantian';
import { ELEMENT_COLOR } from '../../data/palette';

/**
 * The cultivator's dantian, drawn on the meridian body (see data/dantian.ts for what each realm
 * shows and why).
 *
 * Two layers, because some of it belongs behind the body and some in front: `DantianAura` is the
 * light that spreads over the whole figure from Void Refinement on, and the immortal's halo behind
 * the head; `DantianCore` is what sits at the navel. Both draw in whatever units the body map is
 * using — the painting's pixels or the drawn figure's — scaled by `u`, one drawn-figure unit.
 *
 * Everything that moves is a transform, and everything is stilled by Reduced motion (index.css).
 */

interface Pt {
  x: number;
  y: number;
}

const at = (i: DantianLook['stage']) => DANTIAN_ORDER.indexOf(i);

/** A radial glow, bright in the middle and gone at the edge. */
function Glow({ id, x, y, r, tone, strength }: { id: string; x: number; y: number; r: number; tone: 'jade' | 'gold'; strength: number }) {
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" style={{ stopColor: `var(--${tone})`, stopOpacity: 0.55 * strength }} />
          <stop offset="0.4" style={{ stopColor: `var(--${tone})`, stopOpacity: 0.2 * strength }} />
          <stop offset="1" style={{ stopColor: `var(--${tone})`, stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </>
  );
}

/**
 * The dantian's own space: a soft pool of ink in the belly. The painted body is pale, and gold or
 * jade light on pale cloth barely showed (measured on the first screenshots: the soul read as a
 * white bell on a white sash). Against this dark it glows, as it does in the old charts.
 */
function Well({ id, x, y, r }: { id: string; x: number; y: number; r: number }) {
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" style={{ stopColor: 'var(--bg)', stopOpacity: 0.92 }} />
          <stop offset="0.62" style={{ stopColor: 'var(--bg)', stopOpacity: 0.7 }} />
          <stop offset="1" style={{ stopColor: 'var(--bg)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} className="dt-well" />
    </>
  );
}

/**
 * The small seated self of a Nascent Soul, centred on (0, 0) in units of u: a cross-legged figure
 * in meditation, head haloed, arms folded to the lap. (The first version was a trapezoid under a
 * circle and read as a bell.)
 */
function SeatedSoul({ u, golden }: { u: number; golden?: boolean }) {
  const pts = (d: string) => d.replace(/-?\d+(\.\d+)?/g, (n) => String(Number(n) * u));
  return (
    <g className={`dt-soul-figure ${golden ? 'golden' : ''}`}>
      <circle cx={0} cy={-6.4 * u} r={4.2 * u} className="dt-soul-halo" />
      <circle cx={0} cy={-6.4 * u} r={2.3 * u} />
      <path
        d={pts(
          'M -1.1 -3.9 C -2.4 -3.8 -3.4 -3.3 -3.6 -2.2 C -4.2 -0.6 -4.6 0.8 -4.4 1.8 C -5.6 2.2 -7.2 3 -7.4 4.2 C -7.4 5.4 -4 5.9 0 5.9 C 4 5.9 7.4 5.4 7.4 4.2 C 7.2 3 5.6 2.2 4.4 1.8 C 4.6 0.8 4.2 -0.6 3.6 -2.2 C 3.4 -3.3 2.4 -3.8 1.1 -3.9 Z',
        )}
      />
      <path d={pts('M -3.3 -1.6 Q -3 1.7 0 2.5 Q 3 1.7 3.3 -1.6')} className="dt-soul-line" strokeWidth={0.45 * u} />
      <path d={pts('M -6.2 4.1 Q 0 2.6 6.2 4.1')} className="dt-soul-line" strokeWidth={0.4 * u} />
    </g>
  );
}

/** An arc of a circle, for the wisps of turning mist. */
function arc(r: number, from: number, to: number): string {
  const p = (a: number) => `${r * Math.cos((a * Math.PI) / 180)} ${r * Math.sin((a * Math.PI) / 180)}`;
  return `M ${p(from)} A ${r} ${r} 0 0 1 ${p(to)}`;
}

/** Yin and yang, radius r, centred on (0, 0). */
function Taiji({ r }: { r: number }) {
  const h = r / 2;
  return (
    <g className="dt-taiji">
      <circle r={r} className="yang" />
      <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} A ${h} ${h} 0 0 1 0 0 A ${h} ${h} 0 0 0 0 ${-r} Z`} className="yin" />
      <circle cy={-h} r={r / 7} className="yin" />
      <circle cy={h} r={r / 7} className="yang" />
      <circle r={r} className="rim" />
    </g>
  );
}

const ELEMENTS = [ELEMENT_COLOR.metal, ELEMENT_COLOR.wood, ELEMENT_COLOR.water, ELEMENT_COLOR.fire, ELEMENT_COLOR.earth];

/** Behind the body: the light that fills it, and the halo behind the head. */
export function DantianAura({ look, head, body, u, uid }: { look: DantianLook; head: Pt; body: { cx: number; cy: number; rx: number; ry: number }; u: number; uid: string }) {
  const level = at(look.stage);
  if (level < at('unified')) return null;
  const tone = level >= at('immortal') ? 'gold' : 'jade';
  const rays = look.stage === 'ancestor' ? 24 : 12;
  return (
    <g className="dt-aura" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-body`}>
          <stop offset="0.35" style={{ stopColor: `var(--${tone})`, stopOpacity: 0.3 * look.radiance }} />
          <stop offset="1" style={{ stopColor: `var(--${tone})`, stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <ellipse cx={body.cx} cy={body.cy} rx={body.rx} ry={body.ry} fill={`url(#${uid}-body)`} className="dt-body-glow" style={{ transformOrigin: `${body.cx}px ${body.cy}px` }} />
      {look.rings > 0 && (
        <g className="dt-halo" style={{ transformOrigin: `${head.x}px ${head.y}px` }}>
          <Glow id={`${uid}-halo`} x={head.x} y={head.y} r={46 * u} tone="gold" strength={0.9} />
          {Array.from({ length: look.rings }, (_, i) => (
            <circle key={i} cx={head.x} cy={head.y} r={(27 + i * 6) * u} className="dt-halo-ring" strokeWidth={(1.4 - i * 0.3) * u} />
          ))}
          {Array.from({ length: rays }, (_, i) => {
            const a = (i / rays) * Math.PI * 2;
            const r0 = (29 + look.rings * 6) * u;
            const r1 = r0 + (i % 2 ? 7 : 12) * u;
            return <line key={i} x1={head.x + r0 * Math.cos(a)} y1={head.y + r0 * Math.sin(a)} x2={head.x + r1 * Math.cos(a)} y2={head.y + r1 * Math.sin(a)} className="dt-ray" strokeWidth={1.1 * u} />;
          })}
        </g>
      )}
    </g>
  );
}

/**
 * At the navel: what the dantian holds. When the stage changes while the page is open — a
 * breakthrough — it forms in front of you with a burst, rather than simply being there.
 */
export function DantianCore({ look, at: c, u, uid }: { look: DantianLook; at: Pt; u: number; uid: string }) {
  const level = at(look.stage);
  const previous = useRef(look.stage);
  const [forming, setForming] = useState(false);
  useEffect(() => {
    if (previous.current === look.stage) return;
    previous.current = look.stage;
    setForming(true);
    const t = setTimeout(() => setForming(false), 1800);
    return () => clearTimeout(t);
  }, [look.stage]);

  const glow = 0.45 + 0.55 * look.radiance;
  const origin = { transformOrigin: `${c.x}px ${c.y}px` };

  return (
    <g className={`dt-core dt-${look.stage} ${forming ? 'dt-forming' : ''}`} aria-hidden="true">
      <title>{`${look.title}. ${look.line}`}</title>
      {forming && <circle cx={c.x} cy={c.y} r={14 * u} className="dt-burst" style={origin} />}
      <g className="dt-form" style={origin}>
        {level >= at('mist') && <Well id={`${uid}-well`} x={c.x} y={c.y} r={(level >= at('severed') ? 26 : level >= at('soul') ? 22 : 18) * u} />}
        {look.stage === 'warmth' && (
          <g className="dt-breathe" style={origin}>
            <Glow id={`${uid}-g`} x={c.x} y={c.y} r={12 * u} tone="gold" strength={glow} />
          </g>
        )}

        {look.stage === 'mist' && (
          <>
            <Glow id={`${uid}-g`} x={c.x} y={c.y} r={18 * u} tone="jade" strength={glow} />
            <g className="dt-spin" style={origin}>
              <g transform={`translate(${c.x} ${c.y})`}>
                {[0, 120, 240].map((a) => (
                  <path key={a} d={arc(9 * u, a, a + 95)} className="dt-wisp" strokeWidth={1.5 * u} />
                ))}
                {[60, 180, 300].map((a) => (
                  <path key={a} d={arc(13.5 * u, a, a + 70)} className="dt-wisp faint" strokeWidth={1.1 * u} />
                ))}
              </g>
            </g>
          </>
        )}

        {look.stage === 'pool' && (
          <>
            <Glow id={`${uid}-g`} x={c.x} y={c.y} r={20 * u} tone="jade" strength={glow} />
            <defs>
              <radialGradient id={`${uid}-pool`} cx="40%" cy="35%">
                <stop offset="0" style={{ stopColor: 'var(--text)' }} />
                <stop offset="0.5" style={{ stopColor: 'var(--jade)' }} />
                <stop offset="1" style={{ stopColor: 'var(--jade-dim)' }} />
              </radialGradient>
            </defs>
            <circle cx={c.x} cy={c.y} r={10 * u} className="dt-ripple" strokeWidth={0.9 * u} style={origin} />
            <circle cx={c.x} cy={c.y} r={10 * u} className="dt-ripple late" strokeWidth={0.9 * u} style={origin} />
            <circle cx={c.x} cy={c.y} r={9 * u} fill={`url(#${uid}-pool)`} style={{ opacity: 0.55 + 0.45 * look.radiance }} />
            {look.cracked && (
              <path
                d={`M ${c.x - 7 * u} ${c.y - 3 * u} L ${c.x - 2 * u} ${c.y} L ${c.x - 3 * u} ${c.y + 3 * u} L ${c.x + 2 * u} ${c.y + 2 * u} L ${c.x + 6 * u} ${c.y + 6 * u}`}
                className="dt-crack"
                strokeWidth={1.2 * u}
              />
            )}
          </>
        )}

        {level >= at('core') && level < at('ancestor') && (
          <>
            <Glow id={`${uid}-g`} x={c.x} y={c.y} r={(level >= at('soul') ? 26 : 22) * u} tone="gold" strength={glow} />
            {level === at('core') && <CoreSphere c={c} u={u} uid={uid} radiance={look.radiance} origin={origin} />}
            {level >= at('soul') && (
              <g className="dt-float" style={origin}>
                <g transform={`translate(${c.x} ${c.y + 1.5 * u}) scale(${level >= at('unified') ? 1.75 : 1.5})`}>
                  <SeatedSoul u={u} golden={level >= at('immortal')} />
                </g>
              </g>
            )}
            {look.stage === 'severed' && (
              <g className="dt-echo" style={origin}>
                <g transform={`translate(${c.x + 13 * u} ${c.y - 8 * u})`}>
                  <SeatedSoul u={u * 1.2} />
                </g>
              </g>
            )}
          </>
        )}

        {look.stage === 'ancestor' && (
          <>
            <Glow id={`${uid}-g`} x={c.x} y={c.y} r={28 * u} tone="gold" strength={1} />
            <g className="dt-spin slow" style={origin}>
              <g transform={`translate(${c.x} ${c.y})`}>
                <Taiji r={10 * u} />
              </g>
            </g>
          </>
        )}

        {level >= at('immortal') && (
          <g className="dt-spin" style={origin}>
            {ELEMENTS.map((color, i) => {
              const a = (i / ELEMENTS.length) * Math.PI * 2;
              return <circle key={i} cx={c.x + 20 * u * Math.cos(a)} cy={c.y + 20 * u * Math.sin(a)} r={2.2 * u} fill={color} className="dt-mote" />;
            })}
          </g>
        )}
      </g>
    </g>
  );
}

/** A golden core. A better grade is bigger and brighter, and the best two wear a ring. */
function CoreSphere({ c, u, uid, radiance, origin }: { c: Pt; u: number; uid: string; radiance: number; origin: { transformOrigin: string } }) {
  const r = (6.5 + 3.5 * radiance) * u;
  const ring = radiance >= 0.9;
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-core`} cx="38%" cy="32%">
          <stop offset="0" style={{ stopColor: 'var(--text)' }} />
          <stop offset="0.45" style={{ stopColor: 'var(--gold)' }} />
          <stop offset="1" style={{ stopColor: 'var(--warning)' }} />
        </radialGradient>
      </defs>
      {ring && <circle cx={c.x} cy={c.y} r={r + 4 * u} className="dt-core-ring" strokeWidth={0.9 * u} />}
      <circle cx={c.x} cy={c.y} r={r} fill={`url(#${uid}-core)`} className="dt-sphere" style={{ opacity: 0.55 + 0.45 * radiance }} />
      <g className="dt-spin fast" style={origin}>
        <circle cx={c.x + r + 6 * u} cy={c.y} r={1.7 * u} className="dt-mote gold" />
      </g>
    </>
  );
}

/**
 * Below the immortal realms' crown of rings (DantianAura): a soft halo behind the head from
 * Foundation Establishment on, a little brighter and wider with every realm and with the body's
 * rank, gold once the body is of the Heaven rank. A player asked for "a halo behind them" while
 * meditating; until now only an immortal had one.
 */
export function RisingHalo({ realm, bodyRank, head, u, uid }: { realm: number; bodyRank: number; head: Pt; u: number; uid: string }) {
  if (realm < 2) return null;
  const strength = Math.min(0.95, 0.3 + realm * 0.05 + bodyRank * 0.03);
  const tone = bodyRank >= 5 ? 'gold' : 'jade';
  // Its own falloff rather than the immortal halo's Glow: most of it sits behind the painted head,
  // so the light has to carry out past the hair to be seen at all.
  return (
    <g className="dt-rising-halo" aria-hidden="true" style={{ transformOrigin: `${head.x}px ${head.y}px` }}>
      <defs>
        <radialGradient id={`${uid}-rise`}>
          <stop offset="0" style={{ stopColor: `var(--${tone})`, stopOpacity: 0.7 * strength }} />
          <stop offset="0.55" style={{ stopColor: `var(--${tone})`, stopOpacity: 0.45 * strength }} />
          <stop offset="1" style={{ stopColor: `var(--${tone})`, stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <circle cx={head.x} cy={head.y} r={(44 + realm * 2) * u} fill={`url(#${uid}-rise)`} />
    </g>
  );
}

/**
 * While you meditate: motes of qi drawn in from the air around you to the dantian, in the colours
 * of your root's elements, more of them in the higher realms and quicker the faster a lap goes.
 * Drawn only with visual effects on and motion not reduced.
 */
export function QiMotes({ at: c, colors, count, lapSec, u, spread }: { at: Pt; colors: string[]; count: number; lapSec: number; u: number; spread: Pt }) {
  const travel = Math.max(1.6, Math.min(4.5, lapSec * 0.6));
  return (
    <g className="qi-motes" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        // Spread round the body, the radius varied so they do not arrive as one ring.
        const a = (i / count) * Math.PI * 2 + (i % 3) * 0.37;
        const radius = 0.8 + ((i * 37) % 30) / 100;
        const style = {
          '--dx': `${Math.cos(a) * spread.x * radius}px`,
          '--dy': `${Math.sin(a) * spread.y * radius}px`,
          animationDuration: `${travel}s`,
          animationDelay: `${-((i * travel) / count)}s`,
          fill: colors.length ? colors[i % colors.length] : 'var(--jade)',
        } as React.CSSProperties;
        return <circle key={i} cx={c.x} cy={c.y} r={(i % 4 === 0 ? 1.8 : 1.2) * u} className="qi-mote" style={style} />;
      })}
    </g>
  );
}
