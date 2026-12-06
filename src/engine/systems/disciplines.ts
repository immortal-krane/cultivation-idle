// Disciplines (docs/CHALLENGE-RUNS-PLAN.md): a rule one life keeps, taken at the wheel, with a goal and
// a reward for every life after. Each rule is refused where it is decided (luck.ts, inventory.ts,
// character.ts, sect.ts); this file holds what they share, the goals and the rewards.
import {
  BARE_HANDS_FOE,
  BARE_HANDS_FROM_REALM,
  BARE_HANDS_TEMPERING_PCT,
  BIRTH_LUCK_CAP,
  DISCIPLINE_BY_ID,
  DISCIPLINE_FROM_LIFE,
  NO_STAR_GOAL_REALM,
  NO_STAR_LUCK_CAP,
  SELF_TAUGHT_MASTERY_PCT,
  SELF_TAUGHT_PATH_LEVEL,
  type DisciplineId,
} from '../../data/disciplines';
import { TECHNIQUES } from '../../data/combat';
import type { Modifier, PathId } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { levelFromXp } from '../xp';

/** Whether this life is held to the discipline (never on the end-of-life screen, where the next is chosen). */
export function holds(state: GameState, id: DisciplineId): boolean {
  return !state.legacy.ending && state.legacy.discipline === id;
}

/** Whether the discipline was kept in some earlier life, so its reward holds. */
export function kept(state: GameState, id: DisciplineId): boolean {
  return (state.legacy.disciplinesKept?.[id] ?? 0) > 0;
}

/** The number of the life about to begin, on the end-of-life screen (legacy.ts's nextLifeNumber). */
const nextLife = (state: GameState) => state.legacy.lives + 2;

/** From the second life; never in a season, where every cultivator is born to the same fate and the wheel's choices are closed. */
export const disciplineOpen = (state: GameState) => !state.legacy.seasonal && nextLife(state) >= DISCIPLINE_FROM_LIFE;

/** Take up a discipline for the coming life, on the end-of-life screen; null for none. */
export function chooseDiscipline(g: GameContext, id: string | null): boolean {
  const s = g.state;
  if (!s.legacy.ending || !disciplineOpen(s) || (id !== null && !DISCIPLINE_BY_ID[id])) return false;
  s.legacy.discipline = id;
  g.invalidate();
  return true;
}

/** Set the discipline down: the life goes on as an ordinary one, and its reward is not earned. */
export function setDisciplineDown(g: GameContext): boolean {
  const s = g.state;
  const def = DISCIPLINE_BY_ID[s.legacy.discipline ?? ''];
  if (!def || s.legacy.ending) return false;
  s.legacy.discipline = null;
  g.log(`You set the discipline of ${def.name} down. This life goes on as any other.`, 'info');
  g.invalidate();
  return true;
}

/** The goal met: the reward is recorded for every life after, and the discipline ends for this one. */
function keep(g: GameContext, id: DisciplineId): void {
  const s = g.state;
  const def = DISCIPLINE_BY_ID[id];
  s.legacy.disciplinesKept = { ...s.legacy.disciplinesKept, [id]: s.legacy.lives + 1 };
  s.legacy.discipline = null;
  g.log(`You kept the discipline of ${def.name}. From now on, in every life: ${def.reward}`, 'realm');
  g.invalidate();
}

/** The path furthest along, for Self-Taught's goal and the Legacy card. */
export function bestPathLevel(state: GameState): number {
  return Math.max(0, ...(Object.keys(state.paths) as PathId[]).map((id) => levelFromXp(state.paths[id].xp)));
}

/** How far the held discipline's goal is, in words, for the Legacy card. */
export function disciplineProgress(state: GameState): string | null {
  const id = state.legacy.discipline as DisciplineId | null;
  if (!id || state.legacy.ending) return null;
  if (id === 'noStar') return `Realm ${state.player.realm + 1} of ${NO_STAR_GOAL_REALM + 1}.`;
  if (id === 'selfTaught') return `Best path level ${bestPathLevel(state)} of ${SELF_TAUGHT_PATH_LEVEL}.`;
  return state.player.realm >= BARE_HANDS_FROM_REALM ? 'The General can be faced now.' : `Realm ${state.player.realm + 1}; the General is faced from realm ${BARE_HANDS_FROM_REALM + 1}.`;
}

/** The goals reached by climbing: checked each update, so every road to a realm or a path level counts. */
export function checkDisciplines(g: GameContext): void {
  const s = g.state;
  if (!s.created || s.legacy.ending) return;
  if (holds(s, 'noStar') && s.player.realm >= NO_STAR_GOAL_REALM) keep(g, 'noStar');
  else if (holds(s, 'selfTaught') && bestPathLevel(s) >= SELF_TAUGHT_PATH_LEVEL) keep(g, 'selfTaught');
}

/** Bare Hands' goal, from the kill itself (combat.ts). */
export function disciplineKill(g: GameContext, monsterId: string): void {
  const s = g.state;
  if (monsterId === BARE_HANDS_FOE && holds(s, 'bareHands') && s.player.realm >= BARE_HANDS_FROM_REALM) keep(g, 'bareHands');
}

/** Refuse what the held discipline forbids, with its line; true when refused. */
export function refusedBy(g: GameContext, id: DisciplineId): boolean {
  if (!holds(g.state, id)) return false;
  g.log(DISCIPLINE_BY_ID[id].refusal, 'warning');
  return true;
}

/** Birth luck's ceiling: higher once No Star is kept. */
export function birthLuckCap(state: GameState): number {
  return kept(state, 'noStar') ? NO_STAR_LUCK_CAP : BIRTH_LUCK_CAP;
}

/** What kept disciplines give through the modifier pipeline (legacy.ts, legacyModifierSources). */
export function disciplineModifiers(state: GameState): { source: string; modifiers: Modifier[] }[] {
  return kept(state, 'bareHands') ? [{ source: 'Bare Hands, kept', modifiers: [{ key: 'temperingPct', value: BARE_HANDS_TEMPERING_PCT }] }] : [];
}

/**
 * One cast's worth of mastery for an art: `base` (1, or 2 with Calligraphy's Unity), and once Self-Taught
 * is kept, 15% more for an art its path teaches. Every place a cast is counted goes through here.
 */
export function masteryStep(state: GameState, techniqueId: string, base = 1): number {
  return TECHNIQUES[techniqueId]?.innate && kept(state, 'selfTaught') ? base * (1 + SELF_TAUGHT_MASTERY_PCT / 100) : base;
}
