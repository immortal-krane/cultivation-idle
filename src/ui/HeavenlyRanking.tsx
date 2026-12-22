import { fetchSupporterMarks } from '../platform/supporter';
import { useEffect, useState } from 'react';
import { BOARDS, RANKING_TIERS, rankingTierOf, YOUNG_MAX_YEARS, type BoardId, type RankingTierId } from '../data/heavenlyRanking';
import { RACE_BY_ID } from '../data/races';
import { realmStageName } from '../data/realms';
import { challengeBlocker, entryKey, rankingIneligible, rankingRow, trustedBuild, type RankingEntry } from '../engine/systems/heavenlyRanking';
import { playerDuelStats } from '../engine/systems/rivals';
import { fetchBoard, fetchBuild, forgetBoards, otherStandingName, placeOn, publishStanding, withdrawStanding } from '../platform/heavenlyRanking';
import { session } from '../platform/session';
import { useSession } from './auth/useSession';
import { fmt } from './format';
import { DuelMatchup } from './Power';
import { cardOfRanking } from '../data/profileCard';
import { ProfileCard } from './ProfileCard';
import { RankedBoard } from './RankedBoard';
import { useGame } from './useGame';
import { OpponentTag } from './FoundationsOnline'; // the Foundations audit, 8 Dec 2026

/**
 * The Heavenly Ranking (systems/heavenlyRanking.ts, platform/heavenlyRanking.ts): real players on
 * shared boards, for those who chose to be on them, and a duel against any of them by the build
 * they last published. On the Fellow Daoists page, apart from the game's own rivals.
 */
