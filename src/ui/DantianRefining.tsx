import { chancePct } from './oddsText';
import { Fragment, useState } from 'react';
import type { DantianTarget } from '../data/dantianRefining';
import { ITEMS } from '../data/items';
import { realmTitle } from '../data/realms';
import {
  currentGradeName,
  nextGradeName,
  refineBlocker,
  refineProgress,
  refineStep,
  refineStones,
  refineTrial,
  TARGET_NAME,
} from '../engine/systems/dantianRefining';
import { Bar } from './components';
import { duration, fmt } from './format';
import { useGame } from './useGame';

/**
 * Refining the Foundation and the Golden Core a grade higher (systems/dantianRefining.ts), on the
 * Cultivation page beside the breakthroughs that first made them. A fold, so the page stays as calm
 * as it was; its summary says when a trial is waiting.
 */
export function DantianRefiningPanel() {
  const game = useGame();
  const s = game.state;
  if (!s.player.foundationGrade) return null;
  const work = refineProgress(s);
  const ready = !!work && work.progress >= work.need;
  const refining = s.action?.type === 'refineDantian';
  return (
    <details className="panel venue">
      <summary>
        <span className="venue-title">Foundation and Core</span>
        <span className={`text-xs ${ready ? 'gold' : 'faint'}`}>
          {ready ? `${TARGET_NAME[work.target]} trial waiting` : refining && work ? `Refining the ${TARGET_NAME[work.target]}` : [currentGradeName(s, 'foundation'), s.player.coreGrade && currentGradeName(s, 'core')].filter(Boolean).join(' · ')}
        </span>
      </summary>
      <div className="col stack-3">
        <span className="muted text-sm">
          A grade earned at a breakthrough can be raised afterwards, one step at a time. It is slow and it can fail: hours of refining in the slot meditation
          would take, then a trial that reads your qi purity, the flaws in your base, your Dao Heart and your luck.
        </span>
        <span className="faint text-xs detail-2">
          Fail it and the materials are spent, the refining is lost, and the dantian needs a day to settle, with cultivation slowed while it does. The grade never
          drops.
        </span>
        <PartRow target="foundation" />
        {s.player.coreGrade && <PartRow target="core" />}
        <TrialBlock />
      </div>
    </details>
  );
}

function PartRow({ target }: { target: DantianTarget }) {
  const game = useGame();
  const s = game.state;
  const step = refineStep(s, target);
  const next = nextGradeName(s, target);
  const blocked = refineBlocker(s, target);
  const work = refineProgress(s);
  const mine = work?.target === target ? work : null;
  const refining = s.action?.type === 'refineDantian' && !!mine;
  const other = work && work.target !== target && work.progress > 0;
  return (
    <div className="card col" style={{ gap: 6 }}>
      <div className="spread wrap">
        <strong>{currentGradeName(s, target)}</strong>
        {next && <span className="faint text-xs">next: {next}</span>}
      </div>
      {!step ? (
        <span className="jade text-sm">The highest there is.</span>
      ) : (
        <>
          <span className="faint text-xs">
            {duration(step.refineSec)} of refining, from {realmTitle(step.realmReq)}. The trial asks for 💠 {fmt(refineStones(step))} and{' '}
            {step.items.map((i) => `${i.qty} ${ITEMS[i.itemId]?.name ?? i.itemId}`).join(', ')}.
          </span>
          {mine && <Bar value={mine.progress} max={mine.need} kind="gold" label={`${duration(mine.progress)} / ${duration(mine.need)} refined`} />}
          <div className="row wrap">
            {refining ? (
              <button className="small" onClick={() => game.meditate()}>
                Stop, and meditate
              </button>
            ) : (
              !(mine && mine.progress >= mine.need) && (
                <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.startRefining(target)}>
                  {mine && mine.progress > 0 ? 'Go on refining' : `Refine the ${TARGET_NAME[target]}`}
                </button>
              )
            )}
            {other && !blocked && <span className="faint text-xs">Turning to it lets go of the {TARGET_NAME[work.target]} refining done so far.</span>}
          </div>
          {blocked && <span className="faint text-xs">{blocked}</span>}
        </>
      )}
    </div>
  );
}

function TrialBlock() {
  const game = useGame();
  const s = game.state;
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const work = refineProgress(s);
  const trial = refineTrial(game);
  const ready = !!work && work.progress >= work.need;
  if (!ready && !result) return null;
  return (
    <div className="card col" style={{ gap: 6 }}>
      {result && <span className={result.ok ? 'jade' : 'warning-text'}>{result.text}</span>}
      {ready && trial && work && (
        <>
          <div className="spread wrap">
            <strong>
              The trial: {currentGradeName(s, work.target)} to {nextGradeName(s, work.target)}
            </strong>
            <span className="gold">{chancePct(trial.chance)}</span>
          </div>
          <div className="kv text-xs detail-2">
            {trial.parts.map((p) => (
              <Fragment key={p.label}>
                <span>{p.label}</span>
                <span className={p.value > 0.001 ? 'jade' : p.value < -0.001 ? 'danger-text' : ''}>
                  {p.value >= 0 ? '+' : ''}
                  {Math.round(p.value * 100)}%
                </span>
              </Fragment>
            ))}
          </div>
          {trial.chance < trial.parts.reduce((sum, p) => sum + p.value, 0) && <span className="faint text-xs">The odds of this step go no higher than {chancePct(trial.chance)}.</span>}
          <div className="row wrap">
            <button className="small primary" disabled={!trial.ready} title={trial.reason ?? undefined} onClick={() => setResult(game.attemptRefining())}>
              Face the trial
            </button>
            {trial.reason && <span className="faint text-xs">{trial.reason}</span>}
          </div>
        </>
      )}
    </div>
  );
}
