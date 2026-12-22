import { an } from '../numText';
import { chaosActive } from './namedRoots';
import { isHeavenJealous } from '../../data/physiqueRanks';
import { meritFavour } from './karmaRings';
import { ROOT_GRADES } from '../../data/roots';
import { bloodAwake } from '../../data/bodyRoad';
import type { GameContext, GameState } from '../state';
import { currentBody } from './ascent';

// The heavens' disfavour (roadmap stage 52, Release 2; docs/STAGE-52-HEAVENS-PLAN.md). Heaven turns
// against a cultivator in named steps, up to four, and every storm says which and why. They took the
// place of two hidden numbers: a Heavenly or Variant Root's heavier lightning, and dark karma's. Heaven
// still looks kindly on the good, and says so too.

/** Karma at or below these turns heaven a step against you, each. */
export const KARMA_STEPS = [-50, -90] as const;
/** Karma at or above these makes every bolt weaker by HEAVEN_FAVOUR_CUT, each. */
export const KARMA_FAVOUR = [50, 90] as const;
export const HEAVEN_FAVOUR_CUT = 0.1;
export const MAX_STEPS = 4;
/**
 * Each step adds a tenth of the storm's bolts (at least one), and makes every bolt 15% stronger. A
 * step weighs about ×1.35 to ×1.5 on the whole storm at every realm, where a Heavenly Root's hidden
 * number was ×1.5 and a Variant Root's ×1.4.
 */
export const STEP_BOLT_SHARE = 0.1;
export const STEP_MIN_BOLTS = 1;
export const STEP_STRENGTH = 0.15;
/** From this step a heart demon comes even where a realm has none. */
export const DEMON_STEP = 2;
/** What each step past DEMON_STEP adds to the heart demon. */
export const DEMON_PER_STEP = 12;
/** Dao Heart for each step stood through, once a realm. */
export const OVERCOME_DAO_HEART = 2;

export interface DisfavourStep {
  /** Why heaven turned: "Karma −62", "A Heavenly Root". */
  reason: string;
  /** What the step is called. */
  name: string;
}

/** The talents heaven resents in you: a root of one pure or changed element, and a heaven-jealous body. */
export function heavenResents(state: GameState): string[] {
  const out: string[] = [];
  const grade = state.player.root.grade;
  if (grade === 'heavenly' || grade === 'variant') out.push(an(ROOT_GRADES[grade].name));
  // Five elements moving as one, which heaven did not plan for (data/namedRoots.ts).
  if (chaosActive(state)) out.push('a Chaos Root');
  const body = currentBody(state);
  if (isHeavenJealous(body)) out.push(`the ${body.name}`);
  return out;
}

/** The steps heaven has taken against you, at most four, each with its reason. */
export function disfavourSteps(state: GameState): DisfavourStep[] {
  const steps: DisfavourStep[] = [];
  const karma = Math.round(state.player.karma);
  if (karma <= KARMA_STEPS[0]) steps.push({ name: 'Heaven counts you wicked', reason: `Karma ${karma}` });
  if (karma <= KARMA_STEPS[1]) steps.push({ name: 'Heaven counts you a scourge', reason: `Karma ${karma}` });
  const talents = heavenResents(state);
  if (talents.length >= 1) steps.push({ name: 'A talent beyond the common lot', reason: capital(talents[0]) });
  if (talents.length >= 2) steps.push({ name: 'Talents that affront heaven', reason: `${capital(talents[0])} with ${talents[1]}` });
  // The Unwritten Ancestor, awakened: heaven cannot read what is not written (data/bodyRoad.ts).
  const unread = bloodAwake(state, 'unwrittenAncestor') ? 1 : 0;
  return steps.slice(0, Math.max(0, Math.min(MAX_STEPS, steps.length) - unread));
}

function capital(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** How much weaker every bolt is for a good name: 0, 0.1 or 0.2. */
export function heavenFavour(state: GameState): number {
  // The Golden Ring of Merit adds its share (systems/karmaRings.ts).
  return KARMA_FAVOUR.filter((k) => state.player.karma >= k).length * HEAVEN_FAVOUR_CUT + meritFavour(state);
}

/** The bolts the steps add to a storm of this many. */
export function stepBolts(bolts: number, steps: number): number {
  return steps * Math.max(STEP_MIN_BOLTS, Math.round(bolts * STEP_BOLT_SHARE));
}

/** Every bolt's strength, times this, for the steps and for heaven's favour. */
export function disfavourPowerMult(steps: number, favour: number, hardened = 0): number {
  // The Crimson Ring of Sin (systems/karmaRings.ts): what the steps add is weaker by `hardened`.
  return (1 + STEP_STRENGTH * steps * (1 - Math.min(1, hardened))) * (1 - favour);
}

/** The heart demon's share from disfavour past the step that summons one. */
export function disfavourDemon(steps: number): number {
  return Math.max(0, steps - DEMON_STEP) * DEMON_PER_STEP;
}

/** A storm stood through with heaven set against you: Dao Heart, once a realm. */
export function overcomeDisfavour(g: GameContext, targetRealm: number, steps: number): void {
  if (steps <= 0) return;
  const s = g.state;
  s.heaven ??= { tides: [], seen: [], read: [], overcome: [], jealousy: 0, quietSec: 0, huntDueSec: -1, hunt: null, fetters: {} };
  s.heaven.overcome ??= [];
  if (s.heaven.overcome.includes(targetRealm)) return;
  s.heaven.overcome.push(targetRealm);
  const gain = OVERCOME_DAO_HEART * steps;
  s.player.daoHeart = Math.min(100, s.player.daoHeart + gain);
  g.log(`🌩️ You broke through with heaven set against you, ${steps} step${steps === 1 ? '' : 's'} deep. Your Dao Heart steadies (+${gain}).`, 'success');
}

/** What karma means to heaven's storms, in a few words, for the Character page. */
export function disfavourWord(karma: number): string {
  const down = KARMA_STEPS.filter((k) => karma <= k).length;
  if (down) return `${down} step${down === 1 ? '' : 's'} of heaven's disfavour`;
  const up = KARMA_FAVOUR.filter((k) => karma >= k).length;
  if (up) return `bolts ${Math.round(up * HEAVEN_FAVOUR_CUT * 100)}% weaker`;
  return 'heaven takes no side';
}
