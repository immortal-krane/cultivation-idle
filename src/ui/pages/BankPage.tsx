import { useState } from 'react';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import type { EquipSlot, ItemCategory } from '../../data/types';
import { MAX_REFINEMENT, REFINE_BONUS_PER_LEVEL, REFINE_DROP_FROM, refineCost } from '../../data/crafting';
import { alreadyKnows, isBreakthroughOnly } from '../../engine/systems/inventory';
import { isJunk, junkForSale, pedlarPays } from '../../engine/systems/settlement';
import { inSeclusion } from '../../engine/systems/seclusion';
import { canRefine, refineChance, refinementMult } from '../../engine/systems/refinement';
import { ConfirmButton, ModifierList, PageHeader } from '../components';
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

/**
 * How the ring is ordered. A player asked to bring what matters to one end of the page: what is
 * worth most, or the gear for the highest realm. Remembered per device, as a convenience.
 */
type SortKey = 'kind' | 'worth' | 'realm' | 'count' | 'name';
const SORTS: { id: SortKey; label: string }[] = [
  { id: 'kind', label: 'By kind' },
  { id: 'worth', label: 'Worth, highest first' },
  { id: 'realm', label: 'Realm needed, highest first' },
  { id: 'count', label: 'Most held first' },
  { id: 'name', label: 'By name' },
];
const SORT_KEY = 'ascendant-dao:ring-sort';

function savedSort(): SortKey {
  try {
    const v = localStorage.getItem(SORT_KEY);
    return SORTS.some((x) => x.id === v) ? (v as SortKey) : 'kind';
  } catch {
    return 'kind';
  }
}

const SLOTS: { id: EquipSlot; label: string }[] = [
  { id: 'weapon', label: 'Weapon' },
  { id: 'robe', label: 'Robe' },
  { id: 'treasure', label: 'Treasure' },
];

function RefineControl({ slot }: { slot: EquipSlot }) {
  const game = useGame();
  const level = game.state.refinement[slot];
  // What the runes are worth, said plainly: a player at +7 could not tell whether they did anything.
  // Simple keeps the figure; the explanation is for Standard and up.
  const worth = (
    <span className={level > 0 ? 'faint text-xs' : 'faint text-xs detail-2'}>
      {level > 0 && <><span className="jade">+{Math.round(level * REFINE_BONUS_PER_LEVEL * 100)}%</span> from runes, already in the numbers above.</>}
      <span className="detail-2">
        {' '}Each rune adds {Math.round(REFINE_BONUS_PER_LEVEL * 100)}% to everything the item in this slot gives. They stay with the slot when you change what is in it.
      </span>
    </span>
  );
  if (level >= MAX_REFINEMENT) return <div className="col" style={{ gap: 4 }}><span className="gold text-xs">Runes +{MAX_REFINEMENT} (complete)</span>{worth}</div>;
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
      {worth}
    </div>
  );
}

