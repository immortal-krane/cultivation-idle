import { WallGaveBack } from './CarryPanel';
import { CultivationSkyLine } from '../SeasonNow'; // the Foundations audit, 8 Dec 2026
import { ON_FOOT } from '../OnFootNotes'; // the Foundations audit, 8 Dec 2026
import { usableSources } from '../../engine/systems/codex';
import { keyed } from '../keys';
import { AtYourSide, CoreSteadyChoice, GuardCard } from '../BreakthroughCircle';
import { compareItems, itemName } from '../../data/itemNames';
import { HeavensFetters, HeavensJealousyPanel } from '../HeavensJealousy';
import { useGo } from '../go';
import { setReturnTrip } from '../returnTrip';
import { RoadLine } from '../RoadLine';
import { qiOutlook } from '../../engine/systems/roadOutlook';
import { KeepUpSeat } from '../KeepUp';
import { karmaHeartDemonBonus } from '../../engine/systems/karma';
import { DEMON_STEP, disfavourDemon, disfavourSteps, heavenFavour, OVERCOME_DAO_HEART, STEP_STRENGTH } from '../../engine/systems/disfavour';
import { effectiveLuck } from '../../engine/systems/luck';
import { RealmTrialPanel } from './RealmTrial';
import { HandStorm } from '../HandStorm';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useScrollCue } from '../useScrollCue';
import { Term } from '../Term';
import { PACES, RESONANCE_MAX, TURBULENCE_WARNING, type PaceId } from '../../data/cycles';
import { ITEM_LIST, ITEMS } from '../../data/items';
import { professionCap, SKILL_ACTIONS, SKILLS } from '../../data/skills';
import { sourcesOf } from '../../data/techniqueSources';
import { DAO_ANCESTOR, REALMS, realmTitle } from '../../data/realms';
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
  UNSETTLED_BUFF_ID,
} from '../../engine/systems/circulation';
import { MEDITATE_FOCUS, secondsToNextStage } from '../../engine/systems/goals';
import {
  breakthroughChance,
  breakthroughPills,
  pillsTaken,
  cultivationRate,
  currentRequirement,
  gradeOutlook,
  lastBreakthroughChange,
  meditationRate,
  nextRealmAvailable,
  BREAKTHROUGH_LOG_KEEP,
  PASSIVE_CULTIVATION,
  toxicityDecayPerSec,
} from '../../engine/systems/cultivation';
import { haveForCost, isCultivationPill } from '../../engine/systems/inventory';
import { canPerform, recipeUnknown, skillLevel } from '../../engine/systems/skills';
import { deathAge, effectiveLifespan } from '../../engine/systems/legacy';
import { simulatedOdds, capLine, pillCapNote, chancePct } from '../oddsText';
import { DEMON_CHANCE, estimateTribulation, heartDemonLesson, heartDemonParts, LASTING_FULL, LASTING_PER_DOUBLING, MAX_LASTING_RESIST, MAX_RESIST, MAX_WARD_RESIST, RESOLVE_LUCK, stormStakes, tribulationNeeds, type StormStakes } from '../../engine/systems/tribulation';
import { ACUPOINTS, ASSAULT_DIVERT, MAJOR_ACUPOINTS } from '../../data/cycles';
import { BodyMap } from '../BodyMap';
import { collectSources } from '../../engine/modifiers';
import { DantianRefiningPanel } from '../DantianRefining';
import { Bar, ConfirmButton, ModifierList, ReadyButton, RealClock, ToxicityTag } from '../components';
import { beforeBreakthrough } from '../../engine/systems/beforeYouGo';
import { atFullPeak, BREAKTHROUGH_GRADES, COURT_STEPS, courtBlocker, courtStep, currentDeed, deedFromName, gradeChecks, gradeNow, PEAK_DEED_CHANCE, plainGraded, PERFECTION_PCT, perfectionFound, perfectionName, perfectionNeed, perfectionQi, PUSH_PCT, PUSH_STEPS, pushNow } from '../../engine/systems/peak';
import { SceneChoice } from '../BreakthroughScene';
import { EnlightenmentCard } from '../Enlightenment';
import { headerArt } from '../art/gameArt';
import { PAGE_SEAL } from '../han';
import { useOpenGuide } from '../pageKey';
import { RoadSwitch } from '../RoadSwitch';
import { activityLabel } from '../attention';
import { focusOnPage } from '../focus';
import { DailyFortune } from '../DailyFortune';
import { duration, fmt, fmtBar, fmtInt, pct } from '../format';
// The Foundations audit, 8 Dec 2026: today's reading said in the breakthrough's own chance.
import { ReadingOnBreakthroughLine } from '../FoundationsClarity';
import { StatSum, SumRows } from '../StatSum';
import { ownKey } from '../shortcuts';
import { useGame } from '../useGame';
import { nextRealmFor } from '../../engine/systems/secretRealm';
import { introSeen, isUnlocked } from '../../engine/systems/tutorial';
import { breakSetbackCapHours, BREAKTHROUGH_PER_TRY, BREAKTHROUGH_TRY_CAP, failedTries, inPersonBlocker, tearDownBlocker, type BreakthroughPreview } from '../../engine/systems/cultivation';
import { mirrorAnswerable, summonDemons, trialDifficulty, trialResolve } from '../../engine/systems/heartDemon';
import { SEASON_BOLT_NOTE } from '../seasonHand';
import { GRAZE, setbackCapHours } from '../../engine/systems/tribulation';
import { soulKeepsPct } from '../../data/soul';
import { useOutdoor } from '../../platform/edition';
import { StatsAsk } from '../StatsField';
import { BeyondHeaven } from '../BeyondHeaven';
import { ImmortalPowers } from '../ImmortalPowers';
import { pillEffects } from '../pillEffects';
import { DoseCost } from '../FoundationsLines'; // the Foundations audit, 8 Dec 2026
import './cultivation.css';
import './seat.css';
import { FavStar } from '../FavStar';
import { favouritesFirst } from '../../engine/systems/presets';
import { LordWays } from '../LordWays';

const PHASE_INFO = {
  settle: { name: 'Settling', text: 'Your new realm is unsettled. Circulate qi to settle it before cultivation can continue.' },
  accumulate: { name: 'Accumulating', text: 'Qi gathers into this level with every completed cycle.' },
  stabilize: { name: 'Stabilizing', text: 'This level is full. Keep circulating to stabilize the base; extra qi is wasted.' },
} as const;

/** How far under the warning level turbulence must fall before the warning goes away. */
const TURBULENCE_EASE = 5;

export function CultivationPage({ onStorm }: { onStorm?: () => void }) {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  // The stage you opened the page at. A different one now means it was reached while you watched,
  // and only then does its name fade in (keyed, so it plays once per stage, not on every tick).
  const stageKey = `${p.realm}:${p.stage}`;
  const openedAt = useRef(stageKey);
  const stageArrived = openedAt.current !== stageKey;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      // A field being typed in, or a button, fold or link that holds the keyboard focus, keeps its
      // own Space: this used to take it, so Space on "Stop meditating" did not stop and counted as a
      // misstep (audit AD-0060). Guide Qi's own button has answered for itself by the time the key
      // gets here (defaultPrevented), so it is not counted twice.
      if (e.defaultPrevented || ownKey(e)) return;
      if (game.state.action?.type !== 'meditate') return;
      e.preventDefault();
      game.guide();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game]);

  return (
    <div className="cultivation-page">
      {/* The three roads first, above the painting, so switching never means scrolling past it
          (the same place on Body and Soul). Draws nothing while only Qi is open. */}
      <RoadSwitch here="qi" />
      <CultivationSeat stageKey={stageKey} stageArrived={stageArrived} />
      <RoadLine outlook={qiOutlook(game)} stopOnly />

      {/* Under the seat, in the order the page is used: the day's notices, then the breakthrough the
          base fills toward (a design review, 2026-11-13), then the rest. The base and its meters
          live in the seat, beside Now (the clean-up of 2026-11-25). */}
      <div className="col stack-4 cultivation-column">
        <DailyFortune />
        <EnlightenmentCard />
        <GuardCard />
        <RealmNotice />
        <RealmArrival />
        <HeavensJealousyPanel />
        {s.playSec > 3600 && <StatsAsk />}
        {isLastStage(s) && s.circulation.phase === 'stabilize' ? <BreakthroughPanel onStorm={onStorm} /> : <NextBreakthrough />}
        {s.storm?.byHand && <HandStorm />}
        <EffectsPanel />
        <PillsPanel />
        <RealmTrialPanel />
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
 * The road (the interface redesign, direction B, 2026-11-24, cleaned up 2026-11-25): the page's
 * painting as a band with the realm and stage; the realm's stages as a road with the one meter
 * filling now, when it fills, and the breakthrough's press beside it once it opens; then Now (what
 * you are doing, its one decision and what your last press did) beside the Cultivation Base (its
 * phase, purity and turbulence), with the seated cultivator. Each thing is said once: the goal lives
 * in the top bar, the phase in the base, the filling meter on the road.
 */
function CultivationSeat({ stageKey, stageArrived }: { stageKey: string; stageArrived: boolean }) {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const realm = REALMS[p.realm];
  const meditating = s.action?.type === 'meditate';
  const openGuide = useOpenGuide();
  const art = headerArt('cultivation');
  const rate = cultivationRate(s, game.mods());
  const med = meditationRate(s, game.mods());
  const trickle = rate.total * PASSIVE_CULTIVATION;
  return (
    <div className={`cult-road-page ${meditating ? '' : 'idle'}`}>
      <header className={`cult-band ${art ? 'has-art' : ''}`} data-bleed>
        {art && <img className="cult-band-art" src={art} alt="" aria-hidden="true" />}
        <span className="page-seal" aria-hidden="true">
          <span className="han">{PAGE_SEAL.cultivation}</span>
        </span>
        <div className="cult-band-title">
          <h1 id="cult-title">{realmTitle(p.realm)}</h1>
          <div className="cult-band-stage">
            <span key={stageKey} className={stageArrived ? 'stage-arrived' : undefined}>
              {realm.stageNames[p.stage]}
            </span>
          </div>
        </div>
        {openGuide && (
          <button className="small cult-band-guide" onClick={() => openGuide('cultivation')} aria-label="Guide to this page">
            Guide
          </button>
        )}
      </header>

      <StageRoad />

      <div className="cult-grid">
        <section className="cult-now" aria-labelledby="cult-now-h">
          <h2 id="cult-now-h" className="cult-h">
            Now
          </h2>
          <SeatActivity perSec={meditating ? med.perSec : trickle} meditating={meditating} />
          <div className="cult-decision">
            {meditating ? (
              <>
                <GuideControls />
                <FirstQi />
                <button className="small" data-tour="meditate" onClick={() => game.stopAction()}>
                  Stop meditating
                </button>
              </>
            ) : (
              <>
                <button className="primary cult-primary" data-tour="meditate" data-focus={MEDITATE_FOCUS} onClick={() => game.meditate()}>
                  Enter meditation
                </button>
                {/* What the button gives, beside it (it replaced the page's "Start here" card and its
                    Got it). The Next goal lights the button itself when pressed, so this no longer
                    says the goal again (roadmap stage 55). Meditation's own rate, where the line above
                    gives the trickle, so the two are never mistaken for each other. */}
                <span className="cult-hint text-sm">
                  Gathers <span className="num">{fmt(med.perSec, 2)}</span> qi/s and moves you along the road.
                </span>
              </>
            )}
          </div>
          <div className="cult-settings">
            <CirculationSettings />
            <QiDiversion />
            <KeepUpSeat />
          </div>
        </section>

        <SeatBase />

        <div className="cult-figure">
          <BodyMap seated />
        </div>
      </div>
    </div>
  );
}

