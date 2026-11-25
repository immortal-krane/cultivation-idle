// PROTOTYPE, throwaway. Two Cultivation layouts that disagree about what comes first.
//
// A, "The scene": the painting and the seated cultivator take the screen; the realm, the meter and the
// one action float over it, everything else a press away.
// B, "The road": the realm's stages as a road you walk, the current activity and its one decision, what
// just changed, and what comes next, with the cultivator smaller beside them.
//
// Both read the real engine (src/engine) and reuse the game's own figure (BodyMap), bars and art.
import { useEffect, useRef, useState } from 'react';
import { REALMS, realmTitle } from '../../src/data/realms';
import { ACUPOINTS, PACES, type PaceId } from '../../src/data/cycles';
import { acupointCost, availableRoutes, firstBlockedIndex, isLastStage, routeDef, timeToNext } from '../../src/engine/systems/circulation';
import { cultivationRate, currentRequirement, meditationRate, nextRealmAvailable, PASSIVE_CULTIVATION } from '../../src/engine/systems/cultivation';
import { nextGoal, secondsToNextStage } from '../../src/engine/systems/goals';
import { headerArt } from '../../src/ui/art/gameArt';
import { BodyMap } from '../../src/ui/BodyMap';
import { Bar } from '../../src/ui/components';
import { about, duration, fmt } from '../../src/ui/format';
import { PAGE_SEAL } from '../../src/ui/han';
import { RoadSwitch } from '../../src/ui/RoadSwitch';
import { useGame } from '../../src/ui/useGame';

// ── What both read ──────────────────────────────────────────────────────────────────────────────

function useSeat() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const c = s.circulation;
  const realm = REALMS[p.realm];
  const next = REALMS[p.realm + 1];
  const meditating = s.action?.type === 'meditate';
  const filling = c.phase === 'accumulate';
  const req = currentRequirement(s);
  const ready = isLastStage(s) && c.phase === 'stabilize' && !!next && nextRealmAvailable(s);
  const blocked = firstBlockedIndex(s);
  const blockedPoint = blocked >= 0 ? routeDef(c.route).points[blocked] : null;
  const perSec = meditating ? meditationRate(s, game.mods()).perSec : cultivationRate(s, game.mods()).total * PASSIVE_CULTIVATION;
  const t = meditating ? timeToNext(game) : null;
  const sec = t ? (t.what === 'settled' ? t.sec : (secondsToNextStage(game) ?? t.sec)) : null;
  const when =
    !meditating ? null : !t || sec === null || sec < 1 ? null : t.what === 'settled' ? `settles in ${duration(sec)}` : t.what === 'breakthrough' ? `breakthrough ready in ${duration(sec)}` : `${realm.stageNames[p.stage + 1]} in ${duration(sec)}`;
  const feedback = game.lastGuide && Date.now() - game.lastGuide.at < 1400 ? game.lastGuide.result : null;
  return { game, s, p, c, realm, next, meditating, filling, req, ready, blockedPoint, perSec, when, feedback };
}

/** Guide Qi, pressed on the press, as the game's own button is (CultivationPage.tsx, GuideControls). */
function GuideButton({ className }: { className?: string }) {
  const { game, meditating } = useSeat();
  return (
    <button
      className={`primary guide-button ${className ?? ''}`}
      disabled={!meditating}
      onPointerDown={(e) => {
        e.preventDefault();
        game.guide(e.pointerType === 'touch');
      }}
      onClick={(e) => {
        if (e.detail === 0) game.guide();
      }}
    >
      ✦ Guide Qi <span className="faint key-hint">(Space)</span>
    </button>
  );
}

function feedbackWords(f: string | null): { text: string; tone: string } | null {
  if (f === 'resonance') return { text: 'Resonance! This lap yields more', tone: 'jade' };
  if (f === 'miss') return { text: 'Misstep: the qi churns', tone: 'danger-text' };
  if (f === 'blocked') return { text: 'The route is blocked', tone: 'warning-text' };
  return null;
}

function RouteAndPace() {
  const { game, s, c } = useSeat();
  return (
    <div className="row wrap proto-route">
      <select aria-label="Circulation route" value={c.route} onChange={(e) => game.setRoute(e.target.value)}>
        {availableRoutes(s).map((r) => (
          <option key={r.id} value={r.id}>
            {r.name} (×{r.yield} qi)
          </option>
        ))}
      </select>
      <div className="segmented" role="group" aria-label="Pace">
        {(Object.keys(PACES) as PaceId[]).map((id) => (
          <button key={id} className={c.pace === id ? 'active' : ''} aria-pressed={c.pace === id} onClick={() => game.setPace(id)}>
            {PACES[id].name}
          </button>
        ))}
      </div>
    </div>
  );
}

