import { chancePct } from '../oddsText';
import { DiscipleExtras } from '../BreakthroughCircle';
import { Fragment, useEffect, useState } from 'react';
import { fmt } from '../format';
import { DISCIPLE_TIERS } from '../../data/discipleStories';
import { ITEMS } from '../../data/items';
import { ABANDON_MASTER_DAO_HEART, ABANDON_MASTER_KARMA, CANDIDATE_REFRESH_DAYS, MASTER_ACK_FOR_TRIAL, MASTER_FAVOUR_FOR_TRIAL, MASTERS, MAX_DISCIPLES, TAKE_DISCIPLE_REALM } from '../../data/lineage';
import { DAY_REAL_SEC } from '../../data/time';
import { masterOdds, masterStats, partingLessonSources, sparBlocker, taskBlocker, trialBlocker } from '../../engine/systems/masterBond';
import { playerDuelStats } from '../../engine/systems/rivals';
import { DuelMatchup } from '../Power';
import { GRADUATE_MIN_REALM } from '../../data/ownSect';
import { REALMS, realmTitle } from '../../data/realms';
import { ROOT_GRADES } from '../../data/roots';
import {
  atSideBlocker,
  canTakeDisciples,
  chapterWaiting,
  currentMaster,
  daysUntilGuidance,
  discipleBackground,
  discipleTier,
  fillDisciple,
  guidanceReady,
  masterBlocker,
  lessonCostLine,
  teachBlocker,
  timeBlocker,
  lineageGiftBlocker,
} from '../../engine/systems/lineage';
import type { PersonalDiscipleState } from '../../engine/state';
import { graduateBlocker } from '../../engine/systems/ownSect';
import { PageGlyph } from '../art/Art';
import { Bar, ConfirmButton, Modal, ModifierList, PageHeader } from '../components';
import { useGame } from '../useGame';
import { useGo } from '../go';
import { cameFromFor, setCameFrom } from '../cameFrom';
import { GiftPicker } from '../GiftPicker';
import { GATHERING_BOUTS, gatheringBlocker, gatheringChance, type GatheringResult } from '../../engine/systems/discipleGathering';
import { discipleKey, isHeld } from '../../engine/systems/natures';
import { LineageFirstStep } from '../LineageFirstStep'; // the Foundations audit, 8 Dec 2026

export function LineagePage() {
  const game = useGame();
  const s = game.state;
  const [message, setMessage] = useState<string | null>(null);
  const pastMasters = !currentMaster(s) && MASTERS.every((m) => s.player.realm > m.maxRealm);

  const masterPart = (
    <>
      <h2 className="section-title">Your master</h2>
      {currentMaster(s) ? (
        <>
          <HasMaster onMessage={setMessage} />
          <MasterBond onMessage={setMessage} />
        </>
      ) : (
        <FindMaster />
      )}
    </>
  );
  const disciplePart = (
    <>
      <h2 className="section-title">Your disciples</h2>
      <Disciples onMessage={setMessage} />
    </>
  );

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="lineage" size={32} />}
        title="Master & Disciples"
        subtitle="A master gives you a shortcut you did not earn and a debt you did. Disciples cost you time and hand back understanding."
      />

      {message && (
        <section className="panel col mb-4">
          <span>{message}</span>
        </section>
      )}
      {/* The first action you qualify for, and teaching when it opens: the Foundations audit, 8 Dec 2026. */}
      <LineageFirstStep onMessage={setMessage} />

      {/* Who to see now first, the history after (the UI review, 2026-12-09): a cultivator past
          every master leads with the disciples at the door; anyone else with a master to find or
          keep. Parting lessons, what past masters left, come last. */}
      {pastMasters ? (
        <>
          {disciplePart}
          {masterPart}
        </>
      ) : (
        <>
          {masterPart}
          {disciplePart}
        </>
      )}
      {s.lineage.lessons.length > 0 && (
        <section className="panel col mt-4">
          <strong>Parting lessons</strong>
          <span className="faint text-xs">Half of what each master you graduated from gave you, kept for this life.</span>
          {partingLessonSources(s).map((src) => (
            <div key={src.source} className="col stack-1">
              <span className="text-sm">{src.source}</span>
              <ModifierList modifiers={src.modifiers} />
            </div>
          ))}
        </section>
      )}

    </div>
  );
}

