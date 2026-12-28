// Whether they have a beast that carries them, for what is offered to riders. Which one they ride, and whether it is with them, is the
// client's to know: this asks only for one of their own.
import { BEAST_BY_ID } from '../data/beasts';
import type { GameState } from '../engine/state';

export const hasMount = (s: GameState): boolean => s.beasts.owned.some((b) => Object.hasOwn(BEAST_BY_ID, b.species) && !!BEAST_BY_ID[b.species].mount);
