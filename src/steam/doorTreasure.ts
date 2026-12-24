// Heaven and Earth Treasures: those waiting to be subdued, those attuned, the vault, feeding, tempering, leads, the two
// Rankings and what can be refined by hand. The website's Treasures page (ui/pages/TreasuresPage.tsx) as pages. Every rule,
// chance, price and refusal is the engine's (engine/systems/treasures.ts, treasureLeads.ts), and every press is that page's
// button. Gear bound as a natal treasure is not here: it is seen to in the storage ring (doorBag.ts).
//
// A press that spends something names what it was offered for (the tries so far, the bar, the treasures eaten), so one
// pressed again on a page already old does nothing.
import { ACHIEVEMENT_BY_ID } from '../data/achievements';
import { REGIONS } from '../data/combat';
import { itemName } from '../data/itemNames';
import { REALMS, realmTitle } from '../data/realms';
import { ELEMENT_INFO } from '../data/roots';
import {
  DEVOUR_ONLY_TOP, DEVOURS_PER_RANK, HEAVENLY_COLLECTION, IMMORTAL_COLLECTION, IMMORTAL_RANKED, immortalHeldIds, lowestEdibleRank, MAX_LEADS, NASCENT_RECIPE_BY_ELEMENT, NASCENT_RECIPES, potencyCap, RANKED_TREASURES, rankingOf, TREASURE_BY_ID, TREASURE_DOMAIN,
  treasureSlots, type NascentRecipe, type TreasureDef,
} from '../data/treasures';
import type { Modifier } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount, an, sentence } from '../engine/numText';
import type { GameState, TreasureInstance } from '../engine/state';
import { haveForCost, itemCount } from '../engine/systems/inventory';
import { leadBlocker, leadCandidates, leadPrice, lookingFor, WANTED_PRICE_MULT } from '../engine/systems/treasureLeads';
import {
  affinityLabel, attunedTreasures, burden, canDevour, dailyTemperBlocker, devourValue, effectivePotency, findTreasure, heavenlyCollected, immortalCollected, mealsToCap, previewFeed, refineBlocker, slotCount, subdueOdds, TEMPER_POINTS, temperBlocker, temperClimbs,
  temperCost, temperingOver, treasureDef, treasureLocked, treasureModifiers, uncappedPotency,
} from '../engine/systems/treasures';
import { isUnlocked } from '../engine/systems/tutorial';
import { describeModifier, fmt, modifierLabel } from '../ui/format';
import { chancePct } from '../ui/oddsText';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const TITLE = 'Your treasures';
/** The most of one kind the first page names: past it, two and the way to them all. */
const FEW = 3;
const back = (to = 'home', label = 'Back'): Button => button(to, label);
const some = (n: number, one: string, many = `${one}s`): string => `${amount(n)} ${n === 1 ? one : many}`;
const tenth = (n: number): number => Math.round(n * 10) / 10;
/** A number out of a button's id, or -1. */
const whole = (t: string | undefined): number => (/^\d{1,9}$/.test(t ?? '') ? Number(t) : -1);
const ofUid = (s: GameState, t: string | undefined): TreasureInstance | undefined => (whole(t) < 0 ? undefined : findTreasure(s, whole(t)));
/** The page they asked for of a long list, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string): { rows: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.max(0, Math.min(n, last));
  return { rows: all.slice(at * LONG, (at + 1) * LONG), more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

const element = (def: TreasureDef): string => ELEMENT_INFO[def.element].name;
const place = (def: TreasureDef): string => (def.rank ? `Rank ${def.rank}${def.tier === 'immortal' ? ', Immortal Ranking' : ''}` : 'Unranked');
const nameOf = (t: TreasureInstance): string => treasureDef(t).name;
const gives = (mods: Modifier[]): string => mods.map((m) => describeModifier(m.key, m.value)).join(', ');
const nextUp = (def: TreasureDef): TreasureDef | undefined => (def.artificial || def.rank <= 1 ? undefined : rankingOf(def).find((t) => t.rank === def.rank - 1));
const stopped = (why: string): string => (/[.!?]$/.test(why) ? why : `${why}.`);

const wild = (s: GameState): TreasureInstance[] => s.treasures.owned.filter((t) => !t.subdued);
const isAttuned = (s: GameState, uid: number): boolean => attunedTreasures(s).some((t) => t.uid === uid);
/** Subdued and in no slot, as the website's vault puts them: by where they stand, the strongest first. */
type Group = 'immortal' | 'heavenly' | 'founders' | 'hand';
const GROUPS: Record<Group, { name: string; holds: (def: TreasureDef) => boolean }> = {
  immortal: { name: 'The Immortal Ranking', holds: (d) => d.tier === 'immortal' },
  heavenly: { name: 'The Heavenly Ranking', holds: (d) => !d.tier && d.rank > 0 },
  founders: { name: 'Founders’ treasures', holds: (d) => !!d.founderOf },
  hand: { name: 'Refined by hand', holds: (d) => !!d.artificial },
};
const isGroup = (t: string): t is Group => Object.hasOwn(GROUPS, t);
const resting = (s: GameState): TreasureInstance[] => s.treasures.owned.filter((t) => t.subdued && !isAttuned(s, t.uid));
const grouped = (s: GameState, group: Group): TreasureInstance[] => resting(s).filter((t) => GROUPS[group].holds(treasureDef(t))).sort((a, b) => (treasureDef(a).rank || 999) - (treasureDef(b).rank || 999));
/** The first slot with nothing in it, or -1. */
const freeSlot = (s: GameState): number => Array.from({ length: slotCount(s) }, (_, i) => s.treasures.attuned[i] ?? null).indexOf(null);