/**
 * What you are doing, and how fast it goes, with the way to where that speed comes from: the
 * breakdown in the base beside it, opened and brought into view. Meditation's rate and the idle
 * trickle are named differently, so neither reads as the other.
 */
function SeatActivity({ perSec, meditating }: { perSec: number; meditating: boolean }) {
  const s = useGame().state;
  return (
    <div className="cult-activity">
      <span className="cult-doing">{activityLabel(s)}</span>
      <button
        type="button"
        className="link-button cult-rate"
        onClick={() => focusOnPage('speed')}
        aria-label={`${fmt(perSec, 2)} qi/s ${meditating ? '' : 'passive trickle '}Breakdown`}
      >
        <span className="num">{fmt(perSec, 2)}</span> qi/s{!meditating && ' passive trickle'}
        <span className="cult-rate-more">Breakdown</span>
      </button>
    </div>
  );
}

/**
 * The realm's stages as a road: those behind you filled, the one you stand on lit, those ahead
 * open, and the breakthrough at its end, gold once it is open (the game's one earned gold). Under
 * it the meter filling now and when it fills, a line held open so nothing moves as it changes.
 */
function StageRoad() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const c = s.circulation;
  const realm = REALMS[p.realm];
  const meditating = s.action?.type === 'meditate';
  const req = currentRequirement(s);
  const filling = c.phase === 'accumulate';
  const next = REALMS[p.realm + 1];
  const open = !!next && nextRealmAvailable(s);
  const atPeak = isLastStage(s) && c.phase === 'stabilize' && open;
  // The engine's own check (attemptBreakthrough refuses while any of these is unmet), so the road
  // never says "open" while the top bar still names a Dao or a lord to reach first (2026-11-25).
  // With the pills already ticked, so the chance here is the one the panel's button shows.
  const picks = atPeak ? s.breakthroughPicks.filter((id) => breakthroughPills(s).includes(id)) : [];
  const preview = atPeak ? breakthroughChance(game, picks) : null;
  const outstanding = preview ? preview.requirements.filter((r) => !r.met) : [];
  const stabilized = atPeak && c.stability >= 100;
  const ready = stabilized && outstanding.length === 0;
  // Full, but something else is asked first: the press still opens the preparation, and the line
  // says what is outstanding, where the attempt is made.
  const waiting = stabilized && outstanding.length > 0;
  const toBreakthrough = () => {
    const heading = document.getElementById('breakthrough-heading');
    heading?.scrollIntoView({ block: 'start' });
    heading?.focus({ preventScroll: true });
  };
  // On a phone the strip scrolls sideways: the side that still hides stages fades (seat.css), so a
  // word cut at the edge reads as more this way, not as broken (owner's phone, 2026-12-07).
  const strip = useScrollCue<HTMLOListElement>();
  // The stage you stand on, in sight in the strip (only the strip scrolls, never the page).
  useEffect(() => {
    const ol = strip.current;
    const here = ol?.querySelector<HTMLElement>('[aria-current="step"]');
    if (ol && here) ol.scrollLeft = Math.max(0, here.offsetLeft - ol.clientWidth / 2 + here.offsetWidth / 2);
  }, [p.realm, p.stage]);
  return (
    <section className="cult-road" role="region" aria-label="Cultivation progress">
      {/* A sideways strip when the stages outrun the width (a phone): reachable by keyboard to scroll it,
          and turned to the stage you stand on. */}
      <ol ref={strip} className="cult-steps" aria-label={`The road through ${realm.name}`} tabIndex={0} data-scroll-x>
        {realm.stageNames.map((name, i) => {
          const at = i < p.stage ? 'done' : i === p.stage ? 'here' : 'ahead';
          return (
            <li key={name} className={`cult-step ${at}`} aria-current={at === 'here' ? 'step' : undefined}>
              <span className="cult-dot" aria-hidden="true" />
              <span className="cult-step-name">
                {/* "Level 1, 2, 3 … 9": the word once, then the numbers (copy check, 2026-12-01). A
                    screen reader still hears "Level" on each. Named stages (Early … Peak) stay whole. */}
                {i > 0 && /^Level \d+$/.test(name) ? (
                  <>
                    <span className="sr-only">Level </span>
                    {name.slice(6)}
                  </>
                ) : (
                  name
                )}
                {at === 'done' && <span className="sr-only">, passed</span>}
              </span>
            </li>
          );
        })}
        <li className={`cult-step gate ${ready ? 'open' : ''}`}>
          <span className="cult-dot" aria-hidden="true" />
          <span className="cult-step-name">{next ? (open ? `Breakthrough: ${next.name}` : `${next.name}, sealed for now`) : 'The peak of the known world'}</span>
        </li>
      </ol>
      {/* The one meter filling now (qi, then stability), and once the breakthrough opens, its press
          on the same row as the full bar it resolves. */}
      <div className={`cult-meter ${ready || waiting ? 'ready' : ''}`}>
        {filling ? (
          <Bar tall kind="violet" value={p.cultivation} max={req} label={`Qi ${fmt(p.cultivation)} / ${fmt(req)}`} />
        ) : (
          <Bar tall kind="qi" trail value={c.stability} max={100} label={`Stability ${c.stability.toFixed(0)} / 100`} />
        )}
        {(ready || waiting) && (
          <button className={ready ? 'gold-action' : ''} onClick={toBreakthrough}>
            Prepare the breakthrough{ready && preview ? <span className="num"> · {chancePct(preview.chance)}</span> : null}
          </button>
        )}
      </div>
      <div className={`cult-when text-sm ${ready ? 'cult-open' : ''}`}>
        {ready ? (
          <>
            <span className="cult-milestone-han" aria-hidden="true">
              破境
            </span>{' '}
            <strong>The breakthrough to {next.name} is open.</strong> Choose your pills and face it when you are ready.
          </>
        ) : waiting ? (
          <span>
            <strong>The base is full.</strong> Before {next.name}: {outstanding.map((r) => r.label).join('; ')}.
          </span>
        ) : meditating ? (
          <TimeToNext />
        ) : (
          <span className="muted">Paused: the road moves only while you meditate.</span>
        )}
      </div>
    </section>
  );
}

/**
 * Just now: what your last Guide Qi did, or the stage you last reached, kept under the button until
 * the next thing happens (long enough to read, where the old flash lasted under a second). One line
 * of fixed height, so nothing under it moves as it changes.
 */
