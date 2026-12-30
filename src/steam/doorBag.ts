// The player's storage ring and what they wear: what they hold by kind, one thing and what is done with it, their worn
// gear with its runes and natal bond, and the pedlar who buys junk. The website's Storage Ring (ui/pages/BankPage.tsx), as
// pages. Every rule, price and refusal is the engine's (engine/systems/inventory.ts, settlement.ts, natal.ts, refinement.ts).
//
// A button's id is what it does and what it is about, parted by colons, the shelf it was opened from and the item last:
// "one:Pills:0:<item>", "use:5:Pills:0:<item>". A mark or a lock names which way it goes, so an old press never undoes it.
import { BEAST_BY_ID } from '../data/beasts';
import { TECHNIQUES } from '../data/combat';
import { COMPANION_BY_ID } from '../data/companions';
import { MAX_REFINEMENT, REFINE_BONUS_PER_LEVEL, REFINE_DROP_FROM } from '../data/crafting';
import { DAOS } from '../data/daos';
import { DISCIPLINE_BY_ID } from '../data/disciplines';
import { compareItems, itemBaseName, itemName } from '../data/itemNames';
import { allGradesOf, doseItemId, ITEMS } from '../data/items';
import { PUPPET_BY_ITEM } from '../data/puppets';
import { RACE_NUMBERS } from '../data/races';
import { REALMS, realmTitle } from '../data/realms';
import { titleName } from '../data/titles';
import type { EquipSlot, Modifier } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { MISMATCH_POTENCY } from '../data/weapons';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { GameState, GearSet } from '../engine/state';
import { roomFor } from '../engine/supporter';
import { AUTO_BUFF_WHEN_WORDS, AUTO_BUFFS_MAX, autoBuffOf, autoBuffStatus, autoBuffWhen, keptUp } from '../engine/systems/autoBuffs';
import { findBeast } from '../engine/systems/beasts';
import { holds } from '../engine/systems/disciplines';
import { compareEquip, setBonus, setCounts } from '../engine/systems/equipSets';
import { doseStakes } from '../engine/systems/foundationsStakes';
import { scrollLead } from '../engine/systems/foundationsScrolls';
import { finalStatChanges, statRowsNow, swapLosses, type FinalStatChange } from '../engine/systems/gearCompare';
import { alreadyKnows, bulkStop, isBreakthroughOnly, itemCount, mealOutcome, pillPreview, splitBlocker, unreadScrolls, usesStack } from '../engine/systems/inventory';
import { bindBlocker, bondIndex, bonds, bondsSummary, bondToFill, fullyTempered, gearModifiers, isNatal, lastNatalCopy, lostBonds, natalSpares, temperBlocker, temperCost } from '../engine/systems/natal';
import { setTakesOff } from '../engine/systems/planningClarity';
import { ALL_PARTS, favouritesFirst, GEAR_SETS_MAX, gearSetMissing, gearSetPath, gearSetWorn, PART_NAMES } from '../engine/systems/presets';
import { canRefine, daoRefineCost, refineChance } from '../engine/systems/refinement';
import { roadBlocker } from '../engine/systems/roads';
import { inSeclusion } from '../engine/systems/seclusion';
import { isLocked, junkForSale, junkMarkBlocker, keptFor, pedlarPays } from '../engine/systems/settlement';
import { findTreasure, treasureDef } from '../engine/systems/treasures';
import { TALISMAN_ID } from '../engine/systems/tribulation';
import { isUnlocked } from '../engine/systems/tutorial';
import { sellValue } from '../engine/systems/unions';
import { weaponMismatch } from '../engine/systems/weaponStyle';
import { describeModifier, duration, fmt, pct } from '../ui/format';
import { ITEM_GROUPS, itemGroup } from '../ui/itemGroups';
import { itemStatLines } from '../ui/itemStats';
import { junkSnapshot } from '../ui/junkList';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';
import { useMade } from './places';
import { steamWords } from './words';

const stones = (n: number): string => `${amount(n)} spirit ${n === 1 ? 'stone' : 'stones'}`;
const refiningStones = (n: number): string => `${n} Refining ${n === 1 ? 'Stone' : 'Stones'}`;
const list = (mods: Modifier[]): string => mods.map((m) => describeModifier(m.key, m.value)).join(', ');
const dot = (t: string): string => (/[.!?]$/.test(t) ? t : `${t}.`);
const many = (n: number, one: string, more: string): string => `${n} ${n === 1 ? one : more}`;
/** A few letters that stand for a long text in a button's id. */
function short(t: string): string {
  let h = 5381;
  for (const c of t) h = (h * 33 + c.charCodeAt(0)) % 4294967291;
  return h.toString(36);
}

const SLOTS: { id: EquipSlot; name: string }[] = [{ id: 'weapon', name: 'Weapon' }, { id: 'robe', name: 'Robe' }, { id: 'treasure', name: 'Treasure' }];
const slotOf = (id: string): { id: EquipSlot; name: string } | undefined => SLOTS.find((x) => x.id === id);

/** The kinds always on the first page when they are held; the rest stand behind "More kinds", as on the website. */
const FIRST_KINDS = ['Gear', 'Pills', 'Talismans and formations', 'Scrolls', 'Herbs and food'];
const KINDS = [...FIRST_KINDS, ...ITEM_GROUPS.map(([name]) => name).filter((k) => !FIRST_KINDS.includes(k)), 'Other'];
const KINDS_SHOWN = 6;

/** The shelf of the ring a page was opened from, and the thing it is about. */
interface At { kind: string; n: number; item: string }
const tail = (at: At): string => `${at.kind}:${at.n}:${at.item}`;

const has = (s: GameState, id: string): boolean => Object.hasOwn(ITEMS, id) && itemCount(s, id) >= 1;
const count = (s: GameState, id: string): number => Math.floor(itemCount(s, id));
const baseOf = (id: string): string => ITEMS[id].baseId ?? id;
const gradeAt = (id: string): number => allGradesOf(id).findIndex((x) => x.id === ITEMS[id].grade);

