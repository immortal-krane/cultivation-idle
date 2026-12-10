// Echoes, Vows and Disciplines, each with one worked example and how this life stands by it (the
// Foundations audit, 8 Dec 2026). Read only: nothing here changes the game.
//
// What the save keeps: a Vow is kept by reaching the furthest realm of any life before (legacy.ts,
// vowKept), so "not yet" is all it can be before then. A Discipline cannot be broken by accident (what
// it forbids is refused); it ends when kept or set down, and a set-down discipline leaves no record.
import { DISCIPLINE_BY_ID, type DisciplineId } from '../../data/disciplines';
import { ECHO_BY_ID, VOW_BY_ID } from '../../data/legacy';
import { realmTitle } from '../../data/realms';
import type { GameState } from '../state';
import { disciplineProgress, holds } from './disciplines';
import { vowKept } from './legacy';

/** One concrete sentence per Echo, Vow and Discipline, by id (the ids do not overlap). */
const EXAMPLES: Record<string, string> = {
  // Echoes: gifts, nothing to keep.
  recluse: 'e.g. an hour of meditation gathers about as much Qi as 66 minutes would.',
  sage: 'e.g. an insight worth 10 comprehension gives 12.',
  warrior: 'e.g. a strike of 100 hits for 110, and 1,000 vitality becomes 1,100.',
  artisan: 'e.g. a craft that gives 100 skill XP gives 115, and a 60s action takes about 57s.',
  wanderer: 'e.g. a 10% drop becomes 11%.',
  elder: 'e.g. a life of 100 years becomes 115.',
  // Vows: hardships, paid for in imprints.
  slowRoad: 'e.g. a stage that takes 10 minutes of cultivation takes about 12m 30s.',
  bareBody: 'e.g. a strike of 100 hits for 75, and 1,000 vitality becomes 750.',
  emptyHands: 'e.g. a craft that gives 100 skill XP gives 70, and a 60s action takes 75s.',
  fewYears: 'e.g. a life of 100 years becomes 60.',
  huntedLife: 'e.g. a foe’s hit of 100 lands for 125, and a 60% breakthrough becomes 50%.',
  // Disciplines: rules, refused where they are decided.
  noStar: 'e.g. you are born with 0 luck, and a good daily fortune adds nothing to it.',
  bareHands: 'e.g. putting on a sword, a robe or a Koi Scale Amulet is refused. A beast or a puppet may still fight beside you.',
  selfTaught: 'e.g. reading a technique scroll, or studying an art at a sect pavilion, is refused. Arts your path teaches still come.',
};

/** The worked example for an Echo, Vow or Discipline, or null for an id with none. */
export function commitmentExample(id: string): string | null {
  return EXAMPLES[id] ?? null;
}

export type Standing = 'kept' | 'holding' | 'notYet';

/** How this life stands by its Echo, Vow or Discipline. Null: nothing held, or nothing to say (on the end-of-life screen). */
export function commitmentStanding(state: GameState, kind: 'echo' | 'vow' | 'discipline'): { standing: Standing; text: string } | null {
  if (state.legacy.ending) return null;
  if (kind === 'echo') {
    return ECHO_BY_ID[state.legacy.echo ?? ''] ? { standing: 'holding', text: 'Nothing to keep: it works for all of this life.' } : null;
  }
  if (kind === 'vow') {
    const vow = VOW_BY_ID[state.legacy.vow ?? ''];
    if (!vow) return null;
    const goal = realmTitle(state.legacy.highestRealm);
    return vowKept(state)
      ? { standing: 'kept', text: `Kept: you have reached ${goal}. It pays +${vow.imprintPct}% imprints when this life ends.` }
      : { standing: 'notYet', text: `Not kept yet: reach ${goal} before this life ends, or it pays nothing.` };
  }
  const kept = Object.entries(state.legacy.disciplinesKept ?? {}).find(([, life]) => life === state.legacy.lives + 1);
  if (kept && DISCIPLINE_BY_ID[kept[0]]) return { standing: 'kept', text: `Kept this life: ${DISCIPLINE_BY_ID[kept[0]].name}. Its reward is yours in every life after.` };
  const id = state.legacy.discipline as DisciplineId | null;
  if (!id || !DISCIPLINE_BY_ID[id] || !holds(state, id)) return null;
  return { standing: 'holding', text: `Unbroken: whatever it forbids is refused, so only setting it down ends it. ${disciplineProgress(state) ?? ''}`.trim() };
}