function JustNow() {
  const game = useGame();
  const s = game.state;
  const p = s.player;
  const [items, setItems] = useState<{ id: number; text: string; tone: string }[]>([]);
  const seen = useRef({ at: game.lastGuide?.at ?? 0, stage: `${p.realm}:${p.stage}`, n: 0 });
  const guide = game.lastGuide;
  const stage = `${p.realm}:${p.stage}`;
  useEffect(() => {
    const add = (text: string, tone: string) => {
      const id = ++seen.current.n;
      setItems((list) => [{ id, text, tone }, ...list].slice(0, 4));
    };
    if (guide && guide.at !== seen.current.at) {
      seen.current.at = guide.at;
      add(
        guide.result === 'resonance' ? 'Resonance: this lap yields more' : guide.result === 'miss' ? 'Misstep: the qi churns, and turbulence rises' : guide.result === 'blocked' ? 'The route is blocked' : 'Guided: the qi follows the route',
        guide.result === 'resonance' ? 'jade' : guide.result === 'miss' ? 'danger-text' : guide.result === 'blocked' ? 'warning-text' : 'muted',
      );
    }
    if (stage !== seen.current.stage) {
      seen.current.stage = stage;
      add(`Reached ${REALMS[p.realm].stageNames[p.stage]}`, 'jade');
    }
  }, [guide, stage, p.realm, p.stage]);
  const last = items[0];
  return (
    <div className={`guide-feedback cult-just ${last?.tone ?? ''}`} aria-live="polite">
      {last && (
        <>
          <span className="sr-only">Just now: </span>
          {last.text}
        </>
      )}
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
  // Not a live region: the countdown changes every second, and a screen reader read it out every time.
  return (
    <div className={`text-sm ${next.open ? 'jade' : 'muted'}`}>
      {next.open ? `The ${next.def.name} is open for ${left} more. Enter it from Combat, World Events.` : `The ${next.def.name} opens in ${left}.`} <RealClock />
    </div>
  );
}

/**
 * On arriving in a realm, the one thing it newly lets you do and where (the Foundations audit, 8 Dec
 * 2026): every realm raises how far a profession and a martial path can climb. Said through the
 * realm's first stage, then left to the profession pages.
 */
function RealmArrival() {
  const s = useGame().state;
  const r = s.player.realm;
  if (r === 0 || s.player.stage > 0) return null;
  const was = professionCap(r - 1);
  const now = professionCap(r);
  const pathWas = REALMS[r - 1].skillCap;
  const pathNow = REALMS[r].skillCap;
  if (now <= was && pathNow <= pathWas) return null;
  return (
    <div className="text-sm jade">
      New in {REALMS[r].name}:{' '}
      {now > was ? `your professions can climb to level ${now} (they stopped at ${was}), and the recipes up to it wait on each profession's page` : ''}
      {now > was && pathNow > pathWas ? '; ' : ''}
      {pathNow > pathWas ? `your martial path can climb to level ${pathNow} on the Combat page` : ''}.
    </div>
  );
}

/** The seen-once key for the first-qi line (tutorial.seen, as a page's own introduction is kept). */
const FIRST_QI = 'first-qi';

/**
 * The first time qi rises, a plain word that meditation carries on by itself and what Guide Qi adds
 * (roadmap stage 55). New players watched the pulse and thought they had to press on every beat to
 * get anywhere. Once, in the first realm, until understood; never with guidance turned off.
 */
function FirstQi() {
  const game = useGame();
  const s = game.state;
  const risen = s.player.stage > 0 || s.player.cultivation > 0;
  // Not while the first seal is being opened: Guide Qi's button is not there yet to be spoken of.
  if (s.player.realm > 0 || s.legacy.lives > 0 || !risen || firstBlockedIndex(s) >= 0 || introSeen(s, FIRST_QI)) return null;
  return (
    <div className="first-qi col stack-1" role="note">
      <span className="text-sm">
        Your qi is rising. Meditation carries on by itself, even with the game closed. To take part, press Guide Qi as the pulse reaches a
        glowing acupoint: each hit adds resonance, a little more qi that lap.
      </span>
      <button type="button" className="small" onClick={() => game.dismissIntro(FIRST_QI)}>
        Got it
      </button>
    </div>
  );
}

/** Guide Qi and what the last press did, or the sealed acupoint the qi is hammering at. */
function GuideControls() {
  const game = useGame();
  const s = game.state;
  const c = s.circulation;
  const meditating = s.action?.type === 'meditate';
  const blocked = firstBlockedIndex(s);
  const blockedPoint = blocked >= 0 ? routeDef(c.route).points[blocked] : null;
  return (
    <>
      {blockedPoint ? (
        // Said as progress, not as a fault: it is the first thing a new cultivator sees after pressing
        // Enter meditation, and warning orange read as having done something wrong (2026-11-25).
        <div className="text-sm">
          Opening {ACUPOINTS[blockedPoint].name}: qi works at its seal ({fmt(c.openingProgress[blockedPoint] ?? 0)} / {fmt(acupointCost(s, blockedPoint))}). Laps
          yield only a trickle until it opens.
        </div>
      ) : (
        <>
          {/* Pressed, not clicked, so the press lands on the beat the eye saw; a keyboard's Enter
              arrives as a click with no pointer (detail 0) and is let through. */}
          {/* On the press itself (a tap's mouse events come a beat late), and first in its column so
              on a phone it sits right under the figure, where the pulse is. */}
          {/* Space with the focus on the button is the button's own, and guides on the way down like
              the pointer. The click a browser makes as the key comes back up is stopped (Firefox makes
              it even when the key going down was taken), so one press of Space is one press here. */}
          <button
            className="primary guide-button"
            disabled={!meditating}
            onPointerDown={(e) => {
              e.preventDefault();
              game.guide(e.pointerType === 'touch');
            }}
            onKeyDown={(e) => {
              if (e.code !== 'Space') return;
              e.preventDefault();
              if (!e.repeat) game.guide();
            }}
            onKeyUp={(e) => {
              if (e.code === 'Space') e.preventDefault();
            }}
            onClick={(e) => {
              if (e.detail === 0) game.guide();
            }}
          >
            ✦ Guide Qi <span className="key-hint text-sm">(Space)</span>
          </button>
          {/* What the press did, said once and held until the next thing happens. */}
          <JustNow />
          <div className="faint text-xs">
            Press, or tap the figure, as the pulse reaches a glowing acupoint.
            <span className="detail-2">
              {' '}
              Resonance: +{pct(c.resonance)} this lap (max {pct(RESONANCE_MAX)}).
            </span>
          </div>
        </>
      )}
    </>
  );
}

/**
 * The route and the pace, with what they do folded below.
 *
 * In view with no click (roadmap stage 40, Fish: "not a huge fan of having to click to view the
 * cultivation options"), except for a new cultivator in their first life and first realm, whose
 * first minutes need one thing to look at: for them it sits under Adjust circulation, a fold that
 * names the route and pace in use and starts closed like every fold (roadmap stage 55).
 */
function CirculationSettings() {
  const s = useGame().state;
  const newcomer = s.legacy.lives === 0 && s.player.realm === 0;
  if (!newcomer) return <CirculationControls />;
  const c = s.circulation;
  return (
    <details className="circulation-fold">
      <summary className="text-sm" style={{ cursor: 'pointer' }}>
        Adjust circulation{' '}
        <span className="faint">
          · {routeDef(c.route).name}, {PACES[c.pace].name}
        </span>
      </summary>
      <div className="mt-2">
        <CirculationControls />
      </div>
    </details>
  );
}

function CirculationControls() {
  const game = useGame();
  const s = game.state;
  const c = s.circulation;
  const route = routeDef(c.route);
  return (
    <div className="col stack-1 circulation-settings">
      <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
        <select aria-label="Circulation route" value={c.route} onChange={(e) => game.setRoute(e.target.value)} style={{ flex: '1 1 160px', minWidth: 0 }}>
          {availableRoutes(s).map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} (×{r.yield} qi)
            </option>
          ))}
        </select>
        <div className="segmented" role="group" aria-label="Pace">
          {(Object.keys(PACES) as PaceId[]).map((id) => (
            <button key={id} className={c.pace === id ? 'active' : ''} aria-pressed={c.pace === id} onClick={() => game.setPace(id)} title={PACES[id].description}>
              {PACES[id].name}
            </button>
          ))}
        </div>
      </div>
      {/* The pace's gain and its strain, in view where it is chosen (the Foundations audit, 8 Dec 2026). */}
      <span className="faint text-xs">
        {PACES[c.pace].name}: qi ×{PACES[c.pace].speed}, stability ×{PACES[c.pace].stability}, turbulence ×{PACES[c.pace].turbulence}
        {PACES[c.pace].purity < 0 ? ', and it muddies purity' : ''}.
      </span>
      <details className="detail-2">
        <summary className="faint text-xs" style={{ cursor: 'pointer' }}>
          What the route and pace do
        </summary>
        <div className="col stack-1 mt-2">
          <div className="faint text-xs">{route.description}</div>
          <div className="faint text-xs">{PACES[c.pace].description}</div>
          <div className="kv">
            <span>Lap time</span>
            <span>{lapSeconds(s).toFixed(1)}s</span>
            <span>Qi per lap</span>
            <span>{fmt(qiPerLap(game), 1)}</span>
            <span>Stability per lap</span>
            <span>{stabilityPerLap(game).toFixed(1)}</span>
          </div>
        </div>
      </details>
    </div>
  );
}

/** Where a share of the qi is going right now: a state, not a setting, so it stays out of the fold. */
function QiDiversion() {
  const s = useGame().state;
  return (
    <>
      {/* Where a share of the qi is going right now: a state, not a setting, so it stays out of the fold. */}
      <div className="kv detail-2">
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
    </>
  );
}

/**
 * The Cultivation Base, in the seat beside Now (it replaced the seat's Just now and Next, which said
 * again what the top bar and the road already said): the phase and what it means, purity and
 * turbulence, the flaws, and the speed's arithmetic folded. Qi and stability are the road's one
 * filling meter above, so they are not drawn twice; stability shows here only while it is not the
 * road's meter (a stage still filling with qi), as the "nothing yet" bar it is.
 */
function SeatBase() {
  const game = useGame();
  const s = game.state;
  const c = s.circulation;
  const rate = cultivationRate(s, game.mods());
  const med = meditationRate(s, game.mods());
  const cap = purityCap(game);
  // The warning comes on at the limit and goes off only a few points under it. Turbulence hovering at
  // the limit used to flicker the line in and out, moving the bars below it while you read them.
  const turbulentRef = useRef(false);
  const turbulent = c.turbulence >= TURBULENCE_WARNING || (turbulentRef.current && c.turbulence >= TURBULENCE_WARNING - TURBULENCE_EASE);
  turbulentRef.current = turbulent;

  return (
    <section className="cult-base" aria-labelledby="cult-base-h">
      <h2 id="cult-base-h" className="cult-h">
        Cultivation Base
      </h2>
      <div className="phase-steps detail-2">
        {(['settle', 'accumulate', 'stabilize'] as const).map((ph) => (
          <span key={ph} className={c.phase === ph ? 'active' : ''}>
            {PHASE_INFO[ph].name}
          </span>
        ))}
      </div>
      <div className="muted text-sm">
        <span className="detail-simple-only">{PHASE_INFO[c.phase].name}: </span>
        {/* At a full peak the qi and stability go on past the goal (roadmap stage 59), so nothing is wasted there. */}
        {atFullPeak(s)
          ? 'Your base is full at the peak. The breakthrough is open, and more circulating presses past the goal.'
          : PHASE_INFO[c.phase].text}{' '}
        {/* What moves this phase's bar, at your own lap (the Foundations audit, 8 Dec 2026). */}
        {!atFullPeak(s) && c.phase === 'accumulate' && <span>Each lap adds about {fmt(qiPerLap(game), 1)} qi.</span>}
        {!atFullPeak(s) && c.phase === 'stabilize' && (
          <span>
            Each lap adds {stabilityPerLap(game).toFixed(1)} stability of 100{c.pace !== 'gentle' ? '; a Gentle pace steadies faster' : ''}.
          </span>
        )}
      </div>

      {c.phase === 'accumulate' && <StabilityMeter />}
      <PurityMeter cap={cap} />
      <details className="detail-2 cult-fold">
        <summary className="faint text-xs">Why purity stops at {cap}</summary>
        <PurityCapLine cap={cap} />
      </details>
      <TurbulenceMeter turbulent={turbulent} />
      {stageStrain(s) > 1 && <div className="faint text-xs">This stage strains your meridians: {Math.round((stageStrain(s) - 1) * 100)}% more turbulence.</div>}
      {turbulent && <TurbulenceWarning />}
      <FlawControls />

      {/* Folded, so it costs nothing to show at the standard level of detail as well as the full. */}
      {/* The one hour, season or weather bonus on cultivation, and when it ends (the Foundations audit, 8 Dec 2026). */}
      <CultivationSkyLine />
      {/* Shown at every level of detail: the seat's qi/s and the Overview both lead here. */}
      <details className="cult-speed">
        <summary className="muted text-sm" style={{ cursor: 'pointer' }}>Cultivation speed breakdown</summary>
        <div className="kv mt-2">
          <span>Cultivation speed</span>
          <span className="gold">{fmt(rate.total, 2)} qi/s</span>
          <span>Passive trickle (not meditating)</span>
          <span>{fmt(rate.total * PASSIVE_CULTIVATION, 2)} qi/s</span>
          <span>Meditating, per lap of {fmt(med.lapSec, 1)}s</span>
          <span>{fmt(med.perLap, 2)} qi</span>
          <span>Meditating, steady</span>
          <span>{fmt(med.perSec, 2)} qi/s</span>
        </div>
        {rate.floored && <div className="faint text-xs mt-2">Your penalties stop at -90%, so you still cultivate at a tenth of your speed.</div>}
        <StatSum>
          {/* Where "Where it comes from" lands: both folds above it open, and it is brought into view. */}
          <div data-focus="speed" tabIndex={-1} className="cult-speed-target" aria-label="Where the cultivation speed comes from">
            <SumRows
              rows={rate.steps.map((st, i) => ({ label: i === 0 ? st.label : `× ${st.label}`, text: st.text, sub: st.sub }))}
              total={{ label: 'Cultivation speed', text: `${fmt(rate.total, 2)} qi/s` }}
            />
          </div>
          <SumRows
            title="While meditating"
            rows={[
              { label: 'Cultivation speed', text: `${fmt(rate.total, 2)} qi/s` },
              { label: '× Route yield', text: `×${+med.routeYield.toFixed(2)}` },
              { label: '× Resonance on this lap', text: `×${(1 + med.resonance).toFixed(2)}` },
              { label: '× Pace of the lap', text: `×${+(med.perSec / (rate.total * med.routeYield * (1 + med.resonance) || 1)).toFixed(2)}` },
            ]}
            total={{ label: 'Qi a second, steady', text: `${fmt(med.perSec, 2)} qi/s` }}
          />
        </StatSum>
      </details>
    </section>
  );
}

