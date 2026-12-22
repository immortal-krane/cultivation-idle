import { DraftNumber } from '../DraftNumber';
import { QueueHoldLine } from '../QueueHold';
import { DoseCost, StockLine, UseBasisLine } from '../FoundationsLines'; // the Foundations audit, 8 Dec 2026
import { KeepUp } from '../KeepUp';
import { SPECIES_BY_EGG } from '../../data/beasts';
import { EggFacilityLink } from '../FoundationsNotes'; // the Foundations audit, 8 Dec 2026
import { eggCheck, incubatorCount } from '../../engine/systems/beasts';
import { waitSpeed } from '../../engine/systems/daoAbilities';
import { RestockRuleEditor } from '../Restock';
import { GoalAction } from '../GoalAction';
import { startTransition, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { GameState } from '../../engine/state';
import { GearSets } from '../GearSets';
import { allGradesOf, doseItemId, isGraded, ITEMS, splittable } from '../../data/items';
import { RACE_NUMBERS, raceOf } from '../../data/races';
import { REALMS, realmTitle, statGrowth } from '../../data/realms';
import type { EquipSlot, ItemCategory, Modifier } from '../../data/types';
import { MAX_REFINEMENT, REFINE_BONUS_PER_LEVEL, REFINE_DROP_FROM, refineCost } from '../../data/crafting';
import { alreadyKnows, isBreakthroughOnly, pillPreview, splitBlocker, unreadScrolls, usesStack } from '../../engine/systems/inventory';
import { setBonus, setCounts, setOf } from '../../engine/systems/equipSets';
import type { EquipSetDef } from '../../data/equipSets';
import { describeModifier } from '../format';
import { isJunk, isLocked, junkForSale, junkMarkBlocker, keptFor, pedlarPays } from '../../engine/systems/settlement';
import { inSeclusion } from '../../engine/systems/seclusion';
import { canRefine, refineChance } from '../../engine/systems/refinement';
import { slotGlyphs } from '../../engine/systems/enchanting';
import { bindBlocker, bondIndex, bonds, bondsSummary, bondToFill, fullyTempered, gearModifiers, isNatal, lastNatalCopy, lostBonds, natalSpares, temperBlocker, temperCost } from '../../engine/systems/natal';
import { ConfirmButton, ModifierList, PageHeader, ToxicityTag } from '../components';
import { duration, fmt, pct } from '../format';
import { APART_SEC, STUDY_BATCHES, STUDY_SEC, studiedRecipe, studyBlocker, studyLeft } from '../../engine/systems/study';
import { sellValue } from '../../engine/systems/unions';
// Where an item sells best that you know of (the Foundations audit, 8 Dec 2026).
import { SaleRouteLine } from '../SaleRoute';
import { useGame } from '../useGame';
import { ScrollLead } from '../FoundationsScrolls'; // the Foundations audit, 8 Dec 2026
import { setRingView, useRingView } from '../ringView';
import { EffectPicker } from '../EffectPicker';
import { itemEffects } from '../itemEffects';
import './ring.css';
import { useNarrow } from '../useNarrow';
import { Comparison } from '../Comparison';
import { finalStatChanges, statRowsNow } from '../../engine/systems/gearCompare';
import { Num } from '../Num';
import { weaponMismatch } from '../../engine/systems/weaponStyle';
import { WeaponWarning } from './CombatPage';
import { PageGlyph } from '../art/Art';
import { itemSources, itemUses } from '../../engine/systems/codex';
import { SourceLines, UseLines } from '../ItemConnections';
import { GOALS_MAX } from '../../engine/systems/presets';
import { FavStar } from '../FavStar';
import { itemMark } from '../itemMark';
import { KindMark } from '../KindMark';
import { WeaponDeedsControl, WeaponNameLine } from './LifeRecord';
import { roadBlocker } from '../../engine/systems/roads';
// What a study commits, before it starts (the Foundations audit, 8 Dec 2026).
import { commitWords } from '../CraftStakes';
import { studyStakes } from '../../engine/systems/craftStakes';
import { favouritesFirst, isFavourite } from '../../engine/systems/presets';
import { compareItems, gradesForSearch, gradeToOpen, itemBaseName, itemMatches, itemName } from '../../data/itemNames';
import { JunkSaleButton } from '../JunkSale';
import { CloseMark } from '../CloseMark';

type FilterId = 'all' | ItemCategory | 'equipment' | 'learned' | 'unlearned';
/**
 * The kinds, in the order players reach for them (the UI cleanup, 2026-11-25): what you use first,
 * then what you make things from. The ids are the ones remembered for the ring (ringView.ts).
 */
const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pill', label: 'Pills' },
  { id: 'talisman', label: 'Talismans' },
  { id: 'food', label: 'Food' },
  // Cultivation manuals, martial scrolls, jade slips and the catalogue's scrolls: all 'manual'.
  { id: 'manual', label: 'Scrolls' },
  // Weapons, robes and treasures, and anything else that is worn.
  { id: 'equipment', label: 'Equipment' },
  { id: 'herb', label: 'Herbs' },
  { id: 'ore', label: 'Ores' },
  { id: 'wood', label: 'Wood' },
  { id: 'material', label: 'Materials' },
  { id: 'tool', label: 'Tools & Flames' },
  { id: 'formation', label: 'Formations' },
  { id: 'furniture', label: 'Furniture' },
  // Puppets and eggs showed only under All (XjoeCZ could not find his puppets).
  { id: 'puppet', label: 'Puppets' },
  { id: 'egg', label: 'Eggs' },
  // Glyphs and secret-realm seals showed only under All (Laughterer, 2026-11-10).
  { id: 'glyph', label: 'Glyphs' },
  { id: 'currency', label: 'Seals & Tallies' },
  // Scrolls and recipes you already know, to sell or clear out (roadmap stage 52).
  { id: 'learned', label: 'Already learned' },
  // And the ones still to read (JOLicorice, 2026-12-05).
  { id: 'unlearned', label: 'Not learned yet' },
];
/** All and the five kinds always shown; the rest are one press away, under More kinds. */
const FIRST_FILTERS = 6;

/** Where a kind sits in the list above, for ordering the ring by kind. */
const KIND_RANK = new Map<string, number>(FILTERS.map((f, i) => [f.id, i]));
function kindRank(id: string): number {
  const def = ITEMS[id];
  return def.equip ? KIND_RANK.get('equipment')! : (KIND_RANK.get(def.category) ?? FILTERS.length);
}

/**
 * How the ring is ordered. A player asked to bring what matters to one end of the page: what is
 * worth most, or the gear for the highest realm. Remembered per device, as a convenience.
 */
type SortKey = 'kind' | 'worth' | 'realm' | 'count' | 'name';
const SORTS: { id: SortKey; label: string }[] = [
  { id: 'name', label: 'By name' },
  { id: 'kind', label: 'By kind' },
  { id: 'worth', label: 'Worth, highest first' },
  { id: 'realm', label: 'Realm needed, highest first' },
  { id: 'count', label: 'Most held first' },
];
const SORT_KEY = 'ascendant-dao:ring-sort';

function savedSort(): SortKey {
  try {
    const v = localStorage.getItem(SORT_KEY);
    return SORTS.some((x) => x.id === v) ? (v as SortKey) : 'name';
  } catch {
    return 'name';
  }
}

/** Slots of pictures, or one line an item (name, grade, how many). Remembered per device. */
type Layout = 'grid' | 'list';
const LAYOUT_KEY = 'ascendant-dao:ring-layout';
function savedLayout(): Layout {
  try {
    return localStorage.getItem(LAYOUT_KEY) === 'list' ? 'list' : 'grid';
  } catch {
    return 'grid';
  }
}
function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private windows refuse storage; the choice just is not remembered.
  }
}

const byName = compareItems;
const itemOrder: Record<Exclude<SortKey, 'count'>, (a: string, b: string) => number> = {
  kind: (a, b) => kindRank(a) - kindRank(b) || byName(a, b),
  worth: (a, b) => ITEMS[b].sellPrice - ITEMS[a].sellPrice || byName(a, b),
  // Gear by the realm it needs; everything else after it, by worth, which climbs with the realm too.
  realm: (a, b) => (ITEMS[b].equip?.realmReq ?? -1) - (ITEMS[a].equip?.realmReq ?? -1) || ITEMS[b].sellPrice - ITEMS[a].sellPrice || byName(a, b),
  name: byName,
};

