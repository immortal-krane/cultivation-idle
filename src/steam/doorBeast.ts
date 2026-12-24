// Spirit beasts: who walks beside them, what each one is, feeding, evolving, what is in its blood, the hunt, the breeding pen
// and the layouts of the pack. The website's Beast Taming panel (ui/pages/M6Panels.tsx) as pages. Every rule, gain and
// refusal is the engine's (engine/systems/beasts.ts, races.ts), and every press is that panel's button. Eggs are settled at
// a beast yard (placeExtras.ts) and the pen is built in their home (doorHome.ts): this page only points there.
//
// A press that cannot be taken back names what it was offered for (the beasts, the count held), so one pressed again on a
// page already old does nothing.
import { companionSlotsFor, ROOMS } from '../data/abode';
import {
  BEAST_BY_ID, BEAST_GIFT_BY_ID, beastXpForLevel, BIND_BONUS, BIND_XP_SHARE, BRED_HATCH_MULT, CROSS_SHARE, CROSS_TAMING_LEVEL, EVOLUTIONS, EVOLVE_CORES, EVOLVE_LEVEL, EVOLVE_PURITY, evolveCore, FEED_PURITY_CAP, growthStage, HUNT_KILL_SEC, LIKED_DISH, MAX_BOUND, PAIR_EGG_SEC,
  PAIR_MIN_LEVEL, PURITY_BONUS, PURITY_MAX,
} from '../data/beasts';
import { PASTIME_BY_ID } from '../data/circle';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { RACE_NUMBERS, raceOf } from '../data/races';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { BeastInstance, BeastLayout, GameState } from '../engine/state';
import { roomLevel } from '../engine/systems/abode';
import {
  BEAST_LAYOUTS_MAX, beastKindName, beastLayoutInUse, beastLayoutMissing, beastLayouts, beastLevel, beastLevelCap, beastModifiers, beastName, beastPurity, bindBlocker, bindCandidates, bindIntoBlocker, bindPlan, bindTarget, breedPreview, canEvolve, canMoveBeast, companionPower,
  companionSlotCount, evolveNeeds, feelingOf, feelingWhy, findBeast, foodsToLevel, huntBlocker, inPair, isCross, isEvolved, pairBlocker, waitingEggLine,
} from '../engine/systems/beasts';
import { pastimesFor } from '../engine/systems/circle';
import { waitSpeed } from '../engine/systems/daoAbilities';
import { bindStakes, evolveStakes } from '../engine/systems/foundationsBodySoulBeast';
import { itemCount } from '../engine/systems/inventory';
import { beastKey } from '../engine/systems/natures';
import { favouritesFirst, isFavourite } from '../engine/systems/presets';
import { packmateBlocker, packMoveOf, packMoveText, packStep } from '../engine/systems/races';
import { skillLevel } from '../engine/systems/skills';
import { isUnlocked } from '../engine/systems/tutorial';
import { foodsFor } from '../ui/beastFood';
import { about, describeModifier, duration, pct } from '../ui/format';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const TITLE = 'Your beasts';
const back = (to = 'home', label = 'Back'): Button => button(to, label);
const some = (n: number, one: string, many = `${one}s`): string => `${amount(n)} ${n === 1 ? one : many}`;
/** A number out of a button's id, or -1. */
const whole = (t: string | undefined): number => (/^\d{1,9}$/.test(t ?? '') ? Number(t) : -1);
const beastOf = (s: GameState, t: string | undefined): BeastInstance | undefined => (whole(t) < 0 ? undefined : findBeast(s, whole(t)));
/** The page they asked for of a long list, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string): { rows: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.max(0, Math.min(n, last));
  return { rows: all.slice(at * LONG, (at + 1) * LONG), more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

/** Its name, with its number: two of a kind are told apart by it. */
const called = (b: BeastInstance): string => `${plain(beastName(b)) || BEAST_BY_ID[b.species].name} #${b.uid}`;
const besideThem = (s: GameState, uid: number): boolean => s.beasts.companions.slice(0, companionSlotCount(s)).includes(uid);
const whereIs = (s: GameState, b: BeastInstance): string => (besideThem(s, b.uid) ? 'at your side' : inPair(s, b.uid) ? 'breeding in the pen' : b.hunt ? 'out hunting' : 'in the pen');
const stands = (s: GameState, b: BeastInstance): string => `Level ${beastLevel(s, b)}, ${whereIs(s, b)}. ${feelingOf(b).name}`;
/** Their own order, the starred first, as the website lists them. */
const ordered = (s: GameState): BeastInstance[] => favouritesFirst(s, s.beasts.owned, (b) => `beast:${b.uid}`);

/** Why there is nothing here for them yet, or null. */
function closed(s: GameState): string[] | null {
  if (!isUnlocked(s, 'abode')) return [`${UNLOCK_BY_KEY.abode.requirement} before you have a home to keep a beast in.`];
  const egg = waitingEggLine(s);
  if (!isUnlocked(s, 'skill:beastTaming')) return [`${UNLOCK_BY_KEY['skill:beastTaming'].requirement} before you can tame a beast.`, ...(egg ? [plain(egg)] : [])];
  if (roomLevel(s, 'beastPen') === 0) return [`Build a ${ROOMS.find((r) => r.id === 'beastPen')!.name} in your home to hatch eggs and keep companions. Eggs drop rarely from spirit beasts.`, ...(egg ? [plain(egg)] : [])];
  return null;
}

