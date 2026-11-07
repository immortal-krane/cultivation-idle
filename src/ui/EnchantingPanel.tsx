import { useState } from 'react';
import { THIRD_SOCKET_LEVEL } from '../data/enchanting';
import { ITEMS } from '../data/items';
import type { EquipSlot } from '../data/types';
import { EQUIP_SLOTS, inscribeBlocker, slotGlyphs, socketCount } from '../engine/systems/enchanting';
import { itemCount } from '../engine/systems/inventory';
import { ConfirmButton, ModifierList } from './components';
import { useGame } from './useGame';

const SLOT_LABEL: Record<EquipSlot, string> = { weapon: 'Weapon', robe: 'Robe', treasure: 'Treasure' };

/** The sockets of each gear slot, and the glyphs you hold that fit them (data/enchanting.ts). */
export function EnchantingPanel() {
  const game = useGame();
  const s = game.state;
  const sockets = socketCount(s);
  return (
    <section className="panel col mb-4">
      <h3>Sockets</h3>
      <p className="muted text-sm">
        Each gear slot has {sockets} sockets{sockets < 3 ? `, and a third at Enchanting ${THIRD_SOCKET_LEVEL}` : ''}. A glyph stays with the
        slot whatever you wear there, and one of each kind goes in a slot. Setting a glyph over another loses the old one.
      </p>
      <div className="row wrap" style={{ alignItems: 'stretch' }}>
        {EQUIP_SLOTS.map((slot) => (
          <SlotSockets key={slot} slot={slot} />
        ))}
      </div>
    </section>
  );
}

function SlotSockets({ slot }: { slot: EquipSlot }) {
  const game = useGame();
  const s = game.state;
  const set = slotGlyphs(s, slot);
  const held = Object.keys(s.bank)
    .filter((id) => ITEMS[id]?.glyph?.slot === slot && itemCount(s, id) > 0)
    .sort((a, b) => ITEMS[b].glyph!.grade - ITEMS[a].glyph!.grade || ITEMS[a].name.localeCompare(ITEMS[b].name));
  return (
    <div className="card col" style={{ flex: 1, minWidth: 200, gap: 8 }}>
      <strong>{SLOT_LABEL[slot]}</strong>
      {set.map((id, i) => (
        <Socket key={i} slot={slot} index={i} current={id} held={held} />
      ))}
    </div>
  );
}

function Socket({ slot, index, current, held }: { slot: EquipSlot; index: number; current: string | null; held: string[] }) {
  const game = useGame();
  const s = game.state;
  const fits = held.filter((id) => !inscribeBlocker(s, slot, index, id));
  const [pick, setPick] = useState('');
  const chosen = fits.includes(pick) ? pick : (fits[0] ?? '');
  const set = () => {
    game.inscribeGlyph(slot, index, chosen);
    setPick('');
  };
  return (
    <div className="col" style={{ gap: 4, borderTop: '1px solid var(--border)', paddingTop: 6 }}>
      <span className="faint text-xs">Socket {index + 1}</span>
      {current ? (
        <>
          <span>
            {ITEMS[current].icon} {ITEMS[current].name}
          </span>
          <ModifierList modifiers={ITEMS[current].glyph!.modifiers} />
        </>
      ) : (
        <span className="faint">Empty</span>
      )}
      {fits.length > 0 ? (
        <div className="row wrap" style={{ gap: 4 }}>
          <select aria-label={`Glyph for ${slot} socket ${index + 1}`} value={chosen} onChange={(e) => setPick(e.target.value)}>
            {fits.map((id) => (
              <option key={id} value={id}>
                {ITEMS[id].name} ({itemCount(s, id)})
              </option>
            ))}
          </select>
          {current ? (
            <ConfirmButton className="small" question={`Set the ${ITEMS[chosen]?.name} over the ${ITEMS[current].name}? The old glyph is lost.`} confirm="Set it" onConfirm={set}>
              Set over
            </ConfirmButton>
          ) : (
            <button className="small" onClick={set}>
              Set glyph
            </button>
          )}
        </div>
      ) : (
        <span className="faint text-xs">{held.length ? 'No glyph you hold fits here.' : `Inscribe a ${slot} glyph below to fill it.`}</span>
      )}
    </div>
  );
}