export function bagHome(g: Game): Page {
  const s = g.state;
  const page: Page = { title: 'Your storage ring', sub: '', text: [], notes: [], buttons: [] };
  if (!isUnlocked(s, 'bank')) {
    page.notes.push(`${UNLOCK_BY_KEY.bank.requirement} before there is anything to look through.`);
    return page;
  }
  const kinds = kindsHeld(s);
  const shown = kinds.length <= KINDS_SHOWN ? kinds : kinds.filter((k) => FIRST_KINDS.includes(k.kind));
  const rest = kinds.filter((k) => !shown.includes(k));
  const junk = junkForSale(s);
  page.notes.push(`You carry ${stones(s.spiritStones)}.`, `You wear: ${SLOTS.map((x) => (s.equipment[x.id] ? itemName(s.equipment[x.id]!) : `no ${x.id}`)).join(', ')}.`, ...wrongWeapon(s));
  if (!kinds.length) page.text.push('The ring is empty.');
  page.buttons.push(
    button('worn', 'What you wear'),
    ...shown.map(kindButton),
    ...(rest.length ? [button('kinds', 'More kinds', rest.map((k) => k.kind).join(', '))] : []),
    ...(junk.length ? [button('junk', 'Sell your junk to a pedlar', `${many(junk.length, 'kind', 'kinds')}, for ${stones(pedlarPays(s, junk))}`)] : []),
  );
  return page;
}

export function bagPress(g: Game, id: string): Came {
  const s = g.state;
  if (!isUnlocked(s, 'bank')) return came({ page: bagHome(g) });
  const [verb, ...rest] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  /** The press first, then the page as it leaves it. The client's letters have no arrows, and Steam's lands lie their own way. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = steamWords(chronicled(g, press)).replace(/ → /g, ' to ');
    return show(page(), toast);
  };
  const at = (from: number): At => ({ kind: rest[from] ?? '', n: Math.max(0, Math.floor(Number(rest[from + 1])) || 0), item: rest.slice(from + 2).join(':') });

  const sets = setsPress(g, id, 'worn');
  if (sets) return sets;
  if (verb === 'kinds') return show(kindsPage(g));
  if (verb === 'shelf') return show(shelfPage(g, at(0)));
  if (verb === 'skip') return show(skipPage(g, at(0)));
  if (verb === 'grades') return show(gradesPage(g, at(0)));
  if (verb === 'one') return show(onePage(g, at(0)));
  if (verb === 'several') return show(severalPage(g, at(0)));
  if (verb === 'keep') return show(keepPage(g, at(0)));
  if (verb === 'kept') return show(keptPage(g));
  if (verb === 'worn') return show(wornPage(g));
  if (verb === 'better') return show(betterPage(g));
  if (verb === 'slot') return show(slotPage(g, rest[0]));
  if (verb === 'runes') return show(runesPage(g, rest[0]));
  if (verb === 'natal') return show(natalPage(g, at(0)));
  if (verb === 'loosen') return show(loosenPage(g, Number(rest[0]), rest.slice(1).join(':')));
  if (verb === 'junk') return show(junkPage(g));

  if (verb === 'pedlar') {
    // A pedlar takes the whole pile or nothing: when it is no longer the pile that was shown, they are asked again.
    if (rest[0] !== junkMark(s)) return show(junkPage(g, true));
    return pressed(() => g.sellJunkToPedlar(), () => bagHome(g));
  }
  if (verb === 'readAll') return pressed(() => g.comprehendAllScrolls(), () => shelfPage(g, { kind: 'Scrolls', n: 0, item: '' }));
  if (verb === 'off') {
    const slot = slotOf(rest[0]);
    return slot ? pressed(() => g.unequip(slot.id), () => wornPage(g)) : show(wornPage(g));
  }
  if (verb === 'refine') {
    const slot = slotOf(rest[1]);
    if (slot && String(s.refinement[slot.id]) === rest[0]) return pressed(() => g.refine(slot.id), () => runesPage(g, slot.id));
    return show(runesPage(g, rest[1]));
  }
  if (verb === 'free') {
    const bond = Number(rest[0]);
    if (bonds(s)[bond]?.itemId === rest.slice(1).join(':')) return pressed(() => g.releaseNatal(bond), () => wornPage(g));
    return show(wornPage(g));
  }
  if (verb === 'temper') {
    const a = at(1);
    const bond = bondIndex(s, a.item);
    if (isNatal(s, a.item) && !temperBlocker(s, bond) && String(temperCost(s, bond).realm) === rest[0]) return pressed(() => g.temperNatal(bond), () => natalPage(g, a));
    return show(natalPage(g, a));
  }
  if (verb === 'bind') {
    const a = at(0);
    return !Object.hasOwn(ITEMS, a.item) || bindBlocker(s, a.item) ? show(natalPage(g, a)) : pressed(() => g.bindNatal(a.item), () => natalPage(g, a));
  }
  if (verb === 'letUp') {
    const item = rest.join(':');
    if (keptUp(s, item)) g.toggleAutoBuff(item);
    return show(keptPage(g));
  }

  // What is left is done with a thing in the ring.
  const a = at(0);
  const next = (): Page => onePage(g, a);
  if (verb === 'use' || verb === 'split') {
    const b = at(1);
    const all = rest[0];
    if (!has(s, b.item)) return show(onePage(g, b));
    const go = verb === 'split' ? splitting(g, b.item, all) : using(g, b.item, all);
    return go ? pressed(go, () => onePage(g, b)) : show(onePage(g, b));
  }
  if (!has(s, a.item)) return show(verb === 'home' ? bagHome(g) : onePage(g, a));
  const item = ITEMS[a.item];
  if (verb === 'wear' && item.equip) {
    const { slot } = item.equip;
    return pressed(() => g.equip(a.item), () => (s.equipment[slot] === a.item ? slotPage(g, slot) : next()));
  }
  if (verb === 'full' && usesStack(a.item) === 'food') return pressed(() => g.eatUntilFull(a.item), next);
  if (verb === 'read' && item.teaches) return pressed(() => g.readManual(a.item), next);
  if (verb === 'road' && roadHere(a.item)) return pressed(() => void g.followRoad(a.item), next);
  // Tools and the belt go the way they go where they are made (places.ts), so the two cannot differ.
  if (verb === 'setUp' && item.tool) return pressed(() => useMade(g, a.item), next);
  if (verb === 'belt' && beltable(a.item) && !s.talismanBelt.includes(a.item)) return pressed(() => useMade(g, a.item), next);
  if (verb === 'unbelt' && s.talismanBelt.includes(a.item)) return pressed(() => g.setTalismanSlot(s.talismanBelt.indexOf(a.item), null), next);
  if (verb === 'up') {
    if (!keptUp(s, a.item)) g.toggleAutoBuff(a.item);
    return show(next());
  }
  if (verb === 'down') {
    if (keptUp(s, a.item)) g.toggleAutoBuff(a.item);
    return show(next());
  }
  if (verb === 'lock' || verb === 'unlock') {
    if (isLocked(s, a.item) === (verb === 'unlock')) g.toggleLock(a.item);
    return show(keepPage(g, a));
  }
  if (verb === 'mark' || verb === 'unmark') {
    if (s.junk.includes(a.item) === (verb === 'unmark')) g.toggleJunk(a.item);
    return show(keepPage(g, a));
  }
  return show(bagHome(g));
}

// ---- What is held

/** One row a thing, whatever its grades. */
function groups(s: GameState): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const id of Object.keys(s.bank)) if (has(s, id)) out.set(baseOf(id), [...(out.get(baseOf(id)) ?? []), id]);
  for (const held of out.values()) held.sort((a, b) => gradeAt(a) - gradeAt(b) || compareItems(a, b));
  return out;
}