/** One line of a list: what it is, and what matters of it there. */
const row = (g: Game, t: TreasureInstance): Button => {
  const def = treasureDef(t);
  if (t.subdued) return button(`one:${t.uid}`, def.name, `${place(def)}, ${element(def)}${isAttuned(g.state, t.uid) ? `. ${gives(treasureModifiers(t, g.state))}` : ''}`);
  const odds = subdueOdds(g.state, g, t);
  return button(`one:${t.uid}`, def.name, `Not subdued. ${odds.blocked ? stopped(odds.blocked) : `Chance ${chancePct(odds.chance)}`}`);
};

export function treasureHome(g: Game): Page {
  const s = g.state;
  if (!isUnlocked(s, 'treasures')) return { title: TITLE, sub: '', text: [], notes: [`${UNLOCK_BY_KEY.treasures.requirement} before a treasure will show itself to you.`], buttons: [] };
  const waiting = wild(s);
  const held = attunedTreasures(s);
  const rest = resting(s);
  const slots = slotCount(s);
  const daily = s.treasures.owned.find((t) => everyDay(s, t));
  /** A few by name, or two and the way to them all. */
  const few = (list: TreasureInstance[], all: Button): Button[] => (list.length <= FEW ? list : list.slice(0, FEW - 1)).map((t) => row(g, t)).concat(list.length > FEW ? [all] : []);
  return {
    title: TITLE, sub: slots ? `${held.length} of ${slots} attuned` : '',
    text: s.treasures.owned.length ? [] : ['Nothing yet. Treasures are stumbled into: explore, and one will find you. No market sells them, though an auction house now and then does.'],
    notes: [
      slots ? 'Only an attuned treasure lends its strength.' : noSlots(s),
      ...(daily ? [dailySays(s, daily)] : []),
      ...(isUnlocked(s, 'bank') ? ['Gear bound to your soul as a natal treasure is seen to in your storage ring.'] : []),
    ],
    buttons: [
      ...few(waiting, button('wild:0', 'All that wait to be subdued', some(waiting.length, 'treasure'))),
      ...few(held, button('held', 'All you have attuned', `${held.length} of ${slots} slots`)),
      ...(rest.length ? [button('vault', 'The vault', `${some(rest.length, 'treasure')} at rest${freeSlot(s) >= 0 ? `, and ${some(slots - held.length, 'slot')} free` : ''}`)] : []),
      button('leads', 'Leads', s.treasures.leads.length ? `${s.treasures.leads.length} of ${MAX_LEADS} followed` : 'Rumours of where a treasure lies'),
      button('refine', 'Refine one by hand', 'Weaker than a true treasure, and yours at once'),
      button('ranks', 'The Rankings', `${heavenlyCollected(s)} of ${HEAVENLY_COLLECTION.length} Heavenly places held`),
    ],
  };
}

function noSlots(s: GameState): string {
  const first = REALMS.findIndex((_, r) => treasureSlots(r) > 0);
  return s.player.realm < first ? `You can hold your first treasure at ${realmTitle(first)}. Below that, its qi would burn through you.` : 'You have no slot free to hold a treasure in yet.';
}
/** Tempered every day, and not so high that only devouring takes it further: the website then speaks of it no more. */
const everyDay = (s: GameState, t: TreasureInstance): boolean => s.treasures.daily?.uid === t.uid && !temperingOver(t);
function dailySays(s: GameState, t: TreasureInstance): string {
  const why = dailyTemperBlocker(s);
  return `${nameOf(t)} is tempered every day.${why ? ` Waiting: ${stopped(why)}` : ''}`;
}

