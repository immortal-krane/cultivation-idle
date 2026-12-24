// Looking after a kept animal of the Steam world (data/steamWorks.ts, BeastDef): fed, groomed, sat beside. It shares the store of
// bond.ts. Each kind of care counts once on a day of the walk, and nothing is ever lost by staying away: it waits, and knows them.
// What it gives at a stage it gives once ever, also over lives and, for an animal that stands in every house of a kind, over towns.
import { BOND_AT, type BeastDef } from '../../../data/steamWorks';
import { ITEMS } from '../../../data/items';
import type { GameContext, GameState } from '../../state';
import { RANKED } from '../blessing';
import { payAnyGrade } from '../inventory';
import { stepOf, takeStep } from '../known';
import { gainAt } from '../knownGain';
import { cannotPart } from '../knownGive';
import { bondFits, bondOf, bondToday, noteBond, stageAt } from './bond';

export type Care = 'feed' | 'groom' | 'sit';
export const CARES: Care[] = ['feed', 'groom', 'sit'];
/** Today's care is kept as one number: a bit for each kind. */
const BIT: Record<Care, number> = { feed: 1, groom: 2, sit: 4 };
/** What it likes best counts twice. */
export const CARE = 1, CARE_LIKED = 2;
const MOST = BOND_AT[BOND_AT.length - 1];
const DONE: Record<Care, string> = { feed: 'It has eaten today.', groom: 'It has been brushed today, and is a little vain about it.', sit: 'You have sat together today.' };

export const caredToday = (s: GameState, key: string, act: Care): boolean => (bondToday(s, key) & BIT[act]) > 0;
export const beastStage = (s: GameState, key: string): number => stageAt(bondOf(s, key).p);
/** What is seen of it at this stage. */
export const seenOf = (def: BeastDef, stage: number): string => def.says.findLast((x) => stage >= x.of)?.says ?? '';

/** Why it cannot be looked after so now, or null. `item`: what it is fed; without one only the rest is asked. */
export function careWhy(s: GameState, key: string, def: BeastDef, act: Care, item?: string): string | null {
  if (s.legacy.seasonal) return RANKED;
  if (!Object.hasOwn(BIT, act) || !def.does[act]) return 'It does not care for that.';
  if (!bondFits(s, key)) return 'There is no room in your memory for one more face.';
  if (caredToday(s, key, act)) return DONE[act];
  if (act !== 'feed' || item === undefined) return null;
  return def.eats.includes(item) ? cannotPart(s, [{ itemId: item, qty: 1 }]) : 'It sniffs at that and looks at you with some concern.';
}

export interface Cared { stage: number; was: number; liked: boolean; /** What it gave, in words. */ said: string[] }
/** Look after it. `key` is the name its state is kept under. Null when nothing was done. */
export function careFor(g: GameContext, key: string, def: BeastDef, act: Care, item = ''): Cared | null {
  const s = g.state;
  if (careWhy(s, key, def, act, item)) return null;
  const was = beastStage(s, key), liked = act === 'feed' && item === def.likes;
  if (act === 'feed') {
    if (!payAnyGrade(s, item, 1)) return null;
    g.log(`${def.name} eats 1 ${ITEMS[item].name}.`, 'info');
  }
  noteBond(s, key, liked ? CARE_LIKED : CARE, MOST, bondToday(s, key) | BIT[act]);
  const stage = beastStage(s, key), said: string[] = [];
  const gave = `${def.id}.gave`;
  if (def.gives?.length) for (let n = stepOf(s, gave) + 1; n <= stage && takeStep(s, gave, n); n++) for (const x of def.gives) if (x.of === n) said.push(...gainAt(g, `${def.id}.g${n}`, x.gain));
  g.invalidate();
  return { stage, was, liked, said };
}