/** Whether a thing belongs on this shelf: a kind, or what goes in one slot. */
const onShelf = (id: string, kind: string): boolean => (slotOf(kind) ? ITEMS[id].equip?.slot === kind : itemGroup(id) === kind);

function kindsHeld(s: GameState): { kind: string; n: number }[] {
  const n = new Map<string, number>();
  for (const held of groups(s).values()) n.set(itemGroup(held[0]), (n.get(itemGroup(held[0])) ?? 0) + 1);
  return KINDS.filter((k) => n.has(k)).map((kind) => ({ kind, n: n.get(kind)! }));
}
const kindButton = (k: { kind: string; n: number }): Button => button(`shelf:${k.kind}:0`, `${k.kind} (${k.n})`);

function kindsPage(g: Game): Page {
  return { title: 'What you hold', sub: '', text: [], notes: [], buttons: [...kindsHeld(g.state).map(kindButton), button('home', 'Back')] };
}

/** A shelf in order, starred things first: gear they can wear now, then the rest, each by the realm it is made for; everything else by name. */
function shelf(s: GameState, kind: string): string[][] {
  const tooHigh = (id: string): boolean => (ITEMS[id].equip?.realmReq ?? 0) > s.player.realm;
  const order = kind === 'Gear' || slotOf(kind)
    ? (a: string, b: string) => Number(tooHigh(a)) - Number(tooHigh(b)) || (ITEMS[b].equip?.realmReq ?? -1) - (ITEMS[a].equip?.realmReq ?? -1) || ITEMS[b].sellPrice - ITEMS[a].sellPrice || compareItems(a, b)
    : compareItems;
  const all = [...groups(s).values()].filter((held) => onShelf(held[0], kind)).sort((a, b) => order(a[0], b[0]));
  return favouritesFirst(s, all, (held) => `item:${baseOf(held[0])}`);
}

/** The part of a long list on this page, and the way to the next. */
function part<T>(all: T[], n: number, id: (page: number) => string): { shown: T[]; page: number; last: number; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const page = Math.min(n, last);
  return { shown: all.slice(page * LONG, (page + 1) * LONG), page, last, more: last ? [button(id(page === last ? 0 : page + 1), page === last ? 'Back to the first' : `More (${page + 1} of ${last + 1})`)] : [] };
}

/** What stands under a thing's name on a shelf: what the player marked, then what is worth knowing before it is opened. */
function marks(s: GameState, held: string[]): string {
  const id = held[held.length - 1];
  const req = ITEMS[id].equip?.realmReq ?? 0;
  return [
    ...(held.length > 1 ? [`${held.length} grades`] : []),
    ...(held.some((x) => isNatal(s, x)) ? ['your natal treasure'] : []),
    ...(alreadyKnows(s, id) ? ['already comprehended'] : isLocked(s, id) ? ['locked'] : held.every((x) => s.junk.includes(x)) ? ['marked as junk'] : []),
    ...(s.player.realm < req ? [`requires ${realmTitle(req)}`] : []),
  ].join(', ').replace(/^./, (c) => c.toUpperCase());
}

function shelfPage(g: Game, at: At): Page {
  const s = g.state;
  const slot = slotOf(at.kind);
  if (!slot && !KINDS.includes(at.kind)) return bagHome(g);
  const all = shelf(s, at.kind);
  const { shown, page, last, more } = part(all, at.n, (p) => `shelf:${at.kind}:${p}`);
  const unread = at.kind === 'Scrolls' ? unreadScrolls(s).length : 0;
  const row = (held: string[]): Button => {
    const total = held.reduce((n, id) => n + count(s, id), 0);
    const graded = held.length > 1;
    return button(`${graded ? 'grades' : 'one'}:${at.kind}:${page}:${graded ? baseOf(held[0]) : held[0]}`, `${graded ? itemBaseName(held[0]) : itemName(held[0])} ×${amount(total)}`, marks(s, held));
  };
  return {
    title: slot ? `${slot.name}s you hold` : at.kind, sub: '', text: all.length ? [] : ['You hold nothing of that kind.'], notes: [],
    buttons: [
      ...shown.map(row), ...more,
      ...(last > 3 ? [button(`skip:${at.kind}:${page}`, 'Skip ahead')] : []),
      ...(unread ? [button('readAll', 'Comprehend all scrolls', `${unread} unread. Reading uses a scroll up; any marked as junk is left.`)] : []),
      slot ? button(`slot:${slot.id}`, 'Back') : button('home', 'Back to the ring'),
    ],
  };
}

/** Places spread along a long shelf, by the first thing on each page. */
function skipPage(g: Game, at: At): Page {
  if (!slotOf(at.kind) && !KINDS.includes(at.kind)) return bagHome(g);
  const all = shelf(g.state, at.kind);
  const pages = Math.ceil(all.length / LONG);
  const step = Math.max(1, Math.ceil(pages / 10));
  const starts = Array.from({ length: Math.ceil(pages / step) }, (_, i) => i * step);
  return { title: 'Skip ahead', sub: at.kind, text: [], notes: [], buttons: [...starts.map((p) => button(`shelf:${at.kind}:${p}`, `From ${itemBaseName(all[p * LONG][0])}`)), button('home', 'Back to the ring')] };
}

/** The grades held of one thing, the finest first. */
function gradesPage(g: Game, at: At): Page {
  const s = g.state;
  const held = [...(groups(s).get(at.item) ?? [])].reverse();
  if (held.length < 2) return held.length ? onePage(g, { ...at, item: held[0] }) : shelfPage(g, at);
  return {
    title: itemBaseName(held[0]), sub: 'The grades you hold', text: [], notes: [],
    buttons: [...held.slice(0, LONG + 2).map((id) => button(`one:${at.kind}:${at.n}:${id}`, `${itemName(id)} ×${amount(count(s, id))}`, marks(s, [id]))), button(`shelf:${at.kind}:${at.n}`, 'Back')],
  };
}

