import { effectiveLuck } from '../../engine/systems/luck';
import { RealmTrialPanel } from './RealmTrial';
import { HandStorm } from '../HandStorm';
import { Fragment, useEffect, useState } from 'react';
import { Term } from '../Term';
import { PACES, RESONANCE_MAX, TURBULENCE_WARNING, type PaceId } from '../../data/cycles';
import { ITEM_LIST, ITEMS } from '../../data/items';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import { sourcesOf } from '../../data/techniqueSources';
import { REALMS, realmTitle } from '../../data/realms';
import { toxicityThreshold } from '../../engine/stats';
import {
  acupointCost,
  availableRoutes,
  canForceAdvance,
  firstBlockedIndex,
  isLastStage,
  lapSeconds,
  purityCap,
  qiPerLap,
  routeDef,
  stabilityPerLap,
  timeToNext,
  stageStrain,
} from '../../engine/systems/circulation';
import {
  breakthroughChance,
  breakthroughPills,
  cultivationRate,
  currentRequirement,
  gradeOutlook,
  nextRealmAvailable,
  BREAKTHROUGH_LOG_KEEP,
  PASSIVE_CULTIVATION,
  toxicityDecayPerSec,
} from '../../engine/systems/cultivation';
import { isCultivationPill } from '../../engine/systems/inventory';
import { skillLevel } from '../../engine/systems/skills';
import { deathAge, effectiveLifespan } from '../../engine/systems/legacy';
import { DEMON_CHANCE, estimateTribulation, heartDemonParts, RESOLVE_LUCK, tribulationNeeds } from '../../engine/systems/tribulation';
import { ACUPOINTS, ASSAULT_DIVERT, MAJOR_ACUPOINTS } from '../../data/cycles';
import { RealmEmblem } from '../art/Art';
import { BodyMap } from '../BodyMap';
import { collectSources } from '../../engine/modifiers';
import { DantianRefiningPanel } from '../DantianRefining';
import { Bar, ModifierList, PageHeader, RealClock } from '../components';
import { duration, fmt, fmtBar, pct } from '../format';
import { useGame } from '../useGame';
import { nextRealmFor } from '../../engine/systems/secretRealm';
import { isUnlocked } from '../../engine/systems/tutorial';
import { inPersonBlocker, type BreakthroughPreview } from '../../engine/systems/cultivation';
import { summonDemons, trialDifficulty, trialResolve } from '../../engine/systems/heartDemon';
import { GRAZE } from '../../engine/systems/tribulation';
import { useSettings } from '../../platform/settings';
import { StatsAsk } from '../StatsField';
import { BeyondHeaven } from '../BeyondHeaven';
import { ImmortalPowers } from '../ImmortalPowers';
import { pillEffects } from '../pillEffects';
import './cultivation.css';

const PHASE_INFO = {
  settle: { name: 'Settling', text: 'Your new realm is unsettled. Circulate qi to settle it before cultivation can continue.' },
  accumulate: { name: 'Accumulating', text: 'Qi gathers into this level with every completed cycle.' },
  stabilize: { name: 'Stabilizing', text: 'This level is full. Keep circulating to stabilize the base, extra qi is wasted.' },
} as const;

export function CultivationPage({ onStorm }: { onStorm?: () => void }) {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const realm = REALMS[p.realm];
  const meditating = s.action?.type === 'meditate';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (game.state.action?.type !== 'meditate') return;
      e.preventDefault();
      game.guide();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game]);

  return (
    <div>
      <PageHeader emblem icon={<RealmEmblem realm={p.realm} size={46} />} title={realmTitle(p.realm)} subtitle={realm.stageNames[p.stage]}>
        <button
          className={meditating ? '' : 'primary'}
          data-tour="meditate"
          onClick={() => (meditating ? game.stopAction() : game.meditate())}
        >
          {meditating ? 'Stop meditating' : 'Enter meditation'}
        </button>
      </PageHeader>

      {/* One column, in the order the page is used: circulate, watch the base fill, reach for the
          effects and pills that speed it, then break through. The painting that used to sit here
          is now the backdrop behind the whole game (see .app-backdrop in layout.css). */}
      <div className="col stack-4 cultivation-column">
        <RealmNotice />
        {s.playSec > 3600 && <StatsAsk />}
        <CirculationPanel />
        <BasePanel />
        <EffectsPanel />
        <PillsPanel />
        <RealmTrialPanel />
        {isLastStage(s) && s.circulation.phase === 'stabilize' ? <BreakthroughPanel onStorm={onStorm} /> : <NextBreakthrough />}
        {s.storm?.byHand && <HandStorm />}
        <ImmortalPowers />
        <BeyondHeaven />
        <BreakthroughRecordPanel />
        <DantianRefiningPanel />
        <AscensionPanel />
        <BodyWarnings />
      </div>
    </div>
  );
}

