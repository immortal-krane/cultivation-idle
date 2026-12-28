// A ladder of opponents (data/steamWorks.ts, LadderDef): bouts among friends, one rung after another. Whoever was beaten can be stood
// against again, for practice. Nobody is hurt, nothing is paid, and a rung gives what it gives the first time it is won.
//
// How one meets them decides more than anything else: what is seen of them beforehand gives the right way away. The bout itself is
// friendlyBout (knownGain.ts), which holds both to one measure, so no realm walks through a ladder.
import { SPARS_A_DAY, type LadderDef, type SparWay } from '../../../data/steamWorks';
import type { GameContext, GameState } from '../../state';
import { RANKED } from '../blessing';
import { takeStep, walkDay } from '../known';
import { friendlyBout, gainAt } from '../knownGain';
import type { DuelResult } from '../rivals';
import { isKey, WORLD_MOST, type WorldKept } from './state';

export const SPAR_WAYS: SparWay[] = ['force', 'speed', 'patience', 'guard'];
export const FOOTING = { right: 1.2, wrong: 0.85 };
/** A bout by hand: how many blows they must land, and how many end it for them. By the same two numbers as the bout on a page. */
export function blowsOf(edge: number, right: boolean): { you: number; them: number } {
  const f = right ? FOOTING.right : FOOTING.wrong, held = (n: number): number => Math.min(8, Math.max(2, Math.round(n)));
  return { you: held((4 * edge) / f), them: held((4 * f) / edge) };
}

type Rungs = WorldKept['rungs'][string];
export const ladderAt = (s: GameState, key: string): Rungs => (Object.hasOwn(s.kept.world.rungs, key) ? s.kept.world.rungs[key] : { rung: 0, won: 0, lost: 0, day: 0, today: 0 });
/** How many have been beaten, by a list that may have grown shorter since. */
export const beatenOf = (s: GameState, key: string, def: LadderDef): number => Math.min(def.rungs.length, ladderAt(s, key).rung);
export const foughtOf = (s: GameState, key: string): number => { const l = ladderAt(s, key); return l.won + l.lost; };
/** Bouts left on this ladder on this day of the walk. */
export const boutsLeft = (s: GameState, key: string): number => { const l = ladderAt(s, key); return Math.max(0, SPARS_A_DAY - (l.day === walkDay(s) ? l.today : 0)); };

/** Why nobody stands against them now, or null. `i`: this one of the rungs, 0 the first. */
export function sparWhy(s: GameState, key: string, def: LadderDef, i: number): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (!Number.isInteger(i) || i < 0 || i >= def.rungs.length) return 'Nobody of that name stands here.';
  if (!isKey(key) || (!Object.hasOwn(s.kept.world.rungs, key) && Object.keys(s.kept.world.rungs).length >= WORLD_MOST)) return 'There is no room on the board for one more name.';
  if (i > beatenOf(s, key, def)) return `First you stand against ${def.rungs[beatenOf(s, key, def)].name}.`;
  return boutsLeft(s, key) ? null : 'That is enough for one day. Your arms agree.';
}

export interface Spar { r: DuelResult; right: boolean; /** The first time this one was beaten. */ first: boolean; said: string[] }
/** Stand against somebody. `byHand`: it has been fought in the client, against a rung with a `look`, and this is whether they won. `fought`: how many bouts there were when the page was made, so that one press is one bout. Null when there was none. */
export function sparBout(g: GameContext, key: string, def: LadderDef, i: number, way: SparWay, fought: number, byHand?: boolean): Spar | null {
  const s = g.state;
  if (sparWhy(s, key, def, i) || !SPAR_WAYS.includes(way) || fought !== foughtOf(s, key)) return null;
  const rung = def.rungs[i], right = way === rung.right, had = ladderAt(s, key), left = boutsLeft(s, key);
  const r = rung.look && byHand !== undefined ? { won: byHand, playerHpPct: 0, rivalHpPct: 0, seconds: 0 } : friendlyBout(g, { edge: rung.edge }, right ? FOOTING.right : FOOTING.wrong);
  const first = r.won && i === beatenOf(s, key, def);
  s.kept.world.rungs[key] = { rung: first ? i + 1 : had.rung, won: had.won + (r.won ? 1 : 0), lost: had.lost + (r.won ? 0 : 1), day: walkDay(s), today: SPARS_A_DAY - left + 1 };
  // Under the ladder's own name and not the town's: one that stands in every house of a kind gives once, wherever it is climbed.
  const said = first && takeStep(s, `${def.id}.gave`, i + 1) && rung.gives ? gainAt(g, `${def.id}.g${i + 1}`, rung.gives) : [];
  g.invalidate();
  return { r, right, first, said };
}
