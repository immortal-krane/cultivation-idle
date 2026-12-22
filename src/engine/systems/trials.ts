import { HEAVENLY_GATES } from '../../data/cycles';
import { realmTitle } from '../../data/realms';
import { SKILLS } from '../../data/skills';
import { SOUL_RANK_BY } from '../../data/soul';
import { TRIALS, TRIAL_BOND_REALMS, TRIAL_BY_REALM, TRIAL_CULTIVATION_PCT, type TrialDef, type TrialTask } from '../../data/trials';
import type { BonusLayer, Modifier } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { skillLevel } from './skills';

export interface TaskProgress {
  label: string;
  have: number;
  need: number;
  met: boolean;
}

function progress(s: GameState, realm: number, t: TrialTask): TaskProgress {
  const row = (label: string, have: number, need: number) => ({ label, have, need, met: have >= need });
  switch (t.kind) {
    case 'skill':
      return row(`Raise ${SKILLS[t.skill].name} to level ${t.level}`, skillLevel(s, t.skill), t.level);
    case 'soul':
      return row(`Reach soul rank ${t.rank}: ${SOUL_RANK_BY[t.rank].name}`, s.soul.rank, t.rank);
    case 'refine':
      return row(`Refine a slot to +${t.level}`, Math.max(0, ...Object.values(s.refinement)), t.level);
    case 'natal':
      return row(`Temper a natal treasure to ${realmTitle(realm)}`, Math.max(...allBonds(s).map((b) => (b.itemId ? b.realm : -1))) >= realm ? 1 : 0, 1);
    case 'gates':
      return row(`Open ${t.count} Heavenly Gates`, s.gates.opened.filter((id) => HEAVENLY_GATES.some((g) => g.id === id)).length, t.count);
    case 'rooms':
      return row(`Build your abode's rooms to ${t.levels} levels in all`, Object.values(s.abode.rooms).reduce<number>((sum, n) => sum + (n ?? 0), 0), t.levels);
    case 'glyphs':
      return row(`Set ${t.count} glyphs in your gear and tools`, Object.values(s.enchantments).flat().filter(Boolean).length, t.count);
  }
}

const allBonds = (s: GameState) => [s.natal, ...s.natalExtra];

/** The three tasks of a trial, as they stand. */
export function trialProgress(s: GameState, def: TrialDef): TaskProgress[] {
  return def.tasks.map((t) => progress(s, def.realm, t));
}

/** The earliest trial at or below your realm not yet completed in this life. */
export function currentTrial(s: GameState): TrialDef | null {
  return TRIALS.find((t) => t.realm <= s.player.realm && !s.trials.done.includes(t.realm)) ?? null;
}

export const trialReady = (s: GameState, def: TrialDef) => trialProgress(s, def).every((t) => t.met);

/** Complete a trial whose three tasks are met. */
export function claimTrial(g: GameContext, realm: number): boolean {
  const s = g.state;
  const def = Number.isInteger(realm) ? TRIAL_BY_REALM[realm] : undefined;
  if (!def || realm > s.player.realm || s.trials.done.includes(realm) || !trialReady(s, def)) return false;
  s.trials.done.push(realm);
  g.log(`You pass the ${def.name}.`, 'realm');
  if (TRIAL_BOND_REALMS.includes(realm)) g.log('Your soul can hold another natal treasure.', 'success');
  g.invalidate();
  return true;
}

/** How many natal treasures this life can hold. */
export function bondsOpen(s: GameState): number {
  return 1 + TRIAL_BOND_REALMS.filter((r) => s.trials.done.includes(r)).length;
}

export function trialModifierSources(s: GameState): { source: string; modifiers: Modifier[]; layer: BonusLayer }[] {
  const n = s.trials.done.length;
  return n ? [{ source: `Realm trials (${n})`, modifiers: [{ key: 'cultivationPct', value: TRIAL_CULTIVATION_PCT * n }], layer: 'trials' }] : [];
}
