// The people they know, how close each is, and what passes between them: time, gifts, trades, what is asked of them, the
// Dao vow and its end, sworn kin and the days on the road with a Dao companion. The website's Dao Companion page
// (ui/pages/CompanionsPage.tsx) and its sheet for each person (ui/PersonSheet.tsx), as pages. Every rule, limit and reason
// is the engine's (engine/systems/companions.ts, friendship.ts, circle.ts, natures.ts, companionAsks.ts), and the words for
// how close somebody is are those told beside them in the world (folk.ts).
//
// A button's id is what it does and whom it is about, parted by colons, an item last. A switch names which way it goes, and
// what is given once names what was offered, so an old press never undoes it or takes it a second time.
import { PATHS } from '../data/combat';
import { OUTING_DAYS } from '../data/companionAsks';
import { affinityStage, BOND_PERKS, BREAKUP_DAO_HEART, COMPANION_BY_ID, COMPANIONS, MAX_BOND_LEVEL, OWN_GIFT_LEVEL, ownGift, RIVAL_VOW_RELATION, TASTES_REVEALED_AT, VOW_AFFINITY, type CompanionDef } from '../data/companions';
import { bondWord } from '../data/bondWords';
import { SWORN_MAX } from '../data/circle';
import { CLOSE_FRIEND_AFFINITY, FRIEND_AFFINITY, FRIEND_GIFT, MAX_FRIEND_BONUSES, TRADE_EVERY_DAYS } from '../data/friendship';
import { compareItems, itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { DEED_WORDS, FAVOURS_MAX } from '../data/natures';
import { pronouns } from '../data/pronouns';
import { ELEMENT_INFO, ROOT_GRADES } from '../data/roots';
import { ALIGNMENT_INFO } from '../data/sects';
import { DAY_REAL_SEC } from '../data/time';
import type { Modifier, ModifierKey } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { LAYERED, layersOf } from '../engine/modifiers';
import { amount } from '../engine/numText';
import type { GameState } from '../engine/state';
import { playerStats } from '../engine/stats';
import { personBeast, personGear } from '../engine/systems/cast';
import { circle, comfortBlocker, isSworn, kinWord, loanLine, pastimeBlocker, pastimesFor, swearBlocker } from '../engine/systems/circle';
import { askBlocker, askFaceAway, outingBlocker } from '../engine/systems/companionAsks';
import { affinity, bondForLevel, bondLevel, companionRealmLabel, companionStats, courtCheck, dualCultivationPct, elementHarmony, giftableQty, giftCheck, giftTaste, isKnown, partnerAllyPower, partnerDef, timeCheck, tribulationAbsorb, vowCost, vowRequirements, type GiftTaste } from '../engine/systems/companions';
import { bonusFriends, friendGift, friendTier, tradeBlocker, tradeOffer } from '../engine/systems/friendship';
import { favourBlocker, favourOffer, favoursOwed, heartProgress, natureOf, towardNextFavour, type FavourKind } from '../engine/systems/natures';
import { natalSpares } from '../engine/systems/natal';
import { personNext } from '../engine/systems/personNext';
import { regionName } from '../engine/systems/place';
import { powerAgainst } from '../engine/systems/power';
import { favouritesFirst } from '../engine/systems/presets';
import { playerDuelStats, rivalGone } from '../engine/systems/rivals';
import { isUnlocked } from '../engine/systems/tutorial';
import { whoKnowsYou } from '../engine/systems/whoKnowsYou';
import { describeLayered, describeModifier, duration, pct } from '../ui/format';
import { itemGroup } from '../ui/itemGroups';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const open = (s: GameState): boolean => isUnlocked(s, 'companions');
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const today = (s: GameState): number => Math.floor(s.time.worldSec / DAY_REAL_SEC);
const count = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
const stones = (n: number): string => `${amount(n)} spirit ${n === 1 ? 'stone' : 'stones'}`;
const several = (qty: number, id: string): string => `${qty > 1 ? `${qty} ` : ''}${itemName(id)}`;
/** In-game days, and how long that is at play. */
const days = (n: number): string => `${count(n, 'day')} (about ${duration(n * DAY_REAL_SEC)} of play)`;
/** What a friend or a companion lends: a rate multiplies, anything else adds. */
const lends = (mods: Modifier[]): string => mods.map((m) => (LAYERED.has(m.key) ? describeLayered(m.key, Math.round(m.value * 10) / 10) : describeModifier(m.key, m.value))).join(', ');
/** Somebody they have met, or undefined: an id is text from outside. */
const person = (s: GameState, id: string): CompanionDef | undefined => (Object.hasOwn(COMPANION_BY_ID, id) && isKnown(s, id) ? COMPANION_BY_ID[id] : undefined);
/** A page's number out of a button's id. */
const whole = (t: string | undefined): number => (/^\d{1,4}$/.test(t ?? '') ? Number(t) : 0);

/** The page they asked for, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string): { rows: T[]; at: number; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(n, last);
  return { rows: all.slice(at * LONG, (at + 1) * LONG), at, more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

/** Everybody they know but their Dao companion, the closest first: those who could take the vow with them, and the rest. */
type Circle = 'kin' | 'friends';
function those(s: GameState, which: Circle): CompanionDef[] {
  const all = COMPANIONS.filter((c) => c.id !== s.companions.partner && (c.gender !== s.player.gender) === (which === 'kin') && isKnown(s, c.id));
  return favouritesFirst(s, all.sort((a, b) => affinity(s, b.id) - affinity(s, a.id)), (c) => `companion:${c.id}`);
}
const circleOf = (s: GameState, def: CompanionDef): Circle => (def.gender !== s.player.gender ? 'kin' : 'friends');
/** The website lists only those they could take the vow with here, so that nobody waits for one who never will be. */
const unmet = (s: GameState): CompanionDef[] => COMPANIONS.filter((c) => c.gender !== s.player.gender && !isKnown(s, c.id));

export function peopleHome(g: Game): Page {
  const s = g.state;
  const page: Page = { title: 'Those who walk with you', sub: '', text: [], notes: [], buttons: [] };
  if (!open(s)) {
    page.notes.push(`Seeking a Dao companion opens later on your road (${UNLOCK_BY_KEY.companions.requirement}).`);
    return page;
  }
  const partner = partnerDef(s);
  const kin = those(s, 'kin');
  const friends = those(s, 'friends');
  const near = [...kin].sort((a, b) => affinity(s, b.id) - affinity(s, a.id))[0];
  if (!partner && near) {
    page.text.push('Win someone’s heart with gifts, time together and the choices you make when the road brings you to them.');
    page.notes.push(`At ${VOW_AFFINITY} affinity you may propose the Dao vow. Nearest it: ${near.name}, ${Math.floor(affinity(s, near.id))} of ${VOW_AFFINITY}.`);
  }
  const mourning = COMPANIONS.find((c) => !comfortBlocker(s, c.id));
  const ask = s.companions.ask;
  const close = friends.filter((c) => friendTier(s, c.id) !== 'none').length;
  const strangers = unmet(s).length;
  page.buttons.push(
    ...(ask ? [button('ask', `${COMPANION_BY_ID[ask.id].name} asks something of you`, askBlocker(s) ?? 'You can answer it now.')] : []),
    ...(mourning ? [button(`one:${mourning.id}`, `${mourning.name} is in mourning`, 'A word of comfort from you would reach them.')] : []),
    ...(partner ? [button(`one:${partner.id}`, partner.name, `Your Dao companion. Bond level ${bondLevel(s)} of ${MAX_BOND_LEVEL}`)] : []),
    ...(kin.length ? [button('list:kin:0', `Kindred spirits (${kin.length})`, 'Only they can swear a Dao vow with you')] : []),
    ...(friends.length ? [button('list:friends:0', `Friends (${friends.length})`, `${close} close enough to trade`)] : []),
    ...(strangers ? [button('unmet:0', `Not yet met (${strangers})`)] : []),
  );
  return page;
}

export function peoplePress(g: Game, id: string): Came {
  const s = g.state;
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (!open(s)) return show(peopleHome(g));
  const [verb, a = '', b = '', ...rest] = id.split(':');
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };

  if (verb === 'list' && (a === 'kin' || a === 'friends')) return show(listPage(g, a, whole(b)));
  if (verb === 'unmet') return show(unmetPage(g, whole(a)));
  if (verb === 'ask') return show(askPage(g));
  if (verb === 'answer' || verb === 'decline') {
    // The button names the request it was offered for: another may have come since.
    const ask = s.companions.ask;
    if (!ask || `${ask.id}:${ask.untilDay}` !== `${a}:${b}`) return show(peopleHome(g));
    if (verb === 'answer' ? askBlocker(s) : askFaceAway(s)) return show(askPage(g));
    if (verb === 'answer') return pressed(() => g.answerCompanionAsk(), () => peopleHome(g));
    const name = COMPANION_BY_ID[ask.id].name;
    g.declineCompanionAsk();
    return show(peopleHome(g), `You tell ${name}: not this time.`);
  }

  const def = person(s, a);
  if (!def) return show(peopleHome(g));
  const one = (): Page => onePage(g, def);
  if (verb === 'about') return show(aboutPage(g, def));
  if (verb === 'heard') return show(heardPage(g, def));
  if (verb === 'time') return pressed(() => g.spendTimeWith(a), one);
  if (verb === 'gifts') return show(giftsPage(g, def, whole(b)));
  if (verb === 'shelf') return show(shelfPage(g, def, whole(b), rest.join(':')));
  if (verb === 'gift') return show(giftPage(g, def, rest.join(':')));
  if (verb === 'give') {
    const item = rest.join(':');
    if (!holds(s, item) || !giftCheck(s, a, Date.now()).ok || whole(b) < 1 || whole(b) > giftableQty(s, item)) return show(giftPage(g, def, item));
    return pressed(() => g.giveCompanionGift(a, item, whole(b)), one);
  }
  if (verb === 'trade') return show(tradePage(g, def));
  if (verb === 'swap') {
    const offer = tradeOffer(s, a);
    if (!offer || `${offer.wants}:${offer.gives.itemId}` !== [b, ...rest].join(':')) return show(tradePage(g, def));
    return pressed(() => g.tradeWithFriend(a), one);
  }
  if (verb === 'favours') return show(favoursPage(g, def));
  if (verb === 'call') {
    const kind = FAVOURS.find((x) => x.kind === b)?.kind;
    // The count they were owed when it was offered: one press, one favour.
    if (!kind || favoursOwed(s, a) !== whole(rest[0]) || favourBlocker(s, a, kind)) return show(favoursPage(g, def));
    return pressed(() => g.callFavourOf(a, kind), one);
  }
  if (verb === 'comfort') return pressed(() => g.sendComfort(a), one);
  if (verb === 'kin') return show(kinPage(g, def));
  if (verb === 'swear') return pressed(() => g.swearKin(a), one);
  if (verb === 'idle') return show(idlePage(g, def));
  if (verb === 'hour') {
    const line = pastimeBlocker(s, a) || !pastimesFor(a).some((p) => p.id === b) ? null : g.spendIdleHour(a, b);
    return show(idlePage(g, def), plain(line ?? ''));
  }
  if (verb === 'far' && mayKeepAway(s, def)) {
    const on = b === 'on';
    if (on !== keptAway(s, def)) g.setDistance(a, on);
    return show(aboutPage(g, def));
  }
  if (verb === 'first' && mayChoose(s, def)) {
    const on = b === 'on';
    if (on !== (s.companions.bonusPick ?? []).includes(a)) g.pickBonusFriend(a, on);
    return show(aboutPage(g, def));
  }
  if (verb === 'vow') return show(vowPage(g, def));
  if (verb === 'propose') return show(proposePage(g, def));
  if (verb === 'marry') {
    if (!mayVow(s, def) || vowRequirements(s, a).some((r) => !r.met)) return show(vowPage(g, def));
    return pressed(() => g.proposeVow(a), one);
  }

  // The rest is only for the one they are sworn to.
  if (s.companions.partner !== a) return show(one());
  if (verb === 'bond') return show(bondPage(g, def));
  if (verb === 'perks') return show(perksPage(g, def, whole(b)));
  if (verb === 'dual') {
    const on = b === 'on';
    if (on !== s.companions.dualCultivation) g.setDualCultivation(on);
    return show(bondPage(g, def));
  }
  if (verb === 'outing') return show(outingPage(g, def, whole(b)));
  if (verb === 'setOut') {
    if (!Object.hasOwn(REGION_MAP_BY_ID, b) || outingBlocker(s, b)) return show(outingPage(g, def, 0));
    return pressed(() => g.startOuting(b), one);
  }
  if (verb === 'part') return show(partPage(def));
  if (verb === 'break') return pressed(() => g.dissolveBond(), () => peopleHome(g));
  return show(one());
}