/**
 * When your next secret realm opens. They open for an hour or two every several hours, and a player
 * missed every one in a whole life because nothing on the page they live on said when. One line.
 */
function RealmNotice() {
  const s = useGame().state;
  if (!isUnlocked(s, 'world')) return null;
  const next = nextRealmFor(s, Date.now());
  if (!next || s.secretRealms.run) return null;
  const left = duration(Math.max(0, (next.at - Date.now()) / 1000));
  return (
    <div className={`text-sm ${next.open ? 'jade' : 'muted'}`} role="status">
      🌀 {next.open ? `The ${next.def.name} is open for ${left} more. Enter it from World Events.` : `The ${next.def.name} opens in ${left}.`} <RealClock />
    </div>
  );
}

function CirculationPanel() {
  const game = useGame();
  const s = game.state;
  const c = s.circulation;
  const meditating = s.action?.type === 'meditate';
  const route = routeDef(c.route);
  const blocked = firstBlockedIndex(s);
  const blockedPoint = blocked >= 0 ? route.points[blocked] : null;
  const feedback = game.lastGuide && Date.now() - game.lastGuide.at < 900 ? game.lastGuide.result : null;

  return (
    <section className="panel circulation-panel">
      <div className="spread" style={{ marginBottom: 10 }}>
        <h3>Qi Circulation</h3>
        <span className="faint text-xs detail-2">{route.points.length} acupoints</span>
      </div>
      <div className="circulation-grid">
        <BodyMap />
        <div className="col">
          {blockedPoint ? (
            <div className="warning-text text-sm">
              Blocked at {ACUPOINTS[blockedPoint].name}. Qi hammers the seal ({fmt(c.openingProgress[blockedPoint] ?? 0)} / {fmt(acupointCost(s, blockedPoint))}); laps
              yield only a trickle until it opens.
            </div>
          ) : (
            <>
              {/* Pressed, not clicked, so the press lands on the beat the eye saw; a keyboard's Enter
                  arrives as a click with no pointer (detail 0) and is let through. */}
              {/* On the press itself (a tap's mouse events come a beat late), and first in its column so
                  on a phone it sits right under the figure, where the pulse is. */}
              <button
                className="primary guide-button"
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
              <div className={`guide-feedback ${feedback === 'resonance' ? 'jade' : feedback === 'miss' ? 'danger-text' : 'warning-text'}`}>
                {feedback === 'resonance' && 'Resonance!'}
                {feedback === 'miss' && 'Misstep, qi churns'}
                {feedback === 'blocked' && 'The route is blocked'}
              </div>
              <div className="faint text-xs">
                Press, or tap the figure, as the pulse reaches a glowing acupoint.
                <span className="detail-2">
                  {' '}
                  Resonance: +{pct(c.resonance)} this lap (max {pct(RESONANCE_MAX)}).
                </span>
              </div>
            </>
          )}

          <label className="col stack-1">
            <span className="muted text-xs">Route</span>
            <select aria-label="Circulation route" value={c.route} onChange={(e) => game.setRoute(e.target.value)}>
              {availableRoutes(s).map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} (×{r.yield} qi)
                </option>
              ))}
            </select>
          </label>
          <div className="faint text-xs detail-2">{route.description}</div>

          <span className="muted text-xs">Pace</span>
          <div className="segmented">
            {(Object.keys(PACES) as PaceId[]).map((id) => (
              <button key={id} className={c.pace === id ? 'active' : ''} onClick={() => game.setPace(id)} title={PACES[id].description}>
                {PACES[id].name}
              </button>
            ))}
          </div>
          <div className="faint text-xs detail-2">{PACES[c.pace].description}</div>

          <div className="kv detail-2">
            <span>Lap time</span>
            <span>{lapSeconds(s).toFixed(1)}s</span>
            <span>Qi per lap</span>
            <span>{fmt(qiPerLap(game), 1)}</span>
            <span>Stability per lap</span>
            <span>{stabilityPerLap(game).toFixed(1)}</span>
            {s.gates.assault && (
              <>
                <span className="gold">Assaulting {MAJOR_ACUPOINTS.find((m) => m.id === s.gates.assault!.target)?.name}</span>
                <span className="gold">{Math.round(ASSAULT_DIVERT * 100)}% of qi</span>
              </>
            )}
            {!s.gates.assault && s.gates.refining && (
              <>
                <span className="gold">Refining {ACUPOINTS[s.gates.refining.point]?.name}</span>
                <span className="gold">{Math.round(ASSAULT_DIVERT * 100)}% of qi</span>
              </>
            )}
          </div>
          {!meditating && <div className="warning-text text-sm">Qi only circulates while meditating.</div>}
        </div>
      </div>
    </section>
  );
}

