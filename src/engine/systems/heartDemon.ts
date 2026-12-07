import { DEMONS, baseDifficulty, FAILURE_DAO_HEART, FAILURE_INJURY_SEC, resolveScore, SUCCESS_DAO_HEART, type DemonSource } from '../../data/heartDemon';
import { feedDaos } from './dao';
import { spendFavour } from './favours';
import { REALMS } from '../../data/realms';
import type { GameContext, GameState, HeartDemonState } from '../state';
import { MIRROR_HOUR_SEC, MIRROR_RESOLVE } from '../../data/carry';
import { carries, carryOf } from './carryRecords';
import { demonEased, knowDemon, spendAnswers } from './imprintDao';
import { impOf } from './imprints';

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
  // Know Your Demon (Heart of the Dao): a demon you have an answer ready for weighs a quarter less.
  return baseDifficulty(state.player.realm) + summonDemons(state).reduce((sum, d) => sum + d.weight - demonEased(state, d.id, d.weight), 0);
}

export function trialResolve(state: GameState, heartDemonResist: number): number {
  const highest = Object.values(state.daos).reduce((max, d) => Math.max(max, d.level), 0);
  return resolveScore(state.player.daoHeart, highest, heartDemonResist) * (mirrorMet(state).some((m) => m.answer === 'own') ? 1 + MIRROR_RESOLVE : 1);
}

// ── Mirror Answers (Imprint Tree): what you said back to a demon, read at its next trial ───────────

/** The answers waiting for a demon that will come to the next trial. */
function mirrorMet(state: GameState): { id: string; answer: 'own' | 'deny' }[] {
  if (!carries(state, 'mirrorAnswers')) return [];
  const mirror = state.legacy.carry?.life.mirror ?? {};
  return summonDemons(state)
    .filter((d) => mirror[d.id] && !mirror[d.id].used)
    .map((d) => ({ id: d.id, answer: mirror[d.id].answer }));
}

/** The demons of the last trial you can still answer: once each a life. */
export function mirrorAnswerable(state: GameState): { id: string; name: string }[] {
  const report = state.heartDemon.lastReport;
  if (!report || !carries(state, 'mirrorAnswers')) return [];
  const mirror = state.legacy.carry?.life.mirror ?? {};
  return report.demons.filter((d) => !mirror[d.id]).map((d) => ({ id: d.id, name: d.name }));
}

/** Own what a demon said, for resolve at its next trial; or change your answer, for an hour of Qi if you pass it. */
export function answerDemon(ctx: GameContext, demon: string, answer: 'own' | 'deny'): boolean {
  const s = ctx.state;
  if (!mirrorAnswerable(s).some((d) => d.id === demon)) return false;
  (carryOf(s).life.mirror ??= {})[demon] = { answer };
  ctx.log(answer === 'own' ? `🪞 You own what ${DEMONS[demon as DemonSource].name} said. It will find you readier.` : `🪞 You will answer ${DEMONS[demon as DemonSource].name} differently next time.`, 'info');
  ctx.invalidate();
  return true;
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
  const met = mirrorMet(s);
  const resolve = trialResolve(s, ctx.mods().heartDemonResist);
  for (const m of met) s.legacy.carry!.life.mirror![m.id].used = true;
  spendAnswers(s, demons.map((d) => d.id));
  // The Monk Who Counts Stones' favour: faced with company, it is answered (systems/favours.ts).
  const company = spendFavour(ctx, 'wanderingMonk', 'he sat beside you while your heart demon spoke, and it had nothing to say.');
  const passed = company || resolve >= difficulty;
  const realmName = REALMS[realmIndex]?.name ?? 'the next realm';

  if (passed) {
    s.player.daoHeart = Math.min(100, s.player.daoHeart + SUCCESS_DAO_HEART);
    feedDaos(ctx, ['dream'], 200 * (1 + realmIndex));
    ctx.log('☯️ The heart demon is answered. Your Dao Heart holds.', 'realm');
    // A changed answer that held: an hour's cultivation doubled, kept for the next time you meditate.
    if (met.some((m) => m.answer === 'deny')) {
      impOf(s).mirrorHour = true;
      ctx.log('🪞 You answered it differently, and it held. The next time you meditate, your cultivation runs doubled for an hour.', 'success');
    }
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
    const known = knowDemon(s, demons);
    if (known) ctx.log(`🪷 Know Your Demon: ${DEMONS[known as DemonSource].name} pressed hardest. Prepare an answer to it on the Cultivation page.`, 'info');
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

/** Mirror Answers: the hour a changed answer earned, begun the first time you meditate after it. */
export function startMirrorHour(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.legacy.carry?.life.imp?.mirrorHour || s.action?.type !== 'meditate') return;
  delete impOf(s).mirrorHour;
  s.buffs = s.buffs.filter((b) => b.id !== 'mirrorAnswered');
  s.buffs.push({ id: 'mirrorAnswered', name: 'A New Answer', kind: 'technique', modifiers: [{ key: 'cultivationPct', value: 100 }], remainingSec: MIRROR_HOUR_SEC });
  ctx.log('🪞 Your new answer settles as you meditate: cultivation runs doubled for an hour.', 'success');
  ctx.invalidate();
}
