import { useState } from 'react';
import { ITEMS } from '../../data/items';
import { REALMS } from '../../data/realms';
import type { EquipSlot, ItemCategory } from '../../data/types';
import { MAX_REFINEMENT, REFINE_DROP_FROM, refineCost } from '../../data/crafting';
import { isBreakthroughOnly, sellBlocker } from '../../engine/systems/inventory';
import { canRefine, refineChance } from '../../engine/systems/refinement';
import { ModifierList, PageHeader } from '../components';
import { fmt, pct } from '../format';
import { useGame } from '../useGame';
import { weaponMismatch } from '../../engine/systems/weaponStyle';
import { WeaponWarning } from './CombatPage';
import { PageGlyph } from '../art/Art';

const FILTERS: { id: 'all' | ItemCategory | 'equipment'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'herb', label: 'Herbs' },
  { id: 'ore', label: 'Ores' },
  { id: 'material', label: 'Materials' },
  { id: 'pill', label: 'Pills' },
  { id: 'food', label: 'Food' },
  { id: 'talisman', label: 'Talismans' },
  { id: 'tool', label: 'Tools & Flames' },
  { id: 'formation', label: 'Formations' },
  { id: 'wood', label: 'Wood' },
  { id: 'equipment', label: 'Equipment' },
  { id: 'manual', label: 'Scrolls' },
];

const SLOTS: { id: EquipSlot; label: string }[] = [
  { id: 'weapon', label: 'Weapon' },
  { id: 'robe', label: 'Robe' },
  { id: 'treasure', label: 'Treasure' },
];

function RefineControl({ slot }: { slot: EquipSlot }) {
  const game = useGame();
  const level = game.state.refinement[slot];
  if (level >= MAX_REFINEMENT) return <span className="gold text-xs">Runes +{MAX_REFINEMENT} (complete)</span>;
  const cost = refineCost(level);
  const check = canRefine(game, slot);
  return (
    <div className="col" style={{ gap: 4, borderTop: '1px solid var(--border)', paddingTop: 6 }}>
      <span className="faint text-xs">
        Runes +{level} → +{level + 1}: {pct(refineChance(game, slot))} · {cost.refiningStones} Refining Stones · 💠 {cost.stones}
        {level >= REFINE_DROP_FROM && <span className="danger-text"> · failure drops a level</span>}
      </span>
      <button className="small" disabled={!check.ok} onClick={() => game.refine(slot)} title={check.reason}>
        Refine runes
      </button>
    </div>
  );
}