function StabilityMeter() {
  const c = useGame().state.circulation;
  return (
    <div className="meter-row">
      <span>Stability</span>
      {/* Drawn by hand (the shared Bar has no "nothing yet" state or cap mark), so named here the way Bar names its own. */}
      <div
        className="bar tall stability"
        role="progressbar"
        aria-label="Stability"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={c.phase === 'accumulate' ? 0 : Math.round(c.stability)}
      >
        <div className="fill" style={{ transform: `scaleX(${c.phase === 'accumulate' ? 0 : c.stability / 100})` }} />
        <div className="label">{c.phase === 'accumulate' ? '·' : `${c.stability.toFixed(0)} / 100`}</div>
      </div>
    </div>
  );
}

function PurityMeter({ cap }: { cap: number }) {
  const c = useGame().state.circulation;
  return (
    <div className="meter-row detail-2">
      <span><Term k="qiPurity" /></span>
      <div
        className="bar gold"
        role="progressbar"
        aria-label={`Qi purity, ${c.purity.toFixed(1)} of a maximum ${cap}`}
        aria-valuemin={0}
        aria-valuemax={Math.max(100, cap)}
        aria-valuenow={Math.round(c.purity)}
      >
        <div className="fill" style={{ transform: `scaleX(${Math.min(1, c.purity / Math.max(100, cap))})` }} />
        {cap < 100 && <div className="cap-mark" style={{ left: `${cap}%` }} title={`Cap ${cap} (flaws)`} />}
        <div className="label">
          {c.purity.toFixed(1)} / {cap} max
        </div>
      </div>
    </div>
  );
}

function TurbulenceMeter({ turbulent }: { turbulent: boolean }) {
  const c = useGame().state.circulation;
  return (
    <div className="meter-row detail-2">
      <span className={turbulent ? 'danger-text' : ''}><Term k="turbulence" /></span>
      <div
        className="bar turbulence"
        role="progressbar"
        aria-label="Turbulence, deviation at 100"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(c.turbulence)}
      >
        <div className="fill" style={{ transform: `scaleX(${Math.min(1, c.turbulence / 100)})` }} />
        <div className="label">{c.turbulence.toFixed(0)}</div>
      </div>
    </div>
  );
}

/** Turbulence near deviation: say so, and offer the pace one step gentler (the pace itself is folded). */
function TurbulenceWarning() {
  const game = useGame();
  const c = game.state.circulation;
  const paceOrder = Object.keys(PACES) as PaceId[];
  const slowerPace = paceOrder[paceOrder.indexOf(c.pace) - 1] as PaceId | undefined;
  return (
    <div className="spread wrap">
      <span className="danger-text text-sm">Your qi is turbulent. Slow your pace or it will deviate at 100.</span>
      {slowerPace && (
        <button className="small" onClick={() => game.setPace(slowerPace)}>
          Slow to {PACES[slowerPace].name}
        </button>
      )}
    </div>
  );
}

/** Foundation flaws: the count, tearing a flawed path down, and forcing an advance at the cost of another. */
function FlawControls() {
  const game = useGame();
  const s = game.state;
  const c = s.circulation;
  const [forceArmed, setForceArmed] = useState(false);
  if (forceArmed && !canForceAdvance(s)) setForceArmed(false);
  return (
    <div className="spread">
      {/* A count of zero is a statistic and hides at Simple. A flaw you actually carry is
          permanent damage to this realm, and it stays on screen at every level. */}
      <span className={c.flaws ? 'warning-text' : 'faint detail-2'}>Foundation Flaws: {c.flaws}</span>
      {/* Tear a flawed path down (roadmap stage 54): once a life, back to the realm's first stage, flaws gone. */}
      {c.flaws > 0 && !tearDownBlocker(s) && (
        <ConfirmButton
          className="small"
          question={`Tear your path down to the first stage of ${realmTitle(s.player.realm)}? Every flaw goes, and so does this realm's cultivation. Once a life.`}
          confirm="Tear it down"
          onConfirm={() => game.tearDownPath()}
        >
          Tear down and rebuild
        </ConfirmButton>
      )}
      {/* Two presses, because the flaw is permanent for this realm and the button sits beside
          others a thumb can catch. The same button asks, then confirms, so keyboard focus stays on it. */}
      {canForceAdvance(s) && (
        <span className="row">
          <button
            key="force"
            className="small danger"
            onClick={() => {
              if (!forceArmed) return setForceArmed(true);
              setForceArmed(false);
              game.forceAdvance();
            }}
            title="Advance now at the cost of a permanent flaw for this realm"
          >
            {forceArmed ? 'Confirm: +1 permanent flaw' : 'Force advance (+1 flaw)'}
          </button>
          {forceArmed && (
            <button className="small" onClick={() => setForceArmed(false)}>
              Cancel
            </button>
          )}
        </span>
      )}
    </div>
  );
}

/** While meditating: about how long until the next thing on the base, at the rate you are going. */
function TimeToNext() {
  const game = useGame();
  const s = game.state;
  if (s.action?.type !== 'meditate') return null;
  // A sealed acupoint on the route leaves the base's own timer without an answer; the goal's lap-by-lap
  // reckoning counts the opening too, so the first sitting (whose route starts sealed) still says
  // what it is filling toward and when.
  const stageSec = firstBlockedIndex(s) >= 0 && s.circulation.phase !== 'settle' ? secondsToNextStage(game) : null;
  const next = timeToNext(game) ?? (stageSec !== null ? { what: isLastStage(s) ? ('breakthrough' as const) : ('level' as const), sec: stageSec } : null);
  if (!next) return null;
  // The same reckoning as the goal at the top of the page (goals.ts), lap by lap, so the two never
  // say different times (Bubacz). Settling a new realm is only stability, which both count alike.
  const sec = next.what === 'settled' ? next.sec : (secondsToNextStage(game) ?? next.sec);
  if (sec < 1) return null;
  const when = duration(sec);
  // Not a live region, for the same reason as RealmNotice: the time ticks down every second.
  return (
    <span className="text-sm jade">
      {/* Why you wait, as soon as it is the reason (roadmap stage 55): the qi is full and only
          stability is left to fill. */}
      {s.circulation.phase === 'stabilize' && next.what !== 'settled' && (
        <span className="muted">The qi is full; the stability bar is your base steadying. </span>
      )}
      {next.what === 'settled'
        ? `Your new realm settles in about ${when}.`
        : next.what === 'breakthrough'
          ? // At the last realm there is no breakthrough to be ready for.
            nextRealmAvailable(s)
            ? `Ready to attempt the breakthrough in about ${when}.`
            : `The base is full in about ${when}.`
          : `${REALMS[s.player.realm].stageNames[s.player.stage + 1]} in about ${when}.`}
    </span>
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
      <div className="faint text-xs detail-2">Decided by {o.standsOn.join(', ')}, and a roll of luck. Raise any of them before you try.</div>
    </div>
  );
}

/** The deed asked at this peak (roadmap stage 59): never required, a steadier and finer breakthrough once done. */
function PeakDeed() {
  const game = useGame();
  const deed = currentDeed(game.state);
  if (!deed) return null;
  const far = deed.id === 'farLand' && !deed.done ? deedFromName(game.state) : null;
  return (
    <div className="text-sm">
      <ul className="req-list optional">
        <li className={deed.done ? 'met' : ''}>
          Deed at the peak: <strong>{deed.name}</strong>
          {deed.done ? ', done.' : <>. {deed.ask}{far && <> You stood in {far}.</>}</>}
        </li>
      </ul>
      <div className="faint text-xs">Optional. Done, it adds {Math.round(PEAK_DEED_CHANCE * 100)}% to the chance and makes the breakthrough finer.</div>
    </div>
  );
}

/** A breakthrough past Nascent Soul, graded by a short list with no luck in it (roadmap stage 59). */
function BreakthroughGrade({ target }: { target: number }) {
  const game = useGame();
  const s = game.state;
  if (!plainGraded(target)) return null;
  const checks = gradeChecks(s);
  const grade = BREAKTHROUGH_GRADES.find((x) => x.id === gradeNow(s))!;
  return (
    <div className="text-sm col stack-1">
      <div>
        If you broke through now: <strong className="gold">{grade.name}</strong>
        {grade.statPct > 0 ? `, ${REALMS[target].name}'s base stats +${grade.statPct}%.` : ', no gain to base stats.'}
      </div>
      <ul className="req-list optional">
        {checks.slice(1).map((c) => (
          <li key={c.label} className={c.met ? 'met' : ''}>
            {c.label}
          </li>
        ))}
      </ul>
      <NextGradeLine checks={checks} gradeId={grade.id} target={target} />
      <div className="faint text-xs">Each of these and the deed is a step up: Fine, Perfect, and all four Heavenly (+5%). A clean breakthrough scene makes up for one.</div>
    </div>
  );
}

/** The next grade up and the one step that would reach it, before any time is spent (the Foundations audit, 8 Dec 2026). */
function NextGradeLine({ checks, gradeId, target }: { checks: { label: string; met: boolean }[]; gradeId: string; target: number }) {
  const i = BREAKTHROUGH_GRADES.findIndex((x) => x.id === gradeId);
  const up = BREAKTHROUGH_GRADES[i + 1];
  const step = checks.slice(1).find((c) => !c.met);
  if (!up || !step) return null;
  return (
    <div className="text-sm">
      Next grade, <strong>{up.name}</strong> ({up.statPct > 0 ? `${REALMS[target].name}'s base stats +${up.statPct}%` : 'no gain to base stats'}): one more step, such as{' '}
      {step.label.charAt(0).toLowerCase() + step.label.slice(1)}.
    </div>
  );
}

