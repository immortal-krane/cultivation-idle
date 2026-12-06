import { MONSTERS, REGIONS, realmLords } from '../../data/combat';
import { DAO_TRIAL_BY_ID, DAO_TRIAL_REALM, DAO_TRIALS, STILLNESS_SHARE, SWIFTNESS_SEC, type DaoTrialId } from '../../data/daoTrials';
import { realmTitle } from '../../data/realms';
import type { MonsterDef } from '../../data/types';
import { playerStats } from '../stats';
import type { GameContext, GameState } from '../state';
import { newCombatState } from './combat';
import { carries, carryOf } from './carryRecords';
import { isLastStage } from './circulation';
import { addComprehension } from './dao';
import { daoStillWaking } from './memory';
import { DAOS, daoOpen, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { TRUTH_POINTS, TRUTHS_PER_LIFE } from '../../data/carry';

/**
 * The Dao trials (data/daoTrials.ts): a lord of your realm, fought under a rule. Passed once, kept
 * through every life, like an achievement; the title comes from its achievement (data/achievements.ts).
 */

/** The lord a trial at this realm is fought against: the toughest of its own realm, or of the nearest realm below that has any. */
export function trialFoe(realm: number): MonsterDef | null {
  for (let r = realm; r >= 0; r--) {
    const lords = realmLords(r).filter((m) => REGIONS.some((g) => g.monsters.includes(m.id)));
    if (lords.length) return [...lords].sort((a, b) => b.hp - a.hp)[0];
  }
  return null;
}

export function daoTrialPassed(state: GameState, id: DaoTrialId): boolean {
  return (state.legacy.daoTrials ?? []).includes(id);
}

/** Why this trial cannot be begun now, or null. */
export function daoTrialBlocker(g: GameContext, id: DaoTrialId): string | null {
  const s = g.state;
  if (!DAO_TRIAL_BY_ID[id]) return 'No such trial.';
  if (s.player.realm < DAO_TRIAL_REALM) return `The Dao trials open at ${realmTitle(DAO_TRIAL_REALM)}.`;
  if (daoTrialPassed(s, id)) return 'Passed.';
  if (s.combat?.trial) return 'You are in a trial already.';
  if (s.seclusion.termId) return 'Not while in seclusion.';
  if (!trialFoe(s.player.realm)) return 'No lord stands at your realm to face.';
  if (s.player.hp < playerStats(s, g.mods()).maxHp * 0.5) return 'You need at least half your vitality.';
  return null;
}

/** Begin a trial: the lord appears, and the rule holds until it falls or you do. */
export function startDaoTrial(g: GameContext, id: DaoTrialId): boolean {
  const s = g.state;
  if (daoTrialBlocker(g, id)) return false;
  const foe = trialFoe(s.player.realm)!;
  const region = REGIONS.find((r) => r.monsters.includes(foe.id))!;
  const resource = s.combat?.resource ?? 0;
  s.action = { type: 'combat', regionId: region.id, monsterId: foe.id };
  s.combat = { ...newCombatState(foe.id), resource, trial: { id, sec: 0, landed: 0, qiSpent: 0, qiBudget: playerStats(s, g.mods()).maxQi, healed: false } };
  g.log(`${DAO_TRIAL_BY_ID[id].name}: ${foe.name} stands before you. ${DAO_TRIAL_BY_ID[id].rule}`, 'info');
  return true;
}

// ── One Breath, Two Truths (Imprint Tree): a trial at a realm's gate, for a Dao ───────────────────

/** Why this trial cannot be fought now for this Dao, or null. */
export function truthBlocker(g: GameContext, id: DaoTrialId, dao: DaoId): string | null {
  const s = g.state;
  if (!carries(s, 'oneBreathTwoTruths')) return 'Engrave One Breath, Two Truths on the Imprint Tree.';
  if (!DAO_TRIAL_BY_ID[id]) return 'No such trial.';
  if (s.player.realm < DAO_TRIAL_REALM) return `From ${realmTitle(DAO_TRIAL_REALM)}.`;
  if (!isLastStage(s)) return 'Only at the gate of your realm: its last stage.';
  const tried = s.legacy.carry?.life.truths ?? [];
  if (tried.includes(s.player.realm)) return 'Fought once at this gate already.';
  if (tried.length >= TRUTHS_PER_LIFE) return `${TRUTHS_PER_LIFE} a life, and all fought.`;
  const d = s.daos[dao];
  if (!d || !daoOpen(s.player.realm, dao) || d.level >= MAX_DAO_LEVEL || daoStillWaking(s, dao)) return 'Choose an awake Dao you have not mastered.';
  if (s.combat?.trial) return 'You are in a trial already.';
  if (s.seclusion.termId) return 'Not while in seclusion.';
  if (!trialFoe(s.player.realm)) return 'No lord stands at your realm to face.';
  if (s.player.hp < playerStats(s, g.mods()).maxHp * 0.5) return 'You need at least half your vitality.';
  return null;
}

/** Begin it: the gate's one try is spent now, won or lost. */
export function startTruthTrial(g: GameContext, id: DaoTrialId, dao: DaoId): boolean {
  const s = g.state;
  if (truthBlocker(g, id, dao)) return false;
  const life = carryOf(s).life;
  (life.truths ??= []).push(s.player.realm);
  const foe = trialFoe(s.player.realm)!;
  const region = REGIONS.find((r) => r.monsters.includes(foe.id))!;
  const resource = s.combat?.resource ?? 0;
  s.action = { type: 'combat', regionId: region.id, monsterId: foe.id };
  s.combat = { ...newCombatState(foe.id), resource, trial: { id, sec: 0, landed: 0, qiSpent: 0, qiBudget: playerStats(s, g.mods()).maxQi, healed: false, dao } };
  g.log(`One breath, two truths: ${DAO_TRIAL_BY_ID[id].name}, for the ${DAOS[dao].name}. ${foe.name} stands before you. ${DAO_TRIAL_BY_ID[id].rule}`, 'info');
  return true;
}

/** Whether the rule was kept, and if not, why. */
function ruleKept(state: GameState): string | null {
  const t = state.combat?.trial;
  if (!t) return 'No trial.';
  switch (t.id) {
    case 'stillness': {
      const would = Math.max(1, t.sec / MONSTERS[state.combat!.monsterId].attackIntervalSec);
      return t.landed <= would * STILLNESS_SHARE ? null : `It landed ${t.landed} of the ${Math.round(would)} blows it would strike, more than ${Math.round(STILLNESS_SHARE * 100)}%.`;
    }
    case 'unbroken':
      return null;
    case 'thrift':
      if (t.healed) return 'A healing pill was taken.';
      return t.qiSpent <= t.qiBudget ? null : 'More qi was spent than you hold when full.';
    case 'swiftness':
      return t.sec <= SWIFTNESS_SEC ? null : `It fell after ${Math.round(t.sec)} seconds, not ${SWIFTNESS_SEC}.`;
  }
}

/** The lord has fallen: judge the trial, and end it either way. Called from the kill (systems/combat.ts). */
export function judgeDaoTrial(g: GameContext, m: MonsterDef): void {
  const s = g.state;
  const t = s.combat?.trial;
  if (!t) return;
  const def = DAO_TRIAL_BY_ID[t.id];
  // A trial this version does not know (renamed or gone since the save began it) just ends: it must
  // never stop the kill from settling.
  const broken = def ? ruleKept(s) : 'That trial is no longer held.';
  if (t.dao && DAOS[t.dao]) {
    // One Breath, Two Truths: comprehension for its Dao, and no title.
    if (broken || !def) g.log(`${def?.name ?? 'The trial'} for the ${DAOS[t.dao].name} is not passed. ${broken ?? ''} This gate's try is spent.`, 'warning');
    else {
      addComprehension(s, t.dao, TRUTH_POINTS);
      g.log(`${def.name} kept for the ${DAOS[t.dao].name}: +${TRUTH_POINTS} comprehension.`, 'realm');
    }
  } else if (broken || !def) {
    g.log(`${def?.name ?? 'The trial'} is not passed. ${broken} Try again when you are ready.`, 'warning');
  } else {
    s.legacy.daoTrials = [...new Set([...(s.legacy.daoTrials ?? []), t.id])];
    g.log(`${def.name} passed against ${m.name}! You earn the title “${def.title}”, and a bonus that stays with you in every life.`, 'realm');
  }
  s.action = { type: 'meditate' };
  s.combat = null;
  g.invalidate();
}

/** A trial lost in the fight. Called from the defeat (systems/combat.ts). */
export function failDaoTrial(g: GameContext): void {
  const t = g.state.combat?.trial;
  // Read safely: a defeat that threw here never finished, and the fight went on below zero vitality.
  if (t) g.log(`${DAO_TRIAL_BY_ID[t.id]?.name ?? 'The trial'} is not passed: the lord was too much for you this time.`, 'warning');
}

/** The trials' lasting bonuses, as a source of modifiers. */
export function daoTrialModifierSources(state: GameState): { source: string; modifiers: { key: (typeof DAO_TRIALS)[number]['bonus']['key']; value: number }[] }[] {
  const passed = DAO_TRIALS.filter((t) => daoTrialPassed(state, t.id));
  return passed.length ? [{ source: `Dao trials (${passed.length})`, modifiers: passed.map((t) => t.bonus) }] : [];
}

/** For the trial page: the lord you would face. */
export function trialFoeName(state: GameState): string | null {
  return trialFoe(state.player.realm)?.name ?? null;
}

