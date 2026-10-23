import { useState } from 'react';
import { ITEMS } from '../data/items';
import { TECHNIQUES } from '../data/combat';
import { GEAR_SETS_MAX, gearSetMissing, gearSetPath } from '../engine/systems/presets';
import { ConfirmButton } from './components';
import { useGame } from './useGame';

/**
 * Gear and art sets (the roadmap; Max4 asked for presets): what you wear and the arts on your belt,
 * saved under a name and changed into with one press. A set remembers its path, so a sword set
 * and a fist set can sit side by side.
 */
export function GearSets() {
  const game = useGame();
  const s = game.state;
  const [name, setName] = useState('');
  const sets = s.gearSets;
  return (
    <section className="panel col mt-3">
      <h3>Gear and art sets</h3>
      <span className="faint text-xs">
        Keep what you wear and the arts on your belt as a set, and change into it with one press. Up to {GEAR_SETS_MAX}.
      </span>
      {sets.map((set, i) => {
        const missing = gearSetMissing(s, i);
        const pieces = Object.values(set.gear).filter(Boolean).map((id) => ITEMS[id!]?.name ?? id);
        const arts = set.belt.filter(Boolean).map((id) => TECHNIQUES[id!]?.name ?? id);
        return (
          <div key={i} className="card col" style={{ gap: 4 }}>
            <div className="spread wrap">
              <strong>{set.name}</strong>
              <span className="faint text-xs">{gearSetPath(s, i)}</span>
            </div>
            <span className="muted text-xs">{[...pieces, ...arts].join(' · ') || 'Nothing in it'}</span>
            {missing.length > 0 && <span className="warning-text text-xs">You no longer have: {missing.join(', ')}</span>}
            <div className="row wrap">
              <button className="small primary" onClick={() => game.wearGearSet(i)}>
                Change into it
              </button>
              <button className="small" onClick={() => game.saveGearSet(i, set.name)}>
                Save what I wear now
              </button>
              <ConfirmButton className="small" question={`Forget the set "${set.name}"?`} confirm="Forget it" onConfirm={() => game.deleteGearSet(i)}>
                Forget
              </ConfirmButton>
            </div>
          </div>
        );
      })}
      {sets.length < GEAR_SETS_MAX && (
        <div className="row wrap">
          <input aria-label="Name for a new set" placeholder={`Set ${sets.length + 1}`} maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
          <button
            onClick={() => {
              game.saveGearSet(sets.length, name);
              setName('');
            }}
          >
            Save what I wear as a set
          </button>
        </div>
      )}
    </section>
  );
}
