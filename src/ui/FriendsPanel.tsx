import { useEffect, useState } from 'react';
import { GIFT_KINDS, LETTER_LINES, type GiftKind } from '../data/gifts';
import { giftContents, giftsLeftToday } from '../engine/systems/gifts';
import { BOND_RANKS, nextBondNeeds, type Bond } from '../data/bonds';
import type { ProfileCard as Card } from '../data/profileCard';
import { answerFriend, keepProfileShared, readFriendProfile, myFriendBonds, myFriendCode, myFriends, myGifts, openGift, removeFriend, requestFriend, sendGift, type Friend, type WaitingGift } from '../platform/friends';
import { claimGift, collect, ReceiptsMissing } from '../platform/receipts';
import { session } from '../platform/session';
import { useSession } from './auth/useSession';
import { ConfirmButton } from './components';
import { OnlineHistory } from './OnlineHistory';
import { ITEMS } from '../data/items';
import { ProfileCard } from './ProfileCard';
import { useGame } from './useGame';

/**
 * Friends and gifts (data/gifts.ts, platform/friends.ts): your friend code, the friends you have
 * and the ones waiting on your answer, a gift a day to each, and the gifts waiting for you. On the
 * Fellow Daoists page beside the Heavenly Ranking.
 */
export function FriendsPanel() {
  const game = useGame();
  const s = game.state;
  const snap = useSession();
  const me = session.account;
  const [code, setCode] = useState<string | null>(null);
  const [friends, setFriends] = useState<Friend[] | null>(null);
  const [gifts, setGifts] = useState<WaitingGift[]>([]);
  const [entered, setEntered] = useState('');
  const [said, setSaid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [giving, setGiving] = useState<string | null>(null);
  // Ranks between friends and profile cards (migration 026): null until the server has them.
  const [bonds, setBonds] = useState<Map<string, Bond> | null>(null);
  // A friend's card: the card, 'none' when they have none up, 'failed' when the ask did not get through
  // (kept only to say so, with Retry; never remembered as none), and nothing while it is being read.
  const [cards, setCards] = useState<Record<string, Card | 'none' | 'failed' | 'reading'>>({});
  const [showing, setShowing] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const [c, f, g] = await Promise.all([myFriendCode(s.player.name), myFriends(), myGifts()]);
      setCode(c);
      setFriends(f);
      setGifts(g);
      // Apart from the friends: a server without migration 026 just has no ranks or cards to show.
      void keepProfileShared(game);
      void myFriendBonds().then(setBonds, () => setBonds(null));
    } catch (e) {
      setFriends([]);
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    if (snap.cloudConfigured && me) void load();
    // Once a visit to the tab; the buttons reload what they change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap.cloudConfigured, !!me]);

  if (!snap.cloudConfigured || !me) {
    return (
      <section className="panel col">
        <h2 className="h3">Friends</h2>
        <span className="text-sm">
          {snap.cloudConfigured
            ? 'Sign in with a cloud save to add friends and send them gifts.'
            : 'Friends and gifts need a cloud account, which this version of the game does not have. Play at ascendantdao.com to make friends there.'}
        </span>
      </section>
    );
  }

  const act = async (fn: () => Promise<string | void>) => {
    setBusy(true);
    setError(null);
    setSaid(null);
    try {
      const msg = await fn();
      if (msg) setSaid(msg);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };

  const toggleCard = async (id: string) => {
    if (showing === id) return setShowing(null);
    setShowing(id);
    if (cards[id] && cards[id] !== 'failed') return;
    await readCard(id);
  };
  const readCard = async (id: string) => {
    setCards((now) => ({ ...now, [id]: 'reading' }));
    const got = await readFriendProfile(id);
    setCards((now) => ({ ...now, [id]: typeof got === 'object' ? got.card : got }));
  };

  // One gift: a receipt first, so the gift cannot be lost between the server and the save.
  const openOne = async (g: WaitingGift): Promise<string> => {
    try {
      const r = await claimGift(g.id, me.slot);
      return r ? ((await collect(game, [r]))[0] ?? 'Already in your save.') : 'That one was opened already.';
    } catch (e) {
      if (!(e instanceof ReceiptsMissing)) throw e;
    }
    const k = await openGift(g.id);
    return k ? game.receiveGift(k, g.line, g.from_name) : 'That one was opened already.';
  };
  // Every waiting gift up to today's limit, one after another (players asked: Summer Leon, mrityunjay).
  const openAll = async (): Promise<string> => {
    const said: string[] = [];
    for (const g of gifts) {
      if (giftsLeftToday(game.state, Date.now()) <= 0) break;
      said.push(await openOne(g));
    }
    return `Opened ${said.length}. ${said.join(' ')}`;
  };
  // A red envelope to each friend not yet sent one today.
  const sendAll = async (to: Friend[]): Promise<string> => {
    for (const f of to) {
      await sendGift(f.id, 'envelope', 0);
      game.giftSent();
    }
    return `Sent a red envelope to ${to.length === 1 ? to[0].name : `${to.length} friends`}.`;
  };

  const left = giftsLeftToday(s, Date.now());
  const waiting = (friends ?? []).filter((f) => f.waiting);
  const mine = (friends ?? []).filter((f) => !f.waiting);
  const unsent = mine.filter((f) => !f.gifted_today);

  return (
    <div className="col" style={{ gap: 12 }}>
      <section className="panel col" style={{ gap: 8 }}>
        <h2 className="h3" style={{ margin: 0 }}>Friends</h2>
        <span className="muted text-sm">
          Give your friend code to another player, or enter theirs. Once you are friends you can send each other one gift a day; what is
          inside is chosen for whoever opens it, by their realm.
        </span>
        <span className="text-sm">
          Your friend code: <strong className="gold" style={{ letterSpacing: '0.12em' }}>{code ?? '…'}</strong>
          {code && (
            <button className="small" style={{ marginLeft: 8 }} onClick={() => void navigator.clipboard?.writeText(code).then(() => setSaid('Copied.'), () => undefined)}>
              Copy
            </button>
          )}
        </span>
        <form
          className="row"
          style={{ gap: 6, flexWrap: 'wrap' }}
          onSubmit={(e) => {
            e.preventDefault();
            const c = entered.trim();
            // Pressable until it is sent, and says what is wrong rather than staying grey (UI audit 2026-12-01).
            if (c.length < 8) {
              setError(c ? `A friend code has 8 characters; that is ${c.length}.` : 'Type their friend code first.');
              return;
            }
            void act(async () => {
              const name = await requestFriend(c);
              setEntered('');
              return `Asked ${name}. You are friends once they say yes.`;
            });
          }}
        >
          <label className="sr-only" htmlFor="friend-code">
            A friend’s code
          </label>
          <input id="friend-code" value={entered} onChange={(e) => setEntered(e.target.value.toUpperCase())} placeholder="Their friend code" maxLength={8} style={{ letterSpacing: '0.12em' }} />
          <button className="primary" type="submit" disabled={busy}>
            Add friend
          </button>
        </form>
        {said && (
          <span aria-live="polite" className="jade text-sm">
            {said}
          </span>
        )}
        {error && <span className="warning-text text-sm">{error}</span>}
      </section>

      {gifts.length > 0 && (
        <section className="panel col" style={{ gap: 6 }}>
          <div className="spread">
            <h2 className="h3" style={{ margin: 0 }}>Gifts waiting for you</h2>
            {gifts.length > 1 && left > 0 && (
              <button className="small" disabled={busy} onClick={() => void act(openAll)}>
                Open {Math.min(left, gifts.length) === gifts.length ? 'all' : Math.min(left, gifts.length)}
              </button>
            )}
          </div>
          {left <= 0 && <span className="muted text-sm">You have opened as many as you can today. The rest will keep until tomorrow.</span>}
          {gifts.map((g) => {
            const kind = GIFT_KINDS.find((k) => k.id === g.kind);
            return (
              <div key={g.id} className="spread text-sm">
                <span>
                  {kind?.icon} {kind?.name ?? 'A gift'} from {g.from_name}
                </span>
                <button className="small" disabled={busy || left <= 0} onClick={() => void act(() => openOne(g))}>
                  Open
                </button>
              </div>
            );
          })}
        </section>
      )}

      {waiting.length > 0 && (
        <section className="panel col" style={{ gap: 6 }}>
          <h2 className="h3" style={{ margin: 0 }}>Asking to be your friend</h2>
          {waiting.map((f) => (
            <div key={f.id} className="spread text-sm">
              <span>{f.name}</span>
              <span className="row" style={{ gap: 6 }}>
                <button className="small primary" disabled={busy} onClick={() => void act(async () => (await answerFriend(f.id, true), `You and ${f.name} are friends.`))}>
                  Accept
                </button>
                <button className="small" disabled={busy} onClick={() => void act(() => answerFriend(f.id, false))}>
                  Decline
                </button>
              </span>
            </div>
          ))}
        </section>
      )}

      <section className="panel col" style={{ gap: 6 }}>
        <div className="spread">
          <h2 className="h3" style={{ margin: 0 }}>Your friends</h2>
          {unsent.length > 1 && (
            <button className="small" disabled={busy} onClick={() => void act(() => sendAll(unsent))}>
              Send each a red envelope ({unsent.length})
            </button>
          )}
        </div>
        {friends === null ? (
          <span className="muted text-sm">Reading your friends…</span>
        ) : mine.length === 0 ? (
          <span className="muted text-sm">No friends yet. Share your code, or enter someone else’s.</span>
        ) : (
          mine.map((f) => (
            <div key={f.id} className="col" style={{ gap: 4 }}>
              <div className="spread text-sm">
                <span className="col" style={{ gap: 2 }}>
                  <strong>
                    {bonds ? (
                      <button className="name-button" aria-expanded={showing === f.id} title="Show their profile card" onClick={() => void toggleCard(f.id)}>
                        {f.name}
                      </button>
                    ) : (
                      f.name
                    )}
                  </strong>
                  <BondLine bond={bonds?.get(f.id)} />
                </span>
                <span className="row" style={{ gap: 6 }}>
                  <button className="small" disabled={busy || f.gifted_today} title={f.gifted_today ? 'Sent today. Tomorrow.' : undefined} onClick={() => setGiving(giving === f.id ? null : f.id)}>
                    {f.gifted_today ? 'Gift sent today' : 'Send a gift'}
                  </button>
                  <ConfirmButton className="small" question={`Stop being friends with ${f.name}?`} confirm="Remove" onConfirm={() => void act(() => removeFriend(f.id))}>
                    Remove
                  </ConfirmButton>
                </span>
              </div>
              {showing === f.id && <FriendCard name={f.name} card={cards[f.id]} onRetry={() => void readCard(f.id)} />}
              {giving === f.id && <GiftPicker name={f.name} onSend={(kind, line) => void act(async () => (await sendGift(f.id, kind, line), game.giftSent(), setGiving(null), `Sent to ${f.name}.`))} />}
            </div>
          ))
        )}
      </section>

      <OnlineHistory />
    </div>
  );
}

/** Choosing today's gift for a friend, and for a letter, what it says. */
function GiftPicker({ name, onSend }: { name: string; onSend: (kind: GiftKind, line: number) => void }) {
  const game = useGame();
  const [kind, setKind] = useState<GiftKind>('envelope');
  const [line, setLine] = useState(0);
  // What it would hold for you, as a guide: for them it is chosen by their own realm.
  const c = giftContents(game.state, kind);
  return (
    <div className="card col" style={{ gap: 6 }}>
      <span className="text-sm">Today’s gift for {name}:</span>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }} role="radiogroup" aria-label="Gift">
        {GIFT_KINDS.map((k) => (
          <button key={k.id} className={`small ${kind === k.id ? 'active' : ''}`} role="radio" aria-checked={kind === k.id} onClick={() => setKind(k.id)}>
            {k.icon} {k.name}
          </button>
        ))}
      </div>
      <span className="muted text-xs">
        {GIFT_KINDS.find((k) => k.id === kind)!.says}
        {c.itemId ? ` At your realm that would be ${c.qty} ${ITEMS[c.itemId].name}.` : ''}
      </span>
      {kind === 'letter' && (
        <label className="row text-sm" style={{ gap: 6, flexWrap: 'wrap' }}>
          It says
          <select value={line} onChange={(e) => setLine(Number(e.target.value))}>
            {LETTER_LINES.map((l, i) => (
              <option key={i} value={i}>
                {l}
              </option>
            ))}
          </select>
        </label>
      )}
      <div>
        <button className="primary small" onClick={() => onSend(kind, kind === 'letter' ? line : 0)}>
          Send it
        </button>
      </div>
    </div>
  );
}