function FindMaster() {
  const s = useGame().state;
  // The masters you have climbed past will never take you: they are folded, with the reason said once.
  // Eighteen cards each ending in the same refusal stood between a late cultivator and their own
  // disciples, 5,800 pixels down a phone (a review, 2026-11-28). Those still ahead of you stay in view.
  const outgrown = MASTERS.filter((m) => s.player.realm > m.maxRealm && !s.lineage.formerMasters.includes(m.id));
  const rest = MASTERS.filter((m) => !outgrown.includes(m));
  const [opened, setOpened] = useState(false);
  return (
    <>
      {rest.length > 0 && (
        <div className="grid">
          {rest.map((m) => (
            <MasterCard key={m.id} master={m} />
          ))}
        </div>
      )}
      {outgrown.length > 0 && (
        <details className={`panel venue${rest.length > 0 ? ' mt-4' : ''}`} onToggle={(e) => setOpened(e.currentTarget.open)}>
          <summary>
            <span className="venue-title">
              {outgrown.length} {outgrown.length === 1 ? 'master' : 'masters'} you have outgrown
            </span>
            <span className="faint text-xs">{masterBlocker(s, outgrown[0].id)}</span>
          </summary>
          {opened && (
            <div className="grid">
              {outgrown.map((m) => (
                <MasterCard key={m.id} master={m} quiet />
              ))}
            </div>
          )}
        </details>
      )}
    </>
  );
}

/** One master to bow to, or why not. `quiet` leaves the reason out: the fold it sits in has said it. */
function MasterCard({ master: m, quiet }: { master: (typeof MASTERS)[number]; quiet?: boolean }) {
  const game = useGame();
  const s = game.state;
  const blocked = masterBlocker(s, m.id);
  return (
    <section className={`card${blocked ? ' locked' : ''}`}>
      {/* The name, and beneath it who they are: side by side, both wrapped in a narrow card. */}
      <div>
        <strong>{m.name}</strong>
        <div className="muted text-sm"><em>{m.title}</em></div>
      </div>
      <span className="muted text-sm">{m.description}</span>
      <ModifierList modifiers={m.modifiers} />
      {m.gift && (
        <span className="muted text-sm">
          Gives you {ITEMS[m.gift]?.name ?? 'a scroll'} on the first day.
        </span>
      )}
      <span className="faint text-xs">
        Favour: {m.favour.name}. {m.favour.effect}
      </span>
      {blocked ? (
        !quiet && <span className="muted text-sm">{blocked}</span>
      ) : (
        <ConfirmButton
          className="primary"
          question={`Bow to ${m.name}? You may have only one master, and leaving them later costs ${-ABANDON_MASTER_KARMA} karma and ${-ABANDON_MASTER_DAO_HEART} Dao Heart.`}
          confirm="Bow"
          onConfirm={() => game.takeMaster(m.id)}
        >
          Ask to be taken in
        </ConfirmButton>
      )}
    </section>
  );
}