/** Pushing past the goal (roadmap stage 59): stability gathered at a full peak, in steps that each take longer. */
function PushPastGoal({ target }: { target: number }) {
  const game = useGame();
  const s = game.state;
  if (!atFullPeak(s)) return null;
  const push = pushNow(s);
  const full = push.level >= PUSH_STEPS.length;
  return (
    <div className="col stack-1 push-line">
      <div>
        Pressed past the goal: <strong>{push.level} of {PUSH_STEPS.length}</strong>
        {push.level > 0 ? `, ${REALMS[target].name}'s base stats +${push.level * PUSH_PCT}%` : ''}.
      </div>
      {!full && <Bar value={push.into} max={push.need} label={`Step ${push.level + 1}: ${fmtInt(push.into)} / ${fmtInt(push.need)} stability`} />}
      <div className="faint text-xs">
        {full
          ? 'You have pressed as far as it goes. Waiting longer gains nothing.'
          : `Keep circulating at the peak to press past the goal: each step adds ${PUSH_PCT}% to the new realm's base stats and takes longer than the last. Break through whenever you like.`}
      </div>
    </div>
  );
}

/** The step past a full peak (roadmap stage 59): the hidden tenth level, or a Great Perfection. */
function PastThePeak({ target }: { target: number }) {
  const game = useGame();
  const s = game.state;
  if (!atFullPeak(s) || !perfectionFound(s)) return null;
  const need = perfectionNeed(s);
  const have = perfectionQi(s);
  const reached = have >= need;
  const name = perfectionName(s.player.realm);
  return (
    <div className="col stack-1 push-line">
      <div>
        {reached ? (
          <>
            You have reached <strong>{name}</strong>: {REALMS[target].name}'s base stats +{PERFECTION_PCT}%, and a finer breakthrough.
          </>
        ) : (
          <>
            Toward <strong>{name}</strong>
          </>
        )}
      </div>
      {!reached && <Bar value={have} max={need} label={`${fmtInt(have)} / ${fmtInt(need)} qi`} />}
      {!reached && (
        <div className="faint text-xs">
          Optional. Qi gathered at a full peak goes toward it at half the pace, about as long again as the peak took. Reached, it adds {PERFECTION_PCT}% to {REALMS[target].name}'s base stats and makes the breakthrough
          finer.
        </div>
      )}
    </div>
  );
}

function BreakthroughPanel({ onStorm }: { onStorm?: () => void }) {
  const game = useGame();
  const s = game.state;
  // The pills ticked are kept in the save (roadmap stage 52): leave to brew one and they are still
  // ticked when you come back, a pill since used up simply drops out.
  const selected = s.breakthroughPicks;
  const setSelected = (ids: string[]) => game.setBreakthroughPicks(ids);
  const next = REALMS[s.player.realm + 1];
  const walkOn = useOutdoor();
  const go = useGo();

  if (!nextRealmAvailable(s)) {
    return (
      <section className="panel col" style={{ borderColor: 'var(--gold)' }}>
        <h3 className="gold">The Peak of {realmTitle(s.player.realm)}</h3>
        <div className="muted">{next ? `The road to ${next.name} is sealed for now.` : 'You stand at the peak of the known world.'}</div>
      </section>
    );
  }

  const pills = breakthroughPills(s);
  const offered = new Set(pills);
  const active = selected.filter((id) => offered.has(id));
  const preview = breakthroughChance(game, active);
  const ready = preview.requirements.every((r) => r.met);
  // The tribulation can be met out in the walk (Roadmap stage 2) by anyone who walks at all.
  const inPerson = !!onStorm && !!next.tribulation && walkOn && isUnlocked(s, 'world') && !inPersonBlocker(s);
  const trib = next.tribulation;
  const estimate = trib ? estimateTribulation(game, next.index) : null;
  const needs = trib ? tribulationNeeds(game, next.index) : null;

  // Laid out in the order the decision is made (a design review, 2026-11-13): what it asks, what
  // you would get, the storm in one line, the pills to take in, then the button. What used to stand
  // between them and the button (the chance breakdown, the storm's full arithmetic, the long
  // explanations) is folded, with its one number on the fold, so nothing is lost and the button is
  // no longer at the bottom of a wall of text.
  return (
    <section className="panel col breakthrough-panel" data-focus="breakthrough" style={{ borderColor: 'var(--violet)' }}>
      <div className="spread">
        <h3 id="breakthrough-heading" tabIndex={-1} style={{ color: 'var(--violet)' }}>
          Breakthrough: {next.name}
        </h3>
        <span className="gold text-xl" style={{ fontWeight: 600 }}>{chancePct(preview.chance)}</span>
      </div>
      {capLine(preview) && <div className="muted text-sm">{capLine(preview)}</div>}
      <ReadingOnBreakthroughLine />
      {/* What bars the attempt, said apart from what only betters it (the Foundations audit, 8 Dec 2026). */}
      <div className="muted text-xs">Needed before you can try</div>
      <ul className="req-list">
        {preview.requirements.map((r) => (
          <li key={r.label} className={r.met ? 'met' : ''}>
            {r.label}
            {/* A verb where the information is (DESIGN.md §4a). */}
            {!r.met && r.go && (
              <button className="small" style={{ marginInlineStart: 8 }} onClick={() => go(r.go!, r.focus)}>
                {r.go === 'dao' ? 'Go to Dao' : r.go === 'legacy' ? 'Go to Legacy' : 'Go there'}
              </button>
            )}
          </li>
        ))}
      </ul>
      <LordWays />
      {(currentDeed(s) || gradeOutlook(s, preview.chance, preview.steadied, effectiveLuck(s, game.mods())) || plainGraded(next.index)) && (
        <div className="muted text-xs">Optional: these make the breakthrough finer</div>
      )}
      <PeakDeed />
      <GradeOutlook chance={preview.chance} steadied={preview.steadied} />
      <BreakthroughGrade target={next.index} />

      {trib && estimate && (
        <TribulationOutlook trib={trib} estimate={estimate} needs={needs} />
      )}
      <HeavensFetters />
      <MindTrial />
      <MirrorAnswers />

      <PushPastGoal target={next.index} />
      <PastThePeak target={next.index} />
      <CoreSteadyChoice />
      <RealmPillHint target={next.index} />
      <PillChoices pills={pills} active={active} preview={preview} />
      <AfterAFailure target={next.index} preview={preview} pills={pills} active={active} />
      <WallGaveBack target={next.index} />

      {/* The press, its chance and its cost together (roadmap stage 55): the chance on the button, the
          cost said once beside it (it was said twice, once for each level of detail). */}
      <AtYourSide />
      <SceneChoice />
      <div className="col stack-1">
        <ReadyButton
          className="primary breakthrough-attempt"
          disabled={!ready}
          lines={() => beforeBreakthrough(game, active)}
          go="Attempt anyway"
          onGo={() => {
            game.attemptBreakthrough(active);
            setSelected([]);
          }}
        >
          Attempt breakthrough <span className="num">· {chancePct(preview.chance)}</span>
        </ReadyButton>
        <div className="faint text-xs">
          If it fails: your meridians tear for a while, 20–50% of your qi scatters (never more than {breakSetbackCapHours(game.state.player.realm + 1)} hours of your own meditation) and your stabilized base collapses. The pills you tick are used
          either way. A storm that breaks you takes half your qi, though never more than {setbackCapHours(game.state.player.realm + 1)} hours of your own
          meditation, and leaves you gravely hurt for two hours.
          {soulKeepsPct(game.state.soul.rank, game.state.soul.stage) > 0 ? ` Your soul holds ${soulKeepsPct(game.state.soul.rank, game.state.soul.stage)}% of either loss back.` : ''}
        </div>
      </div>

      {/* The two other ways to meet the storm, each with what it means beside it rather than in a
          paragraph under all three buttons. */}
      {trib && (inPerson || !s.storm) && <StormChoices inPerson={inPerson} ready={ready} active={active} onStorm={onStorm} />}

      <ChanceBreakdown preview={preview} />
    </section>
  );
}


/** The pills to take in, one grade of each: ticking one sets down any other grade of the same pill (pillsTaken). */
function PillChoices({ pills, active, preview }: { pills: string[]; active: string[]; preview: BreakthroughPreview }) {
  const game = useGame();
  const s = game.state;
  if (!pills.length) return null;
  const ticked = new Set(active);
  const baseOf = (id: string) => ITEMS[id]?.baseId ?? id;
  const toggle = (id: string) =>
    game.setBreakthroughPicks(ticked.has(id) ? active.filter((x) => x !== id) : [...active.filter((x) => baseOf(x) !== baseOf(id)), id]);
  return (
    <fieldset className="col stack-1 breakthrough-pills">
      <legend className="muted">Pills to consume during the attempt</legend>
      <span className="faint text-xs">One grade of each pill helps a try; the finest you tick is the one taken.</span>
      {pills.map((id) => (
        <label key={id} className="row" style={{ cursor: 'pointer' }}>
          <input type="checkbox" checked={ticked.has(id)} onChange={() => toggle(id)} />
          {ITEMS[id].icon} {itemName(id)} <span className="faint">×{s.bank[id]}</span>
          <span className="jade text-sm">+{pct(ITEMS[id].pill?.breakthroughBonus ?? 0)}</span>
          {ticked.has(id) && pillsTaken(s, active).includes(id) && (() => {
            const note = pillCapNote(ITEMS[id].pill?.breakthroughBonus ?? 0, preview.chance, breakthroughChance(game, active.filter((x) => x !== id)).chance, preview.cap);
            return note ? <span className="warning-text text-xs">{note}</span> : null;
          })()}
        </label>
      ))}
    </fieldset>
  );
}