// ---- One thing

const beltable = (id: string): boolean => !!ITEMS[id].talisman?.combat && id !== TALISMAN_ID;
/** The rare finds that can be followed here. A master, an echo and a glint are answered on pages the Steam game has not got: they are kept, not wasted. */
const roadHere = (id: string): boolean => ITEMS[id].road === 'map' || ITEMS[id].road === 'recipe';

/** The press that uses one, five, ten or as many as is safe, or null for a thing that is not used so. */
function using(g: Game, id: string, n: string): (() => void) | null {
  const item = ITEMS[id];
  if (n === '1' && ((item.pill && !isBreakthroughOnly(item.pill)) || item.food || item.talisman?.buff)) return () => g.usePill(id);
  if (usesStack(id) !== 'pill' || !['5', '10', 'safe'].includes(n)) return null;
  return () => void g.usePills(id, n === 'safe' ? count(g.state, id) : Number(n));
}
function splitting(g: Game, id: string, n: string): (() => void) | null {
  if (splitBlocker(g.state, id) || !['1', 'all'].includes(n)) return null;
  return () => void g.splitPill(id, n === 'all' ? count(g.state, id) : 1);
}

/** What the next dose does to them now, as the website's ring tells it. */
function doseNotes(g: Game, id: string): string[] {
  const d = doseStakes(g, id);
  if (!d) return ['Tick it on the breakthrough’s page when you are ready to try.'];
  const replaces = pillPreview(g, id)?.replaces;
  const over = d.toxicityTo > d.toxicityLimit + 1e-9;
  return [
    ...(d.gives.length ? [`One now gives ${d.gives.join(', ')}.`] : []),
    ...(replaces ? [`${replaces}.`] : []),
    `Body toxicity, from every pill: ${Math.round(d.toxicityFrom)} to ${Math.round(d.toxicityTo)} of your limit ${Math.round(d.toxicityLimit)}.${over ? ' Over the limit, every pill works weaker.' : ''}`,
    d.noResistance ? 'This pill builds no resistance.' : `Resistance to this pill only: ${Math.round(d.resistanceFrom)}% to ${Math.round(d.resistanceTo)}%.${d.resistanceAtCap ? ' Your body stops answering it.' : ''}`,
    ...(d.efficacy < 0.995 || d.nextEfficacy < d.efficacy - 0.005 ? [`This one works at ${pct(d.efficacy)}; the next at ${pct(d.nextEfficacy)}.`] : []),
  ];
}

/** What wearing it would change, by the numbers a fight uses. */
function wearNotes(s: GameState, id: string): string[] {
  const { slot } = ITEMS[id].equip!;
  const worn = s.equipment[slot];
  if (worn === id) return ['You wear one of these now.'];
  const show = (x: number, kind: FinalStatChange['kind']): string => (kind === 'pct' ? `${Math.round(x * 10) / 10}%` : kind === 'perSec' ? String(Math.round(x * 100) / 100) : fmt(Math.round(x)));
  const changes = finalStatChanges(s, id).map((c) => `${c.label} ${show(c.before, c.kind)} to ${show(c.after, c.kind)}`);
  const cmp = compareEquip(s, id);
  return [
    `${worn ? `Worn instead of your ${itemName(worn)}` : 'Worn in your empty slot'}: ${changes.length ? changes.join(', ') : 'your combat numbers would not change'}.`,
    ...(cmp?.joins && cmp.joins.pieces >= 2 ? [`${cmp.joins.pieces >= 3 ? 'Completes' : 'Starts'} the ${cmp.joins.set.name} set (${cmp.joins.pieces} of 3).`] : []),
    ...swapLosses(s, id).map((l) => (l.kind === 'set'
      ? `Breaks ${l.name} ${l.pieces}-piece: ${list(l.lost.map((m) => ({ key: m.key, value: -m.value })))}.`
      : `Takes off your natal treasure ${l.name}: its bond and tempering stop counting until you wear it again.`)),
  ];
}

/** Where a thing is put to use, when it is not from the ring. */
function elsewhere(id: string): string[] {
  const item = ITEMS[id];
  if (id === TALISMAN_ID) return ['It burns up by itself when heaven’s lightning falls on you.'];
  if (item.road && !roadHere(id)) return ['The Steam game has no way to answer it yet. Keep it.'];
  if (item.glyph?.slot === 'tool') return ['The Steam game cannot set a tool’s glyph yet.'];
  if (PUPPET_BY_ITEM[id]?.kind === 'worker') return ['The Steam game cannot give a puppet its work yet.'];
  if (item.glyph || item.formation || PUPPET_BY_ITEM[id]) return ['It is put to use on its recipe’s page, where such things are made.'];
  return [];
}