export function beastHome(g: Game): Page {
  const s = g.state;
  const why = closed(s);
  if (why) return { title: TITLE, sub: '', text: [], notes: why, buttons: [] };
  const all = s.beasts.owned;
  const slots = companionSlotCount(s);
  const ready = all.filter((b) => canEvolve(s, b));
  const penFor = [1, 2, 3, 4, 5].find((l) => companionSlotsFor(l) > companionSlotsFor(roomLevel(s, 'beastPen')));
  const pair = s.beasts.pair;
  return {
    title: TITLE, sub: all.length ? some(all.length, 'beast') : '', text: [],
    notes: [
      all.length ? 'Those at your side lend you their strength, fight beside you and grow from your kills.' : 'No beasts yet. Hatch an egg to raise your first companion.',
      `Eggs are settled in a nest at a beast yard.${penFor ? ` Another place at your side opens with a level ${penFor} pen.` : ''}`,
    ],
    buttons: !all.length ? [] : [
      ...Array.from({ length: slots }, (_, i) => {
        const b = s.beasts.companions[i] === null ? undefined : findBeast(s, s.beasts.companions[i]!);
        return button(`slot:${i}:0`, b ? `At your side: ${called(b)}` : 'A free place at your side', b ? `Level ${beastLevel(s, b)}. ${feelingOf(b).name}` : 'Choose who walks with you');
      }),
      ...ready.slice(0, 2).map((b) => button(`evolve:${b.uid}`, `${called(b)} can evolve`, `Into the ${EVOLUTIONS[b.species].name}`)),
      button('list:0', 'All your beasts', some(all.length, 'beast')),
      button('pen', 'The breeding pen', pair ? (pair.egg ? 'An egg waits for a free nest' : 'A pair is in it') : 'Empty'),
      button('layouts', 'Layouts of the pack', beastLayouts(s).length ? `${beastLayouts(s).length} of ${BEAST_LAYOUTS_MAX} kept` : 'Keep who stands where, and call it again'),
    ],
  };
}

export function beastPress(g: Game, id: string): Came {
  const s = g.state;
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (closed(s)) return show(beastHome(g));
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press).replace(/✦ ?/g, '');
    return show(page(), toast);
  };
  const [verb, a = '', b = '', c = '', d = ''] = id.split(':');
  if (verb === 'list') return show(listPage(g, whole(a)));
  if (verb === 'slot' || verb === 'side') {
    const slot = whole(a);
    if (slot < 0 || slot >= companionSlotCount(s)) return show(beastHome(g));
    if (verb === 'slot') return show(slotPage(g, slot, whole(b)));
    // The website lists only those free to come: the engine would move one from another place at their side.
    const one = beastOf(s, b);
    return one && !s.beasts.companions.includes(one.uid) && !inPair(s, one.uid) ? pressed(() => g.setCompanion(slot, one.uid), () => beastPage(g, one)) : show(slotPage(g, slot, 0));
  }
  if (verb === 'layouts' || verb === 'layout' || verb === 'keep' || verb === 'lay' || verb === 'over' || verb === 'saved' || verb === 'forget' || verb === 'forgot') return layoutPress(g, verb, whole(a), whole(b), show, pressed);
  if (verb === 'pen' || verb === 'mates' || verb === 'pairing' || verb === 'paired' || verb === 'swap' || verb === 'part' || verb === 'parted') return penPress(g, verb, a, b, show, pressed);
  const beast = beastOf(s, a);
  if (!beast) return show(verb === 'home' ? beastHome(g) : listPage(g, 0));
  const uid = beast.uid;
  const its = (): Page => (findBeast(s, uid) ? beastPage(g, beast) : listPage(g, 0));
  switch (verb) {
    case 'along': return show(alongPage(g, beast));
    case 'rest': {
      const slot = s.beasts.companions.indexOf(uid);
      return slot >= 0 ? pressed(() => g.setCompanion(slot, null), its) : show(its());
    }
    case 'hunt': return !beast.hunt && !huntBlocker(s, uid) ? pressed(() => g.setBeastHunting(uid, true), its) : show(its());
    case 'call': return beast.hunt ? pressed(() => g.setBeastHunting(uid, false), its) : show(its());
    case 'foods': return show(foodsPage(g, beast, whole(b)));
    case 'food': return show(edible(s, beast, b) ? foodPage(g, beast, b) : foodsPage(g, beast, 0));
    case 'feed': {
      const had = edible(s, beast, b) ? itemCount(s, b) : 0;
      const n = whole(c);
      if (n < 1 || n > had || whole(d) !== had) return show(had ? foodPage(g, beast, b) : foodsPage(g, beast, 0));
      const told = chronicled(g, () => g.feedBeast(uid, b, n));
      const ate = had - itemCount(s, b);
      return show(itemCount(s, b) ? foodPage(g, beast, b) : foodsPage(g, beast, 0), [...(ate ? [`${called(beast)} eats ${amount(ate)} ${itemName(b)}.`] : []), ...(told ? [told] : [])].join('\n'));
    }
    case 'evolve': return show(evolveNeeds(s, beast).length ? evolvePage(g, beast) : its());
    case 'evolved': return canEvolve(s, beast) ? pressed(() => g.evolveBeast(uid), its) : show(its());
    case 'blood': return show(bloodPage(g, beast));
    case 'bind': return show(spare(s, beast) ? bindPage(g, beast, whole(b)) : bloodPage(g, beast));
    case 'binding': case 'bound': {
      const into = beastOf(s, b);
      if (!spare(s, beast) || !into || !bindPlan(s, uid, into.uid)) return show(spare(s, beast) ? bindPage(g, beast, 0) : bloodPage(g, beast));
      if (verb === 'binding') return show(bindingPage(g, beast, into));
      return pressed(() => g.bindBeast(uid, into.uid), () => (findBeast(s, uid) ? bindPage(g, beast, 0) : beastPage(g, into)));
    }
    case 'pack': return show(raceOf(s).id === 'beastkin' ? packPage(g, beast) : its());
    case 'packed': return raceOf(s).id === 'beastkin' && !packmateBlocker(s, beast) ? pressed(() => g.setPackmate(uid), () => packPage(g, beast)) : show(its());
    case 'fun': return show(funPage(g, beast));
    case 'play': return Object.hasOwn(PASTIME_BY_ID, b) ? pressed(() => g.spendIdleHour(beastKey(uid), b), () => funPage(g, beast)) : show(funPage(g, beast));
    case 'more': return show(morePage(g, beast));
    case 'star': if ((b === 'on') !== isFavourite(s, `beast:${uid}`)) g.toggleFavourite(`beast:${uid}`); return show(morePage(g, beast));
    case 'move': if (b === 'up' || b === 'down') g.moveBeast(uid, b === 'up' ? -1 : 1); return show(morePage(g, beast));
    case 'unname': return show(beast.nick ? unnamePage(beast) : morePage(g, beast));
    case 'unnamed': return beast.nick ? pressed(() => g.renameBeast(uid, ''), () => morePage(g, beast)) : show(morePage(g, beast));
    case 'release': return show(releasePage(g, beast));
    case 'released': return pressed(() => g.releaseBeast(uid), () => (s.beasts.owned.length ? listPage(g, 0) : beastHome(g)));
    default: return show(its());
  }
}

