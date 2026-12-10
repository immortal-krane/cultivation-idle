import { BROKEN_DAYS, SETBACK_FRACTION } from '../data/stele';
import { fmt, pct } from './format';

// Who you face, what winning gets and what losing costs, said together before a fight starts, and
// said differently for each kind of fight, so a friendly bout never reads like a death match
// (the Foundations audit, 8 Dec 2026). Every clause is what the engine does: stele.ts challenge(),
// arena.ts runArena(), openTournament.ts, sect.ts runTournament().

export type BoutKind = 'friendly' | 'stones' | 'setback' | 'ward' | 'gauntlet' | 'open' | 'sect';

export interface BoutStakesInput {
  kind: BoutKind;
  /** The one you face (slab bouts). */
  who?: string;
  /** Your place and theirs on the slab (1 is the top). */
  myRank?: number;
  theirRank?: number;
  /** Stones each side puts down in a wager. */
  wager?: number;
  /** A challenge they cut against you: their terms, so no new grudge for winning it. */
  answering?: boolean;
  /** Arena: rounds and the pay for each one won. */
  rounds?: number;
  perRound?: number;
  /** Open Tournament: the least a finish pays, and the champion's prize. */
  floor?: number;
  top?: number;
}

export interface BoutStakes {
  /** The kind, said first: the word that sets the tone. */
  label: string;
  /** An existing colour class: quiet for a safe bout, warning for a wager, danger for blood. */
  tone: 'muted' | 'warning-text' | 'danger-text';
  opponent: string;
  win: string;
  lose: string;
}

/** Hurt you take for losing life and death (stele.ts: the 'duelInjury' buff). */
const INJURY_CULTIVATION = 0.35;
const INJURY_VITALITY = 0.2;

export function boutStakes(i: BoutStakesInput): BoutStakes {
  const who = i.who ?? 'your opponent';
  const above = i.myRank !== undefined && i.theirRank !== undefined && i.theirRank < i.myRank;
  const below = i.myRank !== undefined && i.theirRank !== undefined && i.theirRank > i.myRank;
  // Win against someone above and you take their place; lose to someone below and they take yours.
  const gain = above ? `you take their place at ${i.theirRank}` : 'your place holds';
  const loss = below ? `they take your place at ${i.myRank}` : 'your place holds';
  switch (i.kind) {
    case 'friendly':
      return { label: 'A friendly bout.', tone: 'muted', opponent: `Against ${who}`, win: `${gain}, and they bow`, lose: `${loss}. Nobody is hurt and nothing is taken` };
    case 'stones': {
      const w = `${fmt(i.wager ?? 0)} spirit stones`;
      return { label: 'A wager.', tone: 'warning-text', opponent: `Against ${who}`, win: `their ${w}, and ${gain}`, lose: `your ${w} go to them, and ${loss}. Nobody is hurt` };
    }
    case 'setback':
      return {
        label: 'Life and death.',
        tone: 'danger-text',
        opponent: `Against ${who}, no quarter`,
        win: `they are broken, set back and out of every fight for ${BROKEN_DAYS} days${i.answering ? '' : ', and they will not forget it'}`,
        lose: `you lose ${pct(SETBACK_FRACTION)} of your cultivation and fight injured for an hour (${pct(INJURY_CULTIVATION)} slower cultivation, ${pct(INJURY_VITALITY)} less vitality), and ${loss}`,
      };
    case 'ward':
      return {
        label: 'A protective bout.',
        tone: 'muted',
        opponent: `${i.rounds} arena fighters, with your junior beside you`,
        win: `${fmt(i.perRound ?? 0)} stones a round, ${fmt((i.perRound ?? 0) * (i.rounds ?? 0))} for all ${i.rounds}`,
        lose: 'if she or you falls, it ends there, paid for the rounds held. Nobody is wounded and nothing is taken',
      };
    case 'gauntlet':
      return {
        label: 'A trial of endurance.',
        tone: 'muted',
        opponent: `${i.rounds} arena fighters, one after another`,
        win: `${fmt(i.perRound ?? 0)} stones a round, ${fmt((i.perRound ?? 0) * (i.rounds ?? 0))} for all ${i.rounds}`,
        lose: 'it ends where you fall, paid for the rounds won. No wound, nothing taken',
      };
    case 'open':
      return {
        label: 'A bracket.',
        tone: 'muted',
        opponent: 'Up to three of the seven rivals nearest your strength, one at a time',
        win: `${fmt(i.top ?? 0)} stones as champion`,
        lose: `you are out, with at least ${fmt(i.floor ?? 0)} stones for how far you got. Nothing is taken`,
      };
    case 'sect':
      return {
        label: 'Sect sparring.',
        tone: 'muted',
        opponent: 'The rivals nearest your cultivation, each in turn',
        win: 'contribution and stones for every bout won, and a prize for winning them all',
        lose: 'you fight on to the next. A loss takes nothing',
      };
  }
}

/** The line as one sentence run, for a test or a screen reader. */
export function boutStakesText(b: BoutStakes): string {
  return `${b.label} ${b.opponent}. Win: ${b.win}. Lose: ${b.lose}.`;
}
