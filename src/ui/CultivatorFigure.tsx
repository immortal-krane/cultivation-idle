import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { bodyRealmDef, BODY_STAGES, STANCE_BY_ID } from '../data/bodyRoad';
import { SOUL_RANK_BY } from '../data/soul';
import { activeStance, nextRoadRealm, roadRealmDef } from '../engine/systems/bodyRoad';
import { spiritualSense } from '../engine/systems/sense';
import { useSettings } from '../platform/settings';
import { cultivatorArt } from './art/gameArt';
import type { Pt } from './bodyArt';
import { Figure } from './BodyMap';
import { seatedPoint } from './seatedPoint';
import { useGame } from './useGame';
import './cultivatorFigure.css';
import { CultivationField } from './fx/CultivationField';
import { CLARITY_MAX } from '../data/soul';
import { sittingDeep } from '../engine/systems/soul';

/**
 * The cultivator on the Body Road and Soul pages, as the Cultivation page shows them circulating qi
 * (BodyMap.tsx, seated): the owner's seated paintings (art/cultivators/body.png and soul.png), drawn
 * over in the square 360-unit frame seatedPoint.ts measures them in. The body shows what it has
 * tempered, the part being tempered now, a bath soaking in, its breath; the soul shows the self the
 * painting draws rising from the shoulder, waking with each rank. Until a painting is there, the
 * game's own drawn figure stands in, with the same layers on it.
 */
interface Frame {
  P: (p: Pt) => Pt;
  /** How big a marker is, in the frame's units. */
  k: number;
  art: string | undefined;
  uid: string;
}