/** Meeting the storm yourself: in person out in the world, or by hand on the page. */
function StormChoices({ inPerson, ready, active, onStorm }: { inPerson: boolean; ready: boolean; active: string[]; onStorm?: () => void }) {
  const game = useGame();
  const s = game.state;
  const setSelected = (ids: string[]) => game.setBreakthroughPicks(ids);
  return (
    <div className="col stack-2 storm-choices">
      <div className="muted text-sm">Or meet the storm yourself, and step out from under its bolts:</div>
      {inPerson && (
        <div className="col stack-1">
          <ReadyButton
            disabled={!ready}
            lines={() => beforeBreakthrough(game, active)}
            go="Face it anyway"
            onGo={() => {
              const outcome = game.faceTribulation(active);
              setSelected([]);
              if (outcome?.storm) onStorm?.();
            }}
          >
            ⚡ Face it in person
          </ReadyButton>
          <div className="faint text-xs">
            The storm comes down on you out in the world. Each bolt marks the ground first: get out from under the mark and it only
            grazes you, {Math.round(GRAZE * 100)}% weaker. Your Dao companion will take one bolt that would break you. Walk away and the rest strikes in full.
            {/* the Foundations audit, 8 Dec 2026: where the storm ends you. */}
            {' '}{ON_FOOT.storm.back}
            {s.legacy.seasonal && ` ${SEASON_BOLT_NOTE}`}
          </div>
        </div>
      )}
      {!s.storm && (
        <div className="col stack-1">
          <ReadyButton
            disabled={!ready}
            lines={() => beforeBreakthrough(game, active)}
            go="Face it anyway"
            onGo={() => {
              game.faceTribulationByHand(active);
              setSelected([]);
            }}
          >
            ✋ Face it by hand
          </ReadyButton>
          <div className="faint text-xs">
            The storm comes down on a disc of ground here: step out from under each bolt's mark with a click, a tap or the arrow keys, and the bolt
            is a graze.{s.legacy.seasonal && ` ${SEASON_BOLT_NOTE}`}
          </div>
        </div>
      )}
    </div>
  );
}

/** Where the chance comes from, folded, with its one number on the fold. */
function ChanceBreakdown({ preview }: { preview: BreakthroughPreview }) {
  return (
    <details className="detail-3">
      <summary className="muted text-sm">Where the {chancePct(preview.chance)} comes from</summary>
      <div className="kv">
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
    </details>
  );
}

/**
 * The storm, weighed before you go up: the survival odds on the fold and the one sentence of advice
 * under it, always in view; the arithmetic and where resistance comes from inside it.
 */
function TribulationOutlook({
  trib,
  estimate,
  needs,
}: {
  trib: NonNullable<(typeof REALMS)[number]['tribulation']>;
  estimate: ReturnType<typeof estimateTribulation>;
  needs: ReturnType<typeof tribulationNeeds> | null;
}) {
  const game = useGame();
  const s = game.state;
  if (!estimate) return null;
  const stakes = stormStakes(game, s.player.realm + 1, estimate);
  // The heavens' disfavour (systems/disfavour.ts): more bolts, and from the second step a heart demon.
  const steps = disfavourSteps(s);
  const demon = !!trib.heartDemon || steps.length >= DEMON_STEP;
  const bolts = needs?.bolts ?? trib.bolts;
  const odds = demon ? estimate.overall : estimate.lightning;
  return (
    <div className="col stack-1">
      <details className="tribulation-fold">
        <summary>
          <strong className="warning-text">
            ⚡ Heavenly Lightning Tribulation, {bolts} bolts{demon ? ' + Heart Demon' : ''}
          </strong>
          {/* Standard shows chances (src/data/detail.ts), and your odds of surviving heaven are the one
              chance on this page that matters most. On the fold, so they show with it shut. */}
          <span className="text-sm">
            {' '}
            · <span className={odds < 0.5 ? 'danger-text' : 'jade'}>{simulatedOdds(odds).startsWith('Survived') ? simulatedOdds(odds) : `survival ${simulatedOdds(odds)} (simulated)`}</span>
          </span>
        </summary>
        <StormDetails estimate={estimate} needs={needs} demon={demon} />
      </details>
      {/* What it spends and what losing costs, beside the odds (the Foundations audit, 8 Dec 2026). */}
      <StormAtStake stakes={stakes} />
      {/* What the storm wants, in one sentence: the later tribulations are passed by stacking
          resistance, and nothing used to say how much (docs/SPEC.md, "Tribulations with odds"). Out
          of the fold, because it is the advice. */}
      {/* A wicked name makes heaven angrier and the heart demon hungrier, and a demonic player at 4%
          could not see why (2026-11-16): said out of the fold, with the two numbers. */}
      <HeavensDisfavour demon={demon} realmDemon={!!trib.heartDemon} />
      <StormAdvice estimate={estimate} needs={needs} stakes={stakes} />
      <CourtTheHeavens />
    </div>
  );
}

/**
 * Courting the heavens (player reports 2026-12-04): a fiercer storm, chosen, for a finer breakthrough.
 * Each step makes up one check of the grade list; the odds above already count the storm asked for.
 */
function CourtTheHeavens() {
  const game = useGame();
  const s = game.state;
  if (courtBlocker(s)) return null;
  const step = courtStep(s);
  return (
    <label className="row wrap gap-2 text-sm">
      <span>Storm</span>
      <select aria-label="Court the heavens" value={step} onChange={(e) => game.setCourting(Number(e.target.value))} style={{ flex: '1 1 200px', minWidth: 0 }}>
        {COURT_STEPS.map((c, i) => (
          <option key={c.name} value={i}>
            {i === 0 ? c.name : `${c.name}: bolts ×${c.power}, ${Math.round(c.bolts * 100)}% more of them, grade +${i}`}
          </option>
        ))}
      </select>
      {step > 0 && <span className="warning-text">Fall in it and the breakthrough fails like any other, and its extra bolts refine you only if you win.</span>}
    </label>
  );
}


/**
 * What the storm's bolts would add to your Lightning Refinement (fair-play audit F1): each bolt
 * refines you once a life toward a realm, a lost storm only as far as the plain storm, a won one all
 * of it. Said before the storm, so a retry is not a surprise.
 */
function StormRefines({ needs }: { needs: NonNullable<StormNeeds> }) {
  const fall = Math.max(0, needs.plain - needs.refined);
  const win = Math.max(0, needs.bolts - needs.refined);
  return (
    <div className="kv">
      <span>Lightning Refinement</span>
      <span>
        {needs.refined === 0 && fall === win
          ? `a stack for every bolt you stand through, up to ${win}`
          : `up to ${fall} if you fall, ${win} if you win`}
        {needs.refined > 0 && <span className="muted text-sm"> · {needs.refined} of these bolts refined you already this life</span>}
      </span>
    </div>
  );
}

type StormEstimate = NonNullable<ReturnType<typeof estimateTribulation>>;
type StormNeeds = ReturnType<typeof tribulationNeeds> | null;

/** Inside the storm's fold: the odds, what you bring against it, and where resistance comes from. */
function StormDetails({ estimate, needs, demon }: { estimate: StormEstimate; needs: StormNeeds; demon: boolean }) {
  const s = useGame().state;
  return (
    <div className="col stack-1">
      <div className="kv">
        <span>Estimated survival (lightning)</span>
        <span className={estimate.lightning < 0.5 ? 'danger-text' : 'jade'}>{simulatedOdds(estimate.lightning)}</span>
        {demon && (
          <>
            <span>Estimated overall</span>
            <span className={estimate.overall < 0.5 ? 'danger-text' : 'jade'}>{simulatedOdds(estimate.overall)}</span>
          </>
        )}
      </div>
      {demon && <HeartDemonOdds />}
      {needs && <StormRefines needs={needs} />}
      <div className="kv detail-2">
        <span>Warding talismans</span>
        <span className={needs && needs.talismans < needs.bolts ? 'warning-text' : ''}>
          {needs ? `${Math.min(needs.talismans, needs.bolts)} of ${needs.bolts} bolts` : '—'}
        </span>
        <span>Tribulation resistance</span>
        <span>{needs ? `${needs.resistNow}% of ${Math.round(MAX_RESIST * 100)}%` : '—'}</span>
        <span>From what you are</span>
        <span>{needs ? `${needs.lastingNow}%${needs.lastingHeld > needs.lastingNow ? ` (you hold ${needs.lastingHeld}%)` : ''}` : '—'}</span>
        {needs && needs.lastingNow > Math.round(LASTING_FULL * 100) && (
          <>
            <span>What it spares you</span>
            <span>
              {wardsSpared(needs.lastingNow)}% of wards ({Math.max(0, Math.round(MAX_RESIST * 100) - needs.lastingNow)}% brought reaches{' '}
              {Math.round(MAX_RESIST * 100)}%, not {Math.round(MAX_WARD_RESIST * 100)}%)
              {sparedPills(needs.lastingNow) !== '0' && (
                <span className="faint text-xs">
                  {' '}
                  · about {sparedPills(needs.lastingNow)} Thunder-Warding Pill{sparedPills(needs.lastingNow) === '1' ? '' : 's'} fewer
                </span>
              )}
            </span>
          </>
        )}
        <span>From what you brought</span>
        <span className={needs && needs.wardsNow < Math.round(MAX_WARD_RESIST * 100) ? 'warning-text' : ''}>
          {needs ? `${needs.wardsNow}% of ${Math.round(MAX_WARD_RESIST * 100)}%${needs.wardsHeld > needs.wardsNow ? ` (you hold ${needs.wardsHeld}%)` : ''}` : '—'}
        </span>
        <span>Healing between bolts</span>
        <span>{s.autoHeal.itemId ? `${itemName(s.autoHeal.itemId)} ×${s.bank[s.autoHeal.itemId] ?? 0}` : 'None set (Combat page)'}</span>
      </div>
      <div className="faint text-xs">
        Heaven&rsquo;s anger differs from storm to storm, and luck tilts it. Resistance is counted in two parts. What you are (gear, Daos,
        your body, the Tribulation Warding Array, the Hairy Head mansion) counts whole up to {Math.round(LASTING_FULL * 100)}%, then{' '}
        {Math.round(LASTING_PER_DOUBLING * 100)} more each time what you hold doubles, toward {Math.round(MAX_LASTING_RESIST * 100)}%. What you bring
        for this storm (Thunder-Warding Pills, Heaven-Sheltering Talismans, Tribulation Lotus Pills, a life burned against heaven) counts up
        to {Math.round(MAX_WARD_RESIST * 100)}% and wears off, so it is brought again for each storm. A greater body draws a greater storm. A
        healing pill gives back at least a fifth of your vitality here. The heart demon answers to Dao Heart, Heart-Calming Pills and
        Heart-Mirror Talismans. Your current vitality is what you enter with.
      </div>
    </div>
  );
}

/**
 * What lasting resistance past LASTING_FULL spares you in wards, in points (players, 2026-12-04: "it
 * gives literally nothing"). With LASTING_FULL lasting, the full ward ceiling is needed to reach
 * MAX_RESIST; every point counted past it is a point not brought.
 */
function wardsSpared(lastingNow: number): number {
  return Math.max(0, Math.min(Math.round(MAX_WARD_RESIST * 100), lastingNow - Math.round(LASTING_FULL * 100)));
}

/** The same in Thunder-Warding Pills, to a half. */
function sparedPills(lastingNow: number): string {
  const each = ITEMS.thunder_warding_pill?.pill?.buff?.modifiers.find((m) => m.key === 'tribulationResistPct')?.value ?? 25;
  return String(Math.round((wardsSpared(lastingNow) / each) * 2) / 2);
}