// ---- Who they know

function listPage(g: Game, which: Circle, n: number): Page {
  const s = g.state;
  const all = those(s, which);
  if (!all.length) return peopleHome(g);
  const { rows, more } = turn(all, n, (p) => `list:${which}:${p}`);
  return {
    title: which === 'kin' ? 'Kindred spirits' : 'Friends', sub: '',
    text: [which === 'kin' ? 'Cultivators of the opposite sex to your own. Only they can swear a Dao vow with you, a lifelong pairing.' : 'Everyone else you know. Gifts and time together work the same way, but friends swear no Dao vow.'],
    notes: [], buttons: [...rows.map((c) => button(`one:${c.id}`, c.name, inShort(s, c))), ...more, button('home', 'Back')],
  };
}
/** One row's words: how close, and whether they wait on something. */
function inShort(s: GameState, c: CompanionDef): string {
  const aff = Math.floor(affinity(s, c.id));
  // A rival still too cold to court says so on their own page: ten rows of it here would say nothing.
  const over = s.companions.exes.includes(c.id) || rivalGone(s, c.id) ? courtCheck(s, c.id).reason : '';
  return `${affinityStage(aff).name}, affinity ${aff} of 100${over ? `. ${over}` : personNext(s, c.id)?.waiting.length ? '. Waiting on you' : ''}`;
}

