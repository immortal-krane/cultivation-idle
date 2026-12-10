import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { playSfx } from '../audio/engine';
import { useSettings } from '../platform/settings';
import { partnerDef } from '../engine/systems/companions';
import { cultivatorArt, sceneArt } from './art/gameArt';
import { Portrait } from './art/Portrait';
import { Figure } from './BodyMap';
import { Bar } from './components';
import { once, planStorm, strikeCaption, strikeView, warded, type Beat, type Cue, type StrikeView } from './tribulationTiming';
import { forgetTribulation, lifeKey, rememberTribulation } from './tribulationPending';
import { useDialogFocus } from './useDialogFocus';
import { fmtInt, fmtBar } from './format';
import { useGame } from './useGame';
import './tribulation.css';

/**
 * The heavenly tribulation, as a scene.
 *
 * Nothing here decides anything: the engine (systems/tribulation.ts) resolved the storm, once,
 * before this opened, and the scene replays its report. So Skip is always safe, and always there.
 *
 * It plays as one GSAP timeline built from a plan (tribulationTiming.ts, planStorm): the clouds
 * gather; each bolt builds in the sky and lands, on you or on whatever met it (a talisman's ward, a
 * raised treasure, your Dao companion, the grey figure of a favour); a pill's jade where one was
 * taken; the heart demon if there was one; the last of the thunder; a quiet beat; and only then the
 * verdict. Everything that would tell the outcome early waits for it: the gong or the knell, the
 * Chronicle's own sounds and banners (fx/GameFeedback.tsx holds them while this is open), and the
 * story's chapter for the new realm (App.tsx shows it after Continue).
 *
 * Motion and light, and the people they can hurt:
 * - Text never fades (an audit mid-animation reads a fading line as low contrast); it is replaced.
 *   Only shapes with no text in them change their opacity.
 * - A whole-screen flash more than three times a second is a seizure risk (WCAG 2.3.1): the plan
 *   flashes at most twice a second, however fast the bolts fall.
 * - Reduced motion or effects off: no flash, no shake, no drawn bolts or glows. The story is still
 *   told, bolt by bolt, in the counter, the bar and the line under it, and the verdict comes last.
 */

/** Where things sit on the painting, as fractions of its box: the crown the bolt finds, the dantian. */
const SEATED = { crown: { x: 0.48, y: 0.05 }, heart: { x: 0.5, y: 0.58 }, base: 0.97 };
const STANDING = { crown: { x: 0.5, y: 0.04 }, heart: { x: 0.5, y: 0.42 }, base: 1 };

type Phase = 'gather' | 'storm' | 'settle' | 'demon' | 'quiet' | 'verdict';
type Pt = { x: number; y: number };

