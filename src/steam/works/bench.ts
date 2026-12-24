// A bench of a profession the game has: the client opens that profession's own page, as at any bench (page.ts, Came.bench). Whoever
// has not learned it is told so, and nothing opens.
import { SKILLS } from '../../data/skills';
import type { SkillId } from '../../data/types';
import type { GameState } from '../../engine/state';
import { isUnlocked } from '../../engine/systems/tutorial';
import { came } from '../page';
import type { Handler } from './registry';

const shut = (s: GameState, craft: SkillId): string | null => (isUnlocked(s, `skill:${craft}`) ? null : 'You have not learned this craft yet.');
export const bench: Handler<'bench'> = {
  button: (g, _, w) => (Object.hasOwn(SKILLS, w.craft) ? { label: `Work at ${SKILLS[w.craft].name.toLowerCase()}`, why: shut(g.state, w.craft) } : { label: '', hide: true }),
  press: (g, _, w) => { const why = shut(g.state, w.craft); return why ? came({ toast: why }) : came({ bench: w.craft }); },
};
