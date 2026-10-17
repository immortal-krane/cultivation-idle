import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { playSfx } from '../audio/engine';
import type { TribulationReport } from '../engine/systems/tribulation';
import { useSettings } from '../platform/settings';
import { partnerDef } from '../engine/systems/companions';
import { sceneArt } from './art/gameArt';
import { Portrait } from './art/Portrait';
import { Figure } from './BodyMap';
import { Bar } from './components';
import { boltInterval, DEMON_MS, GATHER_MS, mayFlash } from './tribulationTiming';
import { useDialogFocus } from './useDialogFocus';
import { fmtInt, fmtBar } from './format';
import { useGame } from './useGame';
import './tribulation.css';

/**
 * The heavenly tribulation, as a scene.
 *
 * It used to be a small dialog: a counter, a bar and a list of numbers. The genre's defining
 * moment deserved more, so it is now the whole screen: the clouds gather, and then every bolt in
 * the report comes down on the cultivator — the same painted body as the meridian map — one at a
 * time, with the burned talismans flaring as a shield, the pills glowing jade, your Dao companion
 * standing in the storm beside you, the heart demon stepping out of your own shadow, and at the end
 * the clouds either parting on a shaft of gold or closing red.
 *
 * Nothing here decides anything: the tribulation is resolved by the engine (systems/tribulation.ts)
 * before this opens, and the scene replays its report. So Skip is always safe, and always there.
 *
 * Motion and light, and the people they can hurt:
 * - Everything that moves is a transform. Text never fades (an audit mid-animation reads a fading
 *   line as low contrast); it rises, and is replaced.
 * - Lightning is a flash, and a whole-screen flash more than three times a second is a seizure
 *   risk (WCAG 2.3.1). The scene flashes at most twice a second however fast the bolts fall; the
 *   bolts themselves are thin lines.
 * - Reduced motion or effects switched off: no flash, no shake, no drawn bolts. The story is still
 *   told, bolt by bolt, in the counter, the bar and the line under it.
 */

type Phase = { kind: 'gather' } | { kind: 'bolt'; index: number } | { kind: 'demon' } | { kind: 'verdict' };

function phases(r: TribulationReport): Phase[] {
  return [{ kind: 'gather' }, ...r.bolts.map((_, index) => ({ kind: 'bolt' as const, index })), ...(r.heartDemon ? [{ kind: 'demon' as const }] : []), { kind: 'verdict' }];
}