export function treasurePress(g: Game, id: string): Came {
  const s = g.state;
  const show = (page: Page, toast: string | null = ''): Came => came({ toast: plain(toast ?? ''), page });
  if (!isUnlocked(s, 'treasures')) return show(treasureHome(g));
  const [verb, a = '', b = '', c = ''] = id.split(':');
  switch (verb) {
    case 'wild': return show(wildPage(g, whole(a)));
    case 'held': return show(heldPage(g));
    case 'vault': return show(vaultPage(g));
    case 'group': return show(isGroup(a) ? groupPage(g, a, whole(b)) : vaultPage(g));
    case 'stats': return show(statsPage(g, whole(a)));
    case 'stat': return show(givenKeys(s).includes(a) ? statPage(g, a, whole(b)) : statsPage(g, 0));
    case 'leads': case 'buy': case 'lead': case 'drop': case 'looking': case 'want': return leadPress(g, verb, a, b, c, show);
    case 'refine': return show(refinePage(g));
    case 'recipe': case 'refined': {
      if (!Object.hasOwn(NASCENT_RECIPE_BY_ELEMENT, a)) return show(refinePage(g));
      const recipe = NASCENT_RECIPE_BY_ELEMENT[a];
      if (verb === 'recipe' || !g.refineNascentTreasure(recipe.element)) return show(recipePage(g, recipe));
      return show(refinePage(g), `${TREASURE_BY_ID[`nascent_${a}`].name} takes shape in the furnace. It is already yours: nothing made by hand needs breaking.`);
    }
    case 'ranks': return show(ranksPage(g));
    case 'rank': return show(a === 'heavenly' || (a === 'immortal' && immortalOpen(s)) ? rankPage(g, a, whole(b)) : ranksPage(g));
  }
  const t = ofUid(s, a);
  if (!t) return show(treasureHome(g));
  const its = (toast: string | null = ''): Came => show(onePage(g, t), toast);
  if (verb === 'subdue') return !subdueOdds(s, g, t).blocked && whole(b) === s.treasures.failures ? its(g.subdueTreasure(t.uid)?.text) : its();
  // All the rest is for one that has yielded.
  if (!t.subdued) return its();
  const def = treasureDef(t);
  switch (verb) {
    case 'attune': if (!isAttuned(s, t.uid) && freeSlot(s) >= 0) g.attuneTreasure(freeSlot(s), t.uid); return its();
    case 'release': if (isAttuned(s, t.uid)) g.attuneTreasure(s.treasures.attuned.indexOf(t.uid), null); return its();
    case 'lock': if ((b === 'on' || b === 'off') && (b === 'on') !== treasureLocked(s, t.uid)) g.toggleTreasureLock(t.uid); return its();
    case 'hold': if (climbs(def) && (b === 'on' || b === 'off') && (b === 'on') !== !!t.hold) g.toggleTreasureHold(t.uid); return its();
    case 'next': return show(nextUp(def) ? nextPage(g, t) : onePage(g, t));
    case 'temper': return show(climbs(def) ? temperPage(g, t) : onePage(g, t));
    case 'tempered': {
      // The press first, then the page as it leaves it.
      const told = climbs(def) && bar(t) === `${b}:${c}` && !temperBlocker(s, t.uid) ? g.temperTreasure(t.uid)?.text : '';
      return show(climbs(treasureDef(t)) ? temperPage(g, t) : onePage(g, t), told);
    }
    case 'daily': {
      const on = s.treasures.daily?.uid === t.uid;
      if (temperingOver(t)) return its();
      if ((b === 'on' && !on) || (b === 'off' && on)) g.setDailyTemper(on ? null : t.uid, s.treasures.daily?.keep ?? 0);
      return show(temperPage(g, t));
    }
    case 'keep': {
      if (s.treasures.daily?.uid !== t.uid || temperingOver(t)) return show(climbs(def) ? temperPage(g, t) : onePage(g, t));
      const n = whole(b);
      if (!keeps(s, t).some(([, k]) => k === n)) return show(keepPage(g, t));
      g.setDailyTemper(t.uid, n);
      return show(temperPage(g, t));
    }
    case 'eat': return show(eats(def) ? eatPage(g, t, whole(b), ticked(s, t, c)) : onePage(g, t));
    case 'best': {
      if (!eats(def)) return its();
      const best = bestFit(s, t);
      return show(eatPage(g, t, 0, best), best.length ? '' : 'Even the best meal would spill past the cap. Tick one by hand if you want it anyway.');
    }
    case 'meal': return show(eats(def) && ticked(s, t, b).length ? mealPage(g, t, ticked(s, t, b)) : eats(def) ? eatPage(g, t, 0, []) : onePage(g, t));
    case 'fed': {
      if (!eats(def)) return its();
      // Only the very meal that was asked about: any of it gone since, or the eater another treasure by now, and it is asked again.
      const meal = ticked(s, t, c);
      if (b !== t.defId || !meal.length || joined(meal) !== c || !previewFeed(s, t.uid, meal)?.eaten.length) return show(eatPage(g, t, 0, meal));
      const told = meal.length === 1 ? g.devourTreasure(t.uid, meal[0])?.text : g.devourTreasures(t.uid, meal).text;
      return show(eatPage(g, t, 0, []), told);
    }
    default: return its();
  }
}
type Show = (page: Page, toast?: string | null) => Came;

// ---- The lists

function wildPage(g: Game, n: number): Page {
  const all = wild(g.state);
  if (!all.length) return treasureHome(g);
  const { rows, more } = turn(all, n, (p) => `wild:${p}`);
  return { title: 'Waiting to be subdued', sub: some(all.length, 'treasure'), text: [], notes: ['Until it yields, a treasure gives you nothing.'], buttons: [...rows.map((t) => row(g, t)), ...more, back()] };
}

function heldPage(g: Game): Page {
  const s = g.state;
  const held = attunedTreasures(s);
  // Eleven slots are the most there ever are (MAX_TREASURE_SLOTS), so all of them and the way back still fit.
  return { title: 'Attuned', sub: `${held.length} of ${slotCount(s)} slots`, text: [], notes: held.length ? [] : ['You have attuned none.'], buttons: [...held.map((t) => button(`one:${t.uid}`, nameOf(t), gives(treasureModifiers(t, s)))), back()] };
}

