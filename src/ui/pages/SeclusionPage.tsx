import { DAYS_PER_YEAR } from '../../data/time';
import { Term } from '../Term';
import { forecastForce, soulOpen } from '../../engine/systems/soul';
import { useState } from 'react';
import { SECLUSION_TERMS, MOMENTS, type SeclusionFocus } from '../../data/seclusion';
import { ALL_DAO_ORDER, DAO_PERCENT_MAX, DAOS, MAX_DAO_LEVEL, daoOpen, type DaoId } from '../../data/daos';
import { daoCanLearn, insightLanding } from '../../engine/systems/dao';
import {
  currentTerm,
  earlyExit,
  facingWall,
  heldBreath,
  holdBlocker,
  inSeclusion,
  resumeBlocker,
  seclusionBlocker,
  seclusionOutlook,
  seclusionProgress,
  termInsightLanding,
  termMultiplier,
  termRealSeconds,
} from '../../engine/systems/seclusion';
import type { GameState } from '../../engine/state';
import { PageGlyph } from '../art/Art';
import { Bar, ConfirmButton, NotReadyList, PageHeader } from '../components';
import { beforeSeclusion } from '../../engine/systems/beforeYouGo';
import { activityLabel } from '../attention';
import { jobName } from '../../engine/systems/activityQueue';
import { useSettings } from '../../platform/settings';
import { duration, fmt } from '../format';
import { useGame } from '../useGame';

/**
 * The Daos a term's insight could go to: those that can take insight now (open to you, below Unity,
 * not full at a bottleneck), the ones you have begun first. It listed every Dao below Unity, so one
 * full at its bottleneck could be chosen and took nothing (a review, 2026-11-28).
 */
function daoChoices(s: GameState): DaoId[] {
  const open = ALL_DAO_ORDER.filter((id) => daoCanLearn(s, id));
  const begun = (id: DaoId) => s.daos[id].level > 0 || s.daos[id].percent > 0;
  return [...open.filter(begun), ...open.filter((id) => !begun(id))];
}

/** Choose the Dao a term's insight goes to; anything it cannot hold spills on to your next. */
function DaoChoice({ value, onChange }: { value: DaoId | null; onChange: (id: DaoId | null) => void }) {
  const s = useGame().state;
  const choices = daoChoices(s);
  // Nothing to choose between: the page says why instead (Choose, below).
  if (choices.length === 0) return null;
  return (
    <label className="col stack-1">
      <span className="faint text-xs">The term's insight goes to (whatever it cannot hold spills on to your next Dao)</span>
      <select value={value && choices.includes(value) ? value : ''} onChange={(e) => onChange((e.target.value || null) as DaoId | null)}>
        <option value="">Your best Dao that can still learn</option>
        {choices.map((id) => (
          <option key={id} value={id}>
            {DAOS[id].name} (level {s.daos[id].level}, {Math.floor(s.daos[id].percent)}%)
          </option>
        ))}
      </select>
    </label>
  );
}

/** The Daos an amount of insight reaches, in words: "the Dao of Fire, the Dao of Water and 3 more, then your own Dao". */
function landingWhere(landing: { into: DaoId[]; own: boolean }): string {
  const named = landing.into.slice(0, 2).map((id) => `the ${DAOS[id].name}`);
  const more = landing.into.length - named.length;
  const daos = named.join(', ') + (more > 0 ? ` and ${more} more` : '');
  return [daos, landing.own ? 'your own Dao' : ''].filter(Boolean).join(', then ');
}

/** Your Daos that are full at a bottleneck: they take no insight until they break through. */
function daosWaiting(s: GameState): number {
  return ALL_DAO_ORDER.filter((id) => daoOpen(s.player.realm, id) && s.daos[id].level < MAX_DAO_LEVEL && s.daos[id].percent >= DAO_PERCENT_MAX).length;
}

/** What breaking the seal early costs in Dao Heart, as a clause: the rule is the engine's (earlyExit). */
function heartCost(loss: number): string {
  return loss > 0 ? `lose ${loss} Dao Heart` : 'lose no Dao Heart, with the Dao of Stone at Unity';
}
import { FacingWall } from './FacingWall';
import { Avatar } from '../ImmortalPowers';
import { AVATAR_REALM, SHADOW_SPEED } from '../../engine/systems/immortal';