function unmetPage(g: Game, n: number): Page {
  const s = g.state;
  const all = unmet(s);
  if (!all.length) return peopleHome(g);
  const { rows, more } = turn(all, n, (p) => `unmet:${p}`);
  return {
    title: 'Not yet met', sub: `${count(all.length, 'cultivator walks', 'cultivators walk')} the same road and ${all.length === 1 ? 'has' : 'have'} not crossed yours`,
    text: ['Who you meet depends on where you gather, what you fight and what the road brings you to.'],
    notes: rows.map((c) => plain(c.meetHint ?? '')).filter(Boolean), buttons: [...more, button('home', 'Back')],
  };
}

// ---- One of them

function standing(s: GameState, def: CompanionDef): string[] {
  const id = def.id;
  const aff = Math.floor(affinity(s, id));
  const rival = def.kind === 'rival' ? s.rivals[id] : undefined;
  const tier = friendTier(s, id);
  const beside = isSworn(s, id) && circle(s).sworn.find((x) => friendTier(s, x) === 'close') === id;
  return [
    `${affinityStage(aff).name}, affinity ${aff} of 100${rival && s.companions.partner !== id && circleOf(s, def) === 'kin' ? `. Rivalry ${Math.round(rival.relation)} of the ${RIVAL_VOW_RELATION} the Dao vow also asks` : ''}.`,
    ...(s.companions.partner === id ? [`Your Dao companion. Bond level ${bondLevel(s)} of ${MAX_BOND_LEVEL}.`] : []),
    ...(isSworn(s, id) ? [`Sworn ${kinWord(s, id)}${beside ? ', and fights beside you' : ''}.`] : tier === 'close' ? ['A close friend.'] : tier === 'friend' ? ['A friend.'] : []),
  ];
}

