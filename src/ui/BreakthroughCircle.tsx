import { useState } from 'react';
import { COMPANION_BY_ID } from '../data/companions';
import { FRIEND_GUARD_CHANCE } from '../data/gifts';
import { REALMS } from '../data/realms';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import type { PersonalDiscipleState } from '../engine/state';
import {
  FINE_GROWTH,
  fineGrowth,
  GUARD_CHANCE,
  GUARD_DAYS,
  GUARD_SEC,
  guardingYou,
  guardText,
  MASTER_PREPARE_CHANCE,
  masterPrepareBlocker,
  masterPrepared,
  prepareBlocker,
  prepareCost,
} from '../engine/systems/breakthroughCircle';
import { currentMaster } from '../engine/systems/lineage';
import {
  CORE_STEADY_CHOICES,
  coreSteadyNow,
  coreSteadyOpen,
  DUTY_REALM,
  dutyBlocker,
  dutyName,
  GATHER_HAULS,
  PROJECTION_PACE,
  PROJECTION_REALM,
  projectable,
  projectionBlocker,
  WARD_SHARE,
} from '../engine/systems/quietRealms';
import { canPerform } from '../engine/systems/skills';
import { Bar, SteadySelect } from './components';
import { duration, fmtInt } from './format';
import { useGame } from './useGame';

// Roadmap stage 59, release 4: the choices of the three quiet realms, and others at a breakthrough.
// Each piece draws nothing until it can be used.

/** At Foundation's full peak: how long to steady the core before forming it. */
export function CoreSteadyChoice() {
  const game = useGame();
  const s = game.state;
  if (!coreSteadyOpen(s)) return null;
  const now = coreSteadyNow(s);
  const chosen = now?.hours ?? 0;
  return (
    <fieldset className="col stack-1">
      <legend className="muted">Steady the core before forming it</legend>
      <label className="row">
        <input type="radio" name="core-steady" checked={chosen === 0} onChange={() => game.setCoreSteady(0)} /> Form it when ready
      </label>
      {CORE_STEADY_CHOICES.map((c) => (
        <label key={c.hours} className="row">
          <input type="radio" name="core-steady" checked={chosen === c.hours} onChange={() => game.setCoreSteady(c.hours)} /> Steady it {c.hours} {c.hours === 1 ? 'hour' : 'hours'} of
          meditation first: a finer Golden Core (+{c.score} to its score)
        </label>
      ))}
      {now && !now.done && <Bar value={now.sec} max={now.need} label={`Steadied ${duration(now.sec)} of ${duration(now.need)}`} />}
      <span className="faint text-xs">The breakthrough waits until a steadying you chose is done. What you have sat is kept if you change your mind.</span>
    </fieldset>
  );
}

/** Your master's preparation, once a life, and a friend who will stand guard. */
export function AtYourSide() {
  const game = useGame();
  const s = game.state;
  const master = currentMaster(s);
  const prepared = masterPrepared(s);
  const blocked = masterPrepareBlocker(s);
  const guard = guardingYou(s);
  const canAsk = master && !blocked;
  const friend = s.player.friendGuard;
  if (!prepared && !canAsk && !guard && !friend) return null;
  return (
    <div className="col stack-1 text-sm">
      {prepared && master && (
        <div>
          {master.name} has prepared this breakthrough: +{Math.round(MASTER_PREPARE_CHANCE * 100)}% chance and a finer result.
        </div>
      )}
      {canAsk && (
        <>
          <button onClick={() => game.askMasterToPrepare()}>Ask {master.name} to prepare this breakthrough</button>
          <span className="faint text-xs">
            Once a life: +{Math.round(MASTER_PREPARE_CHANCE * 100)}% chance and a finer result, for this try only.
          </span>
        </>
      )}
      {guard && (
        <div>
          {guard} will stand guard at your door: +{Math.round(GUARD_CHANCE * 100)}% chance on this try.
        </div>
      )}
      {friend && (
        <div>
          {friend}, a friend online, keeps watch at your door: +{Math.round(FRIEND_GUARD_CHANCE * 100)}% chance on this try.
        </div>
      )}
    </div>
  );
}

/** A friend at their threshold, asking you to stand guard. */
export function GuardCard() {
  const game = useGame();
  const s = game.state;
  const gd = s.player.guard;
  const text = guardText(s);
  if (!gd || !text) return null;
  return (
    <section className="panel col stack-2" aria-labelledby="guard-h">
      <h2 id="guard-h" className="text-lg" style={{ margin: 0 }}>
        🛡️ A friend at the threshold
      </h2>
      <div className="muted text-sm">{text}</div>
      {gd.accepted ? (
        <>
          <Bar value={gd.sec} max={gd.needSec} label={`On guard ${duration(gd.sec)} of ${duration(gd.needSec)}`} />
          <span className="faint text-xs">The watch counts while you meditate.</span>
        </>
      ) : (
        <>
          <button className="primary" onClick={() => game.acceptGuard()}>
            Stand guard
          </button>
          <span className="faint text-xs">
            {`${duration(GUARD_SEC)} of meditation, within ${GUARD_DAYS} days. In return, ${COMPANION_BY_ID[gd.id]?.name ?? 'your friend'} stands guard at your next breakthrough: +${Math.round(GUARD_CHANCE * 100)}% chance.`}
          </span>
        </>
      )}
    </section>
  );
}