/** A jagged bolt from somewhere in the sky to the cultivator's crown, with a branch or two. */
function boltPaths(seed: number): string[] {
  const rand = (n: number) => {
    const x = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const startX = 22 + rand(1) * 56;
  // The crown of the figure: it stands on the ground and is 70% of the stage tall (tribulation.css).
  const target = { x: 50, y: 31 };
  let d = `M ${startX} 0`;
  const points: [number, number][] = [];
  const steps = 7;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = startX + (target.x - startX) * t + (i < steps ? (rand(i + 2) - 0.5) * 12 : 0);
    const y = target.y * t;
    points.push([x, y]);
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  const branches = [2, 4].map((at, j) => {
    const [x, y] = points[at];
    const dir = rand(20 + j) > 0.5 ? 1 : -1;
    return `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + dir * (5 + rand(30 + j) * 5)).toFixed(1)} ${(y + 4).toFixed(1)} L ${(x + dir * (8 + rand(40 + j) * 6)).toFixed(1)} ${(y + 9).toFixed(1)}`;
  });
  return [d, ...branches];
}

export function TribulationScene() {
  const game = useGame();
  const settings = useSettings();
  const r = game.tribulationReport!;
  const all = useMemo(() => phases(r), [r]);
  // A storm met in person was lived through bolt by bolt in the walk: only what struck after you
  // walked away (if anything) is shown again, then the heart demon and the verdict.
  const [step, setStep] = useState(() => (r.inPersonBolts ? Math.min(all.length - 1, 1 + r.inPersonBolts) : 0));
  const phase = all[Math.min(step, all.length - 1)];
  const done = phase.kind === 'verdict';
  const effects = settings.visualEffects && !settings.reducedMotion;
  const boltMs = boltInterval(r.bolts.length);

  const dialog = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const skip = () => setStep(all.length - 1);
  const close = () => game.dismissTribulation();
  // The game behind the storm is out of reach while it lasts: not focusable, not read out, not
  // clickable. The scene is drawn outside the app's root for exactly this, so the root can be made
  // inert without taking the scene with it. Declared before the focus hook on purpose: effects are
  // undone in the order they were declared, and the root has to be live again before focus can be
  // handed back to the button that started the breakthrough.
  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return;
    root.inert = true;
    return () => {
      root.inert = false;
    };
  }, []);

  useDialogFocus(dialog, done ? close : skip);
  // Skip gives way to Continue when the storm ends; focus goes with it rather than being dropped.
  const continueButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (done) continueButton.current?.focus();
  }, [done]);

  // Advance through the storm.
  useEffect(() => {
    if (done) return;
    const ms = phase.kind === 'gather' ? GATHER_MS : phase.kind === 'demon' ? DEMON_MS : boltMs;
    const t = setTimeout(() => setStep((n) => n + 1), ms);
    return () => clearTimeout(t);
  }, [step, done, phase.kind, boltMs]);

  // Thunder with every bolt (the sound engine spaces repeats), a gong or a knell at the end, and
  // the sky's flash no more than twice a second.
  const lastFlash = useRef(0);
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (phase.kind === 'bolt') {
      playSfx('thunder');
      const now = performance.now();
      if (effects && mayFlash(now, lastFlash.current)) {
        lastFlash.current = now;
        setFlash((n) => n + 1);
      }
    } else if (phase.kind === 'verdict') {
      playSfx(r.success ? 'gong' : 'danger');
    }
  }, [step, phase.kind, effects, r.success]);

  // Where things stand after the bolts shown so far.
  const shown = phase.kind === 'gather' ? 0 : phase.kind === 'bolt' ? phase.index + 1 : r.bolts.length;
  const last = shown > 0 ? r.bolts[shown - 1] : null;
  const hp = last ? last.hpAfter : r.startHp;
  const demonShown = phase.kind === 'demon' || (done && r.heartDemon);
  const art = sceneArt('meridians-figure');
  const storm = sceneArt('tribulation');
  // Your Dao companion, standing in the storm with you: their face, not a symbol.
  const partner = r.companion ? partnerDef(game.state) : undefined;
  const paths = useMemo(() => boltPaths(shown + 1), [shown]);

  const status =
    phase.kind === 'gather'
      ? 'Dark clouds gather over you. The heavens have noticed.'
      : phase.kind === 'bolt' && last
        ? `Bolt ${last.index + 1}: −${fmtInt(last.damage)}${last.talisman ? ', a talisman burns to take part of it' : ''}${last.healed > 0 ? `, a pill restores ${fmtInt(last.healed)}` : ''}. ${fmtInt(last.hpAfter)} left.`
        : phase.kind === 'demon' && r.heartDemon
          ? `Your heart demon steps out of your own shadow. Your resolve, ${r.heartDemon.resolve}, against its hunger, ${r.heartDemon.demon}.`
          : r.success
            ? `You have endured the judgement of heaven. ${r.realmName} is yours.`
            : 'The heavens have rejected you, for now.';

  const mood = done ? (r.success ? 'triumph' : 'defeat') : phase.kind === 'demon' ? 'demon' : phase.kind === 'gather' ? 'gather' : 'storm';

  return createPortal(
    <div className={`trib-scene mood-${mood} ${effects ? 'fx' : 'still'}`} ref={dialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className={`trib-sky ${storm ? 'painted' : ''}`} aria-hidden="true">
        {/* The painted storm (art/scenes/tribulation.png), under the drifting cloud layers. */}
        {storm && <img className="trib-storm" src={storm} alt="" />}
        <div className="trib-cloud c1" />
        <div className="trib-cloud c2" />
        <div className="trib-cloud c3" />
        {done && r.success && <div className="trib-beam" />}
      </div>
      {effects && flash > 0 && <div key={flash} className="trib-flash" aria-hidden="true" />}

      <div className="trib-stage" aria-hidden="true">
        <div key={effects && phase.kind === 'bolt' ? shown : 'still'} className={`trib-ground ${effects && phase.kind === 'bolt' ? 'hit' : ''}`}>
          {partner && (
            <div className="trib-companion">
              <Portrait gender={partner.gender} seed={partner.id} element={partner.element} alignment={partner.alignment} path={partner.path} size={72} title={partner.name} />
            </div>
          )}
          <div className={`trib-figure ${done ? (r.success ? 'risen' : 'fallen') : ''}`}>
            {art ? (
              <img src={art} alt="" />
            ) : (
              <svg viewBox="0 0 200 360" className="trib-figure-drawn">
                <Figure />
              </svg>
            )}
            {phase.kind === 'bolt' && last?.talisman && <div key={`t${shown}`} className="trib-shield" />}
            {phase.kind === 'bolt' && last && last.healed > 0 && <div key={`h${shown}`} className="trib-heal" />}
          </div>
          {demonShown && r.heartDemon && (
            <div className={`trib-demon ${done ? (r.heartDemon.passed ? 'banished' : 'triumphant') : ''}`}>
              {art ? <img src={art} alt="" /> : <svg viewBox="0 0 200 360"><Figure /></svg>}
            </div>
          )}
        </div>

        {effects && phase.kind === 'bolt' && (
          <svg key={`b${shown}`} className="trib-bolt" viewBox="0 0 100 100" preserveAspectRatio="none">
            {paths.map((d, i) => (
              <path key={i} d={d} className={i ? 'branch' : 'main'} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        )}

        {phase.kind === 'bolt' && last && (
          <div key={`n${shown}`} className="trib-float">
            <span className="hurt">−{fmtInt(last.damage)}</span>
            {last.healed > 0 && <span className="healed">+{fmtInt(last.healed)}</span>}
          </div>
        )}
      </div>

      <div className="trib-hud">
        <h2 id={titleId} className="trib-title">
          Tribulation of {r.realmName}
        </h2>
        <div className="trib-count">
          {phase.kind === 'gather' ? `${r.totalBolts} bolts are coming` : `⚡ Bolt ${Math.max(1, shown)} of ${r.totalBolts}`}
        </div>
        <Bar kind="hp" tall trail value={hp} max={r.maxHp} label={`${fmtBar(hp)} / ${fmtBar(r.maxHp)}`} ariaLabel="Vitality" />
        {r.companion && (
          <div className="trib-note">
            💞 {r.companion.name} stands in the storm beside you, taking {Math.round(r.companion.absorbPct * 100)}% of every bolt.
          </div>
        )}
        {demonShown && r.heartDemon && (
          <div className="trib-demon-duel">
            <span>Your resolve {r.heartDemon.resolve}</span>
            <span className="vs">against</span>
            <span>its hunger {r.heartDemon.demon}</span>
          </div>
        )}
        <p className={`trib-status ${done ? (r.success ? 'jade' : 'danger-text') : ''}`} role="status">
          {status}
        </p>
        <div className="row trib-actions">
          {!done ? (
            <button onClick={skip}>Skip</button>
          ) : (
            <button className="primary" onClick={close} ref={continueButton}>
              Continue
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
