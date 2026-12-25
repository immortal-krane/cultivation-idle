import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { ABODE_LOCATION_BY_ID, ABODE_LOCATIONS, expansionCost, ROOM_BY_ID, ROOMS, roomUpgradeCost, type RoomId } from '../data/abode';
import { AGEINGS } from '../data/ageing';
import { SPECIES_BY_EGG } from '../data/beasts';
import { FISH } from '../data/fishing';
import { ITEMS } from '../data/items';
import { PUPPET_BY_ITEM } from '../data/puppets';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';

// The player's own home, pressed as the client presses it: the pages of the kind "self", by the name "home". Text in, text
// out; the state is read only to see what a press did.

const home = () => (JSON.parse(steam.speak('self', 'home')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'home', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const PUPPET = Object.keys(PUPPET_BY_ITEM).find((id) => PUPPET_BY_ITEM[id].kind === 'combat')!;
const YARD = ['bench_beastTaming', 'bench', 'beastTaming'] as const;

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  // Where the website opens the Cave Abode, and no further.
  s.player.realm = 1;
  s.player.stage = 8;
  s.spiritStones = 0;
  change(s);
  reopen(s);
}
function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page?.buttons.map((x) => x.id).join(', ')}`);
  return b;
};
/** What a room asks for its next level, put in their hands. */
function afford(s: GameState, id: RoomId, level: number) {
  const cost = roomUpgradeCost(ROOM_BY_ID[id], level);
  s.spiritStones += cost.stones;
  for (const i of cost.items) s.bank[i.itemId] = (s.bank[i.itemId] ?? 0) + i.qty;
}
const pass = (sec: number) => {
  for (let i = 0; i < sec; i++) {
    vi.setSystemTime(Date.now() + 1000);
    steam.tick();
  }
};
const said = (p: Page): string => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
/** Every page that can be shown without building, moving, leaving or eating anything, walked to the end and looked over. */
function walk(): Page[] {
  const first = home();
  const pages: Page[] = [first];
  const seen = new Set<string>();
  const queue = [...first.buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (seen.has(b.id) || !b.can || /^(build|widened|move|drive|guard|answer|put|out|pair|young|fish|eat|lay|lift)\b/.test(b.id)) continue;
    seen.add(b.id);
    const page = answer(b.id).page!;
    pages.push(page);
    queue.push(...page.buttons);
  }
  for (const p of pages) {
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect(new Set(p.buttons.map((b) => b.id)).size, p.title).toBe(p.buttons.length);
    expect(p.title).not.toBe('');
    expect(said(p)).not.toMatch(/undefined|NaN|\[object|—|💠|\p{Extended_Pictographic}/u);
  }
  return pages;
}

describe('the home of a cultivator in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('builds the Beast Pen, and an egg set at the beast yard hatches: the whole way, by the pages alone', () => {
    const egg = 'egg_jadeRabbit';
    // Beast Taming's own door on the website.
    open((s) => {
      s.player.realm = 3;
      s.player.stage = 1;
    });
    // The egg is won as a player wins one: from the rabbits of the first hunting ground.
    steam.ground('lowerTerraces');
    for (let i = 0; i < 2000 && !state().bank[egg]; i++) {
      vi.setSystemTime(Date.now() + 1000);
      steam.strike(`rabbit${i}`, 'spiritRabbit', false);
    }
    // Exactly what the pen asks, and nothing else the hunt left.
    const hunted = state();
    expect(hunted.bank[egg]).toBeGreaterThan(0);
    hunted.bank = { [egg]: 1 };
    hunted.spiritStones = 0;
    afford(hunted, 'beastPen', 1);
    reopen(hunted);
    type Yard = { kinds: { id: string; name: string }[]; recipes: { id: string; to: string }[]; use: { id: string; can: boolean; text: string }[] };
    const page = (which: string) => JSON.parse(steam.panel(which)) as Yard;
    const eggs = () => page(page((JSON.parse(steam.place(...YARD)) as { page: string }).page).kinds.find((k) => k.name === 'Eggs')!.id);
    const eggPage = () => page(eggs().recipes.find((r) => r.id === `egg:${egg}`)!.to);
    // Today: no nest.
    expect(eggPage().use[0]).toMatchObject({ can: false, text: expect.stringContaining('no Beast Pen') });
    steam.use(`egg:${egg}`);
    expect(state().beasts.incubators.every((x) => !x)).toBe(true);

    const pen = answer(press(home(), 'room:beastPen').id).page!;
    expect(pen).toMatchObject({ title: 'Beast Pen', sub: 'Not built' });
    expect(pen.notes.join('\n')).not.toContain('Still needed');
    const built = answer(press(pen, 'build:').id);
    expect(built.toast).toContain('Beast Pen is expanded to level 1');
    expect(built.page!.notes.join('\n')).toContain('So far: 1 incubator, 1 companion.');
    expect(state().abode.rooms.beastPen).toBe(1);
    expect(state().spiritStones).toBe(0);
    expect(steam.takeWantsSave()).toBe(true);

    expect(eggPage().use[0]).toMatchObject({ can: true });
    steam.use(`egg:${egg}`);
    expect(state().beasts.incubators[0]).toMatchObject({ eggItem: egg });
    expect(state().bank[egg] ?? 0).toBe(0);
    pass(SPECIES_BY_EGG[egg].hatchSec + 30);
    const { owned, companions } = state().beasts;
    expect(owned.map((b) => b.species)).toEqual(['jadeRabbit']);
    // Theirs, at their side, and still so on the website.
    expect(companions[0]).toBe(owned[0].uid);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').beasts.owned).toHaveLength(1);
  }, 60_000);

  it('is shut until the website opens it, and no press gets round that', () => {
    open((s) => {
      s.player.stage = 7;
      afford(s, 'beastPen', 1);
    });
    expect(home()).toMatchObject({ buttons: [], notes: [expect.stringContaining(UNLOCK_BY_KEY.abode.requirement)] });
    const before = state();
    for (const id of ['build:beastPen:1', 'widened:1', 'move:springValley', 'put:0:sunHerbs']) expect(answer(id).toast).toContain('before a home of your own');
    expect(state().abode).toEqual(before.abode);
    expect(state().bank).toEqual(before.bank);
  });

  it('offers the way home first, and says nothing of it before there is a home', () => {
    open((s) => {
      s.player.stage = 7;
    });
    expect(home().buttons).toEqual([]);
    open();
    expect(home().buttons[0]).toMatchObject({ id: 'go', label: 'Go home', under: 'Stand in your hall, and arrange it', can: true });
    const before = state();
    // The client takes them there itself: to the engine the press is nothing, and the page comes back.
    expect(answer('go')).toMatchObject({ toast: '', page: { title: 'Your home' } });
    expect(state().abode).toEqual(before.abode);
    const listed = (JSON.parse(steam.answer('self', 'all', 'home')) as Came).page!;
    expect(listed.buttons[0].id).toBe('home>go');
  });

  it('in a mask the hall can be looked at, as on the website, and the button promises no more', () => {
    open((s) => {
      s.renown = { ...s.renown!, mask: { name: 'Nobody', on: true, lands: {}, exposed: false, relations: null } };
    });
    expect(home().notes.join(' ')).toContain('In a mask you cannot come home');
    expect(home().buttons[0]).toMatchObject({ id: 'go', under: 'You may look in and arrange it', can: true });
  });

  it('says what each room asks and what they hold of it, and builds nothing that cannot be paid for', () => {
    open((s) => {
      s.spiritStones = 499;
      s.bank.spirit_wood = 12;
    });
    const pen = answer('room:beastPen').page!;
    expect(pen.notes).toContain('Still needed: 500 spirit stones (you have 499)');
    expect(pen.notes).toContain(`Still needed: 20 ${ITEMS.spirit_wood.name} (you hold 12)`);
    expect(press(pen, 'build:')).toMatchObject({ can: false, under: 'Not enough spirit stones' });
    answer('build:beastPen:1');
    expect(state().abode.rooms.beastPen ?? 0).toBe(0);
    expect(state().spiritStones).toBe(499);
    expect(state().bank.spirit_wood).toBe(12);
  });

  it('raises a room one level a press: an old page pressed again builds nothing more', () => {
    open((s) => {
      afford(s, 'spiritVein', 1);
      afford(s, 'spiritVein', 2);
    });
    const first = press(answer(press(home(), 'room:spiritVein').id).page, 'build:').id;
    const one = answer(first);
    expect(state().spiritStones).toBe(roomUpgradeCost(ROOM_BY_ID.spiritVein, 2).stones);
    answer(first);
    expect(state().abode.rooms.spiritVein).toBe(1);
    answer(press(one.page, 'build:').id);
    expect(state().abode.rooms.spiritVein).toBe(2);
    expect(state().spiritStones).toBe(0);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').abode.rooms.spiritVein).toBe(2);
  });

  it('stops where the grounds stop, points at the way on, and builds again once the grounds are widened', () => {
    open((s) => {
      s.abode.rooms.beastPen = 2;
      afford(s, 'beastPen', 3);
      s.spiritStones += expansionCost(0);
    });
    const pen = answer('room:beastPen').page!;
    expect(press(pen, 'build:')).toMatchObject({ can: false, under: expect.stringContaining('limit this room to level 2') });
    answer('build:beastPen:3');
    expect(state().abode.rooms.beastPen).toBe(2);
    const ask = answer(press(answer(press(pen, 'grounds').id).page, 'widen').id).page!;
    expect(state().abode.expansions ?? 0).toBe(0);
    const go = press(ask, 'widened').id;
    expect(answer(go).toast).toContain('grounds are widened');
    expect(state().abode.expansions).toBe(1);
    expect(state().spiritStones).toBe(roomUpgradeCost(ROOM_BY_ID.beastPen, 3).stones);
    answer(go);
    expect(state().abode.expansions).toBe(1);
    answer('build:beastPen:3');
    expect(state().abode.rooms.beastPen).toBe(3);
  });

  it('moves house once, for the price, after saying there is no way back, and only where their realm allows', () => {
    const to = ABODE_LOCATION_BY_ID.springValley;
    open((s) => {
      s.spiritStones = to.cost + 70_000;
      s.abode.rooms.spiritVein = 2;
    });
    expect(press(answer('place:cloudPeak').page, 'move')).toMatchObject({ can: false, under: expect.stringContaining('Requires') });
    answer('move:cloudPeak');
    expect(state().abode.location).toBe(ABODE_LOCATIONS[0].id);
    const ask = answer(press(answer('grounds').page, 'place:springValley').id).page!;
    expect(ask.notes.join(' ')).toContain('You cannot move back');
    expect(state().abode.location).toBe(ABODE_LOCATIONS[0].id);
    const moved = answer(press(ask, 'move').id);
    expect(moved.page).toMatchObject({ title: 'Your home', sub: to.name });
    answer(`move:${to.id}`);
    answer(`move:${ABODE_LOCATIONS[0].id}`);
    expect(state().abode).toMatchObject({ location: to.id, rooms: { spiritVein: 2 } });
    expect(state().spiritStones).toBe(70_000);
  });

  it('takes no odd words for a room, a place, a slot or a guard', () => {
    open((s) => {
      s.player.realm = 3;
      s.abode.location = 'springValley';
      s.spiritStones = 1e9;
      s.bank.jade_ginseng = 40;
    });
    const before = state();
    for (const id of ['', ':', 'build', 'build:constructor:1', 'build:beastPen', 'build:beastPen:NaN', 'build:beastPen:2', 'room:__proto__', 'rooms:-4', 'rooms:x', 'widened', 'widened:9', 'move:constructor', 'place:', 'grounds:99', 'slot:9', 'slot:-1', 'slot:', 'put:0', 'put:0:constructor', 'put:7:sunHerbs', 'put:1.5:sunHerbs', 'put:0:sunHerbs', 'out:0', 'out:0:sunHerbs', 'leave:0:moonBlade:x', 'put:0:moonBlade:x', 'guard:77', 'guard:', 'answer:constructor', 'answer:', 'drive', 'pair:constructor', 'young', 'fish', 'pond']) {
      expect(said(answer(id).page!), id).not.toMatch(/undefined|NaN/);
    }
    expect(state().abode).toEqual({ ...before.abode, ageing: state().abode.ageing });
    expect((state().abode.ageing ?? []).every((x) => !x)).toBe(true);
    expect(state().bank).toEqual(before.bank);
    expect(state().spiritStones).toBe(before.spiritStones);
  });

  it('leaves herbs in the sun and takes out what they became, once', () => {
    const def = AGEINGS.find((a) => a.id === 'sunHerbs')!;
    open((s) => {
      s.abode.rooms.herbGarden = 1;
      s.bank.jade_ginseng = 4;
    });
    const choose = answer(press(answer(press(home(), 'left').id).page, 'slot:0').id).page!;
    const leave = answer(press(choose, 'leave:0:sunHerbs').id).page!;
    expect(leave.notes.join('\n')).toContain(def.stages[0].words);
    expect(state().bank.jade_ginseng).toBe(4);
    const put = press(leave, 'put:').id;
    answer(put);
    answer(put);
    expect(state().bank.jade_ginseng ?? 0).toBe(0);
    expect(state().abode.ageing![0]).toMatchObject({ id: 'sunHerbs', qty: 4 });
    const s = state();
    s.abode.ageing![0]!.startSec -= def.stages[0].hours * 3600;
    reopen(upgradeRaw(JSON.parse(JSON.stringify(s)), 'cloud'));
    const changed = answer('slot:0').page!;
    expect(changed.notes[0]).toContain('It has become');
    const out = press(changed, 'out').id;
    answer(out);
    answer(out);
    expect(state().bank.ginseng_extract).toBe(1);
  });

  it('lets a pair of fish into the pond, and takes the young out and leaves the pair', () => {
    const fish = FISH.find((f) => f.spirit)!.id;
    open((s) => {
      s.bank[fish] = 3;
    });
    expect(home().buttons.some((b) => b.id === 'pond')).toBe(false);
    answer(`pair:${fish}`);
    expect(state().bank[fish]).toBe(3);
    const s = state();
    s.abode.rooms.spiritSpring = 1;
    reopen(s);
    const let_ = answer(press(answer(press(home(), 'pond').id).page, 'pair').id);
    expect(state().bank[fish]).toBe(1);
    expect(press(let_.page, 'young').can).toBe(false);
    const later = state();
    later.fishing!.pond!.count = 5;
    reopen(later);
    const got = answer('young');
    expect(got.toast).toContain('You take 3');
    answer('young');
    expect(state().bank[fish]).toBe(4);
    expect(state().fishing!.pond!.count).toBe(2);
  });

  /** Living where raiders come, with somebody to stand guard and a puppet in the ring. */
  const robbed = (inside: boolean) => (s: GameState) => {
    s.player.realm = 4;
    s.abode.location = 'cloudPeak';
    s.spiritStones = 100_000;
    s.bank[PUPPET] = 1;
    s.lineage.disciples.push({ uid: 1, name: 'Lin', gender: 'female', grade: 'human', realm: 4, progress: 0, taughtCount: 0, takenAt: 0, background: '', closeness: 0, read: 0, choice: null, timeDate: null });
    const now = s.time.worldSec;
    s.abode.nextRaidAt = now + 9000;
    // Weak ones: the lowest a leader can be.
    s.abode.raid = { kind: 'rogues', dueAt: inside ? now - 10 : now + 900, leavesAt: inside ? now + 3000 : null, progress: 0 };
  };

  it('sets a guard and somebody to answer, and drives raiders out once', () => {
    open(robbed(true));
    const page = answer(press(home(), 'defence').id).page!;
    answer(press(answer(press(page, 'guards').id).page, 'guard:1').id);
    expect(state().abode.guard).toBe(1);
    answer(press(answer('answers').page, `answer:${PUPPET}`).id);
    expect(state().abode.answer).toBe(PUPPET);
    expect(state().bank[PUPPET] ?? 0).toBe(0);
    answer('answer:nobody');
    expect(state().bank[PUPPET]).toBe(1);
    const before = state();
    const won = answer(press(answer('defence').page, 'drive').id);
    expect(won.toast).toContain('You came home');
    expect(state().abode).toMatchObject({ raid: null, raidsRepelled: (before.abode.raidsRepelled ?? 0) + 1 });
    const after = state();
    answer('drive');
    expect(state().bank).toEqual(after.bank);
    expect(state().spiritStones).toBe(before.spiritStones);
  });

  it('has pages that fit and speak in letters, from a bare hollow to the best home there is', () => {
    open();
    const bare = walk();
    // Every room has its page.
    expect(ROOMS.filter((r) => bare.some((p) => p.title === r.name))).toHaveLength(ROOMS.length);
    open(robbed(false));
    walk();
    open((s) => {
      robbed(true)(s);
      for (const id of Object.keys(ITEMS)) s.bank[id] = 30;
      s.spiritStones = 1e12;
      for (const r of ROOMS) s.abode.rooms[r.id] = 3;
      for (let uid = 2; uid < 14; uid++) s.lineage.disciples.push({ ...s.lineage.disciples[0], uid });
      s.abode.ageing = [{ id: 'cellarWine', itemId: 'moonshadow_wine', qty: 3, startSec: s.time.worldSec - 5 * 3600 }, { id: 'springOre', itemId: 'iron_ore', qty: 6, startSec: s.time.worldSec - 50 * 3600 }, null];
    });
    walk();
    open((s) => {
      s.player.realm = 16;
      s.abode.location = ABODE_LOCATIONS.at(-1)!.id;
      s.abode.expansions = 5;
      for (const r of ROOMS) s.abode.rooms[r.id] = r.maxLevel;
    });
    walk();
  }, 60_000);
});