export function BankPage() {
  const game = useGame();
  const s = game.state;
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [sort, setSortState] = useState<SortKey>(savedSort);
  const setSort = (v: SortKey) => {
    setSortState(v);
    try {
      localStorage.setItem(SORT_KEY, v);
    } catch {
      // Private windows refuse storage; the order just is not remembered.
    }
  };
  const byName = (a: string, b: string) => ITEMS[a].name.localeCompare(ITEMS[b].name);
  const order: Record<SortKey, (a: string, b: string) => number> = {
    kind: (a, b) => ITEMS[a].category.localeCompare(ITEMS[b].category) || byName(a, b),
    worth: (a, b) => ITEMS[b].sellPrice - ITEMS[a].sellPrice || byName(a, b),
    // Gear by the realm it needs; everything else after it, by worth, which climbs with the realm too.
    realm: (a, b) => (ITEMS[b].equip?.realmReq ?? -1) - (ITEMS[a].equip?.realmReq ?? -1) || ITEMS[b].sellPrice - ITEMS[a].sellPrice || byName(a, b),
    count: (a, b) => s.bank[b] - s.bank[a] || byName(a, b),
    name: byName,
  };

  const ids = Object.keys(s.bank)
    .filter((id) => ITEMS[id])
    .filter((id) => {
      const cat = ITEMS[id].category;
      if (filter === 'all') return true;
      if (filter === 'equipment') return !!ITEMS[id].equip;
      return cat === filter;
    })
    .filter((id) => ITEMS[id].name.toLowerCase().includes(search.toLowerCase()))
    .sort(order[sort]);

  const sel = selected && s.bank[selected] ? ITEMS[selected] : null;
  // A storage ring is a bag, not a shopfront. Say so here rather than letting the button do nothing.
  const totalValue = Object.entries(s.bank).reduce((sum, [id, q]) => sum + (ITEMS[id]?.sellPrice ?? 0) * q, 0);
  const mismatch = weaponMismatch(s);

  return (
    <div>
      <PageHeader icon={<PageGlyph name="storage" size={32} />} title="Storage Ring" subtitle={`${Object.keys(s.bank).length} kinds of items · worth ${fmt(totalValue)} spirit stones`}>
        <input aria-label="Search storage" placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Sort storage" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
          {SORTS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </PageHeader>

      {/* The page where the weapon is actually changed, so the page that most needs to say the
          weapon is wrong. */}
      {mismatch && <WeaponWarning mismatch={mismatch} />}

      <section className="panel row wrap mb-4" style={{ alignItems: 'stretch' }}>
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
                  {/* With the slot's runes counted in, so the numbers are what you actually get. */}
                  <ModifierList modifiers={ITEMS[id].equip!.modifiers.map((m) => ({ key: m.key, value: m.value * refinementMult(s, slot.id) }))} />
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

      <JunkPedlar />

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
          {ids.map((id) => {
            const known = alreadyKnows(s, id);
            const junk = !known && s.junk.includes(id);
            const label = known ? `${ITEMS[id].name}, already comprehended` : junk ? `${ITEMS[id].name}, marked as junk` : ITEMS[id].name;
            return (
              <button key={id} className={`bank-slot ${selected === id ? 'active' : ''}`} onClick={() => setSelected(id)} title={label} aria-label={label}>
                <span className="bank-icon">{ITEMS[id].icon}</span>
                {known && <span className="bank-known" aria-hidden="true">✓</span>}
                {junk && <span className="bank-known" aria-hidden="true">🗑</span>}
                <span className="bank-qty">{fmt(s.bank[id], 0)}</span>
              </button>
            );
          })}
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
                  <span className={s.player.realm < sel.equip.realmReq ? 'danger-text' : 'faint'}>Requires {realmTitle(sel.equip.realmReq)}</span>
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
                {sel.teaches &&
                  (alreadyKnows(s, sel.id) ? (
                    <span className="jade text-sm">Already comprehended. The scroll is worth only its price now.</span>
                  ) : (
                    <button className="primary" onClick={() => game.readManual(sel.id)}>
                      Comprehend
                    </button>
                  ))}
                {/* No selling from the ring. Goods change hands over a market counter, and the
                    market's own Sell side is the one place that happens — two places to sell the
                    same thing was one more thing on this screen than it needed. */}
                {alreadyKnows(s, sel.id) ? null : (
                  <button className="small" aria-pressed={s.junk.includes(sel.id)} onClick={() => game.toggleJunk(sel.id)}>
                    {s.junk.includes(sel.id) ? '🗑 Marked as junk' : 'Mark as junk'}
                  </button>
                )}
                <span className="muted text-sm">
                  Sell at a market, under The World.{isJunk(s, sel.id) ? ' A market sells all your junk with one button, and a pedlar takes it from here for half.' : ''}
                </span>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

/**
 * Junk sold from the ring, wherever you are, to a pedlar who pays half what a market does (a player
 * asked to sell without the walk). A market still sells it all at full price with one button.
 */
function JunkPedlar() {
  const game = useGame();
  const s = game.state;
  const junk = junkForSale(s);
  if (junk.length === 0) return null;
  const pays = pedlarPays(s);
  const market = junk.reduce((sum, j) => sum + j.paid, 0);
  const kinds = `${junk.length} ${junk.length === 1 ? 'kind' : 'kinds'}`;
  return (
    <section className="panel spread wrap mb-4">
      <span className="col" style={{ gap: 2 }}>
        <span>
          🗑 Junk: {kinds}, worth <span className="gold">💠 {fmt(market)}</span> at a market
        </span>
        <span className="faint text-xs">A pedlar takes it from the ring anywhere, for half. A town&rsquo;s market pays in full.</span>
      </span>
      <ConfirmButton
        className="small"
        disabled={inSeclusion(s) || pays <= 0}
        title={inSeclusion(s) ? 'No pedlar comes to a sealed door.' : undefined}
        question={`Sell all your junk (${kinds}) to a pedlar for 💠 ${fmt(pays)}? A market would pay 💠 ${fmt(market)}.`}
        confirm="Sell to the pedlar"
        onConfirm={() => game.sellJunkToPedlar()}
      >
        Sell to a pedlar for 💠 {fmt(pays)}
      </ConfirmButton>
    </section>
  );
}