function onePage(g: Game, def: CompanionDef): Page {
  const s = g.state;
  const id = def.id;
  const now = Date.now();
  const aff = affinity(s, id);
  const mine = s.companions.partner === id;
  const court = courtCheck(s, id);
  const time = timeCheck(s, id, now);
  const gift = giftCheck(s, id, now);
  const offer = tradeOffer(s, id);
  const trade = offer ? tradeBlocker(s, id) : null;
  const owed = favoursOwed(s, id);
  const loan = loanLine(s, id);
  // Where a rivalry still stands in the way, its reason is already the next thing.
  const next = court.ok ? personNext(s, id)?.next : null;
  const ask = s.companions.ask;
  const close = mine ? (bondLevel(s) / MAX_BOND_LEVEL) * 100 : aff;
  return {
    title: def.name, sub: capital(def.title), text: close > 0 ? [bondWord(close, heartProgress(s, id).won, def.gender)] : [],
    notes: [
      ...standing(s, def),
      ...(!court.ok && court.reason ? [court.reason.endsWith('.') ? court.reason : `${court.reason}.`] : []),
      ...(loan ? [loan] : []),
      ...(next ? [`${next.text}${next.days ? ` (about ${duration(next.days * DAY_REAL_SEC)} of play)` : ''}`] : []),
    ].map(plain),
    buttons: [
      ...(ask?.id === id ? [button('ask', `${def.name} asks something of you`, askBlocker(s) ?? 'You can answer it now.')] : []),
      ...(comfortBlocker(s, id) ? [] : [button(`comfort:${id}`, `Send ${def.name} words of comfort`, 'In mourning')]),
      ...(court.ok ? [button(`time:${id}`, `Spend time with ${def.name}`, time.ok ? '' : (time.reason ?? ''), time.ok)] : []),
      ...(court.ok || gift.ok ? [button(`gifts:${id}`, 'Give a gift', gift.ok ? '' : (gift.reason ?? ''), gift.ok)] : []),
      ...(offer ? [button(`trade:${id}`, `Trade with ${def.name}`, trade ?? 'Open now')] : []),
      ...(aff >= 100 || owed > 0 ? [button(`favours:${id}`, `Favours owed (${owed} of ${FAVOURS_MAX})`)] : []),
      ...(mayVow(s, def) ? [button(`vow:${id}`, 'The Dao vow', vowRequirements(s, id).every((r) => r.met) ? 'You may ask for it now' : '')] : []),
      ...(swearBlocker(s, id) ? [] : [button(`kin:${id}`, `Swear to be sworn ${kinWord(s, id)}`)]),
      ...(mine ? [button(`bond:${id}`, 'What the bond gives'), button(`outing:${id}:0`, s.companions.outing ? 'On the road together' : 'An outing together')] : []),
      ...(pastimeBlocker(s, id) ? [] : [button(`idle:${id}`, 'For the fun of it')]),
      button(`about:${id}`, `About ${def.name}`),
      mine ? button('home', 'Back') : button(`list:${circleOf(s, def)}:${Math.floor(Math.max(0, those(s, circleOf(s, def)).findIndex((c) => c.id === id)) / LONG)}`, 'Back'),
    ],
  };
}

const keptAway = (s: GameState, def: CompanionDef): boolean => !!s.companions.distant?.includes(def.id);
/** Where the website shows the switch: once their warmth nears Close, where it begins to matter. */
const mayKeepAway = (s: GameState, def: CompanionDef): boolean => s.companions.partner === def.id || affinity(s, def.id) >= FRIEND_AFFINITY || keptAway(s, def);
/** A choice of whose bonus counts matters only with more close friends than bonuses that count. */
const mayChoose = (s: GameState, def: CompanionDef): boolean => friendTier(s, def.id) === 'close' && COMPANIONS.filter((d) => friendTier(s, d.id) === 'close').length > MAX_FRIEND_BONUSES;

