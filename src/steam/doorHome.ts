// The player's own home in the Steam world: its rooms and what each gives, the Beast Pen's nests among them, a better place to
// move to, who keeps raiders out, the pond, and what is left there to change. The website's Cave Abode page
// (ui/pages/AbodePage.tsx), as pages. Every cost, limit and refusal is the engine's (engine/systems/abode.ts, ageing.ts,
// fishing.ts), and every press is that page's button.
//
// A press that spends names what it leads to ("build:beastPen:1"), so one pressed a second time, on a page already old, does nothing.
import { ABODE_LOCATIONS, expansionCost, MAX_EXPANSIONS, RAID_MIN_REALM, roomCapAt, ROOMS, type AbodeLocationDef, type RoomDef } from '../data/abode';
import { AGEINGS, type AgeingDef } from '../data/ageing';
import { FISH } from '../data/fishing';
import { itemName } from '../data/itemNames';
import { realmTitle } from '../data/realms';
import type { Modifier } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { GameState } from '../engine/state';
import {
  abodeGuard, ANSWER_SELF, answerOdds, answerPuppets, caveHeavenDensity, currentLocation, defendOdds, expansionBlocker, guardHold, holdChance, nextRoomUpgrade, qiDensity, raidAnswerer, raiderKind,
  raidsBegun, relocationCheck, roomCap, roomLevel, roomUpgradeCheck,
} from '../engine/systems/abode';
import { ageingBlocker, ageingSlots, ageingStage, moonBlades } from '../engine/systems/ageing';
import { pondBlocker, pondBreedSec, pondBrood, pondMax, pondOpen } from '../engine/systems/fishing';
import { puppetPostNote } from '../engine/systems/foundationsWorkshop';
import { buildingPurse } from '../engine/systems/imprintFortune';
import { haveForCost, itemCount } from '../engine/systems/inventory';
import { masked } from '../engine/systems/maskFace';
import { isTravelling } from '../engine/systems/place';
import { roomNext } from '../engine/systems/roomNext';
import { isUnlocked } from '../engine/systems/tutorial';
import { describeModifier, duration, pct } from '../ui/format';
import { chancePct } from '../ui/oddsText';
import { chestOwned, keepPress, tableWanted } from './doorCraft';
import { onShelf, shelfPage } from './doorKeeps';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const VEIN = ROOMS.find((r) => r.id === 'spiritVein')!;
const ORDINARY = ROOMS.find((r) => r.id !== 'spiritVein')!;
/** Places to move to on one page: the nearest are the ones that matter. */
const PLACES = 4;

const stones = (n: number): string => `${amount(n)} spirit ${n === 1 ? 'stone' : 'stones'}`;
/** What they can build with: their stones, and any credit they were born with. */
const purse = (s: GameState): string => `You have ${stones(buildingPurse(s))} to build with.`;
const mult = (n: number): string => `×${Math.round(n * 100) / 100}`;
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
/** The website parts two things by a dot in the middle of the line; read aloud it is a comma. */
const spoken = (t: string): string => plain(t).replace(/ · /g, ', ');
const list = (mods: Modifier[], level: number): string => mods.map((m) => describeModifier(m.key, m.value * level)).join(', ');
const closed = (s: GameState): string => (isUnlocked(s, 'abode') ? '' : `${UNLOCK_BY_KEY.abode.requirement} before a home of your own opens to you.`);
const back = button('home', 'Back');

/** The part of a long list on this page, and the way to the next. */
function part<T>(all: T[], n: number, id: (page: number) => string, long = LONG): { shown: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / long) - 1);
  const page = Math.min(Math.max(0, Math.floor(n) || 0), last);
  return { shown: all.slice(page * long, (page + 1) * long), more: last ? [button(id(page === last ? 0 : page + 1), page === last ? 'Back to the first' : `More (${page + 1} of ${last + 1})`)] : [] };
}