/** From Spirit Severing: a soul projection tending one job while you fight. */
export function ProjectionCard() {
  const game = useGame();
  const s = game.state;
  const [pick, setPick] = useState('');
  if (s.player.realm < PROJECTION_REALM) return null;
  const pr = s.player.projection;
  const def = pr ? SKILL_ACTIONS[pr.actionId] : null;
  const options = Object.values(SKILL_ACTIONS)
    .filter((a) => projectable(a) && canPerform(s, a).ok)
    .sort((a, b) => a.skill.localeCompare(b.skill) || a.level - b.level);
  const chosen = pick && options.some((o) => o.id === pick) ? pick : (options[0]?.id ?? '');
  const why = def ? projectionBlocker(s, def) : null;
  return (
    <section className="panel col stack-2" aria-labelledby="projection-h">
      <h2 className="h3" id="projection-h" style={{ margin: 0 }}>
        Your soul projection
      </h2>
      {def ? (
        <>
          <div className="text-sm">
            Tending <strong>{def.name}</strong> ({SKILLS[def.skill].name}) while you fight, at {Math.round(PROJECTION_PACE * 100)}% of your own pace.
            {why && <span className="warning-text"> Waiting: {why}.</span>}
          </div>
          <button className="small" onClick={() => game.setProjection(null)}>
            Call it back
          </button>
        </>
      ) : options.length ? (
        <div className="row wrap">
          <SteadySelect aria-label="Job for your soul projection" value={chosen} onChange={(e) => setPick(e.target.value)}>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} ({SKILLS[o.skill].name})
              </option>
            ))}
          </SteadySelect>
          <button disabled={!chosen} onClick={() => chosen && game.setProjection(chosen)}>
            Send it to this
          </button>
        </div>
      ) : (
        <span className="muted text-sm">There is no herb gathering or pill you could make here for it to tend.</span>
      )}
      <span className="faint text-xs">
        Herbs or a batch of pills, only while you fight, and never with what the queue has set aside for its own jobs.
      </span>
    </section>
  );
}

/** On a disciple's card: preparing their breakthrough, and a standing duty from Void Refinement. */
export function DiscipleExtras({ d }: { d: PersonalDiscipleState }) {
  const game = useGame();
  const s = game.state;
  const blocked = prepareBlocker(s, d.uid);
  const duty = s.player.duty?.uid === d.uid ? s.player.duty.kind : null;
  return (
    <div className="col stack-1">
      {d.prepared ? (
        <span className="jade text-sm">Their next breakthrough is prepared.</span>
      ) : d.realm < s.player.realm ? (
        <>
          <button className="small" disabled={!!blocked} onClick={() => game.prepareDisciple(d.uid)} title={blocked ?? undefined}>
            Prepare their breakthrough · {fmtInt(prepareCost(d))} stones
          </button>
          <span className="faint text-xs">
            {blocked ?? `It lands finer: closer to you, and ${Math.round(FINE_GROWTH * 100)}% quicker to grow after.`}
            {(d.fine ?? 0) > 0 && ` Prepared ${d.fine} ${d.fine === 1 ? 'time' : 'times'}: growing ${Math.round((fineGrowth(d) - 1) * 100)}% faster.`}
          </span>
        </>
      ) : null}
      {s.player.realm >= DUTY_REALM && (
        <div className="row wrap">
          {(['ward', 'gather'] as const).map((kind) => {
            const why = dutyBlocker(s, d.uid, kind);
            return (
              <button
                key={kind}
                className={`small ${duty === kind ? 'primary' : ''}`}
                aria-pressed={duty === kind}
                disabled={!!why && duty !== kind}
                title={why ?? (kind === 'ward' ? `Your sect's gate holds ${Math.round(WARD_SHARE * 100)}% harder.` : `${GATHER_HAULS} hauls of the finest herbs you could gather here, each day.`)}
                onClick={() => game.setLineageDuty(duty === kind ? null : d.uid, kind)}
              >
                {dutyName(kind)}
              </button>
            );
          })}
        </div>
      )}
      {s.player.realm >= DUTY_REALM && duty === null && s.player.duty === null && (
        <span className="faint text-xs">From {REALMS[DUTY_REALM].name}, one disciple can take a standing duty.</span>
      )}
    </div>
  );
}