function BasePanel() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const c = s.circulation;
  const mods = game.mods();
  const req = currentRequirement(s);
  const rate = cultivationRate(s, mods);
  const meditating = s.action?.type === 'meditate';
  const cap = purityCap(game);

  return (
    <section className="panel col">
      <div className="spread">
        <h3>Cultivation Base</h3>
        <span className="muted text-xs detail-2">
          {fmt(rate.total * (meditating ? 1 : PASSIVE_CULTIVATION), 2)} qi/s{!meditating && ' (passive trickle)'}
        </span>
      </div>
      <div className="phase-steps detail-2">
        {(['settle', 'accumulate', 'stabilize'] as const).map((ph) => (
          <span key={ph} className={c.phase === ph ? 'active' : ''}>
            {PHASE_INFO[ph].name}
          </span>
        ))}
      </div>
      <div className="muted text-sm">{PHASE_INFO[c.phase].text}</div>
      <TimeToNext />

      <div className="meter-row">
        <span>Qi</span>
        <Bar tall kind="violet" value={p.cultivation} max={req} label={`${fmt(p.cultivation)} / ${fmt(req)}`} />
      </div>
      <div className="meter-row">
        <span>Stability</span>
        <div className="bar tall stability">
          <div className="fill" style={{ width: `${c.phase === 'accumulate' ? 0 : c.stability}%` }} />
          <div className="label">{c.phase === 'accumulate' ? '·' : `${c.stability.toFixed(0)} / 100`}</div>
        </div>
      </div>
      <div className="meter-row detail-2">
        <span><Term k="qiPurity" /></span>
        <div className="bar gold">
          <div className="fill" style={{ width: `${Math.min(100, (c.purity / Math.max(100, cap)) * 100)}%` }} />
          {cap < 100 && <div className="cap-mark" style={{ left: `${cap}%` }} title={`Cap ${cap} (flaws)`} />}
          <div className="label">
            {c.purity.toFixed(1)} / {cap} max
          </div>
        </div>
      </div>
      <PurityCapLine cap={cap} />
      <div className="meter-row detail-2">
        <span className={c.turbulence >= TURBULENCE_WARNING ? 'danger-text' : ''}><Term k="turbulence" /></span>
        <div className="bar turbulence">
          <div className="fill" style={{ width: `${c.turbulence}%` }} />
          <div className="label">{c.turbulence.toFixed(0)}</div>
        </div>
      </div>
      {stageStrain(s) > 1 && <div className="faint text-xs">This stage strains your meridians: {Math.round((stageStrain(s) - 1) * 100)}% more turbulence.</div>}
      {c.turbulence >= TURBULENCE_WARNING && (
        <div className="danger-text text-sm">Your qi is turbulent. Slow your pace or it will deviate at 100.</div>
      )}

      <div className="spread">
        {/* A count of zero is a statistic and hides at Simple. A flaw you actually carry is
            permanent damage to this realm, and it stays on screen at every level. */}
        <span className={c.flaws ? 'warning-text' : 'faint detail-2'}>Foundation Flaws: {c.flaws}</span>
        {canForceAdvance(s) && (
          <button className="small danger" onClick={() => game.forceAdvance()} title="Advance now at the cost of a permanent flaw for this realm">
            Force advance (+1 flaw)
          </button>
        )}
      </div>

      {/* Folded, so it costs nothing to show at the standard level of detail as well as the full. */}
      <details className="detail-2">
        <summary className="muted text-sm" style={{ cursor: 'pointer' }}>Cultivation speed breakdown</summary>
        <div className="kv" style={{ marginTop: 6 }}>
          {rate.parts.map((part) => (
            <Fragment key={part.label}>
              <span>{part.label}</span>
              <span>{part.value}</span>
            </Fragment>
          ))}
        </div>
      </details>
    </section>
  );
}

/** While meditating: about how long until the next thing on the base, at the rate you are going. */
function TimeToNext() {
  const game = useGame();
  const s = game.state;
  if (s.action?.type !== 'meditate') return null;
  const next = timeToNext(game);
  if (!next || next.sec < 1) return null;
  const when = duration(next.sec);
  return (
    <div className="text-sm jade" role="status">
      {next.what === 'settled'
        ? `Your new realm settles in about ${when}.`
        : next.what === 'breakthrough'
          ? `Ready to attempt the breakthrough in about ${when}.`
          : `${REALMS[s.player.realm].stageNames[s.player.stage + 1]} in about ${when}.`}
    </div>
  );
}

