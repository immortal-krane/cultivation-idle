import { useState } from 'react';
import { ITEMS } from '../data/items';
import { SKILLS } from '../data/skills';
import {
  EXPEDITION_MIN_PARTY,
  EXPEDITION_PLACES,
  EXPEDITION_ROLES,
  expeditionReward,
  expeditionScore,
  expeditionScoreText,
  ORDER_BY_KIND,
  ORDER_PIECES_A_DAY,
  orderReward,
  PLACE_BY_ID,
  type ExpeditionPlace,
  type ExpeditionRole,
} from '../data/sectWork';
import { handInBlocker, orderPieces } from '../engine/systems/sectWork';
import { claimExpeditionShare, claimOrderShare, collect } from '../platform/receipts';
import { session } from '../platform/session';
import { handInToOrder, joinExpedition, leaveExpedition, setOutExpedition, type HallWork } from '../platform/sectHalls';
import { Bar } from './components';
import { duration, fmt } from './format';
import { useGame } from './useGame';

type Act = (what: () => Promise<unknown>, done?: string) => Promise<void>;

const pctOf = (x: number) => `${Math.round(x * 100)}%`;

/** Claim a share with a receipt, so it cannot be lost between the server and the save. */
const LAST_EXPEDITION = 'ascendant-dao:last-expedition';

/** Where and as what you last sent a party from this device, or null. */
function lastExpedition(): { place: ExpeditionPlace; role: ExpeditionRole } | null {
  try {
    const raw = localStorage.getItem(LAST_EXPEDITION);
    const last = raw ? (JSON.parse(raw) as { place: ExpeditionPlace; role: ExpeditionRole }) : null;
    // A place since renamed or removed is not offered back.
    return last && PLACE_BY_ID[last.place] ? last : null;
  } catch {
    return null;
  }
}

function rememberExpedition(place: ExpeditionPlace, role: ExpeditionRole): void {
  try {
    localStorage.setItem(LAST_EXPEDITION, JSON.stringify({ place, role }));
  } catch {
    // Private windows refuse storage; the choice is simply not remembered.
  }
}

async function claimShare(game: ReturnType<typeof useGame>, claim: (slot: number) => Promise<Parameters<typeof collect>[1][number] | null>): Promise<void> {
  const me = session.account;
  if (!me) throw new Error('Sign in to claim.');
  const r = await claim(me.slot);
  if (r) await collect(game, [r]);
}

/**
 * A sect hall's shared work (data/sectWork.ts, platform/sectHalls.ts): an expedition party with a place
 * for each member, and the week's order the professions fill.
 */
export function HallWorkView({ work, busy, act }: { work: HallWork; busy: boolean; act: Act }) {
  return (
    <div className="col" style={{ gap: 10 }}>
      <Expedition work={work} busy={busy} act={act} />
      <WeeklyOrder work={work} busy={busy} act={act} />
    </div>
  );
}