/** The plain item a graded one is a grade of. */
const baseOf = (id: string) => ITEMS[id]?.baseId ?? id;
/** Where a grade sits, lowest first, for pills, gear and the other crafts alike. */
function gradeIndex(id: string): number {
  const i = allGradesOf(id).findIndex((x) => x.id === ITEMS[id]?.grade);
  return i < 0 ? 0 : i;
}
function gradeName(id: string): string {
  return allGradesOf(id).find((x) => x.id === ITEMS[id]?.grade)?.name ?? '';
}

const SLOTS: { id: EquipSlot; label: string }[] = [
  { id: 'weapon', label: 'Weapon' },
  { id: 'robe', label: 'Robe' },
  { id: 'treasure', label: 'Treasure' },
];

/** Your natal treasure (systems/natal.ts): bind the piece in this slot, or temper it to follow you. */
function NatalControl({ itemId }: { itemId: string }) {
  const game = useGame();
  const s = game.state;
  if (!isNatal(s, itemId)) {
    const blocked = bindBlocker(s, itemId);
    if (blocked) return null;
    const replaced = bonds(s)[bondToFill(s, itemId)].itemId;
    const other = replaced ? itemName(replaced) : null;
    return (
      <div className="col" style={{ gap: 4 }}>
        <ConfirmButton
          className="small"
          question={`Bind ${itemName(itemId)} to your soul as your natal treasure? It will grow with you as you temper it.${other ? ` ${other} stops being your natal treasure, and what it had grown is lost.` : ''}`}
          confirm="Bind it"
          onConfirm={() => game.bindNatal(itemId)}
        >
          Bind as natal treasure
        </ConfirmButton>
        <NatalBonds />
      </div>
    );
  }
  const bond = bondIndex(s, itemId);
  const blocked = temperBlocker(s, bond);
  const cost = temperCost(s, bond);
  return (
    <div className="col" style={{ gap: 4 }}>
      <span className="text-xs">Natal treasure, tempered to {realmTitle(bonds(s)[bond].realm)}</span>
      {fullyTempered(s, bond) ? (
        <span className="faint text-xs">Tempered as far as any treasure can be.</span>
      ) : (
        <>
          <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.temperNatal(bond)}>
            Temper to {realmTitle(cost.realm)} (💠 {fmt(cost.stones)}, {cost.refiningStones} {cost.refiningStones === 1 ? 'Refining Stone' : 'Refining Stones'})
          </button>
          {blocked && <span className="faint text-xs">{blocked}</span>}
        </>
      )}
      <ConfirmButton
        className="small"
        question={`Loosen ${itemName(itemId)} from your soul? It stops being a natal treasure, and what it has grown is lost.`}
        confirm="Let it go"
        onConfirm={() => game.releaseNatal(bond)}
      >
        Release the bond
      </ConfirmButton>
      <NatalBonds />
    </div>
  );
}

/** How many natal treasures are bound of how many this life holds, and which trials open more. */
function NatalBonds() {
  const s = useGame().state;
  const { bound, open, more } = bondsSummary(s);
  const names = more.map((r) => `${REALMS[r].name} trial`);
  return (
    <span className="faint text-xs">
      Natal treasures bound: {bound} of {open}.{' '}
      {names.length ? `Passing the ${names.join(' and the ')} each lets you bind one more.` : 'Your soul holds as many as it ever can.'}
    </span>
  );
}

function RefineControl({ slot }: { slot: EquipSlot }) {
  const game = useGame();
  const level = game.state.refinement[slot];
  // What the runes are worth, said plainly: a player at +7 could not tell whether they did anything.
  // Simple keeps the figure; the explanation is for Standard and up.
  const worth = (
    <span className={level > 0 ? 'faint text-xs' : 'faint text-xs detail-2'}>
      {level > 0 && <><span>+{Math.round(level * REFINE_BONUS_PER_LEVEL * 100)}%</span> from runes, already in the numbers above.</>}
      <span className="detail-2">
        {' '}Each rune adds {Math.round(REFINE_BONUS_PER_LEVEL * 100)}% to everything the item in this slot gives. They stay with the slot when you change what is in it.
      </span>
    </span>
  );
  if (level >= MAX_REFINEMENT) return <div className="col" style={{ gap: 4 }}><span className="text-xs">Runes +{MAX_REFINEMENT} (complete)</span>{worth}</div>;
  const cost = refineCost(level);
  const check = canRefine(game, slot);
  return (
    <div className="col" style={{ gap: 4, borderTop: '1px solid var(--border)', paddingTop: 6 }}>
      <span className="faint text-xs">
        Runes +{level} → +{level + 1}: {pct(refineChance(game, slot))} · {fmt(cost.refiningStones)} {cost.refiningStones === 1 ? 'Refining Stone' : 'Refining Stones'} · 💠 <Num n={cost.stones} />
        {level >= REFINE_DROP_FROM && <span className="danger-text"> · failure drops a level</span>}
      </span>
      <button className="small" disabled={!check.ok} onClick={() => game.refine(slot)} title={check.reason}>
        Refine runes
      </button>
      {worth}
    </div>
  );
}

/** Slots drawn at once when the page opens; the rest follow straight after. Four screens of the grid. */
const FIRST_SLOTS = 240;

/** Whether a slot belongs under one of the kinds. */
function inKind(state: GameState, groups: Map<string, string[]>, id: string, f: string): boolean {
  if (f === 'all') return true;
  if (f === 'equipment') return !!ITEMS[id].equip;
  if (f === 'learned') return (groups.get(id) ?? []).some((g) => alreadyKnows(state, g));
  if (f === 'unlearned') return (groups.get(id) ?? []).some((g) => !!ITEMS[g]?.teaches && !alreadyKnows(state, g));
  return ITEMS[id].category === f;
}

/**
 * Everything the ring's slots are drawn from, as one string: what is held and how many, and every
 * mark a slot can carry (junk, a star, a lock, already comprehended, a natal bond). The collection is
 * worked out and drawn again only when this changes, not on every tick of the game.
 */
function ringStamp(state: GameState): string {
  let held = '';
  for (const id in state.bank) held += `${id}:${state.bank[id]};`;
  return [
    held,
    state.junk.join(),
    (state.favourites ?? []).join(),
    (state.locked ?? []).join(),
    state.player.learnedManuals.join(),
    state.player.learnedTechniques.join(),
    state.physique.learned.join(),
    bonds(state).map((b) => b.itemId).join(),
  ].join('|');
}

