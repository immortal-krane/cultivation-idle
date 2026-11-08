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
  const [rows, setRows] = useState<SectEntry[] | null>(null);
  const [shut, setShut] = useState(false);
  const [said, setSaid] = useState<string | null>(null);

  useEffect(() => {
    if (!snap.cloudConfigured) return;
    const realms = RANKING_TIERS.find((t) => t.id === tier)!;
    let live = true;
    fetchSects(realms)
      .then((got) => {
        if (!live) return;
        setRows(got);
        setShut(false);
      })
      .catch(() => {
        if (!live) return;
        setRows([]);
        setShut(true);
      });
    return () => {
      live = false;
    };
  }, [tier, snap.cloudConfigured]);

  if (!snap.cloudConfigured) {
    return (
      <section className="panel col">
        <h3>The sects of the world</h3>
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
        <h3 style={{ margin: 0 }}>The sects of the world</h3>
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
      {shut && <span className="muted text-sm">The sects’ board is not open yet. Look again soon.</span>}
      {!shut && rows === null && <span className="muted text-sm">Reading the board…</span>}
      {!shut && rows?.length === 0 && <span className="muted text-sm">No sect stands here yet.</span>}
      {rows && rows.length > 0 && (
        <div className="col stack-1">
          {rows.map((e, i) => {
            const blocked = boutBlocker(s, e, mine, Date.now());
            return (
              <section key={`${e.user_id}:${e.slot}`} className="card">
                <div className="spread wrap">
                  <strong>
                    {i + 1}. {e.name}
                  </strong>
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
