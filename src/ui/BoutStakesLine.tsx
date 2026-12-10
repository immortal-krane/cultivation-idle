import { ARENA_PURSE_PER_ROUND, ARENA_REALM_PRICE, GAUNTLET_ROUNDS, WARD_ROUNDS } from '../data/arena';
import { openPrize } from '../engine/systems/openTournament';
import { playerRank, stele, wagerAgainst } from '../engine/systems/stele';
import { boutStakes, type BoutKind } from './boutStakes';
import { useGame } from './useGame';

/**
 * One compact line before a fight: who you face, what winning gets, what losing costs, worded for the
 * kind of fight (the Foundations audit, 8 Dec 2026). The words come from boutStakes.ts.
 */
export function BoutStakes({ kind: asked, rivalId, answering }: { kind: BoutKind | 'nothing'; rivalId?: string; answering?: boolean }) {
  const s = useGame().state;
  // The stele's stake 'nothing' is a friendly bout.
  const kind: BoutKind = asked === 'nothing' ? 'friendly' : asked;
  const entry = rivalId ? stele(s).find((e) => e.id === rivalId) : undefined;
  const perRound = Math.round(ARENA_PURSE_PER_ROUND * ARENA_REALM_PRICE ** s.player.realm);
  const b = boutStakes({
    kind,
    who: entry?.name,
    myRank: playerRank(s),
    theirRank: entry?.rank,
    wager: kind === 'stones' && rivalId ? wagerAgainst(s, rivalId) : undefined,
    answering,
    rounds: kind === 'ward' ? WARD_ROUNDS : GAUNTLET_ROUNDS,
    perRound,
    floor: openPrize(s, 0),
    top: openPrize(s, 3),
  });
  return (
    <span className="text-sm">
      <strong className={b.tone}>{b.label}</strong> {b.opponent}. <span className="jade">Win:</span> {b.win}. <span className={b.tone === 'muted' ? 'faint' : b.tone}>Lose:</span> {b.lose}.
    </span>
  );
}