export function BankPage() {
  const game = useGame();
  const s = game.state;
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  const ids = Object.keys(s.bank)
    .filter((id) => ITEMS[id])
    .filter((id) => {
      const cat = ITEMS[id].category;
      if (filter === 'all') return true;
      if (filter === 'equipment') return !!ITEMS[id].equip;
      return cat === filter;
    })
    .filter((id) => ITEMS[id].name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => ITEMS[a].category.localeCompare(ITEMS[b].category) || ITEMS[a].name.localeCompare(ITEMS[b].name));

  const sel = selected && s.bank[selected] ? ITEMS[selected] : null;
  // A storage ring is a bag, not a shopfront. Say so here rather than letting the button do nothing.
  const cannotSell = sellBlocker(s);
  const totalValue = Object.entries(s.bank).reduce((sum, [id, q]) => sum + (ITEMS[id]?.sellPrice ?? 0) * q, 0);
  const mismatch = weaponMismatch(s);

  return (
    <div>
      <PageHeader icon={<PageGlyph name="storage" size={32} />} title="Storage Ring" subtitle={`${Object.keys(s.bank).length} kinds of items · worth ${fmt(totalValue)} spirit stones`}>
        <input aria-label="Search storage" placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </PageHeader>

      {/* The page where the weapon is actually changed, so the page that most needs to say the
          weapon is wrong. */}
      {mismatch && <WeaponWarning mismatch={mismatch} />}

      <section className="panel row wrap mb-4">
        {SLOTS.map((slot) => {
          const id = s.equipment[slot.id];
          return (
            <div key={slot.id} className="card" style={{ flex: 1, minWidth: 180 }}>
              <span className="faint">
                {slot.label}
                {s.refinement[slot.id] > 0 && <span className="gold"> · Runes +{s.refinement[slot.id]}</span>}
              </span>
              {id ? (
                <>
                  <strong>
                    {ITEMS[id].icon} {ITEMS[id].name}
                  </strong>
                  <ModifierList modifiers={ITEMS[id].equip!.modifiers} />
                  {ITEMS[id].equip?.attackSpeedSec && <span className="faint text-xs">Attack speed {ITEMS[id].equip!.attackSpeedSec}s</span>}
                  <button className="small" onClick={() => game.unequip(slot.id)}>
                    Unequip
                  </button>
                </>
              ) : (
                <span className="faint">Empty</span>
              )}
              <RefineControl slot={slot.id} />
            </div>
          );
        })}
      </section>

      <div className="tabs">
        {FILTERS.map((f) => (
          <button key={f.id} className={filter === f.id ? 'active' : ''} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="two-col">
        <div className="bank-grid">
          {ids.length === 0 && <div className="faint">Nothing here yet.</div>}
          {ids.map((id) => (
            <button key={id} className={`bank-slot ${selected === id ? 'active' : ''}`} onClick={() => setSelected(id)} title={ITEMS[id].name}>
              <span className="bank-icon">{ITEMS[id].icon}</span>
              <span className="bank-qty">{fmt(s.bank[id], 0)}</span>
            </button>
          ))}
        </div>

        <section className="panel col" style={{ alignSelf: 'start' }}>
          {!sel && <div className="faint">Select an item.</div>}
          {sel && (
            <>
              <div className="row">
                <span className="text-2xl">{sel.icon}</span>
                <div>
                  <h3>{sel.name}</h3>
                  <span className="tag">{sel.category}</span>
                </div>
              </div>
              <div className="muted">{sel.description}</div>
              {sel.equip && (
                <>
                  <ModifierList modifiers={sel.equip.modifiers} />
                  {sel.equip.attackSpeedSec && <span className="faint">Attack speed {sel.equip.attackSpeedSec}s</span>}
                  <span className={s.player.realm < sel.equip.realmReq ? 'danger-text' : 'faint'}>Requires {REALMS[sel.equip.realmReq].name}</span>
                </>
              )}
              {sel.pill?.buff && (
                <div className="faint">
                  {sel.pill.buff.name} for {sel.pill.buff.durationSec / 60} min:
                  <ModifierList modifiers={sel.pill.buff.modifiers} />
                </div>
              )}
              {sel.pill && <div className="faint">Toxicity +{sel.pill.toxicity}</div>}
              {sel.food && (
                <div className="faint">
                  Heals {sel.food.heal}, no toxicity
                  {sel.food.buff && (
                    <>
                      {' '}· {sel.food.buff.name} for {sel.food.buff.durationSec / 60} min:
                      <ModifierList modifiers={sel.food.buff.modifiers} />
                    </>
                  )}
                </div>
              )}
              {sel.tool && <div className="jade">+{sel.tool.quality} {sel.tool.kind === 'flame' ? 'Alchemy & Forging' : sel.tool.kind === 'furnace' ? 'Alchemy' : 'Forging'} quality, set it up on the skill page</div>}
              <div className="kv">
                <span>Owned</span>
                <span>{fmt(s.bank[sel.id], 0)}</span>
                <span>Sell price</span>
                <span className="gold">💠 {sel.sellPrice}</span>
              </div>
              <div className="row wrap">
                {sel.equip && (
                  <button className="primary" onClick={() => game.equip(sel.id)}>
                    Equip
                  </button>
                )}
                {((sel.pill && !isBreakthroughOnly(sel.pill)) || sel.food || sel.talisman?.buff) && (
                  <button className="primary" onClick={() => game.usePill(sel.id)}>
                    Use
                  </button>
                )}
                {sel.teaches && (
                  <button className="primary" onClick={() => game.readManual(sel.id)}>
                    Comprehend
                  </button>
                )}
                {cannotSell ? (
                  <span className="muted text-sm">{cannotSell} Goods change hands over a counter.</span>
                ) : (
                  <>
                    <button onClick={() => game.sell(sel.id, 1)}>Sell 1</button>
                    <button className="danger" onClick={() => game.sell(sel.id, s.bank[sel.id])}>
                      Sell all
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