export function BankPage() {
  const game = useGame();
  const s = game.state;
  // The filter, the search, the item chosen and its grade, kept while you go to where an item comes
  // from and back (ui/ringView.ts).
  const view = useRingView();
  const { filter, search, selected, grade } = view;
  const setFilter = (f: string) => setRingView({ filter: f });
  const setSearch = (q: string) => setRingView({ search: q });
  const effect = view.effect;
  const setGrade = (g: string | null) => setRingView({ grade: g });
  const [marking, setMarking] = useState(false);
  const [sort, setSortState] = useState<SortKey>(savedSort);
  const setSort = (v: SortKey) => {
    setSortState(v);
    remember(SORT_KEY, v);
  };
  const [layout, setLayoutState] = useState<Layout>(savedLayout);
  const setLayout = (v: Layout) => {
    setLayoutState(v);
    remember(LAYOUT_KEY, v);
  };
  const [moreKinds, setMoreKinds] = useState(false);

  // One slot per item, whatever its grades (a player's ask: a quarter of the clutter). The slot's
  // stand-in is the base item, so it sorts and searches by the plain name.
  //
  // Worked out from what the ring holds and the marks on it, and kept until one of those changes
  // (ringStamp). The game ticks ten times a second and this page is drawn again on every tick: with
  // the sorting and the slots redone each time, a full ring held every click for half a second and
  // more (1,400 kinds on the developer's save: 580 ms from the click to anything moving, and twelve
  // seconds of every twenty-six spent redrawing it; docs/PERF_AUDIT.md).
  const stamp = ringStamp(s);
  const { groups, kindCounts } = useMemo(() => {
    const state = game.state;
    const map = new Map<string, string[]>();
    for (const id of Object.keys(state.bank)) {
      if (!ITEMS[id] || !(state.bank[id] > 0)) continue;
      const base = baseOf(id);
      map.set(base, [...(map.get(base) ?? []), id]);
    }
    for (const list of map.values()) list.sort((a, b) => gradeIndex(a) - gradeIndex(b) || compareItems(a, b));
    const counts: Record<string, number> = {};
    for (const f of FILTERS) counts[f.id] = [...map.keys()].filter((id) => inKind(state, map, id, f.id)).length;
    return { groups: map, kindCounts: counts };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stamp, game]);
  const kindCount = (f: string) => kindCounts[f] ?? 0;
  const ids = useMemo(() => {
    const state = game.state;
    const groupCount = (base: string) => (groups.get(base) ?? []).reduce((n, id) => n + state.bank[id], 0);
    const order: Record<SortKey, (a: string, b: string) => number> = {
      ...itemOrder,
      count: (a, b) => groupCount(b) - groupCount(a) || itemOrder.name(a, b),
    };
    // A grade's name finds the slot that holds it ("heaven grade", or "heaven-grade" as it was written).
    const found = (id: string) => (groups.get(id) ?? [id]).some((g) => itemMatches(g, search)) || itemMatches(id, search);
    const sortedIds = [...groups.keys()]
      .filter((id) => inKind(state, groups, id, filter))
      .filter(found)
      .filter((id) => !effect || itemEffects(id).includes(effect))
      .sort(order[sort]);
    // Favourites first, in the order chosen (roadmap stage 40, Haru).
    return favouritesFirst(state, sortedIds, (id) => `item:${id}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups, filter, search, sort, effect, stamp]);

  // New here (the roadmap's new items marked): a kind you have not looked at in the ring before is
  // marked until you select it or leave the page. Remembered per save on this device; a ring opened
  // for the first time since this arrived marks nothing, rather than everything.
  const seenKey = `ascendant-dao:seen-items:${game.storageKey}`;
  const [seen, setSeen] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(seenKey);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // Unreadable or refused: nothing is new.
    }
    return new Set(groups.keys());
  });
  const markSeen = (ids: Iterable<string>) => {
    const next = new Set([...seen, ...ids]);
    setSeen(next);
    try {
      localStorage.setItem(seenKey, JSON.stringify([...next]));
    } catch {
      // Private windows refuse storage; the marks just come back next time.
    }
  };
  // Leaving the page: everything in the ring has been seen.
  const latest = useRef<() => void>(() => {});
  latest.current = () => markSeen(groups.keys());
  useEffect(() => () => latest.current(), []);

  // A slot that empties while selected (the last scroll read, the last pill taken) hands the selection
  // to the next slot in the list, or the one before at its end, never to "Select an item" (the roadmap's
  // stage 52: routine work keeps your place). The list as it was is kept to find the neighbour.
  // The neighbour is worked out once, when the slot empties, and kept while the emptied one stays chosen.
  const shownBefore = useRef<string[]>([]);
  const movedOn = useRef<{ from: string; to: string | null } | null>(null);
  let current = selected;
  if (selected && !groups.has(selected)) {
    if (movedOn.current?.from !== selected) {
      const before = shownBefore.current;
      const k = before.indexOf(selected);
      const to = (k >= 0 ? [...before.slice(k + 1), ...before.slice(0, k).reverse()].find((id) => ids.includes(id)) : undefined) ?? null;
      movedOn.current = { from: selected, to };
    }
    current = movedOn.current.to !== null && groups.has(movedOn.current.to) ? movedOn.current.to : null;
  }
  shownBefore.current = ids;

  // The selected slot, and the grade chosen within it: the best held unless another was picked.
  const held = current ? (groups.get(current) ?? []) : [];
  // Searching "low grade clear mind" opens the Low-Grade pill, not the best held (a player, 2026-11-25):
  // a grade picked by hand wins while it is held, then the best of those the search points at.
  const selId = gradeToOpen(held, grade, search);
  // A storage ring is a bag, not a shopfront. Say so here rather than letting the button do nothing.
  const totalValue = Object.entries(s.bank).reduce((sum, [id, q]) => sum + (ITEMS[id]?.sellPrice ?? 0) * q, 0);
  const mismatch = weaponMismatch(s);
  const chosenSlot = useRef<HTMLButtonElement | null>(null);
  const narrow = useNarrow();

  const choose = (id: string, el: HTMLButtonElement, gradeId: string | null = null) => {
    chosenSlot.current = el;
    setRingView({ selected: id, grade: gradeId, sheet: true });
    if (!seen.has(id)) markSeen([id]);
  };

  // Marking junk (roadmap stage 52): each press marks or unmarks every grade given. The last copy of
  // a natal treasure is never marked (junkMarkBlocker), so it is left out of the count: with it in,
  // a slot that holds it could be marked and never unmarked.
  // Read from the game as it is when pressed: the slots are kept between ticks (below).
  const markable = (all: string[]) => all.filter((g) => !junkMarkBlocker(game.state, g));
  const toggleJunkOf = (all: string[]) => {
    const can = markable(all);
    const marked = can.every((g) => game.state.junk.includes(g));
    for (const g of can) if (game.state.junk.includes(g) === marked) game.toggleJunk(g);
  };

  // A very full ring answers the click with its first screens of slots and fills in the rest right
  // after, without holding the page (1,400 kinds took 1.2 s before anything moved; docs/PERF_AUDIT.md).
  const [whole, setWhole] = useState(false);
  useEffect(() => startTransition(() => setWhole(true)), []);
  const shownIds = useMemo(() => (whole || ids.length <= FIRST_SLOTS ? ids : ids.slice(0, FIRST_SLOTS)), [whole, ids]);

  // The slots themselves, drawn once for a given ring and kept (see `stamp` above): a tick that
  // changes nothing in the ring leaves all of them alone.
  const grid = useMemo(() => {
    if (layout !== 'grid' || ids.length === 0) return null;
    return (
      <div className="bank-grid">
        {shownIds.map((id) => {
          // The grades the search points at stand for the slot ("low grade clear mind": the Low
          // one alone, its count, its mark); every grade held when it names none.
          const all = groups.get(id) ?? [];
          const grades = gradesForSearch(all, search);
          const known = alreadyKnows(s, id);
          const locked = isLocked(s, id);
          const canMark = markable(grades);
          const junk = !known && !locked && canMark.length > 0 && canMark.every((g) => s.junk.includes(g));
          const natal = grades.some((g) => isNatal(s, g));
          const several = grades.length > 1 ? `, in ${grades.length} grades` : '';
          // The best grade held stands for the slot; its border and numeral say so.
          const mark = itemMark(grades[grades.length - 1] ?? id);
          const markWords = `${mark.kindLabel ? `, ${mark.kindLabel.toLowerCase()}` : ''}${mark.gradeName ? `, ${grades.length > 1 ? 'best ' : ''}${mark.gradeName}` : ''}`;
          const count = grades.reduce((n, g) => n + (s.bank[g] ?? 0), 0);
          // What the player marked comes before what the item is: "a favourite" right after the name.
          const label = `${grades.length < all.length && grades.length === 1 ? itemName(grades[0]) : itemName(id)}${isFavourite(s, `item:${id}`) ? ', a favourite' : ''}${known ? ', already comprehended' : ''}${locked ? ', locked' : ''}${natal ? ', your natal treasure' : ''}${junk ? ', marked as junk' : ''}${markWords}${several}`;
          return (
            <button
              key={id}
              data-focus={`item:${id}`}
              data-focus-select=""
              className={`bank-slot ${current === id ? 'active' : ''} ${mark.color && current !== id ? 'graded' : ''}`}
              style={mark.color ? ({ '--grade': mark.color } as CSSProperties) : undefined}
              aria-pressed={current === id}
              onClick={(e) => {
                if (marking) {
                  // Only the grades the search points at: marking "low grade clear mind"
                  // never marks the Heaven-Grade pill in the same slot.
                  if (!locked && !known) toggleJunkOf(grades);
                  return;
                }
                choose(id, e.currentTarget);
              }}
              title={label}
              aria-label={`${label}${seen.has(id) ? '' : ', new'}`}
            >
              {!seen.has(id) && (
                <span className="bank-new" aria-hidden="true">
                  New
                </span>
              )}
              {isFavourite(s, `item:${id}`) && (
                <span className="bank-fav" aria-hidden="true">
                  ★
                </span>
              )}
              <span className="bank-icon">
                {ITEMS[id].icon}
                {mark.kind && <KindMark kind={mark.kind} />}
                {mark.grade > 0 && (
                  <span className="bank-pip" aria-hidden="true">
                    {mark.grade}
                  </span>
                )}
              </span>
              {known && (
                <span className="bank-known" aria-hidden="true">
                  ✓
                </span>
              )}
              {junk && (
                <span className="bank-known" aria-hidden="true">
                  🗑
                </span>
              )}
              {locked && (
                <span className="bank-lock" aria-hidden="true">
                  🔒
                </span>
              )}
              {grades.length > 1 && (
                <span className="bank-grades" aria-hidden="true">
                  {grades.length}
                </span>
              )}
              <span className="bank-qty">
                <Num n={count} digits={0} />
              </span>
            </button>
          );
        })}
      </div>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, shownIds, groups, stamp, search, current, marking, seen]);
  const list = useMemo(() => {
    if (layout !== 'list' || ids.length === 0) return null;
    return (
      <ul className="ring-list" aria-label="Items">
        {shownIds.flatMap((id) => {
          const all = groups.get(id) ?? [];
          // Searching a grade shows that grade; a slot found by its plain name shows them all.
          const grades = gradesForSearch(all, search);
          return grades.map((g) => {
            const known = alreadyKnows(s, g);
            const locked = isLocked(s, g);
            const junk = !known && !locked && s.junk.includes(g);
            const chosen = current === id && selId === g;
            const mark = itemMark(g);
            const gradeWord = isGraded(id) ? gradeName(g).replace(/-Grade$/, ' Grade') : '';
            const label = `${itemName(g)}${isFavourite(s, `item:${id}`) ? ', a favourite' : ''}${known ? ', already comprehended' : ''}${locked ? ', locked' : ''}${isNatal(s, g) ? ', your natal treasure' : ''}${junk ? ', marked as junk' : ''}, ${fmt(s.bank[g], 0)} held${seen.has(id) ? '' : ', new'}`;
            return (
              <li key={g}>
                <button
                  data-focus={g === id ? `item:${id}` : undefined}
                  className={`ring-row ${chosen ? 'active' : ''}`}
                  style={mark.color ? ({ '--grade': mark.color } as CSSProperties) : undefined}
                  aria-pressed={chosen}
                  aria-label={label}
                  onClick={(e) => {
                    if (marking) {
                      if (!locked && !known) toggleJunkOf([g]);
                      return;
                    }
                    choose(id, e.currentTarget, g);
                  }}
                >
                  <span className="ring-row-icon" aria-hidden="true">
                    {ITEMS[g].icon}
                  </span>
                  <span className="ring-row-name">
                    {itemBaseName(g)}
                    <span className="ring-row-marks" aria-hidden="true">
                      {isFavourite(s, `item:${id}`) && ' ★'}
                      {known && ' ✓'}
                      {locked && ' 🔒'}
                      {junk && ' 🗑'}
                      {!seen.has(id) && <span className="bank-new-inline"> New</span>}
                    </span>
                  </span>
                  <span className={`ring-row-grade text-sm ${mark.color ? 'graded' : 'faint'}`}>{gradeWord || '—'}</span>
                  <span className="ring-row-qty">
                    <Num n={s.bank[g]} digits={0} />
                  </span>
                </button>
              </li>
            );
          });
        })}
      </ul>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, shownIds, groups, stamp, search, current, selId, marking, seen]);

  // The kinds: All and the five most used always; the rest behind More kinds, and the one chosen
  // always showing, so nothing is hidden past the edge of a row.
  const shownFilters = FILTERS.filter((f, i) => i < FIRST_FILTERS || moreKinds || f.id === filter);
  const hiddenKinds = FILTERS.length - FIRST_FILTERS;

  return (
    <div className="ring-page">
      <PageHeader icon={<PageGlyph name="storage" size={32} />} title="Storage Ring" subtitle={`${Object.keys(s.bank).length} kinds of items · worth ${fmt(totalValue)} spirit stones`} />

      {/* Finding things first (the UI cleanup, 2026-11-25): search, order and the view, then the kinds,
          right under the page's name and over what they sort. */}
      <section className="ring-finder" aria-label="Find an item">
        <div className="ring-tools">
          <label className="ring-search">
            <span className="text-sm">Search</span>
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="a name or a grade" />
          </label>
          <label className="ring-sort">
            <span className="text-sm">Order</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              {SORTS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <EffectPicker className="ring-sort" ids={groups.keys()} value={effect} onChange={(v) => setRingView({ effect: v })} />
          <div className="ring-layout" role="group" aria-label="Show the ring as">
            {(['grid', 'list'] as const).map((v) => (
              <button key={v} className={layout === v ? 'active' : ''} aria-pressed={layout === v} onClick={() => setLayout(v)}>
                {v === 'grid' ? 'Grid' : 'List'}
              </button>
            ))}
          </div>
        </div>
        <div className="ring-filters" role="group" aria-label="Kinds of item">
          {shownFilters.map((f) => (
            <button key={f.id} className={filter === f.id ? 'active' : ''} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
              {f.id !== 'all' && <span className="ring-filter-n"> {kindCount(f.id)}</span>}
            </button>
          ))}
          <button className="ring-more" aria-expanded={moreKinds} onClick={() => setMoreKinds(!moreKinds)}>
            {moreKinds ? 'Fewer kinds' : `More kinds (${hiddenKinds})`}
          </button>
        </div>
      </section>

      {/* The page where the weapon is actually changed, so the page that most needs to say the
          weapon is wrong. */}
      {mismatch && <WeaponWarning mismatch={mismatch} />}

      <WornStrip />

      <div className="ring">
        <div className="ring-collection">
          <div className="ring-chores">
            <LostBonds />
            <JunkMarking on={marking} setOn={setMarking} />
            <JunkPedlar />
            <UnreadScrolls />
          </div>

          {/* A phone keeps the chosen item in a sheet, so the better gear stands over the ring. */}
          {narrow && <BetterGear />}
          {ids.length === 0 && <div className="faint">{search || effect || filter !== 'all' ? 'Nothing here matches.' : 'Nothing here yet.'}</div>}
          {grid}
          {/* The list: one line a grade, under the same search, kinds, order and selection as the grid. */}
          {list}
        </div>

        <ItemDetail
          held={held}
          selId={selId}
          setGrade={setGrade}
          open={view.sheet}
          onClose={() => {
            setRingView({ sheet: false });
            chosenSlot.current?.focus({ preventScroll: true });
          }}
        />
      </div>
    </div>
  );
}

/** The slots and what they are called, for the worn summary. */
const SLOT_ICON: Record<EquipSlot, string> = { weapon: '⚔️', robe: '🥋', treasure: '💎' };

/**
 * What you wear (the UI cleanup, 2026-11-25): one line, the three pieces by name, opened for the
 * full slots, their runes, deeds and bond, and the saved sets. It used to stand open over the ring.
 * Closed on arrival, like every fold (folds.test.ts).
 */
function WornStrip() {
  const game = useGame();
  const s = game.state;
  const sets = [...setCounts(s.equipment)].filter(([, n]) => n >= 2);
  return (
    <details className="panel ring-worn">
      <summary className="ring-worn-summary">
        <span className="ring-h">Worn</span>
        <span className="ring-worn-brief">
          {SLOTS.map((slot) => {
            const id = s.equipment[slot.id];
            return (
              <span key={slot.id} className="ring-worn-piece text-sm">
                <span aria-hidden="true">{id ? ITEMS[id].icon : SLOT_ICON[slot.id]}</span>{' '}
                {id ? itemName(id) : <span className="faint">No {slot.label.toLowerCase()}</span>}
                {s.refinement[slot.id] > 0 && <span className="faint"> +{s.refinement[slot.id]}</span>}
              </span>
            );
          })}
          {sets.map(([set, n]) => (
            <span key={set.id} className="ring-worn-piece text-sm jade">
              {set.name} set {n} of 3
            </span>
          ))}
        </span>
        <span className="faint text-xs ring-worn-open">Details and gear sets</span>
      </summary>
      <div className="ring-worn-body">
        <div className="ring-worn-slots">
          {SLOTS.map((slot) => {
            const id = s.equipment[slot.id];
            return (
              <div key={slot.id} className="ring-worn-slot">
                <div className="ring-worn-line">
                  <span className="faint text-xs ring-worn-label">
                    {slot.label}
                    {s.refinement[slot.id] > 0 && <span> · Runes +{s.refinement[slot.id]}</span>}
                  </span>
                  {id ? (
                    <>
                      <strong className="ring-worn-name">
                        {ITEMS[id].icon} {itemName(id)}
                      </strong>
                      <button className="small" onClick={() => game.unequip(slot.id)} aria-label={`Unequip ${itemName(id)}`}>
                        Unequip
                      </button>
                    </>
                  ) : (
                    <span className="faint">Empty</span>
                  )}
                </div>
                {id && slot.id === 'weapon' && <WeaponNameLine itemId={id} />}
                {/* With the slot's runes counted in, so the numbers are what you actually get. */}
                {id && <ModifierList modifiers={gearModifiers(s, slot.id, id)} />}
                {id && isNatal(s, id) && <span className="text-xs">Natal treasure</span>}
                {/* Quieter panels (roadmap stage 34): what you wear leads each slot; its runes, the natal
                    bond, its attack speed and glyphs, set now and then, are one click away. */}
                <details className="slot-more">
                  <summary className="muted text-xs">Runes{id ? (slot.id === 'weapon' ? ', deeds, natal and more' : ', natal and more') : ''}</summary>
                  <div className="col mt-2" style={{ gap: 6 }}>
                    {id && slot.id === 'weapon' && <WeaponDeedsControl itemId={id} />}
                    {id && <NatalControl itemId={id} />}
                    {id && ITEMS[id].equip?.attackSpeedSec && <span className="faint text-xs">Attack speed {ITEMS[id].equip!.attackSpeedSec}s</span>}
                    <RefineControl slot={slot.id} />
                    {slotGlyphs(s, slot.id).some(Boolean) && (
                      <span className="faint text-xs">
                        Glyphs:{' '}
                        {slotGlyphs(s, slot.id)
                          .filter(Boolean)
                          .map((g) => ITEMS[g!].name.replace('Glyph of ', ''))
                          .join(', ')}
                      </span>
                    )}
                  </div>
                </details>
              </div>
            );
          })}
        </div>
        <WornSets />
        {/* Sets beside the gear they change (flawzz: they were only at the foot of the Combat page). */}
        <details className="ring-sets">
          <summary className="text-sm">
            Gear sets{s.gearSets.length ? ` (${s.gearSets.length} saved)` : ''}<span className="detail-2">: change into one, or save what you wear</span>
          </summary>
          <div className="mt-2">
            <GearSets />
          </div>
        </details>
      </div>
    </details>
  );
}

/**
 * Gear in the ring that would only raise your numbers, worn now (the interface redesign, 2026-11-24):
 * each with what it raises first and its Equip, so a better sword is two presses from anywhere, not
 * a hunt down the ring. Worked out by the same reckoning as the comparison (gearCompare.ts), and no
 * more often than every ten seconds, as it tries each piece on.
 */
function BetterGear() {
  const game = useGame();
  const s = game.state;
  const cache = useRef<{ key: string; at: number; list: { id: string; gain: string }[] } | null>(null);
  // The best grade held of each piece is the one tried on: a lower grade of the same piece is never
  // the better buy. Your own numbers are worked out once for all of them, and the first reckoning
  // waits until the page has been drawn, so a ring full of gear does not hold the click that opens
  // it (hundreds of pieces took half a second; docs/PERF_AUDIT.md).
  const best = new Map<string, string>();
  for (const id of Object.keys(s.bank)) {
    if (!(s.bank[id] > 0) || !ITEMS[id]?.equip || s.player.realm < ITEMS[id].equip!.realmReq) continue;
    const base = baseOf(id);
    const had = best.get(base);
    if (!had || gradeIndex(id) > gradeIndex(had)) best.set(base, id);
  }
  const pieces = [...best.values()];
  const key = `${JSON.stringify(s.equipment)}:${s.player.realm}:${pieces.join(',')}`;
  const now = Date.now();
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 0);
    return () => clearTimeout(t);
  }, []);
  if (!drawn) return null;
  if (!cache.current || cache.current.key !== key || now - cache.current.at > 10_000) {
    const wornNow = statRowsNow(s);
    const list = pieces
      .map((id) => {
        const changes = finalStatChanges(s, id, wornNow).filter((c) => c.after !== c.before);
        const better = changes.filter((c) => c.after > c.before === c.higherIsBetter);
        return { id, better, worse: changes.length - better.length };
      })
      .filter((x) => x.better.length > 0 && x.worse === 0)
      .sort((a, b) => b.better.length - a.better.length || ITEMS[b.id].sellPrice - ITEMS[a.id].sellPrice)
      // One line a piece: the best grade of it held, not every grade one under the other.
      .filter((x, i, all) => all.findIndex((y) => baseOf(y.id) === baseOf(x.id)) === i)
      .slice(0, 4)
      .map((x) => ({ id: x.id, gain: x.better.slice(0, 2).map((c) => c.label).join(', ') }));
    cache.current = { key, at: now, list };
  }
  const list = cache.current.list;
  if (list.length === 0) return null;
  return (
    <div className="ring-better" role="group" aria-labelledby="ring-better-h">
      <h2 id="ring-better-h" className="h3 ring-better-h">
        Better than what you wear
      </h2>
      <ul className="overview-list">
        {list.map(({ id, gain }) => (
          <li key={id} className="ring-better-row">
            <span className="text-sm">
              {ITEMS[id].icon} {itemName(id)}
              <span className="jade text-xs"> · raises {gain}</span>
            </span>
            <button className="small primary" aria-label={`Equip ${itemName(id)}`} onClick={() => game.equip(id)}>
              Equip
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The chosen item (the interface redesign, 2026-11-24): its name, then what you would do with it,
 * then how it compares with what you wear, then the rest. Beside the ring on a wide screen, kept in
 * view while the ring scrolls; on a phone a sheet over the ring, closed with its button or Escape.
 */
function ItemDetail({ held, selId, setGrade, open, onClose }: { held: string[]; selId: string | undefined; setGrade: (g: string | null) => void; open: boolean; onClose: () => void }) {
  const game = useGame();
  const s = game.state;
  const sel = selId ? ITEMS[selId] : null;
  const narrow = useNarrow();
  const heading = useRef<HTMLHeadingElement>(null);
  // A phone's sheet takes the focus when it opens, so a keyboard and a screen reader land on it.
  const selKey = sel?.id ?? null;
  useEffect(() => {
    if (!open || !selKey) return;
    if (window.matchMedia?.('(max-width: 760px)').matches) heading.current?.focus({ preventScroll: true });
  }, [open, selKey]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && window.matchMedia?.('(max-width: 760px)').matches) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return (
    // data-bleed: a phone's sheet runs to the screen's edges on purpose (e2e/overflow.spec.ts).
    <section data-bleed className={`panel col ring-detail ${open && sel ? 'sheet-open' : ''}`} aria-label={sel ? `The chosen item: ${itemName(sel.id)}` : 'The chosen item'}>
      {!sel && (
        <>
          {!narrow && <BetterGear />}
          <div className="faint">Choose an item to see what it does and what you can do with it.</div>
        </>
      )}
      {sel && (
        <>
          {/* Its name and what you can do with it: kept at the top of a phone's sheet while the rest
              is read (roadmap stage 66: the main action stays within reach). */}
          <div className="ring-detail-top">
            <div className="ring-detail-head">
              <span className="text-2xl" aria-hidden="true">
                {sel.icon}
              </span>
              <div className="ring-detail-title">
                <h2 ref={heading} tabIndex={-1}>
                  {itemName(sel.id)} <FavStar fav={`item:${sel.baseId ?? sel.id}`} name={itemName(sel.id)} />
                </h2>
                <span className="tag">{sel.category}</span>
              </div>
              <button className="small ring-detail-close" onClick={onClose} aria-label="Close the item">
                <CloseMark />
              </button>
            </div>
            {held.length > 1 && (
              <div className="row wrap" role="group" aria-label="Grade" style={{ gap: 4 }}>
                {held.map((id) => (
                  <button key={id} className={`small ${id === selId ? 'active' : ''}`} aria-pressed={id === selId} onClick={() => setGrade(id)}>
                    {gradeName(id) || 'Plain'} ×{fmt(s.bank[id], 0)}
                  </button>
                ))}
              </div>
            )}
            <ItemActions sel={sel} />
          </div>
          {sel.equip && (
            <>
              <WornBeside itemId={sel.id} />
              {sel.equip.attackSpeedSec && <span className="faint">Attack speed {sel.equip.attackSpeedSec}s</span>}
              <span className={s.player.realm < sel.equip.realmReq ? 'danger-text' : 'faint'}>Requires {realmTitle(sel.equip.realmReq)}</span>
              {setOf(sel.id) && <SetCard set={setOf(sel.id)!} worn={setCounts(s.equipment).get(setOf(sel.id)!) ?? 0} />}
              {/* A bound piece lying in the ring: its bond is tempered and released from here too. It
                  could only be reached by wearing the piece, and a market that keeps your natal
                  treasure back says to release the bond first (AD-0077). */}
              {isNatal(s, sel.id) && <NatalControl itemId={sel.id} />}
            </>
          )}
          {/* What reading a scroll does, said first (the Foundations audit, 8 Dec 2026). */}
          {sel.teaches && <ScrollLead itemId={sel.id} />}
          <div className="muted">{sel.description}</div>
          {sel.pill?.buff && (
            <div className="faint">
              {sel.pill.buff.name} for {sel.pill.buff.durationSec / 60} min:
              <ModifierList modifiers={sel.pill.buff.modifiers} />
            </div>
          )}
          {sel.pill && (
            <div>
              <ToxicityTag value={sel.pill.toxicity} />
            </div>
          )}
          {sel.food && (
            <div className="faint">
              Heals {sel.food.heal}, no toxicity
              {sel.food.buff && (
                <>
                  {' '}
                  · {sel.food.buff.name} for {sel.food.buff.durationSec / 60} min:
                  <ModifierList modifiers={sel.food.buff.modifiers} />
                </>
              )}
            </div>
          )}
          {/* A talisman's numbers at this grade, as a pill's are shown (Laughterer, 2026-11-25): the
              words above give the plain one's and "50% stronger", and left the sum to you. */}
          {sel.talisman?.buff && (
            <div className="faint">
              {sel.talisman.buff.name} for {sel.talisman.buff.durationSec / 60} min:
              <ModifierList modifiers={sel.talisman.buff.modifiers} />
            </div>
          )}
          {sel.talisman?.combat?.kind === 'attack' && (
            <div className="faint">
              Strikes for {pct(sel.talisman.combat.mult, 0)} of your attack, once every {sel.talisman.combat.cooldownSec} s
            </div>
          )}
          {sel.talisman?.combat?.kind === 'coat' && <div className="faint">Coats your blade for {sel.talisman.combat.blows} blows from the talisman belt</div>}
          {sel.talisman?.combat?.kind === 'shield' && (
            <div className="faint">
              Below {Math.round(sel.talisman.combat.hpBelowPct)}% vitality, for {duration(sel.talisman.combat.durationSec)}, at your realm:
              <ModifierList modifiers={shieldAtRealm(sel.talisman.combat, s.player.realm)} />
            </div>
          )}
          {sel.tool && (
            <div className="muted">
              +{sel.tool.quality} {sel.tool.kind === 'flame' ? 'Alchemy & Forging' : sel.tool.kind === 'furnace' ? 'Alchemy' : 'Forging'} quality, set it up on the skill page
            </div>
          )}
          <div className="kv">
            <span>Owned</span>
            <span>{Math.floor(s.bank[sel.id]).toLocaleString()}</span>
            <span>Sell price</span>
            <span>
              💠 <Num n={sellValue(s, sel.id)} />
            </span>
          </div>
          {/* The nearest known market and the road there (the Foundations audit, 8 Dec 2026). */}
          <SaleRouteLine itemId={sel.id} />
          <QueueHoldLine itemId={sel.id} />
          <PillPreviewLine itemId={sel.id} />
          {/* How long the stack lasts, what else spends it, and one use or per hour (the Foundations audit, 8 Dec 2026). */}
          <StockLine itemId={sel.id} />
          <UseBasisLine itemId={sel.id} />
          <SplitLine itemId={sel.id} />
          <StudyLine itemId={sel.id} />
          <EggPlace itemId={sel.id} />
          {/* Keeping or clearing out, apart from what the item is for (the UI cleanup, 2026-11-25): a
              lock and a junk mark are switches, not uses, and read as such. */}
          <div className="ring-keep" role="group" aria-label="Keep or clear out">
            <span className="ring-keep-h text-xs">Keep or clear out</span>
            {/* No selling from the ring. Goods change hands over a market counter, and the
                market's own Sell side is the one place that happens. */}
            <button className="small ring-switch" aria-pressed={isLocked(s, sel.id)} onClick={() => game.toggleLock(sel.id)} title="A locked item cannot be sold, marked as junk or consigned">
              <span aria-hidden="true">🔒</span> {isLocked(s, sel.id) ? 'Locked' : 'Lock'}
            </button>
            {/* The last copy of a natal treasure is never marked; a mark it already carries comes off. */}
            {alreadyKnows(s, sel.id) || isLocked(s, sel.id) || junkMarkBlocker(s, sel.id) ? null : (
              <button className="small ring-switch" aria-pressed={s.junk.includes(sel.id)} onClick={() => game.toggleJunk(sel.id)}>
                <span aria-hidden="true">🗑</span> {s.junk.includes(sel.id) ? 'Marked as junk' : 'Mark as junk'}
              </button>
            )}
            <span className="faint text-xs ring-keep-note">
              {lastNatalCopy(s, sel.id) ? (
                'Bound as your natal treasure, and the only one you hold: it cannot be sold, given away or handed in. Release the bond first, or keep a spare.'
              ) : (
                <>
                  Sell at a market, under The World.{isJunk(s, sel.id) ? ' A market sells all your junk with one button, and a pedlar takes it from here for half.' : ''}
                  {natalSpares(s, sel.id) < (s.bank[sel.id] ?? 0) ? ' One of these is your natal treasure and stays, whatever is sold.' : ''}
                </>
              )}
            </span>
          </div>
          <ItemOrigins id={sel.id} />
          <TrackGoal key={sel.id} id={sel.id} />
          <RestockRuleEditor key={`restock-${sel.id}`} itemId={sel.id} />
          {(() => {
            const kept = keptFor(s, sel.id);
            return kept.qty > 0 ? (
              <span className="faint text-xs">
                {kept.qty.toLocaleString()} kept back from any junk sale for {kept.why}.
              </span>
            ) : null;
          })()}
        </>
      )}
    </section>
  );
}

/**
 * A piece of gear beside what is worn in its slot (the UI cleanup, 2026-11-25): what each gives, side
 * by side, then what your own numbers would do (Comparison, the reckoning combat uses).
 */
function WornBeside({ itemId }: { itemId: string }) {
  const s = useGame().state;
  const sel = ITEMS[itemId];
  const slot = sel?.equip?.slot;
  if (!slot) return null;
  const worn = s.equipment[slot];
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="ring-beside">
        <div className="ring-beside-col">
          <span className="faint text-xs">This{s.refinement[slot] > 0 ? ', with the slot’s runes' : ''}</span>
          <ModifierList modifiers={gearModifiers(s, slot, itemId)} />
        </div>
        <div className="ring-beside-col">
          <span className="faint text-xs">Worn now</span>
          {worn && worn !== itemId ? (
            <>
              <span className="text-sm">
                {ITEMS[worn].icon} {itemName(worn)}
              </span>
              <ModifierList modifiers={gearModifiers(s, slot, worn)} />
            </>
          ) : worn === itemId ? (
            <span className="jade text-sm">You wear this one.</span>
          ) : (
            <span className="faint text-sm">Nothing in this slot.</span>
          )}
        </div>
      </div>
      {worn !== itemId && <Comparison itemId={itemId} />}
    </div>
  );
}

/** A shield talisman's numbers as it would raise them now: the flat ones grow with your realm (fireTalismans, combat.ts). */
function shieldAtRealm(shield: { modifiers: Modifier[]; realm?: number }, realm: number): Modifier[] {
  return shield.modifiers.map((x) => ({ key: x.key, value: x.value * statGrowth(x.key, shield.realm ?? 0, realm) }));
}

/** What the chosen item is for, as presses, first under its name: equip it, use it, read it. */
function ItemActions({ sel }: { sel: (typeof ITEMS)[string] }) {
  const game = useGame();
  const s = game.state;
  return (
    <div className="row wrap ring-actions">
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
      <KeepUp itemId={sel.id} />
      {/* Several at once, only where they add up: a buff only refreshes. */}
      {usesStack(sel.id) === 'pill' &&
        s.bank[sel.id] >= 2 &&
        [5, 10]
          .filter((n) => s.bank[sel.id] >= n)
          .map((n) => (
            <button key={n} className="small" onClick={() => game.usePills(sel.id, n)} title="One after another, stopping before toxicity goes over your limit">
              Use {n}
            </button>
          ))}
      {usesStack(sel.id) === 'pill' && s.bank[sel.id] >= 2 && (
        <button className="small" onClick={() => game.usePills(sel.id, s.bank[sel.id])} title="As many as your toxicity allows">
          Use as many as is safe
        </button>
      )}
      {usesStack(sel.id) === 'food' && s.bank[sel.id] >= 2 && (
        <button className="small" onClick={() => game.eatUntilFull(sel.id)}>
          Eat until full
        </button>
      )}
      {/* A torn page is used up as it is read (the Foundations audit, 8 Dec 2026): said before, never which recipe. */}
      {sel.road === 'recipe' && !roadBlocker(s, sel.id) && <span className="faint text-xs">Reading it uses up the page at once and teaches one lost recipe you do not know yet.</span>}
      {/* A rare find that opens a road (roadmap stage 46, systems/roads.ts). */}
      {sel.road &&
        (roadBlocker(s, sel.id) ? (
          <span className="faint text-sm">{roadBlocker(s, sel.id)}</span>
        ) : (
          <button className="primary" onClick={() => game.followRoad(sel.id)}>
            {sel.road === 'map' || sel.road === 'recipe' || sel.road === 'token' ? 'Read it' : sel.road === 'glint' ? 'Eat it' : 'Set it'}
          </button>
        ))}
      {sel.teaches &&
        (alreadyKnows(s, sel.id) ? (
          <span className="jade text-sm">Already comprehended. The scroll is worth only its price now.</span>
        ) : (
          <button className="primary" onClick={() => game.readManual(sel.id)}>
            Comprehend
          </button>
        ))}
    </div>
  );
}

/**
 * Natal bonds whose piece you no longer hold, in the ring or worn (systems/natal.ts, lostBonds). The
 * last copy of a natal treasure could once be sold, consigned or given away (AD-0077), and saves
 * carry bonds left like that. Nothing is taken from the player: the bond stays, and takes the same
 * piece back if one is found. This says so, and lets the bond be released to bind something else.
 */
function LostBonds() {
  const game = useGame();
  const lost = lostBonds(game.state);
  return (
    <>
      {lost.map(({ bond, itemId, realm }) => {
        const name = ITEMS[itemId] ? itemName(itemId) : 'A treasure that is no longer made';
        return (
          <section key={bond} className="ring-junk spread wrap" aria-label={`A natal treasure you no longer hold: ${name}`}>
            <span className="col" style={{ gap: 2 }}>
              <span>
                <span aria-hidden="true">🗡️</span> {name}, your natal treasure tempered to {realmTitle(realm)}, is no longer with you.
              </span>
              <span className="faint text-xs">The bond still holds. Come by the same one again and it is your natal treasure as before, with all it has grown. Or release the bond, and bind another.</span>
            </span>
            <ConfirmButton className="small" question={`Loosen ${name} from your soul? It stops being a natal treasure, and what it has grown is lost, even if you find it again.`} confirm="Let it go" onConfirm={() => game.releaseNatal(bond)}>
              Release the bond
            </ConfirmButton>
          </section>
        );
      })}
    </>
  );
}

/**
 * Junk sold from the ring, wherever you are, to a pedlar who pays half what a market does (a player
 * asked to sell without the walk). A market still sells it all at full price with one button.
 */
function JunkPedlar() {
  const s = useGame().state;
  const junk = junkForSale(s);
  if (junk.length === 0) return null;
  const pays = pedlarPays(s, junk);
  const market = junk.reduce((sum, j) => sum + j.paid, 0);
  const kinds = `${junk.length} ${junk.length === 1 ? 'kind' : 'kinds'}`;
  return (
    <section className="ring-junk spread wrap" aria-label="Junk">
      <span className="col" style={{ gap: 2 }}>
        <span>
          🗑 Junk: {kinds}, worth 💠 {fmt(market)} at a market
        </span>
        <span className="faint text-xs detail-2">A pedlar takes it from the ring anywhere, for half. A town&rsquo;s market pays in full.</span>
        {/* Said, not only on hover: a phone has no hover, and a grey button with no reason looks broken. */}
        {inSeclusion(s) && <span className="warning-text text-xs">No pedlar comes to a sealed door. Sell it when your seclusion ends.</span>}
      </span>
      {/* Asks first with the list of what goes, and sells exactly that list (JunkSale.tsx). */}
      <JunkSaleButton who="pedlar" className="small" disabled={inSeclusion(s) || pays <= 0} title={inSeclusion(s) ? 'No pedlar comes to a sealed door.' : undefined}>
        Sell to a pedlar for 💠 {fmt(pays)}
      </JunkSaleButton>
    </section>
  );
}

/** A set and what it gives, with the bonus you have now marked. */
function SetCard({ set, worn }: { set: EquipSetDef; worn: number }) {
  return (
    <div className="col" style={{ gap: 2, borderTop: '1px solid var(--border)', paddingTop: 6 }}>
      <span className="text-sm">
        <strong>{set.name} set</strong> <span className="faint">· {worn} of 3 worn</span>
      </span>
      <span className="faint text-xs detail-2">{set.theme} A weapon of any style, the robe and the charm of this tier; any grade counts.</span>
      <span className={worn >= 2 ? 'jade text-xs' : 'muted text-xs'}>Two pieces: {set.two.map((x) => describeModifier(x.key, x.value)).join(', ')}</span>
      <span className={worn >= 3 ? 'jade text-xs' : 'muted text-xs'}>All three, as well: {set.three.map((x) => describeModifier(x.key, x.value)).join(', ')}</span>
    </div>
  );
}

/** The sets you are wearing two or more pieces of. */
function WornSets() {
  const game = useGame();
  const counts = [...setCounts(game.state.equipment)].filter(([, n]) => n >= 2);
  if (!counts.length) return null;
  return (
    <div className="col ring-worn-sets" style={{ gap: 4 }}>
      {counts.map(([set, n]) => (
        <span key={set.id} className="text-sm">
          <strong>{set.name} set</strong> <span className="faint">({n} of 3)</span>:{' '}
          <span>{setBonus(set, n).map((x) => describeModifier(x.key, x.value)).join(', ')}</span>
          {n < 3 && <span className="faint text-xs"> · the third piece adds {set.three.map((x) => describeModifier(x.key, x.value)).join(', ')}</span>}
        </span>
      ))}
    </div>
  );
}

/**
 * Where an item comes from and what wants it (the complete codex and what-uses-this, in the ring
 * where you are looking at it), each with a way straight there.
 */
function ItemOrigins({ id }: { id: string }) {
  const uses = itemUses(id);
  return (
    <>
      <details>
        <summary className="text-sm" style={{ cursor: 'pointer' }}>
          Where it comes from ({itemSources(id).length})
        </summary>
        <SourceLines id={id} shown={99} titled={false} back={{ label: `${itemName(id)} in the Storage Ring`, page: 'bank' }} />
      </details>
      {uses.length > 0 && (
        <details>
          <summary className="text-sm" style={{ cursor: 'pointer' }}>
            What it is for ({uses.length})
          </summary>
          <UseLines uses={uses} here="bank" shown={99} titled={false} />
        </details>
      )}
    </>
  );
}

/** Keep this item in the sidebar as a goal: so many of it, with how far you have got. */
function TrackGoal({ id }: { id: string }) {
  const game = useGame();
  const s = game.state;
  const base = ITEMS[id]?.baseId ?? id;
  const current = s.goals.find((g) => g.itemId === base);
  const [qty, setQty] = useState(current?.qty ?? 100);
  const full = !current && s.goals.length >= GOALS_MAX;
  return (
    <div className="row wrap">
      <label className="row" style={{ gap: 4 }}>
        <span className="muted">Goal</span>
        <DraftNumber live min={1} aria-label="Goal: how many to hold" value={qty} onCommit={setQty} style={{ width: '7em' }} />
      </label>
      <button className="small" disabled={full || !(qty >= 1)} title={full ? `You track ${GOALS_MAX} goals already. Remove one from the sidebar first.` : undefined} onClick={() => game.addGoal(base, qty)}>
        {current ? 'Change the goal' : 'Track as a goal'}
      </button>
      {full && <span className="faint text-xs">{GOALS_MAX} goals already tracked.</span>}
      {current && <GoalAction itemId={base} qty={current.qty} />}
    </div>
  );
}

/**
 * What one of this pill would do for you now (roadmap stage 52), worked as taking it works: what it
 * gives in your numbers, toxicity before and after, and how much weaker the next one would be.
 */
/** A Moon Hare Spirit pounds a healing pill into doses (roadmap stage 63, systems/inventory.ts splitPill). */
function SplitLine({ itemId }: { itemId: string }) {
  const game = useGame();
  const s = game.state;
  if (raceOf(s).id !== 'hare' || !splittable(ITEMS[itemId])) return null;
  const held = s.bank[itemId] ?? 0;
  const blocked = splitBlocker(s, itemId);
  const dose = ITEMS[doseItemId(itemId)];
  return (
    <div className="row wrap text-sm" style={{ gap: 6, alignItems: 'center' }}>
      <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.splitPill(itemId)}>
        Split into {RACE_NUMBERS.hareDoses} doses
      </button>
      {held > 1 && (
        <button className="small" disabled={!!blocked} onClick={() => game.splitPill(itemId, held)}>
          Split all {held}
        </button>
      )}
      <span className="faint text-xs">
        Each heals {dose?.pill?.heal} and carries {dose?.pill?.toxicity} toxicity; each builds resistance like a whole pill.
      </span>
    </div>
  );
}

function PillPreviewLine({ itemId }: { itemId: string }) {
  const game = useGame();
  const p = pillPreview(game, itemId);
  if (!p || p.gives.length === 0) return null;
  return (
    <div className="col text-sm" style={{ gap: 2 }}>
      <span>
        <span className="muted">One now gives </span>
        {p.gives.join(', ')}.
      </span>
      {p.replaces && <span className="muted text-xs">{p.replaces}.</span>}
      {/* Said before the press, from the same check the press makes (inventory.ts, pillRefusal). */}
      {p.refused && <span className="warning-text text-xs">Not taken now: {p.refused}.</span>}
      {/* The body's toxicity from every pill, apart from resistance to this one (the Foundations audit, 8 Dec 2026). */}
      <DoseCost itemId={itemId} />
    </div>
  );
}

/**
 * An egg in the ring says where it can go (roadmap stage 52): the free incubator, put in from here, or
 * when the next one frees; and why it will not hatch for you yet, if it will not.
 */
function EggPlace({ itemId }: { itemId: string }) {
  const game = useGame();
  const s = game.state;
  const species = SPECIES_BY_EGG[itemId];
  if (!species) return null;
  const count = incubatorCount(s);
  // No Beast Pen: a way there and back to this egg (the Foundations audit, 8 Dec 2026).
  if (count === 0) return <EggFacilityLink itemId={itemId} />;
  const check = eggCheck(s, itemId);
  if (!check.ok) return <span className="warning-text text-xs">{check.reason}</span>;
  const free = s.beasts.incubators.slice(0, count).findIndex((inc) => inc === null);
  if (free >= 0) {
    return (
      <span className="row text-sm" style={{ gap: 6 }}>
        <span className="muted">Incubator {free + 1} is free.</span>
        <button className="small" onClick={() => game.placeEgg(free, itemId)}>
          Put it in
        </button>
      </span>
    );
  }
  const soonest = Math.min(
    ...s.beasts.incubators.slice(0, count).map((inc) => (inc ? Math.max(0, SPECIES_BY_EGG[inc.eggItem].hatchSec - inc.progressSec) / waitSpeed(s) : Infinity)),
  );
  // Busy incubators: a way to them and back (the Foundations audit, 8 Dec 2026).
  return <EggFacilityLink itemId={itemId} text={`Every incubator is busy; the first frees in ${duration(soonest)}.`} />;
}

/** Read every unread scroll at once, the same as "Comprehend" on each. */
function UnreadScrolls() {
  const game = useGame();
  const unread = unreadScrolls(game.state);
  if (unread.length === 0) return null;
  return (
    <div className="row wrap text-sm mb-3" style={{ gap: 6 }}>
      <button className="small" onClick={() => game.comprehendAllScrolls()}>
        Comprehend all scrolls
      </button>
      <span className="faint text-xs">
        {unread.length} unread here. Reading uses a scroll up; any marked as junk is left.
      </span>
    </div>
  );
}

/**
 * Mark several things as junk in a row (roadmap stage 52): while on, pressing a slot marks or unmarks
 * it instead of opening it. Locked and already-learned things are left as they are, and whatever a
 * goal, a low-stock suggestion or the queue needs is kept back from any sale.
 */
function JunkMarking({ on, setOn }: { on: boolean; setOn: (b: boolean) => void }) {
  return (
    <div className="row wrap text-sm mb-3" style={{ gap: 6 }}>
      <button className={`small${on ? ' active' : ''}`} aria-pressed={on} onClick={() => setOn(!on)}>
        {on ? 'Done marking junk' : 'Mark junk by pressing items'}
      </button>
      {on && <span className="faint text-xs">Press items to mark or unmark them. What a goal, a suggestion or the queue needs is never sold.</span>}
    </div>
  );
}

/**
 * The study desk for the item chosen (roadmap stage 58, systems/study.ts): study it slowly and keep
 * it, or take it apart quickly for a material back. Either way its recipe is understood better, and
 * a lost or hidden recipe behind it is learned.
 */
function StudyLine({ itemId }: { itemId: string }) {
  const game = useGame();
  const s = game.state;
  const desk = s.crafting.study;
  const [repeat, setRepeat] = useState(false);
  const def = studiedRecipe(itemId);
  if (!def && !desk) return null;
  if (desk) {
    return (
      <div className="row wrap text-sm">
        <span className="muted">
          Study desk: {desk.mode === 'study' ? 'studying' : 'taking apart'} {ITEMS[desk.itemId]?.name}, {duration(studyLeft(s))} left{desk.repeat ? ', then again while you hold one' : ''}.
        </span>
        <button className="small" onClick={() => game.stopStudy()}>
          {desk.mode === 'study' ? 'Put it away' : 'Stop'}
        </button>
      </div>
    );
  }
  const why = studyBlocker(s, itemId);
  return (
    <div className="col stack-1">
      <div className="row wrap">
        <button className="small" disabled={!!why} onClick={() => game.startStudy(itemId, 'study')}>
          Study it ({duration(STUDY_SEC)})
        </button>
        <button className="small" disabled={!!why} onClick={() => game.startStudy(itemId, 'apart', repeat)}>
          Take it apart ({duration(APART_SEC)})
        </button>
        <label className="row text-sm">
          <input type="checkbox" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} /> Take apart every one you hold
        </label>
      </div>
      <span className="faint text-xs">
        {why ?? `Either way you understand ${def!.name} as ${STUDY_BATCHES} batches would teach you. Studying gives it back; taking it apart spends it for one of its materials.`}
      </span>
      {/* What goes on the desk, whether it comes back, and for how long (the Foundations audit, 8 Dec 2026). */}
      {!why && (
        <span className="faint text-xs">
          Study: {commitWords(studyStakes(itemId, 'study'))} Take apart: {commitWords(studyStakes(itemId, 'apart'))}
          {repeat ? ' With every one ticked, each you hold goes the same way, one after another.' : ''}
        </span>
      )}
    </div>
  );
}
