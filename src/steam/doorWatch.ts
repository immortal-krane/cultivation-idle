// The town watch: what threatens the town, what prowls its land, their name there, and what the town is to them. A guard
// tells it, a press past the request board (doors.ts). The website's siege, gate warden, land terror, "Here you are", throne
// and clan towns (ui/InvasionPanel.tsx, ui/pages/WorldEventsPage.tsx, ui/Wilds.tsx, ui/Renown.tsx, ui/Arcs.tsx,
// ui/pages/ClanPage.tsx), as pages. Who marches, what is paid and what a name costs are the engine's, and every press is that
// page's button.
//
// A terror is not fought from here: on Steam they walk into its lair (terror.ts). A button's id is what it does and what it is
// about, parted by colons, a black stall's lot last (it has colons of its own).
import { PRETENDER_ANSWER_DAYS } from '../data/arcs';
import { MONSTERS, REGIONS } from '../data/combat';
import { INVASION_KINDS } from '../data/invasions';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { PUPPET_BY_ITEM } from '../data/puppets';
import { realmStageName } from '../data/realms';
import { NEMESIS_WOUND_PCT } from '../data/renown';
import { SECT_BY_ID } from '../data/sects';
import { SETTLEMENT_BY_ID, SETTLEMENT_BY_REGION, TIERS } from '../data/settlements';
import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../data/time';
import type { MonsterDef } from '../data/types';
import { wallClock } from '../engine/clock';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { GameState } from '../engine/state';
import { answerPuppets, puppetDuelStats } from '../engine/systems/abode';
import { answerBlocker, coronationCost, kingdomOf, throneBlocker, throneHeld, throneOdds, throneTaxPerDay } from '../engine/systems/arcs';
import {
  comesToRetake, contestableTowns, contestBlocker, familyDuelStats, garrison, holdChance, townBuyPrice, townDealBlocker, townHolder, townRentPrice, townTribute,
} from '../engine/systems/clan';
import { invasionLabels, placeDeeds } from '../engine/systems/foundationsWorld';
import { puppetPostNote } from '../engine/systems/foundationsWorkshop';
import { invasionBlocker, townFallen, townWarden, WARDEN_PURSE } from '../engine/systems/invasion';
import { currentRegionId, isTravelling, regionName } from '../engine/systems/place';
import { duelPower, powerAgainst } from '../engine/systems/power';
import { monsterDuelStats } from '../engine/systems/quickFight';
import {
  answerWords, barredHere, blackBlocker, blackLots, fameOffHere, heroBlocker, heroOffer, infamyMarkupHere, maskOn, nemesisLeftSec, nemesisOdds, renown, renownIn, renownWords,
} from '../engine/systems/renown';
import { playerDuelStats, type DuelStats } from '../engine/systems/rivals';
import { inSeclusion } from '../engine/systems/seclusion';
import { isUnlocked } from '../engine/systems/tutorial';
import { whoKnowsYou } from '../engine/systems/whoKnowsYou';
import { terrorOf } from '../engine/systems/wilds';
import { handHabitLine } from './terror';
import { about, duration, pct } from '../ui/format';
import { MASK_TERMS } from '../ui/maskWords';
import { chancePct } from '../ui/oddsText';
import { powerTone } from '../ui/powerTone';
import type { TownDoor } from './doors';
import { STAGE_WORDS } from './folk';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const stones = (n: number): string => `${amount(n)} spirit ${n === 1 ? 'stone' : 'stones'}`;
const purse = (s: GameState): string => `You carry ${stones(s.spiritStones)}.`;
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
/** Days of the world, with the time they take: a day is four minutes long. */
const days = (n: number): string => `${n === 1 ? 'a day' : `${n} days`} of the world (${about(n * DAY_REAL_SEC)})`;
const today = (s: GameState): number => Math.floor(s.time.worldSec / DAY_REAL_SEC);
const puppetName = (id: string): string => PUPPET_BY_ITEM[id]?.name ?? ITEMS[id]?.name ?? id;
const beast = (id: string): string => MONSTERS[id]?.name ?? 'something nobody has named';
/** How strong a foe is beside a fighter, in the website's words. */
const beside = (me: DuelStats, them: DuelStats, isBeast: boolean): string => powerTone(powerAgainst(me, them, isBeast).theirs, duelPower(me).power).word;