function HasMaster({ onMessage }: { onMessage: (m: string) => void }) {
  const game = useGame();
  const s = game.state;
  const m = currentMaster(s)!;
  const ready = guidanceReady(s);

  return (
    <div className="two-col">
      <section className="panel col">
        <div>
          <h2 className="h3">{m.name}</h2>
          <div className="muted text-sm"><em>{m.title}</em></div>
        </div>
        <span className="muted text-sm">{m.description}</span>
        <ModifierList modifiers={m.modifiers} />
        <div className="kv detail-3">
          <span>Guidance received</span>
          <span>{s.lineage.guidanceCount}</span>
        </div>
        <ConfirmButton
          className="danger small"
          question={`Leave ${m.name}? They will not take you back, and you lose ${-ABANDON_MASTER_KARMA} karma and ${-ABANDON_MASTER_DAO_HEART} Dao Heart.`}
          confirm="Leave"
          onConfirm={() => game.leaveMaster()}
        >
          Leave your master
        </ConfirmButton>
      </section>

      <section className="panel col">
        <h2 className="h3">Guidance</h2>
        {ready ? (
          <>
            <span className="muted text-sm">They have time for you.</span>
            <button className="primary" onClick={() => onMessage(game.askGuidance() ?? '')}>
              Ask for guidance
            </button>
          </>
        ) : (
          <span className="muted">
            Not yet. <strong>{daysUntilGuidance(s)}</strong> world days (4 minutes each) before they will sit with you again.
          </span>
        )}

        <h2 className="section-title">The favour</h2>
        <span className="muted text-sm">
          <strong>{m.favour.name}.</strong> {m.favour.description}
        </span>
        <span className="text-sm">{m.favour.effect}</span>
        {s.lineage.favourUsed ? (
          <span className="faint text-sm">
            {s.lineage.favourArmed ? 'Called in, and waiting to be spent.' : 'Already spent.'}
          </span>
        ) : (
          <ConfirmButton
            question={`Call in ${m.name}'s favour? You may do this once with each master.`}
            confirm="Call it in"
            onConfirm={() => onMessage(game.callMasterFavour() ?? '')}
          >
            Call in the favour
          </ConfirmButton>
        )}
      </section>
    </div>
  );
}

/**
 * Sparring, your master's tasks and their trial (systems/masterBond.ts). Win spars for their
 * acknowledgement, do their tasks for favour; with enough of both, their trial, and a blessing to leave on.
 */
function MasterBond({ onMessage }: { onMessage: (m: string) => void }) {
  const game = useGame();
  const s = game.state;
  const m = currentMaster(s)!;
  const me = playerDuelStats(game);
  const sparBlocked = sparBlocker(s);
  const task = s.lineage.task;
  const taskBlocked = taskBlocker(s);
  const trialBlocked = trialBlocker(s);
  return (
    <div className="two-col mt-4">
      <section className="panel col">
        <h2 className="h3">Spar</h2>
        <span className="muted text-sm">Once a world day (4 minutes). Lose, and they show you why: insight. Win, and they acknowledge you.</span>
        <DuelMatchup me={me} them={masterStats(m)} odds={masterOdds(game)} />
        <button className={sparBlocked ? 'small' : 'primary small'} disabled={!!sparBlocked} title={sparBlocked ?? undefined} onClick={() => onMessage(game.sparWithMaster()?.text ?? '')}>
          Spar with {m.name}
        </button>
        {sparBlocked && <span className="faint text-xs">{sparBlocked}</span>}
        <div className="kv text-sm">
          <span>Acknowledged</span>
          <span>
            {Math.min(s.lineage.ack, MASTER_ACK_FOR_TRIAL)} of {MASTER_ACK_FOR_TRIAL}
          </span>
          <span>Tasks done</span>
          <span>
            {Math.min(s.lineage.favourPts, MASTER_FAVOUR_FOR_TRIAL)} of {MASTER_FAVOUR_FOR_TRIAL}
          </span>
        </div>
      </section>
      <section className="panel col">
        <h2 className="h3">Their task</h2>
        {task ? (
          <>
            <span className="text-sm">{task.text}</span>
            {taskBlocked && <span className="muted text-sm">{taskBlocked}</span>}
            <button className="small" disabled={!!taskBlocked} onClick={() => onMessage(game.reportMasterTask() ?? '')}>
              Report it done
            </button>
            <span className="faint text-xs">
              {Math.max(0, task.untilDay - Math.floor(s.time.worldSec / DAY_REAL_SEC))} world days left. Done, it earns their favour, and guidance is ready again at once.
            </span>
          </>
        ) : (
          <span className="muted text-sm">Nothing set. Your master sets a task a few times a world month (2 hours).</span>
        )}
        <h2 className="section-title">The trial</h2>
        <span className="muted text-sm">
          Acknowledged {MASTER_ACK_FOR_TRIAL} times and {MASTER_FAVOUR_FOR_TRIAL} tasks done, they will fight you without holding back. Win, and you
          leave with their blessing: no karma lost, half of what they gave you kept, and free to bow to a master for the road above.
        </span>
        {!trialBlocked && <DuelMatchup me={me} them={masterStats(m, true)} odds={masterOdds(game, true)} />}
        <ConfirmButton
          className="small"
          disabled={!!trialBlocked}
          question={`Face ${m.name}'s trial? Win, and you leave as their graduate.`}
          confirm="Face the trial"
          onConfirm={() => onMessage(game.takeMasterTrial()?.text ?? '')}
        >
          Face the trial
        </ConfirmButton>
        {trialBlocked && <span className="faint text-xs">{trialBlocked}</span>}
      </section>
    </div>
  );
}