function Expedition({ work, busy, act }: { work: HallWork; busy: boolean; act: Act }) {
  const game = useGame();
  const s = game.state;
  const name = s.player.name || 'A cultivator';
  // The place and role you last set out with (roadmap stage 52: send the same again), on this device.
  const [place, setPlace] = useState<ExpeditionPlace>(() => lastExpedition()?.place ?? 'battlefield');
  const [role, setRole] = useState<ExpeditionRole>(() => lastExpedition()?.role ?? 'fighter1');
  const e = work.expedition;
  const mine = e?.party.find((p) => p.me);
  const holder = (r: ExpeditionRole) => e?.party.find((p) => p.role === r);

  if (work.shares_waiting > 0) {
    return (
      <div className="col" style={{ gap: 4 }}>
        <strong className="text-sm">Expedition</strong>
        <span className="text-sm">
          {work.shares_waiting === 1 ? 'Your party is back.' : `${work.shares_waiting} parties you went with are back.`} Your share is waiting.
        </span>
        <button className="small primary" disabled={busy} onClick={() => void act(() => claimShare(game, claimExpeditionShare), 'Your share of the spoils is in your purse.')}>
          Claim your share
        </button>
      </div>
    );
  }

  if (!e) {
    const def = PLACE_BY_ID[place];
    const strength = game.roleStrength(role);
    return (
      <div className="col" style={{ gap: 6 }}>
        <strong className="text-sm">Expedition</strong>
        <span className="muted text-xs">Send a party of up to five. Each place goes by what its member is good at, and nobody has to be here when it leaves.</span>
        <div className="row wrap" style={{ gap: 6 }} role="radiogroup" aria-label="Where to">
          {EXPEDITION_PLACES.map((p) => (
            <button key={p.id} className={`small ${place === p.id ? 'active' : ''}`} role="radio" aria-checked={place === p.id} onClick={() => setPlace(p.id)}>
              {p.name}
            </button>
          ))}
        </div>
        <span className="muted text-xs">
          {def.says} A full, able party brings each member 💠 {fmt(expeditionReward(s.player.realm, def.hours, 1))} at your realm.
        </span>
        <RolePicker role={role} setRole={setRole} taken={() => false} />
        <span className="text-xs">
          You would bring {pctOf(strength)} as {EXPEDITION_ROLES.find((r) => r.id === role)!.name.toLowerCase()}.
        </span>
        <button className="small primary" disabled={busy} onClick={() => {
            rememberExpedition(place, role);
            void act(() => joinExpedition(place, role, strength, name), `A party gathers for ${def.name}.`);
          }}>
          Gather a party
        </button>
      </div>
    );
  }

  const def = PLACE_BY_ID[e.place];
  const out = !!e.set_out_at;
  const score = e.score ?? expeditionScore(e.party.map((p) => p.strength));
  const backIn = e.returns_at ? Math.max(0, (Date.parse(e.returns_at) - Date.now()) / 1000) : 0;
  const free = EXPEDITION_ROLES.filter((r) => !holder(r.id));
  const pick = free.some((r) => r.id === role) ? role : free[0]?.id;
  return (
    <div className="col" style={{ gap: 6 }}>
      <strong className="text-sm">Expedition: {def.name}</strong>
      <span className="text-xs">
        {out ? `On the road. Back in ${duration(backIn)}.` : `Gathering. ${def.says}`} Your share: 💠 {fmt(expeditionReward(s.player.realm, def.hours, score))} ({expeditionScoreText(score)}).
      </span>
      <ul className="col" style={{ gap: 2, margin: 0, padding: 0, listStyle: 'none' }}>
        {EXPEDITION_ROLES.map((r) => {
          const h = holder(r.id);
          return (
            <li key={r.id} className="spread text-sm" style={{ gap: 8 }}>
              <span>{r.name}</span>
              <span className={h ? (h.me ? 'jade' : '') : 'muted'}>{h ? `${h.me ? 'You' : h.name}, ${pctOf(h.strength)}` : out ? 'Empty' : 'Open'}</span>
            </li>
          );
        })}
      </ul>
      {!out && !mine && pick && (
        <>
          <RolePicker role={pick} setRole={setRole} taken={(r) => !!holder(r)} />
          <button className="small primary" disabled={busy} onClick={() => void act(() => joinExpedition(null, pick, game.roleStrength(pick), name), 'You have a place in the party.')}>
            Join as {EXPEDITION_ROLES.find((r) => r.id === pick)!.name.toLowerCase()}, {pctOf(game.roleStrength(pick))}
          </button>
        </>
      )}
      {!out && mine && (
        <div className="row wrap" style={{ gap: 6 }}>
          <button
            className={`small ${e.party.length >= EXPEDITION_MIN_PARTY ? 'primary' : ''}`}
            disabled={busy || e.party.length < EXPEDITION_MIN_PARTY}
            onClick={() => void act(() => setOutExpedition(), `The party sets out for ${def.name}.`)}
          >
            Set out now
          </button>
          <button className="small" disabled={busy} onClick={() => void act(() => leaveExpedition(), 'You give up your place.')}>
            Leave the party
          </button>
          <span className="muted text-xs">{e.party.length < EXPEDITION_MIN_PARTY ? 'Two can set out; five set out by themselves.' : 'A full party sets out by itself.'}</span>
        </div>
      )}
    </div>
  );
}

