import { weekIndex } from '../../data/sectWar';
import { wagerFor } from '../../data/stele';
import { RIVAL_BY_ID } from '../../data/rivals';
import { randInt } from '../rng';
import { addStat, type GameContext, type GameState, earnStones } from '../state';
import { effectiveLuck } from './luck';
import { changeRelation, playerDuelStats, playerProgress, rivalProgress, rivalsNearPlayer, rivalStatsAt, simulateDuel, type DuelResult, type DuelStats } from './rivals';
import { amount } from '../numText';

// The Open Tournament (the Martial Stage pass, approved 2026-10-29): once a week, a bracket of eight
// on the Martial Stage, open to anyone with a name worth fighting, a sect or none. You and the seven
// rivals nearest your strength; you fight your own way through, and the other bouts decide whom you
// meet next. The sects' own tournaments are for their disciples; this one is for everybody.

/** The realm it opens at: Foundation Establishment, when a name starts to mean something. */
export const OPEN_TOURNAMENT_REALM = 2;
/** How many fight in the bracket, you among them. */
const ENTRANTS = 8;
/** What each finish pays, in stone wagers of your realm: out first, out in the semi-final, finalist, champion. */
export const OPEN_PRIZE = [0.5, 1, 2.5, 6];
export const OPEN_ROUND_NAMES = ['Quarter-final', 'Semi-final', 'Final'];

export interface OpenTournamentReport {
  /** Your bouts, in order: whom you fought, and how it went. */
  rounds: ({ rivalId: string } & DuelResult)[];
  /** How far you went: 0 out in the quarter-final, 3 champion. */
  finish: number;
  /** Who won, if not you. */
  winner: string;
  stones: number;
}

/** Why it cannot be entered now, or null. */
export function openTournamentBlocker(state: GameState, now: number): string | null {
  if (!state.created) return 'There is nobody to enter.';
  if (state.player.realm < OPEN_TOURNAMENT_REALM) return 'It is open from Foundation Establishment. Below that, nobody has heard your name.';
  if (state.stele.openWeek === weekIndex(now)) return 'You fought in this week’s. The next one is next week.';
  return null;
}

/** The seven who would face you, by strength nearest yours. */
export function openEntrants(state: GameState): string[] {
  return rivalsNearPlayer(state)
    .slice(0, ENTRANTS - 1)
    .map((r) => r.id);
}

/**
 * How far behind you a rival may come to the tournament. They train for it: everyone who enters
 * comes in their best form, close to yours, or the trailing rivals made it a walk (a fresh Nascent
 * Soul won twenty in twenty).
 */
export const TOURNAMENT_FORM = 0.3;

/** A rival as they enter: their own strength, or close behind yours, whichever is more. */
export function tournamentStats(state: GameState, id: string): DuelStats {
  const rival = RIVAL_BY_ID[id];
  return rivalStatsAt(Math.max(rivalProgress(state, rival), playerProgress(state) - TOURNAMENT_FORM), rival);
}

/** The prize for a finish (0 to 3) at this realm. */
export function openPrize(state: GameState, finish: number): number {
  return Math.round(wagerFor(state.player.realm) * OPEN_PRIZE[Math.max(0, Math.min(3, finish))]);
}

/** Enter and fight the bracket through. */
export function runOpenTournament(g: GameContext, now: number): OpenTournamentReport | null {
  const s = g.state;
  if (openTournamentBlocker(s, now)) return null;
  s.stele.openWeek = weekIndex(now);
  // The draw: you in a random seat among the seven.
  const field = openEntrants(s);
  const seat = randInt(s.rng, 0, ENTRANTS - 1);
  let bracket: string[] = [...field.slice(0, seat), 'you', ...field.slice(seat)];
  const report: OpenTournamentReport = { rounds: [], finish: 0, winner: 'you', stones: 0 };
  let out = false;
  for (let round = 0; round < OPEN_ROUND_NAMES.length && bracket.length > 1; round++) {
    const next: string[] = [];
    for (let i = 0; i + 1 < bracket.length; i += 2) {
      const [a, b] = [bracket[i], bracket[i + 1]];
      if (a === 'you' || b === 'you') {
        const them = a === 'you' ? b : a;
        const result = simulateDuel(s.rng, playerDuelStats(g), tournamentStats(s, them), effectiveLuck(s, g.mods()));
        const rec = s.rivals[them];
        if (rec) {
          if (result.won) rec.wins++;
          else rec.losses++;
        }
        addStat(s, result.won ? 'duelsWon' : 'duelsLost');
        report.rounds.push({ rivalId: them, ...result });
        // A clean loss in front of everyone is remembered; so is a fair beating.
        changeRelation(g, them, result.won ? -3 : 2);
        next.push(result.won ? 'you' : them);
        if (!result.won) out = true;
      } else {
        const won = simulateDuel(s.rng, tournamentStats(s, a), tournamentStats(s, b)).won;
        next.push(won ? a : b);
      }
    }
    bracket = next;
    if (!out) report.finish = round + 1;
  }
  report.winner = bracket[0];
  report.stones = openPrize(s, report.finish);
  earnStones(s, report.stones, 'Tournaments');
  addStat(s, 'openTournaments');
  if (report.winner === 'you') {
    addStat(s, 'openTournamentsWon');
    g.log(`🏆 You win the Open Tournament on the Martial Stage: ${amount(report.stones)} spirit stones, and every name on the stele heard it.`, 'loot');
  } else {
    g.log(
      `🏆 The Open Tournament: you go out in the ${OPEN_ROUND_NAMES[Math.min(report.finish, 2)].toLowerCase()}, with ${amount(report.stones)} spirit stones. ${RIVAL_BY_ID[report.winner]?.name ?? 'Somebody'} takes it.`,
      'info',
    );
  }
  g.invalidate();
  return report;
}