function Disciples({ onMessage }: { onMessage: (m: string) => void }) {
  const game = useGame();
  const s = game.state;
  const go = useGo();
  // Sent here to find a steward for a world (ui/cameFrom.ts): the way back is offered at the door.
  const [errand, setErrand] = useState(() => cameFromFor('lineage'));
  useEffect(() => () => setCameFrom(null), []);

  if (!canTakeDisciples(s)) {
    return (
      <section className="panel col">
        <p className="muted">
          Nobody kneels to a cultivator who is still climbing. Reach {realmTitle(TAKE_DISCIPLE_REALM)} and
          they will start finding their way to your door.
        </p>
      </section>
    );
  }

  return (
    <div className="two-col">
      <div className="col stack-4">
        {s.lineage.disciples.length === 0 && (
          <section className="panel col">
            <span className="muted">You have no disciples yet. You can take up to {MAX_DISCIPLES}.</span>
          </section>
        )}
        {s.lineage.disciples.map((d) => {
          const blocked = teachBlocker(s, d.uid);
          return (
            <section key={d.uid} className="card">
              <div className="spread">
                <strong>{d.name}</strong>
                <span className="muted text-sm">{REALMS[d.realm]?.name ?? '—'}</span>
              </div>
              <div className="kv detail-2">
                <span>Talent</span>
                <span>{ROOT_GRADES[d.grade].name}</span>
                <span>Lessons given</span>
                <span>{d.taughtCount}</span>
              </div>
              <Bar
                kind="violet"
                value={d.progress}
                max={1}
                label={`Toward ${REALMS[d.realm + 1]?.name ?? 'the next step'}`}
                ariaLabel={`${d.name} progress`}
              />
              {blocked ? (
                <span className="muted text-sm">{blocked}</span>
              ) : (
                <>
                  <button className="primary" onClick={() => onMessage(game.teachDisciple(d.uid) ?? '')}>
                    Teach {d.name}
                  </button>
                  <span className="muted text-xs">{lessonCostLine(s)}</span>
                </>
              )}
              <DiscipleExtras d={d} />
              <Closeness d={d} onMessage={onMessage} />
              <GraduateButton uid={d.uid} name={d.name} />
              <ConfirmButton
                className="small danger"
                question={`Send ${d.name} away? They will not come back.`}
                confirm="Send them away"
                onConfirm={() => game.dismissDisciple(d.uid)}
              >
                Send away
              </ConfirmButton>
            </section>
          );
        })}
      </div>

      <Gathering />

      <section className="panel col" data-focus="lineage:door">
        <h2 className="h3">At your door</h2>
        <span className="muted text-sm">
          Whoever you do not take leaves, and others come every {CANDIDATE_REFRESH_DAYS} world days.
        </span>
        {errand && (
          <div className="row wrap" style={{ gap: 6, alignItems: 'center' }}>
            <span className="text-sm">
              {s.lineage.disciples.length > 0 ? `A disciple of yours can tend ${errand.label} now.` : `Take one on, and they can tend ${errand.label}.`}
            </span>
            <button
              type="button"
              className={`small${s.lineage.disciples.length > 0 ? ' primary' : ''}`}
              onClick={() => {
                setErrand(null);
                setCameFrom(null);
                go(errand.page, errand.focus);
              }}
            >
              Back to {errand.label}
            </button>
          </div>
        )}
        {s.lineage.candidates.length === 0 && <span className="muted">Nobody today.</span>}
        {s.lineage.candidates.map((c) => (
          <div key={c.uid} className="card">
            <div className="spread">
              <strong>{c.name}</strong>
              <span className="muted text-sm">{ROOT_GRADES[c.grade].name}</span>
            </div>
            <button
              className="small"
              disabled={s.lineage.disciples.length >= MAX_DISCIPLES}
              onClick={() => game.takeDisciple(c.uid)}
            >
              Take {c.name} on
            </button>
          </div>
        ))}
        {s.lineage.disciples.length >= MAX_DISCIPLES && (
          <span className="muted text-sm">You have {MAX_DISCIPLES} disciples, the most you can teach.</span>
        )}
      </section>
    </div>
  );
}