export function HeavenlyRanking() {
  const game = useGame();
  const s = game.state;
  const snap = useSession();
  const me = session.account;
  const [board, setBoard] = useState<BoardId>('realm');
  // Your own realms first: you duel among them, and the top of the whole board is a world above.
  const [tier, setTier] = useState<RankingTierId | 'all'>(rankingTierOf(s.player.realm).id);
  const realms = tier === 'all' ? null : RANKING_TIERS.find((t) => t.id === tier)!;
  const [rows, setRows] = useState<RankingEntry[] | null>(null);
  const [place, setPlace] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  // Whose profile card is open.
  const [card, setCard] = useState<string | null>(null);
  // Who on this board carries the Supporter Pack's mark (platform/supporter.ts), asked once each.
  const [marked, setMarked] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (rows?.length) void fetchSupporterMarks(rows.map((e) => e.user_id)).then(setMarked);
  }, [rows]);

  const def0 = BOARDS.find((b) => b.id === board)!;
  const load = async (refresh = false) => {
    setError(null);
    try {
      const got = await fetchBoard(board, realms, refresh);
      setRows(got);
      if (s.online.ranked && me) {
        const mine = rankingRow(game);
        const standing = mine.realm * 10 + mine.stage;
        const value = { realm: standing, power: mine.power, kills: mine.kills, achievements: mine.achievements, wealth: mine.wealth, eternity: mine.eternity, crafted: mine.crafted ?? 0, feared: mine.feared ?? 0, young: standing }[board];
        // Your place among the realms shown; none among realms that are not your own, nor on Young Talents once past it.
        const outside = (realms && (mine.realm < realms.min || mine.realm > realms.max)) || (def0.young && (mine.age ?? 0) > YOUNG_MAX_YEARS);
        setPlace(outside ? null : await placeOn(board, value, realms));
      } else setPlace(null);
    } catch {
      setRows([]);
      setError('The ranking could not be reached. Check your connection and look again.');
    }
  };

  // The account's other cultivator on the ranking, who comes off if this one goes up (one per account).
  const [other, setOther] = useState<string | null>(null);
  const userId = me?.userId;
  const slot = me?.slot;
  useEffect(() => {
    setOther(null);
    if (userId === undefined || slot === undefined || s.online.ranked || !snap.cloudConfigured) return;
    let live = true;
    void otherStandingName(userId, slot).then((name) => live && setOther(name));
    return () => {
      live = false;
    };
  }, [userId, slot, s.online.ranked, snap.cloudConfigured]);

  useEffect(() => {
    if (snap.cloudConfigured) void load();
    // Reload when the board changes or you join or leave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, tier, s.online.ranked, snap.cloudConfigured]);

  if (!snap.cloudConfigured) {
    return (
      <section className="panel col">
        <h2 className="h3">The Heavenly Ranking</h2>
        <span className="text-sm">
          The ranking of real players, and duels against them, need a cloud account, which this version of the game does not have. Play at
          ascendantdao.com to join it.
        </span>
      </section>
    );
  }

  const join = async (on: boolean) => {
    if (!me || (on && rankingIneligible(s))) return;
    setBusy(true);
    setError(null);
    try {
      if (on) await publishStanding(me.userId, me.slot, game);
      else await withdrawStanding(me.userId, me.slot);
      forgetBoards();
      game.setRanked(on);
    } catch {
      setError(on ? 'You could not be put on the ranking just now. Try again in a moment.' : 'You could not be taken off just now. Try again in a moment.');
    }
    setBusy(false);
  };

  /** Their build, fetched the first time anybody here asks for it. Null if it could not be reached. */
  const withBuild = async (e: RankingEntry): Promise<RankingEntry | null> => {
    if (e.build !== undefined) return e;
    try {
      const full = { ...e, build: await fetchBuild(e) };
      setRows((now) => now?.map((x) => (entryKey(x) === entryKey(e) ? full : x)) ?? now);
      return full;
    } catch {
      setError('Their build could not be reached. Check your connection and try again.');
      return null;
    }
  };

  const def = BOARDS.find((b) => b.id === board)!;
  // An edited save (systems/heavenlyRanking.ts): said once, where joining would be, never as an alert.
  const ineligible = rankingIneligible(s);
  const valueOf = (e: RankingEntry) =>
    board === 'realm' || board === 'young' ? realmStageName(e.realm, e.stage) : board === 'crafted' ? `${fmt(e.crafted ?? 0, 0)} works` : board === 'feared' ? `${fmt(e.feared ?? 0, 0)} slain` : board === 'power' ? `⚔ ${fmt(e.power)}` : board === 'wealth' ? `${fmt(e.wealth)} stones` : board === 'eternity' ? `rung ${fmt(e.eternity ?? 0, 0)}` : fmt(board === 'kills' ? e.kills : e.achievements, 0);

  return (
    <div className="col" style={{ gap: 12 }}>
      <RankedBoard playing={!!snap.ranked} />
      <section className="panel col" style={{ gap: 6 }}>
        <h2 className="h3" style={{ margin: 0 }}>The Heavenly Ranking: open boards</h2>
        <span className="text-sm muted">
          Real cultivators, on boards shared between every player who chose to be on them. A duel is fought by the build each of you last
          published, once a day against each cultivator. Nothing changes hands: it is for the standing.
        </span>
        <span className="text-sm muted">
          These boards are open: each standing is what that player's own game sent. Edited saves are kept off, but no server replays the play
          behind them.
        </span>
        {snap.ranked ? (
          <span className="text-sm">A season cultivator stands only on the Ranked Ascent board. Play one of your own cultivators to join these.</span>
        ) : !me ? (
          <span className="text-sm">Sign in with a cloud save to join the ranking and challenge the cultivators on it. Anyone can look.</span>
        ) : ineligible ? (
          <span className="text-sm" role="note">
            {ineligible} You can still look at the boards.
          </span>
        ) : s.online.ranked ? (
          <div className="row" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="jade text-sm">You are on the ranking as {rankingRow(game).name}.</span>
            <button className="small" disabled={busy} onClick={() => void join(false)}>
              Take me off it
            </button>
          </div>
        ) : (
          <div className="col" style={{ gap: 4 }}>
            <div>
              <button className="primary" disabled={busy} onClick={() => void join(true)}>
                Show me on the Heavenly Ranking
              </button>
            </div>
            {other && (
              <span className="text-sm" role="note">
                {other} already stands on the ranking for this account. Each account stands once, so showing this cultivator takes {other} off.
              </span>
            )}
            <span className="muted text-xs">Other players will see your cultivator’s name, title, race, realm, numbers and profile card (never your email, and no text you typed). One cultivator per account. You can take yourself off any time.</span>
          </div>
        )}
      </section>

      <div className="tabs" role="tablist" aria-label="Boards">
        {BOARDS.map((b) => (
          <button key={b.id} role="tab" aria-selected={board === b.id} className={board === b.id ? 'active' : ''} onClick={() => setBoard(b.id)}>
            {b.name}
          </button>
        ))}
        <button className="small" onClick={() => void load(true)}>
          Refresh
        </button>
      </div>
      <div className="segmented" role="group" aria-label="Realms">
        {RANKING_TIERS.map((t) => (
          <button key={t.id} className={tier === t.id ? 'active' : ''} aria-pressed={tier === t.id} onClick={() => setTier(t.id)}>
            {t.name}
          </button>
        ))}
        <button className={tier === 'all' ? 'active' : ''} aria-pressed={tier === 'all'} onClick={() => setTier('all')}>
          All
        </button>
      </div>
      {/* What the list below is, said once in words as well as by the pressed buttons above it. */}
      <h3 className="h4 ranking-showing" style={{ margin: 0 }} aria-live="polite">
        {def.name} · {tier === 'all' ? 'all realms' : `${RANKING_TIERS.find((t) => t.id === tier)?.name ?? ''} realms`}
      </h3>
      <span className="muted text-sm">
        {def.says} You duel only among your own realms, the {rankingTierOf(s.player.realm).name}.
        {place !== null && <span className="gold"> You stand {place}.</span>}
      </span>
      {/* The way back from a failed read, beside what failed (the UI review, 2026-12-09). */}
      {error && (
        <span className="row wrap text-sm" style={{ gap: 'var(--space-2)' }}>
          <span className="warning-text">{error}</span>
          <button type="button" className="small" onClick={() => void load(true)}>
            Try again
          </button>
        </span>
      )}
      {said && (
        <span aria-live="polite" className="text-sm">
          {said}
        </span>
      )}

      {rows === null ? (
        <span className="muted text-sm">Reading the ranking…</span>
      ) : rows.length === 0 ? (
        // A board that could not be read is not an empty one: the error above says so, and nothing claims the board is bare.
        !error && <span className="muted text-sm">Nobody is on this board yet. Be the first.</span>
      ) : (
        <ol className="col" style={{ gap: 6, margin: 0, padding: 0, listStyle: 'none' }}>
          {rows.map((e, i) => {
            const key = entryKey(e);
            const mine = !!me && e.user_id === me.userId && e.slot === me.slot;
            const blocked = challengeBlocker(s, e, me, Date.now());
            const them = trustedBuild(e);
            return (
              <li key={key} className={`card col ${mine ? 'active' : ''}`} style={{ gap: 4 }}>
                <div className="spread">
                  <span>
                    <strong>
                      {i + 1}. {RACE_BY_ID[e.race]?.icon ?? ''}{' '}
                      {e.alignment !== undefined ? (
                        <button className="name-button" aria-expanded={card === key} title="Show their profile card" onClick={() => setCard(card === key ? null : key)}>
                          {e.name}
                        </button>
                      ) : (
                        e.name
                      )}
                    </strong>
                    {marked.has(e.user_id) && (
                      <span className="gold text-xs" title="Supporter">
                        {' '}✦<span className="sr-only"> Supporter</span>
                      </span>
                    )}
                    {e.title && <span className="muted text-sm"> · {e.title}</span>}
                    {/* A real player, fought as their saved build (the Foundations audit, 8 Dec 2026). */}
                    {!mine && <OpponentTag kind="snapshot" />}
                  </span>
                  <span className="gold text-sm">{valueOf(e)}</span>
                </div>
                <span className="muted text-xs">
                  {realmStageName(e.realm, e.stage)} · life {e.lives}
                  {mine ? ' · you' : ''}
                </span>
                {card === key && <ProfileCard card={cardOfRanking(e)} />}
                {!mine && (
                  <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                    <button
                      className="small"
                      aria-expanded={open === key}
                      onClick={() => {
                        setOpen(open === key ? null : key);
                        if (open !== key) void withBuild(e);
                      }}
                    >
                      {open === key ? 'Hide' : 'Weigh them up'}
                    </button>
                    <button
                      className="small"
                      disabled={!!blocked}
                      title={blocked ?? undefined}
                      onClick={() => {
                        void withBuild(e).then((full) => {
                          if (!full) return;
                          const r = game.challengeCultivator(full, me);
                          if (r) setSaid(r.won ? `You beat ${e.name}.` : `${e.name} beats you.`);
                          else setSaid(challengeBlocker(s, full, me, Date.now()));
                        });
                      }}
                    >
                      Challenge
                    </button>
                  </div>
                )}
                {open === key && them && <DuelMatchup me={playerDuelStats(game)} them={them} />}
                {open === key && !them && <span className="muted text-xs">{e.build === undefined ? 'Reading their build…' : 'Their published build cannot be read.'}</span>}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