export function homeHome(g: Game): Page {
  const s = g.state;
  const why = closed(s);
  if (why) return { title: 'Your home', sub: '', text: [], notes: [why], buttons: [] };
  const loc = currentLocation(s);
  const raid = s.abode.raid;
  const next = nextRoomUpgrade(s);
  const pond = s.fishing?.pond;
  const left = ageingSlots(s).filter((x) => x !== null);
  const changed = left.filter((x) => ageingStage(s, x).reached).length;
  const named = (id: string): string => ROOMS.find((r) => r.id === id)!.name;
  return {
    title: 'Your home', sub: loc.name, text: [loc.description],
    notes: [
      `Qi density ${mult(qiDensity(s))}. ${purse(s)}`,
      ...(masked(s) ? ['In a mask you cannot come home: you cultivate in an open hillside’s thin qi, and the rooms and formations here give nothing until you take it off.'] : []),
      ...raidNote(s),
    ],
    buttons: [
      // The client's own (Folk.cs): it takes them there. Pressed where that is not known, the page comes back.
      button('go', 'Go home', masked(s) ? 'You may look in and arrange it' : 'Stand in your hall, and arrange it'),
      ...(raid && raid.leavesAt !== null ? [button('defence', 'Raiders are in your home', `Go home and face ${raiderKind(raid).leader}`)] : []),
      ...(next ? [button(`room:${next.id}`, `Next to build up: ${named(next.id)}`, next.ok ? 'You have all it takes' : (next.reason ?? ''))] : []),
      // Without one no egg hatches: it is told of here until it stands.
      ...(roomLevel(s, 'beastPen') === 0 && next?.id !== 'beastPen' ? [button('room:beastPen', 'Build a Beast Pen', 'Nests for eggs, and a place at your side for a beast')] : []),
      button('rooms', 'The rooms', `${ROOMS.filter((r) => roomLevel(s, r.id) > 0).length} of ${ROOMS.length} are built`),
      ...(further(s).length || (s.abode.expansions ?? 0) < MAX_EXPANSIONS ? [button('grounds', 'Move, or widen the grounds', `Rooms can reach level ${roomCap(s, ORDINARY)} here`)] : []),
      ...(raidsBegun(s) && !(raid && raid.leavesAt !== null) ? [button('defence', 'Who keeps raiders out', `The door holds about ${pct(holdChance(s))} of raids`)] : []),
      button('left', 'Leave something to change', left.length ? `${left.length} left here, ${changed} changed already` : 'Ore, herbs, wine or a blade'),
      // What the Steam world's own goods add: a bowl to eat from, a chest that keeps (doorCraft.ts), and what was put on the shelf.
      ...(tableWanted(s) ? [button('table:0', 'Eat at your own table')] : []),
      ...(chestOwned(s) ? [button('chest:0', 'Open the camphor chest')] : []),
      ...(onShelf(s).length ? [button('keeps:0', `Your shelf (${onShelf(s).length})`)] : []),
      ...(pondOpen(s) ? [button('pond', 'The pond', pond ? `${pond.count} of ${pondMax(s)} fish` : 'Empty')] : []),
    ],
  };
}