/** The engine asks this of every fight one goes out to, and tells it only in the Chronicle. */
const sealed = (s: GameState): string | null =>
  isTravelling(s) ? 'You are on the road. Wait until you arrive.' : inSeclusion(s) ? 'Your door is sealed. Break your seclusion first.' : null;

export function watchHome(g: Game, door: TownDoor, words: string): Page {
  const s = g.state;
  const a = s.invasion.active;
  const terror = terrorOf(s, door.land);
  const k = kingdomOf(door.land);
  const warden = townWarden(s);
  const r = renown(s);
  const pressing = r.nemesis && r.nemesis.waitingSec !== null ? `${r.nemesis.name} waits for you` : r.rumour ? 'A rumour is going round' : r.hero ? 'You carry a hero’s request' : '';
  return {
    title: door.town.name, sub: 'What the watch knows', text: [...(words ? [words] : []), threat(s, door)], notes: [],
    buttons: [
      ...(a ? [button('gate', `The gate of ${SETTLEMENT_BY_ID[a.townId]?.name ?? 'the town'}`, s.action?.type === 'invasion' ? 'You are holding it now' : 'You are not there')] : []),
      button('prowl', `What prowls ${regionName(door.land)}`, terror ? (terror.stage === 'slain' ? `${terror.def.name} is dead` : `They speak of ${terror.def.name}`) : ''),
      button('name', 'What they say of you', pressing || nameHere(s, door.land)),
      button('town', 'The town, and what you are to it'),
      ...(k ? [button('crown', k.name, throneHeld(s)?.id === k.id ? (s.arcs.pretender ? 'A pretender contests your throne' : 'You hold its throne') : `Ruled by ${k.ruler}`)] : []),
      ...(warden || answerPuppets(s).length ? [button('warden:0', 'The gate warden', warden ? puppetName(warden) : 'Nobody')] : []),
    ],
  };
}

/** What stands over the town now: a siege here or elsewhere, a host on its way, the shutters of a fallen town, or nothing. */
function threat(s: GameState, door: TownDoor): string {
  const now = wallClock();
  const { active: a, coming: c, fallen, nextAt } = s.invasion;
  const said: string[] = [];
  if (a) said.push(`${INVASION_KINDS[a.kind].name} is at the gate of ${SETTLEMENT_BY_ID[a.townId]?.name ?? 'a town'}. It falls in ${duration((a.endsAt - now) / 1000)} if nobody holds it.`);
  else if (c) said.push(`${INVASION_KINDS[c.kind].name} gathers in ${regionName(c.from)}, marching on ${SETTLEMENT_BY_ID[c.townId]?.name ?? 'a town'}. It reaches the gate in ${about(Math.max(0, (nextAt - now) / 1000))}.`);
  if (townFallen(s, door.town.id, now)) said.push(`${door.town.name} fell to a siege nobody met. Its stalls and its hall are shut for ${duration((fallen[door.town.id] - now) / 1000)} more.`);
  return said.length ? said.join(' ') : 'No siege is at any town’s gate, and the watch has seen none gathering.';
}

