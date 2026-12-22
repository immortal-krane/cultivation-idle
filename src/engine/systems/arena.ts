import { ARENA_PURSE_PER_ROUND, ARENA_REALM, ARENA_REALM_PRICE, GAUNTLET_BREATH, GAUNTLET_ROUNDS, GAUNTLET_STEP, WARD_GUARD_FORM, WARD_GUARD_TARGETED, WARD_HP_SHARE, WARD_ROUNDS, WARD_STEP, WARD_TARGETED } from '../../data/arena';
import { chance, nextFloat } from '../rng';
import { addStat, earnStones, type GameContext, type GameState } from '../state';
import { effectiveLuck, luckyRoll } from './luck';
import { DUEL_FORM_SWING, DUEL_MAX_SEC, playerDuelStats, playerProgress, statsAtProgress, strike, type DuelStats } from './rivals';
import { amount } from '../numText';

// The Arena (stage 66; data/arena.ts). Fought as the Martial Stage's other bouts are, blow by blow
// with `strike`, but to the fall, and with what you have left carried on. The stage 62 walk is the
// place it is to stand in later: that integration is a floor and a door, and calls runArena as it is.

export type ArenaTrial = 'gauntlet' | 'ward';
/** How you stand in the Ward: pressing the attack, or guarding the junior. */
export type WardStance = 'press' | 'guard';

export interface ArenaRun {
  trial: ArenaTrial;
  /** Rounds won before it ended. */
  rounds: number;
  won: boolean;
  /** Why it ended, for a loss. */
  fell?: 'you' | 'ward' | 'time';
  purse: number;
}

export function arenaOpen(state: GameState): boolean {
  return state.created && state.player.realm >= ARENA_REALM;
}

function arenaState(state: GameState) {
  state.arena ??= { day: '', tried: [], best: 0, gauntlets: 0, wards: 0 };
  if (state.arena.day !== state.daily.date) state.arena = { ...state.arena, day: state.daily.date, tried: [] };
  return state.arena;
}

export function arenaBlocker(state: GameState, trial: ArenaTrial): string | null {
  if (trial !== 'gauntlet' && trial !== 'ward') return 'No such trial.';
  if (!arenaOpen(state)) return 'The Arena takes fighters from Core Formation.';
  const a = state.arena;
  if (a && a.day === state.daily.date && a.tried.includes(trial)) return 'Tried today. The Arena opens to you again tomorrow.';
  if (state.combat || state.action?.type === 'combat' || state.action?.type === 'dungeon') return 'Finish the fight you are in first.';
  return null;
}

/** The fighter of a round: an arena regular at your own standing, a little under you at first. */
export function arenaFoe(state: GameState, trial: ArenaTrial, round: number): DuelStats {
  const steps = trial === 'gauntlet' ? GAUNTLET_STEP : WARD_STEP;
  return statsAtProgress(playerProgress(state) + steps[Math.min(round, steps.length - 1)], 0.6, null, round % 2 ? 'qi' : 'physical', 'human');
}

/**
 * One bout to the fall. `ward` is a junior beside you: the foe goes for her with WARD_TARGETED of its
 * blows. Returns what each side has left.
 */
function bout(g: GameContext, me: DuelStats, hp: number, foe: DuelStats, ward: { hp: number } | null, stance: WardStance = 'press'): { hp: number; foeHp: number; time: boolean } {
  const rng = g.state.rng;
  const myForm = (1 - DUEL_FORM_SWING + 2 * DUEL_FORM_SWING * luckyRoll(rng, effectiveLuck(g.state, g.mods()))) * (ward && stance === 'guard' ? WARD_GUARD_FORM : 1);
  const theirForm = 1 - DUEL_FORM_SWING + 2 * DUEL_FORM_SWING * nextFloat(rng);
  let foeHp = foe.maxHp;
  let pt = me.attackIntervalSec * nextFloat(rng);
  let ft = foe.attackIntervalSec * nextFloat(rng);
  let t = 0;
  const step = 0.1;
  // The junior wears no armour of yours: what goes for her lands nearly whole.
  const junior: DuelStats | null = ward ? { ...me, defense: { physical: 0, qi: 0, soul: 0 }, ward: false } : null;
  while (t < DUEL_MAX_SEC && hp > 0 && foeHp > 0 && (!ward || ward.hp > 0)) {
    t += step;
    pt -= step;
    ft -= step;
    if (pt <= 0) {
      pt += me.attackIntervalSec;
      foeHp -= strike(rng, me, foe, myForm * (me.arts ?? 1));
    }
    if (ft <= 0 && foeHp > 0) {
      ft += foe.attackIntervalSec;
      if (ward && junior && chance(rng, stance === 'guard' ? WARD_GUARD_TARGETED : WARD_TARGETED)) ward.hp -= strike(rng, foe, junior, theirForm);
      else hp -= strike(rng, foe, me, theirForm);
    }
  }
  // At the bell, as on the Martial Stage: whoever has more of their vitality left takes the bout.
  const time = t >= DUEL_MAX_SEC && hp > 0 && foeHp > 0 && (!ward || ward.hp > 0);
  if (time && hp / me.maxHp >= foeHp / foe.maxHp) foeHp = 0;
  return { hp, foeHp, time };
}

/** Fight a trial through, once a day, and pay its purse. */
export function runArena(g: GameContext, trial: ArenaTrial, stance: WardStance = 'guard'): ArenaRun | null {
  const s = g.state;
  if (arenaBlocker(s, trial)) return null;
  const a = arenaState(s);
  a.tried.push(trial);
  const me = playerDuelStats(g);
  const rounds = trial === 'gauntlet' ? GAUNTLET_ROUNDS : WARD_ROUNDS;
  let hp = me.maxHp;
  const ward = trial === 'ward' ? { hp: me.maxHp * WARD_HP_SHARE } : null;
  let won = 0;
  let fell: ArenaRun['fell'];
  for (let r = 0; r < rounds; r++) {
    const res = bout(g, me, hp, arenaFoe(s, trial, r), ward, stance);
    hp = res.hp;
    if (hp <= 0) fell = 'you';
    else if (ward && ward.hp <= 0) fell = 'ward';
    else if (res.foeHp > 0) fell = 'time';
    if (fell) break;
    won++;
    hp = Math.min(me.maxHp, hp + me.maxHp * GAUNTLET_BREATH);
  }
  const purse = Math.round(ARENA_PURSE_PER_ROUND * won * ARENA_REALM_PRICE ** s.player.realm);
  if (purse) earnStones(s, purse, 'arena');
  const complete = won === rounds;
  if (trial === 'gauntlet') {
    a.best = Math.max(a.best, won);
    if (complete) a.gauntlets++;
  } else if (complete) a.wards++;
  addStat(s, complete ? 'arenaWins' : 'arenaLosses');
  const name = trial === 'gauntlet' ? 'the Gauntlet' : 'the Ward';
  const why = fell === 'ward' ? 'your junior went down' : fell === 'time' ? 'the bell rang on a bout you could not finish' : 'you went down';
  g.log(complete ? `🏟️ You came through ${name}: ${won} of ${rounds}, and ${amount(purse)} spirit stones.` : `🏟️ ${name[0].toUpperCase()}${name.slice(1)} ended after ${won} of ${rounds}: ${why}.${purse ? ` ${amount(purse)} spirit stones for what you won.` : ''}`, complete ? 'success' : 'info');
  g.invalidate();
  return { trial, rounds: won, won: complete, ...(fell ? { fell } : {}), purse };
}
