import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { ITEM_LIST, ITEMS } from '../data/items';
import { itemName } from '../data/itemNames';
import { REFINING_STONE } from '../data/crafting';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { roomFor } from '../engine/supporter';
import { GEAR_SETS_MAX } from '../engine/systems/presets';
import { junkForSale, pedlarPays } from '../engine/systems/settlement';
import { temperCost } from '../engine/systems/natal';

// The storage ring of the Steam world, pressed as the client presses it: text in, text out; the state is read only to see
// what a press did.

const home = () => (JSON.parse(steam.speak('self', 'bag')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'bag', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;

const find = (test: (x: (typeof ITEM_LIST)[number]) => boolean): string => {
  const hit = ITEM_LIST.find((x) => !x.baseId && test(x));
  if (!hit) throw new Error('no such item');
  return hit.id;
};
const SWORD = find((x) => x.equip?.slot === 'weapon' && x.equip.weaponType === 'jian' && x.equip.realmReq === 0);
const HIGH_ROBE = find((x) => x.equip?.slot === 'robe' && x.equip.realmReq > 3);
const FOOD = find((x) => !!x.food?.heal);
const MEAL = find((x) => !!x.food?.buff);
const SCROLL = find((x) => x.teaches?.kind === 'technique');
const BELT = find((x) => x.talisman?.combat?.kind === 'attack');
const TOOL = find((x) => !!x.tool);
const BREAKTHROUGH = find((x) => !!x.pill?.breakthroughBonus && !x.pill.heal && !x.pill.buff && !x.pill.cultivation && !x.pill.purity && !x.pill.stability && !x.pill.cleanse);
const QI_PILL = 'qi_gathering_pill';
const PURE_PILL = find((x) => !!x.pill?.purity && x.pill.toxicity > 0 && !x.pill.stability);

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 1;
  s.player.stage = 7;
  s.spiritStones = 5000;
  s.bank = { spirit_grass: 7 };
  s.equipment = { weapon: null, robe: null, treasure: null };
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
const offers = (page: Page | null, start: string) => page!.buttons.some((b) => b.id.startsWith(start));
const at = (id: string, kind = 'Pills') => `${kind}:0:${id}`;
const said = (page: Page) => [page.title, page.sub, ...page.text, ...page.notes, ...page.buttons.flatMap((b) => [b.label, b.under])].join('\n');

const ACTS = /^(use|full|wear|off|read|readAll|road|setUp|belt|unbelt|up|down|letUp|split|lock|unlock|mark|unmark|pedlar|refine|bind|temper|free|setNew|setWear|setPart|setWrite|setForget)(:|$)/;
/** Every page of the ring that can be reached without doing anything, walked to the end. */
function walk(): Page[] {
  const first = home();
  const pages = [first];
  const seen = new Set<string>();
  const queue = [...first.buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (seen.has(b.id) || !b.can || ACTS.test(b.id)) continue;
    seen.add(b.id);
    const page = answer(b.id).page!;
    pages.push(page);
    queue.push(...page.buttons);
  }
  return pages;
}
function check(pages: Page[]) {
  for (const p of pages) {
    expect(p.title, JSON.stringify(p)).not.toBe('');
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect(new Set(p.buttons.map((b) => b.id)).size, p.title).toBe(p.buttons.length);
    expect(said(p)).not.toMatch(/undefined|NaN|Infinity|\[object|→|—|\p{Extended_Pictographic}/u);
  }
}

describe('the storage ring of the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('opens on what is worn, what is held and the purse, and stays shut while the website’s page is', () => {
    open((s) => {
      s.equipment.weapon = SWORD;
      s.bank[QI_PILL] = 3;
    });
    const page = home();
    expect(page.notes.join(' ')).toContain('5,000 spirit stones');
    expect(page.notes.join(' ')).toContain(`You wear: ${itemName(SWORD)}, no robe, no treasure.`);
    expect(page.buttons.map((b) => b.id)).toEqual(['worn', 'shelf:Pills:0', 'shelf:Herbs and food:0']);
    open((s) => {
      s.bank = {};
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'bank');
    });
    // The page is shut by the website's own rule, and offers nothing, whatever is asked of it.
    expect(home().buttons).toEqual([]);
    expect(answer('worn').page!.buttons).toEqual([]);
    expect(home().notes.join(' ')).toContain('Come into possession of anything at all');
  });

  it('wears a thing, shows what would change first, and takes it off again', () => {
    open((s) => {
      s.bank[SWORD] = 1;
      s.bank[HIGH_ROBE] = 1;
    });
    const one = answer(`one:${at(SWORD, 'Gear')}`).page!;
    expect(one.notes.join(' ')).toContain('Worn in your empty slot: ');
    expect(one.notes.join(' ')).toMatch(/Attack [\d,.]+ to [\d,.]+/);
    const worn = answer(press(one, 'wear:').id);
    expect(state().equipment.weapon).toBe(SWORD);
    expect(state().bank[SWORD]).toBeUndefined();
    expect(worn.page!.title).toBe(itemName(SWORD));
    expect(steam.takeWantsSave()).toBe(true);
    // Pressed again there is no second one to wear.
    answer(`wear:${at(SWORD, 'Gear')}`);
    expect(state().equipment.weapon).toBe(SWORD);
    expect(state().bank[SWORD]).toBeUndefined();
    const kept = upgradeRaw(JSON.parse(steam.row('')), 'cloud');
    expect(kept.equipment.weapon).toBe(SWORD);
    // Off twice, back in the ring once.
    answer(press(worn.page, 'off:').id);
    answer('off:weapon');
    expect(state().equipment.weapon).toBeNull();
    expect(state().bank[SWORD]).toBe(1);
    // Not before their realm.
    expect(press(answer(`one:${at(HIGH_ROBE, 'Gear')}`).page, 'wear:')).toMatchObject({ can: false, under: expect.stringContaining('Requires') });
    answer(`wear:${at(HIGH_ROBE, 'Gear')}`);
    expect(state().equipment.robe).toBeNull();
    expect(state().bank[HIGH_ROBE]).toBe(1);
  });

  it('finds the gear that would only raise their numbers', () => {
    open((s) => (s.bank[SWORD] = 1));
    const better = answer('better').page!;
    expect(press(better, `one:Gear:0:${SWORD}`).under).toContain('Raises ');
  });

  it('uses a pill with its toxicity said first, several at once only within the limit', () => {
    open((s) => {
      s.bank[QI_PILL] = 40;
      s.bank[PURE_PILL] = 90;
      s.bank[BREAKTHROUGH] = 1;
      s.player.toxicity = 0;
    });
    const one = answer(`one:${at(QI_PILL)}`).page!;
    expect(one.notes.join(' ')).toMatch(/Body toxicity, from every pill: 0 to \d+ of your limit \d+/);
    const used = answer(press(one, 'use:1:').id);
    expect(used.toast).toContain('Consumed');
    expect(state().bank[QI_PILL]).toBe(39);
    expect(state().player.toxicity).toBeGreaterThan(0);
    // The amount is one of the page's own, whatever the press says.
    for (const n of ['1000', '-5', 'NaN', '0.5', '']) answer(`use:${n}:${at(QI_PILL)}`);
    expect(state().bank[QI_PILL]).toBe(39);
    answer(press(answer(press(answer(`one:${at(PURE_PILL)}`).page, 'several:').id).page, 'use:safe:').id);
    expect(state().bank[PURE_PILL]).toBeLessThan(90);
    expect(state().bank[PURE_PILL]).toBeGreaterThan(0);
    const kept = answer(`one:${at(BREAKTHROUGH)}`).page!;
    expect(offers(kept, 'use:')).toBe(false);
    answer(`use:1:${at(BREAKTHROUGH)}`);
    expect(state().bank[BREAKTHROUGH]).toBe(1);
  });

  it('eats food, and says what meal it takes the place of', () => {
    open((s) => {
      s.bank[FOOD] = 1;
      s.bank[MEAL] = 2;
      s.buffs.push({ id: 'meal', name: 'Plain Congee', kind: 'pill', modifiers: [], remainingSec: 600 });
    });
    const one = answer(`one:${at(MEAL, 'Herbs and food')}`).page!;
    expect(one.notes.join(' ')).toContain('It takes the place of Plain Congee');
    expect(one.notes).toContain('Food leaves no toxicity.');
    const before = state().bank[MEAL];
    expect(answer(press(one, 'use:1:').id).toast).toContain('You eat the');
    expect(state().bank[MEAL]).toBe(before - 1);
  });

  it('reads a scroll once and says why not after', () => {
    open((s) => (s.bank[SCROLL] = 2));
    const taught = ITEMS[SCROLL].teaches!.id;
    const read = answer(press(answer(`one:${at(SCROLL, 'Scrolls')}`).page, 'read:').id);
    expect(read.toast).toContain('You comprehend');
    expect(state().player.learnedTechniques).toContain(taught);
    expect(state().bank[SCROLL]).toBe(1);
    expect(press(read.page, 'read:')).toMatchObject({ can: false, under: expect.stringContaining('Already comprehended') });
    answer(`read:${at(SCROLL, 'Scrolls')}`);
    expect(state().bank[SCROLL]).toBe(1);
    open((s) => {
      s.bank[SCROLL] = 1;
      s.legacy.discipline = 'selfTaught';
    });
    expect(press(answer(`one:${at(SCROLL, 'Scrolls')}`).page, 'read:')).toMatchObject({ can: false, under: expect.stringContaining('Self-Taught') });
    answer(`read:${at(SCROLL, 'Scrolls')}`);
    expect(state().bank[SCROLL]).toBe(1);
    open((s) => (s.bank[SCROLL] = 1));
    answer(press(answer('shelf:Scrolls:0').page, 'readAll').id);
    expect(state().player.learnedTechniques).toContain(taught);
  });

  it('locks, marks and unmarks, and an old press never undoes a newer one', () => {
    open();
    const t = at('spirit_grass', 'Herbs and food');
    const keep = answer(press(answer(`one:${t}`).page, 'keep:').id).page!;
    answer(press(keep, 'mark:').id);
    answer(`mark:${t}`);
    expect(state().junk).toEqual(['spirit_grass']);
    const locked = answer(`lock:${t}`).page!;
    answer(`lock:${t}`);
    expect(state().locked).toEqual(['spirit_grass']);
    expect(state().junk).toEqual([]);
    expect(offers(locked, 'mark:')).toBe(false);
    answer(`mark:${t}`);
    expect(state().junk).toEqual([]);
    answer(`unlock:${t}`);
    answer(`unlock:${t}`);
    expect(state().locked).toEqual([]);
  });

  it('sells the junk that was shown to a pedlar, once, for half', () => {
    open((s) => {
      s.junk = ['spirit_grass'];
      s.bank.spirit_grass = 20;
    });
    const pays = pedlarPays(state(), junkForSale(state()));
    const ask = answer(press(home(), 'junk').id).page!;
    expect(state().bank.spirit_grass).toBe(20);
    const sell = press(ask, 'pedlar:').id;
    // The pile grew while the page stood open: nothing goes until they have seen it.
    const grown = state();
    grown.bank.spirit_grass = 30;
    reopen(grown);
    expect(answer(sell).page!.text[0]).toContain('Your junk changed');
    expect(state().bank.spirit_grass).toBe(30);
    grown.bank.spirit_grass = 20;
    reopen(grown);
    const before = state().spiritStones;
    const sold = answer(sell);
    expect(sold.toast).toContain('A pedlar takes your junk');
    expect(state().bank.spirit_grass).toBeUndefined();
    expect(state().spiritStones).toBe(before + pays);
    answer(sell);
    expect(state().spiritStones).toBe(before + pays);
  });

  it('sets up a tool and belts a talisman as the place that makes them does', () => {
    open((s) => {
      s.bank[TOOL] = 1;
      s.bank[BELT] = 2;
    });
    answer(press(answer(`one:${at(TOOL, 'Tools')}`).page, 'setUp:').id);
    expect(state().crafting[ITEMS[TOOL].tool!.kind]).toBe(TOOL);
    expect(state().bank[TOOL]).toBeUndefined();
    const t = at(BELT, 'Talismans and formations');
    const belted = answer(press(answer(`one:${t}`).page, 'belt:').id).page!;
    answer(`belt:${t}`);
    expect(state().talismanBelt.filter((x) => x === BELT)).toHaveLength(1);
    expect(state().bank[BELT]).toBe(2);
    answer(press(belted, 'unbelt:').id);
    expect(state().talismanBelt).not.toContain(BELT);
  });

  it('binds, tempers and releases a natal treasure, asking before what it grew is lost', () => {
    open((s) => {
      s.equipment.weapon = SWORD;
      s.player.realm = 3;
      s.spiritStones = 1e9;
      s.bank[REFINING_STONE] = 1000;
    });
    const bound = answer(press(answer(`natal:weapon:0:${SWORD}`).page, 'bind:').id).page!;
    expect(state().natal.itemId).toBe(SWORD);
    const cost = temperCost(state(), 0);
    const temper = press(bound, 'temper:').id;
    const before = state().spiritStones;
    answer(temper);
    answer(temper);
    expect(state().natal.realm).toBe(cost.realm);
    expect(state().spiritStones).toBe(before - cost.stones);
    const ask = answer(press(answer(`natal:weapon:0:${SWORD}`).page, 'loosen:').id).page!;
    expect(ask.text.join(' ')).toContain('what it has grown is lost');
    expect(state().natal.itemId).toBe(SWORD);
    answer(press(ask, 'free:').id);
    expect(state().natal.itemId).toBeNull();
    expect(state().equipment.weapon).toBe(SWORD);
  });

  it('refines the runes of a slot for the engine’s cost, and not without it', () => {
    open((s) => {
      s.bank[REFINING_STONE] = 1000;
      s.spiritStones = 1e9;
    });
    const before = state();
    answer(press(answer('runes:weapon').page, 'refine:0:').id);
    expect(state().spiritStones).toBeLessThan(before.spiritStones);
    expect(state().bank[REFINING_STONE]).toBeLessThan(1000);
    open((s) => (s.spiritStones = 0));
    expect(press(answer('runes:weapon').page, 'refine:').can).toBe(false);
    answer('refine:0:weapon');
    expect(state().refinement.weapon).toBe(0);
  });

  it('keeps sets of what is worn, changes into them, and writes over or forgets one only after asking', () => {
    const robe = find((x) => x.equip?.slot === 'robe' && x.equip.realmReq === 0);
    open((s) => (s.equipment = { weapon: SWORD, robe, treasure: null }));
    const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud').gearSets;
    const none = answer(press(answer('worn').page, 'sets').id).page!;
    expect(none.buttons.map((b) => b.id)).toEqual(['setNew:0', 'worn']);
    const first = answer('setNew:0').page!;
    expect(state().gearSets).toHaveLength(1);
    answer('setNew:0');
    expect(state().gearSets).toHaveLength(1);
    expect(first.text.join(' ')).toContain(itemName(SWORD));
    expect(press(first, 'setWear').can).toBe(false);

    // Take the sword off, and the set puts it on again: nothing is made and nothing is lost.
    answer(press(answer('slot:weapon').page, 'off:').id);
    expect(state().equipment.weapon).toBeNull();
    const wear = press(answer(press(answer('sets').page, 'set:').id).page, 'setWear');
    expect(wear.can).toBe(true);
    const bag = state().bank;
    answer(wear.id);
    expect(state().equipment).toMatchObject({ weapon: SWORD, robe });
    expect(state().bank[SWORD] ?? 0).toBe(bag[SWORD] - 1);
    const worn = state();
    answer(wear.id);
    expect(state().equipment).toEqual(worn.equipment);
    expect(state().bank).toEqual(worn.bank);

    // Only the parts they leave on are changed.
    const id = wear.id.slice('setWear:'.length);
    answer(press(answer(`setParts:${id}`).page, `setPart:${id}:gear`).id);
    expect(state().gearSets[0].parts!.gear).toBe(false);
    answer(`setPart:${id}:gear:off`);
    answer(`setPart:${id}:toString:on`);
    expect(Object.keys(state().gearSets[0].parts!)).toHaveLength(8);
    answer(press(answer('slot:weapon').page, 'off:').id);
    answer(`setWear:${id}`);
    expect(state().equipment.weapon).toBeNull();
    answer(`setPart:${id}:gear:on`);

    // Writing over it asks first, and an old button does not write or wear what it did not show.
    const over = answer(`setOver:${id}`).page!;
    expect(over.text[0]).toContain('is forgotten');
    expect(state().gearSets[0].gear.weapon).toBe(SWORD);
    answer(press(over, 'setWrite').id);
    expect(state().gearSets[0].gear.weapon).toBeNull();
    const now = state();
    for (const old of ['setWear', 'setWrite', 'setForget']) answer(`${old}:${id}`);
    expect(state().gearSets).toEqual(now.gearSets);
    expect(state().equipment).toEqual(now.equipment);
    expect(kept()).toEqual(now.gearSets);

    // As many as the website keeps, then one forgotten.
    for (let i = 1; i < 8; i++) answer(`setNew:${i}`);
    const all = state().gearSets;
    expect(all).toHaveLength(roomFor(GEAR_SETS_MAX));
    expect(new Set(all.map((x) => x.name)).size).toBe(all.length);
    const list = answer('sets').page!;
    expect(offers(list, 'setNew')).toBe(false);
    check([list]);
    const drop = answer(press(answer(press(list, 'set:1').id).page, 'setDrop').id).page!;
    expect(state().gearSets).toHaveLength(all.length);
    const forget = press(drop, 'setForget').id;
    answer(forget);
    expect(state().gearSets).toEqual(all.filter((_, i) => i !== 1));
    // The next one has the same things in it and stands in its place now: made anew, it takes the free name.
    answer(`setNew:${all.length - 1}`);
    expect(state().gearSets.at(-1)!.name).toBe(all[1].name);
  });

  it('does nothing for a press it never offered', () => {
    open();
    const before = state();
    const odd = ['', 'one', 'one:Pills:0:constructor', 'wear:Gear:0:no_such_thing', 'use:1:Pills:0:__proto__', 'shelf:Nothing:0', 'shelf:Pills:-4', 'shelf:Pills:1e9', 'slot:constructor', 'off:hat', 'refine:0:constructor', 'runes:x', 'free:0:', 'free:x:y', 'loosen:9:z', 'temper:1:Gear:0:', 'bind:Gear:0:toString', 'pedlar:', 'letUp:x', 'split:all:Pills:0:spirit_grass', 'road:Other:0:hermit_token', 'grades:Pills:0:x', 'skip:x:0', 'set', 'set:0:x', 'setWear:0:', 'setNew:', 'setNew:3', 'setPart:0:x:gear:off', 'setForget:9:x', `use:1:Pills:0:${QI_PILL}`];
    for (const id of odd) check([answer(id).page!]);
    const after = state();
    for (const k of ['bank', 'equipment', 'spiritStones', 'junk', 'locked', 'natal', 'refinement', 'autoBuffs', 'talismanBelt', 'gearSets'] as const) expect(after[k], k).toEqual(before[k]);
  });

  it('has a page for everything in the game that fits the screen and says it in letters', () => {
    // The whole game's goods, a part at a time, every grade held.
    const ids = ITEM_LIST.map((x) => x.id);
    for (const [realm, from] of [[0, 0], [8, 1], [20, 2]]) {
      open((s) => {
        s.player.realm = realm;
        s.equipment.weapon = SWORD;
        s.bank = Object.fromEntries(ids.filter((_, i) => i % 23 === from).map((id) => [id, 12]));
        for (const id of ids.filter((x) => (ITEMS[x].baseId ?? x) === QI_PILL)) s.bank[id] = 5;
        s.junk = ids.filter((_, i) => i % 230 === from);
      });
      for (let i = 0; i < 3; i++) answer(`setNew:${i}`);
      const pages = walk();
      expect(pages.length).toBeGreaterThan(100);
      expect(pages.filter((p) => p.sub === 'What it changes').length).toBeGreaterThanOrEqual(3);
      check(pages);
    }
    // And a late ring with all of it: only the shelves and the ways through them.
    open((s) => {
      s.player.realm = 20;
      s.bank = Object.fromEntries(ids.map((id) => [id, 1]));
    });
    const kinds = home().buttons.concat(answer('kinds').page!.buttons).filter((b) => b.id.startsWith('shelf:'));
    expect(kinds.length).toBeGreaterThan(8);
    for (const k of kinds) {
      const shelf = answer(k.id).page!;
      check([home(), shelf]);
      const skip = shelf.buttons.find((b) => b.id.startsWith('skip:'));
      if (skip) {
        const page = answer(skip.id).page!;
        check([page, answer(page.buttons[page.buttons.length - 2].id).page!]);
      }
    }
  }, 120_000);
});
