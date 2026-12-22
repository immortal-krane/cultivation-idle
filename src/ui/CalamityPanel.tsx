import { an } from '../engine/numText';
import { useEffect, useState, type ReactNode } from 'react';
import { CALAMITY_BY_ID, CALAMITY_POINTS_COUNTED, CALAMITY_STRIKE_SEC, CALAMITY_STRIKES_A_DAY, calamityReward } from '../data/heavenBoss';
import { ITEMS } from '../data/items';
import { calamityBlocker, type CalamityStrike } from '../engine/systems/heavenBoss';
import { calamityStanding, claimCalamityShare, strikeCalamity, type CalamityStanding } from '../platform/calamity';
import { collect } from '../platform/receipts';
import { session } from '../platform/session';
import { useSession } from './auth/useSession';
import { Bar } from './components';
import { CalamityLabels } from './FoundationsWorld'; // the Foundations audit, 8 Dec 2026
import { duration, fmt } from './format';
import { useGame } from './useGame';
import { OpponentTag } from './FoundationsOnline'; // the Foundations audit, 8 Dec 2026

/**
 * Heaven's Calamity (data/heavenBoss.ts, platform/calamity.ts): the week's foe every signed-in player
 * strikes together. The others here are real players, unlike the world boss's. `habit` draws the
 * form's habit card, shared with the world boss tab.
 */