type Show = (page: Page, toast?: string) => Came;
type Pressed = (press: () => void, page: () => Page) => Came;

// ---- Who walks beside them

function listPage(g: Game, n: number): Page {
  const s = g.state;
  if (!s.beasts.owned.length) return beastHome(g);
  const { rows, more } = turn(ordered(s), n, (p) => `list:${p}`);
  return { title: 'All your beasts', sub: some(s.beasts.owned.length, 'beast'), text: [], notes: [`None can grow past your Beast Taming level (${beastLevelCap(s)}).`], buttons: [...rows.map((b) => button(`beast:${b.uid}`, called(b), stands(s, b))), ...more, back()] };
}

function slotPage(g: Game, slot: number, n: number): Page {
  const s = g.state;
  const uid = s.beasts.companions[slot];
  const now = uid === null ? undefined : findBeast(s, uid);
  const free = ordered(s).filter((b) => !s.beasts.companions.includes(b.uid) && !inPair(s, b.uid));
  const { rows, more } = turn(free, n, (p) => `slot:${slot}:${p}`);
  return {
    title: now ? called(now) : 'A free place at your side', sub: now ? 'At your side' : '', text: free.length ? [now ? 'Choose another to take its place, or let it rest.' : 'Choose who walks with you.'] : [],
    notes: [...(now ? [`It strikes for ${pct(companionPower(s, now), 0)} of your attack.`] : []), ...(free.length ? [] : ['No other beast is free to come.'])],
    buttons: [...(now ? [button(`beast:${now.uid}`, 'See to it')] : []), ...rows.map((b) => button(`side:${slot}:${b.uid}`, now ? `Bring ${called(b)} instead` : called(b), stands(s, b))), ...more, back()],
  };
}

/** A place for this one at their side: whose it would take. */
function alongPage(g: Game, b: BeastInstance): Page {
  const s = g.state;
  if (s.beasts.companions.includes(b.uid) || inPair(s, b.uid)) return beastPage(g, b);
  return {
    title: `Take ${called(b)} with you`, sub: '', text: ['Whose place does it take?'], notes: b.hunt ? ['It comes back from the hunt.'] : [],
    buttons: [...Array.from({ length: companionSlotCount(s) }, (_, i) => {
      const other = s.beasts.companions[i] === null ? undefined : findBeast(s, s.beasts.companions[i]!);
      return button(`side:${i}:${b.uid}`, other ? called(other) : 'A free place', other ? `${stands(s, other)}. It goes back to the pen` : '');
    }), back(`beast:${b.uid}`, 'Not now')],
  };
}

// ---- One beast