function actionButtons(g: Game, at: At): Button[] {
  const s = g.state;
  const id = at.item;
  const item = ITEMS[id];
  const n = count(s, id);
  const t = tail(at);
  const out: Button[] = [];
  if (item.equip && s.equipment[item.equip.slot] !== id) {
    const why = holds(s, 'bareHands') ? DISCIPLINE_BY_ID.bareHands.refusal : s.player.realm < item.equip.realmReq ? `Requires ${realmTitle(item.equip.realmReq)}.` : '';
    out.push(button(`wear:${t}`, 'Wear it', why, !why));
  }
  if (item.pill && !isBreakthroughOnly(item.pill)) {
    const refused = pillPreview(g, id)?.refused;
    out.push(button(`use:1:${t}`, 'Use it', refused ? `Not taken now: ${refused}.` : '', !refused));
    if (usesStack(id) === 'pill' && n >= 2) out.push(button(`several:${t}`, 'Use several', refused ? '' : 'Never past your toxicity limit', !refused));
  } else if (item.food) {
    out.push(button(`use:1:${t}`, 'Eat it'));
    if (usesStack(id) === 'food' && n >= 2) out.push(button(`full:${t}`, 'Eat until full'));
  } else if (item.talisman?.buff) out.push(button(`use:1:${t}`, 'Use it'));
  if (beltable(id)) {
    const last = s.talismanBelt[s.talismanBelt.length - 1];
    if (s.talismanBelt.includes(id)) out.push(button(`unbelt:${t}`, 'Take it off your belt', 'A fight uses it when it is needed.'));
    else out.push(button(`belt:${t}`, 'Put it on your belt', !s.talismanBelt.includes(null) && last ? `In place of ${itemName(last)}, which goes on being held.` : ''));
  }
  if (item.tool) {
    const now = s.crafting[item.tool.kind];
    out.push(button(`setUp:${t}`, 'Set it up', now ? `In place of ${itemName(now)}, which goes back in the ring.` : ''));
  }
  if (item.teaches) {
    const why = alreadyKnows(s, id) ? 'Already comprehended. The scroll is worth only its price now.' : item.teaches.kind === 'technique' && holds(s, 'selfTaught') ? DISCIPLINE_BY_ID.selfTaught.refusal : '';
    out.push(button(`read:${t}`, 'Comprehend', why || 'Reading uses it up.', !why));
  }
  if (item.road && roadHere(id)) {
    const why = roadBlocker(s, id);
    out.push(button(`road:${t}`, 'Read it', why ?? (item.road === 'recipe' ? 'Reading it uses up the page at once and teaches one lost recipe you do not know yet.' : 'Reading uses it up.'), !why));
  }
  if (autoBuffOf(id)) {
    const words = AUTO_BUFF_WHEN_WORDS[autoBuffWhen(id)].while;
    const status = keptUp(s, id) ? autoBuffStatus(g, id) : null;
    if (status) out.push(button(`down:${t}`, `Stop keeping it up while ${words}`, `${status.label}. ${status.detail}`));
    else if (s.autoBuffs.length >= AUTO_BUFFS_MAX) out.push(button('kept', 'Keep it up', `You keep ${AUTO_BUFFS_MAX} up already. See them, and stop one first.`));
    else out.push(button(`up:${t}`, `Keep it up while ${words}`, 'Taken again as its bonus runs out, never past your toxicity limit.'));
  }
  if (!splitBlocker(s, id)) {
    const dose = ITEMS[doseItemId(id)]?.pill;
    out.push(button(`split:1:${t}`, `Split into ${RACE_NUMBERS.hareDoses} doses`, dose ? `Each heals ${amount(dose.heal ?? 0)} and carries ${dose.toxicity} toxicity; each builds resistance like a whole pill.` : ''));
    if (n > 1) out.push(button(`split:all:${t}`, `Split all ${amount(n)}`));
  }
  if (item.equip) out.push(button(`natal:${t}`, isNatal(s, id) ? 'Your natal treasure' : 'Bind it as a natal treasure'));
  return out;
}

function onePage(g: Game, at: At): Page {
  const s = g.state;
  const id = at.item;
  if (!has(s, id)) return shelfPage(g, at);
  const item = ITEMS[id];
  const pays = sellValue(s, id);
  const meal = item.food?.buff ? mealOutcome(s, item.food.buff.name, item.food.buff.durationSec) : null;
  const grades = groups(s).get(baseOf(id)) ?? [];
  return {
    title: itemName(id), sub: isLocked(s, id) ? 'Locked' : s.junk.includes(id) ? 'Marked as junk' : '',
    text: [item.description, itemStatLines(id).map(dot).join(' ')].map(plain).filter(Boolean),
    notes: [
      `You hold ${amount(count(s, id))}.${pays > 0 ? ` A market pays ${stones(pays)}${count(s, id) > 1 ? ' each' : ''}.` : ''}`,
      ...(item.equip ? wearNotes(s, id) : []),
      ...(item.pill ? doseNotes(g, id) : []),
      ...(item.food ? ['Food leaves no toxicity.'] : []),
      ...(meal?.kind === 'replace' ? [`It takes the place of ${meal.current}, which has ${duration(meal.leftSec)} left.`] : []),
      // The website's own page names have no place here.
      ...(scrollLead(s, id)?.lines ?? []).map((l) => l.text.replace(', under Techniques & Manuals, Methods', '')),
      ...elsewhere(id),
    ].map(plain),
    buttons: [
      ...actionButtons(g, at),
      button(`keep:${tail(at)}`, 'Keep it or clear it out'),
      ...(grades.length > 1 ? [button(`grades:${at.kind}:${at.n}:${baseOf(id)}`, 'Its other grades')] : []),
      button(`shelf:${at.kind}:${at.n}`, 'Back'),
    ],
  };
}

function severalPage(g: Game, at: At): Page {
  const s = g.state;
  const n = count(s, at.item);
  if (!has(s, at.item) || usesStack(at.item) !== 'pill') return onePage(g, at);
  const stop = bulkStop(g, at.item);
  const under = stop ? `Not now: ${stop}.` : '';
  return {
    title: itemName(at.item), sub: 'Use several', text: ['One after another, stopping before toxicity goes over your limit.'], notes: [`You hold ${amount(n)}.`, ...doseNotes(g, at.item)].map(plain),
    buttons: [
      ...[5, 10].filter((x) => n >= x).map((x) => button(`use:${x}:${tail(at)}`, `Use ${x}`, '', !stop)),
      button(`use:safe:${tail(at)}`, 'Use as many as is safe', under, !stop),
      button(`one:${tail(at)}`, 'Back'),
    ],
  };
}

/** What is taken again by itself, to stop one of them. */
function keptPage(g: Game): Page {
  const s = g.state;
  const known = s.autoBuffs.filter((id) => Object.hasOwn(ITEMS, id));
  return {
    title: 'What you keep up', sub: '', text: known.length ? [] : ['Nothing is kept up.'], notes: [`${s.autoBuffs.length} of ${AUTO_BUFFS_MAX} kept up.`],
    buttons: [...known.map((id) => button(`letUp:${id}`, `Stop keeping up ${itemName(id)}`, `${autoBuffStatus(g, id).label}. You hold ${amount(count(s, id))}.`)), button('home', 'Back to the ring')],
  };
}

/** A lock and a junk mark: neither throws anything away, and both come off again. */
function keepPage(g: Game, at: At): Page {
  const s = g.state;
  const id = at.item;
  if (!has(s, id)) return shelfPage(g, at);
  const locked = isLocked(s, id);
  const known = alreadyKnows(s, id);
  const junk = s.junk.includes(id);
  const kept = keptFor(s, id);
  const notes: string[] = [];
  if (lastNatalCopy(s, id)) notes.push('Bound as your natal treasure, and the only one you hold: it cannot be sold, given away or handed in. Release the bond first, or keep a spare.');
  else if (natalSpares(s, id) < count(s, id)) notes.push('One of these is your natal treasure and stays, whatever is sold.');
  if (known && !locked) notes.push('Already comprehended: it counts as junk without a mark. Lock it to keep it.');
  if (kept.qty > 0) notes.push(`${amount(kept.qty)} kept back from any junk sale for ${kept.why}.`);
  return {
    title: itemName(id), sub: 'Keep it or clear it out', text: [], notes,
    buttons: [
      locked ? button(`unlock:${tail(at)}`, 'Unlock it', 'Every grade of it together') : button(`lock:${tail(at)}`, 'Lock it', 'A locked thing cannot be sold or marked as junk. Every grade of it together.'),
      ...(known || locked || junkMarkBlocker(s, id) ? [] : [junk ? button(`unmark:${tail(at)}`, 'Take off the junk mark') : button(`mark:${tail(at)}`, 'Mark it as junk', 'A market sells all your junk with one button, and a pedlar takes it from here for half.')]),
      button(`one:${tail(at)}`, 'Back'),
    ],
  };
}

