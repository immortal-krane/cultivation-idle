// The Gu that live in them: who is hungry, what each one gives and eats, refining a new one, refining one upward, the killer
// moves they make together, and letting one go. The website's Gu page (ui/pages/GuPage.tsx) as pages. Every rule, price and
// refusal is the engine's (engine/systems/gu.ts), and every press is that page's button; a Gu Spirit's swarm is set to tend
// one here too, which the website keeps on the panel of their race (ui/RacePanel.tsx). There is no press to feed one: a Gu
// eats out of the storage ring by itself, so this page says what it eats, how long that lasts and where more is found.
//
// A press that spends or loses something names what it was offered for, so one pressed again on an old page does nothing.
import { FOOD_WARNING_DAYS, GU_BY_ID, GU_GRADE_MULT, GU_LIST, GU_MAX_GRADE, KILLER_MOVES, STARVE_DAYS, type GuDef, type KillerMoveDef } from '../data/gu';
import { itemName } from '../data/itemNames';
import { RACE_NUMBERS, raceOf } from '../data/races';
import { DAY_REAL_SEC } from '../data/time';
import type { Modifier } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount, an, andList } from '../engine/numText';
import type { GameState, GuInstance } from '../engine/state';
import { usableSources } from '../engine/systems/codex';
import { guLarder, type GuStockLine } from '../engine/systems/foundationsClarity';
import { activeKillerMoves, capacity, daysOfFood, guCanStarve, guDef, guFoodAfter, guUnlocked, refineBlocker, upkeepOf, upwardBlocker, upwardCost, used, weightOf } from '../engine/systems/gu';
import { haveForCost } from '../engine/systems/inventory';
import { guTended, tendedGu } from '../engine/systems/races';
import { skillLevel } from '../engine/systems/skills';
import { isUnlocked } from '../engine/systems/tutorial';
import { describeModifier, duration } from '../ui/format';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const TITLE = 'Your Gu';
const back = (to = 'home', label = 'Back'): Button => button(to, label);
/** A number out of a button's id, or -1. */
const whole = (t: string | undefined): number => (/^\d{1,9}$/.test(t ?? '') ? Number(t) : -1);
/** The page they asked for of a long list, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string): { rows: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.max(0, Math.min(n, last));
  return { rows: all.slice(at * LONG, (at + 1) * LONG), more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

/** In-game days as the real time they take, as the website tells them. */
const realTime = (days: number): string => duration(days * DAY_REAL_SEC);
const MEAL = `${DAY_REAL_SEC / 60} minutes`;
/** Food this low is worth a word before it is gone (the website's own line). */
const LOW = FOOD_WARNING_DAYS * 2;

/** One of their own Gu, by the number on a button. */
const heldOf = (s: GameState, t: string | undefined): GuInstance | undefined => s.gu.held.find((x) => x.uid === whole(t) && !!guDef(x));
/** The hungriest first, then as they were refined. */
const ordered = (s: GameState): GuInstance[] => s.gu.held.filter((x) => guDef(x)).sort((a, b) => b.hungryDays - a.hungryDays);
const nameOf = (inst: GuInstance): string => guDef(inst)!.name;
const gives = (mods: Modifier[], times = 1): string => mods.map((m) => describeModifier(m.key, m.value * times)).join(', ');
const times = (n: number): string => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
/** What its grade makes of it while it is awake. */
const awake = (grade: number): number => 1 + GU_GRADE_MULT * grade;

/** How it fares, in words. */
function fares(s: GameState, inst: GuInstance): string {
  const food = daysOfFood(s, inst);
  if (inst.hungryDays > 0) {
    const then = guTended(s, inst.uid) ? 'Your swarm wakes it at its next meal' : food >= 1 ? 'Its food is in your ring: it wakes at its next meal' : guCanStarve(s) ? `It dies in ${realTime(Math.max(0, STARVE_DAYS - inst.hungryDays))} unless it is fed` : 'Your Dao of Gu keeps it alive. Feed it and it wakes';
    return `Asleep from hunger. ${then}`;
  }
  const fed = guTended(s, inst.uid) ? 'Fed by your swarm' : food < 1 ? 'Hungry: not enough food for the next meal' : food < FOOD_WARNING_DAYS ? `Hungry soon: food for ${realTime(food)}` : `Fed. Food for ${realTime(food)}`;
  return upwardBlocker(s, inst.uid) ? fed : `${fed}. Ready to refine upward`;
}

/** Why there is nothing here for them yet, or null. */
const closed = (s: GameState): string[] | null => (isUnlocked(s, 'gu') && guUnlocked(s) ? null : [`${UNLOCK_BY_KEY.gu.requirement} before you can keep something alive inside you. Until then the worms would simply eat you.`]);

