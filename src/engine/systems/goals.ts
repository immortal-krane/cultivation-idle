import { ASSAULT_DIVERT } from '../../data/cycles';
import { REALMS, realmStageName, realmTitle, stageRequirement } from '../../data/realms';
import { UNLOCKS, type PageKey, type Unlock } from '../../data/unlocks';
import type { GameContext, GameState, ModifierTotals } from '../state';
import { acupointCost, firstBlockedIndex, isLastStage, lapSeconds, qiPerLap, routeDef, stabilityPerLap } from './circulation';
import { breakthroughChance, isAtBottleneck, nextRealmAvailable } from './cultivation';
import { ageless } from './beyondPath';
import { deathAge, effectiveLifespan, hourglassBlocker, hourglassHeld, hourglassPreview } from './legacy';
import { currentTrial, trialReady } from './trials';
import { usableSources } from './codex';
import { beginBlocker, epochReady, epochSecondsLeft } from './universe';
import { itemCount } from './inventory';
import { TALISMAN_ID } from './tribulation';
import { isUnlocked } from './tutorial';

/**
 * The one thing to aim for next, shown in the top bar on every page.
 *
 * Players testing the game said they did not know what to do. The game has a great deal to do, and
 * that was the problem: nothing said which of it mattered now. This picks one thing, in the order a
 * cultivator's life actually runs — break through if you can; if you cannot, the next stage; if
 * the next stage needs you to meditate, say so — and says how long it will take at the pace you are
 * going, worked out the way the engine works it out (circulation.ts), so the estimate is honest.
 */

export type GoalKind = 'lifespan' | 'trial' | 'breakthrough' | 'prepare' | 'stage' | 'stabilize' | 'settle' | 'meditate' | 'peak';

export interface Goal {
  kind: GoalKind;
  /** What to do, short enough for the top bar. */
  text: string;
  /** How long it will take at the current pace, if that can be said; null if it cannot. */
  etaSec: number | null;
  /** Where to go to do it. */
  page: PageKey;
  /** Somewhere more exact, when there is one (App's go: a page key or `combat:<region>`), and the card there (ui/focus.ts). */
  go?: string;
  focus?: string;
  /** What that opens up, if the next reveal is waiting on it: "Sects open at Foundation". */
  then: Unlock | null;
}

/** The most laps an estimate will play out before saying it cannot tell. */
const MAX_LAPS = 200_000;

/**
 * Seconds until the next stage (or, on the last stage, until the base is ready for a breakthrough),
 * meditating at the current route and pace. Null if it would never happen as things stand.
 *
 * Played out lap by lap the way completeLap does it, on copies of the numbers, never the state. It
 * cannot be a division: a new cultivator's route has sealed acupoints, a lap that runs into one
 * yields only part of its qi and half its stability while hammering the seal, and the seals open
 * one after another as it goes. Dividing by the first lap's yield estimated 484 seconds for a stage
 * that took 260 (goals.test.ts).
 */
export function secondsToNextStage(g: GameContext): number | null {
  const s = g.state;
  const c = s.circulation;
  const route = routeDef(c.route);
  const points = route.points.length;
  // A gate under assault, or else an acupoint being refined, takes its share of every lap
  // (completeLap): left out, this said 26 minutes where the base's own timer said 38 (Bubacz).
  const lapQi = (qiPerLap(g) / (1 + c.resonance)) * (s.gates.assault || s.gates.refining ? 1 - ASSAULT_DIVERT : 1);
  const stabilityLap = stabilityPerLap(g);
  // In the settle phase the engine halves stability (stabilityPerLap reads the phase); once the
  // realm settles, the rest is at the full rate.
  const fullStability = c.phase === 'settle' ? stabilityLap * 2 : stabilityLap;
  const sec = lapSeconds(s);
  if (lapQi <= 0 || stabilityLap <= 0) return null;

  const opened = new Set(c.opened);
  const progress: Record<string, number> = { ...c.openingProgress };
  const blockedAt = () => route.points.findIndex((id) => !opened.has(id));
  let blocked = firstBlockedIndex(s);
  let phase = c.phase;
  let stability = c.stability;
  let cultivation = s.player.cultivation;
  const req = stageRequirement(s.player.realm, s.player.stage);

  for (let laps = 1; laps <= MAX_LAPS; laps++) {
    let qi = lapQi;
    let stab = phase === 'settle' ? stabilityLap : fullStability;
    if (blocked >= 0) {
      const point = route.points[blocked];
      qi = lapQi * (blocked / points) * 0.5;
      progress[point] = (progress[point] ?? 0) + lapQi * 0.5;
      if (progress[point] >= acupointCost(s, point)) {
        opened.add(point);
        blocked = blockedAt();
      }
      stab *= 0.5;
    }
    if (phase === 'accumulate') {
      cultivation += qi;
      if (cultivation >= req) {
        phase = 'stabilize';
        stability = 0;
      }
    } else {
      stability += stab;
      if (stability >= 100) {
        if (phase === 'stabilize') return laps * sec;
        phase = 'accumulate';
        stability = 0;
      }
    }
  }
  return null;
}