/** What the storm will spend, and what a lost one costs: said before the attempt, not after. */
function StormAtStake({ stakes }: { stakes: StormStakes }) {
  const spend = [
    stakes.talismans > 0 ? `up to ${stakes.talismans} warding talisman${stakes.talismans === 1 ? '' : 's'}` : null,
    stakes.healId && stakes.heals > 0 ? `up to ${stakes.heals} × ${itemName(stakes.healId)}` : null,
  ].filter(Boolean);
  return (
    <div className="text-sm col" style={{ gap: 2 }}>
      <span>{spend.length ? `It spends ${spend.join(' and ')}.` : 'You bring no warding talismans or healing to spend.'}</span>
      <span className="muted">
        If the lightning breaks you: about {duration(stakes.lightningLossSec)} of meditation lost, two hours grievously injured, Dao Heart −5.
        {stakes.demonLossSec !== null &&
          ` If the heart demon wins: ${duration(stakes.demonLossSec) === duration(stakes.lightningLossSec) ? 'as much lost' : `about ${duration(stakes.demonLossSec)} lost`}, and a Heart Demon (−25% cultivation) until a Heart-Calming Pill cleanses it.`}
      </span>
    </div>
  );
}

/** What the storm wants, in one sentence. */
function StormAdvice({ estimate, needs, stakes }: { estimate: StormEstimate; needs: StormNeeds; stakes: StormStakes }) {
  const game = useGame();
  if (!needs) return null;
  // A weak heart is not answered with more wards: say which half of the storm is the danger first.
  if (stakes.danger === 'heart') {
    const parts = heartDemonParts(game.state, game.mods().heartDemonResist);
    const sum = (xs: { value: number }[]) => Math.round(xs.reduce((n, x) => n + x.value, 0));
    const { change } = heartDemonLesson(game.state, game.mods().heartDemonResist, { resolve: sum(parts.resolve), demon: sum(parts.demon) });
    return (
      <div className="warning-text text-sm">
        The lightning should not break you ({simulatedOdds(estimate.lightning)}); the heart demon is the danger ({simulatedOdds(stakes.heartOdds)} to stand
        it). More wards will not help here. {change}
      </div>
    );
  }
  if (needs.resistForSure === null) {
    return <div className="danger-text text-sm">Resistance alone cannot carry this storm: bring more vitality, a warding talisman for every bolt and stronger healing.</div>;
  }
  if (needs.resistForSure > 0) {
    return (
      <div className="warning-text text-sm">
        About {needs.resistForSure}% tribulation resistance would make the lightning near certain. You have {needs.resistNow}%.{' '}
        {needs.wardsCanReach
          ? 'Wards burned for this storm (pills, talismans) can make up the rest.'
          : 'Wards alone will not reach that: it also needs more of your own (gear, Daos, the abode’s array), a talisman for every bolt, or a Dao companion beside you.'}
      </div>
    );
  }
  return estimate.lightning >= 0.9 ? <div className="jade text-sm">Your preparation should carry you through almost any storm heaven sends.</div> : null;
}

/**
 * The heavens' disfavour (roadmap stage 52), out of the fold: each step heaven has taken against you
 * and why, what the steps do to this storm, and heaven's favour for a good name. It replaced a hidden
 * multiplier on a Heavenly or Variant Root and on dark karma.
 */