export function homePress(g: Game, id: string): Came {
  const s = g.state;
  const why = closed(s);
  if (why) return came({ toast: why, page: homeHome(g) });
  const [verb, ...rest] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  if (verb === 'keeps') return show(shelfPage(g, Number(rest[0]), button('home', 'Back')));
  const kept = keepPress(g, id);
  if (kept) return kept;
  if (verb === 'rooms') return show(roomsPage(g, Number(rest[0])));
  if (verb === 'room' || verb === 'build') {
    const room = ROOMS.find((r) => r.id === rest[0]);
    if (!room) return show(roomsPage(g, 0));
    if (verb === 'build' && Number(rest[1]) === roomLevel(s, room.id) + 1) return pressed(() => g.upgradeRoom(room.id), () => roomPage(g, room));
    return show(roomPage(g, room));
  }
  if (verb === 'grounds') return show(groundsPage(g, Number(rest[0])));
  if (verb === 'widen') return show(widenPage(g));
  if (verb === 'widened') {
    if (Number(rest[0]) !== (s.abode.expansions ?? 0) + 1) return show(groundsPage(g, 0));
    return pressed(() => g.expandGrounds(), () => groundsPage(g, 0));
  }
  if (verb === 'place' || verb === 'move') {
    const loc = further(s).find((l) => l.id === rest[0]);
    if (!loc) return show(groundsPage(g, 0));
    if (verb === 'place') return show(placePage(g, loc));
    return pressed(() => g.relocateAbode(loc.id), () => (currentLocation(s) === loc ? homeHome(g) : placePage(g, loc)));
  }
  if (verb === 'left') return show(leftPage(g));
  if (verb === 'slot' || verb === 'out' || verb === 'leave' || verb === 'put') return leftPress(g, verb, rest);
  if (pondOpen(s)) {
    if (verb === 'pond') return show(pondPage(g, Number(rest[0])));
    if (verb === 'pair') return pressed(() => g.stockPond(rest.join(':')), () => pondPage(g, 0));
    if (verb === 'young' || verb === 'fish') {
      const fish = s.fishing?.pond?.fishId;
      const had = fish ? itemCount(s, fish) : 0;
      if (fish) g.emptyPond(verb === 'young');
      // The Chronicle does not tell of it, so it is told here.
      const got = fish ? itemCount(s, fish) - had : 0;
      return show(pondPage(g, 0), fish && got > 0 ? `You take ${amount(got)} ${itemName(fish)} out of the pond.` : '');
    }
  }
  if (raidsBegun(s)) {
    if (verb === 'defence') return show(defencePage(g));
    if (verb === 'drive') return pressed(() => g.defendAbode(), () => defencePage(g));
    if (verb === 'guards') return show(guardsPage(g, Number(rest[0])));
    if (verb === 'guard') {
      g.setAbodeGuard(rest[0] === 'nobody' ? null : Number(rest[0]));
      return show(defencePage(g));
    }
    if (verb === 'answers') return show(answersPage(g, Number(rest[0])));
    if (verb === 'answer') {
      g.setRaidAnswerer(rest[0] === 'nobody' ? null : rest.join(':'));
      return show(defencePage(g));
    }
  }
  return show(homeHome(g));
}

// ---- The rooms

const standing = (level: number, room: RoomDef): string => (level ? `level ${level} of ${room.maxLevel}` : 'not built');

function roomsPage(g: Game, n: number): Page {
  const s = g.state;
  const { shown, more } = part(ROOMS, n, (page) => `rooms:${page}`);
  const row = (room: RoomDef): Button => {
    const level = roomLevel(s, room.id);
    return button(`room:${room.id}`, `${room.name}, ${standing(level, room)}`, roomUpgradeCheck(s, room.id).ok ? (level ? 'You can raise it now' : 'You can build it now') : '');
  };
  return { title: 'The rooms', sub: currentLocation(s).name, text: [], notes: [purse(s)], buttons: [...shown.map(row), ...more, back] };
}