// ---- Junk

/** The pile as it was shown, so that nothing goes which was not on the page. */
const junkMark = (s: GameState): string => short(junkForSale(s).map((j) => `${j.itemId} ${j.qty} ${j.paid}`).sort().join());

function junkPage(g: Game, changed = false): Page {
  const s = g.state;
  const junk = junkSnapshot(s, 'pedlar').sort((a, b) => b.paid - a.paid);
  const pays = pedlarPays(s);
  const shut = inSeclusion(s) ? 'No pedlar comes to a sealed door. Sell it when your seclusion ends.' : '';
  return {
    title: 'Sell your junk to a pedlar', sub: '',
    text: [...(changed && junk.length ? ['Your junk changed while you were deciding. This is what it is now.'] : []), ...(junk.length ? junk.slice(0, LONG).map((j) => `${amount(j.qty)} ${itemName(j.itemId)}, ${stones(j.paid)}${alreadyKnows(s, j.itemId) ? ' (already comprehended)' : ''}`) : ['Nothing is marked as junk now.'])],
    notes: [
      ...(junk.length > LONG ? [`And ${many(junk.length - LONG, 'more kind', 'more kinds')} worth less.`] : []),
      ...(junk.length ? ['A pedlar takes it here, for half. A town’s market pays in full.', 'What a goal, a suggestion or your queue needs is kept back.'] : []),
    ],
    buttons: [...(junk.length ? [button(`pedlar:${junkMark(s)}`, `Sell it all for ${stones(pays)}`, shut, !shut && pays > 0)] : []), button('home', junk.length ? 'Keep it' : 'Back to the ring')],
  };
}

// ---- What is worn

function wrongWeapon(s: GameState): string[] {
  const m = weaponMismatch(s);
  return m ? [`You are holding ${m.held}. ${m.pathName} is fought with ${m.wants}. Until you change weapon, your weapon arts do not fire and the path’s bonuses fall to ${pct(MISMATCH_POTENCY)} of their strength.`] : [];
}

function wornPage(g: Game): Page {
  const s = g.state;
  const row = (slot: { id: EquipSlot; name: string }): Button => {
    const id = s.equipment[slot.id];
    const runes = s.refinement[slot.id];
    return button(`slot:${slot.id}`, `${slot.name}: ${id ? itemName(id) : 'none'}`, [...(runes > 0 ? [`Runes +${runes}`] : []), ...(id && isNatal(s, id) ? ['Natal treasure'] : [])].join('. '));
  };
  const sets = [...setCounts(s.equipment)].filter(([, n]) => n >= 2);
  return {
    title: 'What you wear', sub: '', text: [],
    notes: [...wrongWeapon(s), ...sets.map(([set, n]) => `${set.name} set, ${n} of 3: ${list(setBonus(set, n))}.${n < 3 ? ` The third piece adds ${list(set.three)}.` : ''}`)],
    buttons: [
      ...SLOTS.map(row),
      button('better', 'Look for better among what you hold'),
      setsButton(s),
      ...lostBonds(s).map((l) => button(`loosen:${l.bond}:${l.itemId}`, 'A bond whose treasure is gone', ITEMS[l.itemId] ? itemName(l.itemId) : 'A treasure that is no longer made')),
      button('home', 'Back to the ring'),
    ],
  };
}

function slotPage(g: Game, name: string): Page {
  const s = g.state;
  const slot = slotOf(name);
  if (!slot) return wornPage(g);
  const id = s.equipment[slot.id];
  const speed = id ? ITEMS[id].equip?.attackSpeedSec : undefined;
  const runes = s.refinement[slot.id];
  const spare = shelf(s, slot.id).length;
  return {
    title: id ? itemName(id) : `No ${slot.id}`, sub: `${slot.name}, worn`,
    text: id ? [plain(ITEMS[id].description), `${dot(list(gearModifiers(s, slot.id, id)))}${speed ? ` Attack speed ${speed}s.` : ''}`] : ['Nothing in this slot.'],
    notes: runes > 0 ? [`+${Math.round(runes * REFINE_BONUS_PER_LEVEL * 100)}% from runes, already in the numbers above.`] : [],
    buttons: [
      ...(id ? [button(`off:${slot.id}`, 'Take it off')] : []),
      button(`shelf:${slot.id}:0`, 'What else you hold for it', spare ? many(spare, 'kind', 'kinds') : 'Nothing', spare > 0),
      button(`runes:${slot.id}`, `Its runes, +${runes}`),
      ...(id ? [button(`natal:${slot.id}:0:${id}`, isNatal(s, id) ? 'Your natal treasure' : 'Bind it as a natal treasure')] : []),
      button('worn', 'Back'),
    ],
  };
}

const BETTER_SHOWN = 4;

/** Gear in the ring that would only raise their numbers, the finest grade held of each tried on (the website's "Better than what you wear"). */
function betterPage(g: Game): Page {
  const s = g.state;
  const now = statRowsNow(s);
  const found = [...groups(s).values()]
    .flatMap((held) => held.filter((id) => ITEMS[id].equip && s.player.realm >= ITEMS[id].equip!.realmReq).slice(-1))
    .map((id) => ({ id, changes: finalStatChanges(s, id, now) }))
    .filter((x) => x.changes.length > 0 && x.changes.every((c) => c.after > c.before === c.higherIsBetter))
    .sort((a, b) => b.changes.length - a.changes.length || ITEMS[b.id].sellPrice - ITEMS[a.id].sellPrice)
    .slice(0, BETTER_SHOWN);
  return {
    title: 'Better than what you wear', sub: '', text: found.length ? [] : ['Nothing you hold would only raise your numbers.'], notes: [],
    buttons: [...found.map((x) => button(`one:Gear:0:${x.id}`, itemName(x.id), `Raises ${x.changes.slice(0, 2).map((c) => c.label).join(', ')}`)), button('worn', 'Back')],
  };
}