/** The next page still waiting to be revealed, if its requirement can be put in words. */
export function nextUnlock(s: GameState): Unlock | null {
  return UNLOCKS.find((u) => u.when && u.requirement && !isUnlocked(s, u.key) && (u.needs ?? []).every((k) => isUnlocked(s, k))) ?? null;
}

function nextStageName(s: GameState): string {
  const p = s.player;
  if (!isLastStage(s)) return realmStageName(p.realm, p.stage + 1);
  const next = REALMS[p.realm + 1];
  return next ? realmTitle(next.index) : realmStageName(p.realm, p.stage);
}

/** How many years (real days) before a lifespan runs out the top bar starts to say so. */
export const LIFESPAN_WARN_YEARS = 14;

/**
 * Said when this life is running out, and null otherwise. It used to be two lines in the Chronicle,
 * easily scrolled past, and a life could end during the catch-up after a day away.
 */
/** The Hourglass of Borrowed Years, when you hold it, says what it would cost now and whether it would turn. */
function hourglassNote(s: GameState, mods: ModifierTotals): string {
  if (!hourglassHeld(s)) return '';
  const cost = hourglassPreview(s).years;
  return hourglassBlocker(s, mods) ? `. The Hourglass of Borrowed Years (${cost} years a turn) will not turn this close to the end` : `. The Hourglass of Borrowed Years would cost ${cost} years`;
}

export function lifespanNotice(g: GameContext): string | null {
  const s = g.state;
  if (!s.created || s.legacy.ending || ageless(s)) return null;
  const mods = g.mods();
  const age = s.player.ageYears;
  const lifespan = effectiveLifespan(s, mods);
  const years = (n: number) => `${n} year${n === 1 ? '' : 's'}`;
  if (age >= lifespan) return `Cultivation halved: this life ends in ${years(Math.ceil(deathAge(s, mods) - age))}`;
  if (lifespan - age <= LIFESPAN_WARN_YEARS) return `Your lifespan ends in ${years(Math.ceil(lifespan - age))}: break through or take longevity pills${hourglassNote(s, mods)}`;
  return null;
}

/**
 * The Enter meditation button on the Cultivation page (`data-focus`, ui/focus.ts). A goal that means
 * a button lights that button when pressed, rather than the page saying the goal again beside it
 * (roadmap stage 55).
 */
export const MEDITATE_FOCUS = 'cult:meditate';

/**
 * The first preparation (the idle audit, phase 2): before the first storm a cultivator ever faces
 * (Core Formation's), with the base nearly or wholly ready and not one warding talisman held, the goal
 * says to fetch some and takes you where they are sold. Meditation alone reached Core Formation in
 * 23.5 h against 3.5 h prepared, and none of 30 such runs ever reached Nascent Soul (docs/ROUTES-REPORT.md):
 * the storm is where a player first has to buy or make something, and nothing said so. Once a storm has
 * been survived, in any life, it is never asked again.
 */
function firstPreparation(g: GameContext, base: { then: Unlock | null; page: PageKey }): Goal | null {
  const s = g.state;
  if (!REALMS[s.player.realm + 1]?.tribulation || (s.stats.tribulationsSurvived ?? 0) > 0 || itemCount(s, TALISMAN_ID) > 0) return null;
  const src = usableSources(s, TALISMAN_ID).find((x) => x.ok && x.page);
  return {
    ...base,
    kind: 'prepare',
    text: 'Before your first storm: carry Lightning Warding Talismans',
    etaSec: null,
    ...(src ? { go: src.to ?? src.page!, focus: src.focus } : {}),
  };
}