export function CalamityPanel({ habit }: { habit: (h: 'venomTide' | 'stoneShell' | 'lastStand') => ReactNode }) {
  const game = useGame();
  const s = game.state;
  const snap = useSession();
  const me = session.account;
  const [t, setT] = useState<CalamityStanding | null | undefined>(undefined);
  const [last, setLast] = useState<CalamityStrike | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!snap.cloudConfigured || !me) return;
    let live = true;
    calamityStanding()
      .then((v) => live && setT(v))
      .catch((e: Error) => live && (setT(null), setSaid(e.message)));
    return () => {
      live = false;
    };
  }, [snap.cloudConfigured, me]);

  if (!snap.cloudConfigured || !me) {
    return (
      <section className="panel col">
        <h2 className="h3">Heaven’s Calamity</h2>
        <span className="text-sm">
          {snap.cloudConfigured
            ? 'Once a week a great foe descends that every player strikes together. Sign in with a cloud save to join them.'
            : 'Heaven’s Calamity is fought by every player together, which needs a cloud account this version of the game does not have. Play at ascendantdao.com to join it.'}
        </span>
      </section>
    );
  }
  if (t === undefined) return <section className="panel muted text-sm">Looking to the sky…</section>;
  if (t === null) {
    return (
      <section className="panel col">
        <h2 className="h3">Heaven’s Calamity</h2>
        <span className="muted text-sm">{said ?? 'The Calamity has not come yet. It arrives with the next update to the server.'}</span>
      </section>
    );
  }

  const form = CALAMITY_BY_ID[t.form];
  const fallen = !!t.fallen_at;
  const left = Math.max(0, CALAMITY_STRIKES_A_DAY - t.today);
  const blocked = calamityBlocker(game);
  const realm = s.player.realm;
  const now = calamityReward(realm, t.my_points, false);
  const ifFalls = calamityReward(realm, t.my_points, true);

  const act = async (what: () => Promise<void>) => {
    setBusy(true);
    setSaid(null);
    try {
      await what();
    } catch (e) {
      setSaid((e as Error).message);
    }
    setBusy(false);
  };

  const strike = () =>
    act(async () => {
      const r = game.strikeCalamity(t.form);
      if (!r) return;
      setLast(r);
      setT(await strikeCalamity(r.points, s.player.name, s.online.ranked));
    });

  const claim = () =>
    act(async () => {
      const r = await claimCalamityShare(me.slot);
      if (r) setSaid((await collect(game, [r]))[0] ?? null);
      setT(await calamityStanding());
    });

  return (
    <div className="two-col">
      <section className="panel col" style={{ borderColor: fallen ? 'var(--gold)' : 'var(--crimson)' }}>
        <div className="spread">
          <h2 className="h3">
            {form.icon} {form.name}
            {/* One foe for every player (the Foundations audit, 8 Dec 2026). */}
            <OpponentTag kind="shared" />
          </h2>
          <span className="tag">Heaven’s Calamity</span>
        </div>
        <div className="muted">{form.says}</div>
        <Bar kind="hp" tall value={Math.max(0, t.pool - t.dealt)} max={t.pool} label={fallen ? 'Fallen' : `${fmt(t.pool - t.dealt)} / ${fmt(t.pool)}`} />
        <span className="text-sm">
          {t.strikers === 1 ? 'One cultivator has' : `${fmt(t.strikers, 0)} cultivators have`} struck it this week.{' '}
          {fallen ? 'Its vitality is spent: this week is won. ' : ''}It leaves in {duration(Math.max(0, (Date.parse(t.ends_at) - Date.now()) / 1000))}.
        </span>
        {fallen && !t.my_claimed && <span className="jade text-sm">It stays until Monday, and every strike still adds to your share.</span>}
        <div className="faint text-xs detail-2">
          Every player fights this one foe together; these are real cultivators. Each strike lasts up to {CALAMITY_STRIKE_SEC} seconds against its form at your own realm, and counts the
          share of that vitality you take, so every realm counts the same.
        </div>
        {/* Who is fought, your strikes, everyone's progress and the claim rule (the Foundations audit, 8 Dec 2026). */}
        <CalamityLabels standing={t} formName={form.name} />
        {habit(form.habit)}

        {t.to_claim ? (
          <button className="primary" disabled={busy} onClick={() => void claim()}>
            Claim your share
          </button>
        ) : t.my_claimed ? (
          <span className="jade text-sm">Your share of this week is claimed. A new Calamity comes on Monday.</span>
        ) : (
          <>
            <button className="primary" disabled={busy || left <= 0 || !!blocked} onClick={() => void strike()}>
              Strike ({left} / {CALAMITY_STRIKES_A_DAY} left today)
            </button>
            {blocked && <span className="warning-text text-sm">{blocked}</span>}
          </>
        )}
        {last && (
          <div className={`${last.died ? 'warning-text' : 'muted'} text-sm`}>
            Last strike: {last.points.toFixed(2)} points in {last.seconds.toFixed(0)}s{last.died ? ' before it smashed you aside' : ''}.
          </div>
        )}
        {said && <span className="text-sm">{said}</span>}
      </section>

      <section className="panel col">
        <h2 className="h3">Your part</h2>
        <span className="text-sm">
          {fmt(t.my_points)} points from {t.my_strikes} {t.my_strikes === 1 ? 'strike' : 'strikes'} this week.
        </span>
        <span className="muted text-xs">
          {fallen
            ? `Your share when the week ends, now that it has fallen: 💠 ${fmt(ifFalls.stones)} and ${an(ITEMS[ifFalls.itemId!].name)}.`
            : `Your share when the week ends: 💠 ${fmt(now.stones)}. If it falls: 💠 ${fmt(ifFalls.stones)} and ${an(ITEMS[ifFalls.itemId!].name)}.`}{' '}
          Points past {CALAMITY_POINTS_COUNTED} still bring it down, but the share stops growing. Its vitality is set by what everyone dealt last week, so it falls only in a week the
          world does better.
        </span>
        <h2 className="h3">Who has dealt most</h2>
        {t.top.length === 0 ? (
          <span className="muted text-sm">Nobody has struck it yet this week.</span>
        ) : (
          <ol className="col" style={{ gap: 2, margin: 0, paddingLeft: '1.4em' }}>
            {t.top.map((p, i) => (
              <li key={i} className="text-sm">
                <span className="spread">
                  <span className={p.me ? 'jade' : ''}>{p.me ? 'You' : p.name}</span>
                  <span>{fmt(p.points)}</span>
                </span>
              </li>
            ))}
          </ol>
        )}
        <span className="faint text-xs">Named only if they are on the Heavenly Ranking.</span>
      </section>
    </div>
  );
}