/** What a close friend lends them, or would. */
function friendship(s: GameState, def: CompanionDef): string[] {
  if (s.companions.partner === def.id || !courtCheck(s, def.id).ok) return [];
  const tier = friendTier(s, def.id);
  if (tier !== 'close') return [`${tier === 'none' ? `At ${FRIEND_AFFINITY} affinity ${def.name} will trade with you. ` : ''}At ${CLOSE_FRIEND_AFFINITY}, a close friend lends you ${lends(FRIEND_GIFT[def.path])}.`];
  const gift = lends(friendGift(s, def));
  return [bonusFriends(s).some((d) => d.id === def.id) ? `Lends you ${gift}.` : `Would lend you ${gift}, but only ${MAX_FRIEND_BONUSES} friends’ bonuses count: the ones you choose, then the closest.`];
}

function aboutPage(g: Game, def: CompanionDef): Page {
  const s = g.state;
  const id = def.id;
  const gear = personGear(s, id);
  const beast = personBeast(s, id);
  const traits = natureOf(s, id);
  const heart = heartProgress(s, id);
  const words = (deeds: (keyof typeof DEED_WORDS)[]): string => [...new Set(deeds)].map((d) => DEED_WORDS[d]).join(', ');
  const m = powerAgainst(playerDuelStats(g), companionStats(s, id));
  const p = pronouns(def.gender);
  const far = keptAway(s, def);
  const first = (s.companions.bonusPick ?? []).includes(id);
  return {
    title: `About ${def.name}`, sub: companionRealmLabel(s, id), text: [plain(def.personality)],
    notes: [
      `${ALIGNMENT_INFO[def.alignment].name}. ${PATHS[def.path].name}. ${ROOT_GRADES[def.root].name}${def.element ? `, ${ELEMENT_INFO[def.element].name}` : ''}.`,
      `Carries ${gear.weapon ? plain(gear.weapon.name) : 'no weapon'} and wears ${gear.robe ? plain(gear.robe.name) : 'travelling clothes'}${beast ? `. Keeps a beast: ${plain(beast.name)}` : ''}.`,
      `In a duel: your power ${amount(m.mine)} against ${amount(m.theirs)}.`,
      ...(traits.length ? [`${traits.map((t) => t.name).join(' and ')}. Glad of ${words(traits.flatMap((t) => t.likes))}. Minds ${words(traits.flatMap((t) => t.dislikes))}.`] : []),
      ...(heart.won ? [`Heart won wholly: ${p.they} ${traits[0].wholly.text}.`] : traits.length && affinity(s, id) >= 100 ? [`Heart ${heart.have} of ${heart.need}: each deed ${def.name} is glad of brings it nearer. Won wholly, ${p.they} ${traits[0].wholly.text}.`] : []),
      ...friendship(s, def),
      // Who they take them for is worth a line once there is a mask to be taken for.
      ...(s.renown?.mask ? [whoKnowsYou(s, id).person ?? ''] : []),
    ].filter(Boolean),
    buttons: [
      button(`heard:${id}`, 'What you have heard of them'),
      ...(mayKeepAway(s, def) ? [button(`far:${id}:${far ? 'off' : 'on'}`, far ? 'Stop keeping your distance' : 'Keep your distance', 'Their gladness at your deeds stops at Close')] : []),
      ...(mayChoose(s, def) ? [button(`first:${id}:${first ? 'off' : 'on'}`, first ? 'Stop counting their bonus first' : 'Count their bonus first')] : []),
      ...(s.companions.partner === id ? [button(`part:${id}`, 'Dissolve the vow')] : []),
      button(`one:${id}`, 'Back'),
    ],
  };
}

/** The latest of each: what they did, the news of them, and how they took the deeds of the player. */
function heardPage(g: Game, def: CompanionDef): Page {
  const s = g.state;
  const deeds = [...(s.cast.deeds[def.id] ?? [])].reverse().slice(0, 4).map((d) => d.text);
  const news = [...(circle(s).news[def.id] ?? [])].reverse().slice(0, 2).map((n) => n.text);
  const took = [...(s.natures?.notes[def.id] ?? [])].reverse().slice(0, 2).map((n) => n.text);
  return {
    title: `What you have heard of ${def.name}`, sub: '', text: [],
    notes: deeds.length + news.length + took.length ? [...news, ...deeds, ...took].map(plain) : ['Nothing you have heard of yet. Give it a month.'],
    buttons: [button(`about:${def.id}`, 'Back')],
  };
}

// ---- What is asked of them

const ANSWERS = { gift: 'Give it', foe: 'Tell them it is done', meet: 'Meet them' };