function runesPage(g: Game, name: string): Page {
  const s = g.state;
  const slot = slotOf(name);
  if (!slot) return wornPage(g);
  const level = s.refinement[slot.id];
  const page: Page = {
    title: `Runes of your ${slot.id}`, sub: `+${level}`, text: [`Each rune adds ${pct(REFINE_BONUS_PER_LEVEL)} to everything the item in this slot gives. They stay with the slot when you change what is in it.`], notes: [],
    buttons: [button(`slot:${slot.id}`, 'Back')],
  };
  if (level >= MAX_REFINEMENT) {
    page.notes.push('The runes are complete.');
    return page;
  }
  const cost = daoRefineCost(s, level);
  const check = canRefine(g, slot.id);
  page.notes.push(`+${level} to +${level + 1}: ${pct(refineChance(g, slot.id))} chance, for ${refiningStones(cost.refiningStones)} and ${stones(cost.stones)}, spent either way.${level >= REFINE_DROP_FROM ? ' Failure drops a level.' : ''}`);
  page.buttons.unshift(button(`refine:${level}:${slot.id}`, 'Refine the runes', check.ok ? '' : dot(check.reason ?? ''), check.ok));
  return page;
}

// ---- Natal treasures

function natalPage(g: Game, at: At): Page {
  const s = g.state;
  const id = at.item;
  const slot = Object.hasOwn(ITEMS, id) ? ITEMS[id].equip?.slot : undefined;
  if (!slot || (!isNatal(s, id) && bindBlocker(s, id))) return onePage(g, at);
  const { bound, open, more } = bondsSummary(s);
  const names = more.map((r) => `${REALMS[r].name} trial`);
  const notes = [`Natal treasures bound: ${bound} of ${open}. ${names.length ? `Passing the ${names.join(' and the ')} each lets you bind one more.` : 'Your soul holds as many as it ever can.'}`];
  const back = has(s, id) ? button(`one:${tail(at)}`, 'Back') : button(`slot:${slot}`, 'Back');
  if (!isNatal(s, id)) {
    const other = bonds(s)[bondToFill(s, id)].itemId;
    return {
      title: itemName(id), sub: 'A natal treasure', text: [`Bind ${itemName(id)} to your soul as your natal treasure? It will grow with you as you temper it.${other ? ` ${ITEMS[other] ? itemName(other) : 'The one bound before'} stops being your natal treasure, and what it had grown is lost.` : ''}`], notes,
      buttons: [button(`bind:${tail(at)}`, 'Bind it'), back],
    };
  }
  const bond = bondIndex(s, id);
  const full = fullyTempered(s, bond);
  const why = temperBlocker(s, bond);
  const cost = full ? null : temperCost(s, bond);
  return {
    title: itemName(id), sub: 'Your natal treasure', text: [`Tempered to ${realmTitle(bonds(s)[bond].realm)}.${full ? ' Tempered as far as any treasure can be.' : ''}`], notes,
    buttons: [
      ...(cost ? [button(`temper:${cost.realm}:${tail(at)}`, `Temper it to ${realmTitle(cost.realm)}`, why ?? `Costs ${stones(cost.stones)} and ${refiningStones(cost.refiningStones)}`, !why)] : []),
      button(`loosen:${bond}:${id}`, 'Release the bond'), back,
    ],
  };
}

/** Asked before a bond is let go: what it had grown does not come back. */
function loosenPage(g: Game, bond: number, id: string): Page {
  const s = g.state;
  const held = bonds(s)[bond];
  if (!held?.itemId || held.itemId !== id) return wornPage(g);
  const name = ITEMS[id] ? itemName(id) : 'A treasure that is no longer made';
  const lost = lostBonds(s).some((l) => l.bond === bond);
  return {
    title: 'Release the bond', sub: name,
    text: [
      ...(lost ? [`${name}, your natal treasure tempered to ${realmTitle(held.realm)}, is no longer with you. The bond still holds: come by the same one again and it is your natal treasure as before, with all it has grown.`] : []),
      `Loosen ${name} from your soul? It stops being a natal treasure, and what it has grown is lost${lost ? ', even if you find it again' : ''}.`,
    ],
    notes: [], buttons: [button('worn', 'Keep the bond'), button(`free:${bond}:${id}`, 'Let it go')],
  };
}

// ---- Sets kept, and changed into with one press (the website's Sets, ui/GearSets.tsx). Reached from here and from the page of
// arts (doorArts.ts), which gives its own way back. A set is named by its place in the list and by what it holds, so a button
// made before the list changed never wears, writes over or forgets another one.

const setMark = (set: GearSet): string => short(JSON.stringify({ ...set, parts: null }));
const setId = (s: GameState, i: number): string => `${i}:${setMark(s.gearSets[i])}`;
const setAt = (s: GameState, i: string, mark: string): number | null => (/^\d$/.test(i) && s.gearSets[Number(i)] && setMark(s.gearSets[Number(i)]) === mark ? Number(i) : null);
const isPart = (t: string): t is keyof GearSet['parts'] => Object.hasOwn(ALL_PARTS, t);

/** The way to the sets, on a page of what they wear or fight with. */
export function setsButton(s: GameState): Button {
  const worn = s.gearSets.findIndex((_, i) => gearSetWorn(s, i));
  return button('sets', 'Sets you keep', worn >= 0 ? `You are in ${plain(s.gearSets[worn].name)}` : s.gearSets.length ? many(s.gearSets.length, 'set', 'sets') : 'Keep what you have on, to change into later');
}