/** What asks for them today: who sleeps, and what food is running out. */
function today(s: GameState): string[] {
  const all = ordered(s);
  if (!all.length) return ['Your aperture is empty. Quieter, and cheaper.'];
  const asleep = all.filter((x) => x.hungryDays > 0);
  const low = guLarder(s).lines.filter((l) => l.days < LOW);
  const says = [
    ...(asleep.length ? [`${nameOf(asleep[0])}: ${fares(s, asleep[0]).replace('Asleep', 'asleep')}.${asleep.length > 1 ? ` ${asleep.length - 1} more ${asleep.length === 2 ? 'sleeps' : 'sleep'} too.` : ''}`] : []),
    ...low.slice(0, 2).map((l) => (l.days < 1 ? `Not enough ${itemName(l.itemId)} for the next meal: you hold ${amount(l.have)} of ${amount(l.perDay)}.` : `${itemName(l.itemId)} runs out in ${duration(l.realSec)}.`)),
    ...(low.length > 2 ? [`${low.length - 2} more of what they eat ${low.length === 3 ? 'runs' : 'run'} low.`] : []),
  ];
  return says.length ? says : ['Nothing needs you today. They are fed.'];
}

export const guHome = (g: Game): Page => homePage(g, 0);

function homePage(g: Game, n: number): Page {
  const s = g.state;
  const why = closed(s);
  if (why) return { title: TITLE, sub: '', text: [], notes: why, buttons: [] };
  const all = ordered(s);
  const { rows, more } = turn(all, n, (p) => `held:${p}`);
  const ready = listed(s).filter((d) => !refineBlocker(s, d.id)).length;
  const working = activeKillerMoves(s).length;
  const low = guLarder(s).lines.filter((l) => l.days < LOW).length;
  return {
    title: TITLE, sub: `${used(s)} of ${capacity(s)} of the aperture taken`, text: today(s),
    notes: all.length ? [`They eat out of your storage ring by themselves, once every ${MEAL}.`] : ['Each Gu gives one ability, and each one eats every single day.'],
    buttons: [
      ...rows.map((x) => button(`gu:${x.uid}`, nameOf(x), fares(s, x))), ...more,
      ...(all.length ? [button('food:0', 'What they eat', low ? `${low} running low` : 'Enough for now')] : []),
      ...(movesInReach(s).length ? [button('moves:0', 'Killer moves', working ? `${working} ready` : 'What certain Gu do together')] : []),
      button('kinds:0', 'Refine a new Gu', ready ? `${ready} ready to refine` : 'None ready to refine yet'),
    ],
  };
}

export function guPress(g: Game, id: string): Came {
  const s = g.state;
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (closed(s)) return show(guHome(g));
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  const [verb, a = '', b = ''] = id.split(':');
  switch (verb) {
    case 'held': return show(homePage(g, whole(a)));
    case 'food': return show(foodPage(g, whole(a)));
    case 'stock': {
      const line = guLarder(s).lines.find((l) => l.itemId === a);
      return show(line ? stockPage(g, line) : foodPage(g, 0));
    }
    case 'moves': return show(movesPage(g, whole(a)));
    case 'move': {
      const move = movesInReach(s).find((k) => k.id === a);
      return show(move ? movePage(g, move) : movesPage(g, 0));
    }
    case 'kinds': return show(kindsPage(g, whole(a)));
    case 'kind': case 'make': case 'made': {
      const def = listed(s).find((d) => d.id === a);
      if (!def) return show(kindsPage(g, 0));
      if (verb === 'kind' || refineBlocker(s, def.id)) return show(kindPage(g, def));
      // Named by how many were ever refined: one let go since is not refined anew by an old page.
      if (verb === 'make' || whole(b) !== s.gu.refined) return show(makePage(g, def));
      return pressed(() => g.refineGu(def.id), () => {
        const inst = s.gu.held.find((x) => x.defId === def.id);
        return inst ? guPage(g, inst) : kindPage(g, def);
      });
    }
  }
  const inst = heldOf(s, a);
  if (!inst) return show(guHome(g));
  const its = (): Page => (heldOf(s, a) ? guPage(g, inst) : guHome(g));
  switch (verb) {
    case 'raise': return show((inst.grade ?? 0) < GU_MAX_GRADE ? raisePage(g, inst) : its());
    case 'raised': return whole(b) === (inst.grade ?? 0) && !upwardBlocker(s, inst.uid) ? pressed(() => g.refineGuUpward(inst.uid), its) : show(its());
    case 'tend': return raceOf(s).id === 'guspirit' && !guTended(s, inst.uid) ? pressed(() => g.sendSwarm('tend', inst.uid), its) : show(its());
    case 'untend': return guTended(s, inst.uid) ? pressed(() => g.sendSwarm('tend', null), its) : show(its());
    case 'release': return show(releasePage(g, inst));
    case 'released': return pressed(() => g.releaseGu(inst.uid), () => guHome(g));
    default: return show(its());
  }
}