function Blocked() {
  const { s, c, blockedPoint } = useSeat();
  if (!blockedPoint) return null;
  return (
    <span className="warning-text text-sm">
      Qi is opening {ACUPOINTS[blockedPoint].name}: {fmt(c.openingProgress[blockedPoint] ?? 0)} / {fmt(acupointCost(s, blockedPoint))}. Guide Qi comes once it opens.
    </span>
  );
}

// ── A: The scene ────────────────────────────────────────────────────────────────────────────────

export function VariantA() {
  const v = useSeat();
  const { game, p, c, realm, next, meditating, filling, req, ready, perSec, when, feedback, blockedPoint } = v;
  const goal = nextGoal(game);
  const fb = feedbackWords(feedback);
  const [more, setMore] = useState(false);
  return (
    <div className="pa">
      <section className={`pa-scene ${ready ? 'earned' : ''}`} aria-labelledby="pa-title">
        <img className="pa-art" src={headerArt('cultivation')} alt="" aria-hidden="true" />
        <header className="pa-head">
          <span className="page-seal" aria-hidden="true">
            <span className="han">{PAGE_SEAL.cultivation}</span>
          </span>
          <div>
            <h1 id="pa-title">{realmTitle(p.realm)}</h1>
            <div className="pa-stage">
              {realm.stageNames[p.stage]} <span className="muted">· {meditating ? 'meditating' : 'resting'}</span>
            </div>
          </div>
        </header>
        <div className="pa-aim">
          <span className="pa-label">Working toward</span>
          <span>{ready ? `The breakthrough to ${next?.name}` : goal.text}</span>
          {!ready && goal.etaSec !== null && <span className="faint text-sm">{about(goal.etaSec)}</span>}
        </div>

        <div className="pa-figure">
          <BodyMap seated />
          <div className={`pa-feedback ${fb?.tone ?? ''}`} role="status" aria-live="polite">
            {fb?.text ?? ''}
          </div>
        </div>

        {ready && (
          <div className="pa-milestone" role="status">
            <span className="pa-milestone-han" aria-hidden="true">
              破境
            </span>
            <span>
              <strong>The breakthrough to {next?.name} is open.</strong>
              <span className="pa-milestone-sub">Prepare the pills and face it when you choose.</span>
            </span>
            <button className="pa-gold">Prepare the breakthrough</button>
          </div>
        )}

        <div className="pa-dock">
          <div className="pa-meter">
            {filling ? (
              <Bar kind="violet" value={p.cultivation} max={req} label={`Qi ${fmt(p.cultivation)} / ${fmt(req)}`} />
            ) : (
              <Bar kind="qi" trail value={c.stability} max={100} label={`Stability ${c.stability.toFixed(0)} / 100`} />
            )}
            <span className="pa-when text-sm">{when ?? (meditating ? '' : 'Qi only gathers while you meditate.')}</span>
          </div>
          <div className="pa-actions">
            {meditating ? (
              blockedPoint ? (
                <Blocked />
              ) : (
                <GuideButton className="pa-primary" />
              )
            ) : (
              <button className="primary pa-primary" onClick={() => game.meditate()}>
                Enter meditation
              </button>
            )}
            {meditating && (
              <button className="small" onClick={() => game.stopAction()}>
                Stop
              </button>
            )}
            <button className="small" aria-expanded={more} onClick={() => setMore(!more)}>
              {more ? 'Less' : 'Circulation'}
            </button>
          </div>
          <div className="pa-rate text-sm">
            <span className="num">{fmt(perSec, 2)}</span> qi/s
          </div>
        </div>
      </section>
      {more && (
        <section className="panel col pa-more" aria-label="Circulation">
          <RouteAndPace />
          <RoadSwitch here="qi" />
        </section>
      )}
    </div>
  );
}

// ── B: The road ─────────────────────────────────────────────────────────────────────────────────

/** What changed, this sitting: each press's result and each step reached, newest first. */
function useJustNow() {
  const { game, p } = useSeat();
  const [items, setItems] = useState<{ id: number; text: string; tone: string }[]>([]);
  const seen = useRef({ at: game.lastGuide?.at ?? 0, stage: `${p.realm}:${p.stage}`, n: 0 });
  const guide = game.lastGuide;
  const stage = `${p.realm}:${p.stage}`;
  useEffect(() => {
    const add = (text: string, tone: string) => setItems((list) => [{ id: ++seen.current.n, text, tone }, ...list].slice(0, 4));
    if (guide && guide.at !== seen.current.at) {
      seen.current.at = guide.at;
      const w = feedbackWords(guide.result);
      if (w) add(w.text, w.tone);
      else add('Guided: the qi follows the route', 'muted');
    }
    if (stage !== seen.current.stage) {
      seen.current.stage = stage;
      add(`Reached ${REALMS[p.realm].stageNames[p.stage]}`, 'jade');
    }
  }, [guide, stage, p.realm, p.stage]);
  return items;
}

