import { roomFor } from '../engine/supporter';
import { useState } from 'react';
import { ITEMS } from '../data/items';
import { DAOS } from '../data/daos';
import { TECHNIQUES } from '../data/combat';
import { BEAST_BY_ID } from '../data/beasts';
import { COMPANION_BY_ID } from '../data/companions';
import { titleName } from '../data/titles';
import type { GearSetParts } from '../engine/state';
import { findBeast } from '../engine/systems/beasts';
import { findTreasure, treasureDef } from '../engine/systems/treasures';
import { ALL_PARTS, GEAR_SETS_MAX, gearSetMissing, gearSetPath, gearSetWorn, PART_NAMES } from '../engine/systems/presets';
import { ConfirmButton } from './components';
import { setTakesOff } from '../engine/systems/planningClarity'; // the Foundations audit, 8 Dec 2026
import { useGame } from './useGame';

/**
 * Gear and art sets (the roadmap; Max4 asked for presets): what you wear, the arts on your belt, the
 * beasts at your side, the treasures attuned, the title worn and the friends whose bonuses count,
 * saved under a name and changed into with one press. A set remembers its path, so a sword set and
 * a fist set can sit side by side, and each says which parts it changes (flawzz: a set of only what
 * you want). On the Combat page, the Character page and the Storage Ring, so it is never a page away.
 */
export function GearSets() {
  const game = useGame();
  const s = game.state;
  const [name, setName] = useState('');
  const [parts, setParts] = useState<GearSetParts>(ALL_PARTS);
  const sets = s.gearSets;
  return (
    <section className="panel col mt-3">
      <h2 className="h3">Sets</h2>
      <span className="faint text-xs detail-2">
        Keep what you have on as a set and change into it with one press: one for fighting, one for cultivating. Choose what each set
        changes, so one can be only your gear and another only your title. Up to {roomFor(GEAR_SETS_MAX)}.
      </span>
      {sets.map((set, i) => {
        const on = set.parts ?? ALL_PARTS;
        const missing = gearSetMissing(s, i);
        const worn = gearSetWorn(s, i);
        const pieces = on.gear ? Object.values(set.gear).filter(Boolean).map((id) => ITEMS[id!]?.name ?? id) : [];
        const arts = on.belt ? set.belt.filter(Boolean).map((id) => TECHNIQUES[id!]?.name ?? id) : [];
        const beasts = on.beasts ? (set.beasts ?? []).map((uid) => (uid === null ? null : findBeast(s, uid))).flatMap((b) => (b ? [BEAST_BY_ID[b.species]?.name ?? b.species] : [])) : [];
        const treasures = on.treasures ? (set.treasures ?? []).map((uid) => (uid === null ? null : findTreasure(s, uid))).flatMap((t) => (t ? [treasureDef(t).name] : [])) : [];
        const extras = [
          ...(on.title ? [set.title ? `Title: ${titleName(set.title, s.player.gender)}` : 'No title'] : []),
          ...(on.friends && set.friends.length ? [`Friends: ${set.friends.map((id) => COMPANION_BY_ID[id]?.name ?? id).join(', ')}`] : []),
          // The Daos and the formation too, or two sets that differ only there looked the same (a review).
          ...(on.daos && set.daos
            ? [`Daos: ${[...set.daos.combat, ...set.daos.utility].filter(Boolean).map((id) => DAOS[id!]?.name.replace(/^Dao of (the )?/, '') ?? id).join(', ') || 'none'}`]
            : []),
          ...(on.formation && set.formation ? [`Formation: ${set.formation.filter(Boolean).map((id) => ITEMS[id!]?.name ?? id).join(', ') || 'none'}`] : []),
        ];
        return (
          <div key={i} className={`card col ${worn ? 'active' : ''}`} style={{ gap: 4 }} aria-current={worn ? 'true' : undefined}>
            <div className="spread wrap">
              <strong>
                {set.name} {worn && <span className="tag jade">Wearing now</span>}
              </strong>
              <span className="faint text-xs">{on.gear || on.belt ? gearSetPath(s, i) : ''}</span>
            </div>
            {(pieces.length > 0 || arts.length > 0) && <span className="muted text-xs">{[...pieces, ...arts].join(' · ')}</span>}
            {(beasts.length > 0 || treasures.length > 0) && <span className="muted text-xs">{[...beasts, ...treasures].join(' · ')}</span>}
            {extras.length > 0 && <span className="muted text-xs">{extras.join(' · ')}</span>}
            {missing.length > 0 && <span className="warning-text text-xs">You no longer have: {missing.join(', ')}</span>}
            {/* The Foundations audit, 8 Dec 2026: what changing into it takes off you. */}
            {!worn && setTakesOff(s, set).length > 0 && <span className="faint text-xs">Takes off: {setTakesOff(s, set).join(', ')}</span>}
            <PartsPicker parts={on} onChange={(part, value) => game.setGearSetPart(i, part, value)} label={`What ${set.name} changes`} />
            <div className="row wrap">
              <button className="small" disabled={worn} onClick={() => game.wearGearSet(i)}>
                {worn ? 'Wearing it' : 'Change into it'}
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
      {sets.length < roomFor(GEAR_SETS_MAX) && (
        <div className="col" style={{ gap: 6 }}>
          <PartsPicker parts={parts} onChange={(part, value) => setParts({ ...parts, [part]: value })} label="What a new set changes" />
          <div className="row wrap">
            <label className="row stack-1 text-sm">
              Name
              <input aria-label="Name for a new set" placeholder={`Set ${sets.length + 1}`} maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <button
              disabled={!Object.values(parts).some(Boolean)}
              onClick={() => {
                game.saveGearSet(sets.length, name, parts);
                setName('');
              }}
            >
              Save what I have on as a set
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

/** The parts a set changes, as switches. */
function PartsPicker({ parts, onChange, label }: { parts: GearSetParts; onChange: (part: keyof GearSetParts, on: boolean) => void; label: string }) {
  return (
    <fieldset className="row wrap text-xs" style={{ gap: 10, border: 0, padding: 0, margin: 0 }}>
      <legend className="faint" style={{ padding: 0, marginBottom: 2 }}>
        {label}
      </legend>
      {PART_NAMES.map(([part, title]) => (
        <label key={part} className="row" style={{ gap: 4 }}>
          <input type="checkbox" checked={parts[part]} onChange={(e) => onChange(part, e.target.checked)} />
          {title}
        </label>
      ))}
    </fieldset>
  );
}