function roomPage(g: Game, room: RoomDef): Page {
  const s = g.state;
  const level = roomLevel(s, room.id);
  const check = roomUpgradeCheck(s, room.id);
  const next = roomNext(s, room.id);
  const cost = check.cost;
  const need = (what: string, met: boolean): string => `${met ? '' : 'Still needed: '}${what}`;
  const taming = isUnlocked(s, 'skill:beastTaming');
  return {
    title: room.name, sub: capital(standing(level, room)), text: [room.description],
    notes: [
      ...(level && room.perLevel.length ? [`It gives you ${list(room.perLevel, level)}.`] : []),
      ...(level && room.unlocks ? [`So far: ${room.unlocks.slice(0, level).map(spoken).join('; ')}.`] : []),
      ...(cost && room.perLevel.length ? [`At level ${level + 1}: ${list(room.perLevel, level + 1)}.`] : []),
      ...(next ? [`Next level: ${spoken(next.opens)}.${next.why ? ` ${capital(plain(next.why))}` : ''}`] : room.id === 'guardianArray' ? [`With your guard, the door holds about ${chancePct(holdChance(s))} of raids.`] : []),
      ...(room.id === 'beastPen' ? [taming ? 'An egg is settled in its nest at a beast yard.' : `An egg is settled in its nest at a beast yard, by somebody with Beast Taming. ${UNLOCK_BY_KEY['skill:beastTaming'].requirement} for that.`] : []),
      ...(cost ? [
        need(`${stones(cost.stones)} (you have ${amount(buildingPurse(s))})`, buildingPurse(s) >= cost.stones),
        ...cost.items.map((i) => need(`${amount(i.qty)} ${itemName(i.itemId)} (you hold ${amount(Math.floor(haveForCost(s, i.itemId)))})`, haveForCost(s, i.itemId) >= i.qty)),
      ] : ['It is as high as it goes.']),
    ],
    buttons: [
      ...(cost ? [button(`build:${room.id}:${level + 1}`, level ? `Raise it to level ${level + 1}` : 'Build it', check.ok ? 'It is done at once' : (check.reason ?? ''), check.ok)] : []),
      ...(cost && level >= roomCap(s, room) ? [button('grounds', 'Move, or widen the grounds')] : []),
      button(`rooms:${Math.floor(ROOMS.indexOf(room) / LONG)}`, 'All the rooms'), back,
    ],
  };
}

// ---- The grounds, and somewhere better

/** The places better than the one they live in: nobody moves back. */
const further = (s: GameState): AbodeLocationDef[] => ABODE_LOCATIONS.slice(ABODE_LOCATIONS.indexOf(currentLocation(s)) + 1);
const WIDER = 'Each time, every room can go a level higher, the Spirit Vein two, up to the room’s own limit.';

function groundsPage(g: Game, n: number): Page {
  const s = g.state;
  const done = s.abode.expansions ?? 0;
  const { shown, more } = part(further(s), n, (page) => `grounds:${page}`, PLACES);
  return {
    title: 'The grounds', sub: currentLocation(s).name, text: [],
    notes: [`Rooms can reach level ${roomCap(s, ORDINARY)} here, the Spirit Vein ${roomCap(s, VEIN)}.`, `The grounds are widened ${done} of ${MAX_EXPANSIONS} times.`, purse(s)],
    buttons: [
      ...(done < MAX_EXPANSIONS ? [button('widen', `Widen the grounds, ${stones(expansionCost(done))}`, expansionBlocker(s) ?? '')] : []),
      ...shown.map((l) => button(`place:${l.id}`, `${l.name}, ${stones(l.cost)}`, relocationCheck(s, l.id).reason ?? 'You could move there now')),
      ...more, back,
    ],
  };
}

function widenPage(g: Game): Page {
  const s = g.state;
  const done = s.abode.expansions ?? 0;
  if (done >= MAX_EXPANSIONS) return groundsPage(g, 0);
  const why = expansionBlocker(s);
  return {
    title: 'Widen the grounds', sub: stones(expansionCost(done)), text: [WIDER], notes: [`This would be ${done + 1} of ${MAX_EXPANSIONS}.`, purse(s)],
    buttons: [button(`widened:${done + 1}`, 'Widen them', why ?? '', !why), button('grounds', 'Not yet')],
  };
}

