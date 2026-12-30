import { useRef, useState } from 'react';
import { DAOS, MAX_DAO_LEVEL, type DaoId } from '../data/daos';
import { ITEMS } from '../data/items';
import { realmTitle } from '../data/realms';
import {
  daoPress,
  masteredDaos,
  PRESS_MAX,
  PRESS_PER_DAO,
  PRESS_REALM,
  raiseBlocker,
  SUPREME_LEVELS,
  SUPREME_REALM,
  supremeChoiceBlocker,
  supremeCost,
  supremeSealsSpent,
  supremeSwitchRefund,
  THRONE_REALM,
  THRONE_SEATS,
  throneBlocker,
} from '../engine/systems/beyond';
import { itemCount } from '../engine/systems/inventory';
import { Modal, ModifierList } from './components';
import { fmt, pct } from './format';
import { useGame } from './useGame';
// The Foundations audit, 8 Dec 2026
import { ThroneNotKingdom } from './BeyondStakes';

/**
 * What the realms past Dao Ancestor do with the Daos (systems/beyond.ts), on the Dao page: the Dao
 * Throne from Dao Sovereign, suppression from Dao Emperor, the Supreme Dao from Dao Supreme. Each
 * shows from its own realm.
 */
export function BeyondDaos() {
  const game = useGame();
  const s = game.state;
  if (s.player.realm < THRONE_REALM) return null;
  return (
    <>
      <h2 className="section-title">Ruling the Daos</h2>
      <Throne />
      {s.player.realm >= PRESS_REALM && (
        <section className="panel col mb-4" style={{ gap: 4 }}>
          <h2 className="h3" style={{ margin: 0 }}>Suppression</h2>
          <span className="text-sm">
            Every Dao you have mastered presses on every enemy, and their blows land softer: {pct(PRESS_PER_DAO)} for each, to {pct(PRESS_MAX)}.
          </span>
          <span className="gold text-sm">Now: {pct(daoPress(s))} off every blow struck at you, by beasts and in every duel.</span>
        </section>
      )}
      {s.player.realm >= SUPREME_REALM && <Supreme />}
    </>
  );
}

const byDaoName = (a: DaoId, b: DaoId) => DAOS[a].name.localeCompare(DAOS[b].name, 'en');
const daoChoices = { display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(min(155px, 100%), 1fr))' };