export function watchPress(g: Game, door: TownDoor, id: string): Came {
  const s = g.state;
  const [verb, ...rest] = id.split(':');
  const what = rest.join(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  /** The press first, then the page as it leaves it. What stops it is said, and nothing is pressed. */
  const pressed = (why: string | null, press: () => void, page: () => Page): Came => {
    const toast = why ?? chronicled(g, press);
    return show(page(), toast);
  };
  const k = kingdomOf(door.land);
  const [crown, name, town] = [() => crownPage(g, door), () => namePage(g, door), () => townPage(g, door)];
  switch (verb) {
    case 'gate': return show(gatePage(g, door));
    case 'defend': return pressed(sealed(s) ?? invasionBlocker(g), () => g.defendTown(), () => gatePage(g, door));
    case 'prowl': return show(prowlPage(g, door));
    case 'warden': return show(wardenPage(g, whole(what)));
    case 'post':
      if (answerPuppets(s).includes(what)) g.setTownWarden(what);
      return show(wardenPage(g, 0));
    case 'recall':
      if (townWarden(s)) g.setTownWarden(null);
      return show(wardenPage(g, 0));
    case 'name': return show(name());
    case 'lands': return show(landsPage(g));
    case 'take': return pressed(null, () => g.takeHeroRequest(), name);
    case 'hand': return pressed(null, () => g.finishHeroRequest(), name);
    case 'giveUp': return show(renown(s).hero ? giveUpPage(g) : name());
    case 'drop':
      if (renown(s).hero) g.dropHeroRequest();
      return show(name());
    case 'stall': return show(stallPage(g, door));
    case 'lot': return pressed(null, () => g.buyBlackLot(what), () => stallPage(g, door));
    case 'nemesis': return show(nemesisPage(g) ?? name());
    case 'meet': return pressed(null, () => g.faceNemesis(), name);
    case 'mask': return show(maskPage(g) ?? name());
    case 'wear':
      if (what === 'on' || what === 'off') g.wearMask(what === 'on');
      return show(maskPage(g) ?? name());
    case 'town': return show(town());
    case 'rent': return dealsOpen(s) ? pressed(null, () => g.rentTown(door.town.id), town) : show(town());
    case 'buy': return show(dealsOpen(s) && !townDealBlocker(s, door.town.id, 'buy') ? buyPage(g, door) : town());
    case 'deeds': return dealsOpen(s) ? pressed(null, () => g.buyTown(door.town.id), town) : show(town());
    case 'storm': return show(dealsOpen(s) && !contestBlocker(s, door.town.id, wallClock()) ? stormPage(g, door) : town());
    case 'charge': return dealsOpen(s) ? pressed(null, () => g.contestTown(door.town.id), town) : show(town());
    case 'crown': return show(crown());
    case 'claim': return show(k && !(sealed(s) ?? throneBlocker(s, k)) ? claimPage(g, k.name) : crown());
    case 'crownMe': return k ? pressed(sealed(s) ?? throneBlocker(s, k), () => g.claimThrone(k.id), crown) : show(crown());
    case 'answer': return show(mine(s, door) && !(sealed(s) ?? answerBlocker(s)) ? answerPage(g) : crown());
    case 'fight': return mine(s, door) ? pressed(sealed(s) ?? answerBlocker(s), () => g.answerPretender(), crown) : show(crown());
    case 'order':
      if (mine(s, door) && (what === 'on' || what === 'off')) g.setAnswerAway(what === 'on');
      return show(crown());
    case 'leave': return show(mine(s, door) && !s.arcs.pretender ? leavePage(g) : crown());
    case 'abdicate': return mine(s, door) && !s.arcs.pretender ? pressed(null, () => g.abdicate(), crown) : show(crown());
  }
  return show(watchHome(g, door, ''));
}

/** A page's number out of a button's id. Anything else is the first page. */
const whole = (t: string): number => (/^\d{1,4}$/.test(t) ? Number(t) : 0);
const back = button('home', 'Back');

// ---- The gate

function gatePage(g: Game, door: TownDoor): Page {
  const s = g.state;
  const a = s.invasion.active;
  const said = invasionLabels(s, wallClock(), duration, puppetName);
  if (!a || !said) return { title: 'The gate', sub: '', text: [threat(s, door)], notes: [], buttons: [back] };
  const leader = MONSTERS[a.force[a.force.length - 1]];
  const at = s.action?.type === 'invasion' ? s.action.index : null;
  const why = sealed(s) ?? invasionBlocker(g);
  return {
    title: `The gate of ${SETTLEMENT_BY_ID[a.townId]?.name ?? 'the town'}`, sub: `${duration((a.endsAt - wallClock()) / 1000)} before it falls`,
    text: [at === null ? said.actor : `You are at the gate: ${at + 1} of ${a.force.length}, against ${beast(a.force[at])}.`, said.claim],
    notes: [
      ...(leader ? [`${leader.name} is ${beside(playerDuelStats(g), monsterDuelStats(leader), true)}.`] : []),
      `They come one after another: ${counted(a.force).join(', ')}.`,
      'There is no rest between them: the vitality one takes stays gone for the next. Fall, and you may go out again, from the first.',
    ],
    buttons: [...(at === null ? [button('defend', 'Go out to meet them', why ?? 'What you are doing now stops', !why)] : []), back],
  };
}
/** The line at the gate, those of a kind together. */
function counted(force: string[]): string[] {
  const n = new Map<string, number>();
  for (const id of force) n.set(id, (n.get(id) ?? 0) + 1);
  return [...n].map(([id, many]) => (many > 1 ? `${many} ${beast(id)}` : beast(id)));
}

function wardenPage(g: Game, n: number): Page {
  const s = g.state;
  const who = townWarden(s);
  const { rows, more } = turn(answerPuppets(s).filter((id) => id !== who), n, (p) => `warden:${p}`);
  const post = puppetPostNote(s, { kind: 'gate' });
  const a = s.invasion.active;
  const leader = a ? MONSTERS[a.force[a.force.length - 1]] : null;
  const stats = who ? puppetDuelStats(g, who) : null;
  return {
    title: 'The gate warden', sub: who ? puppetName(who) : 'Nobody',
    text: ['A combat puppet can hold the gate when a siege’s time runs out and you have not met it.'],
    notes: [
      `It leaves your ring and fights the invaders’ leader with its own strength. Held this way, a town pays ${Math.round(WARDEN_PURSE * 100)}% of its purse and no spoils.`,
      ...(leader && stats ? [`${leader.name}, at the gate now, is ${beside(stats, monsterDuelStats(leader), true).replace(/\byour?\b/, (w) => (w === 'you' ? 'it' : 'its'))}.`] : []),
      ...(post.now ? [post.now] : []), ...(post.elsewhere ? [post.elsewhere] : []),
    ],
    buttons: [...rows.map((id) => button(`post:${id}`, `Post the ${puppetName(id)}`)), ...more, ...(who ? [button('recall', 'Call it home', 'A siege nobody meets is then lost')] : []), back],
  };
}
/** The part of a list on this page, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string): { rows: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(n, last);
  return { rows: all.slice(at * LONG, (at + 1) * LONG), more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

// ---- The land's beasts, and its terror

/** What it is known to leave: what it often has, or anything at all once one has fallen to them (the combat page's rule, as hunts.ts has it). */
function leaves(s: GameState, m: MonsterDef): string {
  const met = (s.stats[`kill_${m.id}`] ?? 0) > 0;
  const names = [...new Set(m.loot.filter((l) => met || (l.chance ?? 1) > 0.1).map((l) => ITEMS[l.itemId]?.name ?? ''))].filter(Boolean);
  return names.length ? ` Leaves ${names.slice(0, 3).join(', ')}${names.length > 3 ? ' and more' : ''}.` : '';
}

function prowlPage(g: Game, door: TownDoor): Page {
  const s = g.state;
  const t = terrorOf(s, door.land);
  const known = t?.stage === 'lair' || t?.stage === 'studied';
  const habit = t && t.stage !== 'slain' ? handHabitLine(s, door.land) : null;
  const me = playerDuelStats(g);
  const wild = (REGIONS.find((r) => r.id === door.land)?.monsters ?? []).map((id) => MONSTERS[id]).filter(Boolean).slice(0, LONG);
  return {
    title: `What prowls ${regionName(door.land)}`, sub: t ? t.def.name : '',
    text: t ? [t.def.tale, STAGE_WORDS[t.stage], ...(known ? [`Its lair: ${t.def.lair}. Walk there to go in.`] : []), ...(habit ? [`Its habit: ${habit}`] : [])] : [],
    notes: wild.map((m) => `${m.name}, ${realmStageName(m.realm, m.stage)}: ${beside(me, monsterDuelStats(m), true)}.${leaves(s, m)}`),
    buttons: [back],
  };
}

// ---- Their name

const wordsFor = (s: GameState, land: string): string => {
  const w = renownWords(s, land);
  return [w.fame, w.infamy].filter(Boolean).join(' and ') || 'Unknown';
};
const nameHere = (s: GameState, land: string): string => `Here you are ${wordsFor(s, land)}`;

function namePage(g: Game, door: TownDoor): Page {
  const s = g.state;
  const r = renown(s);
  const here = renownIn(s, door.land);
  const off = fameOffHere(s);
  const more = infamyMarkupHere(s);
  const barred = barredHere(s, 'teahouse');
  const offer = heroOffer(s);
  const heroWhy = heroBlocker(s);
  const waits = nemesisLeftSec(s);
  const lots = blackLots(s);
  return {
    title: nameHere(s, door.land), sub: `Fame ${Math.floor(here.fame)}, infamy ${Math.floor(here.infamy)}`,
    text: [
      whoKnowsYou(s).land,
      ...(offer ? [`They ask a hero to put down ${offer.qty} ${beast(offer.monsterId)}, for ${stones(offer.stones)} and your name.`] : []),
      ...(r.hero ? [`${regionName(r.hero.regionId)} asked you to put down ${r.hero.qty} ${beast(r.hero.monsterId)}. ${heroWhy ?? 'It is done.'}`] : []),
      ...(r.rumour ? [`${plain(r.rumour.text)} ${capital(answerWords(r.rumour.answers))} would answer it.`] : []),
    ],
    notes: [
      ...(off ? [`The market takes ${pct(off)} off for your fame.`] : []),
      ...(more ? [`The market asks ${pct(more)} more for your infamy.`] : []),
      ...(barred ? ['The teahouse and the restaurant shut their doors to you here.'] : []),
      ...(r.nemesis && waits === null ? [`${r.nemesis.name}, ${r.nemesis.why}, is away training to surpass you.`] : []),
      ...(off || more || barred ? [] : ['Fame softens prices and brings a hero’s requests. Infamy bars some doors and opens others. Both come from what you do, land by land.']),
    ],
    buttons: [
      ...(offer ? [button('take', 'Take the hero’s request')] : []),
      ...(r.hero ? [button('hand', 'Hand in the hero’s request', heroWhy ?? '', !heroWhy), button('giveUp', 'Give the request up')] : []),
      ...(r.nemesis && waits !== null ? [button('nemesis', `${r.nemesis.name} is back for you`, `They strike on their own in ${duration(waits)}`)] : []),
      ...(lots.length ? [button('stall', 'A black stall', 'For someone with your name')] : []),
      ...(r.mask && !r.mask.exposed ? [button('mask', `The mask of ${r.mask.name}`, maskOn(s) ? 'You are wearing it' : 'Put away')] : []),
      ...(spokenOf(s).length ? [button('lands', 'Your name, land by land')] : []),
      back,
    ],
  };
}

/** The website's five: the lands that speak of them most. */
const spokenOf = (s: GameState) =>
  Object.entries(renown(s).lands).filter(([, l]) => l.fame >= 1 || l.infamy >= 1).sort((a, b) => b[1].fame + b[1].infamy - (a[1].fame + a[1].infamy)).slice(0, 5);
function landsPage(g: Game): Page {
  const s = g.state;
  const lands = spokenOf(s);
  return {
    title: 'Your name in the world', sub: '', text: lands.length ? [] : ['Nobody anywhere knows your name yet.'],
    notes: lands.map(([id, l]) => `${regionName(id)}: ${wordsFor(s, id)}. Fame ${Math.floor(l.fame)}, infamy ${Math.floor(l.infamy)}.`),
    buttons: [button('name', 'Back')],
  };
}

function giveUpPage(g: Game): Page {
  const h = renown(g.state).hero!;
  return {
    title: 'Give the request up', sub: `${h.qty} ${beast(h.monsterId)}`, text: ['What you have put down for it is not counted again.'],
    notes: [heroBlocker(g.state) ?? 'It is done, and only waits to be handed in.'], buttons: [button('name', 'Keep it'), button('drop', 'Give it up')],
  };
}

function stallPage(g: Game, door: TownDoor): Page {
  const s = g.state;
  const lots = blackLots(s);
  return {
    title: 'A black stall', sub: door.town.name, text: [lots.length ? 'What this land’s beasts drop, no questions asked.' : 'It has nothing for you today.'], notes: [purse(s), 'New lots each day.'],
    buttons: [
      ...lots.map((lot) => {
        const why = blackBlocker(s, lot);
        return button(`lot:${lot.id}`, `${lot.qty} ${itemName(lot.itemId)}, ${stones(lot.price)}`, why ?? '', !why);
      }),
      button('name', 'Back'),
    ],
  };
}

function nemesisPage(g: Game): Page | null {
  const n = renown(g.state).nemesis;
  const left = nemesisLeftSec(g.state);
  if (!n || left === null) return null;
  return {
    title: `${n.name} is back for you`, sub: `They strike on their own in ${duration(left)}`,
    text: [`${n.name}, ${n.why}, has trained a realm stronger, and is matched to you as you are now.`],
    notes: [`Your odds: ${chancePct(nemesisOdds(g))}.`, `Win, and your name goes up. Lose, and you are wounded (${NEMESIS_WOUND_PCT}% cultivation for a while). Nothing is taken.`],
    buttons: [button('name', 'Not yet'), button('meet', 'Meet them')],
  };
}

function maskPage(g: Game): Page | null {
  const m = renown(g.state).mask;
  if (!m || m.exposed) return null;
  return {
    title: `The mask of ${m.name}`, sub: m.on ? 'You are wearing it' : 'Put away', text: [m.on ? `What you do now is the work of ${m.name}.` : 'What you do now is yours.'], notes: [MASK_TERMS],
    buttons: [m.on ? button('wear:off', 'Take the mask off') : button('wear:on', `Put on ${m.name}`), button('name', 'Back')],
  };
}

// ---- The town, and the clan's dealings with it

/** The clan page's own guards: it is open, and the clan is founded. */
const dealsOpen = (s: GameState): boolean => isUnlocked(s, 'clan') && s.clan.founded;

function townPage(g: Game, door: TownDoor): Page {
  const s = g.state;
  const t = door.town;
  const holder = SECT_BY_ID[townHolder(t.id) ?? ''];
  const page: Page = {
    title: t.name, sub: `${TIERS[t.tier].name}${holder ? `, on the ground of the ${holder.name}` : ''}`, text: [t.description, t.specialtyNote],
    notes: placeDeeds(s, door.land, wallClock(), duration).map((d) => `${d.deed}. ${d.changed}`), buttons: [back],
  };
  if (!dealsOpen(s)) {
    if (isUnlocked(s, 'clan')) page.notes.push('A clan of your own could rent or buy a town.');
    return page;
  }
  const tribute = `${stones(townTribute(s, t.id))} a day`;
  const held = s.clan.towns.find((x) => x.id === t.id);
  if (held) {
    const comes = !held.bought && holder ? (comesToRetake(s, holder.id) ? ` When the ${holder.name} comes for it, it holds ${pct(holdChance(s, t.id))} of the time.` : ` The ${holder.name} does not come for it.`) : '';
    page.notes.push(`Your clan ${held.bought ? 'bought it outright' : 'took it'}, and it pays ${tribute}.${comes}`);
    return page;
  }
  const lease = (s.clan.leases ?? []).find((x) => x.id === t.id);
  const noRent = townDealBlocker(s, t.id, 'rent');
  const noBuy = townDealBlocker(s, t.id, 'buy');
  if (lease) page.notes.push(`Your clan rents it for ${days(Math.max(0, lease.untilDay - today(s)))} more. It pays ${tribute}.`);
  else page.buttons.unshift(button('rent', `Rent it for a month, ${stones(townRentPrice(s, t.id))}`, noRent ?? `Pays ${tribute} and runs a caravan for ${days(DAYS_PER_MONTH)}`, !noRent));
  page.buttons.unshift(button('buy', `Buy the town, ${stones(townBuyPrice(s, t.id))}`, noBuy ?? `Pays ${tribute}, for the rest of this life`, !noBuy));
  if (holder && contestableTowns(s, wallClock()).some((x) => x.id === t.id)) {
    const no = contestBlocker(s, t.id, wallClock());
    page.buttons.unshift(button('storm', 'Storm its gate', no ?? `You are at war with the ${holder.name}`, !no));
  }
  return page;
}

function buyPage(g: Game, door: TownDoor): Page {
  const s = g.state;
  const price = stones(townBuyPrice(s, door.town.id));
  return {
    title: `Buy ${door.town.name}`, sub: price, text: [`It is the clan’s for the rest of this life, and no sect comes for it. It pays ${stones(townTribute(s, door.town.id))} a day.`],
    notes: [purse(s)], buttons: [button('town', 'Not now'), button('deeds', `Buy it, ${price}`)],
  };
}

function stormPage(g: Game, door: TownDoor): Page {
  const us = familyDuelStats(g);
  return {
    title: `Storm the gate of ${door.town.name}`, sub: '', text: ['Three bouts, one after another, with your grown children at your side. Win all three and the town is the clan’s.'],
    notes: [...garrison(g.state, door.town.id).map((x) => `${x.title}: ${beside(us, x.stats, false)}.`), 'Lose, and its walls are watched until tomorrow.'],
    buttons: [button('town', 'Not now'), button('charge', 'Storm the gate')],
  };
}

// ---- The kingdom

/** Whether the throne of this land's kingdom is theirs. */
const mine = (s: GameState, door: TownDoor): boolean => !!throneHeld(s) && throneHeld(s)?.id === kingdomOf(door.land)?.id;

function crownPage(g: Game, door: TownDoor): Page {
  const s = g.state;
  const k = kingdomOf(door.land);
  if (!k) return watchHome(g, door, '');
  const seat = SETTLEMENT_BY_REGION[k.capital]?.name ?? regionName(k.capital);
  if (mine(s, door)) {
    const p = s.arcs.pretender;
    const why = sealed(s) ?? answerBlocker(s);
    const order = !!s.arcs.answerAway;
    return {
      title: k.name, sub: `Capital: ${seat}`,
      text: [`You hold its throne, and it pays ${stones(throneTaxPerDay(s, k))} a day.`, ...(p ? [`A pretender contests it. Answer them within ${days(Math.max(0, p.untilDay - today(s)))}, or it is theirs.`] : [])],
      notes: [order ? 'If a pretender’s days run out, you answer them yourself, as you are then.' : 'If a pretender’s days run out unanswered, the throne is lost.'],
      buttons: [
        ...(p ? [button('answer', 'Answer the pretender', why ?? `Your odds now: about ${pct(throneOdds(g).pretender)}`, !why)] : []),
        button(`order:${order ? 'off' : 'on'}`, order ? 'Leave late pretenders unanswered' : 'Answer late pretenders myself'),
        ...(p ? [] : [button('leave', 'Give up the throne')]),
        back,
      ],
    };
  }
  const here = currentRegionId(s) === k.capital;
  const why = sealed(s) ?? throneBlocker(s, k);
  return {
    title: k.name, sub: `Capital: ${seat}`, text: [`Ruled by ${k.ruler}.`], notes: here ? [purse(s)] : [`Its court sits in ${seat}. Its throne is taken there.`],
    buttons: [...(here ? [button('claim', 'Take the throne', why ?? `A crown costs ${stones(coronationCost(s))}`, !why)] : []), back],
  };
}

function claimPage(g: Game, kingdom: string): Page {
  const price = stones(coronationCost(g.state));
  return {
    title: 'Take the throne', sub: kingdom, text: [`A crown costs ${price}. Then you face the royal guard in the throne hall. Lose, and the crown is lost with it.`],
    notes: [`Your odds now: about ${pct(throneOdds(g).guard)}.`, `Hold it, and a pretender rises every month or two. Each is to be answered within ${days(PRETENDER_ANSWER_DAYS)}.`, purse(g.state)],
    buttons: [button('crown', 'Not now'), button('crownMe', `Buy the crown and face the guard, ${price}`)],
  };
}

function answerPage(g: Game): Page {
  return {
    title: 'Answer the pretender', sub: throneHeld(g.state)?.name ?? '', text: ['Win, and the throne is still yours. Lose, and it is theirs.'],
    notes: [`Your odds now: about ${pct(throneOdds(g).pretender)}.`], buttons: [button('crown', 'Not now'), button('fight', 'Answer them')],
  };
}

function leavePage(g: Game): Page {
  return {
    title: 'Give up the throne', sub: throneHeld(g.state)?.name ?? '', text: ['Its taxes stop, and the court finds someone else.'], notes: [], buttons: [button('crown', 'Keep it'), button('abdicate', 'Give it up')],
  };
}
