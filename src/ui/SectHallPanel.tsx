import { useEffect, useState } from 'react';
import { realmTitle } from '../data/realms';
import { hallLevel } from '../data/sectHalls';
import { disbandHall, foundHall, HALL_MOTTO_MAX, HALL_NAME_MAX, hallCode, HallsClosed, hallStanding, joinHall, hallWork, leaveHall, myHall, openHalls, removeMember, updateHall, type HallStanding, type HallWork, type MyHall, type OpenHall } from '../platform/sectHalls';
import { HallStandingView } from './HallStanding';
import { HallWorkView } from './HallWork';
import { useSession } from './auth/useSession';
import { ConfirmButton } from './components';
import { useGame } from './useGame';
import { HallLedger } from './FoundationsOnline'; // the Foundations audit, 8 Dec 2026

/**
 * Sect halls (platform/sectHalls.ts): a sect that players run together. Found one from the sect you
 * built yourself, share its invite code or open it to the list, and see who walks with you. Members'
 * names and realms only; nothing else about anyone's account.
 */
export function SectHallPanel() {
  const game = useGame();
  const s = game.state;
  const snap = useSession();
  const cloud = snap.mode === 'cloud';
  const name = s.player.name || 'A cultivator';
  const realm = s.player.realm;
  const [hall, setHall] = useState<MyHall | null | undefined>(undefined);
  const [open, setOpen] = useState<OpenHall[] | null>(null);
  const [standing, setStanding] = useState<HallStanding | null>(null);
  const [work, setWork] = useState<HallWork | null>(null);
  const [closed, setClosed] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Read again after every change (`tick`), and when the cultivator's name or realm changes.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!cloud) return;
    let live = true;
    myHall(name, realm)
      .then(async (mine) => {
        const list = mine ? null : await openHalls();
        const stood = mine ? await hallStanding() : null;
        const doing = mine ? await hallWork() : null;
        if (!live) return;
        setWork(doing);
        setHall(mine);
        setOpen(list);
        setStanding(stood);
        // Not in a hall: no perks. In one with no levels yet on the server: leave them be.
        if (!mine) game.setHallLevel(0);
        else if (stood) game.setHallLevel(hallLevel(stood.xp));
        setClosed(false);
      })
      .catch((e: Error) => {
        if (!live) return;
        if (e instanceof HallsClosed) setClosed(true);
        else setSaid(e.message);
        setHall(null);
      });
    return () => {
      live = false;
    };
  }, [cloud, game, name, realm, tick]);

  const act = async (what: () => Promise<unknown>, done?: string) => {
    setBusy(true);
    setSaid(null);
    try {
      await what();
      if (done) setSaid(done);
      setTick((t) => t + 1);
    } catch (e) {
      setSaid((e as Error).message);
    }
    setBusy(false);
  };

  if (!cloud) return null;
  if (closed) {
    return (
      <section className="panel col">
        <h2 className="h3">Sect halls</h2>
        <span className="muted text-sm">Sect halls, where players run a sect together, are not open yet.</span>
      </section>
    );
  }
  return (
    <section className="panel col" style={{ gap: 10 }}>
      <h2 className="h3" style={{ margin: 0 }}>Sect halls</h2>
      <span className="muted text-sm">A sect that real players run together, up to twenty strong. One sect to an account.</span>
      {hall === undefined ? (
        <span className="muted text-sm">Reading the halls…</span>
      ) : hall ? (
        <HallView hall={hall} standing={standing} work={work} busy={busy} act={act} />
      ) : (
        <NoHall open={open} busy={busy} act={act} name={name} realm={realm} />
      )}
      {said && (
        <span aria-live="polite" className="text-sm">
          {said}
        </span>
      )}
    </section>
  );
}

type Act = (what: () => Promise<unknown>, done?: string) => Promise<void>;