function askPage(g: Game): Page {
  const s = g.state;
  const ask = s.companions.ask;
  if (!ask) return peopleHome(g);
  const why = askBlocker(s);
  const away = askFaceAway(s);
  const left = Math.max(0, ask.untilDay - today(s));
  const about = `${ask.id}:${ask.untilDay}`;
  return {
    title: `${COMPANION_BY_ID[ask.id].name} asks`, sub: '', text: [plain(ask.text)],
    notes: [...(why ? [why] : []), left ? `${days(left)} to answer.` : 'The last day to answer.', 'Answering warms them. Saying no, or letting it lapse, cools them a little.'],
    buttons: [button(`answer:${about}`, ANSWERS[ask.kind], '', !why), button(`decline:${about}`, 'Not this time', '', !away), button(`one:${ask.id}`, 'Leave it for now')],
  };
}

// ---- Gifts

const TASTES: Record<GiftTaste, string> = { loved: 'What they love', liked: 'What they like', neutral: 'What they do not mind', disliked: 'What they dislike' };
const MYSTERY = 'Their tastes are a mystery until you are Acquainted.';
const TASTE_WORDS: Record<GiftTaste, string> = { loved: 'loved', liked: 'liked', neutral: '', disliked: 'disliked' };
const isTaste = (t: string): t is GiftTaste => Object.hasOwn(TASTES, t);
const holds = (s: GameState, item: string): boolean => Object.hasOwn(ITEMS, item) && giftableQty(s, item) > 0;
const tasted = (s: GameState, def: CompanionDef): boolean => affinity(s, def.id) >= TASTES_REVEALED_AT || s.companions.partner === def.id;

/** What they hold that could be given, on one shelf: a taste of theirs, a kind of thing, or everything. */
function giftable(s: GameState, def: CompanionDef, shelf: string): string[] {
  const all = Object.keys(s.bank).filter((id) => holds(s, id)).sort(compareItems);
  if (!shelf) return tasted(s, def) ? (Object.keys(TASTES) as GiftTaste[]).flatMap((t) => all.filter((id) => giftTaste(def, id) === t)) : all;
  return all.filter((id) => (isTaste(shelf) ? tasted(s, def) && giftTaste(def, id) === shelf : itemGroup(id) === shelf));
}
const tastes = (def: CompanionDef): string[] => {
  const kinds = (of: string[]): string => of.map((c) => `${c}s`).join(', ');
  return [`Loves ${def.loves.map((x) => ITEMS[x]?.name ?? x).join(', ')}.`, `Likes ${kinds(def.likes)}. Dislikes ${kinds(def.dislikes)}.`];
};

/** Everything they could give, or, when that is a long list, the shelves of it. */
function giftsPage(g: Game, def: CompanionDef, n = 0): Page {
  const s = g.state;
  const all = giftable(s, def, '');
  if (all.length <= LONG) return shelfPage(g, def, 0, '');
  const known = tasted(s, def);
  // Things nobody has a feeling about are most of a ring: they stand by their kind, as in the ring itself.
  const kinds = [...new Set((known ? giftable(s, def, 'neutral') : all).map(itemGroup))].sort();
  const shelves = [...(known ? ['loved', 'liked'] : []), ...kinds, ...(known ? ['disliked'] : [])].map((x) => ({ x, n: giftable(s, def, x).length })).filter((x) => x.n);
  const { rows, more } = turn(shelves, n, (p) => `gifts:${def.id}:${p}`);
  return {
    title: `A gift for ${def.name}`, sub: '', text: [], notes: known ? tastes(def) : [MYSTERY],
    buttons: [...rows.map(({ x, n: held }) => button(`shelf:${def.id}:0:${x}`, `${isTaste(x) ? TASTES[x] : x} (${held})`)), ...more, button(`one:${def.id}`, 'Keep them')],
  };
}

function shelfPage(g: Game, def: CompanionDef, n: number, shelf: string): Page {
  const s = g.state;
  const all = giftable(s, def, shelf);
  if (!all.length && shelf) return giftsPage(g, def);
  const known = tasted(s, def);
  const { rows, more } = turn(all, n, (p) => `shelf:${def.id}:${p}:${shelf}`);
  return {
    title: `A gift for ${def.name}`, sub: isTaste(shelf) ? TASTES[shelf] : shelf, text: all.length ? [] : ['You hold nothing to give.'],
    notes: shelf ? [] : known ? tastes(def) : [MYSTERY],
    buttons: [...rows.map((id) => button(`gift:${def.id}:0:${id}`, `${itemName(id)} (${amount(natalSpares(s, id))})`, known ? TASTE_WORDS[giftTaste(def, id)] : '')), ...more, shelf ? button(`gifts:${def.id}`, 'Back') : button(`one:${def.id}`, 'Keep them')],
  };
}

function giftPage(g: Game, def: CompanionDef, item: string): Page {
  const s = g.state;
  if (!holds(s, item)) return giftsPage(g, def);
  const most = giftableQty(s, item);
  const check = giftCheck(s, def.id, Date.now());
  const taste = tasted(s, def) ? TASTE_WORDS[giftTaste(def, item)] : '';
  return {
    title: `Give ${def.name} ${itemName(item)}`, sub: taste ? capital(taste) : '', text: ITEMS[item].description ? [plain(ITEMS[item].description)] : [],
    notes: [check.ok ? 'One gift a day.' : (check.reason ?? ''), ...(most > 1 ? [`Up to ${most} at once. Each extra one adds less than the last.`] : [])],
    buttons: [...[1, 3, 10, most].filter((n, i, all) => n <= most && all.indexOf(n) === i).map((n) => button(`give:${def.id}:${n}:${item}`, `Give ${n === 1 ? 'one' : n}`, '', check.ok)), button(`gifts:${def.id}`, 'Give something else'), button(`one:${def.id}`, 'Keep them')],
  };
}