/** For a graded breakthrough: the grade it would likely give now, the best it could, and what decides it. */
function GradeOutlook({ chance, steadied }: { chance: number; steadied: number }) {
  const game = useGame();
  const s = game.state;
  const o = gradeOutlook(s, chance, steadied, effectiveLuck(s, game.mods()));
  if (!o) return null;
  const certain = o.worst === o.best;
  return (
    <div className="text-sm">
      <div>
        {certain ? (
          <>
            Your {o.what}, if you broke through now: <strong className="gold">{o.likely}</strong>, however the luck falls.
          </>
        ) : (
          <>
            Your {o.what}, if you broke through now: likely <strong className="gold">{o.likely}</strong>
            {o.best !== o.likely && <>, or <strong>{o.best}</strong> with the best of luck</>}
            {o.worst !== o.likely && <>, and no worse than <strong>{o.worst}</strong></>}.
          </>
        )}
      </div>
      <div className="faint text-xs">Decided by {o.standsOn.join(', ')}, and a roll of luck. Raise any of them before you try.</div>
    </div>
  );
}

function BreakthroughPanel({ onStorm }: { onStorm?: () => void }) {
  const game = useGame();
  const s = game.state;
  const [selected, setSelected] = useState<string[]>([]);
  const next = REALMS[s.player.realm + 1];
  const walkOn = useSettings().walking;

  if (!nextRealmAvailable(s)) {
    return (
      <section className="panel col" style={{ borderColor: 'var(--gold)' }}>
        <h3 className="gold">The Peak of {realmTitle(s.player.realm)}</h3>
        <div className="muted">{next ? `The road to ${next.name} is sealed for now.` : 'You stand at the peak of the known world.'}</div>
      </section>
    );
  }

  const pills = breakthroughPills(s);
  const active = selected.filter((id) => pills.includes(id));
  const preview = breakthroughChance(game, active);
  const ready = preview.requirements.every((r) => r.met);
  // The tribulation can be met out in the walk (Roadmap stage 2) by anyone who walks at all.
  const inPerson = !!onStorm && !!next.tribulation && walkOn && isUnlocked(s, 'world') && !inPersonBlocker(s);
  const toggle = (id: string) => setSelected(active.includes(id) ? active.filter((x) => x !== id) : [...active, id]);
  const trib = next.tribulation;
  const estimate = trib ? estimateTribulation(game, next.index) : null;
  const needs = trib ? tribulationNeeds(game, next.index) : null;

  return (
    <section className="panel col" style={{ borderColor: 'var(--violet)' }}>
      <div className="spread">
        <h3 style={{ color: 'var(--violet)' }}>Breakthrough: {next.name}</h3>
        <span className="gold text-xl" style={{ fontWeight: 600 }}>{pct(preview.chance)}</span>
      </div>
      <ul className="req-list">
        {preview.requirements.map((r) => (
          <li key={r.label} className={r.met ? 'met' : ''}>
            {r.label}
          </li>
        ))}
      </ul>
      <GradeOutlook chance={preview.chance} steadied={preview.steadied} />
      <div className="kv detail-3">
        {preview.parts.map((part) => (
          <Fragment key={part.label}>
            <span>{part.label}</span>
            <span className={part.value < 0 ? 'danger-text' : ''}>
              {part.value >= 0 ? '+' : ''}
              {pct(part.value, 1)}
            </span>
          </Fragment>
        ))}
      </div>
      <RealmPillHint target={next.index} />
      {pills.length > 0 && (
        <div className="col stack-1">
          <div className="muted">Pills to consume during the attempt:</div>
          {pills.map((id) => (
            <label key={id} className="row" style={{ cursor: 'pointer' }}>
              <input type="checkbox" checked={active.includes(id)} onChange={() => toggle(id)} />
              {ITEMS[id].icon} {ITEMS[id].name} <span className="faint">×{s.bank[id]}</span>
              <span className="jade text-sm">+{pct(ITEMS[id].pill!.breakthroughBonus ?? 0)}</span>
            </label>
          ))}
        </div>
      )}

      {trib && estimate && (
        <div className="panel col" style={{ background: 'var(--bg-2)' }}>
          <strong className="warning-text">⚡ Heavenly Lightning Tribulation, {trib.bolts} bolts{trib.heartDemon ? ' + Heart Demon' : ''}</strong>
          {/* Standard shows chances (src/data/detail.ts), and your odds of surviving heaven are the one
              chance on this page that matters most. They were Full-only. */}
          <div className="kv detail-2">
            <span>Estimated survival (lightning)</span>
            <span className={estimate.lightning < 0.5 ? 'danger-text' : 'jade'}>{pct(estimate.lightning)}</span>
            {trib.heartDemon && (
              <>
                <span>Estimated overall</span>
                <span className={estimate.overall < 0.5 ? 'danger-text' : 'jade'}>{pct(estimate.overall)}</span>
              </>
            )}
          </div>
          {trib.heartDemon && <HeartDemonOdds />}
          <div className="kv detail-2">
            <span>Warding talismans</span>
            <span className={needs && needs.talismans < needs.bolts ? 'warning-text' : ''}>
              {needs ? `${Math.min(needs.talismans, needs.bolts)} of ${needs.bolts} bolts` : '—'}
            </span>
            <span>Tribulation resistance</span>
            <span>{needs ? `${needs.resistNow}%` : '—'}</span>
            <span>Healing between bolts</span>
            <span>{s.autoHeal.itemId ? `${ITEMS[s.autoHeal.itemId].name} ×${s.bank[s.autoHeal.itemId] ?? 0}` : 'None set (Combat page)'}</span>
          </div>
          {/* What the storm wants, in one sentence: the later tribulations are passed by stacking
              resistance, and nothing used to say how much (docs/SPEC.md, "Tribulations with odds"). */}
          {needs && needs.resistForSure === 0 && estimate.lightning >= 0.9 && (
            <div className="jade text-sm">Your preparation should carry you through almost any storm heaven sends.</div>
          )}
          {needs && needs.resistForSure !== null && needs.resistForSure > 0 && (
            <div className="warning-text text-sm">
              About {needs.resistForSure}% tribulation resistance would make the lightning near certain. You have {needs.resistNow}%.
            </div>
          )}
          {needs && needs.resistForSure === null && (
            <div className="danger-text text-sm">
              Resistance alone cannot carry this storm: bring more vitality, a warding talisman for every bolt and stronger healing.
            </div>
          )}
          <div className="faint text-xs">
            Heaven&rsquo;s anger differs from storm to storm, and luck tilts it. Resistance comes from Thunder-Warding Pills, the Tribulation
            Warding Array, a Thunderwood or high charm, the Hairy Head mansion, Heaven-Sheltering Talismans and Tribulation Lotus Pills. The heart
            demon answers to Dao Heart, Heart-Calming Pills and Heart-Mirror Talismans. Your current vitality is what you enter with.
          </div>
        </div>
      )}

      <MindTrial />
      <AfterAFailure target={next.index} preview={preview} pills={pills} active={active} />
      <div className="faint text-xs">
        Failure tears your meridians, scatters 20–50% of your qi and collapses your stabilized base. A failed tribulation is far worse.
      </div>
      <div className="row wrap">
        <button
          className="primary"
          disabled={!ready}
          onClick={() => {
            game.attemptBreakthrough(active);
            setSelected([]);
          }}
        >
          Attempt breakthrough
        </button>
        {inPerson && (
          <button
            disabled={!ready}
            onClick={() => {
              const outcome = game.faceTribulation(active);
              setSelected([]);
              if (outcome?.storm) onStorm?.();
            }}
          >
            ⚡ Face it in person
          </button>
        )}
        {trib && !s.storm && (
          <button
            disabled={!ready}
            onClick={() => {
              game.faceTribulationByHand(active);
              setSelected([]);
            }}
          >
            ✋ Face it by hand
          </button>
        )}
      </div>
      {trib && (
        <div className="faint text-xs">
          By hand, the storm comes down on a disc of ground here: step out from under each bolt's mark with a click, a tap or the arrow keys, and the bolt
          is a graze.
        </div>
      )}
      {inPerson && (
        <div className="faint text-xs">
          In person, the storm comes down on you out in the world. Each bolt marks the ground first: get out from under the mark and it only
          grazes you, {Math.round(GRAZE * 100)}% weaker. Your Dao companion will take one bolt that would break you. Walk away and the rest strikes in full.
        </div>
      )}
    </section>
  );
}