function placePage(g: Game, loc: AbodeLocationDef): Page {
  const s = g.state;
  const check = relocationCheck(s, loc.id);
  const wide = s.abode.expansions ?? 0;
  return {
    title: loc.name, sub: stones(loc.cost), text: [loc.description],
    notes: [
      `Qi density ${mult(loc.qiDensity * caveHeavenDensity(s))} there. Rooms can reach level ${roomCapAt(loc, ORDINARY, wide)}, the Spirit Vein ${roomCapAt(loc, VEIN, wide)}.`,
      'Your rooms come with you. You cannot move back.',
      ...(currentLocation(s) === ABODE_LOCATIONS[0] ? [`From ${realmTitle(RAID_MIN_REALM)}, once you have moved out of the first hollow, raiders will now and then come for what you keep.`] : []),
      // Moving is paid in stones alone: credit to build with does not count.
      `You carry ${stones(s.spiritStones)}.`,
    ],
    buttons: [button(`move:${loc.id}`, 'Move here', check.reason ?? '', check.ok), button('grounds', 'Stay where you are')],
  };
}

// ---- Raiders, and who keeps them out

/** Raiders on the road or inside, in a line, or nothing. */
function raidNote(s: GameState): string[] {
  const raid = s.abode.raid;
  if (!raid) return [];
  const { party } = raiderKind(raid);
  const now = s.time.worldSec;
  return [raid.leavesAt === null
    ? `${capital(party)} are on their way, and reach your door in ${duration(Math.max(0, raid.dueAt - now))}.`
    : `The ${party} are inside your home. They leave in ${duration(Math.max(0, raid.leavesAt - now))} with what they can carry.`];
}

const answererName = (who: string | null): string => (who === null ? 'nobody' : who === ANSWER_SELF ? 'you' : `your ${itemName(who)}`);

function defencePage(g: Game): Page {
  const s = g.state;
  const raid = s.abode.raid;
  const inside = !!raid && raid.leavesAt !== null;
  const guard = abodeGuard(s);
  const who = raidAnswerer(s);
  const odds = answerOdds(g);
  return {
    title: 'Who keeps raiders out', sub: `The door holds about ${pct(holdChance(s))} of raids`, text: [],
    notes: [
      ...raidNote(s),
      ...(!raid && s.abode.lastRaid ? [`Last time: ${plain(s.abode.lastRaid)}`] : []),
      ...(raid ? [] : ['Raiders who get in stay an hour, and leave with a little of your stones and materials. Rooms are never damaged.']),
      guard ? `${guard.name} is on guard, and adds ${pct(guardHold(s))} to the door.` : 'Nobody is on guard.',
      `If raiders get in and you have not gone home in time, ${answererName(who)} ${who === ANSWER_SELF ? 'answer' : 'answers'} them.${odds !== null ? ` Against these, that wins about ${pct(odds)} of the time.` : ''}`,
    ],
    buttons: [
      ...(inside ? [button('drive', 'Go home and drive them out', isTravelling(s) ? 'You are on the road. Wait until you arrive.' : `You win about ${pct(defendOdds(g))} of the time. One try: lose and they go at once with what they can carry.`, !isTravelling(s))] : []),
      ...(guard || s.lineage.disciples.length ? [button('guards', 'Choose who is on guard')] : []),
      button('answers', 'Choose who answers raiders'),
      button('room:guardianArray', 'See to the Guardian Array', capital(standing(roomLevel(s, 'guardianArray'), ROOMS.find((r) => r.id === 'guardianArray')!))),
      back,
    ],
  };
}

function guardsPage(g: Game, n: number): Page {
  const s = g.state;
  const guard = abodeGuard(s);
  const { shown, more } = part(s.lineage.disciples.filter((d) => d !== guard), n, (page) => `guards:${page}`);
  return {
    title: 'Who is on guard', sub: guard ? `${guard.name} now` : 'Nobody now', text: ['A personal disciple on guard adds to the door, more the nearer your realm they stand.'], notes: [],
    buttons: [
      ...shown.map((d) => button(`guard:${d.uid}`, `${d.name}, ${realmTitle(d.realm)}`, s.lineage.atSide === d.uid ? 'At your side now. On guard they stay at home.' : '')),
      ...more, ...(guard ? [button('guard:nobody', 'Nobody')] : []), button('defence', 'Leave it as it is'),
    ],
  };
}

