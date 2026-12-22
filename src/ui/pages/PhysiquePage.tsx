import { chancePct } from '../oddsText';
import { KeepUpSeat } from '../KeepUp';
import { PATHS } from '../../data/combat';
import { BODY_METHOD_BY, PATH_METHOD_OFF_PATH, PATH_METHODS } from '../../data/bodyMethods';
import { methodSource, modifierChange } from '../MethodSource';
import { bodyMethodModifiers, bodyMethodModifiersFor, knownBodyMethods, methodName } from '../../engine/systems/soul';
import { haveForCost } from '../../engine/systems/inventory';
import { ITEMS } from '../../data/items';
import {
  ACQUIRED_BY_ID,
  ACQUIRED_PHYSIQUES,
  BODY_SLOTS_MAX,
  ELEMENT_PHYSIQUES,
  FUSE_GRADE,
  gradeRealm,
  PHYSIQUE_STAGE_NAMES,
  ROOT_AWAKENINGS,
  awakeningChance,
  STAGE_BONUS_FRACTION,
  TEMPER_HP_DRAIN_PCT,
  TEMPER_MIN_HP_PCT,
  TEMPER_SESSION_SEC,
  VARIANT_VIA_BASE,
  type AcquiredPhysiqueDef,
  FUSED_BODIES,
  FUSED_BY_ID,
  PHYSIQUE_TOP,
  SPEC_MAX,
  SPEC_STEP,
  LAID_DOWN_START,
} from '../../data/physiques';
import { HEAVEN_RANK, PHYSIQUE_RANKS, RANKED_BY_ID, rankDef, TOP_RANK, isHeavenJealous } from '../../data/physiqueRanks';
import { REALMS, realmTitle } from '../../data/realms';
import { INNATE_TALENT_MULT } from '../../data/cycles';
import { ELEMENT_INFO } from '../../data/roots';
import { SECRET_BODIES, SECRET_BODY_BY_ID } from '../../data/secretBodies';
import { deedProgress, earnedSecretBodies, isFallen } from '../../engine/systems/secretBodies';
import {
  affinity,
  affinityNote,
  beginBlocker,
  bodyOf,
  canTemper,
  knowsMethod,
  progressOf,
  progressPerSession,
  progressTarget,
  fuseBlocker,
  fusePreview,
  fuseChanges,
  fusedModifierSource,
  fusedGradeOf,
  isFusedFocus,
  NEXT_IN_ORDER,
  sessionCost,
  sessionsCovered,
  slotCount,
  slotsUsed,
  trialPreview,
  expectedTries,
  specPreview,
} from '../../engine/systems/physique';
import {
  ascentPreview,
  ascentTarget,
  bornGenius,
  catchingUp,
  CORE_BODY,
  currentBody,
  fitsYou,
  nextRankChoices,
  requirementText,
  OUTGROWN_KEEPS,
  outgrownModifierSource,
} from '../../engine/systems/ascent';
import { effectiveLuck } from '../../engine/systems/luck';
import type { GameState } from '../../engine/state';
import { Bar, ConfirmButton, ItemQty, ModifierList, PageHeader, PageTabs } from '../components';
import { usePageTab } from '../usePageTab';
import { describeModifier, duration, fmtInt, pct } from '../format';
import { useGame } from '../useGame';
import { RoadSwitch } from '../RoadSwitch';
import { PageGlyph } from '../art/Art';
import { BloodlineTab, BodyRoadTab } from './BodyRoad';
import { TemperFood } from './TemperFood';
import { roadOpen, roadRealmDef, traitBloodline } from '../../engine/systems/bodyRoad';
import { bodyOutlook } from '../../engine/systems/roadOutlook';
import { atUnity } from '../../engine/systems/daoAbilities';

/**
 * Physiques: your own body, which climbs thirteen ranks (data/physiqueRanks.ts), and the bodies you
 * forge beside it (data/physiques.ts).
 *
 * You carry several forged bodies at once, a slot for every major realm, and temper one body at a
 * time, your own among them. The element bodies come with your spirit root; the others are methods
 * found in the world.
 */
const PHYSIQUE_TAB_IDS = ['body', 'road', 'bloodline', 'forged'] as const;
const PHYSIQUE_TABS = [
  ['body', 'Your body'],
  ['road', 'Body Road'],
  ['bloodline', 'Bloodlines'],
  ['forged', 'Forged bodies'],
] as const;

/**
 * Bodies nobody is born with (roadmap stage 54): each deed and how far along it is, counted across
 * every life, and the ones earned, which a new life may be born with. Shown from a second life, or
 * once one is earned, so a first life is not handed a list of goals it cannot use yet.
 */
