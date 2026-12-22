import { SectHallPanel } from './SectHallPanel';
import { useEffect, useState } from 'react';
import { RANKING_TIERS, rankingTierOf, type RankingTierId } from '../data/heavenlyRanking';
import { realmTitle } from '../data/realms';
import { boutBlocker, boutOdds, type SectEntry } from '../engine/systems/sectBouts';
import { fetchSects } from '../platform/heavenlyRanking';
import { session } from '../platform/session';
import { useSession } from './auth/useSession';
import { fmt, pct } from './format';
import { useGame } from './useGame';
import { OpponentTag } from './FoundationsOnline'; // the Foundations audit, 8 Dec 2026

/**
 * Players' sects, ranked by what they can field, and a bout a day against one in your own tier of
 * realms (systems/sectBouts.ts). A sect is here while its founder is on the Heavenly Ranking.
 */
export function SectRanking() {
  const game = useGame();
  const s = game.state;
  const snap = useSession();
  const me = session.account;
  const [tier, setTier] = useState<RankingTierId>(rankingTierOf(s.player.realm).id);
  // The board as last read, and the tier it was read for (the interface review, 2026-11-24, finding
  // 5): rows of another tier are never drawn under this one's tab, so no bout can be sent at a sect
  // from the tier just left; a read that failed says so, with Retry, apart from an empty board.
  const [board, setBoard] = useState<{ tier: RankingTierId; rows: SectEntry[] } | { tier: RankingTierId; failed: true } | null>(null);
  const [asked, setAsked] = useState(0);
  const [said, setSaid] = useState<string | null>(null);

  useEffect(() => {
    if (!snap.cloudConfigured) return;
    const realms = RANKING_TIERS.find((t) => t.id === tier)!;
    let live = true;
    fetchSects(realms)
      .then((got) => live && setBoard({ tier, rows: got }))
      .catch(() => live && setBoard({ tier, failed: true }));
    return () => {
      live = false;
    };
  }, [tier, asked, snap.cloudConfigured]);
  const here = board && board.tier === tier ? board : null;
  const rows = here && 'rows' in here ? here.rows : null;
  const failed = !!here && 'failed' in here;
  const tierName = RANKING_TIERS.find((t) => t.id === tier)?.name ?? '';

  if (!snap.cloudConfigured) {
    return (
      <section className="panel col">
        <h2 className="h3">The sects of the world</h2>
        <span className="text-sm">The ranking of players’ sects needs a cloud account, which this version of the game does not have. Play at ascendantdao.com to join it.</span>
      </section>
    );
  }
  const mine = me ? { userId: me.userId, slot: me.slot } : null;
  const b = s.ownSect.bouts;
  return (
    <div className="col" style={{ gap: 12 }}>
      <SectHallPanel />
      <section className="panel col" style={{ gap: 6 }}>
        <h2 className="h3" style={{ margin: 0 }}>The sects of the world</h2>
        <span className="text-sm muted">
          Sects founded by real players, ranked by what they can field. A sect is here while its founder is on the Heavenly Ranking. Once a day your sect may
          fight a bout against one in your own tier of realms, for a purse. It changes nothing on their side.
        </span>
        {!s.ownSect.founded && <span className="text-sm">Found a sect of your own to stand among them.</span>}
        {s.ownSect.founded && !s.online.ranked && <span className="text-sm">Show yourself on the Heavenly Ranking and your sect will stand here too.</span>}
        {b && (
          <span className="faint text-xs">
            Your sect’s bouts: {b.wins} won, {b.losses} lost.
          </span>
        )}
        <div className="tabs" role="tablist" aria-label="Sects by the realm of their founder" style={{ marginBottom: 0 }}>
          {RANKING_TIERS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tier === t.id} className={tier === t.id ? 'active' : ''} onClick={() => setTier(t.id)}>
              {t.name}
            </button>
          ))}
        </div>
        {said && <span role="status" className="text-sm">{said}</span>}
      </section>
      {failed && (
        <span className="row wrap text-sm" role="status" style={{ gap: 8 }}>
          <span className="warning-text">Couldn’t reach the sects’ board for {tierName} just now.</span>
          <button className="small" onClick={() => {
              setBoard(null);
              setAsked((n) => n + 1);
            }}>
            Retry
          </button>
        </span>
      )}
      {!here && (
        <span className="muted text-sm" role="status">
          Reading the {tierName} board…
        </span>
      )}
      {rows?.length === 0 && <span className="muted text-sm">No sect stands among {tierName} yet.</span>}
      {rows && rows.length > 0 && (
        <div className="col stack-1">
          {rows.map((e, i) => {
            const blocked = boutBlocker(s, e, mine, Date.now());
            return (
              <section key={`${e.user_id}:${e.slot}`} className="card">
                <div className="spread wrap">
                  <span>
                    <strong>
                      {i + 1}. {e.name}
                    </strong>
                    {/* A real player's sect, fought as last published (the Foundations audit, 8 Dec 2026). */}
                    <OpponentTag kind="snapshot" />
                  </span>
                  <span className="gold text-sm">⚔ {fmt(Number(e.might))}</span>
                </div>
                <span className="muted text-sm">
                  Founded by {e.founder}, {realmTitle(e.realm)} · {fmt(e.disciples)} disciples · {fmt(e.conquered)} lower realms · renown {fmt(e.reputation)}
                </span>
                <div className="row wrap" style={{ gap: 8 }}>
                  <button
                    className="small"
                    disabled={!!blocked}
                    title={blocked ?? undefined}
                    onClick={() => {
                      const r = game.fightSectBout(e, mine);
                      if (r) setSaid(r.text);
                    }}
                  >
                    Send your sect against them
                  </button>
                  {!blocked && <span className="faint text-xs">About {pct(boutOdds(s, game, e))} to win</span>}
                  {blocked && <span className="faint text-xs">{blocked}</span>}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