/** What their subdued treasures give, by name: the website's "find a treasure by what it gives". */
const tame = (s: GameState): TreasureInstance[] => s.treasures.owned.filter((t) => t.subdued);
const givenKeys = (s: GameState): string[] => [...new Set(tame(s).flatMap((t) => treasureModifiers(t, s).map((m) => m.key as string)))].sort((a, b) => modifierLabel(a).localeCompare(modifierLabel(b)));
const valueOf = (s: GameState, t: TreasureInstance, key: string): number => treasureModifiers(t, s).find((m) => m.key === key)?.value ?? 0;
/** A flat bonus and a share of one carry the same name: which is which is said when both are there. */
const statName = (keys: string[], k: string): string => `${modifierLabel(k)}${keys.filter((o) => modifierLabel(o) === modifierLabel(k)).length < 2 ? '' : /Pct$/.test(k) ? ' (a share)' : ' (flat)'}`;

function vaultPage(g: Game): Page {
  const s = g.state;
  const all = resting(s);
  const groups = (Object.keys(GROUPS) as Group[]).map((id) => ({ id, list: grouped(s, id) })).filter((x) => x.list.length);
  return {
    title: 'The vault', sub: some(all.length, 'treasure'), text: [], notes: all.length ? ['These are yours, and lend you nothing until you attune them.'] : ['Nothing rests here.'],
    buttons: [
      ...(all.length <= LONG ? groups.flatMap((x) => x.list).map((t) => row(g, t)) : groups.map(({ id, list }) => button(`group:${id}:0`, GROUPS[id].name, some(list.length, 'treasure')))),
      ...(tame(s).length > 3 ? [button('stats:0', 'Find one by what it gives')] : []), back(),
    ],
  };
}

function groupPage(g: Game, group: Group, n: number): Page {
  const all = grouped(g.state, group);
  const { rows, more } = turn(all, n, (p) => `group:${group}:${p}`);
  return { title: GROUPS[group].name, sub: `${some(all.length, 'treasure')} at rest`, text: [], notes: all.length ? [] : ['None of yours stand here.'], buttons: [...rows.map((t) => row(g, t)), ...more, back('vault')] };
}

function statsPage(g: Game, n: number): Page {
  const s = g.state;
  const keys = givenKeys(s);
  const { rows, more } = turn(keys, n, (p) => `stats:${p}`);
  return { title: 'What they give', sub: '', text: keys.length ? ['What are you looking for?'] : [], notes: keys.length ? [] : ['You have subdued none yet.'], buttons: [...rows.map((k) => button(`stat:${k}:0`, statName(keys, k), some(tame(s).filter((t) => valueOf(s, t, k)).length, 'treasure'))), ...more, back('vault')] };
}

function statPage(g: Game, key: string, n: number): Page {
  const s = g.state;
  const all = tame(s).filter((t) => valueOf(s, t, key)).sort((a, b) => valueOf(s, b, key) - valueOf(s, a, key));
  const { rows, more } = turn(all, n, (p) => `stat:${key}:${p}`);
  return { title: statName(givenKeys(s), key), sub: 'The most first', text: [], notes: [], buttons: [...rows.map((t) => button(`one:${t.uid}`, nameOf(t), `${describeModifier(key, valueOf(s, t, key))}${isAttuned(s, t.uid) ? '. Attuned' : ''}`)), ...more, back('stats:0')] };
}

// ---- One treasure

/** Whether it eats, as the website offers it: not one made by hand, nor one that stands first. */
const eats = (def: TreasureDef): boolean => !def.artificial && def.rank !== 1;
/** Whether it has places to climb: a founder's treasure eats, and stands on no Ranking. */
const climbs = (def: TreasureDef): boolean => eats(def) && def.rank > 1;
/** Where it stands and how full its bar is: what a tempering was offered for. */
const bar = (t: TreasureInstance): string => `${t.defId}:${t.devourPoints}`;

function onePage(g: Game, t: TreasureInstance): Page {
  return t.subdued ? tamePage(g, t) : tryPage(g, t);
}

function tryPage(g: Game, t: TreasureInstance): Page {
  const s = g.state;
  const def = treasureDef(t);
  const odds = subdueOdds(s, g, t);
  const weight = Math.round(burden(s));
  return {
    title: def.name, sub: `${place(def)}, ${element(def)}. Not subdued`, text: [plain(def.description)],
    notes: [
      `Your power against it is ${fmt(odds.power)}, and it resists with ${fmt(odds.difficulty)}. ${affinityLabel(s, def.element)}.`,
      ...(weight > 0 && !odds.blocked ? [`Your attuned treasures weigh on your soul and take ${fmt(weight)} off your power. Release them first and the odds rise.`] : []),
      'If it throws you off you lose vitality, though never the last of it, and your qi turns over. The treasure stays.',
    ],
    buttons: [button(`subdue:${t.uid}:${s.treasures.failures}`, 'Try to subdue it', odds.blocked ? stopped(odds.blocked) : `Chance ${chancePct(odds.chance)}`, !odds.blocked), back()],
  };
}

