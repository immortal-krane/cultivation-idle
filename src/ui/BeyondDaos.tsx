import { useState } from 'react';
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
  THRONE_REALM,
  THRONE_SEATS,
  throneBlocker,
} from '../engine/systems/beyond';
import { itemCount } from '../engine/systems/inventory';
import { ModifierList } from './components';
import { pct } from './format';
import { useGame } from './useGame';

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
      <div className="section-title">Ruling the Daos</div>
      <Throne />
      {s.player.realm >= PRESS_REALM && (
        <section className="panel col mb-4" style={{ gap: 4 }}>
          <h3 style={{ margin: 0 }}>Suppression</h3>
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

function Throne() {
  const game = useGame();
  const s = game.state;
  const mastered = masteredDaos(s);
  const [seats, setSeats] = useState<DaoId[]>(s.beyond.throne);
  const blocked = throneBlocker(s, seats, Date.now());
  const toggle = (id: DaoId) => setSeats((x) => (x.includes(id) ? x.filter((y) => y !== id) : x.length < THRONE_SEATS ? [...x, id] : x));
  const changed = seats.join() !== s.beyond.throne.join();
  return (
    <section className="panel col mb-4" style={{ gap: 6 }}>
      <h3 style={{ margin: 0 }}>The Dao Throne</h3>
      <span className="text-sm">
        A {realmTitle(THRONE_REALM)} rules the Daos rather than studying them. Up to {THRONE_SEATS} Daos you have mastered can sit on the throne,
        and each gives what it gives twice. It can be seated once a day.
      </span>
      {mastered.length === 0 ? (
        <span className="muted text-sm">No Dao of yours is mastered yet: the throne waits for one at level {MAX_DAO_LEVEL}.</span>
      ) : (
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }} role="group" aria-label="Daos to seat">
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

function Supreme() {
  const game = useGame();
  const s = game.state;
  const b = s.beyond;
  const mastered = masteredDaos(s);
  const blocked = raiseBlocker(s);
  return (
    <section className="panel col mb-4" style={{ gap: 6 }}>
      <h3 style={{ margin: 0 }}>The Supreme Dao</h3>
      <span className="text-sm">
        One Dao you have mastered can go on past where every Dao stops: {SUPREME_LEVELS} levels more, each for {ITEMS.dao_seal.name}s. Choosing
        another starts the new one from the last level again.
      </span>
      {b.supreme ? (
        <>
          <span className="gold text-sm">
            Supreme {DAOS[b.supreme].name}: {b.supremeLevel} of {SUPREME_LEVELS} past the last.
          </span>
          <ModifierList modifiers={DAOS[b.supreme].perLevel.map((m) => ({ key: m.key, value: m.value * Math.max(1, b.supremeLevel) }))} />
          <div>
            <button className="primary small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.raiseSupremeDao()}>
              Go a level further ({supremeCost(b.supremeLevel)} {ITEMS.dao_seal.name}s; {itemCount(s, 'dao_seal')} held)
            </button>
          </div>
          {blocked && <span className="muted text-sm">{blocked}</span>}
        </>
      ) : (
        <span className="muted text-sm">Choose one below.</span>
      )}
      {mastered.length > 0 && (
        <details>
          <summary className="text-sm">{b.supreme ? 'Choose another' : 'Choose your Supreme Dao'}</summary>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
            {mastered.map((id) => {
              const why = supremeChoiceBlocker(s, id);
              return (
                <button key={id} className="small" disabled={!!why} title={why ?? undefined} onClick={() => game.chooseSupremeDao(id)}>
                  {DAOS[id].name}
                </button>
              );
            })}
          </div>
        </details>
      )}
    </section>
  );
}