export function SeclusionPage() {
  const game = useGame();
  return inSeclusion(game.state) ? <Sealed /> : <Choose />;
}

/** What a term can be for, as the page offers it. */
const FOCUS: Record<SeclusionFocus, { name: string; description: string }> = {
  insight: {
    name: 'Seek insight',
    description: 'Contemplate the Dao while your qi circulates. Cultivation runs faster, and the term pays its insight when the door opens.',
  },
  qi: {
    name: 'Cultivate qi',
    description: 'Nothing but the breath and the meridians. Cultivation runs faster still, and there is no insight at the end.',
  },
  soul: {
    name: 'Nurture the soul',
    description: 'The soul is nurtured behind the door at the term’s pace, while your qi circulates at its ordinary rate. From the Nascent Soul on; a soul not yet woken wakes behind the door.',
  },
  heart: {
    name: 'Settle the heart',
    description: 'Neither faster cultivation nor insight: each day behind the door, your Dao Heart settles a little nearer its fullest, slower the nearer it is.',
  },
};

/** Sealed Breath (Imprint Tree): open the door with the term held, one term at a time. */
function HoldBreath() {
  const game = useGame();
  const s = game.state;
  const why = holdBlocker(s);
  // Shown only to a cultivator who has engraved it.
  if (why && /Engrave/.test(why)) return null;
  return (
    <ConfirmButton
      question="Hold your breath and open the door? The days served and what waits behind it stay as they are, and you can take the term up again later."
      confirm="Hold the term"
      onConfirm={() => game.holdBreath()}
      disabled={!!why}
      title={why ?? undefined}
    >
      Hold the term (Sealed Breath)
    </ConfirmButton>
  );
}

/** A term held by Sealed Breath, to take up again. */
function HeldTerm() {
  const game = useGame();
  const s = game.state;
  const held = heldBreath(s);
  if (!held) return null;
  const why = resumeBlocker(s, game);
  return (
    <section className="panel col mb-4">
      <h2 className="h3">A held term</h2>
      <p className="muted">
        {held.term.name}, {Math.floor(held.servedDays)} of {held.term.days} days served. It waits where you left it.
      </p>
      <button type="button" onClick={() => game.resumeBreath()} disabled={!!why} title={why ?? undefined}>
        Take it up again
      </button>
      {why && <p className="muted text-sm">{why}</p>}
    </section>
  );
}