function tamePage(g: Game, t: TreasureInstance): Page {
  const s = g.state;
  const def = treasureDef(t);
  const u = t.uid;
  const on = isAttuned(s, u);
  const free = freeSlot(s) >= 0;
  const next = nextUp(def);
  const locked = treasureLocked(s, u);
  const over = temperingOver(t);
  const extra = uncappedPotency(t) - potencyCap(def);
  return {
    title: def.name, sub: `${place(def)}, ${element(def)}${on ? '. Attuned' : ''}`, text: [plain(def.description)],
    notes: [
      `${on ? 'It gives' : 'Attuned, it gives'} ${gives(treasureModifiers(t, s))}.`,
      `Potency ${fmt(effectivePotency(t))} of ${fmt(potencyCap(def))} at most.${t.devoured > 0 ? ` ${def.potency >= potencyCap(def) ? 'Feeding adds nothing: it was born at the cap.' : `Feeding has grown it ${Math.round((effectivePotency(t) / def.potency - 1) * 100)}%, from ${fmt(def.potency)}.`}${extra > 0.5 ? ` ${fmt(extra)} more was eaten and is kept, adding nothing unless the cap rises.` : ''}` : ''}`,
      ...(everyDay(s, t) ? [dailySays(s, t)] : []),
    ],
    buttons: [
      on ? button(`release:${u}`, 'Release it from its slot') : button(`attune:${u}`, 'Attune it', free ? '' : slotCount(s) ? 'Every slot is full. Release one first.' : noSlots(s), free),
      ...(eats(def) ? [button(`eat:${u}:0:`, 'Feed it other treasures', climbs(def) ? `${tenth(t.devourPoints)} of ${DEVOURS_PER_RANK} toward its next place` : `It takes nothing worse than rank ${lowestEdibleRank(def.rank)}`)] : []),
      ...(climbs(def) ? [button(`temper:${u}`, 'Temper it', over ?? 'Once a day, with beast cores', !over)] : []),
      ...(next ? [button(`next:${u}`, 'What it becomes at its next place', `${next.name}, rank ${next.rank}`)] : []),
      ...(climbs(def) ? [button(`hold:${u}:${t.hold ? 'off' : 'on'}`, t.hold ? 'Let it climb again' : 'Hold its rank', t.hold ? `Held at rank ${def.rank}` : 'It still eats and grows, but stays this treasure. Past a full bar nothing is kept')] : []),
      button(`lock:${u}:${locked ? 'off' : 'on'}`, locked ? 'Unlock it' : 'Lock it', locked ? 'Locked: no other treasure can eat it' : 'No other treasure can eat it then'),
      ...(on ? [] : [back('vault', 'The vault')]), back(),
    ],
  };
}

function nextPage(g: Game, t: TreasureInstance): Page {
  const def = treasureDef(t);
  const next = nextUp(def)!;
  return {
    title: next.name, sub: `${place(next)}, ${element(next)}`, text: [plain(next.description)],
    notes: [
      `Your ${def.name} becomes this at its next place${next.element !== def.element ? `, ${an(next.element)} treasure in place of ${def.element}` : ''}. Attuned, it would give ${gives(treasureModifiers({ ...t, defId: next.id }, g.state))}.`,
      `${temperingOver(t) ? 'Only feeding fills' : 'Feeding and tempering fill'} its bar (${tenth(t.devourPoints)} of ${DEVOURS_PER_RANK}). Its numbers rise when it climbs.`,
    ],
    buttons: [back(`one:${t.uid}`)],
  };
}

// ---- Tempering

function temperPage(g: Game, t: TreasureInstance): Page {
  const s = g.state;
  const def = treasureDef(t);
  const over = temperingOver(t);
  const u = t.uid;
  if (over) return { title: `Temper ${def.name}`, sub: place(def), text: [over], notes: [], buttons: [back(`one:${u}`)] };
  const cost = temperCost(s, t);
  const why = temperBlocker(s, u);
  const next = nextUp(def)!;
  const up = temperClimbs(s, u);
  const daily = s.treasures.daily;
  const on = daily?.uid === u;
  const other = daily && !on ? findTreasure(s, daily.uid) : undefined;
  return {
    title: `Temper ${def.name}`, sub: `${tenth(t.devourPoints)} of ${DEVOURS_PER_RANK} toward its next place`,
    text: [
      `${cost.cores} ${itemName(cost.core)}s and ${amount(cost.stones)} spirit stones, once a day: ${TEMPER_POINTS} toward its next place.`,
      ...(up ? [`The next tempering fills the bar: your ${def.name} climbs and becomes the ${next.name}, rank ${next.rank}${next.element !== def.element ? `, ${an(next.element)} treasure in place of ${def.element}` : ''}.`] : []),
    ],
    notes: [
      `You hold ${amount(itemCount(s, cost.core))} ${itemName(cost.core)}s and ${amount(s.spiritStones)} spirit stones.`,
      ...(on ? [`${dailySays(s, t)} ${daily.keep ? `It never spends your last ${amount(daily.keep)} cores.` : 'It keeps no cores back.'}`] : []),
    ],
    buttons: [
      button(`tempered:${u}:${bar(t)}`, up ? 'Temper it, and let it climb' : 'Temper it now', why ?? '', !why),
      button(`daily:${u}:${on ? 'off' : 'on'}`, on ? 'Stop tempering it every day' : 'Temper it every day', on ? '' : other ? `Only one at a time: it takes over from your ${nameOf(other)}` : 'The tempering that makes it climb is left to you'),
      ...(on ? [button(`keep:${u}`, 'Cores to always keep', amount(daily.keep))] : []), back(`one:${u}`),
    ],
  };
}