function HeavensDisfavour({ demon, realmDemon }: { demon: boolean; realmDemon: boolean }) {
  const s = useGame().state;
  const steps = disfavourSteps(s);
  const favour = heavenFavour(s);
  const hunger = Math.round(karmaHeartDemonBonus(s.player.karma));
  if (!steps.length && !favour && !hunger) return null;
  const n = steps.length;
  return (
    <div className="col" style={{ gap: 2 }} data-focus="disfavour">
      {n > 0 && (
        <>
          <span className="warning-text text-sm">
            <strong>The heavens’ disfavour, {n} step{n === 1 ? '' : 's'}:</strong> every bolt {Math.round(n * STEP_STRENGTH * 100)}% stronger, more bolts
            {demon && !realmDemon ? ', and a heart demon this realm would not have sent' : ''}
            {n > DEMON_STEP ? `, the heart demon ${disfavourDemon(n)} hungrier` : ''}.
          </span>
          <ul className="text-sm" style={{ margin: 0, paddingLeft: '1.2em' }}>
            {keyed(steps, (st) => st.name).map(({ item: st, key }) => (
              <li key={key}>
                {st.name} <span className="faint">({st.reason})</span>
              </li>
            ))}
          </ul>
          <span className="faint text-xs">
            Stand through it and your Dao Heart steadies, {OVERCOME_DAO_HEART} for each step, once a realm.
          </span>
        </>
      )}
      {favour > 0 && <span className="jade text-sm">Heaven looks kindly on your name: every bolt {Math.round(favour * 100)}% weaker.</span>}
      {hunger > 0 && realmDemon && <span className="warning-text text-sm">Your dark karma makes the heart demon {hunger} hungrier.</span>}
    </div>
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
  // The rule in plain numbers (roadmap stage 47): a bad run of luck has an end.
  const retry = REALMS[target].retry ?? { perTry: BREAKTHROUGH_PER_TRY, cap: BREAKTHROUGH_TRY_CAP };
  const tries = failedTries(s, target);
  lines.push(
    `Every failed try adds ${pct(retry.perTry)} to the next, up to ${pct(retry.cap)}, until you break through.` +
      (steadied ? ` Your ${tries} ${tries === 1 ? 'failure adds' : 'failures add'} ${pct(steadied.value)} now${steadied.value >= retry.cap - 1e-9 ? ', the most it can' : ''}.` : ''),
  );
  const ticked = new Set(active);
  const unticked = pills.filter((id) => !ticked.has(id) && (ITEMS[id]?.pill?.breakthroughBonus ?? 0) > 0);
  if (unticked.length) lines.push(`You hold ${unticked.map((id) => `${itemName(id)} (+${pct(ITEMS[id].pill!.breakthroughBonus!)})`).join(', ')}: tick them below to take them in.`);
  const heart = preview.parts.find((p) => p.label.startsWith('Dao Heart'));
  if (heart && heart.value < 0) lines.push(`Your Dao Heart costs you ${pct(-heart.value, 1)}. Calm it with Heart-Calming Pills or time before you try again.`);
  if (last.outcome === 'tribulation') lines.push('Heaven struck you down. The storm advice above says what would carry you through it.');
  return (
    <div className="panel col stack-1 after-failure" style={{ background: 'var(--bg-2)' }}>
      <strong className="text-sm">
        Your last try had {chancePct(last.chance)}. {preview.chance > last.chance ? `This one has ${chancePct(preview.chance)}.` : ''}
      </strong>
      {keyed(lines, (l) => l).map(({ item: l, key }) => (
        <span key={key} className="muted text-sm">
          {l}
        </span>
      ))}
    </div>
  );
}

const OUTCOME_TEXT = { success: 'Through', failed: 'Failed at the threshold', tribulation: 'Struck down by heaven' } as const;

/** This life's breakthrough attempts, the newest first: what each reached for, its chance, and how it went. */
function BreakthroughRecordPanel() {
  const state = useGame().state;
  const log = state.player.breakthroughLog ?? [];
  if (!log.length) return null;
  const change = lastBreakthroughChange(state);
  const through = log.filter((r) => r.outcome === 'success').length;
  return (
    <details className="panel venue">
      <summary>
        <span className="venue-title">Your Breakthroughs</span>
        <span className="faint text-xs">
          {through} of {log.length} through{log.length >= BREAKTHROUGH_LOG_KEEP ? ', the latest' : ''}
        </span>
      </summary>
      {change && (
        <div className="col stack-1">
          <div className="text-sm">What {realmTitle(change.realm)} changed</div>
          <div className="kv">
            <span>Attack</span>
            <span>{fmt(change.before.attack)} to {fmt(change.after.attack)}</span>
            <span>Max vitality</span>
            <span>{fmtInt(change.before.maxHp)} to {fmtInt(change.after.maxHp)}</span>
            <span>Cultivation speed</span>
            <span>{fmt(change.before.qiPerSec, 2)} to {fmt(change.after.qiPerSec, 2)} qi/s</span>
          </div>
          <div className="faint text-xs">The new realm starts unsettled, which holds Attack, vitality and speed down until you settle it.</div>
        </div>
      )}
      <ol className="col stack-1" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {keyed([...log].reverse(), (r) => `${r.realm}:${r.outcome}:${r.age}`).map(({ item: r, key }) => (
          <li key={key} className="spread wrap">
            <span>
              <span className={r.outcome === 'success' ? 'jade' : 'danger-text'}>{OUTCOME_TEXT[r.outcome]}</span> to {realmTitle(r.realm)}
              {r.grade && <span className="gold">, {r.grade}</span>}
            </span>
            <span className="faint text-xs">
              {chancePct(r.chance)} chance, at {r.age} years old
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
  // The prologue's ladder has eighteen rungs and nobody has seen the top (data/story.ts, p0): the realms
  // past Dao Ancestor stay unnamed until a life of yours has stood at its foot (an audit, 2026-11-19).
  const shownTo = Math.max(DAO_ANCESTOR, p.realm + 1, game.state.legacy.highestRealm + 1);
  const unseen = REALMS.length - 1 - shownTo;
  const shown = REALMS.filter((r) => r.index <= shownTo);
  const near = (r: (typeof REALMS)[number]) => r.index >= p.realm - 1 && r.index <= p.realm + 3;
  const row = (r: (typeof REALMS)[number]) => {
    const status = r.index < p.realm ? 'done' : r.index === p.realm ? 'current' : 'future';
    return (
      <div key={r.id} className={`spread ${status === 'future' ? 'realm-future' : ''} ${r.index > p.realm + 1 ? 'detail-2' : ''}`}>
        <span className={status === 'current' ? 'jade' : status === 'done' ? 'gold' : ''}>
          {status === 'done' ? '✔' : status === 'current' ? '➤' : '·'} {r.name}
          {r.tribulation && <span className="faint"> ⚡{r.tribulation.bolts}</span>}
          {r.locked && <span className="faint">, sealed</span>}
        </span>
        <span className="faint text-xs detail-2">
          <span className="realm-stages">{r.stageNames.length === 9 ? '1–9' : 'Early to Peak'} · </span>
          <span className="sr-only">lifespan </span>
          {fmtBar(r.lifespan)}
        </span>
      </div>
    );
  };
  return (
    <section className="panel col">
      <h3>Path of Ascension</h3>
      {/* The column says what its numbers are once, so each row is only the numbers (copy check, 2026-12-01). */}
      <div className="spread faint text-xs detail-2" aria-hidden="true">
        <span>Realm</span>
        <span>
          <span className="realm-stages">Stages · </span>Lifespan
        </span>
      </div>
      {/* The realm behind you and the next three are what you plan with; the rest of the road waits
          behind a fold (design critique, 2026-12-01: eighteen rows under the seat). At Everything,
          the whole road is in place, as that setting promises. */}
      {shown.map((r) => (near(r) ? row(r) : <div key={r.id} className="detail-3">{row(r)}</div>))}
      {shown.some((r) => !near(r)) && (
        <details className="section-fold detail-2 detail-folded">
          <summary>The whole road, {shown.length} realms</summary>
          <div className="col" style={{ gap: 'var(--space-1)' }}>
            {shown.map(row)}
          </div>
        </details>
      )}
      {unseen > 0 && <span className="faint text-xs detail-2">· And above that? Nobody has come back to say.</span>}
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
          {chancePct(preview.chance)} as things stand{next.tribulation ? ` · ⚡ ${next.tribulation.bolts} bolts` : ''}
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
            {/* Unsettled is expected after every breakthrough and passes with meditation: amber, not the red of real harm. */}
            <span className={b.id === UNSETTLED_BUFF_ID ? 'warning-text' : b.kind === 'injury' || b.kind === 'state' ? 'danger-text' : 'jade'}>{b.name}</span>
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
  // Favourite pills first (roadmap stage 40, Haru).
  const key = (id: string) => `item:${ITEMS[id]?.baseId ?? id}`;
  const pills = favouritesFirst(
    s,
    Object.keys(s.bank).filter((id) => {
      const pill = ITEMS[id]?.pill;
      return pill && isCultivationPill(pill);
    }).sort(compareItems),
    key,
  );
  // A fold, closed by default like every other in the game, with the count in its summary so a
  // shut panel still says whether there is anything inside it. Its rows are made only while it is
  // open: shut, they were still worked out ten times a second, pill by pill, for nobody.
  const [open, setOpen] = useState(false);
  return (
    <details className="panel venue" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <span className="venue-title">Cultivation Pills</span>
        <span className="faint text-xs">{pills.length === 0 ? 'none held' : `${pills.length} kind${pills.length === 1 ? '' : 's'} held`}</span>
      </summary>
      <div className="col stack-2">
        {pills.length === 0 && <div className="faint">Refine pills with Alchemy to support your cultivation.</div>}
        {open && pills.map((id) => {
          const fx = pillEffects(game, id);
          return (
          <div key={id} className="spread wrap item-row" style={{ alignItems: 'flex-start' }}>
            <span className="col" style={{ gap: 2, flex: '1 1 220px' }}>
              <span>
                <FavStar fav={key(id)} name={itemName(id)} />
                {ITEMS[id].icon} {itemName(id)} <span className="faint">×{s.bank[id]}</span>
              </span>
              <span className="muted text-xs">{fx.lines.join(' · ')}</span>
              {fx.replaces && <span className="muted text-xs">{fx.replaces}.</span>}
              <span className="faint text-xs">
                <ToxicityTag value={fx.toxicity} />
                {fx.efficacy < 0.995 && <span className="warning-text"> · works at {Math.round(fx.efficacy * 100)}% now (toxicity or resistance)</span>}
              </span>
              {/* What another costs: body toxicity apart from resistance to this pill (the Foundations audit, 8 Dec 2026). */}
              <DoseCost itemId={id} compact />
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
      Max purity {cap}. Base 100
      {from.map((x) => `, ${x.value > 0 ? '+' : ''}${Math.round(x.value * 10) / 10} ${x.source}`).join('')}
      {flaws > 0 && `, −${5 * flaws} for ${flaws === 1 ? 'a flaw' : `${flaws} flaws`}`}. Raised by the Yuzhen Pass among the meridians, the Dao of Crystal, and
      some cultivation methods (the Jade River Circulation among the first).
    </div>
  );
}

/** Where this realm's own breakthrough pill comes from, while you hold none of it. */
function RealmPillHint({ target }: { target: number }) {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const pill = ITEM_LIST.find((i) => !i.baseId && i.pill?.breakthroughRealm === target);
  if (!pill || ITEM_LIST.some((i) => (i.id === pill.id || i.baseId === pill.id) && (s.bank[i.id] ?? 0) > 0)) return null;
  const recipe = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.outputs.some((o) => o.itemId === pill.id));
  if (!recipe) return null;
  const level = skillLevel(s, 'alchemy');
  // What the brew asks for that you do not have, and where each is found. A player at the peak of
  // Qi Refining had the herbs and not the beast core, and nothing said where cores of that tier
  // come from.
  // Counted as the brew counts them (inventory.ts, haveForCost): every grade the recipe takes, not
  // the one plain stack, so the panel never asks for what the furnace would accept (the idle audit).
  const missing = recipe.inputs.filter((i) => haveForCost(s, i.itemId) < i.qty);
  // Ready only when the brew itself would start (skills.ts, canPerform), not on the level alone.
  const ready = canPerform(s, recipe).ok;
  const realmShort = recipe.realmReq !== undefined && s.player.realm < recipe.realmReq;
  const unknown = recipeUnknown(s, recipe);
  return (
    <div className="faint text-sm col stack-1">
      <span>
        {pill.icon} A {pill.name} adds +{pct(pill.pill!.breakthroughBonus!)} to this attempt. Alchemy {recipe.level} brews it
        {ready
          ? ', and you can brew it now.'
          : level < recipe.level
            ? ` (yours is ${level}).`
            : realmShort || unknown
              ? `. ${unknown ?? `It needs ${realmTitle(recipe.realmReq!)}`}.`
              : '. Your Alchemy is high enough; it waits on the ingredients below.'}
      </span>
      {missing.length > 0 && (
        <span className="text-xs">
          {/* The whole recipe is a figure to compare with (Standard and up); what is still missing, and where it is found, is what Simple keeps. */}
          <span className="detail-2">It asks for {recipe.inputs.map((i) => `${i.qty} ${itemName(i.itemId)}`).join(', ')}. </span>You still need:{' '}
          {missing.map((i, n) => {
            // A way to the nearest source you can use, and back to this panel with the pills you ticked
            // (kept in the save) once you hold enough. Going never spends anything.
            const src = usableSources(s, i.itemId).find((x) => x.ok && x.page);
            return (
              <span key={i.itemId}>
                {n > 0 ? '; ' : ''}
                {itemName(i.itemId)} ({whereFound(i.itemId)})
                {src && (
                  <>
                    {' '}
                    <button
                      className="small"
                      title={src.text}
                      aria-label={`Go for ${itemName(i.itemId)}: ${src.hint}`}
                      onClick={() => {
                        setReturnTrip({ label: `the breakthrough to ${REALMS[target]?.name ?? 'the next realm'}`, page: 'cultivation', focus: 'breakthrough', itemId: i.itemId, need: i.qty });
                        go(src.to ?? src.page!, src.focus);
                      }}
                    >
                      Go
                    </button>
                  </>
                )}
              </span>
            );
          })}
          .
        </span>
      )}
      <PillOtherWays pillId={pill.id} pillName={pill.name} target={target} />
      {level >= recipe.level && !realmShort && !unknown && (
        <span>
          {/* Off to brew it, with the way back to this panel as you left it (roadmap stage 52). */}
          <button
            className="small"
            onClick={() => {
              setReturnTrip({ label: `the breakthrough to ${REALMS[target]?.name ?? 'the next realm'}`, page: 'cultivation', focus: 'breakthrough', itemId: pill.id, need: 1 });
              go('skill:alchemy', `recipe:${recipe.id}`);
            }}
          >
            Brew it
          </button>
        </span>
      )}
    </div>
  );
}

/**
 * The other ways to a breakthrough pill than the furnace (the idle audit, phase 2): a market, a sect's
 * treasury, a dungeon, a drop, a merchant, the auction house, each with what it asks of you now. Folded,
 * so the brew stays the plain first answer, and it says the pill is optional: a breakthrough can always
 * be tried without one.
 */
function PillOtherWays({ pillId, pillName, target }: { pillId: string; pillName: string; target: number }) {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const ways = usableSources(s, pillId).filter((w) => !w.page?.startsWith('skill:'));
  if (!ways.length) return null;
  return (
    <details className="art-fold">
      <summary>Other ways to a {pillName}</summary>
      <div className="col stack-1 text-xs">
        <span>Optional: the pill raises the chance.</span>
        {ways.map((w) => (
          <span key={w.text}>
            {w.text}
            {w.chance ? ' (not certain)' : ''}
            {!w.ok ? `: ${w.why}.` : w.now === false && w.wait ? `: ${w.wait}.` : '.'}
            {w.ok && w.page && (
              <>
                {' '}
                <button
                  className="small"
                  aria-label={`Go for ${pillName}: ${w.hint}`}
                  onClick={() => {
                    setReturnTrip({ label: `the breakthrough to ${REALMS[target]?.name ?? 'the next realm'}`, page: 'cultivation', focus: 'breakthrough', itemId: pillId, need: 1 });
                    go(w.to ?? w.page!, w.focus);
                  }}
                >
                  Go
                </button>
              </>
            )}
          </span>
        ))}
      </div>
    </details>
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
        On entering, the mind is tried: your resolve {Math.round(resolve)} against what it asks, {Math.round(asked)}.{' '}
        <span className={ok ? 'jade' : 'warning-text'}>{ok ? 'You will answer it.' : 'It will come with you.'}</span>
      </summary>
      <div className="col faint text-xs" style={{ gap: 2 }}>
        <span>What comes for you: {demons.map((d) => d.name).join(', ')}. They are drawn from what you have done.</span>
        <span>
          Resolve is your Dao Heart, six for each level of your highest Dao, and your heart-demon resistance. Unanswered, it costs Dao Heart
          and slows cultivation and insight for two hours; the breakthrough still goes ahead.
        </span>
      </div>
    </details>
  );
}

/** Mirror Answers (Imprint Tree): what you say back to each demon of the last trial, once a life. */
function MirrorAnswers() {
  const game = useGame();
  const open = mirrorAnswerable(game.state);
  if (!open.length) return null;
  return (
    <div className="col text-xs" style={{ gap: 4, marginTop: 6 }}>
      <span>Mirror Answers: what do you say to the demons of your last trial? Owning it gives 8% more resolve when it next comes; a changed answer that holds doubles your cultivation for an hour.</span>
      {open.map((d) => (
        <div key={d.id} className="row" style={{ gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span>{d.name}</span>
          <button type="button" onClick={() => game.answerDemon(d.id, 'own')}>
            Own it
          </button>
          <button type="button" onClick={() => game.answerDemon(d.id, 'deny')}>
            Answer differently
          </button>
        </div>
      ))}
    </div>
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