function beastPage(g: Game, b: BeastInstance): Page {
  const s = g.state;
  const level = beastLevel(s, b);
  const cap = beastLevelCap(s);
  const from = beastXpForLevel(level);
  const feeling = feelingOf(b);
  const beside = s.beasts.companions.indexOf(b.uid) >= 0;
  const breeding = inPair(s, b.uid);
  const free = s.beasts.companions.slice(0, companionSlotCount(s)).findIndex((x) => x === null);
  const noHunt = b.hunt ? null : huntBlocker(s, b.uid);
  const needs = evolveNeeds(s, b);
  const liked = LIKED_DISH[b.species];
  const u = b.uid;
  return {
    title: called(b), sub: `${b.nick ? `${beastKindName(b)}. ` : ''}${growthStage(level)}, ${whereIs(s, b)}`, text: [(isEvolved(b) ? EVOLUTIONS[b.species]?.line : null) ?? BEAST_BY_ID[b.species].description],
    notes: [
      level >= cap ? `Level ${level}, as far as your Beast Taming takes it.` : `Level ${level} of ${cap}. ${amount(Math.floor(b.xp - from))} of ${amount(beastXpForLevel(level + 1) - from)} experience to the next.`,
      `At your side it gives ${beastModifiers(s, b).map((m) => describeModifier(m.key, m.value)).join(', ')}, and strikes for ${pct(companionPower(s, b), 0)} of your attack.`,
      `${feeling.name}${feeling.mult !== 1 ? ` (${feeling.mult > 1 ? '+' : '-'}${Math.round(Math.abs(feeling.mult - 1) * 100)}% to what it gives and strikes)` : ''}. ${plain(feelingWhy(s, b))}`,
      ...(b.hunt ? [`It brings down about ${Math.round(3600 / HUNT_KILL_SEC)} an hour, nothing above its own grade.`] : []),
      ...(b.brought?.length ? [`Brought home lately: ${b.brought.join(', ')}.`] : []),
    ],
    buttons: [
      button(`foods:${u}:0`, 'Feed it', liked && Object.hasOwn(ITEMS, liked) ? `It likes ${itemName(liked)} best` : ''),
      ...(beside ? [button(`rest:${u}`, 'Let it rest', 'Back to the pen')] : [button(free >= 0 ? `side:${free}:${u}` : `along:${u}`, 'Take it with you', breeding ? 'It is breeding. Part the pair first' : free >= 0 ? 'It fights beside you' : 'Another gives up its place', !breeding)]),
      ...(b.hunt ? [button(`call:${u}`, 'Call it back from the hunt')] : beside ? [] : [button(`hunt:${u}`, 'Send it hunting', noHunt ?? 'It brings home plain materials, even while you are away', !noHunt)]),
      ...(needs.length ? [button(`evolve:${u}`, 'Evolving', canEvolve(s, b) ? 'It is ready' : `Into the ${EVOLUTIONS[b.species].name}. ${needs.filter((n) => n.met).length} of ${needs.length} met`)] : []),
      button(`blood:${u}`, 'What is in its blood', `Purity ${Math.floor(beastPurity(b))} of ${PURITY_MAX}`),
      ...(raceOf(s).id === 'beastkin' ? [button(`pack:${u}`, s.raceLife.packmate === u ? 'Your packmate' : 'Make it your packmate')] : []),
      button(`fun:${u}`, 'For the fun of it'),
      button(`more:${u}`, 'Its place in the list, and letting it go'),
      button('list:0', 'All your beasts'), back(),
    ],
  };
}

/** Something it would eat, that they hold. The id is outside text. */
const edible = (s: GameState, b: BeastInstance, item: string): boolean => Object.hasOwn(ITEMS, item) && foodsFor(s, b).foods.includes(item);

function foodsPage(g: Game, b: BeastInstance, n: number): Page {
  const s = g.state;
  const { capped, liked, foods, each, purity } = foodsFor(s, b);
  const { rows, more } = turn(foods, n, (p) => `foods:${b.uid}:${p}`);
  return {
    title: `Feed ${called(b)}`, sub: stands(s, b), text: [],
    notes: [
      ...(foods.length ? [] : ['You hold nothing it would eat. Mix some feed at a beast yard.']),
      ...(capped ? [`At your taming limit (${beastLevelCap(s)}) it grows no more. A beast core still raises its blood purity, up to ${FEED_PURITY_CAP}. Any other food only warms it.`] : []),
    ],
    buttons: [...rows.map((i) => button(`food:${b.uid}:${i}`, `${itemName(i)} (you hold ${amount(itemCount(s, i))})`, `${i === liked ? 'Its favourite. ' : ''}${capped ? (purity(i) > 0 ? `+${purity(i)} purity each` : 'Only warms it') : `${amount(Math.round(each(i)))} experience each${purity(i) > 0 ? `, and +${purity(i)} purity` : ''}`}`)), ...more, back(`beast:${b.uid}`)],
  };
}

function foodPage(g: Game, b: BeastInstance, item: string): Page {
  const s = g.state;
  const { capped, purity } = foodsFor(s, b);
  const have = itemCount(s, item);
  const level = beastLevel(s, b);
  const cap = beastLevelCap(s);
  const toNext = foodsToLevel(s, b.uid, item, level + 1);
  // The website's own amounts, each no more than they hold, and one alone.
  const wants: [string, number][] = [
    ['one', 1],
    ...(capped ? (purity(item) > 0 ? [['enough for the purity feeding can reach', Math.ceil((FEED_PURITY_CAP - beastPurity(b)) / purity(item))] as [string, number]] : []) : ([[`enough for level ${level + 1}`, toNext], [`enough for level ${cap}, your taming limit`, foodsToLevel(s, b.uid, item, cap)]] as [string, number][])),
    ['all you hold', have],
  ];
  const seen = new Set<number>();
  const amounts = wants.filter(([, n]) => n >= 1 && n <= have && !seen.has(n) && seen.add(n));
  return {
    title: itemName(item), sub: `For ${called(b)}, level ${level}`, text: [ITEMS[item].description],
    notes: [
      `You hold ${amount(have)}. Its blood purity is ${Math.floor(beastPurity(b))}.`,
      ...(!capped && toNext > have ? [`${amount(toNext)} would reach the next level.`] : []),
      'What it has no use for, it leaves.',
    ],
    buttons: [...amounts.map(([why, n]) => button(`feed:${b.uid}:${item}:${n}:${have}`, `Feed it ${amount(n)}`, why === 'one' ? '' : why.charAt(0).toUpperCase() + why.slice(1))), button(`foods:${b.uid}:0`, 'Other food'), back(`beast:${b.uid}`)],
  };
}