function answersPage(g: Game, n: number): Page {
  const s = g.state;
  const who = raidAnswerer(s);
  const { shown, more } = part(answerPuppets(s).filter((id) => id !== who), n, (page) => `answers:${page}`);
  const post = puppetPostNote(s, { kind: 'abode' });
  return {
    title: 'Who answers raiders', sub: `Now: ${answererName(who)}`, text: ['If raiders get in and you have not gone home by the time they leave, somebody can answer them for you. It leaves half the spoils of going home in person.'],
    notes: [post.now, post.elsewhere].filter((t): t is string => !!t).map(plain),
    buttons: [
      ...(who === ANSWER_SELF ? [] : [button(`answer:${ANSWER_SELF}`, 'I answer it myself', 'As if you had gone home, unless you are on the road')]),
      ...shown.map((id) => button(`answer:${id}`, itemName(id), 'It stays at home, and does not also fight beside you')),
      ...more, ...(who ? [button('answer:nobody', 'Nobody', 'They take what they came for')] : []), button('defence', 'Leave it as it is'),
    ],
  };
}

// ---- Left to change

const hours = (def: AgeingDef, n: number): string => `${n} ${n === 1 ? 'hour' : 'hours'}${def.nightOnly ? ' of night' : ''}`;

function leftPage(g: Game): Page {
  const s = g.state;
  return {
    title: 'Left to change', sub: '', text: ['Ore in the spring, herbs in the sun, wine in the cellar, a blade under the moon. Where you leave a thing decides what it becomes, and how long decides how far.'], notes: [],
    buttons: [
      ...ageingSlots(s).map((slot, i) => {
        if (!slot) return button(`slot:${i}`, 'An empty place', 'Choose what to leave');
        const { reached, next, waitHours } = ageingStage(s, slot);
        return button(`slot:${i}`, AGEINGS.find((a) => a.id === slot.id)!.name, `${reached ? `Now ${reached.words}` : 'Not changed yet'}${next ? `. ${next.words} in ${duration(waitHours * 3600)}` : ''}`);
      }),
      back,
    ],
  };
}

/** "slot:<place>", "out:<place>:<what>", and "leave" or "put:<place>:<what>:<page, or the weapon>". */
function leftPress(g: Game, verb: string, rest: string[]): Came {
  const s = g.state;
  const i = Number(rest[0]);
  const slots = ageingSlots(s);
  if (rest[0] === '' || !Number.isInteger(i) || i < 0 || i >= slots.length) return came({ page: leftPage(g) });
  const slot = slots[i];
  if (verb === 'out') return came(slot?.id === rest[1] ? { toast: chronicled(g, () => g.takeOutAged(i)), page: leftPage(g) } : { page: leftPage(g) });
  const def = AGEINGS.find((a) => a.id === rest[1]);
  if (slot || !def || verb === 'slot') return came({ page: slotPage(g, i) });
  const blade = rest.slice(2).join(':');
  if (verb === 'put') {
    let ok = false;
    const toast = chronicled(g, () => (ok = g.leaveToAge(i, def.id, blade || undefined)));
    return came({ toast, page: ok ? leftPage(g) : slotPage(g, i) });
  }
  if ('weapon' in def.input && !moonBlades(s).includes(blade)) return came({ page: bladesPage(g, i, def, Number(blade)) });
  return came({ page: leavePage(g, i, def, blade) });
}

