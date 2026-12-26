// The people, landmarks and secrets of the Steam world: what the client asks beside one of them, and the answer in text.
//
// It adds no rule and no story. Every word is the website's (data/explore.ts, hiddenPlaces.ts, terrors.ts, wanderers.ts,
// companions.ts, sectElders.ts and world3d/talk.ts), but for the few lines that would point the wrong way here (words.ts), and every find, meeting and gift is the website's own button, with its
// own limits: once a life, once a day, only in the land the save counts them in. The client says only what stands near.
// One limit is wider here: a landmark or a hidden place walked to over a border is found too (owner, 2026-12-21), and the
// land the save counts them in stays as it was. Secrets, which pay, and everything else still ask for the journey.
//
// What is near is told by a kind and an id: "landmark", "hidden", "secret" and "lair" by the website's ids, "cast" and
// "elder" by the person's, "traveller" by the land's, and "towns" for somebody of the crowd: "<land>|<what they are>|<number>", with "|keep" after it for whoever stands behind a counter. "self" is no person: their own pages (doors.ts, OWN). "lore" is somebody or something of the new sects and orders (doorLore.ts), "spot" somebody or something of a new place (doorSpot.ts), "room" a thing in an ordinary building (doorRoom.ts), "flute" their own flute, and the place they play it at (doorTune.ts). "own" is what goes with them: "boat" at any landing, and "beast" at their heels.
import { AFFINITY_STAGES, affinityStage, COMPANION_BY_ID, TASTES_REVEALED_AT } from '../data/companions';
import { DAOS } from '../data/daos';
import { LANDMARK_BY_ID, SECRET_BY_ID, SECRETS } from '../data/explore';
import { HIDDEN_PLACE_BY_ID } from '../data/hiddenPlaces';
import { compareItems, itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { OPPORTUNITY_BY_ID, type Choice } from '../data/opportunities';
import { RIVALS } from '../data/rivals';
import { ELDER_BY_ID, eldersOf } from '../data/sectElders';
import { SECT_BY_ID } from '../data/sects';
import { wornTitle } from '../data/titles';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { SETTLEMENT_BY_REGION } from '../data/settlements';
import { wallClock } from '../engine/clock';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { GameState, OpportunityInstance } from '../engine/state';
import { affinity, courtCheck, giftableQty, giftCheck, giftTaste, isKnown, timeCheck } from '../engine/systems/companions';
import { activeCompanions, beastName } from '../engine/systems/beasts';
import { hasFoundLandmark, hasFoundSecret, reachLandmark } from '../engine/systems/explore';
import { festivalNow } from '../engine/systems/festivals';
import { townFallen } from '../engine/systems/invasion';
import { walkDay } from '../engine/systems/known';
import { currentRegionId, isTravelling } from '../engine/systems/map';
import { natalSpares } from '../engine/systems/natal';
import { canAfford, choiceCost, describeCheck, fillText } from '../engine/systems/opportunities';
import { rivalGone } from '../engine/systems/rivals';
import { hiddenPlaceShown, reachHiddenPlace, wandererToday, wandererWaiting } from '../engine/systems/roads';
import { isUnlocked } from '../engine/systems/tutorial';
import { terrorBlocker, terrorOf, type TerrorStage } from '../engine/systems/wilds';
import { handHabitLine } from './terror';
import { SEARCH_VERB } from '../world3d/finds';
import { CAST_LINES, DISCIPLE_LINES, GUARD_LINES, KEEPER_LINES, lineFor, titleLineFor, TOWN_LINES } from '../world3d/talk';
import { loreHome, loreNear, lorePress } from './doorLore';
import { taskHome, taskNear, taskPress } from './doorTask';
import { boatPress } from './doorCraft';
import { beastHome, beastPress } from './doorBeast';
import { schoolHome, schoolNear, schoolPress } from './doorSchool';
import { placeHome, placePress, placeReached } from './doorPlace';
import { roomHome, roomNear, roomPress } from './doorRoom';
import { spotHome, spotNear, spotPress } from './doorSpot';
import { tuneHome, tuneNear, tunePress } from './doorTune';
import { doorAt, doorClosed, doorPage, doorPress, ownPage, ownPress } from './doors';
import { STORY_DAYS } from './rooms/run';
import { came, chronicled, plain, refused, shut, type Button, type Came, type Near, type Page } from './page';
import { steamWords } from './words';

/** Where each wanderer lives: world3d/people.ts, WANDERER_HOME (folk.test.ts holds the two together; that file brings a whole town's layout with it). */
export const HOME: Record<string, string> = {
  yunQingxuan: 'azureFoothills', huaLian: 'azureFoothills', muChengfeng: 'blackwindMarsh', heiYao: 'blackwindMarsh', anQiyue: 'emberWastes',
  luoQingtian: 'frostpeak', baiLuoxue: 'frostpeak', shangYinniang: 'leviathanCoast', duZhanhun: 'leviathanCoast', shenYue: 'soulValley', gengWuyou: 'soulValley',
  tuobaYe: 'venomJungle', lanRuoxi: 'venomJungle', fengXiao: 'fallenBattlefield', weiZhaoyan: 'fallenBattlefield', qiaoWanqing: 'fallenBattlefield',
};

/** A land's terror, as its place sheet says it (ui/Wilds.tsx, STAGE_WORDS; folk.test.ts holds the two together). */
export const STAGE_WORDS: Record<TerrorStage, string> = {
  rumoured: 'Only a name in the town’s talk. Hunt here to find its trail.',
  trail: 'You have found its trail. Keep hunting here to follow it to its lair.',
  lair: 'You know its lair. Go in when you are ready, or keep hunting here to learn where it is weak.',
  studied: 'You know its lair and where it is weak: it will meet you with a fifth less vitality.',
  slain: 'Dead, this life. The roads into this land are quieter for it.',
};

/** An elder's hours by their hall (world3d/people.ts). */
const ELDER_HOURS = [6, 20];
const GIFTS_SHOWN = 12;

export type { Button, Came, Near, Page } from './page';

const nothing: Near = { line: '', under: '', key: false, done: false };
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const today = (): number => Math.floor(Date.now() / 86_400_000);
const saltOf = (id: string): number => [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
const quoted = (t: string): string => (t ? `“${t}”` : '');
const insight = (dao: string): string => `Standing here, your understanding of the ${DAOS[dao as keyof typeof DAOS]?.name ?? 'Dao'} deepens.`;

/**
 * Find a place where they stand on their own feet, whatever land the save counts them in. The website's own rule does the
 * finding, once a life and for what it always gives; it asks only which land they are in, so for that moment they are in this
 * one. The land is put back before anything else can look, and the numbers that depend on it are worked out again.
 */
function findOnFoot(g: Game, land: string, find: () => boolean): boolean {
  const s = g.state;
  if (shut(s, land)) return false;
  const counts = s.map.regionId;
  s.map.regionId = land;
  try {
    return find();
  } finally {
    s.map.regionId = counts;
    g.invalidate();
  }
}

// ---- Who is in a land

/** The traveller spoken with last, and where. A day of the game is four minutes long: one who has been spoken with stays till they are answered. */
let spoken: { land: string; uid: number } | null = null;

/** Another cultivator is opened. */
export function forgetFolk(): void {
  spoken = null;
}

/** The traveller's encounter if it is already before them, not yet answered. */
function met(s: GameState, land: string): OpportunityInstance | undefined {
  if (isTravelling(s) || currentRegionId(s) !== land) return undefined;
  const def = wandererToday(s, land);
  return s.opportunities.inbox.find((o) => spoken?.land === land && o.uid === spoken.uid) ?? (def ? s.opportunities.inbox.find((o) => o.id === def.id) : undefined);
}

/**
 * How the towns of a land are today, for the days of those who live there (Unity: TownNews.cs, Crowd.Day.cs): the festival, an enemy before
 * its settlement or that one fallen, the towns whose families have opened a door to them on enough days, and which day it is.
 */
function townsToday(s: GameState, land: string): object {
  const now = wallClock(), home = SETTLEMENT_BY_REGION[land]?.id, known = new RegExp(`^${land}:room\\.(.+)\\.homes$`);
  return {
    feast: festivalNow(now)?.def.id ?? '',
    siege: !!home && s.invasion.active?.townId === home,
    fallen: !!home && townFallen(s, home, now),
    known: Object.keys(s.known.people).filter((k) => s.known.people[k].met >= STORY_DAYS).flatMap((k) => known.exec(k)?.[1] ?? []),
    day: walkDay(s),
  };
}

/** Everybody with a name who is in this land today, the traveller's kind, and the finds already made: what the client draws, and no more. */
export function folkIn(g: Game, land: string): object {
  const s = g.state;
  const sect = REGION_MAP_BY_ID[land]?.heldBy ?? '';
  const def = wandererToday(s, land);
  return {
    land,
    people: [
      ...Object.keys(HOME).filter((id) => HOME[id] === land).map((id) => ({ kind: 'cast', id, from: 0, until: 0 })),
      ...RIVALS.filter((r) => sect && r.sect === sect && !rivalGone(s, r.id)).map((r) => ({ kind: 'cast', id: r.id, from: 0, until: 0 })),
      ...(sect ? eldersOf(sect) : []).map((e) => ({ kind: 'elder', id: e.id, role: e.role, woman: e.gender === 'female', from: ELDER_HOURS[0], until: ELDER_HOURS[1] })),
    ],
    traveller: met(s, land)?.id ?? (def && wandererWaiting(s, land) ? def.id : ''),
    ...townsToday(s, land),
  };
}

// ---- What is their own and goes with them (Unity: Own.cs, Pet.cs, OwnBoat.cs)

/**
 * The body each kind of beast wears at their heels, of those the client has (Resources/Monsters). Only where the likeness is
 * fair: a kind that is not here walks beside nobody, and stays what it is in the fights and on its own page.
 */
export const BEAST_BODY: Record<string, string> = {
  jadeRabbit: 'spiritRabbit', cloudFox: 'mirageFox', ironTortoise: 'isleTurtle', frostSerpent: 'greenSerpent', guWorm: 'guCentipede', thunderRoc: 'thunderEagle', emberSalamander: 'salamanderKing',
  qilin: 'whiteStag', moonToad: 'marshToad', azureDragon: 'frostWyrm', chaosQiongqi: 'shadowTiger', chaosTaowu: 'stonehornRam', netherHound: 'frostWolf', lanternMoth: 'soulMoth', boneWyvern: 'highlandVulture',
  bloodJiao: 'blackwindPython', baize: 'snowLeopard',
};
function ownNear(g: Game, id: string): Near {
  const s = g.state;
  if (id === 'boat' && s.kept.boat.own) return { line: 'your boat', under: '', key: true, done: false };
  // The first of those at their side that has a body here.
  const b = id === 'beast' ? activeCompanions(s).find((x) => Object.hasOwn(BEAST_BODY, x.species)) : undefined;
  return b ? { line: plain(beastName(b)), under: BEAST_BODY[b.species], key: true, done: false } : nothing;
}
function ownPressed(g: Game, id: string, pressed: string | null): Came {
  if (id !== 'boat' && id !== 'beast' || !ownNear(g, id).key) return came({});
  if (id === 'boat') return boatPress(g, pressed);
  return pressed === null ? came({ page: beastHome(g) }) : beastPress(g, pressed);
}

// ---- Beside one of them

const landmarkOf = (id: string) => LANDMARK_BY_ID[id];

function elderLine(s: GameState, id: string): string {
  const salt = saltOf(`elder:${id}`);
  return titleLineFor(wornTitle(s), today(), salt) ?? lineFor(ELDER_BY_ID[id].lines, today(), salt);
}

/** What somebody of the crowd has to say, by what they are: the website's lines for that, and the land's secrets hinted at among the townsfolk's. */
function townLine(s: GameState, id: string): string {
  const [land, look, number] = id.split('|');
  const salt = Number(number) || 0;
  const sect = REGION_MAP_BY_ID[land]?.heldBy ?? '';
  let lines: string[];
  if (/^(disciple|drill|sword)/.test(look)) lines = DISCIPLE_LINES[sect] ?? [];
  else if (look === 'guard') lines = GUARD_LINES;
  else if (look === 'stallholder' || look === 'merchant') lines = KEEPER_LINES.market;
  else if (look === 'teaMaster') lines = KEEPER_LINES.teahouse;
  else if (look === 'host') lines = KEEPER_LINES.restaurant;
  else if (look === 'auctioneer') lines = KEEPER_LINES.auction;
  else lines = [...(TOWN_LINES[land] ?? []), ...SECRETS.filter((x) => x.regionId === land).map((x) => x.hint)];
  return titleLineFor(wornTitle(s), today(), salt) ?? steamWords(lineFor(lines, today(), salt));
}

/** What is told at the foot of the screen beside it. */
export function folkNear(g: Game, kind: string, id: string): Near {
  if (kind === 'own') return ownNear(g, id);
  if (kind === 'lore') return loreNear(g, id);
  if (kind === 'task') return taskNear(g, id);
  if (kind === 'school') return schoolNear(g, id);
  if (kind === 'spot') return spotNear(g, id);
  if (kind === 'room') return roomNear(g, id);
  if (kind === 'flute') return tuneNear(g);
  const s = g.state;
  if (kind === 'landmark') {
    const def = landmarkOf(id);
    if (!def) return nothing;
    const done = hasFoundLandmark(s, id);
    return { line: def.name, under: done ? '' : shut(s, def.regionId), key: done, done };
  }
  if (kind === 'hidden') {
    // One no map has marked is not told of at all: on the website it is not even there to see.
    const def = HIDDEN_PLACE_BY_ID[id];
    const done = s.roads.found.includes(id);
    if (!def || !(done || hiddenPlaceShown(s, id))) return nothing;
    return { line: def.name, under: done ? '' : shut(s, def.regionId), key: done, done };
  }
  if (kind === 'secret') {
    const def = SECRET_BY_ID[id];
    if (!def || hasFoundSecret(s, id)) return { ...nothing, done: true };
    const why = refused(s, def.regionId);
    return { line: SEARCH_VERB[def.kind], under: why, key: !why, done: false };
  }
  if (kind === 'lair') {
    const t = terrorOf(s, id.replace(/^terror_/, ''));
    if (!t) return nothing;
    return { line: t.stage === 'slain' || t.stage === 'studied' || t.stage === 'lair' ? capital(t.def.lair) : t.def.name, under: t.stage === 'slain' ? STAGE_WORDS.slain : 'The terror of this land', key: true, done: t.stage === 'slain', there: t.stage === 'studied' || t.stage === 'lair' };
  }
  if (kind === 'cast') {
    const def = COMPANION_BY_ID[id];
    if (!def) return nothing;
    const known = isKnown(s, id);
    const why = refused(s, homeOf(id));
    // A stranger has no name yet.
    return { line: known ? `Speak with ${def.name}` : 'Speak with the stranger', under: why || (known ? capital(def.title) : ''), key: !why, done: known };
  }
  if (kind === 'elder') {
    const def = ELDER_BY_ID[id];
    return def ? { line: `Speak with ${def.name}`, under: doorClosed(g, doorAt(kind, id)) || def.title, key: true, done: false } : nothing;
  }
  if (kind === 'traveller') {
    if (!met(s, id) && !wandererWaiting(s, id)) return nothing;
    const why = refused(s, id);
    return { line: 'Speak with the traveller', under: why, key: !why, done: false };
  }
  if (kind === 'towns') {
    const door = doorAt(kind, id);
    return townLine(s, id) || door ? { line: door?.line ?? 'Speak', under: doorClosed(g, door), key: true, done: false } : nothing;
  }
  return nothing;
}

/** The land somebody of the cast is at home in. */
export function homeOf(id: string): string {
  const sect = RIVALS.find((r) => r.id === id)?.sect;
  return HOME[id] ?? Object.keys(REGION_MAP_BY_ID).find((r) => REGION_MAP_BY_ID[r].heldBy === sect) ?? '';
}

/**
 * Come right up to a landmark or a hidden place: on the website walking onto it is what finds it. What to show the first time,
 * or null when nothing came of it (already found, not marked, on the road, or in a land their realm does not open).
 */
export function folkReach(g: Game, kind: string, id: string): Came | null {
  if (kind === 'spot') return placeReached(g, id);
  if (kind === 'landmark' && landmarkOf(id) && findOnFoot(g, landmarkOf(id).regionId, () => reachLandmark(g, id))) return came({ toast: placeWords('Landmark found', landmarkOf(id)) });
  if (kind === 'hidden' && HIDDEN_PLACE_BY_ID[id] && findOnFoot(g, HIDDEN_PLACE_BY_ID[id].regionId, () => reachHiddenPlace(g, id))) return came({ toast: placeWords('Hidden place found', HIDDEN_PLACE_BY_ID[id]) });
  return null;
}
const placeWords = (head: string, d: { name: string; lore: string; dao: string }): string => `${head}: <b>${d.name}</b>\n${d.lore}\n${insight(d.dao)}`;

/** The use key beside it. */
export function folkUse(g: Game, kind: string, id: string): Came {
  if (kind === 'own') return ownPressed(g, id, null);
  if (kind === 'self') return ownPage(g, id);
  if (kind === 'lore') return loreHome(g, id);
  if (kind === 'task') return taskHome(g, id);
  if (kind === 'school') return schoolHome(g, id);
  if (kind === 'spot') return spotHome(g, id);
  if (kind === 'place') return placeHome(g, id);
  if (kind === 'room') return roomHome(g, id);
  if (kind === 'flute') return tuneHome(g);
  const s = g.state;
  const near = folkNear(g, kind, id);
  if (!near.key) return came({ says: near.under });
  if (kind === 'landmark' || kind === 'hidden') {
    const d = kind === 'landmark' ? landmarkOf(id) : HIDDEN_PLACE_BY_ID[id];
    return came({ page: { title: d.name, sub: DAOS[d.dao]?.name ?? '', text: [d.lore], notes: [], buttons: [] } });
  }
  if (kind === 'secret') {
    const d = SECRET_BY_ID[id];
    if (!g.claimSecret(id)) return came({});
    const got = [`${amount(d.spiritStones)} spirit stones`, ...d.items.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`)];
    return came({ toast: `<b>${d.name}</b>\n${steamWords(d.found)}\n${got.join(', ')}.` });
  }
  if (kind === 'lair') return came({ page: lairPage(g, id.replace(/^terror_/, '')) });
  if (kind === 'cast') return came({ page: castPage(g, id) });
  if (kind === 'elder' || kind === 'towns') {
    // Whoever keeps a counter, a board or a sect's hall has a page (doors.ts); shut to you, they still have a word to say.
    const words = quoted(kind === 'elder' ? elderLine(s, id) : townLine(s, id));
    const door = doorAt(kind, id);
    return door && !doorClosed(g, door) ? came({ page: doorPage(g, door, words) }) : came({ says: words });
  }
  const uid = met(s, id)?.uid ?? g.meetWanderer(id);
  if (uid !== null) spoken = { land: id, uid };
  return came({ page: uid === null ? null : meetingPage(g, uid) });
}

/** A button of an open page. */
export function folkPress(g: Game, kind: string, id: string, button: string): Came {
  const s = g.state;
  if (kind === 'own') return ownPressed(g, id, button);
  if (kind === 'self') return ownPress(g, id, button);
  if (kind === 'lore') return lorePress(g, id, button);
  if (kind === 'task') return taskPress(g, id, button);
  if (kind === 'school') return schoolPress(g, id, button);
  if (kind === 'spot') return spotPress(g, id, button);
  if (kind === 'place') return placePress(g, id, button);
  if (kind === 'room') return roomPress(g, id, button);
  if (kind === 'flute') return tunePress(g, id, button);
  if (kind === 'elder' || kind === 'towns') return doorPress(g, doorAt(kind, id), button);
  if (kind === 'traveller') {
    const inst = met(s, id);
    if (!inst) return came({});
    const r = g.resolveOpportunity(inst.uid, button);
    return r ? came({ toast: [`<b>${r.title}</b>`, r.text, ...(r.gained.length ? [r.gained.map(plain).join(', ')] : [])].join('\n') }) : came({ page: meetingPage(g, inst.uid) });
  }
  if (kind !== 'cast' || !COMPANION_BY_ID[id] || refused(s, homeOf(id))) return came({});
  if (button === 'gifts') return came({ page: giftPage(g, id) });
  const toast = chronicled(g, () => {
    if (button === 'introduce') g.meetInPerson(id);
    else if (button === 'time') g.spendTimeWith(id);
    else if (button.startsWith('give:')) g.giveCompanionGift(id, button.slice(5), 1);
  });
  return came({ toast: button === 'back' ? '' : toast, page: castPage(g, id) });
}

// ---- The pages

function lairPage(g: Game, land: string): Page {
  const s = g.state;
  const t = terrorOf(s, land)!;
  const habit = handHabitLine(s, land);
  const known = t.stage === 'lair' || t.stage === 'studied';
  const blocker = known ? terrorBlocker(g, land) : null;
  return {
    title: t.def.name, sub: 'The terror of this land', text: [t.def.tale, STAGE_WORDS[t.stage]],
    notes: [...(known ? [`Its lair: ${t.def.lair}.`] : []), ...(habit ? [`Its habit: ${habit}`] : []), ...(t.stage !== 'slain' ? [`${t.tracks} tracks found.`] : []), ...(blocker ? [blocker] : [])],
    buttons: [],
  };
}

function castPage(g: Game, id: string): Page {
  const s = g.state;
  const def = COMPANION_BY_ID[id];
  if (!isKnown(s, id)) {
    return { title: def.name, sub: capital(def.title), text: [def.meetText ?? ''], notes: [], buttons: [{ id: 'introduce', label: 'Introduce yourself', under: '', can: true }] };
  }
  const page: Page = { title: def.name, sub: capital(def.title), text: [quoted(lineFor(CAST_LINES[id] ?? [], today(), saltOf(`cast:${id}`)))], notes: [], buttons: [] };
  if (!isUnlocked(s, 'companions')) {
    page.notes.push(`Seeking a Dao companion opens later on your road (${UNLOCK_BY_KEY.companions.requirement}). For now, you know each other’s faces.`);
    return page;
  }
  const aff = affinity(s, id);
  page.notes.push(`${affinityStage(aff)?.name ?? AFFINITY_STAGES[AFFINITY_STAGES.length - 1].name}, affinity ${aff} of 100`);
  if (aff >= TASTES_REVEALED_AT) page.notes.push(`Loves ${def.loves.map((x) => ITEMS[x]?.name ?? x).join(', ')}`);
  const court = courtCheck(s, id);
  const gift = giftCheck(s, id, Date.now());
  const time = timeCheck(s, id, Date.now());
  if (!court.ok && court.reason) page.notes.push(court.reason);
  if (court.ok) page.buttons.push({ id: 'time', label: `Spend time with ${def.name}`, under: time.ok ? '' : (time.reason ?? ''), can: time.ok });
  if (court.ok || gift.ok) page.buttons.push({ id: 'gifts', label: 'Give a gift', under: gift.ok ? '' : (gift.reason ?? ''), can: gift.ok });
  return page;
}

const TASTES = ['loved', 'liked', 'neutral', 'disliked'] as const;
const TASTE_WORDS = { loved: 'loved', liked: 'liked', neutral: '', disliked: 'disliked' };

function giftPage(g: Game, id: string): Page {
  const s = g.state;
  const def = COMPANION_BY_ID[id];
  const shown = affinity(s, id) >= TASTES_REVEALED_AT || s.companions.partner === id;
  const held = Object.keys(s.bank).filter((x) => ITEMS[x] && giftableQty(s, x) > 0).map((x) => ({ id: x, taste: giftTaste(def, x) }));
  held.sort((a, b) => (shown ? TASTES.indexOf(a.taste) - TASTES.indexOf(b.taste) : 0) || compareItems(a.id, b.id));
  return {
    title: `A gift for ${def.name}`, sub: '', text: held.length ? [] : ['You hold nothing to give.'],
    notes: [...(shown ? [] : ['Their tastes are a mystery until you are Acquainted.']), ...(held.length > GIFTS_SHOWN ? [`The first ${GIFTS_SHOWN} of ${held.length} things you hold.`] : [])],
    buttons: [...held.slice(0, GIFTS_SHOWN).map((x) => ({ id: `give:${x.id}`, label: `${itemName(x.id)} (${amount(natalSpares(s, x.id))})`, under: shown ? TASTE_WORDS[x.taste] : '', can: true })), { id: 'back', label: 'Keep them', under: '', can: true }],
  };
}

function choiceButton(g: Game, inst: OpportunityInstance, c: Choice): Button {
  const cost = choiceCost(c, inst.realm);
  const afford = canAfford(g, c, inst.realm);
  const check = c.check ? describeCheck(g, c.check, inst) : null;
  const paid = [...(cost.stones ? [`${amount(cost.stones)} spirit stones`] : []), ...cost.items.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`), ...(cost.hpPct ? [`${Math.round(cost.hpPct * 100)}% vitality`] : [])];
  const under = [...(paid.length ? [`Cost: ${paid.join(', ')}`] : []), check ? check.label + (check.met === false ? ', not met (will fail)' : '') : 'No risk', ...(afford.ok ? [] : [afford.reason ?? ''])];
  return { id: c.id, label: fillText(inst, c.label), under: under.join('. '), can: afford.ok };
}

function meetingPage(g: Game, uid: number): Page | null {
  const inst = g.state.opportunities.inbox.find((o) => o.uid === uid);
  const def = inst && OPPORTUNITY_BY_ID[inst.id];
  if (!inst || !def) return null;
  return {
    title: fillText(inst, def.title), sub: '', text: [fillText(inst, def.text)], notes: ['Walk away and they wait here until tomorrow.'],
    buttons: def.choices.map((c) => choiceButton(g, inst, c)),
  };
}

/** The sect that holds a land, for the checks. */
export const sectOf = (land: string): string => SECT_BY_ID[REGION_MAP_BY_ID[land]?.heldBy ?? '']?.name ?? '';