function evolvePage(g: Game, b: BeastInstance): Page {
  const s = g.state;
  const evo = EVOLUTIONS[b.species];
  const ready = canEvolve(s, b);
  const needs = evolveNeeds(s, b);
  const core = evolveCore(BEAST_BY_ID[b.species].tamingLevel);
  return {
    title: `Into the ${evo.name}`, sub: called(b), text: ready ? [`Evolve it? It takes ${EVOLVE_CORES} ${itemName(core)}, and the change is for good.`] : [`It evolves at level ${EVOLVE_LEVEL} and blood purity ${EVOLVE_PURITY}. Beast cores fed to it raise its purity.`],
    notes: ready ? evolveStakes(s, b.uid).map(plain) : needs.map((n) => `${n.met ? 'Met' : 'Still to meet'}: ${n.label}.`),
    buttons: [...(ready ? [button(`evolved:${b.uid}`, 'Evolve it')] : []), back(`beast:${b.uid}`, ready ? 'Not now' : 'Back')],
  };
}

// ---- Its blood, and binding a spare

/** One the website offers to bind: neither at their side nor in the pen, with another of its kind to go into. */
const spare = (s: GameState, b: BeastInstance): boolean => !s.beasts.companions.includes(b.uid) && !inPair(s, b.uid) && !!bindTarget(s, b.uid);

function bloodPage(g: Game, b: BeastInstance): Page {
  const s = g.state;
  const gift = b.gift && Object.hasOwn(BEAST_GIFT_BY_ID, b.gift) ? BEAST_GIFT_BY_ID[b.gift] : null;
  const cross = b.cross && Object.hasOwn(BEAST_BY_ID, b.cross) ? BEAST_BY_ID[b.cross] : null;
  const bound = b.bound ?? 0;
  const why = bindBlocker(s, b.uid);
  return {
    title: 'What is in its blood', sub: called(b), text: [],
    notes: [
      `Purity ${Math.floor(beastPurity(b))} of ${PURITY_MAX}: +${Math.round((PURITY_BONUS * beastPurity(b) * 100) / PURITY_MAX)}% to what it gives. Beast cores raise it, up to ${FEED_PURITY_CAP}.`,
      ...(gift ? [`A gift of its own: ${gift.name}. ${gift.description}`] : []),
      ...(cross ? [`${cross.name} blood, adding ${cross.perLevel.map((m) => describeModifier(m.key, Math.round(m.value * CROSS_SHARE * beastLevel(s, b) * 100) / 100)).join(', ')} at its level, before purity. Its own young breed as its kind.`] : []),
      `${bound} of ${MAX_BOUND} of its kind bound into it${bound ? `: +${Math.round(BIND_BONUS * Math.min(MAX_BOUND, bound) * 100)}% to everything` : ''}.`,
    ],
    buttons: [...(spare(s, b) ? [button(`bind:${b.uid}:0`, 'Bind it into another of its kind', why ?? 'It is given up for good, to make the other stronger', !why)] : []), back(`beast:${b.uid}`)],
  };
}

function bindPage(g: Game, b: BeastInstance, n: number): Page {
  const s = g.state;
  const { rows, more } = turn(bindCandidates(s, b.uid), n, (p) => `bind:${b.uid}:${p}`);
  return {
    title: `Bind ${called(b)}`, sub: 'Into which one?', text: [`Each one bound in makes a beast ${pct(BIND_BONUS)} stronger for good, and it takes ${pct(BIND_XP_SHARE)} of the spare's experience.`], notes: rows.length ? [] : [bindBlocker(s, b.uid) ?? 'No other of its kind has room.'],
    buttons: [...rows.map((x) => button(`binding:${b.uid}:${x.uid}`, called(x), `Level ${beastLevel(s, x)}, ${whereIs(s, x)}. ${x.bound ?? 0} of ${MAX_BOUND} bound in`)), ...more, back(`beast:${b.uid}`, 'Keep both')],
  };
}

function bindingPage(g: Game, b: BeastInstance, into: BeastInstance): Page {
  const s = g.state;
  const plan = bindPlan(s, b.uid, into.uid)!;
  const why = bindIntoBlocker(s, b.uid, into.uid);
  return {
    title: `Bind ${called(b)}`, sub: `Into ${called(into)}`, text: [`${called(b)} is given up for good.`],
    notes: [
      `${called(into)}: ${plan.boundBefore} to ${plan.boundAfter} of ${MAX_BOUND} bound in, +${amount(Math.floor(plan.xpGain))} experience${plan.levelAfter > plan.levelBefore ? `, level ${plan.levelBefore} to ${plan.levelAfter}` : ''}.`,
      ...bindStakes(s, b.uid, into.uid).map(plain),
    ],
    buttons: [back(`beast:${b.uid}`, 'Keep both'), button(`bound:${b.uid}:${into.uid}`, 'Bind it', why ?? '', !why)],
  };
}