/**
 * After a failed attempt at this realm (roadmap stage 35, a review 2026-11-10): the chance it had, and
 * what you hold or can change that would raise the next, in plain lines. Nothing when the last try
 * went through or was at another realm.
 */
function AfterAFailure({ target, preview, pills, active }: { target: number; preview: BreakthroughPreview; pills: string[]; active: string[] }) {
  const s = useGame().state;
  const last = (s.player.breakthroughLog ?? []).at(-1);
  if (!last || last.outcome === 'success' || last.realm !== target) return null;
  const lines: string[] = [];
  const steadied = preview.parts.find((p) => p.label.startsWith('Earlier attempts'));
  if (steadied) lines.push(`Each failure steadies the next try: ${pct(steadied.value, 1)} of your chance now comes from the attempts behind you.`);
  const unticked = pills.filter((id) => !active.includes(id) && (ITEMS[id]?.pill?.breakthroughBonus ?? 0) > 0);
  if (unticked.length) lines.push(`You hold ${unticked.map((id) => `${ITEMS[id].name} (+${pct(ITEMS[id].pill!.breakthroughBonus!)})`).join(', ')}: tick them below to take them in.`);
  const heart = preview.parts.find((p) => p.label.startsWith('Dao Heart'));
  if (heart && heart.value < 0) lines.push(`Your Dao Heart costs you ${pct(-heart.value, 1)}. Calm it with Heart-Calming Pills or time before you try again.`);
  if (last.outcome === 'tribulation') lines.push('Heaven struck you down. The storm advice above says what would carry you through it.');
  return (
    <div className="panel col stack-1 after-failure" style={{ background: 'var(--bg-2)' }}>
      <strong className="text-sm">
        Your last try had {pct(last.chance)}. {preview.chance > last.chance ? `This one has ${pct(preview.chance)}.` : ''}
      </strong>
      {lines.map((l, i) => (
        <span key={i} className="muted text-sm">
          {l}
        </span>
      ))}
    </div>
  );
}