function Throne() {
  const game = useGame();
  const s = game.state;
  const mastered = masteredDaos(s).sort(byDaoName);
  const [seats, setSeats] = useState<DaoId[]>(s.beyond.throne);
  const blocked = throneBlocker(s, seats, Date.now());
  const toggle = (id: DaoId) => setSeats((x) => (x.includes(id) ? x.filter((y) => y !== id) : x.length < THRONE_SEATS ? [...x, id] : x));
  const changed = seats.join() !== s.beyond.throne.join();
  return (
    <section className="panel col mb-4" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>The Dao Throne</h2>
      {/* The Foundations audit, 8 Dec 2026: not the mortal kingdom's throne. */}
      <ThroneNotKingdom />
      <span className="text-sm">
        A {realmTitle(THRONE_REALM)} rules the Daos rather than studying them. Up to {THRONE_SEATS} Daos you have mastered can sit on the throne,
        and each gives what it gives twice. It can be seated once a day.
      </span>
      {mastered.length === 0 ? (
        <span className="muted text-sm">No Dao of yours is mastered yet: the throne waits for one at level {MAX_DAO_LEVEL}.</span>
      ) : (
        <div style={daoChoices} role="group" aria-label="Daos to seat">
          {mastered.map((id) => (
            <button key={id} className={`small ${seats.includes(id) ? 'active' : ''}`} aria-pressed={seats.includes(id)} onClick={() => toggle(id)}>
              {DAOS[id].name}
            </button>
          ))}
        </div>
      )}
      {s.beyond.throne.length > 0 && (
        <span className="jade text-sm">On the throne: {s.beyond.throne.map((id) => DAOS[id].name).join(', ')}.</span>
      )}
      <div>
        <button className="primary small" disabled={!changed || !!blocked} title={blocked ?? undefined} onClick={() => game.seatThrone(seats)}>
          Seat the throne
        </button>
      </div>
      {changed && blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

/**
 * Choosing another Supreme Dao, asked first with what it costs (chooseSupreme in systems/beyond.ts):
 * the new one starts at 0 past the last, the levels the old one had are gone even if it is chosen
 * again later, and half the seals paid for them come back. Keeping is first, focused, and what Escape does. The
 * dialog holds the Supreme Dao and level it showed; if either has changed by the press, nothing does.
 */
function SwitchSupreme({ to, onClose }: { to: DaoId; onClose: () => void }) {
  const game = useGame();
  const s = game.state;
  const [shown] = useState(() => ({ from: s.beyond.supreme, level: s.beyond.supremeLevel }));
  const [error, setError] = useState<string | null>(null);
  const fired = useRef(false);
  const { from, level } = shown;
  const spent = supremeSealsSpent(level);
  const refund = supremeSwitchRefund(level);
  const why = supremeChoiceBlocker(s, to);
  const switchIt = () => {
    if (fired.current) return;
    if (s.beyond.supreme !== from || s.beyond.supremeLevel !== level) {
      setError('Your Supreme Dao changed while this was open. Nothing was switched; close this and look again.');
      return;
    }
    fired.current = true;
    if (game.chooseSupremeDao(to)) onClose();
    else {
      fired.current = false;
      setError(`Nothing was switched: ${supremeChoiceBlocker(game.state, to) ?? 'it could not be done.'}`);
    }
  };
  return (
    <Modal title={from ? `Switch your Supreme Dao to ${DAOS[to].name}?` : `Make ${DAOS[to].name} your Supreme Dao?`} onClose={onClose}>
      <div className="col stack-2">
        {from ? (
          <>
            <span>
              Now: Supreme {DAOS[from].name}, {level} of {SUPREME_LEVELS} past the last
              {level > 0 ? `, ${spent} ${ITEMS.dao_seal.name}s spent on it` : ''}.
            </span>
            <span>
              After: Supreme {DAOS[to].name}, 0 of {SUPREME_LEVELS} past the last. Its first level further costs {supremeCost(0)} {ITEMS.dao_seal.name}s.
            </span>
            {level > 0 ? (
              <strong className="danger-text">
                {DAOS[from].name} stays mastered, but its {level} {level === 1 ? 'level' : 'levels'} past the last and their bonuses end. Of the {spent}{' '}
                {ITEMS.dao_seal.name}s spent, {refund} come back. Choosing it again later starts it from 0.
              </strong>
            ) : (
              <span className="muted text-sm">{DAOS[from].name} has gone no level past the last yet, so nothing is lost.</span>
            )}
            {level > 0 && (
              <>
                <span className="text-sm">What ends:</span>
                <ModifierList modifiers={DAOS[from].perLevel.map((m) => ({ key: m.key, value: m.value * level }))} />
              </>
            )}
          </>
        ) : (
          <span>
            {DAOS[to].name} can go {SUPREME_LEVELS} levels past the last, the first for {supremeCost(0)} {ITEMS.dao_seal.name}s. Choosing another later starts that one from 0, and half of
            what was spent on this one comes back.
          </span>
        )}
        {why && <span className="danger-text text-sm">{why}</span>}
        {error && (
          <span className="danger-text text-sm" role="alert">
            {error}
          </span>
        )}
      </div>
      <div className="row wrap confirm-row">
        <button data-autofocus onClick={onClose}>
          {from ? 'Keep current Dao' : 'Not yet'}
        </button>
        <button className={from && level > 0 ? 'danger' : 'primary'} disabled={!!why} onClick={switchIt}>
          {from ? `Switch to ${DAOS[to].name}` : `Choose ${DAOS[to].name}`}
        </button>
      </div>
    </Modal>
  );
}

function Supreme() {
  const game = useGame();
  const s = game.state;
  const b = s.beyond;
  const mastered = masteredDaos(s).sort(byDaoName);
  const blocked = raiseBlocker(s);
  const [switching, setSwitching] = useState<DaoId | null>(null);
  return (
    <section className="panel col mb-4" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>The Supreme Dao</h2>
      <span className="text-sm">
        One Dao you have mastered can go on past where every Dao stops: {SUPREME_LEVELS} levels more, each for {ITEMS.dao_seal.name}s. Choosing
        another starts the new one from the last level again, and half the seals spent come back.
      </span>
      {b.supreme ? (
        <>
          <span className="gold text-sm">
            Supreme {DAOS[b.supreme].name}: {b.supremeLevel} of {SUPREME_LEVELS} past the last.
          </span>
          {/* At 0 past the last it gives nothing yet (beyondSources); shown is what the first level gives. */}
          {b.supremeLevel === 0 && <span className="muted text-sm">Nothing yet. The first level further gives:</span>}
          <ModifierList modifiers={DAOS[b.supreme].perLevel.map((m) => ({ key: m.key, value: m.value * Math.max(1, b.supremeLevel) }))} />
          {b.supremeLevel >= SUPREME_LEVELS ? (
            <span className="jade text-sm">Supreme Dao complete</span>
          ) : (
            <div>
              <button className="primary small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.raiseSupremeDao()}>
                Go a level further ({supremeCost(b.supremeLevel)} {ITEMS.dao_seal.name}s, {fmt(itemCount(s, 'dao_seal'))} held)
              </button>
            </div>
          )}
          {b.supremeLevel < SUPREME_LEVELS && blocked && <span className="muted text-sm">{blocked}</span>}
        </>
      ) : (
        <span className="muted text-sm">Choose one below.</span>
      )}
      {mastered.length > 0 && (
        <details>
          <summary className="text-sm">{b.supreme ? 'Choose another' : 'Choose your Supreme Dao'}</summary>
          <div style={{ ...daoChoices, marginTop: 6 }}>
            {mastered.map((id) => {
              const why = supremeChoiceBlocker(s, id);
              return (
                <button key={id} className="small" disabled={!!why} title={why ?? undefined} onClick={() => setSwitching(id)}>
                  {DAOS[id].name}
                </button>
              );
            })}
          </div>
        </details>
      )}
      {switching && <SwitchSupreme key={switching} to={switching} onClose={() => setSwitching(null)} />}
    </section>
  );
}