// ---- A packmate, an idle hour, and the rest

function packPage(g: Game, b: BeastInstance): Page {
  const s = g.state;
  const move = packMoveOf(b.species);
  const mine = s.raceLife.packmate === b.uid;
  const step = packStep(s);
  const why = mine ? null : packmateBlocker(s, b);
  return {
    title: mine ? 'Your packmate' : 'Make it your packmate', sub: called(b), text: [],
    notes: mine
      ? [step > 0 ? `In a fight it ${packMoveText(move, step)}.` : `${s.raceLife.bond} of ${RACE_NUMBERS.packSteps[0]} foes slain together before it learns its move.`]
      : [`Its move: it ${packMoveText(move, 1)}.`, ...(s.raceLife.packmate !== null && s.raceLife.bond > 0 ? [`Your bond of ${amount(s.raceLife.bond)} with the one before is lost, and this one starts from nothing.`] : [])],
    buttons: [...(mine ? [] : [button(`packed:${b.uid}`, 'Make it your packmate', why ?? '', !why)]), back(`beast:${b.uid}`, mine ? 'Back' : 'Not now')],
  };
}

function funPage(g: Game, b: BeastInstance): Page {
  const last = g.state.circle?.pastime?.[beastKey(b.uid)];
  return { title: 'For the fun of it', sub: called(b), text: last ? [plain(last)] : [], notes: ['It gives nothing, and nobody counts it.'], buttons: [...pastimesFor(beastKey(b.uid)).map((p) => button(`play:${b.uid}:${p.id}`, p.name)), back(`beast:${b.uid}`)] };
}

function morePage(g: Game, b: BeastInstance): Page {
  const s = g.state;
  const starred = isFavourite(s, `beast:${b.uid}`);
  return {
    title: called(b), sub: '', text: [], notes: [],
    buttons: [
      button(`star:${b.uid}:${starred ? 'off' : 'on'}`, starred ? 'Take its star away' : 'Star it', starred ? '' : 'It stays at the top of your list'),
      button(`move:${b.uid}:up`, 'Move it earlier in the list', '', canMoveBeast(s, b.uid, -1)), button(`move:${b.uid}:down`, 'Move it later in the list', '', canMoveBeast(s, b.uid, 1)),
      ...(b.nick ? [button(`unname:${b.uid}`, 'Call it by its kind again')] : []),
      button(`release:${b.uid}`, 'Release it into the wilds'), back(`beast:${b.uid}`),
    ],
  };
}
const unnamePage = (b: BeastInstance): Page => ({ title: called(b), sub: '', text: [`Drop the name you gave it? It is called ${beastKindName(b)} again.`], notes: [], buttons: [back(`more:${b.uid}`, 'Keep its name'), button(`unnamed:${b.uid}`, 'Drop the name')] });

function releasePage(g: Game, b: BeastInstance): Page {
  const s = g.state;
  const bound = b.bound ?? 0;
  const gift = b.gift && Object.hasOwn(BEAST_GIFT_BY_ID, b.gift) ? BEAST_GIFT_BY_ID[b.gift].name : null;
  return {
    title: `Release ${called(b)}?`, sub: `Level ${beastLevel(s, b)}, ${whereIs(s, b)}`, text: ['It goes back into the wilds. This cannot be undone.'],
    notes: [
      `Lost with it: its level, its blood purity of ${Math.floor(beastPurity(b))}${gift ? `, its ${gift}` : ''}${bound ? `, and the ${bound} bound into it` : ''}.`,
      ...(inPair(s, b.uid) ? [`Its pair is parted, and ${s.beasts.pair?.egg ? 'the egg waiting for a nest is lost' : 'what they have done toward the next egg is lost'}.`] : []),
      ...(s.raceLife.packmate === b.uid ? [`It is your packmate: the bond of ${amount(s.raceLife.bond)} goes with it.`] : []),
    ],
    buttons: [back(`beast:${b.uid}`, 'Keep it'), button(`released:${b.uid}`, 'Release it')],
  };
}

// ---- The breeding pen

const mature = (s: GameState): BeastInstance[] => ordered(s).filter((b) => beastLevel(s, b) >= PAIR_MIN_LEVEL);
const crossing = (s: GameState): boolean => skillLevel(s, 'beastTaming') >= CROSS_TAMING_LEVEL;
const matesOf = (s: GameState, b: BeastInstance): BeastInstance[] => mature(s).filter((x) => x.uid !== b.uid && (crossing(s) || x.species === b.species)).sort((x, y) => Number(y.species === b.species) - Number(x.species === b.species));
const mateRow = (s: GameState, b: BeastInstance): string => `Level ${beastLevel(s, b)}, purity ${Math.floor(beastPurity(b))}, ${whereIs(s, b)}`;

