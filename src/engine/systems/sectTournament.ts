import { DISCIPLE_CAP, DISCIPLE_POINTS } from '../../data/imprints';
import { REALMS } from '../../data/realms';
import { DAY_REAL_SEC } from '../../data/time';
import { chance } from '../rng';
import { addStat, type DiscipleState, type GameContext, type GameState, spendStones } from '../state';
import { banquetCost } from './ownSect';
import { advanceDisciple, changeDiscipleLoyalty, noteMoment, present, sectLog } from './sectLife';

// Your own sect's tournament (Dekar Light's ask, approved 2026-10-29): once a month the disciples at
// home fight a bracket on your grounds, for a purse you put up. The winner climbs and loves you for
// it, everyone who fought learns something, and a sect that holds one is talked about.

/** Once in this many in-game days (a month). */
export const SECT_TOURNAMENT_EVERY_DAYS = 30;
/** It needs this many disciples at home to be worth the name. */
export const SECT_TOURNAMENT_MIN = 4;
/** What the purse costs, in banquets: a tournament is a bigger thing than a feast. */
const PURSE_BANQUETS = 2;
/** What a realm is worth in a bout: the gap between two disciples a realm apart, against the luck of the day. */
const REALM_EDGE = 2.5;
/** What the champion, the other finalist and everyone else who fought take away. */
export const CHAMPION_PROGRESS = 0.35;
export const FINALIST_PROGRESS = 0.15;
export const ENTRANT_PROGRESS = 0.05;
export const CHAMPION_LOYALTY = 12;
export const ENTRANT_LOYALTY = 3;

export interface SectTournamentReport {
  /** Each round's bouts: the two who fought, by uid, and the winner. */
  rounds: { a: number; b: number; winner: number }[][];
  champion: number;
  finalist: number | null;
  purse: number;
}

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

export function sectTournamentPurse(state: GameState): number {
  return banquetCost(state) * PURSE_BANQUETS;
}

/** Why it cannot be held now, or null. */
export function sectTournamentBlocker(state: GameState): string | null {
  const sect = state.ownSect;
  if (!sect.founded) return 'Found a sect first.';
  const home = sect.disciples.filter(present).length;
  if (home < SECT_TOURNAMENT_MIN) return `It needs ${SECT_TOURNAMENT_MIN} disciples at home; ${home} ${home === 1 ? 'is' : 'are'}.`;
  const since = sect.tournamentDay >= 0 ? today(state) - sect.tournamentDay : Infinity;
  if (since < SECT_TOURNAMENT_EVERY_DAYS) return `The last was ${since} ${since === 1 ? 'day' : 'days'} ago. The next in ${SECT_TOURNAMENT_EVERY_DAYS - since}.`;
  if (state.spiritStones < sectTournamentPurse(state)) return 'Not enough spirit stones for the purse.';
  return null;
}

/** The chance `a` beats `b`: their realms and how far into them, against the luck of the day. */
/** A bout's odds with A Disciple Remembers: each life shared adds DISCIPLE_POINTS, to DISCIPLE_CAP, kept within 5-95%. */
export function rememberedBout(state: GameState, a: DiscipleState, b: DiscipleState): number {
  const base = boutChance(a, b);
  if ((state.legacy.perks.discipleRemembers ?? 0) <= 0) return base;
  const edge = (d: DiscipleState) => Math.min(DISCIPLE_CAP, DISCIPLE_POINTS * (d.lives ?? 0));
  return Math.max(0.05, Math.min(0.95, base + edge(a) - edge(b)));
}

export function boutChance(a: Pick<DiscipleState, 'realm' | 'progress'>, b: Pick<DiscipleState, 'realm' | 'progress'>): number {
  const gap = a.realm + a.progress - (b.realm + b.progress);
  return 1 / (1 + Math.exp(-gap * REALM_EDGE));
}

/** Hold it: the bracket fought, the purse paid, and everyone's record written. */
export function holdSectTournament(ctx: GameContext): SectTournamentReport | null {
  const s = ctx.state;
  if (sectTournamentBlocker(s)) return null;
  const sect = s.ownSect;
  const day = today(s);
  const purse = sectTournamentPurse(s);
  spendStones(s, purse, 'Tournaments');
  sect.tournamentDay = day;
  sect.tournaments = (sect.tournaments ?? 0) + 1;

  const entrants = sect.disciples.filter(present);
  const byUid = new Map(entrants.map((d) => [d.uid, d]));
  // Seeded by strength, so the strongest meet late; the first seeds sit out the first round when the
  // numbers are uneven.
  let field = [...entrants].sort((x, y) => y.realm + y.progress - (x.realm + x.progress)).map((d) => d.uid);
  const rounds: SectTournamentReport['rounds'] = [];
  while (field.length > 1) {
    const size = 2 ** Math.ceil(Math.log2(field.length));
    const byes = size - field.length;
    const next = field.slice(0, byes);
    const fighting = field.slice(byes);
    const bouts: SectTournamentReport['rounds'][number] = [];
    for (let i = 0; i < fighting.length / 2; i++) {
      const a = fighting[i];
      const b = fighting[fighting.length - 1 - i];
      const winner = chance(s.rng, rememberedBout(s, byUid.get(a)!, byUid.get(b)!)) ? a : b;
      bouts.push({ a, b, winner });
      next.push(winner);
    }
    rounds.push(bouts);
    field = next;
  }
  const champion = field[0];
  const last = rounds[rounds.length - 1]?.[0];
  const finalist = last ? (last.winner === last.a ? last.b : last.a) : null;

  for (const d of entrants) {
    const gain = d.uid === champion ? CHAMPION_PROGRESS : d.uid === finalist ? FINALIST_PROGRESS : ENTRANT_PROGRESS;
    advanceDisciple(ctx, d, gain, day);
    changeDiscipleLoyalty(d, d.uid === champion ? CHAMPION_LOYALTY : ENTRANT_LOYALTY);
  }
  const champ = byUid.get(champion)!;
  const runner = finalist !== null ? byUid.get(finalist)! : null;
  noteMoment(champ, day, {
    text: `Won the sect tournament${runner ? `, beating ${runner.name} in the final` : ''}.`,
    say: 'Did you see the final, Sect Master? I did not know I had that in me until the last exchange.',
  });
  if (runner) {
    noteMoment(runner, day, {
      text: `Lost the final of the sect tournament to ${champ.name}.`,
      say: `${champ.name} won the final. Next month I will know where that guard drops.`,
    });
  }
  sectLog(ctx, `The sect tournament: ${champ.name}${runner ? ` beats ${runner.name} in the final` : ' wins'}, and takes the purse.`);
  ctx.log(`🏆 ${sect.name}'s tournament: ${champ.name} is champion, at ${REALMS[champ.realm]?.name ?? 'their realm'}.`, 'success');
  addStat(s, 'sectTournamentsHeld');
  ctx.invalidate();
  return { rounds, champion, finalist, purse };
}