function SecretBodiesPanel() {
  const s = useGame().state;
  const earned = earnedSecretBodies(s);
  if (s.legacy.lives === 0 && earned.length === 0) return null;
  return (
    <section className="panel col" aria-labelledby="secret-bodies">
      <div className="spread wrap">
        <h2 className="h3" id="secret-bodies">Bodies nobody is born with</h2>
        <span className="text-sm">
          {earned.length} of {SECRET_BODIES.length} earned
        </span>
      </div>
      <div className="faint text-xs detail-2">Each is earned once, by a deed counted across all your lives. From then on, any new life may be born with it in place of heaven’s roll.</div>
      <ul className="plain-list col stack-2">
        {SECRET_BODIES.map((b) => {
          const got = earned.includes(b.id);
          const d = deedProgress(s, b.id);
          return (
            <li key={b.id} className="col stack-1">
              <div className="spread wrap">
                <strong className="text-sm">
                  {b.icon} {b.name}
                </strong>
                <span className={got ? 'jade text-xs' : 'text-xs'}>{got ? '✓ Earned' : `${fmtInt(Math.min(d.have, d.need))} / ${fmtInt(d.need)}`}</span>
              </div>
              <div className="muted text-xs">
                {b.deed}
                {!got && d.also ? ` Still needs ${d.also}.` : ''}
              </div>
              <div className="faint text-xs detail-2">{b.description}</div>
              {/* At every detail level: a cost, deadline or result is never hidden (the Foundations audit, 8 Dec 2026). */}
              {b.fallen && <div className="faint text-xs">It must be kept: {b.fallen.when} it falls, and gives less until you clean your karma.</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function PhysiquePage() {
  const game = useGame();
  const [chosen, setTab] = usePageTab('physique', PHYSIQUE_TAB_IDS, 'body');
  // The Body Road shows once your qi realm reaches its first realm's (data/bodyRoad.ts).
  const road = roadOpen(game.state);
  // Bloodlines show once the road is walked toward Blood Refining, or a bloodline is already in you.
  const blood = road && (game.state.bodyRoad.realm >= 4 || !!traitBloodline(game.state) || !!game.state.legacy.bodyRoad?.bloodline);
  const tab = (chosen === 'road' && !road) || (chosen === 'bloodline' && !blood) ? 'body' : chosen;
  return (
    <div>
      {/* Qi, Body and Soul, one press from each other, first on all three pages (ui/RoadSwitch.tsx). */}
      <RoadSwitch here="body" />
      <PageHeader
        icon={<PageGlyph name="physique" size={32} />}
        title="Physiques"
        subtitle={
          road
            ? 'Your body is the physique you were born with, climbing thirteen ranks. The Body Road is how deeply it is tempered. Forged bodies are more physiques carried beside it.'
            : 'Your body climbs from Mortal to Transcendent. The bodies you forge are carried beside it.'
        }
      />

      <PageTabs label="Physique" tabs={PHYSIQUE_TABS.filter(([id]) => (id !== 'road' || road) && (id !== 'bloodline' || blood))} value={tab} onChange={setTab} />

      {tab === 'road' && <BodyRoadTab onBody={() => setTab('body')} />}
      {tab === 'bloodline' && <BloodlineTab />}

      {tab === 'body' && (
        <div className="col stack-4">
          {road && <BodyRoadPointer onOpen={() => setTab('road')} />}
          <TemperFood />
          <OwnBodyPanel />
          <SecretBodiesPanel />
          <BodyMethodPanel />
        </div>
      )}

      {tab === 'forged' && (
        <div className="two-col">
          <div className="col stack-4">
            <TemperFood />
            <BodiesPanel />
          </div>

          <MethodsPanel />
        </div>
      )}
    </div>
  );
}

/**
 * Where training the body happens, said first on Your body (the UI review, 2026-12-09): the rank and
 * physique below are what you are; the Body Road is what you train, so its state and the press that
 * opens it lead the tab.
 */
function BodyRoadPointer({ onOpen }: { onOpen: () => void }) {
  const game = useGame();
  const s = game.state;
  const outlook = bodyOutlook(game);
  const reached = roadRealmDef(s);
  const tempering = s.action?.type === 'temper';
  return (
    <section className="panel spread wrap" aria-label="Training your body" style={{ gap: 'var(--space-2)' }}>
      <span className="text-sm">
        <span className="muted">Body Road: </span>
        {outlook ? outlook.training : (reached?.name ?? 'not yet begun')}
        {tempering ? <span className="jade"> · tempering now</span> : outlook ? <span className="faint"> · the next stage is trained there</span> : null}
      </span>
      <button className={tempering ? 'small' : 'small primary'} onClick={onOpen}>
        Open Body Road
      </button>
    </section>
  );
}

/** How long tempering still has to run before the trial, at what a session gives now. */
function timeToTrial(game: ReturnType<typeof useGame>, id: string): number {
  const s = game.state;
  const left = Math.max(0, progressTarget(s, id) - progressOf(s, id));
  return Math.ceil(left / progressPerSession(game)) * TEMPER_SESSION_SEC;
}

function TemperOutlook({ id }: { id: string }) {
  const game = useGame();
  const s = game.state;
  const left = timeToTrial(game, id);
  if (left <= 0) return null;
  const sessions = left / TEMPER_SESSION_SEC;
  const covered = sessionsCovered(s, id);
  const missing = sessionCost(s, id).filter((m) => haveForCost(s, m.itemId) < m.qty);
  const resting = s.action?.type === 'temper' && s.action.resting && s.physique.focus === id;
  return (
    <div className="text-xs">
      <span className="muted">About {duration(left)} of tempering to the trial</span>
      {Number.isFinite(covered) &&
        (missing.length ? (
          <span className="warning-text"> · missing {missing.map((m) => ITEMS[m.itemId].name).join(', ')}</span>
        ) : covered < sessions ? (
          <span className="warning-text"> · materials for {covered} sessions ({duration(covered * TEMPER_SESSION_SEC)})</span>
        ) : (
          <span className="faint"> · materials for all of it</span>
        ))}
      {resting && <span className="warning-text"> · resting to recover, then it goes on</span>}
    </div>
  );
}

/**
 * Your own body: its rank and physique, the ladder of ranks, and the climb to the next: a physique
 * to choose among those that fit you, tempering, and the trial.
 */
function OwnBodyPanel() {
  const s = useGame().state;
  const body = currentBody(s);
  const rank = rankDef(body.rank);
  return (
    <section className="panel col own-body" aria-labelledby="own-body">
      <div className="spread wrap">
        <h2 className="h3" id="own-body">Your Body</h2>
        <span className="text-sm">
          Rank {body.rank} · {rank.name}{' '}
          <span className="han" aria-hidden="true">
            {rank.han}
          </span>
        </span>
      </div>
      <RankLadder current={body.rank} />
      <CurrentBodyCard />
      <OutgrownBodies />
      <Awakening />
      {s.player.sleepingBody && <div className="muted text-xs">Something sleeps in your blood. It may wake at death’s door, in a tribulation or at a great breakthrough.</div>}
      {body.rank < TOP_RANK ? <NextRank /> : <div className="gold">Your body has reached the last rank there is.</div>}
    </section>
  );
}

/** The thirteen ranks, yours marked and those passed. */
function RankLadder({ current }: { current: number }) {
  return (
    <ul className="rank-ladder" aria-label="The ranks of the body">
      {PHYSIQUE_RANKS.map((r) => (
        <li
          key={r.rank}
          className={r.rank === current ? 'current' : r.rank < current ? 'passed' : ''}
          title={`${r.rank} · ${r.name}${r.rank > 1 ? `, from ${realmTitle(r.realmReq)}` : ''}`}
          aria-label={`Rank ${r.rank}, ${r.name}${r.rank === current ? ', yours' : r.rank < current ? ', passed' : ''}`}
        >
          {r.rank}
        </li>
      ))}
    </ul>
  );
}

/** What the bodies climbed past still give (Aaru): a share of each gift, kept for this life. */
function OutgrownBodies() {
  const s = useGame().state;
  const kept = outgrownModifierSource(s);
  if (!kept) return null;
  return (
    <div className="card">
      <strong>Bodies outgrown</strong>
      <div className="muted text-sm">Each body you climbed past this life still gives {Math.round(OUTGROWN_KEEPS * 100)}% of its gift. Its price went with it.</div>
      <ModifierList modifiers={kept.modifiers} />
    </div>
  );
}

/** The body you have now: its gift, its price or fall, and what it counts as. */
function CurrentBodyCard() {
  const s = useGame().state;
  const body = currentBody(s);
  const fallen = isFallen(s) ? SECRET_BODY_BY_ID[body.id]?.fallen : undefined;
  return (
    <div className="card">
      <strong>
        {body.icon} {body.name}
      </strong>
      <div className="muted text-sm">{body.description}</div>
      {body.price && (
        <div className="warning-text text-sm">
          <strong>The price:</strong> {body.price} It goes with this body when you climb past the Heaven rank.
        </div>
      )}
      {fallen && (
        <div className="warning-text text-sm">
          <strong>Fallen:</strong> {fallen.description}
        </div>
      )}
      {isHeavenJealous(body) && <HeavenJealous />}
      {body.modifiers.length ? <ModifierList modifiers={body.modifiers} /> : <div className="faint text-xs">No bonus at all: a body as heaven makes most of them.</div>}
      <div className="faint text-xs detail-2">{rankDef(body.rank).trait}</div>
      {bornGenius(s) && <div className="faint text-xs">Born or awakened of heaven: counts as genius talent, ×{INNATE_TALENT_MULT} when breaching Heavenly Gates.</div>}
    </div>
  );
}

/** The next rank: the physiques to rise into, the tempering toward the one chosen, and its trial. */
function NextRank() {
  const game = useGame();
  const s = game.state;
  const next = rankDef(currentBody(s).rank + 1);
  const target = ascentTarget(s);
  const preview = ascentPreview(game);
  return (
    <div className="col stack-2">
      <h2 className="section-title">
        Rise to {next.name}{' '}
        <span className="faint text-xs">
          trial at {realmTitle(next.realmReq)} · {chancePct(preview.chance)}
        </span>
      </h2>
      <div className="faint text-xs detail-2">{next.trait}</div>
      {catchingUp(s) && (
        <div className="muted text-xs">
          Your realm is already past this rank, so your body only catches up: a quarter of the tempering, no materials, and a trial that cannot fail.
        </div>
      )}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))' }}>
        {nextRankChoices(s).map((d) => (
          <RankChoice key={d.id} d={d} chosen={target?.id === d.id} />
        ))}
      </div>
      {target ? <AscentTempering targetName={target.name} rankName={next.name} /> : <div className="faint text-xs">Choose one of the physiques that fits you to begin tempering toward it.</div>}
    </div>
  );
}

/** One physique of the next rank: what it gives, and rising into it, or what it needs. */
function RankChoice({ d, chosen }: { d: ReturnType<typeof nextRankChoices>[number]; chosen: boolean }) {
  const game = useGame();
  const open = fitsYou(game.state, d);
  return (
    <div className={`card ${chosen ? 'active' : ''} ${open ? '' : 'locked'}`}>
      <div className="spread wrap">
        <strong>
          {d.icon} {d.name}
        </strong>
        {chosen && <span className="muted text-xs">Chosen</span>}
      </div>
      <div className="muted text-xs">{d.description}</div>
      {isHeavenJealous(d) && <HeavenJealous />}
      <ModifierList modifiers={d.modifiers} />
      {!open && <span className="faint text-xs">Needs {d.requires.map(requirementText).join(', or ')}.</span>}
      {open && !chosen && (
        <button className="small" onClick={() => game.chooseAscent(d.id)}>
          Rise into this
        </button>
      )}
    </div>
  );
}

/** Tempering your own body toward the physique chosen, and the trial once it is ready. */
function AscentTempering({ targetName, rankName }: { targetName: string; rankName: string }) {
  const game = useGame();
  const s = game.state;
  const tempering = s.physique.focus === CORE_BODY && s.action?.type === 'temper';
  const check = canTemper(game, CORE_BODY);
  const goal = progressTarget(s, CORE_BODY);
  const progress = s.physique.ascent.progress;
  const ready = progress >= goal;
  return (
    <>
      <Bar kind="violet" tall value={progress} max={goal} label={`Tempering toward the ${targetName}: ${progress.toFixed(1)} / ${goal}`} />
      {tempering && s.action?.type === 'temper' && <Bar value={s.action.progressSec} max={TEMPER_SESSION_SEC} />}
      <TemperOutlook id={CORE_BODY} />
      <KeepUpSeat when="temper" />
      {!ready && (
        <div className="row wrap">
          <button className={tempering ? 'danger' : 'primary'} disabled={!tempering && !check.ok} onClick={() => (tempering ? game.stopAction() : game.temper(CORE_BODY))}>
            {/* Plain words for what the button does (the Foundations audit, 8 Dec 2026). */}
            {tempering ? 'Stop tempering' : 'Train your birth body'}
          </button>
          {!check.ok && !tempering && <span className="warning-text text-sm">{check.reason}</span>}
        </div>
      )}
      <div className="faint text-xs detail-2">
        Your own body spends nothing to temper, only time and vitality: {TEMPER_HP_DRAIN_PCT}% a session, resting below {TEMPER_MIN_HP_PCT}%. The trial asks for its materials.
      </div>
      {ready && <AscentTrial targetName={targetName} rankName={rankName} />}
    </>
  );
}

/** The trial into the next rank: its chance, what it spends, and the button. */
function AscentTrial({ targetName, rankName }: { targetName: string; rankName: string }) {
  const game = useGame();
  const preview = ascentPreview(game);
  return (
    <div className="card" style={{ background: 'var(--bg-2)' }}>
      <div className="spread">
        <strong>
          Trial into the {rankName} rank: the {targetName}
        </strong>
        <strong>{chancePct(preview.chance)}</strong>
      </div>
      {preview.cost.length > 0 && (
        <div className="text-sm">
          <span className="faint">Spends, kept or not: </span>
          {preview.cost.map((c) => (
            <ItemQty key={c.itemId} itemId={c.itemId} qty={c.qty} have={c.have} />
          ))}
        </div>
      )}
      <div className="faint text-xs">Requires {realmTitle(preview.realmReq)}. Luck and Dao Heart shift the odds. Failure unravels half the tempering{atUnity(game.state, 'strength') ? '. The Unbroken Vessel: it leaves no injury.' : ' and leaves Tempering Backlash for 30 minutes.'}</div>
      {preview.reason && <div className="warning-text text-sm">{preview.reason}</div>}
      <button className="primary" disabled={!preview.ready} onClick={() => game.attemptAscent()}>
        Face the trial: raise your birth body
      </button>
    </div>
  );
}

/**
 * Below the Heaven rank, a tribulation can still awaken a body heaven gives (data/physiques.ts,
 * ROOT_AWAKENINGS): the ones your root could, and the chance each bolt you stand through.
 */
function Awakening() {
  const game = useGame();
  const s = game.state;
  if (currentBody(s).rank >= HEAVEN_RANK) return null;
  const roots = new Set(s.player.root.elements.map((e) => e.element as string));
  const open = ROOT_AWAKENINGS.filter((a) => a.requires.every((el) => roots.has(el)));
  if (!open.length) return null;
  const luck = effectiveLuck(s, game.mods());
  return (
    <div className="faint text-xs">
      Heaven may yet wake a body in you: surviving a tribulation, each bolt is a chance of{' '}
      {open.map((a, i) => (
        <span key={a.physiqueId}>
          {i > 0 && (i === open.length - 1 ? ' or ' : ', ')}
          the {RANKED_BY_ID[a.physiqueId]?.name ?? a.physiqueId} ({pct(awakeningChance(a.chance, luck))})
        </span>
      ))}
      , straight to the Heaven rank.
    </div>
  );
}

/** The next realm at which another body slot opens, or null at the most there are. */
function nextSlotRealm(s: GameState): number | null {
  const slots = slotCount(s);
  if (slots >= BODY_SLOTS_MAX) return null;
  return Math.min(REALMS.length - 1, slots + 1);
}

function BodiesPanel() {
  const game = useGame();
  const s = game.state;
  const slots = slotCount(s);
  const used = slotsUsed(s);
  const empty = Math.max(0, slots - used);
  const next = nextSlotRealm(s);
  return (
    <section className="panel col">
      <div className="spread wrap">
        <h2 className="h3">Bodies You Carry</h2>
        <span className="muted text-sm">
          {used} of {slots} {slots === 1 ? 'slot' : 'slots'}
        </span>
      </div>
      <div className="faint text-sm detail-2">
        A slot for every major realm, {BODY_SLOTS_MAX} at most. Temper one body at a time, your own among them; each keeps its own progress and its own trials.
      </div>
      <NextBodyChoice />
      <FusedPanel />
      {s.physique.bodies.map((b) => (
        <BodyCard key={b.id} id={b.id} />
      ))}
      {Array.from({ length: empty }, (_, i) => (
        <div key={`empty-${i}`} className="card locked">
          <span className="muted">An empty slot. Begin a body from the forging methods on this page.</span>
        </div>
      ))}
      {next !== null && <div className="faint text-xs">Another slot opens at {realmTitle(next)}.</div>}
    </section>
  );
}

/** The body tempering moves on to when the one in focus is ready for its trial or out of materials. */
function NextBodyChoice() {
  const game = useGame();
  const s = game.state;
  const options = [
    { id: CORE_BODY, label: 'Your own body' },
    ...(s.physique.fused && fusedGradeOf(s) < PHYSIQUE_TOP ? [{ id: s.physique.fused, label: `The ${FUSED_BY_ID[s.physique.fused].name}` }] : []),
    ...s.physique.bodies.filter((b) => b.stage < PHYSIQUE_TOP).map((b) => ({ id: b.id, label: `The ${ACQUIRED_BY_ID[b.id].name}` })),
  ];
  return (
    <label className="col stack-1">
      <span className="faint text-xs">When the body you temper is ready for its trial, or runs out of materials</span>
      <select value={s.physique.next ?? ''} onChange={(e) => game.setNextBody(e.target.value || null)}>
        <option value="">Stop and wait for you</option>
        <option value={NEXT_IN_ORDER}>Then temper: the next in order</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            Then temper: {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function BodyCard({ id }: { id: string }) {
  const game = useGame();
  const s = game.state;
  const b = bodyOf(s, id);
  const def = ACQUIRED_BY_ID[id];
  if (!b || !def) return null;
  const aff = affinity(s, def);
  const done = b.stage >= PHYSIQUE_TOP;
  return (
    <div className={`card body-card ${s.physique.focus === id ? 'active' : ''}`}>
      <div className="spread wrap">
        <strong>
          {def.icon} {def.name}
          {def.han && (
            <span className="han faint body-han" aria-hidden="true">
              {' '}
              {def.han}
            </span>
          )}
        </strong>
        <span className="muted text-sm">{PHYSIQUE_STAGE_NAMES[b.stage]}</span>
      </div>
      {aff < 1 && <div className="warning-text text-xs">{affinityNote(s, def)}</div>}
      <div className="phase-steps" aria-label={`${PHYSIQUE_STAGE_NAMES[b.stage]} of ${PHYSIQUE_STAGE_NAMES[PHYSIQUE_TOP]}`}>
        {PHYSIQUE_STAGE_NAMES.slice(1).map((name, i) => (
          <span key={name} title={name} className={b.stage === i + 1 ? 'active' : ''} style={b.stage > i ? { color: 'var(--gold)', borderColor: 'var(--gold)' } : undefined}>
            {i + 1}
          </span>
        ))}
      </div>

      {b.stage > 0 && (
        <>
          <div className="faint text-xs">Now giving ({Math.round(STAGE_BONUS_FRACTION[b.stage] * aff * 100)}% of full):</div>
          <ModifierList modifiers={def.fullModifiers.map((m) => ({ key: m.key, value: m.value * STAGE_BONUS_FRACTION[b.stage] * aff }))} />
        </>
      )}

      {!done && <BodyTempering id={id} />}
      {done && <div className="gold">{PHYSIQUE_STAGE_NAMES[PHYSIQUE_TOP]}. This body has been wholly reforged.</div>}
      {done && <BeyondGradeSix id={id} />}
      <ConfirmButton
        className="small danger"
        question={`Abandon the ${def.name}? Everything tempered into it fades, and its slot is free.`}
        confirm="Abandon it"
        onConfirm={() => game.abandonBody(id)}
      >
        Abandon this forged body
      </ConfirmButton>
    </div>
  );
}

/** Tempering a forged body toward its next grade: the bar, the session's cost, the button, and the trial. */
function BodyTempering({ id }: { id: string }) {
  const game = useGame();
  const s = game.state;
  if (!bodyOf(s, id) && !isFusedFocus(s, id)) return null;
  const progress = progressOf(s, id);
  const tempering = s.physique.focus === id && s.action?.type === 'temper';
  const target = progressTarget(s, id);
  const check = canTemper(game, id);
  const ready = progress >= target;
  return (
    <>
      <Bar kind="violet" tall value={progress} max={target} label={`Tempering ${progress.toFixed(1)} / ${target}`} />
      {tempering && s.action?.type === 'temper' && <Bar value={s.action.progressSec} max={TEMPER_SESSION_SEC} />}
      <div className="text-sm">
        <span className="faint">Each {TEMPER_SESSION_SEC}s session: </span>
        {sessionCost(s, id).map((m) => (
          <ItemQty key={m.itemId} itemId={m.itemId} qty={m.qty} have={haveForCost(s, m.itemId)} />
        ))}
      </div>
      <TemperOutlook id={id} />
      <div className="faint text-xs detail-2">
        +{progressPerSession(game).toFixed(2)} progress per session (realm and Body path level) · drains {TEMPER_HP_DRAIN_PCT}% vitality · rests below {TEMPER_MIN_HP_PCT}% and goes on
      </div>
      <div className="row wrap">
        <button className={tempering ? 'danger' : ready ? '' : 'primary'} disabled={!tempering && !check.ok} onClick={() => (tempering ? game.stopAction() : game.temper(id))}>
          {/* Plain words for what the button does (the Foundations audit, 8 Dec 2026). */}
          {tempering ? 'Stop tempering' : isFusedFocus(s, id) ? 'Train your fused body' : 'Train this forged body'}
        </button>
        {!check.ok && !tempering && <span className="warning-text text-sm">{check.reason}</span>}
      </div>
      {ready && <BodyTrial id={id} />}
    </>
  );
}

/** A forged body's trial into its next grade: the chance, what it spends, what it gives, and the button. */
function BodyTrial({ id }: { id: string }) {
  const game = useGame();
  const s = game.state;
  const b = bodyOf(s, id);
  const def = ACQUIRED_BY_ID[id];
  const fusedDef = isFusedFocus(s, id) ? FUSED_BY_ID[id] : null;
  if (!fusedDef && (!b || !def)) return null;
  // A fused body is as strong as the lesser of its halves takes to your root.
  const aff = fusedDef ? Math.min(...fusedDef.parents.map((p) => affinity(s, ACQUIRED_BY_ID[p]))) : affinity(s, def);
  const stage = fusedDef ? fusedGradeOf(s) : b!.stage;
  const trial = trialPreview(game, id);
  const fails = (fusedDef ? s.physique.fusedFails : b!.fails) ?? 0;
  return (
    <div className="card" style={{ background: 'var(--bg-2)' }}>
      <div className="spread">
        <strong>Tempering Trial → {PHYSIQUE_STAGE_NAMES[stage + 1]}</strong>
        <strong>{chancePct(trial.chance)}</strong>
      </div>
      {trial.cost.length > 0 && (
        <div className="text-sm">
          <span className="faint">Spends, kept or not: </span>
          {trial.cost.map((c) => (
            <ItemQty key={c.itemId} itemId={c.itemId} qty={c.qty} have={c.have} />
          ))}
        </div>
      )}
      <div className="faint text-xs">
        Requires {realmTitle(trial.realmReq)}. Luck and Dao Heart shift the odds. About {expectedTries(trial.chance, stage).toFixed(1)} tries
        {stage >= 3 ? ', each failure steadying the next (+5%, up to +20%)' : ''}.
        {fails > 0 ? ` ${fails} failed so far at this grade: +${Math.round(Math.min(0.2, fails * 0.05) * 100)}% now.` : ''}
      </div>
      <div className="faint text-xs">
        If it holds: {PHYSIQUE_STAGE_NAMES[stage + 1]}, {Math.round(STAGE_BONUS_FRACTION[stage + 1] * aff * 100)}% of the body&rsquo;s full bonuses
        (from {Math.round(STAGE_BONUS_FRACTION[stage] * aff * 100)}%).
      </div>
      {trial.reason && <div className="warning-text text-sm">{trial.reason}</div>}
      <button className="primary" disabled={!trial.ready} onClick={() => game.attemptTrial(id)}>
        Face the trial: raise this body a grade
      </button>
      <div className="faint text-xs">Failure unravels {stage >= 3 ? 'a quarter' : 'half'} of your progress{atUnity(game.state, 'strength') ? '. The Unbroken Vessel: it leaves no injury.' : ' and inflicts Tempering Backlash for 30 minutes.'}</div>
    </div>
  );
}

function MethodsPanel() {
  const s = useGame().state;
  return (
    <section className="panel col">
      <h2 className="h3">Forging Methods</h2>
      <h2 className="section-title" style={{ marginTop: 4 }}>
        Element bodies
      </h2>
      <div className="faint text-sm detail-2">
        Known to anyone whose spirit root holds the element. Thunder, Ice and Wind are also open through Metal, Water and Wood, at{' '}
        {Math.round(VARIANT_VIA_BASE * 100)}% of their strength. Each gives about half what the innate body of its element does.
      </div>
      {ELEMENT_PHYSIQUES.map((def) => (
        <MethodCard key={def.id} def={def} />
      ))}
      <h2 className="section-title">Found methods</h2>
      <div className="faint text-sm">Found only through Opportunities, ruins and inheritances. Open to any root.</div>
      {ACQUIRED_PHYSIQUES.map((def) => (
        <MethodCard key={def.id} def={def} />
      ))}
      {s.physique.bodies.length === 0 && <div className="faint text-xs">Begin a body and it appears under Bodies You Carry.</div>}
    </section>
  );
}

function MethodCard({ def }: { def: AcquiredPhysiqueDef }) {
  const s = useGame().state;
  const known = knowsMethod(s, def);
  const carried = !!bodyOf(s, def.id);
  // A found method nobody has found yet is a secret; an element body is shown, with what it needs.
  const hidden = !def.element && !known;
  return (
    <div className={`card ${carried ? 'active' : ''} ${known ? '' : 'locked'}`}>
      <div className="spread wrap">
        <strong>
          {def.icon} {hidden ? '???' : def.name}
          {!hidden && def.han && (
            <span className="han faint body-han" aria-hidden="true">
              {' '}
              {def.han}
            </span>
          )}
        </strong>
        {def.element && (
          <span className="tag" style={{ color: ELEMENT_INFO[def.element].color, borderColor: ELEMENT_INFO[def.element].color }}>
            {ELEMENT_INFO[def.element].icon} {ELEMENT_INFO[def.element].name}
          </span>
        )}
        {carried && <span className="jade text-xs">Carried</span>}
      </div>
      {hidden ? <div className="faint text-xs">An unknown forging method. Seek it in ruins, inheritances and heaven-struck places.</div> : <MethodDetails def={def} />}
    </div>
  );
}

/** A known method: what it gives, what its trials ask, what it is tempered with, and beginning it. */
function MethodDetails({ def }: { def: AcquiredPhysiqueDef }) {
  const game = useGame();
  const s = game.state;
  const aff = affinity(s, def);
  return (
    <>
      <div className="faint text-xs">{def.methodName}</div>
      <div className="muted text-sm">{def.description}</div>
      <div className="text-xs faint">At Grade 3:</div>
      <ModifierList modifiers={def.fullModifiers} />
      <div className="faint text-xs detail-2">Trials require: {Array.from({ length: PHYSIQUE_TOP }, (_, i) => realmTitle(gradeRealm(def, i))).join(' → ')}</div>
      <div className="faint text-xs detail-2">Tempered with: {def.materials.map((m) => ITEMS[m.itemId].name).join(', ')}</div>
      {def.element && <div className={`text-xs ${aff === 1 ? 'jade' : aff > 0 ? 'warning-text' : 'faint'}`}>{affinityNote(s, def)}</div>}
      <BeginForging def={def} />
    </>
  );
}

/** Begin forging a method you can, or why not. */
function BeginForging({ def }: { def: AcquiredPhysiqueDef }) {
  const game = useGame();
  const s = game.state;
  if (bodyOf(s, def.id)) return null;
  const blocked = beginBlocker(s, def.id);
  if (blocked) return knowsMethod(s, def) ? <span className="faint text-xs">{blocked}</span> : null;
  return (
    // Plain words: this forges a body beside your birth body (the Foundations audit, 8 Dec 2026).
    <button className="small" onClick={() => game.beginForging(def.id)}>
      Forge an additional body
    </button>
  );
}

/**
 * The fused body (data/physiques.ts, FUSED_BODIES): once taken, its card, with the other fusions
 * listed for a later life (a player who fused could no longer see what else there was); before that, the fusions
 * within reach, shown only when some element body has reached Grade 3 so it is never a wall of
 * locked cards to somebody just starting.
 */
function FusedPanel() {
  const game = useGame();
  const s = game.state;
  const fused = s.physique.fused ? FUSED_BY_ID[s.physique.fused] : null;
  if (fused) {
    const source = fusedModifierSource(s);
    return (
      <div className="card active fused-card">
        <div className="spread wrap">
          <strong>
            {fused.icon} {fused.name}{' '}
            <span className="han gold body-han" aria-hidden="true">
              {fused.han}
            </span>
          </strong>
          <span className="gold text-sm">Fused · {PHYSIQUE_STAGE_NAMES[s.physique.fusedGrade ?? FUSE_GRADE]}</span>
        </div>
        <div className="muted text-sm">
          {fused.description} Fused from the {ACQUIRED_BY_ID[fused.parents[0]].name} and the {ACQUIRED_BY_ID[fused.parents[1]].name}; yours for this life.
        </div>
        {source && <ModifierList modifiers={source.modifiers} />}
        {fusedGradeOf(s) < PHYSIQUE_TOP ? (
          <>
            <div className="faint text-xs detail-2">
              A fused body keeps growing. Each grade asks the tempering and materials both halves would have needed, the {ACQUIRED_BY_ID[fused.parents[0]].name}&rsquo;s first, then the{' '}
              {ACQUIRED_BY_ID[fused.parents[1]].name}&rsquo;s, and its trial spends both halves&rsquo; materials.
            </div>
            <BodyTempering id={fused.id} />
          </>
        ) : (
          <div className="gold">{PHYSIQUE_STAGE_NAMES[PHYSIQUE_TOP]}. This body has been wholly reforged.</div>
        )}
        <details className="detail-2">
          <summary className="faint text-xs" style={{ cursor: 'pointer' }}>
            The other fusions, for a later life
          </summary>
          <ul className="faint text-xs">
            {FUSED_BODIES.filter((f) => f.id !== fused.id).map((f) => (
              <li key={f.id}>
                {f.icon} {f.name}: {ACQUIRED_BY_ID[f.parents[0]].name} + {ACQUIRED_BY_ID[f.parents[1]].name}
              </li>
            ))}
          </ul>
        </details>
      </div>
    );
  }
  const ready = FUSED_BODIES.filter((f) => f.parents.some((p) => (bodyOf(s, p)?.stage ?? 0) >= FUSE_GRADE));
  if (!ready.length) return null;
  const sorted = [...ready].sort((a, b) => Number(!!fuseBlocker(s, a.id)) - Number(!!fuseBlocker(s, b.id)));
  return (
    <details className="card fused-choices">
      <summary className="spread wrap" style={{ cursor: 'pointer' }}>
        <strong>Fuse two bodies</strong>
        <span className="faint text-xs">
          {sorted.filter((f) => !fuseBlocker(s, f.id)).length} within reach
        </span>
      </summary>
      <div className="faint text-sm detail-2">
        Two element bodies at {PHYSIQUE_STAGE_NAMES[FUSE_GRADE]} or above fuse into one rare body, one a life, starting at the grade of the lesser of the two. The two are gone, and the fused body takes one slot. It keeps growing after: you temper it on toward {PHYSIQUE_STAGE_NAMES[PHYSIQUE_TOP]}, so fusing early loses nothing.
      </div>
      {sorted.map((f) => {
        const blocked = fuseBlocker(s, f.id);
        // Which slot, form and benefit a fusion changes, said before it is made (the Foundations audit, 8 Dec 2026).
        const change = fuseChanges(s, f.id);
        const changeText = (name: string, grade: number) =>
          `Slots: ${change.slotsBefore} of ${change.slots} used, then ${change.slotsAfter}. Ends ${change.ends.map((e) => `the ${e.name} (${e.pct}% of its full bonuses)`).join(' and ')}. Becomes the ${name} at ${PHYSIQUE_STAGE_NAMES[grade]}, ${change.startsPct}% of the bonuses above.`;
        const fuseQuestion = (id: string, name: string) => {
          const { grade, lost } = fusePreview(s, id);
          const gone = lost.length ? ` You lose ${lost.join(' and ')}.` : '';
          return `Fuse the two into the ${name} at ${PHYSIQUE_STAGE_NAMES[grade]}? ${changeText(name, grade)} You can temper it on from there, the two bodies are gone, and no other body can be fused until you are reborn.${gone}`;
        };
        return (
          <div key={f.id} className={`card ${blocked ? 'locked' : ''}`}>
            <div className="spread wrap">
              <strong>
                {f.icon} {f.name}{' '}
                <span className="han faint body-han" aria-hidden="true">
                  {f.han}
                </span>
              </strong>
              <span className="text-xs faint">
                {ACQUIRED_BY_ID[f.parents[0]].name} + {ACQUIRED_BY_ID[f.parents[1]].name}
              </span>
            </div>
            <div className="muted text-sm">{f.description}</div>
            <ModifierList modifiers={f.modifiers} />
            {blocked ? (
              <span className="faint text-xs">{blocked}</span>
            ) : (
              <>
              <div className="faint text-xs">{changeText(f.name, fusePreview(s, f.id).grade)}</div>
              <ConfirmButton
                className="primary small"
                question={fuseQuestion(f.id, f.name)}
                confirm="Fuse them"
                onConfirm={() => game.fuseBodies(f.id)}
              >
                Fuse into the {f.name}
              </ConfirmButton>
              </>
            )}
          </div>
        );
      })}
    </details>
  );
}


/**
 * The body method (data/bodyMethods.ts): a learned body refinement art held as the way the body is
 * tempered, on any path, growing with the body's rank.
 */
function BodyMethodPanel() {
  const game = useGame();
  const s = game.state;
  const known = knownBodyMethods(s);
  const def = s.bodyMethod ? BODY_METHOD_BY[s.bodyMethod] : null;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3">Body method</h2>
      {known.length === 0 ? (
        <span className="muted text-sm">
          None learned. The body refinement arts are found as scrolls on the bosses of their realm; each teaches an art for the fist path and a method
          for the body, held on any path.
        </span>
      ) : (
        <>
          <select aria-label="Body method" value={s.bodyMethod ?? ''} onChange={(e) => game.setBodyMethod(e.target.value || null)}>
            <option value="">· None ·</option>
            {known.map((id) => (
              <option key={id} value={id}>
                {methodName(id)}
              </option>
            ))}
          </select>
          {def && <span className="muted text-sm">{def.line}</span>}
          {def?.own && (
            <span className="faint text-xs">
              {PATHS[def.own.path].name}&rsquo;s own method, {def.own.style}. On its own path it works in full; on any other, its bonuses and its cost are
              both {PATH_METHOD_OFF_PATH * 100}%.
            </span>
          )}
          <ModifierList modifiers={bodyMethodModifiers(s)} />
          <span className="faint text-xs detail-2">It grows with your body&rsquo;s rank, and with the art&rsquo;s grade.</span>
        </>
      )}
      <PathMethodsFold />
    </section>
  );
}

/**
 * A body for each path (roadmap stage 64): every path's own method, where its scroll is found, and for
 * one you have, what it gives on your path now, what it costs, and the change from the one you hold.
 */
function PathMethodsFold() {
  const s = useGame().state;
  const known = new Set(knownBodyMethods(s));
  const held = bodyMethodModifiers(s);
  return (
    <details className="art-fold">
      <summary className="text-sm">A method for each path ({PATH_METHODS.filter((m) => known.has(m.techniqueId)).length} of {PATH_METHODS.length} found)</summary>
      <div className="col stack-1">
        {PATH_METHODS.map((m) => {
          const own = m.own!;
          const has = known.has(m.techniqueId);
          const mods = bodyMethodModifiersFor(s, m.techniqueId);
          return (
            <div key={m.techniqueId} className="col text-sm" style={{ gap: 2 }}>
              <span>
                <strong className={has ? '' : 'faint'}>{own.name}</strong> <span className="faint">· {PATHS[own.path].name} · {own.style}</span>
              </span>
              <span className="muted text-xs">{methodSource(m.techniqueId)}</span>
              {has && (
                <>
                  <span className="text-xs">Gives now: {mods.filter((x) => x.value > 0).map((x) => describeModifier(x.key, x.value)).join(', ')}</span>
                  <span className="warning-text text-xs">Costs now: {mods.filter((x) => x.value < 0).map((x) => describeModifier(x.key, x.value)).join(', ')}</span>
                  {s.bodyMethod !== m.techniqueId && <span className="faint text-xs">Against yours: {modifierChange(mods, held)}</span>}
                </>
              )}
            </div>
          );
        })}
      </div>
    </details>
  );
}

/**
 * At Grade 6 the body goes one of two ways (players, 2026-11-21): specialise one bonus a step at a
 * time, or lay the body down so the next one starts ahead. Odds, cost, loss and gain said first.
 */
function BeyondGradeSix({ id }: { id: string }) {
  const game = useGame();
  const s = game.state;
  const b = bodyOf(s, id)!;
  const def = ACQUIRED_BY_ID[id];
  const keys = b.spec ? [b.spec.key] : def.fullModifiers.map((m) => m.key);
  return (
    <div className="card col stack-1" style={{ background: 'var(--bg-2)' }}>
      <strong className="text-sm">Specialise it{b.spec ? `: ${b.spec.steps} of ${SPEC_MAX}` : ''}</strong>
      <span className="faint text-xs">
        Deepen one of its bonuses, such as cultivation speed: each step adds {Math.round(SPEC_STEP * 100)}% of that bonus at full
        strength. One bonus per body. A failed step spends its materials and nothing else.
      </span>
      {keys.map((k) => {
        const p = specPreview(s, id, k);
        if (!p) return null;
        return (
          <div key={k} className="spread wrap" style={{ gap: 6 }}>
            <span className="text-sm" style={{ flex: '1 1 220px' }}>
              {describeModifier(k, p.now)} → {describeModifier(k, p.next)} · {chancePct(p.chance)}
              <span className="faint text-xs">
                {' '}
                ·{' '}
                {p.cost.map((c) => `${c.qty} ${ITEMS[c.itemId].name} (have ${c.have})`).join(', ')}
              </span>
            </span>
            <button className="small" disabled={!!p.blocked} title={p.blocked ?? undefined} onClick={() => game.specialiseBody(id, k)}>
              Step {p.step}
            </button>
          </div>
        );
      })}
      <strong className="text-sm">Or lay it down</strong>
      <span className="faint text-xs">
        Its bonuses go and its slot is free; the next body you begin starts at {PHYSIQUE_STAGE_NAMES[LAID_DOWN_START]}, its first two trials behind it.
      </span>
      <ConfirmButton
        className="small"
        question={`Lay down the ${def.name}? Its bonuses${b.spec ? ' and its specialisation' : ''} go; the next body starts at ${PHYSIQUE_STAGE_NAMES[LAID_DOWN_START]}.`}
        confirm="Lay it down"
        onConfirm={() => game.layDownBody(id)}
      >
        Lay it down for a new body
      </ConfirmButton>
    </div>
  );
}

/** A body heaven resents (data/physiqueRanks.ts): a step of the heavens' disfavour at every storm. */
function HeavenJealous() {
  return <div className="warning-text text-xs">Heaven-jealous: one step of the heavens’ disfavour at every tribulation.</div>;
}