/** One of the three places: what lies there, or what could. */
function slotPage(g: Game, i: number): Page {
  const s = g.state;
  const slot = ageingSlots(s)[i];
  if (!slot) {
    const blades = moonBlades(s).length > 0;
    return {
      title: 'What will you leave?', sub: '', text: [], notes: [],
      buttons: [...AGEINGS.map((a) => button(`leave:${i}:${a.id}`, a.name, 'weapon' in a.input && blades ? '' : (ageingBlocker(s, i, a.id) ?? 'You have what it takes'), !('weapon' in a.input) || blades)), button('left', 'Back')],
    };
  }
  const def = AGEINGS.find((a) => a.id === slot.id)!;
  const { reached, next, waitHours } = ageingStage(s, slot);
  return {
    title: def.name, sub: `${amount(slot.qty)} ${itemName(slot.itemId)}`, text: [def.description],
    notes: [reached ? `It has become ${reached.words}.` : 'It has not changed yet. Taken out now it comes back as it was.', ...(next ? [`Left longer it becomes ${next.words}, in ${duration(waitHours * 3600)}. Taken out, it starts again.`] : ['It changes no further.'])],
    buttons: [button(`out:${i}:${slot.id}`, 'Take it out'), button('left', 'Leave it be')],
  };
}

function bladesPage(g: Game, i: number, def: AgeingDef, n: number): Page {
  const all = moonBlades(g.state);
  const { shown, more } = part(all, n, (page) => `leave:${i}:${def.id}:${page}`);
  return {
    title: def.name, sub: '', text: [def.description], notes: all.length ? [] : ['You hold no weapon that can be left.'],
    buttons: [...shown.map((id) => button(`leave:${i}:${def.id}:${id}`, itemName(id))), ...more, button(`slot:${i}`, 'Something else')],
  };
}

function leavePage(g: Game, i: number, def: AgeingDef, blade: string): Page {
  const s = g.state;
  const why = ageingBlocker(s, i, def.id, blade || undefined);
  const what = 'weapon' in def.input ? itemName(blade) : `${def.input.qty} ${itemName(def.input.itemId)} (you hold ${amount(Math.floor(itemCount(s, def.input.itemId)))})`;
  return {
    title: def.name, sub: what, text: [def.description],
    notes: [...def.stages.map((st) => `After ${hours(def, st.hours)}: ${st.words}.`), 'It leaves your storage ring. Taken out before its first change, it comes back as it was.'],
    buttons: [button(`put:${i}:${def.id}${blade ? `:${blade}` : ''}`, 'Leave it here', why ?? '', !why), button(`slot:${i}`, 'Something else')],
  };
}

// ---- The pond in the Spirit Spring room

function pondPage(g: Game, n: number): Page {
  const s = g.state;
  const pond = s.fishing?.pond;
  const breeds = `Every pair breeds one more every ${duration(pondBreedSec(s))}, up to ${pondMax(s)} fish.`;
  if (pond) {
    return {
      title: 'The pond', sub: `${pond.count} of ${pondMax(s)} ${itemName(pond.fishId)}`, text: [breeds],
      notes: [pond.count < pondMax(s) ? `${pondBrood(pond.count)} more in ${duration(Math.max(0, pond.lastSec + pondBreedSec(s) - s.time.worldSec))}.` : 'It is full.'],
      buttons: [button('young', 'Take the young, keep the pair', pond.count > 2 ? '' : 'There are no young yet', pond.count > 2), button('fish', 'Take them all', 'The pair too: nothing breeds until you let another in'), back],
    };
  }
  const pairs = FISH.filter((f) => f.spirit && !pondBlocker(s, f.id)).map((f) => f.id);
  const { shown, more } = part(pairs, n, (page) => `pond:${page}`);
  return {
    title: 'The pond', sub: 'Empty', text: [pairs.length ? breeds : 'Two spirit fish of a kind, caught at fishing, breed here.'], notes: [],
    buttons: [...shown.map((id) => button(`pair:${id}`, `Let in a pair of ${itemName(id)}`, `You hold ${amount(Math.floor(itemCount(s, id)))}`)), ...more, back],
  };
}