/** How many cores the daily tempering may leave alone: the website takes any number, a menu a few of the treasure's own. */
function keeps(s: GameState, t: TreasureInstance): [string, number][] {
  const { core, cores } = temperCost(s, t);
  const seen = new Set<number>();
  return ([['None', 0], ['Enough for one more tempering', cores], ['Enough for ten more', cores * 10], ['All you hold now', itemCount(s, core)]] as [string, number][]).filter(([, n]) => !seen.has(n) && seen.add(n));
}
function keepPage(g: Game, t: TreasureInstance): Page {
  const s = g.state;
  const now = s.treasures.daily?.keep ?? 0;
  return {
    title: 'Cores to always keep', sub: nameOf(t), text: [`How many ${itemName(temperCost(s, t).core)}s should the daily tempering leave alone?`], notes: [`It leaves ${amount(now)} now.`],
    buttons: [...keeps(s, t).map(([label, n]) => button(`keep:${t.uid}:${n}`, amount(n), n === now ? `${label}. As it is now` : label)), back(`temper:${t.uid}`)],
  };
}

// ---- Feeding

/** What it would eat, the most worth first, as the website lists it. */
const food = (s: GameState, t: TreasureInstance): TreasureInstance[] =>
  s.treasures.owned.filter((f) => f.uid !== t.uid && !canDevour(s, t.uid, f.uid)).sort((a, b) => devourValue(s, t.uid, b.uid) - devourValue(s, t.uid, a.uid) || treasureDef(a).rank - treasureDef(b).rank);
const joined = (uids: number[]): string => uids.join('.');
/** The treasures ticked so far, out of a button's id: only what it would still eat, and each once. */
function ticked(s: GameState, t: TreasureInstance, ids: string): number[] {
  const all = new Set(food(s, t).map((f) => f.uid));
  return [...new Set(ids.split('.').map(whole))].filter((u) => all.has(u));
}
/** The best meals that fit before its cap, the most worth first (the website's "Tick the best that fit"). */
function bestFit(s: GameState, t: TreasureInstance): number[] {
  const picked: number[] = [];
  if (mealsToCap(t) <= 0) return picked;
  for (const f of food(s, t)) {
    const p = previewFeed(s, t.uid, [...picked, f.uid]);
    if (!p || p.pastCap > 0.5 || p.wasted.length || p.cheapened.length) break;
    picked.push(f.uid);
  }
  return picked;
}

function eatPage(g: Game, t: TreasureInstance, n: number, ticks: number[]): Page {
  const s = g.state;
  const def = treasureDef(t);
  const u = t.uid;
  // One that has just climbed to the first place eats no more.
  if (!eats(def)) return onePage(g, t);
  const all = food(s, t);
  const refused = s.treasures.owned.length - 1 - all.length;
  const at = Math.max(0, Math.min(n, Math.ceil(all.length / LONG) - 1));
  const { rows, more } = turn(all, at, (p) => `eat:${u}:${p}:${joined(ticks)}`);
  const meals = mealsToCap(t);
  return {
    title: `Feed ${def.name}`, sub: climbs(def) ? `Rank ${def.rank}. ${tenth(t.devourPoints)} of ${DEVOURS_PER_RANK} toward its next place` : 'Unranked', text: all.length ? ['Tick what it shall eat. Nothing is eaten until you say so.'] : [],
    notes: [
      `It takes nothing worse than rank ${lowestEdibleRank(def.rank)} gladly. Potency ${fmt(effectivePotency(t))} of ${fmt(potencyCap(def))}${meals > 0 ? `, about ${some(Math.ceil(meals), 'full meal')} from its cap` : climbs(def) ? ': at its cap, so meals now only move it up the Ranking' : ': at its cap'}.`,
      ...(refused > 0 ? [`${some(refused, 'other')} ${refused === 1 ? 'is' : 'are'} not on the list: attuned, locked, not subdued, or beneath it.`] : []),
      ...(all.length ? [] : [s.treasures.owned.length > 1 ? 'You hold nothing it would eat.' : 'You hold nothing else. Subdue another first.']),
    ],
    buttons: [
      ...(ticks.length ? [button(`meal:${u}:${joined(ticks)}`, `Feed it the ${ticks.length} ticked`, 'You are asked once more')] : meals > 0 && all.length ? [button(`best:${u}`, 'Tick the best that fit')] : []),
      ...rows.map((f) => {
        const is = ticks.includes(f.uid);
        return button(`eat:${u}:${at}:${joined(is ? ticks.filter((x) => x !== f.uid) : [...ticks, f.uid])}`, `${is ? 'Ticked: ' : ''}${nameOf(f)}`, `${place(treasureDef(f))}, ${element(treasureDef(f))}. Worth ${devourValue(s, u, f.uid)}`);
      }),
      ...more, back(`one:${u}`),
    ],
  };
}

/** Several by name, two of a kind counted: what is lost is always named. */
function named(s: GameState, uids: number[]): string {
  const count = new Map<string, number>();
  for (const u of uids) {
    const f = findTreasure(s, u);
    if (f) count.set(nameOf(f), (count.get(nameOf(f)) ?? 0) + 1);
  }
  return [...count].map(([name, n]) => (n > 1 ? `${name} (${n})` : name)).join(', ');
}