// ---- One that lives in them

function guPage(g: Game, inst: GuInstance): Page {
  const s = g.state;
  const def = guDef(inst)!;
  const grade = inst.grade ?? 0;
  const eats = upkeepOf(inst, s);
  const asleep = inst.hungryDays > 0;
  const why = upwardBlocker(s, inst.uid);
  const tended = guTended(s, inst.uid);
  const other = tendedGu(s);
  return {
    title: def.name, sub: `Rank ${weightOf(inst)}${grade ? `, refined upward ${times(grade)}` : ''}`, text: [`${def.ability}.`, `${fares(s, inst)}.`],
    notes: [
      `${asleep ? 'Asleep it gives nothing. Awake it gives' : 'It gives'} ${gives(def.modifiers, awake(grade))}.`,
      tended ? 'It eats none of your food while your swarm tends it.' : `It eats ${amount(eats.qty)} ${itemName(eats.itemId)} every ${MEAL}. You hold ${amount(haveForCost(s, eats.itemId))}.`,
      ...(grade >= GU_MAX_GRADE ? ['Refined as far upward as it goes.'] : []),
    ],
    buttons: [
      ...(grade < GU_MAX_GRADE ? [button(`raise:${inst.uid}`, `Refine it upward, to rank ${weightOf(inst) + 1}`, why ?? 'Ready')] : []),
      ...(tended ? [button(`untend:${inst.uid}`, 'Call your swarm back from it', 'It eats from your ring again')] : [button(`stock:${eats.itemId}`, `Its food: ${itemName(eats.itemId)}`, 'How long it lasts, and where more is found')]),
      ...(raceOf(s).id === 'guspirit' && !tended ? [button(`tend:${inst.uid}`, 'Have your swarm tend it', other ? `It leaves the ${nameOf(other)}` : `It eats nothing of yours, for ${RACE_NUMBERS.swarmHpPct}% of your vitality`)] : []),
      button(`release:${inst.uid}`, 'Let it go'), back(),
    ],
  };
}

type Cost = { stones: number; items: { itemId: string; qty: number }[] };
const costLine = (s: GameState, c: Cost): string => `It takes ${[`${amount(c.stones)} spirit stones (you have ${amount(Math.floor(s.spiritStones))})`, ...c.items.map((i) => `${amount(i.qty)} ${itemName(i.itemId)} (you hold ${amount(haveForCost(s, i.itemId))})`)].join(', ')}.`;
/** When the price is paid in what their Gu eat, and leaves them little. */
const hungerAfter = (s: GameState, c: Cost): string[] => c.items.flatMap((i) => {
  const left = guFoodAfter(s, i.itemId, i.qty);
  if (!left || left.days >= LOW) return [];
  return [`The Gu you hold eat ${amount(left.perDay)} ${itemName(i.itemId)} a meal: ${left.days > 0 ? `after this, ${realTime(left.days)} of it is left` : 'this leaves too little for the next'}.`];
});

function raisePage(g: Game, inst: GuInstance): Page {
  const s = g.state;
  const def = guDef(inst)!;
  const grade = inst.grade ?? 0;
  const cost = upwardCost(inst);
  const why = upwardBlocker(s, inst.uid);
  const eats = upkeepOf(inst, s);
  return {
    title: 'Refine it upward', sub: def.name, text: ['Another of its kind is refined into it, for good.', costLine(s, cost)],
    notes: [
      `It would give ${gives(def.modifiers, awake(grade + 1))}. ${inst.hungryDays > 0 ? 'Awake it gives' : 'Now it gives'} ${gives(def.modifiers, awake(grade))}.`,
      `It grows a rank heavier, and ${amount(Math.max(0, capacity(s) - used(s)))} of the aperture is free.`,
      `It would eat ${amount(upkeepOf({ ...inst, grade: grade + 1 }, s).qty)} ${itemName(eats.itemId)} a meal, not ${amount(eats.qty)}.`,
      ...(why ? [] : hungerAfter(s, cost)),
    ],
    buttons: [button(`raised:${inst.uid}:${grade}`, 'Refine it upward', why ?? '', !why), back(`gu:${inst.uid}`, why ? 'Back' : 'Not now')],
  };
}

