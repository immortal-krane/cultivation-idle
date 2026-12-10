// Whose each clan asset is, what the next sect rank opens, and what leaving a sect costs
// (the Foundations audit, 8 Dec 2026). Every line is read from what the engine does:
// rebirthState (systems/legacy.ts) starts the clan fresh and keeps only its name, seat and the
// blood of its tier (legacy.clanLine); leaveSect (systems/sect.ts) wipes rank and contribution;
// handDown (systems/finds.ts) lets a sect remember a member who rose to SECT_REMEMBERS_RANK.

import { SECT_REMEMBERED_SHARE, SECT_REMEMBERS_RANK } from '../../data/finds';
import { PAVILION_FLOORS, pavilionRankRequired } from '../../data/pavilion';
import { LEAVE_SECT_KARMA, SECT_BY_ID, SECT_INHERITANCE_RANK, SECT_RANKS, TOURNAMENTS } from '../../data/sects';
import { amount } from '../numText';
import type { GameState } from '../state';
import { townHolder } from './clan';
import { currentSect, leavesWithBlessing, RANK_TRIAL_HEAD_FROM, shopRank, treasuryEntries } from './sect';

// ── Whose is it ──────────────────────────────────────────

/** Yours alone, the clan's, or a sect's. */
export type HoldingOwner = 'yours' | 'clan' | 'sect';

export interface HoldingTag {
  owner: HoldingOwner;
  /** A short tag: "Your family", "Clan property", "The Azure Cloud Sect's". */
  label: string;
  /** What becomes of it, said plainly. */
  line: string;
}

export type ClanAsset =
  | { kind: 'child' }
  | { kind: 'caravan' }
  | { kind: 'town'; bought?: boolean }
  | { kind: 'sectTown'; townId: string };

const sectName = (id: string | null) => (id ? (SECT_BY_ID[id]?.name ?? 'sect') : 'sect');

/**
 * Whose a clan asset is, and what this life's end does to it. Only the clan's name and seat pass
 * on (the page already says so beside the seat); children, towns and caravans stay with this life.
 */
export function holdingTag(asset: ClanAsset): HoldingTag {
  switch (asset.kind) {
    case 'child':
      return { owner: 'yours', label: 'Your family', line: 'your own children stay with this life; the next is born without them.' };
    case 'caravan':
      return { owner: 'clan', label: 'Clan goods', line: 'the takings come home to you. A caravan still on the road when this life ends is lost with it.' };
    case 'town':
      return {
        owner: 'clan',
        label: 'Clan property',
        line: asset.bought ? 'no sect comes for it, but it stays with this life: the next is born without it.' : 'it stays with this life: the next is born without it.',
      };
    case 'sectTown': {
      const name = sectName(townHolder(asset.townId));
      return { owner: 'sect', label: `The ${name}'s`, line: `only storming it in a war makes it the clan's.` };
    }
  }
}

/** Whose your sect standing is: the sect's, kept by it when you go. */
export function sectStandingTag(state: GameState): HoldingTag | null {
  const sect = currentSect(state);
  if (!sect) return null;
  const remembers = state.sect.rank >= SECT_REMEMBERS_RANK;
  return {
    owner: 'sect',
    label: `The ${sect.name}'s`,
    line:
      `your rank, contribution, stipend and its shelves belong to the sect: leave, or end this life, and they stay with it.` +
      (remembers
        ? ` Still a member when this life ends, it remembers you: join it again in a later life and it gives back ${Math.round(SECT_REMEMBERED_SHARE * 100)}% of your contribution.`
        : ` Reach ${SECT_RANKS[SECT_REMEMBERS_RANK].name} and it will remember you in a later life.`),
  };
}

// ── The next rank ────────────────────────────────────────

/** What the next rank opens beyond stipend and bonuses (promotionGains says those), or null at the top. */
export function nextRankOpens(state: GameState): string[] | null {
  const sect = currentSect(state);
  const nextRank = state.sect.rank + 1;
  const next = SECT_RANKS[nextRank];
  if (!sect || !next) return null;
  const out: string[] = [];
  for (const t of TOURNAMENTS) if (t.rank === nextRank) out.push(`the ${t.name}, once a ${t.every}`);
  const floors: number[] = [];
  for (let f = 1; f <= PAVILION_FLOORS; f++) if (pavilionRankRequired(f) === nextRank) floors.push(f);
  if (floors.length) out.push(`Scripture Pavilion floor${floors.length > 1 ? `s ${floors[0]} to ${floors[floors.length - 1]}` : ` ${floors[0]}`} to unseal`);
  const shelf = treasuryEntries(sect).filter((e) => shopRank(state, 'treasury', e) === nextRank).length;
  if (shelf) out.push(`${shelf} more treasury ${shelf === 1 ? 'item' : 'items'}`);
  const books = sect.library.filter((e) => e.rank === nextRank).length;
  if (books) out.push(`${books} more ${books === 1 ? 'teaching' : 'teachings'} in the library`);
  if (nextRank === SECT_REMEMBERS_RANK) out.push('the sect remembers you in a later life');
  if (nextRank === SECT_INHERITANCE_RANK) out.push("the founder's inheritance");
  if (nextRank === RANK_TRIAL_HEAD_FROM) out.push('from here a trial of rank is stood against the sect head');
  return out;
}

/** What the next rank still takes, in one line, or null at the top. */
export function nextRankTakes(state: GameState): string | null {
  const next = SECT_RANKS[state.sect.rank + 1];
  if (!state.sect.id || !next) return null;
  const owed = Math.max(0, next.contribution - state.sect.totalContribution);
  const realm = next.realm > state.player.realm;
  if (!owed && !realm) return 'Nothing more: ask for it.';
  const parts: string[] = [];
  if (owed) parts.push(`${amount(owed)} more contribution`);
  if (realm) parts.push('a higher realm');
  return `Still to go: ${parts.join(' and ')}.`;
}

// ── Leaving ──────────────────────────────────────────────

/** Everything leaving the sect now costs, said before the button. */
export function leavingCosts(state: GameState): string[] {
  const sect = currentSect(state);
  if (!sect) return [];
  const rank = SECT_RANKS[state.sect.rank];
  const out = [
    `your rank of ${rank.name} and its stipend`,
    `${amount(state.sect.contribution)} unspent contribution`,
    "the sect's bonuses and its treasury, library and tournaments",
  ];
  if (!leavesWithBlessing(state)) out.push(`${Math.abs(LEAVE_SECT_KARMA)} karma, as a betrayal`);
  out.push(`its gates, for good: the ${sect.name} never takes you back in this life`);
  if (state.sect.rank >= SECT_REMEMBERS_RANK) out.push('its memory of you in a later life');
  return out;
}
