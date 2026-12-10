// The Foundations audit, 8 Dec 2026: online play says who you face and what is yours. Every opponent
// is named as made by the game, a real player's saved build, or a shared event; a sect hall's numbers
// say which part is yours and which is the hall's; and on coming back the hall says what waits to be
// claimed and what was last collected. Words only: nothing here changes a duel, a limit or a reward.

import { hallGoalReward, hallWarReward, type WarOutcome } from '../../data/sectHalls';
import { expeditionReward, ORDER_BY_KIND, orderReward, PLACE_BY_ID, type ExpeditionPlace, type OrderKind } from '../../data/sectWork';
import { amount } from '../numText';

export type OpponentKind = 'npc' | 'snapshot' | 'shared';

/** The short tag beside a name, and the one line that explains it (the Foundations audit, 8 Dec 2026). */
export const OPPONENT_KINDS: Record<OpponentKind, { tag: string; says: string }> = {
  npc: { tag: 'Made by the game', says: 'A rival the game made. No player stands behind them.' },
  snapshot: {
    tag: 'Player · saved build',
    says: 'A real player, fought as the build they last published, not live. They do not need to be online.',
  },
  shared: { tag: 'Shared event', says: 'One foe every player fights together. Everyone’s strikes count toward it.' },
};

/** What a sect hall's standing and work give these lines: the shapes of platform/sectHalls.ts, kept loose. */
export interface HallNumbers {
  week_gifts: number;
  goal_target: number;
  goal_claimed: boolean;
  in_war: boolean;
  our_points: number;
  war_to_claim: boolean;
  roster: { id: string; gifts: number; strikes: number }[];
}
export interface HallWorkNumbers {
  shares_waiting: number;
  order: { kind: OrderKind; target: number; pieces: number; mine: number; to_claim: boolean };
}

/** "Your part · the hall's" for the week's gifts, the war and the order (the Foundations audit, 8 Dec 2026). */
export function hallShareLines(t: HallNumbers | null, work: HallWorkNumbers | null, myId: string | null): { id: string; mine: string; hall: string }[] {
  const lines: { id: string; mine: string; hall: string }[] = [];
  const me = t && myId ? t.roster.find((r) => r.id === myId) : undefined;
  if (t) {
    lines.push({ id: 'gifts', mine: `Your gifts this week: ${amount(me?.gifts ?? 0)}`, hall: `The hall’s: ${amount(t.week_gifts)} of ${amount(t.goal_target)}` });
    if (t.in_war) lines.push({ id: 'war', mine: `Your strikes this week: ${amount(me?.strikes ?? 0)}`, hall: `The hall’s war points: ${amount(t.our_points)}` });
  }
  if (work) {
    const name = ORDER_BY_KIND[work.order.kind]?.name ?? 'pieces';
    lines.push({ id: 'order', mine: `Your ${name} for the order: ${amount(work.order.mine)}`, hall: `The hall’s: ${amount(work.order.pieces)} of ${amount(work.order.target)}` });
  }
  return lines;
}

/** Each claim waiting for you in the hall, said plainly (the Foundations audit, 8 Dec 2026). */
export function hallClaimsWaiting(t: HallNumbers | null, work: HallWorkNumbers | null): string[] {
  const out: string[] = [];
  if (t && t.week_gifts >= t.goal_target && !t.goal_claimed) out.push('The week’s goal is met: your share waits. Claim it below.');
  if (t?.war_to_claim) out.push('A war reward waits: claim it below.');
  if (work?.order.to_claim) out.push('The week’s order is filled: your share waits. Claim it below.');
  if (work && work.shares_waiting > 0)
    out.push(work.shares_waiting === 1 ? 'An expedition is back: your share waits. Claim it below.' : `${work.shares_waiting} expeditions are back: your shares wait. Claim them below.`);
  return out;
}

/** A line of the server's history (platform/receipts.ts HistoryEntry), kept loose. */
export interface HallHistoryEntry {
  what: string;
  settled?: boolean;
  outcome?: WarOutcome | null;
  week?: string | null;
  place?: ExpeditionPlace | null;
  score?: number | null;
  order_kind?: OrderKind | null;
  at: string;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "today", "yesterday", a weekday within the week, else "3 Dec". Local time. */
export function dayWord(at: number, now: number): string {
  const day = (ms: number) => {
    const d = new Date(ms);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  };
  const days = Math.round((day(now) - day(at)) / 86_400_000);
  const d = new Date(at);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return WEEKDAYS[d.getDay()];
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/**
 * The last sect share this save has collected, as "Collected Tuesday: last week's war (won), 400
 * spirit stones", or null when there is none in the history. `realmFor` gives the realm a share was
 * worth that week (systems/weekRealm.ts), so the amount matches what was paid.
 */
export function lastCollectedLine(history: HallHistoryEntry[], realmFor: (e: HallHistoryEntry) => number, now: number): string | null {
  const kinds = ['sect_goal', 'sect_war', 'sect_order', 'expedition'];
  const got = history
    .filter((e) => kinds.includes(e.what) && e.settled !== false && Number.isFinite(Date.parse(e.at)))
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0];
  if (!got) return null;
  const realm = realmFor(got);
  let what: string;
  let stones: number;
  if (got.what === 'sect_war') {
    const outcome = got.outcome ?? 'lost';
    what = `the week’s war (${outcome === 'won' ? 'won' : outcome === 'draw' ? 'a draw' : 'lost'})`;
    stones = hallWarReward(realm, outcome);
  } else if (got.what === 'sect_goal') {
    what = 'the week’s goal';
    stones = hallGoalReward(realm);
  } else if (got.what === 'sect_order') {
    what = `the week’s order${got.order_kind ? ` of ${ORDER_BY_KIND[got.order_kind]?.name ?? ''}` : ''}`;
    stones = orderReward(realm);
  } else {
    const place = got.place ? PLACE_BY_ID[got.place] : undefined;
    what = `the expedition${place ? ` to ${place.name}` : ''}`;
    stones = expeditionReward(realm, place?.hours ?? 4, got.score ?? 0);
  }
  const day = dayWord(Date.parse(got.at), now);
  return `Collected ${day}: ${what}, ${amount(stones)} spirit stones.`;
}