function releasePage(g: Game, inst: GuInstance): Page {
  const s = g.state;
  const def = guDef(inst)!;
  const grade = inst.grade ?? 0;
  const broken = activeKillerMoves(s).filter((k) => k.gu.includes(inst.defId));
  return {
    title: `Let the ${def.name} go?`, sub: `Rank ${weightOf(inst)}`, text: ['It does not survive outside you, and refining another costs the same again.'],
    notes: [
      `Lost with it: ${gives(def.modifiers, awake(grade))}.`,
      ...(grade ? [`What it cost to refine it upward ${times(grade)} is lost too.`] : []),
      ...(broken.length ? [`Without it you lose the killer ${broken.length === 1 ? 'move' : 'moves'} ${broken.map((k) => k.name).join(' and ')}.`] : []),
    ],
    buttons: [back(`gu:${inst.uid}`, 'Keep it'), button(`released:${inst.uid}`, 'Let it go')],
  };
}

// ---- What they eat

const lasts = (l: GuStockLine): string => (l.days < 1 ? 'Not enough for the next meal' : `Lasts ${duration(l.realSec)}`);

function foodPage(g: Game, n: number): Page {
  const s = g.state;
  if (!ordered(s).length) return guHome(g);
  const larder = guLarder(s);
  const { rows, more } = turn(larder.lines, n, (p) => `food:${p}`);
  const tended = tendedGu(s);
  return {
    title: 'What they eat', sub: '', text: [`They eat once an in-game day, every ${MEAL}, out of your storage ring. Keep it there and they feed themselves.`],
    notes: [
      larder.canDie ? `One left unfed falls asleep and gives nothing until it eats. After ${duration(larder.starveSec)} unfed, it dies.` : 'One left unfed falls asleep and gives nothing until it eats. Your Dao of Gu keeps it from dying.',
      ...(tended && guTended(s, tended.uid) ? [`Your swarm feeds the ${nameOf(tended)}.`] : []),
      ...(s.gu.starved > 0 ? [`Starved to death so far: ${amount(s.gu.starved)}.`] : []),
    ],
    buttons: [...rows.map((l) => button(`stock:${l.itemId}`, `${itemName(l.itemId)} (you hold ${amount(l.have)})`, `${lasts(l)}, at ${amount(l.perDay)} a meal`)), ...more, back()],
  };
}

function stockPage(g: Game, l: GuStockLine): Page {
  const from = usableSources(g.state, l.itemId).filter((x) => x.ok).slice(0, 3).map((x) => plain(x.text));
  return {
    title: itemName(l.itemId), sub: `You hold ${amount(l.have)}`, text: [`${lasts(l)}.`],
    notes: [
      `${amount(l.perDay)} eaten every ${MEAL}, by the ${andList(l.eaters)}.`,
      ...(l.without ? [`Without the ${l.without.name}, it would last ${duration(l.without.realSec)}.`] : []),
      from.length ? `Found: ${from.join('; ')}.` : 'You know no way to get more of it yet.',
    ],
    buttons: [back('food:0', 'What they eat'), back('home', 'Your Gu')],
  };
}

// ---- Refining a new one

/** What they could hold now but for its price and its room: their taming and their realm are enough. */
const within = (s: GameState, d: GuDef): boolean => skillLevel(s, 'beastTaming') >= d.tamingLevel && s.player.realm >= (d.realmReq ?? 0);
/** Those within reach that they do not hold, the ready first, and the next one to come. (The website hides an immortal one until three realms before its own.) */
function listed(s: GameState): GuDef[] {
  const free = GU_LIST.filter((d) => !s.gu.held.some((x) => x.defId === d.id));
  const next = free.find((d) => !within(s, d) && s.player.realm >= (d.realmReq ?? 0) - 3);
  const open = free.filter((d) => within(s, d));
  const ready = new Set(open.filter((d) => !refineBlocker(s, d.id)));
  return [...open.filter((d) => ready.has(d)), ...open.filter((d) => !ready.has(d)), ...(next ? [next] : [])];
}

function kindsPage(g: Game, n: number): Page {
  const s = g.state;
  const all = listed(s);
  const { rows, more } = turn(all, n, (p) => `kinds:${p}`);
  return {
    title: 'Refine a new Gu', sub: `${amount(Math.max(0, capacity(s) - used(s)))} of the aperture free`, text: ['Rank is weight: a Gu of rank 5 takes five times the room of a rank 1.'],
    notes: [
      'The aperture widens with your realm and with tempered spiritual sense.',
      ...(all.length ? [] : ['There is no other Gu for you to refine now.']),
      ...(s.player.realm < 6 ? ['Immortal Gu, ranks 6 to 9, wait in the immortal realms.'] : []),
      ...(s.gu.refined > 0 ? [`Refined so far: ${amount(s.gu.refined)}.`] : []),
    ],
    buttons: [...rows.map((d) => button(`kind:${d.id}`, `${d.name}, rank ${d.rank}`, refineBlocker(s, d.id) ?? 'Ready to refine')), ...more, back()],
  };
}