const OUTCOME_TEXT = { success: 'Through', failed: 'Failed at the threshold', tribulation: 'Struck down by heaven' } as const;

/** This life's breakthrough attempts, the newest first: what each reached for, its chance, and how it went. */
function BreakthroughRecordPanel() {
  const log = useGame().state.player.breakthroughLog ?? [];
  if (!log.length) return null;
  const through = log.filter((r) => r.outcome === 'success').length;
  return (
    <details className="panel venue">
      <summary>
        <span className="venue-title">Your Breakthroughs</span>
        <span className="faint text-xs">
          {through} of {log.length} through{log.length >= BREAKTHROUGH_LOG_KEEP ? ', the latest' : ''}
        </span>
      </summary>
      <ol className="col stack-1" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {[...log].reverse().map((r, i) => (
          <li key={i} className="spread wrap">
            <span>
              <span className={r.outcome === 'success' ? 'jade' : 'danger-text'}>{OUTCOME_TEXT[r.outcome]}</span> to {realmTitle(r.realm)}
              {r.grade && <span className="gold">, {r.grade}</span>}
            </span>
            <span className="faint text-xs">
              {pct(r.chance)} chance, at {r.age} years old
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}

function AscensionPanel() {
  const game = useGame();
  const p = game.state.player;
  return (
    <section className="panel col">
      <h3>Path of Ascension</h3>
      {REALMS.map((r) => {
        const status = r.index < p.realm ? 'done' : r.index === p.realm ? 'current' : 'future';
        return (
          <div key={r.id} className={`spread ${status === 'future' ? 'realm-future' : ''} ${r.index > p.realm + 1 ? 'detail-2' : ''}`}>
            <span className={status === 'current' ? 'jade' : status === 'done' ? 'gold' : ''}>
              {status === 'done' ? '✔' : status === 'current' ? '➤' : '·'} {r.name}
              {r.tribulation && <span className="faint"> ⚡{r.tribulation.bolts}</span>}
              {r.locked && <span className="faint">, sealed</span>}
            </span>
            <span className="faint text-xs detail-2">
              <span className="realm-stages">{r.stageNames.length === 9 ? 'Levels 1–9' : 'Early → Peak'} · </span>Lifespan {fmtBar(r.lifespan)}
            </span>
          </div>
        );
      })}
    </section>
  );
}

/**
 * What needs saying while you cultivate, and only then: toxicity over its limit, and a lifespan
 * near its end. The rest of the cultivator's sheet (age, Dao Heart, luck, grades) lives on the
 * Character page.
 */
function BodyWarnings() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const mods = game.mods();
  const lifespan = effectiveLifespan(s, mods);
  const overTox = p.toxicity > toxicityThreshold(mods);
  const ageing = p.ageYears > lifespan * 0.85;
  if (!overTox && !ageing) return null;
  return (
    <section className="panel col">
      {overTox && (
        <div className="warning-text text-sm">
          Pill toxicity {p.toxicity.toFixed(0)} is over your limit of {toxicityThreshold(mods)}: pills work less well and breakthroughs suffer. It falls by about{' '}
          {Math.round(toxicityDecayPerSec(mods) * 3600)} an hour on its own.
        </div>
      )}
      {ageing && p.ageYears <= lifespan && (
        <div className="warning-text text-sm">
          You are {fmtBar(Math.floor(p.ageYears))} of a {fmtBar(Math.floor(lifespan))}-year lifespan. Break through, or take longevity pills, before it runs out.
        </div>
      )}
      {p.ageYears > lifespan && (
        <div className="danger-text">
          Your lifespan is exhausted. Cultivation is halved, and this life ends at {fmtBar(Math.floor(deathAge(s, mods)))} years. Break through, take longevity pills, or choose reincarnation.
        </div>
      )}
    </section>
  );
}

/**
 * Before the last level: what the next breakthrough will ask, and the odds as things stand, so it
 * can be prepared for (a Dao to raise, your own Dao, pills to brew, a storm to ward against).
 */
function NextBreakthrough() {
  const game = useGame();
  const s = game.state;
  const next = REALMS[s.player.realm + 1];
  if (!next || !nextRealmAvailable(s)) return null;
  const preview = breakthroughChance(game, []);
  const asks = preview.requirements.filter((r) => !r.label.startsWith('Base fully stabilized'));
  return (
    <details className="panel venue">
      <summary>
        <span className="venue-title">Next breakthrough: {next.name}</span>
        <span className="faint text-xs">
          {pct(preview.chance)} as things stand{next.tribulation ? ` · ⚡ ${next.tribulation.bolts} bolts` : ''}
        </span>
      </summary>
      <div className="col stack-2">
        <div className="faint text-sm">It opens at the peak of this realm, once the base is fully stabilized.</div>
        {asks.length > 0 && (
          <ul className="req-list">
            {asks.map((r) => (
              <li key={r.label} className={r.met ? 'met' : ''}>
                {r.label}
              </li>
            ))}
          </ul>
        )}
        <RealmPillHint target={next.index} />
        {next.tribulation && (
          <div className="warning-text text-sm">
            A heavenly tribulation waits: {next.tribulation.bolts} bolts{next.tribulation.heartDemon ? ' and a heart demon' : ''}. Warding talismans, tribulation
            resistance and healing pills are what carry you through it.
          </div>
        )}
      </div>
    </details>
  );
}

function EffectsPanel() {
  const game = useGame();
  const buffs = game.state.buffs;
  // Nothing active, nothing shown: an empty panel was a line of page to scroll past.
  if (!buffs.length) return null;
  return (
    <section className="panel col">
      <h3>Active Effects</h3>
      {buffs.map((b) => (
        <div key={b.id} className="col" style={{ gap: 2 }}>
          <div className="spread">
            <span className={b.kind === 'injury' || b.kind === 'state' ? 'danger-text' : 'jade'}>{b.name}</span>
            <span className="faint">{b.kind === 'state' ? (b.id === 'heartDemon' ? 'until cleansed' : 'until settled') : duration(b.remainingSec)}</span>
          </div>
          <ModifierList modifiers={b.modifiers} />
        </div>
      ))}
    </section>
  );
}

function PillsPanel() {
  const game = useGame();
  const s = game.state;
  const pills = Object.keys(s.bank).filter((id) => {
    const pill = ITEMS[id]?.pill;
    return pill && isCultivationPill(pill);
  });
  // A fold, closed by default like every other in the game, with the count in its summary so a
  // shut panel still says whether there is anything inside it.
  return (
    <details className="panel venue">
      <summary>
        <span className="venue-title">Cultivation Pills</span>
        <span className="faint text-xs">{pills.length === 0 ? 'none held' : `${pills.length} kind${pills.length === 1 ? '' : 's'} held`}</span>
      </summary>
      <div className="col stack-2">
        {pills.length === 0 && <div className="faint">Refine pills with Alchemy to support your cultivation.</div>}
        {pills.map((id) => {
          const fx = pillEffects(game, id);
          return (
          <div key={id} className="spread wrap item-row" style={{ alignItems: 'flex-start' }}>
            <span className="col" style={{ gap: 2, flex: '1 1 220px' }}>
              <span>
                {ITEMS[id].icon} {ITEMS[id].name} <span className="faint">×{s.bank[id]}</span>
              </span>
              <span className="muted text-xs">{fx.lines.join(' · ')}</span>
              <span className="faint text-xs">
                Toxicity +{fx.toxicity}
                {fx.efficacy < 0.995 && <span className="warning-text"> · works at {Math.round(fx.efficacy * 100)}% now (toxicity or resistance)</span>}
              </span>
            </span>
            <span className="row" style={{ gap: 6 }}>
              <button className="small" onClick={() => game.usePill(id)}>
                Consume
              </button>
              {(s.bank[id] ?? 0) >= 5 && (
                <button className="small" onClick={() => game.usePills(id, 5)} title="Five in a row, stopping before toxicity goes over your limit">
                  Use 5
                </button>
              )}
            </span>
          </div>
          );
        })}
      </div>
    </details>
  );
}

/**
 * What sets the most your qi purity can reach, and what could raise it. A player asked whether
 * anything but the meridians and the Dao of Crystal did; nothing on the page said.
 */
function PurityCapLine({ cap }: { cap: number }) {
  const s = useGame().state;
  const from = collectSources(s)
    .map((src) => ({ source: src.source, value: src.modifiers.filter((m) => m.key === 'purityCapFlat').reduce((sum, m) => sum + m.value, 0) }))
    .filter((x) => x.value !== 0);
  const flaws = s.circulation.flaws;
  return (
    <div className="faint text-xs detail-2">
      Max purity {cap}: 100
      {from.map((x) => `, ${x.value > 0 ? '+' : ''}${Math.round(x.value * 10) / 10} ${x.source}`).join('')}
      {flaws > 0 && `, −${5 * flaws} for ${flaws === 1 ? 'a flaw' : `${flaws} flaws`}`}. Raised by the Yuzhen Pass among the meridians, the Dao of Crystal, and
      some cultivation methods (the Jade River Circulation among the first).
    </div>
  );
}

/** Where this realm's own breakthrough pill comes from, while you hold none of it. */
function RealmPillHint({ target }: { target: number }) {
  const game = useGame();
  const s = game.state;
  const pill = ITEM_LIST.find((i) => !i.baseId && i.pill?.breakthroughRealm === target);
  if (!pill || ITEM_LIST.some((i) => (i.id === pill.id || i.baseId === pill.id) && (s.bank[i.id] ?? 0) > 0)) return null;
  const recipe = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.outputs.some((o) => o.itemId === pill.id));
  if (!recipe) return null;
  const level = skillLevel(s, 'alchemy');
  // What the brew asks for that you do not have, and where each is found. A player at the peak of
  // Qi Refining had the herbs and not the beast core, and nothing said where cores of that tier
  // come from.
  const missing = recipe.inputs.filter((i) => (s.bank[i.itemId] ?? 0) < i.qty);
  return (
    <div className="faint text-sm col stack-1">
      <span>
        {pill.icon} A {pill.name} adds +{pct(pill.pill!.breakthroughBonus!)} to this attempt. Alchemy {recipe.level} brews it
        {level >= recipe.level ? ', and you can brew it now.' : ` (yours is ${level}).`}
      </span>
      {missing.length > 0 && (
        <span className="text-xs">
          It asks for {recipe.inputs.map((i) => `${i.qty} ${ITEMS[i.itemId]?.name ?? i.itemId}`).join(', ')}. You still need:{' '}
          {missing.map((i) => `${ITEMS[i.itemId]?.name ?? i.itemId} (${whereFound(i.itemId)})`).join('; ')}.
        </span>
      )}
    </div>
  );
}

/** Where an ingredient comes from, in a few words: the profession that gathers it, or what drops or sells it. */
function whereFound(itemId: string): string {
  const gathered = Object.values(SKILL_ACTIONS).find((a) => a.inputs.length === 0 && a.outputs.some((o) => o.itemId === itemId));
  if (gathered) return `${SKILLS[gathered.skill].name} ${gathered.level}`;
  const made = Object.values(SKILL_ACTIONS).find((a) => a.outputs.some((o) => o.itemId === itemId));
  const found = sourcesOf(itemId).slice(0, 2);
  if (made) found.push(`made with ${SKILLS[made.skill].name} ${made.level}`);
  return found.length ? found.join('; ') : 'found on your travels';
}

/**
 * The trial of the mind on entering the realm (systems/heartDemon.ts): not the storm's heart demon,
 * and not a roll. It never stops the breakthrough, but a player saw 100% here and was then told the
 * demon was not answered, 211 against 296, by demons this panel had never named (2026-11-11). So it
 * is named here, with the same numbers the trial will use.
 */
function MindTrial() {
  const game = useGame();
  const s = game.state;
  const demons = summonDemons(s);
  const asked = trialDifficulty(s);
  const resolve = trialResolve(s, game.mods().heartDemonResist);
  const ok = resolve >= asked;
  return (
    <details className="text-sm">
      <summary>
        On entering, the mind is tried: your resolve {resolve} against what it asks, {asked}.{' '}
        <span className={ok ? 'jade' : 'warning-text'}>{ok ? 'You will answer it.' : 'It will come with you.'}</span>
      </summary>
      <div className="col faint text-xs" style={{ gap: 2 }}>
        <span>What comes for you: {demons.map((d) => d.name).join(', ')}. They come from what you have done, not from chance.</span>
        <span>
          Resolve is your Dao Heart, six for each level of your highest Dao, and your heart-demon resistance. Unanswered, it does not stop
          the breakthrough: it costs Dao Heart and slows cultivation and insight for two hours.
        </span>
      </div>
    </details>
  );
}

/**
 * The heart demon, weighed before you face it: your resolve against its hunger, and what each is made
 * of. A player at Dao Heart 100 lost at 189 against 348 with no way to see why (Rjeiv).
 */
function HeartDemonOdds() {
  const game = useGame();
  const parts = heartDemonParts(game.state, game.mods().heartDemonResist);
  const sum = (xs: { value: number }[]) => Math.round(xs.reduce((n, x) => n + x.value, 0));
  const mine = sum(parts.resolve);
  const its = sum(parts.demon);
  const line = (xs: { label: string; value: number }[]) => xs.map((x) => `${x.label} ${Math.round(x.value)}`).join(' · ');
  return (
    <details className="text-sm detail-2">
      <summary>
        Heart demon: your resolve {mine}–{mine + RESOLVE_LUCK} against its hunger {its}–{its + DEMON_CHANCE}
      </summary>
      <div className="col faint text-xs" style={{ gap: 2 }}>
        <span>Your resolve: {line(parts.resolve)}, and up to {RESOLVE_LUCK} from luck.</span>
        <span>Its hunger: {line(parts.demon)}, and up to {DEMON_CHANCE} more by chance.</span>
      </div>
    </details>
  );
}