// ---- Trades, favours and kin

function tradePage(g: Game, def: CompanionDef): Page {
  const s = g.state;
  const offer = tradeOffer(s, def.id);
  if (!offer) return onePage(g, def);
  const why = tradeBlocker(s, def.id);
  return {
    title: `Trade with ${def.name}`, sub: '', text: [`${def.name} will trade ${several(offer.gives.qty, offer.gives.itemId)} for one ${itemName(offer.wants)}, once every ${TRADE_EVERY_DAYS} days.`],
    notes: why ? [why] : [], buttons: [button(`swap:${def.id}:${offer.wants}:${offer.gives.itemId}`, 'Make the trade', '', !why), button(`one:${def.id}`, 'Back')],
  };
}

const FAVOURS: { kind: FavourKind; label: string }[] = [{ kind: 'gift', label: 'A gift' }, { kind: 'insight', label: 'Insight' }, { kind: 'help', label: 'Help' }];

function favoursPage(g: Game, def: CompanionDef): Page {
  const s = g.state;
  const owed = favoursOwed(s, def.id);
  if (affinity(s, def.id) < 100 && owed < 1) return onePage(g, def);
  const next = towardNextFavour(s, def.id);
  const row = ({ kind, label }: (typeof FAVOURS)[number]): Button => {
    const why = favourBlocker(s, def.id, kind);
    return button(`call:${def.id}:${kind}:${owed}`, label, why ?? favourOffer(s, def.id, kind), !why);
  };
  return {
    title: `What ${def.name} owes you`, sub: `${owed} of ${FAVOURS_MAX} favours`, text: [],
    notes: [next === null ? 'No more can be owed until you call one in.' : `${next} more ${next === 1 ? 'gift or time together' : 'gifts or times together'} at a full bond for the next.`],
    buttons: [...(owed ? FAVOURS.map(row) : []), button(`one:${def.id}`, 'Back')],
  };
}

function kinPage(g: Game, def: CompanionDef): Page {
  const s = g.state;
  if (swearBlocker(s, def.id)) return onePage(g, def);
  const have = circle(s).sworn.length;
  return {
    title: `Swear to be sworn ${kinWord(s, def.id)}`, sub: '', text: [`An oath with ${def.name}. It is not taken back.`],
    notes: [`You may have ${SWORN_MAX} sworn kin, and have ${have ? have : 'none'} now. The first of them who is a close friend fights beside you.`],
    buttons: [button(`one:${def.id}`, 'Not yet'), button(`swear:${def.id}`, 'Swear it')],
  };
}

function idlePage(g: Game, def: CompanionDef): Page {
  const s = g.state;
  if (pastimeBlocker(s, def.id)) return onePage(g, def);
  const last = circle(s).pastime[def.id];
  return { title: `An idle hour with ${def.name}`, sub: 'It gives nothing. It is only for the fun of it', text: last ? [plain(last)] : [], notes: [], buttons: [...pastimesFor(def.id).map((p) => button(`hour:${def.id}:${p.id}`, p.name)), button(`one:${def.id}`, 'Back')] };
}

// ---- The Dao vow

/** Where the website shows the vow: to one who could take it, once they are close, and while no other vow stands. */
const mayVow = (s: GameState, def: CompanionDef): boolean => !s.companions.partner && def.gender !== s.player.gender && courtCheck(s, def.id).ok && affinity(s, def.id) >= CLOSE_FRIEND_AFFINITY;

function vowPage(g: Game, def: CompanionDef): Page {
  const s = g.state;
  if (!mayVow(s, def)) return onePage(g, def);
  const reqs = vowRequirements(s, def.id);
  return {
    title: `The Dao vow with ${def.name}`, sub: 'A lifelong pairing', text: [],
    notes: reqs.map((r) => `${r.met ? 'Met' : 'Not met'}: ${plain(r.label)}`),
    buttons: [button(`propose:${def.id}`, 'Propose the Dao vow', '', reqs.every((r) => r.met)), button(`one:${def.id}`, 'Back')],
  };
}

function proposePage(g: Game, def: CompanionDef): Page {
  const s = g.state;
  if (!mayVow(s, def) || vowRequirements(s, def.id).some((r) => !r.met)) return vowPage(g, def);
  return {
    title: `Swear the Dao vow with ${def.name}?`, sub: '', text: [`The ceremony costs ${stones(vowCost(s))}. You may have only one Dao companion.`],
    notes: [`Broken later, it is never sworn again, and it costs you ${BREAKUP_DAO_HEART} Dao Heart.`],
    buttons: [button(`one:${def.id}`, 'Not yet'), button(`marry:${def.id}`, 'Swear the vow')],
  };
}