/** A press of the sets' own, or null when the button is not one of theirs. `back`: the button of the page they were opened from. */
export function setsPress(g: Game, id: string, back: string): Came | null {
  const s = g.state;
  const [verb, a = '', b = '', part = '', to = ''] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (verb === 'sets') return show(setsPage(g, back));
  if (verb === 'setNew') {
    // It names how many there were: pressed twice, it keeps one.
    if (a !== String(s.gearSets.length) || s.gearSets.length >= roomFor(GEAR_SETS_MAX)) return show(setsPage(g, back));
    const name = Array.from({ length: s.gearSets.length + 1 }, (_, i) => `Set ${i + 1}`).find((n) => !s.gearSets.some((x) => x.name === n)) ?? '';
    g.saveGearSet(s.gearSets.length, name);
    return show(setPage(g, s.gearSets.length - 1), `What you have on is kept as ${name}.`);
  }
  if (!['set', 'setWear', 'setParts', 'setPart', 'setOver', 'setWrite', 'setDrop', 'setForget'].includes(verb)) return null;
  const at = setAt(s, a, b);
  if (at === null) return show(setsPage(g, back));
  const name = plain(s.gearSets[at].name);
  if (verb === 'setWear' && !gearSetWorn(s, at)) return show(setPage(g, at), chronicled(g, () => g.wearGearSet(at)));
  if (verb === 'setParts') return show(partsPage(g, at));
  if (verb === 'setPart') {
    if (isPart(part) && (to === 'on' || to === 'off')) g.setGearSetPart(at, part, to === 'on');
    return show(partsPage(g, at));
  }
  if (verb === 'setOver') return show(sureSetPage(g, at, 'Write over it', `Keep what you have on now as ${name}? What it held before is forgotten.`, 'setWrite'));
  if (verb === 'setDrop') return show(sureSetPage(g, at, 'Forget it', `Forget ${name}? Nothing you own is lost, only the list of it.`, 'setForget'));
  if (verb === 'setWrite') {
    g.saveGearSet(at, s.gearSets[at].name);
    return show(setPage(g, at), `${name} now holds what you have on.`);
  }
  if (verb === 'setForget') {
    g.deleteGearSet(at);
    return show(setsPage(g, back), `${name} is forgotten.`);
  }
  return show(setPage(g, at));
}

function setsPage(g: Game, back: string): Page {
  const s = g.state;
  const most = roomFor(GEAR_SETS_MAX);
  return {
    title: 'Sets you keep', sub: `${s.gearSets.length} of ${most}`, text: ['Keep what you have on as a set, and change into it later with one press. Each set can change all of it, or only what you choose.'], notes: [],
    buttons: [
      ...s.gearSets.map((set, i) => {
        const missing = gearSetMissing(s, i).length;
        return button(`set:${setId(s, i)}`, plain(set.name), [gearSetWorn(s, i) ? 'You are in it now' : setPath(s, i), ...(missing ? [`${missing} missing`] : [])].filter(Boolean).join('. '));
      }),
      ...(s.gearSets.length < most ? [button(`setNew:${s.gearSets.length}`, 'Keep what you have on as a new set')] : []),
      button(back, 'Back'),
    ],
  };
}

/** The path a set is for, when it changes anything that belongs to a path. */
function setPath(s: GameState, i: number): string {
  const on = s.gearSets[i].parts ?? ALL_PARTS;
  return on.gear || on.belt ? gearSetPath(s, i) : '';
}

/** What a set changes, a line a part. */
function setHolds(s: GameState, set: GearSet): string[] {
  const on = set.parts ?? ALL_PARTS;
  const names = (all: (string | null | undefined)[]): string => all.filter(Boolean).join(', ') || 'none';
  const itemOf = (id: string | null): string | null => (id && ITEMS[id] ? itemName(id) : id && 'a thing that is no longer made');
  const beast = (uid: number | null): string | null => {
    const b = uid === null ? null : findBeast(s, uid);
    return b ? (BEAST_BY_ID[b.species]?.name ?? 'A beast') : null;
  };
  const treasure = (uid: number | null): string | null => {
    const t = uid === null ? null : findTreasure(s, uid);
    return t ? treasureDef(t).name : null;
  };
  return [
    ...(on.gear ? [`Gear: ${names(SLOTS.map((x) => itemOf(set.gear[x.id])))}`] : []),
    ...(on.belt ? [`Arts: ${names(set.belt.map((id) => id && (TECHNIQUES[id]?.name ?? 'an art you have lost')))}`] : []),
    ...(on.beasts && set.beasts ? [`Beasts: ${names(set.beasts.map(beast))}`] : []),
    ...(on.treasures && set.treasures ? [`Treasures: ${names(set.treasures.map(treasure))}`] : []),
    ...(on.title ? [`Title: ${(set.title && titleName(set.title, s.player.gender)) || 'none'}`] : []),
    ...(on.friends ? [`Friends’ bonuses: ${names(set.friends.map((id) => COMPANION_BY_ID[id]?.name))}`] : []),
    ...(on.daos && set.daos ? [`Dao abilities: ${names([...set.daos.combat, ...set.daos.utility].map((id) => id && DAOS[id]?.name))}`] : []),
    ...(on.formation && set.formation ? [`Formation: ${names(set.formation.map(itemOf))}`] : []),
  ].map(plain);
}

function setPage(g: Game, i: number): Page {
  const s = g.state;
  const set = s.gearSets[i];
  const worn = gearSetWorn(s, i);
  const missing = gearSetMissing(s, i);
  const off = worn ? [] : setTakesOff(s, set);
  const id = setId(s, i);
  const holds = setHolds(s, set);
  return {
    title: plain(set.name), sub: worn ? 'You are in it now' : setPath(s, i), text: holds.length ? holds : ['It changes nothing now.'],
    notes: [...(missing.length ? [`You no longer have: ${missing.join(', ')}.`] : []), ...(off.length ? [`Changing into it takes off: ${off.join(', ')}.`] : [])].map(plain),
    buttons: [
      button(`setWear:${id}`, 'Change into it', worn ? 'You are in it now' : '', !worn),
      button(`setParts:${id}`, 'Choose what it changes', `${PART_NAMES.filter(([p]) => (set.parts ?? ALL_PARTS)[p]).length} of ${PART_NAMES.length} kinds`),
      button(`setOver:${id}`, 'Write over it with what you have on now'),
      button(`setDrop:${id}`, 'Forget it'),
      button('sets', 'Back'),
    ],
  };
}

function partsPage(g: Game, i: number): Page {
  const s = g.state;
  const on = s.gearSets[i].parts ?? ALL_PARTS;
  const id = setId(s, i);
  return {
    title: plain(s.gearSets[i].name), sub: 'What it changes', text: ['What it does not change is left as you have it.'], notes: [],
    buttons: [...PART_NAMES.map(([part, name]) => button(`setPart:${id}:${part}:${on[part] ? 'off' : 'on'}`, `${name}: ${on[part] ? 'changed' : 'left alone'}`)), button(`set:${id}`, 'Back')],
  };
}

const sureSetPage = (g: Game, i: number, yes: string, ask: string, verb: string): Page => ({
  title: plain(g.state.gearSets[i].name), sub: '', text: [ask], notes: [], buttons: [button(`set:${setId(g.state, i)}`, 'Keep it as it is'), button(`${verb}:${setId(g.state, i)}`, yes)],
});