/** Your rank with a friend, and what the next one needs. Nothing while the server has no ranks (migration 026). */
function BondLine({ bond }: { bond: Bond | undefined }) {
  if (!bond) return null;
  const rank = BOND_RANKS[bond.rank];
  const next = nextBondNeeds(bond);
  return (
    <span className="muted text-xs">
      <span className="jade">{rank.name}</span> · {bond.days} {bond.days === 1 ? 'day' : 'days'} · gifts opened: {bond.gifts_given} yours, {bond.gifts_received} theirs
      {next && <span className="faint"> · Next, {next}</span>}
    </span>
  );
}

/** A friend's card as far as it is known: read, none up, reading, or could not be read with Retry in place. */
function FriendCard({ name, card, onRetry }: { name: string; card: Card | 'none' | 'failed' | 'reading' | undefined; onRetry: () => void }) {
  if (card === 'failed')
    return (
      <span className="row wrap text-xs" role="status" style={{ gap: 6 }}>
        <span className="warning-text">Couldn’t read {name}’s card just now.</span>
        <button className="small" onClick={onRetry}>
          Retry
        </button>
      </span>
    );
  if (card === 'none') return <span className="muted text-xs">{name} has not put a card up yet. It appears when they next play.</span>;
  if (card === undefined || card === 'reading')
    return (
      <span className="muted text-xs" role="status">
        Reading their card…
      </span>
    );
  return <ProfileCard card={card} />;
}