const partPage = (def: CompanionDef): Page => ({
  title: `Break your Dao vow with ${def.name}?`, sub: '', text: ['They will never accept another, and the bond you built goes with it.'],
  notes: [`You lose ${BREAKUP_DAO_HEART} Dao Heart.`], buttons: [button(`one:${def.id}`, 'Keep the vow'), button(`break:${def.id}`, 'Break the vow')],
});

const BONDS: [ModifierKey, string][] = [['cultivationPct', 'cultivation'], ['attackPct', 'attack'], ['maxHpPct', 'vitality'], ['insightPct', 'Dao insight'], ['skillXpPct', 'skill XP']];

function bondPage(g: Game, def: CompanionDef): Page {
  const s = g.state;
  const level = bondLevel(s);
  const from = bondForLevel(level);
  const harmony = elementHarmony(s);
  const mods = g.mods();
  const rows = BONDS.map(([k, label]) => ({ label, more: layersOf(mods, k).layers.find((l) => l.layer === 'bonds')?.pct ?? 0 })).filter((r) => r.more);
  const on = s.companions.dualCultivation;
  return {
    title: `Your bond with ${def.name}`, sub: `Bond level ${level} of ${MAX_BOND_LEVEL}${level < MAX_BOND_LEVEL ? `, ${amount(Math.floor(s.companions.bond - from))} of ${amount(bondForLevel(level + 1) - from)} to the next` : ''}`,
    text: ['Meditate together for faster, steadier cultivation. Your partner cultivates half again as fast while you do; a rival already keeps pace with you.'],
    notes: [
      `While meditating together: ×${(1 + (dualCultivationPct(level) + harmony) / 100).toFixed(2)} cultivation, on top of every other bonus, and +${5 + level}% stability.`,
      `${harmony > 0 ? 'Your qi flows together' : harmony < 0 ? 'Your elements clash' : 'Your elements are neutral to each other'} (${harmony >= 0 ? '+' : ''}${harmony}%).`,
      `In a tribulation they take ${pct(tribulationAbsorb(s), 1)} of each bolt. In combat they strike for ${pct(partnerAllyPower(s, playerStats(s, mods).attack), 0)} of your attack.`,
      ...(rows.length ? [`Bonds of the heart, partner and close friends together: ${rows.map((r) => `×${(1 + r.more / 100).toFixed(2)} ${r.label}`).join(', ')}.`] : []),
    ],
    buttons: [
      button(`dual:${def.id}:${on ? 'off' : 'on'}`, on ? 'Meditate alone' : 'Meditate together', on ? 'You meditate together now' : 'You meditate alone now'),
      button(`perks:${def.id}:0`, `Bond perks (${BOND_PERKS.filter((p) => level >= p.level).length} of ${BOND_PERKS.length})`),
      button(`one:${def.id}`, 'Back'),
    ],
  };
}

function perksPage(g: Game, def: CompanionDef, n: number): Page {
  const level = bondLevel(g.state);
  const { rows, more } = turn(BOND_PERKS, n, (p) => `perks:${def.id}:${p}`);
  return {
    title: 'Bond perks', sub: `Bond level ${level} of ${MAX_BOND_LEVEL}`, text: [],
    notes: rows.map((p) => `${level >= p.level ? 'Yours' : `Level ${p.level}`}: ${p.name}. ${p.text}${p.level === OWN_GIFT_LEVEL ? ` For ${def.name}: ${lends([ownGift(def)])}.` : ''}`),
    buttons: [...more, button(`bond:${def.id}`, 'Back')],
  };
}

/** Days on the road together, in a land they know. */
function outingPage(g: Game, def: CompanionDef, n: number): Page {
  const s = g.state;
  const back = button(`one:${def.id}`, 'Back');
  const out = s.companions.outing;
  const wait = 'Dual cultivation waits until you are back.';
  if (out) return { title: 'On the road', sub: '', text: [`In ${regionName(out.regionId)} together, home in ${days(Math.max(0, out.untilDay - today(s)))}.`], notes: [wait], buttons: [back] };
  const places = s.map.visited.filter((id) => (REGION_MAP_BY_ID[id]?.realmReq ?? 99) <= s.player.realm);
  // What stops one stops them all: the days of rest between two outings.
  const why = places.length ? outingBlocker(s, places[0]) : 'Only somewhere you have been.';
  const { rows, more } = turn(why ? [] : places, n, (p) => `outing:${def.id}:${p}`);
  return {
    title: `An outing with ${def.name}`, sub: `${days(OUTING_DAYS)}, in a land you know`, text: ['You come home with its goods, a deeper bond, and sometimes a moment worth remembering.'],
    notes: [why ?? wait], buttons: [...rows.map((id) => button(`setOut:${def.id}:${id}`, `Set out for ${regionName(id)}`)), ...more, back],
  };
}