function penPress(g: Game, verb: string, a: string, b: string, show: Show, pressed: Pressed): Came {
  const s = g.state;
  const pair = s.beasts.pair;
  if (pair) {
    const these = whole(a) === pair.a && whole(b) === pair.b;
    // Turned round, the pair is named the other way: pressed again on the old page, nothing.
    if (verb === 'swap' && these && kinds(s)) return pressed(() => g.swapPair(), () => penPage(g, 0));
    if (verb === 'part') return show(partPage(g));
    if (verb === 'parted' && these) return pressed(() => g.partPair(), () => penPage(g, 0));
    return show(penPage(g, 0));
  }
  const first = beastOf(s, a);
  if (verb === 'mates' && first && mature(s).includes(first)) return show(matesPage(g, first, whole(b)));
  const second = beastOf(s, b);
  if ((verb !== 'pairing' && verb !== 'paired') || !first || !second || pairBlocker(s, first.uid, second.uid)) return show(penPage(g, verb === 'pen' ? whole(a) : 0));
  return verb === 'pairing' ? show(pairingPage(g, first, second)) : pressed(() => g.setPair(first.uid, second.uid), () => penPage(g, 0));
}

/** The two in the pen, when they are of different kinds: the young can take after either. */
function kinds(s: GameState): boolean {
  const x = s.beasts.pair && findBeast(s, s.beasts.pair.a);
  const y = s.beasts.pair && findBeast(s, s.beasts.pair.b);
  return !!x && !!y && x.species !== y.species;
}

/** What a pair would give, before it is made. */
function young(a: BeastInstance, b: BeastInstance): string[] {
  const p = breedPreview(a, b);
  const kind = BEAST_BY_ID[p.species].name;
  const other = p.cross ? BEAST_BY_ID[p.cross].name : null;
  const gifts = p.gift.fromParents.map((x) => BEAST_GIFT_BY_ID[x]?.name ?? x);
  return [
    `The young: ${kind}${other ? ` with ${other} blood` : ''}. Purity about ${p.purity.mid} (${p.purity.low} to ${p.purity.high})${p.crossCost ? `, ${p.crossCost} thinner for the cross` : ''}.`,
    ...(other ? [`From its ${other} blood, each level: ${p.secondaryPerLevel.map((m) => describeModifier(m.key, m.value)).join(', ')}. Each egg quickens ${pct(p.take)} of the time, and its own young breed as its kind.`] : []),
    gifts.length ? `A named gift: ${pct(p.gift.inheritChance)} to inherit ${gifts.join(' or ')}, else ${pct(p.gift.newChance / (1 - p.gift.inheritChance))} for a new one.` : `A named gift: ${pct(p.gift.newChance)} for one of its own.`,
  ];
}

function penPage(g: Game, n: number): Page {
  const s = g.state;
  const pair = s.beasts.pair;
  if (pair) {
    const x = findBeast(s, pair.a);
    const y = findBeast(s, pair.b);
    return {
      title: 'The breeding pen', sub: x && y ? `${called(x)} and ${called(y)}` : '',
      text: [`${pair.egg ? 'An egg is waiting here: every nest is full. The pair rests until one is free.' : `The next egg comes in ${duration(Math.max(0, PAIR_EGG_SEC - pair.progressSec) / waitSpeed(s))}.`}${pair.laid > 0 ? ` ${amount(pair.laid)} laid so far.` : ''}`],
      notes: x && y ? young(x, y) : [],
      buttons: [...(kinds(s) ? [button(`swap:${pair.a}:${pair.b}`, 'Turn the pair round', 'The young takes the first one’s kind. What they have done toward the next egg is kept')] : []), button('part', 'Part the pair'), back()],
    };
  }
  const able = mature(s);
  const { rows, more } = turn(able, n, (p) => `pen:${p}`);
  return {
    title: 'The breeding pen', sub: 'Empty', text: [`Two Mature beasts of one kind lay an egg in ${about(PAIR_EGG_SEC / waitSpeed(s))}, and it hatches ${BRED_HATCH_MULT} times faster than a wild one.`],
    notes: [
      able.length < 2 ? `Raise two beasts${crossing(s) ? '' : ' of one kind'} to level ${PAIR_MIN_LEVEL} (Mature) to breed them. Their young take their blood.` : 'Choose the first. The young takes its kind.',
      crossing(s) ? 'Two of different kinds cross.' : `Different kinds cross from Beast Taming ${CROSS_TAMING_LEVEL}.`,
    ],
    buttons: [...(able.length < 2 ? [] : [...rows.map((b) => button(`mates:${b.uid}:0`, called(b), mateRow(s, b))), ...more]), back()],
  };
}

function matesPage(g: Game, first: BeastInstance, n: number): Page {
  const s = g.state;
  const all = matesOf(s, first);
  const { rows, more } = turn(all, n, (p) => `mates:${first.uid}:${p}`);
  return {
    title: 'Its mate', sub: called(first), text: [], notes: all.length ? [] : [`No other Mature beast${crossing(s) ? '' : ' of its kind'}.`],
    buttons: [...rows.map((b) => button(`pairing:${first.uid}:${b.uid}`, called(b), `${mateRow(s, b)}${b.species !== first.species ? '. A cross' : ''}`)), ...more, back('pen')],
  };
}

function pairingPage(g: Game, a: BeastInstance, b: BeastInstance): Page {
  const s = g.state;
  const beside = [a, b].filter((x) => s.beasts.companions.includes(x.uid));
  const hunting = [a, b].filter((x) => x.hunt);
  return {
    title: 'Pair them', sub: `${called(a)} and ${called(b)}`, text: [],
    notes: [...young(a, b), ...(beside.length ? [`${beside.length === 2 ? 'Both leave' : `${called(beside[0])} leaves`} your side while they breed.`] : []), ...(hunting.length ? [`${hunting.length === 2 ? 'Both come' : `${called(hunting[0])} comes`} back from the hunt.`] : [])],
    buttons: [button(`paired:${a.uid}:${b.uid}`, 'Pair them'), ...(isCross(a, b) ? [button(`pairing:${b.uid}:${a.uid}`, 'Turn them round', 'The young takes the first one’s kind')] : []), back(`mates:${a.uid}:0`, 'Not now')],
  };
}