/** What one of this kind would eat of theirs, the savings of their Dao counted. */
const wouldEat = (s: GameState, d: GuDef) => upkeepOf({ uid: 0, defId: d.id, hungryDays: 0, fedTotal: 0, refinedAt: 0, grade: 0 }, s);
const priceOf = (d: GuDef): Cost => ({ stones: d.refineCost, items: d.refineInputs });

function kindPage(g: Game, d: GuDef): Page {
  const s = g.state;
  const why = refineBlocker(s, d.id);
  const eats = wouldEat(s, d);
  return {
    title: d.name, sub: `Rank ${d.rank}, and takes ${d.rank} of the aperture`, text: [d.description, `${d.ability}.`],
    notes: [`It gives ${gives(d.modifiers)}.`, `It eats ${amount(eats.qty)} ${itemName(eats.itemId)} every ${MEAL}. You hold ${amount(haveForCost(s, eats.itemId))}.`, costLine(s, priceOf(d))],
    buttons: [button(`make:${d.id}`, 'Refine it', why ?? 'Ready to refine', !why), back('kinds:0')],
  };
}

function makePage(g: Game, d: GuDef): Page {
  const s = g.state;
  const eats = wouldEat(s, d);
  return {
    title: `Refine ${an(d.name)}?`, sub: '', text: [costLine(s, priceOf(d))],
    notes: [`It will eat ${amount(eats.qty)} ${itemName(eats.itemId)} every ${MEAL} for as long as it lives, and falls asleep without.`, ...hungerAfter(s, priceOf(d))],
    buttons: [button(`made:${d.id}:${s.gu.refined}`, 'Refine it'), back(`kind:${d.id}`, 'Not now')],
  };
}

// ---- Killer moves

/** The website's rule: once they hold a Gu, the moves whose Gu are all theirs already or of a realm they have reached. */
const movesInReach = (s: GameState): KillerMoveDef[] => (s.gu.held.length ? KILLER_MOVES.filter((k) => k.gu.every((id) => s.gu.held.some((x) => x.defId === id) || (GU_BY_ID[id].realmReq ?? 0) <= s.player.realm)) : []);
const ofKind = (s: GameState, id: string): GuInstance | undefined => s.gu.held.find((x) => x.defId === id);

function moveState(s: GameState, k: KillerMoveDef): string {
  if (activeKillerMoves(s).some((x) => x.id === k.id)) return 'Ready';
  const missing = k.gu.filter((id) => !ofKind(s, id));
  const names = (missing.length ? missing : k.gu.filter((id) => ofKind(s, id)!.hungryDays > 0)).map((id) => GU_BY_ID[id].name).join(' and ');
  return missing.length ? `You lack the ${names}` : `Resting: the ${names} must wake`;
}

function movesPage(g: Game, n: number): Page {
  const s = g.state;
  const all = movesInReach(s);
  if (!all.length) return guHome(g);
  const on = new Set(activeKillerMoves(s).map((k) => k.id));
  const { rows, more } = turn([...all].sort((a, b) => Number(on.has(b.id)) - Number(on.has(a.id))), n, (p) => `moves:${p}`);
  return {
    title: 'Killer moves', sub: `${on.size} ready`, text: ['Certain Gu held together, all awake, make a killer move on top of their own abilities.'], notes: ['A killer move’s growth multiplies your other bonuses rather than adding to them.'],
    buttons: [...rows.map((k) => button(`move:${k.id}`, k.name, moveState(s, k))), ...more, back()],
  };
}

function movePage(g: Game, k: KillerMoveDef): Page {
  const s = g.state;
  return {
    title: k.name, sub: moveState(s, k), text: [k.description],
    notes: [`It gives ${gives(k.modifiers)}.`, ...k.gu.map((id) => { const x = ofKind(s, id); return `${GU_BY_ID[id].name}: ${x ? (x.hungryDays > 0 ? 'asleep' : 'awake') : 'not with you'}.`; })],
    buttons: [...k.gu.flatMap((id) => { const x = ofKind(s, id); return x ? [button(`gu:${x.uid}`, `See to the ${GU_BY_ID[id].name}`)] : []; }), back('moves:0')],
  };
}