function mealPage(g: Game, t: TreasureInstance, ticks: number[]): Page {
  const s = g.state;
  const def = treasureDef(t);
  const p = previewFeed(s, t.uid, ticks)!;
  const eaten = p.eaten.map((e) => e.uid);
  const daily = s.treasures.daily;
  return {
    title: `Feed ${def.name}?`, sub: `${eaten.length} of ${ticks.length} ticked`, text: [`Gone for good: ${named(s, eaten)}. Your ${def.name} is kept and grows.`],
    notes: [
      `${climbs(def) ? `${p.rankTo !== p.rankFrom ? `It climbs from rank ${p.rankFrom} to ${p.rankTo}` : `It stays rank ${p.rankFrom}`}, ${tenth(p.pointsTo)} of ${DEVOURS_PER_RANK} toward the next place. ` : ''}Potency ${fmt(p.potencyFrom)} to ${fmt(p.potencyTo)}, of ${fmt(p.cap)} at most.`,
      ...(p.pastCap > 0.5 ? [`${fmt(p.pastCap)} potency of this meal falls past the cap and adds nothing now.${climbs(def) ? ' The climb still counts.' : ''}`] : []),
      ...(p.wasted.length ? [`It would refuse these by their turn, and you keep them: ${named(s, p.wasted.map((w) => w.uid))}.`] : []),
      ...(p.cheapened.length ? [`Worth less by their turn, once it has climbed: ${p.cheapened.map((c) => `${named(s, [c.uid])} (${c.now} now, ${c.then} then)`).join(', ')}.`] : []),
      ...(daily && eaten.includes(daily.uid) ? ['One of them is tempered every day. That stops.'] : []),
    ],
    buttons: [back(`eat:${t.uid}:0:${joined(ticks)}`, 'Not yet'), button(`fed:${t.uid}:${t.defId}:${joined(ticks)}`, `Feed it ${eaten.length}`, '', eaten.length > 0)],
  };
}

// ---- Leads

const regionOf = (id: string): string => REGIONS.find((r) => r.id === id)?.name ?? 'a place you no longer know';
const treasureName = (id: string): string => (Object.hasOwn(TREASURE_BY_ID, id) ? TREASURE_BY_ID[id].name : 'a treasure');

function leadPress(g: Game, verb: string, a: string, b: string, c: string, show: Show): Came {
  const s = g.state;
  if (verb === 'buy') {
    // The rumour it was offered as: the same price, with as many followed.
    if (a !== String(s.treasures.leads.length) || b !== String(leadPrice(s)) || leadBlocker(s) || s.spiritStones < leadPrice(s)) return show(leadsPage(g));
    const told = chronicled(g, () => g.buyTreasureLead());
    return show(leadsPage(g), told);
  }
  if (verb === 'looking') return show(lookingPage(g, whole(a)));
  if (verb === 'want') {
    if (leadCandidates(s).includes(a) && (b === 'on' || b === 'off')) g.setTreasureWanted(a, b === 'on');
    return show(lookingPage(g, whole(c)));
  }
  const lead = whole(a) < 0 ? undefined : s.treasures.leads[whole(a)];
  if (!lead || lead.defId !== b || verb === 'leads') return show(leadsPage(g));
  if (verb === 'lead') return show(leadPage(g, whole(a)));
  g.dropTreasureLead(whole(a));
  return show(leadsPage(g), `The trail of ${treasureName(b)} goes cold.`);
}

function leadsPage(g: Game): Page {
  const s = g.state;
  const leads = s.treasures.leads;
  const price = leadPrice(s);
  const why = leadBlocker(s) ?? (s.spiritStones < price ? 'Not enough spirit stones.' : null);
  const chosen = lookingFor(s).length;
  return {
    title: 'Leads', sub: `${leads.length} of ${MAX_LEADS} followed`, text: ['A rumour that a treasure lies somewhere in a region. Every beast you bring down there brings it closer.'],
    notes: ['What you find is as wild as any other, and must be subdued.', `You have ${amount(s.spiritStones)} spirit stones.`],
    buttons: [
      ...leads.map((l, i) => button(`lead:${i}:${l.defId}`, sentence(treasureName(l.defId)), `In ${regionOf(l.regionId)}. ${amount(l.progress)} of ${amount(l.need)} kills there`)),
      button(`buy:${leads.length}:${price}`, `Buy a rumour for ${amount(price)} spirit stones`, why ?? (chosen ? 'On one you are looking for' : ''), !why),
      ...(leadCandidates(s).length ? [button('looking:0', 'What you are looking for', chosen ? `${chosen} chosen: leads point only to these` : 'Nothing chosen: leads point where they will')] : []),
      back(),
    ],
  };
}

function leadPage(g: Game, i: number): Page {
  const lead = g.state.treasures.leads[i];
  const name = treasureName(lead.defId);
  return {
    title: sentence(name), sub: `Somewhere in ${regionOf(lead.regionId)}`, text: [`${amount(lead.progress)} of ${amount(lead.need)} kills there. Hunt there to find it.`], notes: ['Give it up and the trail goes cold: the kills made toward it are lost, and what a rumour cost does not come back.'],
    buttons: [back('leads', 'Keep following it'), button(`drop:${i}:${lead.defId}`, 'Give it up')],
  };
}