export function VariantB() {
  const { game, p, c, realm, next, meditating, filling, req, ready, perSec, when, feedback, blockedPoint } = useSeat();
  const goal = nextGoal(game);
  const justNow = useJustNow();
  const fb = feedbackWords(feedback);
  const stages = realm.stageNames;
  return (
    <div className="pb">
      <header className="pb-head">
        <img className="pb-band" src={headerArt('cultivation')} alt="" aria-hidden="true" />
        <span className="page-seal" aria-hidden="true">
          <span className="han">{PAGE_SEAL.cultivation}</span>
        </span>
        <div className="pb-title">
          <h1>{realmTitle(p.realm)}</h1>
          <div className="pb-stage">
            {stages[p.stage]} <span className="muted">· {meditating ? 'meditating' : 'resting'}</span>
          </div>
        </div>
      </header>

      <section className="pb-road" aria-label={`The road through ${realm.name}`}>
        <ol className="pb-steps">
          {stages.map((name, i) => {
            const state = i < p.stage ? 'done' : i === p.stage ? 'here' : 'ahead';
            return (
              <li key={name} className={`pb-step ${state}`} aria-current={state === 'here' ? 'step' : undefined}>
                <span className="pb-dot" aria-hidden="true" />
                <span className="pb-step-name">{name}</span>
              </li>
            );
          })}
          <li className={`pb-step gate ${ready ? 'open' : ''}`}>
            <span className="pb-dot" aria-hidden="true" />
            <span className="pb-step-name">{next ? `Breakthrough: ${next.name}` : 'The peak'}</span>
          </li>
        </ol>
        <div className="pb-meter">
          {filling ? (
            <Bar tall kind="violet" value={p.cultivation} max={req} label={`Qi ${fmt(p.cultivation)} / ${fmt(req)}`} />
          ) : (
            <Bar tall kind="qi" trail value={c.stability} max={100} label={`Stability ${c.stability.toFixed(0)} / 100`} />
          )}
          <span className="text-sm pb-when">{ready ? '' : (when ?? (meditating ? '' : 'Paused: qi only gathers while you meditate.'))}</span>
        </div>
        {ready && (
          <div className="pb-milestone" role="status">
            <strong>The breakthrough to {next?.name} is open.</strong>
            <button className="pa-gold">Prepare the breakthrough</button>
          </div>
        )}
      </section>

      <div className="pb-grid">
        <section className="pb-now" aria-labelledby="pb-now-h">
          <h2 id="pb-now-h" className="pb-h">
            Now
          </h2>
          <div className="pb-doing">
            <span className="pb-activity">{meditating ? 'Meditating' : 'Resting: a passive trickle of qi'}</span>
            <span className="faint text-sm">
              <span className="num">{fmt(perSec, 2)}</span> qi/s
            </span>
          </div>
          <div className="pb-decision">
            {meditating ? (
              blockedPoint ? (
                <Blocked />
              ) : (
                <>
                  <GuideButton className="pb-primary" />
                  <span className="faint text-xs">Press as the pulse reaches a glowing acupoint: a resonant lap yields more.</span>
                </>
              )
            ) : (
              <>
                <button className="primary pb-primary" onClick={() => game.meditate()}>
                  Enter meditation
                </button>
                <span className="faint text-xs">Meditation fills the base; Guide Qi adds to it while you watch.</span>
              </>
            )}
            {meditating && (
              <button className="small" onClick={() => game.stopAction()}>
                Stop meditating
              </button>
            )}
          </div>
          <RouteAndPace />
        </section>

        <section className="pb-changed" aria-labelledby="pb-changed-h">
          <h2 id="pb-changed-h" className="pb-h">
            Just now
          </h2>
          {justNow.length === 0 ? (
            <span className="faint text-sm">{meditating ? 'Press Guide Qi and its result shows here.' : 'Nothing yet this sitting.'}</span>
          ) : (
            <ul className="pb-list" aria-live="polite">
              {justNow.map((x) => (
                <li key={x.id} className={`text-sm ${x.tone}`}>
                  {x.text}
                </li>
              ))}
            </ul>
          )}
          <h2 className="pb-h pb-next-h">Next</h2>
          <div className="pb-next">
            <span>{ready ? `Prepare the breakthrough to ${next?.name}` : goal.text}</span>
            {!ready && goal.etaSec !== null && <span className="faint text-sm">{about(goal.etaSec)}</span>}
          </div>
        </section>

        <figure className="pb-figure">
          <BodyMap seated />
          <figcaption className={`text-sm ${fb?.tone ?? 'faint'}`} role="status">
            {fb?.text ?? ''}
          </figcaption>
        </figure>
      </div>
      <RoadSwitch here="qi" />
    </div>
  );
}