function Stage({ art, label, still, children }: { art: string | undefined; label: string; still: boolean; children: (f: Frame) => ReactNode }) {
  const uid = useId().replace(/:/g, '');
  const P = (p: Pt): Pt => (art ? seatedPoint(p) : p);
  const k = art ? 1.1 : 1;
  const view = art ? '-8 -18 376 386' : '-6 -42 212 414';
  return (
    <svg className={`cultivator-figure ${art ? 'seated' : ''} ${still ? 'still' : ''}`} viewBox={view} role="img" aria-label={label}>
      <defs>
        <linearGradient id={`${uid}-robe`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--panel-2)' }} />
          <stop offset="1" style={{ stopColor: 'var(--bg-2)' }} />
        </linearGradient>
        <filter id={`${uid}-blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={3 * k} />
        </filter>
        <filter id={`${uid}-soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={14 * k} />
        </filter>
      </defs>
      {children({ P, k, art, uid })}
    </svg>
  );
}

/** The figure itself: the painting, or the drawn body. */
function Painted({ art, uid }: { art: string | undefined; uid: string }) {
  return art ? (
    <image href={art} x="0" y="0" width={360} height={360} className="figure-art" />
  ) : (
    <g className="figure-drawn" fill={`url(#${uid}-robe)`} stroke={`url(#${uid}-robe)`}>
      <Figure />
    </g>
  );
}

// Where things are on the 200 × 360 body the acupoints were written on (data/cycles.ts), mapped onto
// the seated painting by seatedPoint: the arms bend down to the hands on the knees, the legs cross.
const ARM_L = [{ x: 65, y: 94 }, { x: 49, y: 158 }, { x: 39, y: 221 }];
const ARM_R = [{ x: 135, y: 94 }, { x: 151, y: 158 }, { x: 161, y: 221 }];
const LEG_L = [{ x: 86, y: 240 }, { x: 82, y: 300 }, { x: 84, y: 348 }];
const LEG_R = [{ x: 114, y: 240 }, { x: 118, y: 300 }, { x: 116, y: 348 }];
const JOINTS = [...ARM_L, ...ARM_R, LEG_L[1], LEG_R[1]];
const SPINE = [{ x: 100, y: 70 }, { x: 100, y: 150 }, { x: 100, y: 232 }];

function line(P: (p: Pt) => Pt, pts: Pt[]): string {
  return pts.map((p) => P(p)).map((p) => `${p.x},${p.y}`).join(' ');
}

/** Which layer a body realm tempers: the one that glows while it is being tempered. */
const PART_OF: Record<number, string> = { 1: 'skin', 2: 'flesh', 3: 'sinew', 4: 'bone', 5: 'blood', 6: 'organ', 7: 'marrow' };

export function BodyFigure() {
  const game = useGame();
  const settings = useSettings();
  const s = game.state;
  const r = s.bodyRoad;
  const here = roadRealmDef(s);
  const next = nextRoadRealm(s);
  const tempering = s.action?.type === 'temper' && s.physique.focus === 'road';
  const resting = tempering && s.action?.type === 'temper' && !!s.action.resting;
  const working = tempering && !resting ? (next ? (PART_OF[next.realm] ?? 'whole') : null) : null;
  const motion = settings.visualEffects && !settings.reducedMotion;
  const stance = activeStance(s);
  const has = (realm: number) => r.realm >= realm;
  const layer = (part: string, realm: number) => `body-layer ${part} ${has(realm) ? 'tempered' : ''} ${working === part ? 'working' : ''}`;
  const label = `Your body: ${here ? here.name : 'not yet on the Body Road'}${working ? `, tempering the ${next!.part}` : resting ? ', resting' : ''}${r.bath ? ', in a medicinal bath' : ''}.`;
  return (
    <figure className="cultivator-figure-wrap">
      <Stage art={cultivatorArt('body')} label={label} still={!motion}>
        {({ P, k, art, uid }) => {
          const heart = P({ x: 92, y: 124 });
          const chest = P({ x: 100, y: 160 });
          const mat = P({ x: 100, y: 352 });
          // The sheen around the body: the seated painting, or the standing drawn figure.
          const aura = art ? { cx: 180, cy: 196, rx: 162, ry: 172 } : { cx: 100, cy: 176, rx: 76, ry: 190 };
          return (
            <>
              <ellipse {...aura} className={`body-aura ${has(8) ? 'golden' : has(1) ? 'skin' : ''} ${working === 'skin' || working === 'whole' ? 'working' : ''} ${tempering ? 'breath-body' : ''}`} filter={`url(#${uid}-soft)`} />
              <CultivationField road="body" enabled={!!art && motion} active={!!working} light={settings.lightWalk}
                level={r.realm} bath={!!r.bath} awakened={r.awakened}>
                <Painted art={art} uid={uid} />
              </CultivationField>
              {/* Flesh: the torso warms under the robe. It breathes only once it is tempered or being
                  tempered: the breath's own opacity would otherwise show it at Skin Tempering. */}
              <ellipse cx={chest.x} cy={chest.y} rx={34 * k} ry={52 * k} className={`${layer('flesh', 2)} ${tempering && (has(2) || working === 'flesh') ? 'breath-body' : ''}`} filter={`url(#${uid}-blur)`} />
              {/* Sinew: cords down the arms, where the painting wraps the forearms, and through the crossed legs. */}
              {[ARM_L, ARM_R, LEG_L, LEG_R].map((pts, i) => (
                <polyline key={i} points={line(P, pts)} className={layer('sinew', 3)} strokeWidth={2.4 * k} />
              ))}
              {/* Bone: the shoulders, elbows, wrists and knees light. */}
              {JOINTS.map((j, i) => {
                const p = P(j);
                return <circle key={i} cx={p.x} cy={p.y} r={4.2 * k} className={layer('bone', 4)} />;
              })}
              {/* Blood: the heart, beating. */}
              <circle cx={heart.x} cy={heart.y} r={6 * k} className={`${layer('blood', 5)} ${motion && (has(5) || working === 'blood') ? 'beat' : ''}`} />
              {/* The organs: a deeper glow behind the breastbone and the belly. */}
              <ellipse cx={chest.x} cy={chest.y + 14 * k} rx={16 * k} ry={34 * k} className={layer('organ', 6)} filter={`url(#${uid}-blur)`} />
              {/* Marrow: a line of light down the spine. */}
              <polyline points={line(P, SPINE)} className={layer('marrow', 7)} strokeWidth={3 * k} />
              {/* A bath soaking in: steam rising from the mat. */}
              {r.bath && motion && [0, 1, 2, 3].map((i) => <circle key={i} cx={mat.x + (i - 1.5) * 34 * k} cy={mat.y - 12 * k} r={7 * k} className="steam" style={{ animationDelay: `${i * 0.9}s` }} />)}
              {r.injurySec > 0 && <circle cx={heart.x + 16 * k} cy={heart.y + 24 * k} r={5 * k} className="injury" />}
            </>
          );
        }}
      </Stage>
      <figcaption className="dantian-caption">
        <span className="gold">{here ? here.name : 'Not yet tempered'}</span>
        <span className="faint">
          {working ? ` · tempering the ${next!.part}` : resting ? ' · resting' : ''}
          {r.bath ? ' · in the bath' : ''}
          {stance ? ` · ${STANCE_BY_ID[stance].name} stance` : ''}
          {next && !working && !resting && r.stage < BODY_STAGES && next.open ? ` · next, ${bodyRealmDef(next.realm)?.part}` : ''}
        </span>
      </figcaption>
    </figure>
  );
}

/** Where the painting draws the soul: the pale self rising from the right shoulder (soul.png, 360 units). */
const SOUL_HEAD = { x: 268, y: 74 };
const SOUL_BODY = { cx: 262, cy: 104, rx: 44, ry: 66 };

export function SoulFigure() {
  const game = useGame();
  const settings = useSettings();
  const s = game.state;
  const rank = s.soul.rank;
  const def = SOUL_RANK_BY[rank];
  const nurturing = s.action?.type === 'nurtureSoul';
  const motion = settings.visualEffects && !settings.reducedMotion;
  const label = `Your soul: ${def ? def.name : 'not yet sensed'}${nurturing ? ', being nurtured' : ''}.`;
  // The Soul Road: a pale violet ripple, once, each time your Sense grows.
  const sense = spiritualSense(s);
  const lastSense = useRef(sense);
  const [ripple, setRipple] = useState(0);
  useEffect(() => {
    if (sense > lastSense.current) setRipple((n) => n + 1);
    lastSense.current = sense;
  }, [sense]);
  return (
    <figure className="cultivator-figure-wrap">
      <Stage art={cultivatorArt('soul')} label={label} still={!motion}>
        {({ P, k, art, uid }) => {
          const drawnHead = P({ x: 100, y: 30 });
          const head = art ? SOUL_HEAD : { x: drawnHead.x + 40, y: drawnHead.y };
          const ghost = art ? SOUL_BODY : { cx: head.x, cy: head.y + 40, rx: 30, ry: 60 };
          const mat = P({ x: 100, y: 352 });
          return (
            <>
              <CultivationField road="soul" enabled={!!art && motion} active={nurturing} light={settings.lightWalk}
                level={rank} deep={nurturing && sittingDeep(s)} haze={1 - s.soul.clarity / CLARITY_MAX}>
                <Painted art={art} uid={uid} />
              </CultivationField>
              {/* Before the soul wakes, the painting's pale self is only a breath of mist. */}
              {rank < 1 && art && <ellipse {...ghost} className="soul-veil" filter={`url(#${uid}-blur)`} />}
              {/* The soul, glowing, swelling on a slow breath while it is nurtured. */}
              {rank >= 1 && <ellipse {...ghost} className={`soul-glow ${rank >= 8 ? 'bright' : ''} ${nurturing && motion ? 'breath-soul' : ''}`} filter={`url(#${uid}-blur)`} />}
              {/* Ripples over the mat while it is nurtured. */}
              {rank >= 5 && nurturing && motion && [0, 1, 2].map((i) => <ellipse key={i} cx={mat.x} cy={mat.y - 8 * k} rx={150 * k} ry={18 * k} className="soul-ripple" style={{ animationDelay: `${i * 3.3}s` }} />)}
              {ripple > 0 && motion && <ellipse key={`sense-${ripple}`} cx={head.x} cy={head.y + 40 * k} rx={90 * k} ry={110 * k} className="sense-ripple" />}
              {/* The Soul Lamp: a flame above the soul's head that burns without oil. */}
              {rank >= 6 && <ellipse cx={head.x} cy={head.y - 52 * k} rx={6 * k} ry={11 * k} className={`soul-lamp ${motion ? 'flicker' : ''}`} filter={`url(#${uid}-blur)`} />}
              {rank >= 6 && <ellipse cx={head.x} cy={head.y - 52 * k} rx={2.4 * k} ry={6 * k} className="soul-lamp core" />}
              {/* The Dao Soul and after: a ring of light behind the soul's head. */}
              {rank >= 11 && <circle cx={head.x} cy={head.y} r={30 * k} className="soul-halo" />}
            </>
          );
        }}
      </Stage>
      <figcaption className="dantian-caption">
        <span className="gold">{def ? def.name : 'A soul not yet sensed'}</span>
        <span className="faint">{nurturing ? ' · being nurtured' : ''}</span>
      </figcaption>
    </figure>
  );
}