function lookingPage(g: Game, n: number): Page {
  const s = g.state;
  const list = leadCandidates(s).map((id) => TREASURE_BY_ID[id]).sort((a, b) => (a.tier === b.tier ? a.rank - b.rank : a.tier === 'immortal' ? -1 : 1));
  const wanted = lookingFor(s);
  const at = Math.max(0, Math.min(n, Math.ceil(list.length / LONG) - 1));
  const { rows, more } = turn(list, at, (p) => `looking:${p}`);
  return {
    title: 'What you are looking for', sub: wanted.length ? `${wanted.length} chosen` : 'Nothing chosen', text: list.length ? [] : ['There is none left that a lead could find for you now.'],
    notes: list.length ? [`Choose any, and every lead points to one of them. A rumour then costs ${WANTED_PRICE_MULT} times as much.`] : [],
    buttons: [...rows.map((d) => button(`want:${d.id}:${wanted.includes(d.id) ? 'off' : 'on'}:${at}`, `${wanted.includes(d.id) ? 'Chosen: ' : ''}${d.name}`, `${place(d)}, ${element(d)}`)), ...more, back('leads')],
  };
}

// ---- One refined by hand

function refinePage(g: Game): Page {
  return {
    title: 'Refine a Nascent Treasure', sub: '', text: ['What the world makes over ten thousand years, you attempt in a furnace. It needs no subduing, holds no place on a Ranking, and cannot eat.'],
    notes: ['It is weaker than most true treasures. Once you find something better, it feeds a treasure low on the Ranking well.'],
    buttons: [...NASCENT_RECIPES.map((r) => {
      const why = refineBlocker(g.state, r.element);
      return button(`recipe:${r.element}`, TREASURE_BY_ID[`nascent_${r.element}`].name, `${ELEMENT_INFO[r.element].name}. ${why ?? 'You can refine it now'}`);
    }), back()],
  };
}

function recipePage(g: Game, r: NascentRecipe): Page {
  const s = g.state;
  const def = TREASURE_BY_ID[`nascent_${r.element}`];
  const why = refineBlocker(s, r.element);
  return {
    title: def.name, sub: `${element(def)}, unranked`, text: [plain(def.description), TREASURE_DOMAIN[r.element]],
    notes: [
      `Attuned, it gives ${gives(def.modifiers)}.`,
      `It takes ${r.inputs.map((i) => `${amount(i.qty)} ${itemName(i.itemId)} (you hold ${amount(haveForCost(s, i.itemId))})`).join(', ')} and ${amount(r.stones)} spirit stones (you have ${amount(s.spiritStones)}).`,
    ],
    buttons: [button(`refined:${r.element}`, 'Refine it', why ?? '', !why), back('refine')],
  };
}

// ---- The two Rankings

/** The second Ranking is spoken of once its first treasure could be held, or one has been. */
const immortalFrom = Math.min(...IMMORTAL_RANKED.map((t) => t.realmReq));
const immortalOpen = (s: GameState): boolean => s.player.realm >= immortalFrom || immortalCollected(s) > 0;
type Ranked = 'heavenly' | 'immortal';

function ranksPage(g: Game): Page {
  const s = g.state;
  const deed = (id: 'treasuresUnderHeaven' | 'treasuresUnderImmortal', held: number, of: number): string => `${held} of ${of} places held${s.legacy.achievements[id] ? `. ${ACHIEVEMENT_BY_ID[id].name}: earned` : ''}`;
  return {
    title: 'The Rankings', sub: '', text: ['Every treasure worth a name holds a number. Hold each place at least once, in this life or any before it.'],
    notes: [
      'A place counts as soon as a treasure of yours stands on it, wild or subdued, and stays counted when that treasure is eaten or left behind.',
      ...(immortalOpen(s) ? [] : [`Past ${realmTitle(immortalFrom - 1)} the first Ranking runs out, and a second begins.`]),
    ],
    buttons: [
      button('rank:heavenly:0', 'The Heavenly Treasure Ranking', deed('treasuresUnderHeaven', heavenlyCollected(s), HEAVENLY_COLLECTION.length)),
      ...(immortalOpen(s) ? [button('rank:immortal:0', 'The Immortal Ranking', deed('treasuresUnderImmortal', immortalCollected(s), IMMORTAL_COLLECTION.length))] : []), back(),
    ],
  };
}

function rankPage(g: Game, which: Ranked, n: number): Page {
  const s = g.state;
  const immortal = which === 'immortal';
  const before = new Set(immortal ? immortalHeldIds(s.legacy.immortalTreasures, s.treasures.owned) : s.legacy.heavenlyTreasures);
  const top = DEVOUR_ONLY_TOP[immortal ? 'immortal' : 'mortal'];
  const { rows, more } = turn(immortal ? IMMORTAL_RANKED : RANKED_TREASURES, n, (p) => `rank:${which}:${p}`);
  return {
    title: immortal ? 'The Immortal Ranking' : 'The Heavenly Treasure Ranking', sub: `${immortal ? immortalCollected(s) : heavenlyCollected(s)} places held`,
    text: rows.map((d) => {
      const mine = s.treasures.owned.filter((t) => t.defId === d.id);
      const known = mine.length > 0 || before.has(d.id) || s.player.realm >= d.realmReq;
      const status = mine.some((t) => t.subdued) ? ' Held, subdued.' : mine.length ? ' Held, not yet subdued.' : before.has(d.id) ? ' Held before.' : '';
      return `${d.rank}. ${known ? `${d.name}, ${element(d)}.${status}` : 'A name you have not earned.'} ${d.rank <= top ? 'Made only by devouring.' : `Needs ${realmTitle(d.realmReq)}.`}`;
    }),
    notes: [`The first ${top} are never found, only made, by a treasure that ate enough of its rivals to climb there.`],
    buttons: [...more, back('ranks')],
  };
}
