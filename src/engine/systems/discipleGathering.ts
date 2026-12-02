import { DISCIPLE_TIERS } from '../../data/discipleStories';
import { MORTAL_SECTS } from '../../data/sects';
import { wagerFor } from '../../data/stele';
import { DAY_REAL_SEC } from '../../data/time';
import { chance, randInt } from '../rng';
import { addStat, type GameContext, type GameState, type PersonalDiscipleState, earnStones } from '../state';
import { discipleTier, gainCloseness } from './lineage';
import { amount } from '../numText';
import { discipleKey, isHeld } from './natures';

// The Gathering of Young Talents (the Master & Disciples pass, approved 2026-10-29): once a month the
// six old sects send their most promising disciples to a contest, and a master may send theirs.
// Each of your disciples fights up to three bouts against young talents of their own realm, and
// comes home a little stronger and a little closer to you for having been sent.

export const GATHERING_EVERY_DAYS = 30;
/** Bouts each disciple fights, if they keep winning. */
export const GATHERING_BOUTS = 3;
/** What each win brings the disciple, and a clean sweep on top. */
export const WIN_PROGRESS = 0.08;
export const WIN_CLOSENESS = 3;
export const SWEEP_PROGRESS = 0.2;
export const SWEEP_CLOSENESS = 8;

const TALENT: Record<PersonalDiscipleState['grade'], number> = { pseudo: 0.6, mixed: 0.8, human: 1, earth: 1.4, variant: 1.8, heavenly: 2.4 };

export interface GatheringResult {
  uid: number;
  /** Who they fought, by sect, and whether they won. */
  bouts: { sect: string; won: boolean }[];
  /** Spirit stones the sects' elders pressed on you for a disciple who won every bout. */
  stones: number;
}

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

/** Why your disciples cannot be sent now, or null. */
export function gatheringBlocker(state: GameState): string | null {
  if (!state.lineage.disciples.length) return 'You have no disciples to send.';
  if (!gatheringSent(state).length) return 'Every disciple is held back from orders to all of them.';
  const since = state.lineage.gatheringDay >= 0 ? today(state) - state.lineage.gatheringDay : Infinity;
  if (since < GATHERING_EVERY_DAYS) return `The last Gathering was ${since} ${since === 1 ? 'day' : 'days'} ago. The next in ${GATHERING_EVERY_DAYS - since}.`;
  return null;
}

/**
 * A disciple's chance in a bout against a young talent of their realm: their root, how close they
 * are to you (what you have put into them), and how far into the realm they have come.
 */
export function gatheringChance(d: PersonalDiscipleState): number {
  const talent = (TALENT[d.grade] - 1) * 0.15;
  const care = (discipleTier(d) / (DISCIPLE_TIERS.length - 1)) * 0.2;
  const depth = (d.progress - 0.5) * 0.2;
  return Math.max(0.15, Math.min(0.88, 0.42 + talent + care + depth));
}

/** The disciples the Gathering takes: all of them but those held back (roadmap stage 60, systems/natures.ts). */
export function gatheringSent(state: GameState): PersonalDiscipleState[] {
  return state.lineage.disciples.filter((d) => !isHeld(state, discipleKey(d.uid)));
}

/** Send every disciple you have, but those held back. */
export function sendToGathering(ctx: GameContext): GatheringResult[] | null {
  const s = ctx.state;
  if (gatheringBlocker(s)) return null;
  s.lineage.gatheringDay = today(s);
  const results: GatheringResult[] = [];
  for (const d of gatheringSent(s)) {
    const p = gatheringChance(d);
    const bouts: GatheringResult['bouts'] = [];
    for (let i = 0; i < GATHERING_BOUTS; i++) {
      const sect = MORTAL_SECTS[randInt(s.rng, 0, MORTAL_SECTS.length - 1)].name;
      const won = chance(s.rng, p);
      bouts.push({ sect, won });
      if (!won) break;
    }
    const wins = bouts.filter((b) => b.won).length;
    const sweep = wins === GATHERING_BOUTS;
    // Progress stops short of the next realm: that step is still yours to teach.
    d.progress = Math.min(0.999, d.progress + wins * WIN_PROGRESS + (sweep ? SWEEP_PROGRESS : 0));
    gainCloseness(ctx, d, wins * WIN_CLOSENESS + (sweep ? SWEEP_CLOSENESS : 0));
    const stones = sweep ? wagerFor(Math.max(0, d.realm)) : 0;
    earnStones(s, stones, 'Disciples');
    if (sweep) {
      addStat(s, 'gatheringSweeps');
      ctx.log(`🎓 ${d.name} wins all three bouts at the Gathering of Young Talents. The old sects' elders ask whose disciple that is: ${amount(stones)} spirit stones in gifts.`, 'loot');
    } else {
      ctx.log(`🎓 ${d.name} wins ${wins} of ${bouts.length} at the Gathering of Young Talents.`, 'info');
    }
    results.push({ uid: d.uid, bouts, stones });
  }
  ctx.invalidate();
  return results;
}