function NoHall({ open, busy, act, name, realm }: { open: OpenHall[] | null; busy: boolean; act: Act; name: string; realm: number }) {
  const game = useGame();
  const own = game.state.ownSect;
  const [code, setCode] = useState('');
  const [hallName, setHallName] = useState(own.name);
  const [motto, setMotto] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  return (
    <>
      <div className="col" style={{ gap: 6 }}>
        <strong className="text-sm">Join with an invite code</strong>
        <div className="row wrap" style={{ gap: 6 }}>
          <input aria-label="Sect invite code" placeholder="8 letters" maxLength={8} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          <button className="small" disabled={busy || code.trim().length !== 8} onClick={() => void act(() => joinHall(name, realm, { code }), 'You have joined the sect.')}>
            Join
          </button>
        </div>
      </div>

      <div className="col" style={{ gap: 6 }}>
        <strong className="text-sm">Open sects</strong>
        {open === null ? (
          <span className="muted text-sm">Reading the list…</span>
        ) : open.length === 0 ? (
          <span className="muted text-sm">No sect is open to all yet. Found one, or ask a friend for their code.</span>
        ) : (
          <ul className="col" style={{ gap: 6, margin: 0, padding: 0, listStyle: 'none' }}>
            {open.map((h) => (
              <li key={h.id} className="card spread wrap" style={{ gap: 6 }}>
                <span className="col" style={{ gap: 2, minWidth: 0 }}>
                  <strong>{h.name}</strong>
                  <span className="muted text-xs">
                    Founded by {h.founder_name}, {realmTitle(h.realm)} · {h.members} of 20
                  </span>
                  {h.motto && <span className="text-xs">“{h.motto}”</span>}
                </span>
                <button className="small" disabled={busy || h.members >= 20} onClick={() => void act(() => joinHall(name, realm, { hall: h.id }), `You have joined ${h.name}.`)}>
                  {h.members >= 20 ? 'Full' : 'Join'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="col" style={{ gap: 6 }}>
        <strong className="text-sm">Found a sect hall</strong>
        {!own.founded ? (
          <span className="faint text-xs">Found your own sect first (My Sect, from Nascent Soul). Its hall is where other players join you.</span>
        ) : (
          <>
            <label className="col stack-1">
              <span className="muted text-sm">Hall name</span>
              <input maxLength={HALL_NAME_MAX} value={hallName} onChange={(e) => setHallName(e.target.value)} />
            </label>
            <label className="col stack-1">
              <span className="muted text-sm">Motto (optional)</span>
              <input maxLength={HALL_MOTTO_MAX} value={motto} onChange={(e) => setMotto(e.target.value)} />
            </label>
            <label className="row" style={{ gap: 6 }}>
              <input type="checkbox" checked={isOpen} onChange={(e) => setIsOpen(e.target.checked)} />
              Open to all: anyone may join from the list. Otherwise, only with your invite code.
            </label>
            <button className="small" disabled={busy || !hallName.trim()} onClick={() => void act(() => foundHall(hallName, name, realm, motto, isOpen), 'Your sect hall stands.')}>
              Found the hall
            </button>
          </>
        )}
      </div>
    </>
  );
}

function HallView({ hall, standing, work, busy, act }: { hall: MyHall; standing: HallStanding | null; work: HallWork | null; busy: boolean; act: Act }) {
  const [code, setCode] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [hallName, setHallName] = useState(hall.name);
  const [motto, setMotto] = useState(hall.motto);
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="col" style={{ gap: 2 }}>
        <strong>{hall.name}</strong>
        <span className="muted text-xs">
          Founded by {hall.founder_name} · {hall.members.length} of {hall.size} · {hall.is_open ? 'open to all' : 'invite only'}
        </span>
        {hall.motto && <span className="text-sm">“{hall.motto}”</span>}
      </div>

      {/* What waits to be claimed, what was collected, yours beside the hall's (the Foundations audit, 8 Dec 2026). */}
      <HallLedger standing={standing} work={work} myId={hall.members.find((m) => m.me)?.id ?? null} />
      {standing && <HallStandingView standing={standing} founder={hall.mine} busy={busy} act={act} />}
      {work && <HallWorkView work={work} busy={busy} act={act} />}

      {hall.mine && (
        <div className="col" style={{ gap: 6 }}>
          <div className="row wrap" style={{ gap: 6 }}>
            {code ? (
              <span>
                Invite code: <strong className="gold">{code}</strong>
              </span>
            ) : (
              <button className="small" onClick={() => void hallCode().then(setCode)}>
                Show invite code
              </button>
            )}
            {code && (
              <ConfirmButton className="small" question="Make a new invite code? The old one stops working." confirm="New code" onConfirm={() => void hallCode(true).then(setCode)}>
                New code
              </ConfirmButton>
            )}
            <button className="small" onClick={() => setEditing(!editing)}>
              {editing ? 'Close' : 'Edit the hall'}
            </button>
          </div>
          {editing && (
            <div className="col" style={{ gap: 6 }}>
              <label className="col stack-1">
                <span className="muted text-sm">Hall name</span>
                <input maxLength={HALL_NAME_MAX} value={hallName} onChange={(e) => setHallName(e.target.value)} />
              </label>
              <label className="col stack-1">
                <span className="muted text-sm">Motto (optional)</span>
                <input maxLength={HALL_MOTTO_MAX} value={motto} onChange={(e) => setMotto(e.target.value)} />
              </label>
              <div className="row wrap" style={{ gap: 6 }}>
                <button className="small" disabled={busy || !hallName.trim()} onClick={() => void act(() => updateHall(hallName, motto, hall.is_open), 'Saved.')}>
                  Save
                </button>
                <button className="small" disabled={busy} onClick={() => void act(() => updateHall(hall.name, hall.motto, !hall.is_open), hall.is_open ? 'Now invite only.' : 'Now open to all.')}>
                  {hall.is_open ? 'Make it invite only' : 'Open it to all'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ul className="col" style={{ gap: 4, margin: 0, padding: 0, listStyle: 'none' }}>
        {hall.members.map((m) => {
          const week = standing?.roster.find((r) => r.id === m.id);
          return (
          <li key={m.id} className="spread wrap" style={{ gap: 6 }}>
            <span>
              {m.name}
              {m.founder && <span className="gold text-xs"> · founder</span>}
              {m.me && <span className="jade text-xs"> · you</span>}
              <span className="muted text-xs"> · {realmTitle(m.realm)}</span>
              {week && (
                <span className="faint text-xs">
                  {' '}
                  · {week.gifts} gifts, {week.strikes} strikes this week
                </span>
              )}
            </span>
            {hall.mine && !m.founder && (
              <ConfirmButton className="small" question={`Send ${m.name} away from the sect?`} confirm="Send away" onConfirm={() => void act(() => removeMember(m.id), `${m.name} has left the sect.`)}>
                Send away
              </ConfirmButton>
            )}
          </li>
          );
        })}
      </ul>

      {hall.mine ? (
        <ConfirmButton className="small danger" question={`Disband ${hall.name}? Everyone in it is let go.`} confirm="Disband" onConfirm={() => void act(disbandHall, 'The hall is disbanded.')}>
          Disband the hall
        </ConfirmButton>
      ) : (
        <ConfirmButton className="small" question={`Leave ${hall.name}?`} confirm="Leave" onConfirm={() => void act(leaveHall, 'You have left the sect.')}>
          Leave the sect
        </ConfirmButton>
      )}
    </div>
  );
}