function RolePicker({ role, setRole, taken }: { role: ExpeditionRole; setRole: (r: ExpeditionRole) => void; taken: (r: ExpeditionRole) => boolean }) {
  const def = EXPEDITION_ROLES.find((r) => r.id === role)!;
  return (
    <>
      <div className="row wrap" style={{ gap: 6 }} role="radiogroup" aria-label="Your place in the party">
        {EXPEDITION_ROLES.filter((r) => !taken(r.id) && !(r.id === 'fighter2' && !taken('fighter1'))).map((r) => (
          <button key={r.id} className={`small ${role === r.id ? 'active' : ''}`} role="radio" aria-checked={role === r.id} onClick={() => setRole(r.id)}>
            {r.name}
          </button>
        ))}
      </div>
      <span className="muted text-xs">{def.says}</span>
    </>
  );
}

function WeeklyOrder({ work, busy, act }: { work: HallWork; busy: boolean; act: Act }) {
  const game = useGame();
  const s = game.state;
  const o = work.order;
  const def = ORDER_BY_KIND[o.kind];
  const held = orderPieces(s, o.kind);
  const [chosen, setChosen] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const left = Math.max(0, ORDER_PIECES_A_DAY - o.today);
  const itemId = chosen && held.some((h) => h.itemId === chosen) ? chosen : (held[0]?.itemId ?? null);
  const have = held.find((h) => h.itemId === itemId)?.qty ?? 0;
  const n = Math.max(1, Math.min(qty, left, have || 1));
  const blocked = itemId ? handInBlocker(s, o.kind, itemId, n) : null;
  return (
    <div className="col" style={{ gap: 4 }}>
      <strong className="text-sm">This week's order: {def.name}</strong>
      <Bar kind="qi" value={Math.min(o.pieces, o.target)} max={o.target} ariaLabel="Pieces handed in this week" label={`${fmt(o.pieces)} / ${fmt(o.target)} ${def.name}`} />
      <span className="muted text-xs">
        You have handed in {o.mine} this week. Filling it pays everyone who handed in at least one 💠 {fmt(orderReward(s.player.realm))} at your realm, and raises the hall.
      </span>
      {o.to_claim ? (
        <button className="small primary" disabled={busy} onClick={() => void act(() => claimShare(game, claimOrderShare), 'The order is filled, and you have your share.')}>
          Claim 💠 {fmt(orderReward(s.player.realm))}
        </button>
      ) : left <= 0 ? (
        <span className="muted text-xs">You have handed in {ORDER_PIECES_A_DAY} today. More tomorrow.</span>
      ) : !itemId ? (
        <span className="muted text-xs">You hold no {def.name}. {SKILLS[def.skill].name} makes them.</span>
      ) : (
        <div className="row wrap" style={{ gap: 6, alignItems: 'center' }}>
          <select aria-label="What to hand in" value={itemId} onChange={(ev) => setChosen(ev.target.value)}>
            {held.map((h) => (
              <option key={h.itemId} value={h.itemId}>
                {ITEMS[h.itemId].name} ({fmt(h.qty)})
              </option>
            ))}
          </select>
          <label className="row" style={{ gap: 4 }}>
            <span className="muted">how many</span>
            <input
              type="number"
              min={1}
              max={Math.min(left, have)}
              value={n}
              onChange={(ev) => setQty(Math.max(1, Math.floor(Number(ev.target.value) || 1)))}
              style={{ width: 64 }}
            />
          </label>
          <button
            className="small"
            disabled={busy || !!blocked}
            title={blocked ?? undefined}
            onClick={() =>
              void act(async () => {
                await handInToOrder(o.kind, n);
                game.handInToOrder(itemId, n);
              }, `You hand in ${n}.`)
            }
          >
            Hand in
          </button>
          <span className="muted text-xs">{left} left today</span>
        </div>
      )}
    </div>
  );
}