/**
 * What the epoch under way waits on, beside the epochs a breakthrough asks for (the idle audit, phase
 * 2): a Dao Ancestor's goal said only how many epochs were forged, never that one was whole and waiting
 * for its choice, or not yet begun.
 */
function epochStep(s: GameState): string {
  if (epochReady(s)) return ': one is whole, choose how it formed';
  if (epochSecondsLeft(s) !== null) return ': one is taking shape';
  return beginBlocker(s) ? '' : ': begin the next';
}

export function nextGoal(g: GameContext): Goal {
  const s = g.state;
  const notice = lifespanNotice(g);
  if (notice) return { kind: 'lifespan', text: notice, etaSec: null, page: isUnlocked(s, 'legacy') ? 'legacy' : 'cultivation', then: null };
  const then = nextUnlock(s);
  const trial = currentTrial(s);
  if (trial && trialReady(s, trial)) return { kind: 'trial', text: `Complete the ${trial.name}`, etaSec: null, page: 'cultivation', then };
  const meditating = s.action?.type === 'meditate';
  const c = s.circulation;
  const base = { then, page: 'cultivation' as PageKey };

  if (isAtBottleneck(s)) {
    if (!nextRealmAvailable(s)) return { ...base, kind: 'peak', text: 'You stand at the peak of this world', etaSec: null };
    // Ready by every bar and yet refused: the goal says what is missing, not just "break through".
    const missing = breakthroughChance(g, []).requirements.find((r) => !r.met);
    const prepare = missing ? null : firstPreparation(g, base);
    if (prepare) return prepare;
    return {
      ...base,
      // Nothing missing: the press lights the breakthrough's own button on the Cultivation page (stage 55).
      ...(missing?.go ? { go: missing.go, focus: missing.focus } : missing ? {} : { focus: 'breakthrough' }),
      kind: 'breakthrough',
      text: missing ? `To break through: ${missing.label}${missing.go === 'universe' ? epochStep(s) : ''}` : `Break through to ${realmTitle(s.player.realm + 1)}`,
      // Held by the universe: when the epoch under way is whole at its own pace (the works shape more).
      etaSec: missing?.go === 'universe' ? epochSecondsLeft(s) : null,
    };
  }

  const eta = secondsToNextStage(g);
  // The last stage of the last realm: no stage or breakthrough comes after it, only a full base.
  const summit = isLastStage(s) && !nextRealmAvailable(s);
  // Stability only comes from meditation laps: anything else and the bar never moves.
  if (!meditating && (c.phase === 'stabilize' || c.phase === 'settle')) {
    return { ...base, kind: 'meditate', focus: MEDITATE_FOCUS, text: c.phase === 'settle' ? 'Meditate to settle your new realm' : 'Meditate to steady your base', etaSec: eta };
  }
  if (c.phase === 'settle') return { ...base, kind: 'settle', text: `Settle into ${realmTitle(s.player.realm)}`, etaSec: eta };
  if (c.phase === 'stabilize') {
    return { ...base, kind: 'stabilize', text: summit ? 'Steady your base at the peak of this world' : isLastStage(s) ? 'Steady your base for the breakthrough' : `Steady your base for ${nextStageName(s)}`, etaSec: eta };
  }
  // Qi still trickles in doing anything else, but slowly: the goal says to meditate, and how long
  // that would take.
  if (!meditating) return { ...base, kind: 'meditate', focus: MEDITATE_FOCUS, text: summit ? 'Meditate to fill your base at the peak of this world' : `Meditate to reach ${nextStageName(s)}`, etaSec: eta };
  const nextRealm = REALMS[s.player.realm + 1];
  const prepare = isLastStage(s) ? firstPreparation(g, base) : null;
  if (prepare) return prepare;
  return {
    ...base,
    kind: 'stage',
    text: summit ? 'Fill your base at the peak of this world' : isLastStage(s) && nextRealm ? `Prepare to break through to ${realmTitle(nextRealm.index)}` : `Reach ${nextStageName(s)}`,
    etaSec: eta,
  };
}