/**
 * How close a disciple has grown, and what it opens: an afternoon together, a place at your side in
 * a fight, and their story a chapter at a time (data/discipleStories.ts). A player asked for it.
 */
/** The Gathering of Young Talents (systems/discipleGathering.ts): your disciples against the old sects'. */
function Gathering() {
  const game = useGame();
  const s = game.state;
  const [results, setResults] = useState<GatheringResult[] | null>(null);
  if (!s.lineage.disciples.length) return null;
  const blocked = gatheringBlocker(s);
  const name = (uid: number) => s.lineage.disciples.find((d) => d.uid === uid)?.name ?? 'Your disciple';
  return (
    <section className="panel col">
      <h2 className="h3">The Gathering of Young Talents</h2>
      <span className="muted text-sm">
        Once a world month the six old sects send their most promising disciples to test each other, and a master may send theirs. Each of yours fights up to{' '}
        {GATHERING_BOUTS} young talents of their own realm, stopping at the first loss. Every win moves their cultivation on and brings them closer to you. Win all three, and
        the elders send you spirit stones.
      </span>
      <div className="kv">
        {s.lineage.disciples.map((d) => (
          <Fragment key={d.uid}>
            <span>{d.name}</span>
            <span className="muted">{isHeld(s, discipleKey(d.uid)) ? 'Held back: stays home' : `${chancePct(gatheringChance(d))} a bout`}</span>
          </Fragment>
        ))}
      </div>
      {blocked ? (
        <span className="muted text-sm">{blocked}</span>
      ) : (
        <button className="small" style={{ alignSelf: 'flex-start' }} onClick={() => setResults(game.sendToGathering())}>
          Send them
        </button>
      )}
      {results && (
        <div className="col stack-1" aria-live="polite">
          {results.map((r) => (
            <span key={r.uid} className="text-sm">
              {name(r.uid)}: {r.bouts.map((b) => `${b.won ? 'beat' : 'lost to'} a disciple of the ${b.sect}`).join(', then ')}.
              {r.stones > 0 && <span> {fmt(r.stones)} spirit stones in gifts.</span>}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}

function Closeness({ d, onMessage }: { d: PersonalDiscipleState; onMessage: (m: string) => void }) {
  const game = useGame();
  const s = game.state;
  const [reading, setReading] = useState(false);
  const tier = discipleTier(d);
  const next = DISCIPLE_TIERS[tier + 1];
  const busy = timeBlocker(s, d.uid, Date.now());
  const sideBlocked = atSideBlocker(s, d.uid);
  const atSide = s.lineage.atSide === d.uid && !sideBlocked;
  const chapter = chapterWaiting(d);
  const bg = discipleBackground(d);

  return (
    <div className="col" style={{ gap: 6, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
      <Bar
        kind="gold"
        value={d.closeness}
        max={100}
        label={`${DISCIPLE_TIERS[tier].name} · ${Math.floor(d.closeness)}/100`}
        ariaLabel={`Closeness with ${d.name}`}
      />
      {next && (
        <span className="faint text-xs detail-2">
          At {next.min}, {next.name.toLowerCase()}: {next.opens}
        </span>
      )}
      <div className="row wrap" style={{ gap: 6 }}>
        <button className="small" disabled={!!busy} title={busy ?? undefined} onClick={() => onMessage(game.spendTimeWithDisciple(d.uid) ?? '')}>
          Spend the afternoon together
        </button>
        <GiftPicker who={d.name} blocker={(id) => lineageGiftBlocker(s, d.uid, id, Date.now())} onGive={(id) => game.giveToLineageDisciple(d.uid, id)} />
        {sideBlocked ? null : atSide ? (
          <button className="small" aria-pressed onClick={() => game.setDiscipleAtSide(null)}>
            ⚔️ At your side
          </button>
        ) : (
          <button className="small" aria-pressed={false} onClick={() => game.setDiscipleAtSide(d.uid)}>
            Bring to your fights
          </button>
        )}
      </div>
      {busy && <span className="faint text-xs">{busy}</span>}
      {sideBlocked && <span className="faint text-xs detail-2">{sideBlocked}</span>}
      {/* Kept out of orders given to every disciple, such as the Gathering (roadmap stage 60). */}
      <label className="row text-sm" style={{ gap: 6 }}>
        <input type="checkbox" checked={isHeld(s, discipleKey(d.uid))} onChange={(e) => game.holdBack(discipleKey(d.uid), e.target.checked)} />
        Hold {d.name} back from orders to all your disciples
      </label>
      {chapter !== null && (
        <button className="small" onClick={() => setReading(true)}>
          📜 {d.name} has something to tell you
        </button>
      )}
      {d.read > 0 && (
        <details className="detail-2">
          <summary className="text-sm">
            {bg.title} ({d.read} of 4)
          </summary>
          <div className="col" style={{ gap: 6 }}>
            {bg.chapters.slice(0, d.read).map((text, i) => (
              <p key={i} className="text-sm" style={{ margin: 0 }}>
                {fillDisciple(s, d, text)}
              </p>
            ))}
            {d.choice && (
              <p className="text-sm muted" style={{ margin: 0 }}>
                {fillDisciple(s, d, bg.choices.find((c) => c.id === d.choice)?.result ?? '')}
              </p>
            )}
          </div>
        </details>
      )}
      {reading && <StoryChapter d={d} onClose={() => setReading(false)} />}
    </div>
  );
}

/** One chapter of a disciple's story, read in a window. The last one asks you to choose. */
function StoryChapter({ d, onClose }: { d: PersonalDiscipleState; onClose: () => void }) {
  const game = useGame();
  const s = game.state;
  const bg = discipleBackground(d);
  const [chapter] = useState(() => chapterWaiting(d));
  const [result, setResult] = useState<string | null>(null);
  if (chapter === null) return null;
  const text = fillDisciple(s, d, bg.chapters[chapter]);
  const last = chapter === 3;

  return (
    <Modal title={`${d.name}: ${bg.title}`} onClose={onClose}>
      <div className="col" style={{ gap: 10 }}>
        <span className="faint text-xs">Chapter {chapter + 1} of 4</span>
        <p style={{ margin: 0, lineHeight: 1.6 }}>{text}</p>
        {result && <p className="jade" style={{ margin: 0, lineHeight: 1.6 }}>{result}</p>}
        {last && !result ? (
          <div className="col" style={{ gap: 6 }}>
            {bg.choices.map((c) => (
              <button key={c.id} onClick={() => setResult(game.readDiscipleChapter(d.uid, c.id))}>
                {fillDisciple(s, d, c.label)}
              </button>
            ))}
          </div>
        ) : (
          <button
            className="primary"
            onClick={() => {
              if (!last) game.readDiscipleChapter(d.uid);
              onClose();
            }}
          >
            Continue
          </button>
        )}
      </div>
    </Modal>
  );
}

/**
 * Sending a disciple to the sect you founded (systems/ownSect.ts). Shown once it means something:
 * after they have broken through under you, or once you have a sect for them to join.
 */
function GraduateButton({ uid, name }: { uid: number; name: string }) {
  const game = useGame();
  const s = game.state;
  const d = s.lineage.disciples.find((x) => x.uid === uid);
  if (!d || (!s.ownSect.founded && d.realm < GRADUATE_MIN_REALM)) return null;
  const blocked = graduateBlocker(s, uid);
  if (blocked) return <span className="muted text-sm">{blocked}</span>;
  return (
    <ConfirmButton
      className="small"
      question={`Send ${name} to ${s.ownSect.name}? They join it as one of its disciples, loyal and as far along as you taught them, and their place at your side opens for someone new.`}
      confirm="Send them to the sect"
      onConfirm={() => game.graduateDisciple(uid)}
    >
      Send to {s.ownSect.name}
    </ConfirmButton>
  );
}
