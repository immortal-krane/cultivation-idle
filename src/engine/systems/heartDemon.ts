import { DEMONS, baseDifficulty, FAILURE_DAO_HEART, FAILURE_INJURY_SEC, resolveScore, SUCCESS_DAO_HEART, type DemonSource } from '../../data/heartDemon';
import { feedDaos } from './dao';
import { spendFavour } from './favours';
import { REALMS } from '../../data/realms';
import type { GameContext, GameState, HeartDemonState } from '../state';

// Heart Demon Trials. See docs/SPEC.md (M13) §4.

export interface SummonedDemon {
  id: DemonSource;
  name: string;
  accusation: string;
  weight: number;
}

/**
 * Which demons your own history summons. Every one of these is something you chose, which is the
 * whole point: the trial is a bill, not a dice roll.
 */
export function summonDemons(state: GameState): SummonedDemon[] {
  const out: SummonedDemon[] = [];
  const add = (id: DemonSource, n?: number) => {
    const d = DEMONS[id];
    out.push({ id, name: d.name, weight: d.weight, accusation: d.accusation.replace('{n}', String(n ?? '')) });
  };

  if (state.player.karma <= -40) add('karmaDark');
  else if (state.player.karma >= 60) add('karmaLight');

  // Only a master you walked away from: one whose trial you passed sent you on with a blessing.
  const lessons = state.lineage.lessons ?? [];
  if (state.lineage.formerMasters.some((id) => !lessons.includes(id))) add('abandonedMaster');
  if (state.companions.exes.length) add('brokenVow');
  if (state.stele.refused > 0) add('refusedChallenges', state.stele.refused);

  const broken = state.rivals ? Object.values(state.rivals).filter((r) => r.setback > 0).length : 0;
  if (broken > 0) add('bloodDuels', broken);

  const deviations = state.stats?.deviations ?? 0;
  if (deviations >= 3) add('deviations', deviations);

  const brokenSeclusions = state.stats?.seclusionsBroken ?? 0;
  if (brokenSeclusions > 0) add('seclusionBroken', brokenSeclusions);

  if (!out.length) add('baseline');
  return out;
}

export function trialDifficulty(state: GameState): number {
  return baseDifficulty(state.player.realm) + summonDemons(state).reduce((sum, d) => sum + d.weight, 0);
}

export function trialResolve(state: GameState, heartDemonResist: number): number {
  const highest = Object.values(state.daos).reduce((max, d) => Math.max(max, d.level), 0);
  return resolveScore(state.player.daoHeart, highest, heartDemonResist);
}

/** The saved shape, so a report survives a reload as ordinary JSON. */
export type TrialReport = NonNullable<HeartDemonState['lastReport']>;

/**
 * Run the trial. It never blocks the breakthrough: the realm is taken either way. What changes is
 * what you carry out of it.
 */
export function runTrial(ctx: GameContext, realmIndex: number): TrialReport {
  const s = ctx.state;
  const demons = summonDemons(s);
  const difficulty = trialDifficulty(s);
  const resolve = trialResolve(s, ctx.mods().heartDemonResist);
  // The Monk Who Counts Stones' favour: faced with company, it is answered (systems/favours.ts).
  const company = spendFavour(ctx, 'wanderingMonk', 'he sat beside you while your heart demon spoke, and it had nothing to say.');
  const passed = company || resolve >= difficulty;
  const realmName = REALMS[realmIndex]?.name ?? 'the next realm';

  if (passed) {
    s.player.daoHeart = Math.min(100, s.player.daoHeart + SUCCESS_DAO_HEART);
    feedDaos(ctx, ['dream'], 200 * (1 + realmIndex));
    ctx.log('☯️ The heart demon is answered. Your Dao Heart holds.', 'realm');
  } else {
    s.player.daoHeart = Math.max(0, s.player.daoHeart - FAILURE_DAO_HEART);
    s.buffs = s.buffs.filter((b) => b.id !== 'heartDemon');
    s.buffs.push({
      id: 'heartDemon',
      name: 'Heart Demon',
      kind: 'injury',
      modifiers: [
        { key: 'cultivationPct', value: -25 },
        { key: 'insightPct', value: -30 },
      ],
      remainingSec: FAILURE_INJURY_SEC,
    });
    ctx.log('☯️ The heart demon is not answered. It comes with you.', 'danger');
  }

  s.heartDemon.trials++;
  s.heartDemon.seen = false;
  if (!passed) s.heartDemon.failures++;
  s.heartDemon.lastReport = {
    passed,
    realmName,
    demons,
    resolve,
    difficulty,
    text: passed
      ? `You answer it, and it goes quiet. Entering ${realmName} with your mind your own.`
      : `You cannot answer it. You enter ${realmName} anyway, and it comes with you.`,
  };
  ctx.invalidate();
  return s.heartDemon.lastReport;
}