function partPage(g: Game): Page {
  const pair = g.state.beasts.pair!;
  return { title: 'Part the pair?', sub: '', text: [pair.egg ? 'The egg waiting for a nest is lost.' : 'What they have done toward the next egg is lost.'], notes: [], buttons: [back('pen', 'Leave them together'), button(`parted:${pair.a}:${pair.b}`, 'Part them')] };
}

// ---- Layouts of the pack

function layoutPress(g: Game, verb: string, i: number, n: number, show: Show, pressed: Pressed): Came {
  const s = g.state;
  const all = beastLayouts(s);
  // Named by how many there were, so it is kept once.
  if (verb === 'keep' && i === all.length && i < BEAST_LAYOUTS_MAX && s.beasts.owned.length) return pressed(() => g.saveBeastLayout(i, ''), () => layoutsPage(g));
  const it = i >= 0 ? all[i] : undefined;
  if (!it || verb === 'layouts' || verb === 'keep') return show(layoutsPage(g));
  if (verb === 'lay' && !beastLayoutInUse(s, it)) return pressed(() => g.loadBeastLayout(i), () => layoutPage(g, it, i));
  if (verb === 'over') return show(overPage(s, it, i));
  if (verb === 'saved') return pressed(() => g.saveBeastLayout(i, it.name), () => layoutPage(g, beastLayouts(s)[i], i));
  if (verb === 'forget') return show(forgetPage(s, it, i));
  // One forgotten moves the rest up: named by how many there were, the next is not forgotten in its place.
  if (verb === 'forgot' && n === all.length) return pressed(() => g.deleteBeastLayout(i), () => layoutsPage(g));
  return show(verb === 'forgot' ? layoutsPage(g) : layoutPage(g, it, i));
}

const layoutName = (l: BeastLayout, i: number): string => plain(l.name) || `Layout ${i + 1}`;
function laidOut(s: GameState, l: Pick<BeastLayout, 'companions' | 'hunting'>): string[] {
  const named = (uid: number): string => { const b = findBeast(s, uid); return b ? called(b) : `#${uid}, gone`; };
  const side = l.companions.flatMap((uid) => (uid === null ? [] : [named(uid)]));
  return [side.length ? `At your side: ${side.join(', ')}.` : 'No one at your side.', ...(l.hunting.length ? [`Hunting: ${l.hunting.map(named).join(', ')}.`] : [])];
}
const packNow = (s: GameState): string[] => laidOut(s, { companions: s.beasts.companions.slice(0, companionSlotCount(s)), hunting: s.beasts.owned.filter((b) => b.hunt).map((b) => b.uid) });

function layoutsPage(g: Game): Page {
  const s = g.state;
  const all = beastLayouts(s).slice(0, BEAST_LAYOUTS_MAX);
  return {
    title: 'Layouts of the pack', sub: `${all.length} of ${BEAST_LAYOUTS_MAX}`, text: ['Keep who is at your side and who is out hunting, and call it again with one press.'], notes: packNow(s).map((l) => `Now: ${l}`),
    buttons: [...all.map((l, i) => button(`layout:${i}`, layoutName(l, i), beastLayoutInUse(s, l) ? 'In use' : laidOut(s, l)[0])), ...(all.length < BEAST_LAYOUTS_MAX && s.beasts.owned.length ? [button(`keep:${all.length}`, 'Keep the pack as it is now')] : []), back()],
  };
}

function layoutPage(g: Game, l: BeastLayout, i: number): Page {
  const s = g.state;
  const inUse = beastLayoutInUse(s, l);
  const missing = beastLayoutMissing(s, l);
  return {
    title: layoutName(l, i), sub: inUse ? 'In use' : '', text: laidOut(s, l), notes: missing.length ? [`Short of: ${plain(missing.join(', '))}.`] : [],
    buttons: [button(`lay:${i}`, inUse ? 'Laid out' : 'Lay it out', '', !inUse), ...(inUse ? [] : [button(`over:${i}`, 'Put the pack as it is now in its place')]), button(`forget:${i}`, 'Forget it'), back('layouts')],
  };
}
const overPage = (s: GameState, l: BeastLayout, i: number): Page => ({ title: layoutName(l, i), sub: '', text: ['Keep the pack as it is now here? What this layout held is lost.'], notes: [...laidOut(s, l).map((t) => `It held: ${t}`), ...packNow(s).map((t) => `Now: ${t}`)], buttons: [back(`layout:${i}`, 'Leave it'), button(`saved:${i}`, 'Keep the pack as it is now')] });
const forgetPage = (s: GameState, l: BeastLayout, i: number): Page => ({ title: `Forget ${layoutName(l, i)}?`, sub: '', text: laidOut(s, l), notes: ['Your beasts stay as they are.'], buttons: [back(`layout:${i}`, 'Keep it'), button(`forgot:${i}:${beastLayouts(s).length}`, 'Forget it')] });
