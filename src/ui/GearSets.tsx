import { useState } from 'react';
import { ITEMS } from '../data/items';
import { TECHNIQUES } from '../data/combat';
import { BEAST_BY_ID } from '../data/beasts';
import { findBeast } from '../engine/systems/beasts';
import { findTreasure, treasureDef } from '../engine/systems/treasures';
import { GEAR_SETS_MAX, gearSetMissing, gearSetPath } from '../engine/systems/presets';
import { ConfirmButton } from './components';
import { useGame } from './useGame';

/**
 * Gear and art sets (the roadmap; Max4 asked for presets): what you wear, the arts on your belt, the
 * beasts at your side and the treasures attuned, saved under a name and changed into with one
 * press. A set remembers its path, so a sword set and a fist set can sit side by side, and a set
 * for fighting beside one for cultivating.
 */
export function GearSets() {
  const game = useGame();
  const s = game.state;
  const [name, setName] = useState('');
  const sets = s.gearSets;
  return (
    <section className="panel col mt-3">
      <h3>Sets</h3>
      <span className="faint text-xs">
        Keep what you wear, the arts on your belt, the beasts at your side and the treasures attuned as a set, and change into
        it with one press: one for fighting, one for cultivating. Up to {GEAR_SETS_MAX}.
      </span>
      {sets.map((set, i) => {
        const missing = gearSetMissing(s, i);
        const pieces = Object.values(set.gear).filter(Boolean).map((id) => ITEMS[id!]?.name ?? id);
        const arts = set.belt.filter(Boolean).map((id) => TECHNIQUES[id!]?.name ?? id);
        const beasts = (set.beasts ?? []).map((uid) => (uid === null ? null : findBeast(s, uid))).flatMap((b) => (b ? [BEAST_BY_ID[b.species]?.name ?? b.species] : []));
        const treasures = (set.treasures ?? []).map((uid) => (uid === null ? null : findTreasure(s, uid))).flatMap((t) => (t ? [treasureDef(t).name] : []));
        return (
          <div key={i} className="card col" style={{ gap: 4 }}>
            <div className="spread wrap">
              <strong>{set.name}</strong>
              <span className="faint text-xs">{gearSetPath(s, i)}</span>
            </div>
            <span className="muted text-xs">{[...pieces, ...arts].join(' · ') || 'No gear or arts'}</span>
            {(beasts.length > 0 || treasures.length > 0) && <span className="muted text-xs">{[...beasts, ...treasures].join(' · ')}</span>}
            {set.beasts === null && <span className="faint text-xs">Kept before sets held beasts and treasures: save it again to keep yours.</span>}
            {missing.length > 0 && <span className="warning-text text-xs">You no longer have: {missing.join(', ')}</span>}
            <div className="row wrap">
              <button className="small primary" onClick={() => game.wearGearSet(i)}>
                Change into it
              </button>
              <button className="small" onClick={() => game.saveGearSet(i, set.name)}>
                Save what I have on now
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
            Save what I have on as a set
          </button>
        </div>
      )}
    </section>
  );
}