function Choose() {
  const game = useGame();
  const s = game.state;
  const { readyList } = useSettings();
  const [focus, setFocus] = useState<SeclusionFocus>('insight');
  const [daoId, setDaoId] = useState<DaoId | null>(s.seclusion.daoId ?? null);
  const exit = earlyExit(s);
  // Whether any insight can land at all does not depend on the term: the shortest answers for all.
  const nowhere = focus === 'insight' && termInsightLanding(game, SECLUSION_TERMS[0], 'insight', daoId).lands <= 0;
  const waiting = nowhere ? daosWaiting(s) : 0;

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="seclusion" size={32} />}
        title="Closed-Door Seclusion"
        subtitle="Seal the cave and commit to a stretch of time. Your cultivation runs faster than anywhere else. Nothing outside will wait for you."
      />

      <HeldTerm />

      <section className="panel col mb-4">
        <h2 className="h3">What it costs</h2>
        <p className="muted">
          Behind a sealed door you cannot gather, forge, fight, temper or contemplate. A perilous sect
          mission can run out of time. The auction house opens and closes. Rivals advance. If your sect is raided you will
          read about it afterwards.
          {s.player.realm < AVATAR_REALM
            ? ` A shadow of you can gather outside the door, at ${Math.round(SHADOW_SPEED * 100)}% of your pace, until it opens.`
            : ' Your avatar keeps working outside.'}
        </p>
        <p className="muted text-sm detail-2">
          Serve the full term and a term sealed for insight pays it in full. Break the seal early and
          you keep {Math.round(exit.keep * 100)}% of the insight you had earned, and {heartCost(exit.heartLoss)} for
          having promised yourself something you did not do.
        </p>
      </section>

      <section className="panel col mb-4">
        <h2 className="h3">What the term is for</h2>
        <div className="segmented">
          {(Object.keys(FOCUS) as SeclusionFocus[]).filter((id) => id !== 'soul' || soulOpen(s)).map((id) => (
            <button key={id} className={focus === id ? 'active' : ''} aria-pressed={focus === id} onClick={() => setFocus(id)}>
              {FOCUS[id].name}
            </button>
          ))}
        </div>
        <span className="muted text-sm">{FOCUS[focus].description}</span>
        {focus === 'insight' && <DaoChoice value={daoId} onChange={setDaoId} />}
        {nowhere && (
          <div className="col stack-1" role="status">
            <span className="warning-text text-sm">
              No Dao of yours can take insight now: {waiting > 0 ? `${waiting} ${waiting === 1 ? 'waits' : 'wait'} at a bottleneck, and the rest are at Unity` : 'every one is at Unity'}. A term
              sealed for insight would pay none of it. Its cultivation and calmer qi still count, and a term for qi alone cultivates faster.
            </span>
            <div>
              <button className="small primary" onClick={() => setFocus('qi')}>
                Cultivate qi instead
              </button>
            </div>
          </div>
        )}
        <label className="row" style={{ cursor: 'pointer' }}>
          <input type="checkbox" checked={s.seclusion.repeat ?? false} onChange={(e) => game.setSeclusionRepeat(e.target.checked)} />
          <span className="text-sm">Seal the same term again when it ends</span>
        </label>
        <span className="faint text-xs detail-2">Now and then behind the door something happens, and you choose what to do with it. Away, the safe choice is made for you.</span>
      </section>

      <FacingWall />

      <div className="grid">
        {SECLUSION_TERMS.map((term) => {
          const blocked = seclusionBlocker(s, game, term.id, focus);
          const years = term.days / DAYS_PER_YEAR;
          const span = years >= 1 ? `${Math.round(years)} ${years >= 2 ? 'years' : 'year'}` : `${term.days} days`;
          const outlook = seclusionOutlook(game, term, focus);
          const landing = termInsightLanding(game, term, focus, daoId);
          const whole = landing.lands >= landing.offered - 0.5;
          return (
            <section key={term.id} className={`card${blocked ? ' locked' : ''}`}>
              <div className="spread">
                <strong>{term.name}</strong>
                <span className="muted text-sm">
                  {span} · {duration(termRealSeconds(s, term))}
                </span>
              </div>
              <span className="muted text-sm">{term.description}</span>
              <div className="kv detail-2">
                <span>Cultivation</span>
                <span>×{termMultiplier(term, focus)}</span>
                <span>Qi, at your rate now</span>
                <span>about {fmt(outlook.qi)}</span>
                <span>Qi settles</span>
                <span>{term.calmPerDay} turbulence a day</span>
                {focus === 'heart' ? (
                  <>
                    <span><Term k="daoHeart" /></span>
                    <span>
                      {Math.round(s.player.daoHeart)} to {Math.round(outlook.heart)}
                    </span>
                  </>
                ) : (
                  <>
                    <span>{focus === 'soul' ? 'Soul force' : 'Insight on completion'}</span>
                    {focus === 'soul' ? (
                      <span>about {fmt(forecastForce(s, termRealSeconds(s, term)) * term.cultivationMult)}, a little each day</span>
                    ) : focus === 'qi' ? (
                      <span>None</span>
                    ) : landing.lands <= 0 ? (
                      <span>None of {fmt(landing.offered)}: no Dao can take it</span>
                    ) : whole ? (
                      <span>{fmt(landing.offered)}</span>
                    ) : (
                      <span>
                        {fmt(landing.lands)} of {fmt(landing.offered)}: all your Daos can hold
                      </span>
                    )}
                  </>
                )}
              </div>
              {/* At every detail level: a cost, deadline or result is never hidden (the Foundations audit, 8 Dec 2026). */}
              {focus === 'insight' && landing.lands > 0 && <span className="faint text-xs">Into {landingWhere(landing)}.</span>}
              {blocked ? (
                <span className="muted text-sm">{blocked}</span>
              ) : (
                <ConfirmButton
                  className="primary"
                  question={
                    <>
                      {`Seal the door for ${term.days} days, ${focus === 'qi' ? 'cultivating qi alone' : focus === 'heart' ? 'settling your heart' : focus === 'soul' ? 'nurturing your soul' : 'seeking insight'}? You will meditate and do nothing else until it opens, and the world will move without you.${focus === 'insight' && landing.lands <= 0 ? ' No Dao of yours can take insight now, so this term will pay none.' : ''}`}
                      <PausedWork s={s} realSec={termRealSeconds(s, term)} />
                      <NotReadyList lines={readyList ? beforeSeclusion(game, term.id, Date.now()) : []} />
                    </>
                  }
                  confirm="Seal the door"
                  onConfirm={() => game.beginSeclusion(term.id, focus, focus === 'insight' ? daoId : null)}
                >
                  {/* Each term's own press says which term it seals (the UI review, 2026-12-09). */}
                  Enter seclusion for {span}
                </ConfirmButton>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/**
 * What sealing the door does to your work, named (the Foundations audit, 8 Dec 2026): the job under
 * way gives way to meditation, the queue waits and starts again when the door opens, and when that is
 * on your own clock.
 */
function PausedWork({ s, realSec }: { s: GameState; realSec: number }) {
  const doing = s.action && s.action.type !== 'meditate' ? activityLabel(s).replace(/^\S+\s/, '') : null;
  const queued = s.activityQueue.length;
  const opens = new Date(Date.now() + realSec * 1000).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
  return (
    <span className="col text-sm" style={{ gap: 2, marginTop: 6 }}>
      {doing && <span>{doing} stops, and you meditate instead.</span>}
      {queued > 0 && (
        <span>
          Your queue waits: {queued === 1 ? jobName(s.activityQueue[0]) : `${queued} jobs, ${jobName(s.activityQueue[0])} first`}. It starts again when the door opens.
        </span>
      )}
      <span>
        The door opens {opens} your time, in {duration(realSec)}.
      </span>
    </span>
  );
}

function Sealed() {
  const game = useGame();
  const s = game.state;
  const term = currentTerm(s)!;
  const { served, total, left, realSecLeft } = seclusionProgress(s);
  const wall = facingWall(s) ? s.seclusion.wall : null;
  const exit = earlyExit(s);
  const landing = termInsightLanding(game, term, wall ? 'qi' : s.seclusion.focus, s.seclusion.daoId ?? null);
  // What breaking the seal now would really leave: the share kept of the days served, and of that what can land.
  const keptNow = insightLanding(game, Math.round(landing.offered * exit.keep * (total > 0 ? served / total : 0)), s.seclusion.daoId ?? s.daoQueue[0] ?? null).lands;

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="seclusion" size={32} />}
        title={wall ? 'Facing the wall' : 'The door is sealed'}
        subtitle={wall ? `You sat down with ${wall.karma > 0 ? '+' : ''}${wall.karma} karma. When the door opens it will be nothing.` : term.name}
      />

      {!wall && <Moment />}
      {s.player.realm < AVATAR_REALM && (
        <div className="mb-4">
          <Avatar />
        </div>
      )}

      <section className="panel col mb-4">
        <Bar
          kind="violet"
          value={served}
          max={total}
          label={`${served} of ${total} days`}
          ariaLabel="Seclusion progress"
          tall
        />
        <div className="kv">
          <span>Days remaining</span>
          <span>{left.toLocaleString()}</span>
          {!wall && (
            <>
              <span>Sealed in</span>
              <span>{s.seclusion.focus === 'qi' ? 'To cultivate qi' : s.seclusion.focus === 'heart' ? `To settle the heart (Dao Heart ${Math.round(s.player.daoHeart)})` : s.seclusion.focus === 'soul' ? 'To nurture the soul' : 'To seek insight'}</span>
            </>
          )}
          <span>Cultivation</span>
          <span>×{termMultiplier(term, s.seclusion.focus)}</span>
          <span><Term k="turbulence" /></span>
          <span>{Math.round(s.circulation.turbulence)}</span>
          {!wall && s.seclusion.focus === 'insight' && (
            <>
              <span>Insight goes to</span>
              <span>{s.seclusion.daoId ? DAOS[s.seclusion.daoId].name : 'Your best Dao that can still learn'}</span>
              {/* Paid when the door opens, not day by day, so a Dao that does not move in the
                  meantime is not a Dao that is being cheated (Haru, Dao of Crystal). */}
              <span>Insight when the door opens</span>
              <span>
                {landing.lands <= 0
                  ? `None of ${fmt(landing.offered)}: no Dao can take it`
                  : landing.lands >= landing.offered - 0.5
                    ? fmt(landing.offered)
                    : `${fmt(landing.lands)} of ${fmt(landing.offered)}: all your Daos can hold`}
              </span>
            </>
          )}
          <span>The door opens in</span>
          <span>{duration(realSecLeft)}</span>
        </div>
        {!wall && s.seclusion.focus === 'insight' && (
          <span className="faint text-xs">
            The insight comes all at once when the term is served, so your Dao will not move until then. Break the seal early
            and most of it is lost.
          </span>
        )}
        {!wall && (
          <label className="row" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={s.seclusion.repeat ?? false} onChange={(e) => game.setSeclusionRepeat(e.target.checked)} />
            <span className="text-sm">Seal the same term again when it ends</span>
          </label>
        )}
        <p className="muted text-sm">
          {wall
            ? 'You sit before the wall. Nothing else is available until the term is served, or until you turn away yourself.'
            : 'You are cultivating. Nothing else is available until the term is served, or until you break the seal yourself.'}
        </p>
        <ConfirmButton
          className="danger"
          question={
            wall
              ? `Turn from the wall after ${served} of ${total} days? Only that share of your karma is cleared, and you ${heartCost(exit.heartLoss)}.`
              : s.seclusion.focus !== 'insight'
                ? `Break the seal after ${served} of ${total} days? You ${heartCost(exit.heartLoss)}.`
                : `Break the seal after ${served} of ${total} days? You keep ${Math.round(exit.keep * 100)}% of the insight for the days served, about ${fmt(keptNow)} of ${fmt(landing.offered)}, and ${heartCost(exit.heartLoss)}.`
          }
          confirm={wall ? 'Turn away' : 'Break the seal'}
          onConfirm={() => game.breakSeclusion()}
        >
          {wall ? 'Turn from the wall early' : 'Break seclusion early'}
        </ConfirmButton>
        <HoldBreath />
      </section>

      {s.seclusion.missed.length > 0 && (
        <section className="panel col">
          <h2 className="h3">What you are missing</h2>
          {s.seclusion.missed.map((m, i) => (
            <span key={`${m}-${i}`} className="muted text-sm">
              {m}
            </span>
          ))}
        </section>
      )}
    </div>
  );
}

/** A moment behind the door, waiting on an answer (data/seclusion.ts). */
function Moment() {
  const game = useGame();
  const s = game.state;
  const m = s.seclusion.moment;
  if (!m) return null;
  const def = MOMENTS[m.kind];
  const left = Math.max(0, m.expiresDay - seclusionProgress(s).served);
  // The vision's insight goes to a Dao that can take it, and to none when none can: say so before it is chosen.
  const nowhere = insightLanding(game, 1, s.seclusion.daoId ?? null).into.length === 0;
  const hint = (c: { id: string; hint: string }) => (c.id === 'follow' && nowhere ? 'No Dao of yours can take insight now' : c.hint);
  return (
    <section className="panel col mb-4" aria-label="A moment behind the door" style={{ borderColor: 'var(--gold)' }}>
      <h2 className="h3 gold">{def.title}</h2>
      <span className="muted">{def.text}</span>
      <div className="row wrap">
        {def.choices.map((c) => (
          <button key={c.id} onClick={() => game.answerMoment(c.id)} title={hint(c)}>
            {c.label}
          </button>
        ))}
      </div>
      <span className="faint text-xs">
        {def.choices.map((c) => `${c.label}: ${hint(c)}.`).join(' ')} Unanswered within {left} {left === 1 ? 'day' : 'days'}, you {def.choices.find((c) => c.id === def.fallback)!.label.toLowerCase()}.
      </span>
    </section>
  );
}