/** A jagged bolt in stage pixels, from somewhere in the sky to `to`, with a branch or two. */
function boltPaths(seed: number, w: number, to: Pt): string[] {
  const rand = (n: number) => {
    const x = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const startX = to.x + (rand(1) - 0.5) * Math.min(w * 0.6, 520);
  const pts: Pt[] = [];
  const steps = 8;
  const swing = Math.max(14, Math.min(46, w * 0.05));
  let d = `M ${startX.toFixed(1)} -8`;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = startX + (to.x - startX) * t + (i < steps ? (rand(i + 2) - 0.5) * swing * 2 : 0);
    const y = -8 + (to.y + 8) * t;
    pts.push({ x, y });
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  const branches = [2, 5].map((at, j) => {
    const p = pts[at];
    const dir = rand(20 + j) > 0.5 ? 1 : -1;
    const a = swing * (0.9 + rand(30 + j));
    return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${(p.x + dir * a).toFixed(1)} ${(p.y + a * 0.7).toFixed(1)} L ${(p.x + dir * a * 1.6).toFixed(1)} ${(p.y + a * 1.6).toFixed(1)}`;
  });
  return [d, ...branches];
}

/** Every sound the scene makes, with when it made it: read by the recordings (docs/feedback-2026-11-25). */
function logCue(start: number, beat: string, cue: Cue) {
  if (!(import.meta.env.DEV || import.meta.env.MODE === 'a11y')) return;
  const w = window as unknown as { __tribCues?: { t: number; beat: string; id: string; pitch?: number }[] };
  (w.__tribCues ??= []).push({ t: Math.round(performance.now() - start), beat, id: cue.id, pitch: cue.pitch });
}

export function TribulationScene() {
  const game = useGame();
  const settings = useSettings();
  const r = game.tribulationReport!;
  const effects = settings.visualEffects && !settings.reducedMotion;
  // The plan is fixed when the scene opens: a setting changed halfway changes what is drawn, not
  // when things happen.
  const [plan] = useState(() => planStorm(r, { reduced: settings.reducedMotion }));
  const views = useMemo(() => r.bolts.map((_, i) => strikeView(r, i)), [r]);

  const [phase, setPhase] = useState<Phase>('gather');
  /** How many bolts of the report have landed so far (the ones met in person count from the start). */
  const [shown, setShown] = useState(plan.from);
  const [strike, setStrike] = useState<{ v: StrikeView; at: Pt } | null>(null);
  const [verdictLine, setVerdictLine] = useState('');
  const done = phase === 'verdict';

  // Your Dao companion: there from the start if they shared every bolt, or stepping in for the one
  // they took whole in person. Not drawn at all unless the report says they were there.
  const partner = useMemo(() => partnerDef(game.state), [game.state]);
  const sharedBy = r.companion;
  const savedBy = views.some((v) => v.kind === 'companion');
  const [companionIn, setCompanionIn] = useState(!!sharedBy || views.slice(0, plan.from).some((v) => v.kind === 'companion'));
  const arrayUsed = views.some((v) => v.inArray);

  const qiArt = cultivatorArt('qi');
  const art = qiArt ?? sceneArt('meridians-figure');
  const frame = qiArt ? SEATED : STANDING;
  const storm = sceneArt('tribulation');

  // ── The pieces the timeline moves ──
  const dialog = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const companion = useRef<HTMLDivElement>(null);
  const bolt = useRef<SVGSVGElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const charge = useRef<HTMLDivElement>(null);
  const robe = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const ward = useRef<HTMLDivElement>(null);
  const talisman = useRef<HTMLDivElement>(null);
  const treasure = useRef<HTMLDivElement>(null);
  const heal = useRef<HTMLDivElement>(null);
  const array = useRef<HTMLDivElement>(null);
  const demon = useRef<HTMLDivElement>(null);
  const resolveNum = useRef<HTMLSpanElement>(null);
  const hungerNum = useRef<HTMLSpanElement>(null);

  const titleId = useId();
  const reveal = useRef(once()).current;
  /** True from the verdict on. Whatever arrives after it builds and plays nothing (see the timeline). */
  const over = useRef(false);
  const start = useRef(0);
  type Gsap = typeof import('gsap').gsap;
  const gs = useRef<Gsap | null>(null);
  const ctx = useRef<ReturnType<Gsap['context']> | null>(null);

  /** The verdict, exactly once: by the timeline's end, Skip, Escape, or a failed load of the animator. */
  const showVerdict = useCallback(() => {
    if (!reveal()) return;
    over.current = true;
    // Anything still to come is cancelled: no bolt lands after the verdict, and no sound plays.
    ctx.current?.revert();
    ctx.current = null;
    // A count cut short by Skip stands at its true numbers.
    if (r.heartDemon) {
      if (resolveNum.current) resolveNum.current.textContent = String(Math.round(r.heartDemon.resolve));
      if (hungerNum.current) hungerNum.current.textContent = String(Math.round(r.heartDemon.demon));
    }
    const lastBolt = r.bolts.length;
    setShown(lastBolt);
    setStrike(null);
    setPhase('verdict');
    const cue: Cue = { id: r.success ? 'gong' : 'danger' };
    playSfx(cue.id);
    logCue(start.current, 'verdict', cue);
    setVerdictLine(
      r.success
        ? `You have endured the judgement of heaven. ${r.realmName} is yours.`
        : !r.survivedLightning
          ? `Bolt ${lastBolt} of ${r.totalBolts} struck you down. The heavens have rejected you, for now.`
          : 'Your heart demon overwhelms you. The heavens have rejected you, for now.',
    );
  }, [r, reveal]);

  const skip = showVerdict;
  const close = () => {
    forgetTribulation();
    game.dismissTribulation();
  };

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

  // Kept beside the save until Continue, so a reload mid-storm shows it again rather than losing it.
  useEffect(() => {
    rememberTribulation(lifeKey(game.state), r);
    // Once per report: the state moves on under the scene, the report does not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r]);

  // ── Where a bolt lands, in stage pixels ──
  const pointOn = (el: HTMLElement | null, fx: number, fy: number): Pt => {
    const st = stage.current;
    const s = st?.getBoundingClientRect();
    const b = el?.getBoundingClientRect();
    if (!st || !s || !b) return { x: 0, y: 0 };
    // In the stage's own pixels, even while the last bolt's build-up has it pushed in.
    const k = s.width / Math.max(1, st.offsetWidth);
    return { x: (b.left - s.left + b.width * fx) / k, y: (b.top - s.top + b.height * fy) / k };
  };

  // ── One beat of the plan: words and state for everyone, light and sound for those who want them ──
  const beat = (b: Beat) => {
    const g = effects ? gs.current : null;
    const fx = g ? ctx.current : null;
    for (const c of b.sound ?? []) {
      playSfx(c.id, c.pitch);
      logCue(start.current, b.kind, c);
    }
    switch (b.kind) {
      case 'gather':
        setPhase('gather');
        return;
      case 'build': {
        setPhase('storm');
        const v = views[b.strike!];
        if (!fx || !g) return;
        const secs = (b.build ?? 300) / 1000;
        fx.add(() => {
          // The sky draws itself up over where the bolt will fall; the last bolt takes its time.
          g.fromTo(charge.current, { opacity: 0, scale: 0.7 }, { opacity: v.final ? 0.95 : 0.6, scale: 1, duration: secs, ease: 'power2.in' });
          if (v.kind === 'treasure') g.fromTo(treasure.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: Math.min(0.4, secs), ease: 'power2.out' });
          if (v.final) {
            g.to(stage.current, { scale: 1.035, duration: secs, ease: 'sine.inOut', transformOrigin: '50% 80%' });
            g.to('.trib-cloud', { yPercent: 12, duration: secs, ease: 'sine.in' });
          }
        });
        return;
      }
      case 'strike': {
        const v = views[b.strike!];
        const fig = figure.current;
        // Where it lands: the crown, beside you for a graze, the ward over you, the treasure held
        // up, or your companion.
        const at =
          v.kind === 'companion' && companion.current
            ? pointOn(companion.current, 0.5, 0.15)
            : v.kind === 'treasure'
              ? pointOn(treasure.current, 0.5, 0.5)
              : v.kind === 'talisman' || v.kind === 'saved'
                ? pointOn(fig, 0.5, -0.06)
                : v.kind === 'graze'
                  ? pointOn(fig, b.strike! % 2 ? 0.98 : 0.02, frame.base - 0.04)
                  : pointOn(fig, frame.crown.x, frame.crown.y);
        setShown(b.strike! + 1);
        setStrike({ v, at });
        if (v.kind === 'companion') setCompanionIn(true);
        if (!fx || !g) return;
        const w = stage.current!.offsetWidth;
        const svg = bolt.current!;
        svg.setAttribute('viewBox', `0 0 ${w} ${stage.current!.offsetHeight}`);
        const [main, ...branches] = boltPaths(b.strike! + 1, w, at);
        const paths = svg.querySelectorAll('path');
        paths[0].setAttribute('d', main);
        paths[1].setAttribute('d', branches[0]);
        paths[2].setAttribute('d', branches[1]);
        // A talisman takes part of it: what gets through crawls on from the ward to the crown.
        const crown = pointOn(fig, frame.crown.x, frame.crown.y);
        paths[3].setAttribute('d', v.kind === 'talisman' ? `M ${at.x.toFixed(1)} ${at.y.toFixed(1)} L ${(crown.x + 6).toFixed(1)} ${((at.y + crown.y) / 2).toFixed(1)} L ${crown.x.toFixed(1)} ${crown.y.toFixed(1)}` : '');
        const heavy = v.final || v.fatal;
        const hold = heavy ? 0.9 : 0.4;
        const onYou = v.kind === 'hit' || v.kind === 'graze' || v.kind === 'talisman';
        fx.add(() => {
          const tl = g.timeline();
          tl.to(charge.current, { opacity: 0, duration: 0.25 }, 0);
          tl.fromTo(svg, { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.07, ease: 'none', transformOrigin: '50% 0%' }, 0);
          tl.to(svg, { opacity: 0, duration: 0.35, ease: 'power1.out' }, 0.07 + hold * 0.5);
          if (b.flash) tl.fromTo(flash.current, { opacity: heavy ? 0.6 : 0.42 }, { opacity: 0, duration: heavy ? 0.6 : 0.32, ease: 'power2.out' }, 0.05);
          if (onYou) {
            // The robes and the ground light where it lands; a ward leaves them dark.
            const lit = v.kind === 'hit' ? (heavy ? 1 : 0.85) : 0.4;
            tl.fromTo(robe.current, { opacity: lit }, { opacity: 0, duration: 0.25 + hold, ease: 'power2.out' }, 0.07);
            tl.set(glow.current, { x: v.kind === 'graze' ? at.x - w / 2 : 0 }, 0);
            tl.fromTo(glow.current, { opacity: lit, scale: v.kind === 'graze' ? 0.6 : 1 }, { opacity: 0, scale: heavy ? 1.5 : 1.2, duration: 0.3 + hold, ease: 'power2.out' }, 0.07);
          }
          if (v.kind === 'hit' || heavy) {
            const a = heavy ? 9 : 5;
            tl.fromTo(ground.current, { x: -a, y: a * 0.5 }, { x: 0, y: 0, duration: heavy ? 0.5 : 0.3, ease: 'elastic.out(1.4, 0.35)' }, 0.07);
          }
          if (v.kind === 'talisman' || v.kind === 'saved') {
            tl.fromTo(ward.current, { opacity: 1, scale: 0.9 }, { opacity: 0, scale: 1.06, duration: 0.5 + hold, ease: 'power2.out' }, 0.06);
            if (v.kind === 'talisman') tl.fromTo(talisman.current, { opacity: 1, scale: 1, rotate: -8 }, { opacity: 0, scale: 0.4, rotate: 14, y: -18, duration: 0.6, ease: 'power1.in' }, 0.06);
          }
          if (v.kind === 'treasure') tl.to(treasure.current, { opacity: 0, scale: 1.8, duration: 0.5 + hold, ease: 'power2.out' }, 0.07).set(treasure.current, { scale: 1 });
          if (v.kind === 'companion' || (sharedBy && onYou)) tl.fromTo(companion.current, { '--lit': 1 }, { '--lit': 0, duration: 0.6 + hold, ease: 'power2.out' }, 0.07);
          if (v.inArray) tl.fromTo(array.current, { '--lit': 1 }, { '--lit': 0, duration: 0.8, ease: 'power2.out' }, 0.07);
          if (v.final) tl.to(stage.current, { scale: 1, duration: 1.2, ease: 'sine.out' }, 0.3);
        });
        return;
      }
      case 'heal':
        if (fx && g) fx.add(() => g.fromTo(heal.current, { opacity: 0.9, scale: 0.5 }, { opacity: 0, scale: 1.3, duration: 0.8, ease: 'power2.out' }));
        return;
      case 'settle':
        setPhase('settle');
        setStrike(null);
        return;
      case 'demon': {
        setPhase('demon');
        setStrike(null);
        const d = r.heartDemon!;
        if (!fx || !g) return;
        fx.add(() => {
          // Out of your own shadow: from behind you, to beside you.
          g.fromTo(demon.current, { opacity: 0, xPercent: -45, scale: 0.92 }, { opacity: 1, xPercent: 0, scale: 1, duration: 1.1, ease: 'power3.out' });
          // Resolve and hunger climb together; which is higher is the verdict's to say.
          const n = { a: 0, b: 0 };
          g.to(n, {
            a: d.resolve, b: d.demon, duration: 1.6, delay: 0.5, ease: 'power2.out',
            onUpdate: () => {
              if (resolveNum.current) resolveNum.current.textContent = String(Math.round(n.a));
              if (hungerNum.current) hungerNum.current.textContent = String(Math.round(n.b));
            },
          });
        });
        return;
      }
      case 'quiet':
        setPhase('quiet');
        return;
      case 'verdict':
        // The verdict's sound is played by showVerdict, not here, so it can only ever play once.
        return;
    }
  };
  const beatRef = useRef(beat);
  // Kept current after each render (not during it), before the timeline's effect below reads it.
  useLayoutEffect(() => {
    beatRef.current = beat;
  });

  // ── The timeline: GSAP comes with the scene, not with the game's first load ──
  useEffect(() => {
    let cancelled = false;
    start.current = performance.now();
    if (import.meta.env.DEV || import.meta.env.MODE === 'a11y') (window as unknown as { __tribCues?: unknown[] }).__tribCues = [];
    import('gsap')
      .then(({ gsap }) => {
        // On a slow line Skip can come before the animator does. There was no timeline to cancel
        // then, so one built now would play the whole storm behind the verdict and end on a Skip
        // that does nothing, over a game nobody can reach. The verdict ends the scene: build nothing.
        if (cancelled || over.current) return;
        gs.current = gsap;
        ctx.current = gsap.context(() => {
          const tl = gsap.timeline();
          for (const b of plan.beats) {
            if (b.kind === 'verdict') tl.call(() => showVerdict(), [], b.at / 1000);
            else tl.call((x: Beat) => beatRef.current(x), [b], b.at / 1000);
          }
        }, dialog);
      })
      // Without its animator the storm cannot play; the verdict is still the verdict.
      .catch(() => !cancelled && showVerdict());
    return () => {
      cancelled = true;
      ctx.current?.revert();
      ctx.current = null;
    };
  }, [plan, showVerdict]);

  // ── What stands, after the bolts shown so far ──
  const last = shown > 0 ? r.bolts[shown - 1] : null;
  const hp = last ? last.hpAfter : r.startHp;
  const demonShown = !!r.heartDemon && (phase === 'demon' || phase === 'quiet' || done);
  const remaining = r.bolts.length - plan.from;

  const caption =
    phase === 'gather'
      ? plan.from === 0
        ? 'Dark clouds gather over you. The heavens have noticed.'
        : remaining > 0
          ? `You left the storm after ${plan.from} ${plan.from === 1 ? 'bolt' : 'bolts'}. Heaven did not: the rest strike in full.`
          : 'The last bolt fades. The clouds hang low, and say nothing yet.'
      : phase === 'storm' && strike
        ? strikeCaption(strike.v, fmtInt, sharedBy?.name ?? partner?.name)
        : phase === 'storm'
          ? 'The sky draws itself up.'
          : phase === 'settle'
            ? 'The thunder rolls away across the sky.'
            : phase === 'demon' && r.heartDemon
              ? 'Your heart demon steps out of your own shadow, and speaks to you in your own voice.'
              : phase === 'quiet'
                ? 'The storm holds its breath.'
                : '';

  const mood = done ? (r.success ? 'triumph' : 'defeat') : phase === 'demon' || phase === 'quiet' ? (r.heartDemon ? 'demon' : 'storm') : phase === 'gather' ? 'gather' : 'storm';
  const figureState = done ? (r.success ? 'risen' : 'fallen') : '';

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
      {effects && <div ref={flash} className="trib-flash" aria-hidden="true" />}

      <div className={`trib-stage ${qiArt ? '' : 'standing'}`} ref={stage} aria-hidden="true">
        {effects && <div ref={charge} className="trib-charge" />}
        <div ref={ground} className="trib-ground">
          {effects && <div ref={glow} className="trib-glow" />}
          {arrayUsed && <div ref={array} className="trib-array" />}
          {partner && (sharedBy || savedBy) && (
            <div ref={companion} className={`trib-companion ${companionIn ? 'in' : ''}`}>
              <Portrait gender={partner.gender} seed={partner.id} element={partner.element} alignment={partner.alignment} path={partner.path} size={72} title={partner.name} />
            </div>
          )}
          {demonShown && (
            <div ref={demon} className={`trib-demon ${qiArt ? 'seated' : ''} ${done ? (r.heartDemon!.passed ? 'banished' : 'triumphant') : ''}`}>
              {art ? <img src={art} alt="" /> : <svg viewBox="0 0 200 360"><Figure /></svg>}
            </div>
          )}
          <div ref={figure} className={`trib-figure ${qiArt ? 'seated' : ''} ${figureState}`}>
            {art ? (
              <img src={art} alt="" />
            ) : (
              <svg viewBox="0 0 200 360" className="trib-figure-drawn">
                <Figure />
              </svg>
            )}
            {effects && art && <div ref={robe} className="trib-robe" style={{ WebkitMaskImage: `url(${art})`, maskImage: `url(${art})` }} />}
            {effects && <div ref={ward} className="trib-ward" />}
            {effects && <div ref={talisman} className="trib-talisman" />}
            {effects && <div ref={treasure} className="trib-treasure" />}
            {effects && <div ref={heal} className="trib-heal" style={{ left: `${frame.heart.x * 100}%`, top: `${frame.heart.y * 100}%` }} />}
          </div>
        </div>

        {effects && (
          <svg ref={bolt} className="trib-bolt" preserveAspectRatio="none">
            <path className="main" vectorEffect="non-scaling-stroke" />
            <path className="branch" vectorEffect="non-scaling-stroke" />
            <path className="branch" vectorEffect="non-scaling-stroke" />
            <path className="bleed" vectorEffect="non-scaling-stroke" />
          </svg>
        )}

        {phase === 'storm' && strike && (
          <div key={`n${strike.v.index}`} className={`trib-float ${warded(strike.v.kind) ? 'warded' : ''}`} style={{ left: strike.at.x, top: Math.max(8, strike.at.y - 8) }}>
            <span className="hurt">{strike.v.damage > 0 ? `−${fmtInt(strike.v.damage)}` : 'Taken'}</span>
            {strike.v.pill > 0 && <span className="healed">+{fmtInt(strike.v.pill)}</span>}
          </div>
        )}
      </div>

      <div className="trib-hud">
        <h2 id={titleId} className="trib-title">
          Tribulation of {r.realmName}
        </h2>
        <div className="trib-count">{phase === 'gather' && plan.from === 0 ? `${r.totalBolts} bolts are coming` : `⚡ Bolt ${Math.max(1, shown)} of ${r.totalBolts}`}</div>
        <Bar kind="hp" tall trail value={hp} max={r.maxHp} label={`${fmtBar(hp)} / ${fmtBar(r.maxHp)}`} ariaLabel="Vitality" />
        {sharedBy && (
          <div className="trib-note">
            💞 {sharedBy.name} stands in the storm beside you, taking {Math.round(sharedBy.absorbPct * 100)}% of every bolt.
          </div>
        )}
        {demonShown && (
          <div className="trib-demon-duel">
            <span>
              Your resolve <span ref={resolveNum}>{Math.round(r.heartDemon!.resolve)}</span>
            </span>
            <span className="vs">against</span>
            <span>
              its hunger <span ref={hungerNum}>{Math.round(r.heartDemon!.demon)}</span>
            </span>
          </div>
        )}
        {/* The storm, line by line: on screen, not read out bolt by bolt (eighty lines would bury
            the one that matters). The verdict below is the one thing announced. */}
        {!done && (
          <p key={`${phase}${strike?.v.index ?? ''}`} className="trib-caption" aria-live="off">
            {caption}
          </p>
        )}
        <p className={`trib-status ${done ? (r.success ? 'jade' : 'danger-text') : 'empty'}`} role="status">
          {verdictLine}
        </p>
        {/* A lost storm says what ended it and the one thing to change (engine: stormLesson). */}
        {done && !r.success && r.lesson && (
          <div className="trib-lesson">
            <p className="text-sm">{r.lesson.cause}</p>
            <p className="text-sm">
              <strong>Next time:</strong> {r.lesson.change}
            </p>
          </div>
        )}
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
