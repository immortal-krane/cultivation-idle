// The Foundations audit, 8 Dec 2026: who an opponent is (made by the game, a player's saved build, a
// shared event), and in a sect hall what is yours, what is the hall's, and what waits to be claimed.
// The words come from engine/systems/foundationsOnline.ts.

import { useEffect, useState } from 'react';
import { hallClaimsWaiting, hallShareLines, lastCollectedLine, OPPONENT_KINDS, type OpponentKind } from '../engine/systems/foundationsOnline';
import { realmForWeek, sectWeekOf } from '../engine/systems/weekRealm';
import { onlineHistory } from '../platform/receipts';
import type { HallStanding, HallWork } from '../platform/sectHalls';
import { useGame } from './useGame';

/** A short tag beside an opponent's name, its meaning on hover and for screen readers. */
export function OpponentTag({ kind }: { kind: OpponentKind }) {
  const k = OPPONENT_KINDS[kind];
  return (
    <span className="muted text-xs" title={k.says}>
      {' '}· {k.tag}
      <span className="sr-only">. {k.says}</span>
    </span>
  );
}

/** Pending claims first, then your part beside the hall's, then the last share collected. */
export function HallLedger({ standing, work, myId }: { standing: HallStanding | null; work: HallWork | null; myId: string | null }) {
  const game = useGame();
  const [collected, setCollected] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    // The server's own history (platform/receipts.ts); missing or unreachable means no line, never an error here.
    void onlineHistory()
      .then((rows) => {
        if (!live || !rows) return;
        const realmFor = (e: { week?: string | null; at: string }) => realmForWeek(game.state, e.week ?? sectWeekOf(Date.parse(e.at)));
        setCollected(lastCollectedLine(rows, realmFor, Date.now()));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [game, standing, work]);
  const waiting = hallClaimsWaiting(standing, work);
  const shares = hallShareLines(standing, work, myId);
  if (!waiting.length && !shares.length && !collected) return null;
  return (
    <div className="col" style={{ gap: 2 }} aria-label="Yours and the hall's">
      {waiting.map((w) => (
        <span key={w} className="gold text-sm" role="status">
          {w}
        </span>
      ))}
      {collected &&<span className="jade text-xs">{collected}</span>}
      {shares.map((l) => (
        <span key={l.id} className="text-xs">
          {l.mine} <span className="muted">· {l.hall}</span>
        </span>
      ))}
    </div>
  );
}
