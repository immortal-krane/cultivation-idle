import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { DEVOURS_PER_RANK, FINDABLE_TREASURES, HEAVENLY_COLLECTION, LEAD_KILLS, MAX_LEADS, NASCENT_RECIPE_BY_ELEMENT, RANKED_TREASURES, TREASURE_BY_ID, TREASURES } from '../data/treasures';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { GameState, TreasureInstance } from '../engine/state';
import { leadPrice } from '../engine/systems/treasureLeads';
import { slotCount, TEMPER_CORES, temperCost } from '../engine/systems/treasures';
import { xpForLevel } from '../engine/xp';

// Their treasures, opened from the menu and pressed as the client presses them.

const open = () => (JSON.parse(steam.speak('self', 'treasure')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'treasure', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const of = (uid: number) => state().treasures.owned.find((t) => t.uid === uid);

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const one = (uid: number, defId: string, more: Partial<TreasureInstance> = {}): TreasureInstance => ({ uid, defId, subdued: true, devourPoints: 0, devoured: 0, foundAt: 0, temperedDay: -1, ...more });
/** A Nascent Soul with six treasures: the first attuned, the fourth still wild, the fifth made by hand. */
function be(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 4;
  s.player.stage = 1;
  s.action = null;
  s.story.aside = true;
  s.spiritStones = 1e9;
  s.treasures.owned = [one(1, 'fallen_heart_flame'), one(2, 'sea_heart_flame'), one(3, 'thunder_veined_amber'), one(4, 'frost_soul_spring', { subdued: false }), one(5, 'nascent_fire'), one(6, 'volcanic_rock_flame')];
  s.treasures.nextUid = 7;
  s.treasures.attuned = s.treasures.attuned.map((_, i) => (i === 0 ? 1 : null));
  s.legacy.heavenlyTreasures = s.treasures.owned.map((t) => t.defId).filter((id) => HEAVENLY_COLLECTION.includes(id));
  s.bank[temperCost(s, s.treasures.owned[0]).core] = 100;
  change(s);
  reopen(s);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const touched = (s: GameState) => ({ treasures: s.treasures, locked: s.locked ?? [], bank: s.bank, stones: s.spiritStones, hp: s.player.hp, calm: s.circulation, held: s.legacy, stats: s.stats, rng: s.rng });
/** What the website's button leaves behind, pressed on a copy of the same cultivator. */
function website(act: (g: Game) => void) {
  const g = Game.fromState(state(), 'twin', Date.now());
  act(g);
  return touched(JSON.parse(JSON.stringify(g.state)) as GameState);
}
/** The press does what the website's button does, and pressed again gives nothing more. */
function same(button: string, act: (g: Game) => void) {
  const want = website(act);
  expect(want, button).not.toEqual(touched(state()));
  const told = answer(button);
  expect(touched(state()), button).toEqual(want);
  answer(button);
  expect(touched(state()), `${button}, again`).toEqual(want);
  return told;
}
const nothing = (button: string) => {
  const before = touched(state());
  const told = answer(button);
  expect(touched(state()), button).toEqual(before);
  return told;
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
});
afterEach(() => vi.useRealTimers());

describe('the first page', () => {
  it('shut, it says what it asks and offers nothing', () => {
    be((s) => {
      s.player.realm = 1;
      s.player.stage = 0;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'treasures');
    });
    expect(open().notes[0]).toContain(UNLOCK_BY_KEY.treasures.requirement);
    expect(open().buttons).toEqual([]);
    for (const b of ['subdue:4:0', 'attune:2', 'fed:1:fallen_heart_flame:2', 'refined:fire', `buy:0:${leadPrice(state())}`, 'lock:2:on', 'release:1']) nothing(b);
  });

  it('shows what waits, what is attuned, and a row for the rest', () => {
    be();
    expect(ids(open())).toEqual(['one:4', 'one:1', 'vault', 'leads', 'refine', 'ranks']);
    expect(press(open(), 'one:4').under).toMatch(/Chance \d+%/);
    expect(open().sub).toBe(`1 of ${slotCount(state())} attuned`);
    be((s) => s.treasures.owned.push(...[7, 8, 9].map((u) => one(u, 'stone_vein_essence', { subdued: false }))));
    expect(ids(open()).slice(0, 3)).toEqual(['one:4', 'one:7', 'wild:0']);
  });

  it('with nothing yet, says how they come', () => {
    be((s) => {
      s.treasures.owned = [];
      s.treasures.attuned = s.treasures.attuned.map(() => null);
    });
    expect(words(open())).toContain('Nothing yet');
    expect(ids(open())).toEqual(['leads', 'refine', 'ranks']);
  });

  it('after a new birth it says when the first slot opens', () => {
    be((s) => {
      s.player.realm = 1;
      s.tutorial.announced.push('treasures');
    });
    expect(words(open())).toContain('You can hold your first treasure at');
    expect(press(answer('one:2').page, 'attune:2').can).toBe(false);
    nothing('attune:2');
  });
});

describe('subduing', () => {
  it('tries as the website does, won or lost, and a stale press is not another try', () => {
    be((s) => s.treasures.owned.push(...Array.from({ length: 12 }, (_, i) => one(20 + i, i % 2 ? 'sea_heart_flame' : 'stone_vein_essence', { subdued: false }))));
    let won = 0;
    let lost = 0;
    for (let u = 20; u < 32; u++) {
      const b = press(answer(`one:${u}`).page, `subdue:${u}`);
      const before = state();
      const told = same(b.id, (g) => g.subdueTreasure(u));
      if (of(u)!.subdued) {
        won++;
        expect(told.toast).toContain('is subdued');
        expect(ids(told.page!)).toContain(`attune:${u}`);
      } else {
        lost++;
        expect(told.toast).toContain('It resists');
        expect(state().treasures.failures).toBe(before.treasures.failures + 1);
        // The page it came back on offers a new try.
        expect(press(told.page, 'subdue:').id).not.toBe(b.id);
      }
    }
    expect(won).toBeGreaterThan(0);
    expect(lost).toBeGreaterThan(0);
    expect(kept().treasures.owned.filter((t) => t.uid >= 20 && t.subdued)).toHaveLength(won);
  });

  it('says what it costs, what weighs on them, and refuses one past their realm', () => {
    be((s) => s.treasures.owned.push(one(7, 'void_crossing_wind', { subdued: false })));
    expect(words(answer('one:4').page!)).toContain('you lose vitality');
    expect(words(answer('one:4').page!)).toContain('weigh on your soul');
    expect(press(answer('one:7').page, 'subdue:')).toMatchObject({ can: false, under: expect.stringContaining('Needs') as string });
    nothing('subdue:7:0');
    for (const b of ['attune:4', 'lock:4:on', 'hold:4:on', 'eat:4:0:', 'temper:4', 'daily:4:on']) nothing(b);
  });
});

describe('the slots', () => {
  it('attunes into the first free slot and releases, and never past the last', () => {
    be();
    same(press(answer('one:2').page, 'attune:').id, (g) => g.attuneTreasure(1, 2));
    expect(kept().treasures.attuned.slice(0, 2)).toEqual([1, 2]);
    same(press(answer('one:1').page, 'release:').id, (g) => g.attuneTreasure(0, null));
    same('attune:3', (g) => g.attuneTreasure(0, 3));
    let n = 2;
    for (const u of [1, 5, 6]) if (n < slotCount(state())) { answer(`attune:${u}`); n++; }
    expect(state().treasures.attuned.filter((u) => u !== null)).toHaveLength(slotCount(state()));
    const out = state().treasures.owned.find((t) => t.subdued && !state().treasures.attuned.includes(t.uid))!;
    expect(press(answer(`one:${out.uid}`).page, 'attune:')).toMatchObject({ can: false, under: 'Every slot is full. Release one first.' });
    nothing(`attune:${out.uid}`);
  });

  it('locks one against being eaten, holds its rank, and each press says which it wants', () => {
    be();
    same('lock:2:on', (g) => g.toggleTreasureLock(2));
    expect(kept().locked).toContain('treasure:2');
    expect(ids(answer('eat:1:0:').page!).some((b) => b === 'eat:1:0:2')).toBe(false);
    nothing('fed:1:fallen_heart_flame:2');
    same('lock:2:off', (g) => g.toggleTreasureLock(2));
    same('hold:2:on', (g) => g.toggleTreasureHold(2));
    expect(kept().treasures.owned.find((t) => t.uid === 2)!.hold).toBe(true);
    same('hold:2:off', (g) => g.toggleTreasureHold(2));
    nothing('hold:5:on');
  });
});

describe('feeding', () => {
  it('ticks, asks with every name that is lost, and feeds once', () => {
    be();
    const list = answer(press(answer('one:1').page, 'eat:').id).page!;
    // Never itself, nor what is still wild.
    expect(list.buttons.map((b) => b.label).join()).not.toMatch(/Fallen Heart Flame|Frost Soul Spring/);
    const two = nothing(press(nothing(press(list, 'eat:1:0:2').id).page, 'eat:1:0:2.3').id).page!;
    expect(two.buttons.filter((b) => b.label.startsWith('Ticked: '))).toHaveLength(2);
    const ask = nothing(press(two, 'meal:').id).page!;
    expect(ask.text[0]).toContain('Gone for good: Sea Heart Flame, Thunder Veined Amber');
    // Untick one: only the other is asked about.
    expect(nothing('meal:1:2').page!.text[0]).not.toContain('Amber');
    const told = same(press(ask, 'fed:').id, (g) => g.devourTreasures(1, [2, 3]));
    expect(told.toast).toContain('devours 2 treasures');
    expect(of(2)).toBeUndefined();
    expect(kept().treasures.owned.map((t) => t.uid)).toEqual([1, 4, 5, 6]);
  });

  it('feeds a single one with the website\'s own words, and it climbs', () => {
    be((s) => void (s.treasures.owned[0].devourPoints = DEVOURS_PER_RANK - 1));
    expect(words(answer('meal:1:2').page!)).toContain('It climbs from rank 13 to 12');
    const told = same('fed:1:fallen_heart_flame:2', (g) => g.devourTreasure(1, 2));
    expect(told.toast).toContain(TREASURE_BY_ID.star_iron_essence.name);
    expect(of(1)!.defId).toBe('star_iron_essence');
    expect(kept().legacy.heavenlyTreasures).toContain('star_iron_essence');
    // Offered for the treasure it was: now it is another.
    nothing('fed:1:fallen_heart_flame:3');
  });

  it('ticks the best that fit, and none when it is at its cap', () => {
    be();
    const page = nothing(press(answer('eat:1:0:').page, 'best:').id).page!;
    expect(page.buttons.filter((b) => b.label.startsWith('Ticked: ')).length).toBeGreaterThan(0);
    be((s) => void (s.treasures.owned[0].devoured = 500));
    expect(ids(answer('eat:1:0:').page!)).not.toContain('best:1');
    expect(nothing('best:1').toast).toContain('spill past the cap');
  });

  it('never eats an attuned one, one made by hand never eats, and the first place eats no more', () => {
    be((s) => s.treasures.owned.push(one(7, RANKED_TREASURES[0].id)));
    nothing('fed:2:sea_heart_flame:1');
    expect(ids(answer('one:5').page!).some((b) => /^(eat|temper|hold|next)/.test(b))).toBe(false);
    nothing('fed:5:nascent_fire:6');
    expect(ids(answer('one:7').page!).some((b) => /^(eat|temper|hold|next)/.test(b))).toBe(false);
    nothing(`fed:7:${RANKED_TREASURES[0].id}:2`);
  });
});

describe('tempering', () => {
  it('once a day, for cores and stones, and says when it would climb', () => {
    be();
    const page = answer(press(answer('one:1').page, 'temper:').id).page!;
    const told = same(press(page, 'tempered:').id, (g) => g.temperTreasure(1));
    expect(told.toast).toContain('drinks in the cores');
    expect(state().bank[temperCost(state(), of(1)!).core]).toBe(100 - TEMPER_CORES);
    expect(press(told.page, 'tempered:')).toMatchObject({ can: false, under: 'Tempered today already. Tomorrow.' });
    nothing(press(told.page, 'tempered:').id);
    be((s) => void (s.treasures.owned[0].devourPoints = DEVOURS_PER_RANK - 0.5));
    const climb = answer('temper:1').page!;
    expect(words(climb)).toContain(`becomes the ${TREASURE_BY_ID.star_iron_essence.name}, rank 12`);
    same(press(climb, 'tempered:').id, (g) => g.temperTreasure(1));
    expect(of(1)!.defId).toBe('star_iron_essence');
  });

  it('a page from before it grew tempers nothing', () => {
    be((s) => void (s.treasures.owned[0].devourPoints = 1));
    nothing('tempered:1:fallen_heart_flame:0');
    nothing('tempered:1:sea_heart_flame:1');
  });

  it('every day for one of them, keeping cores back', () => {
    be();
    same(press(answer('temper:1').page, 'daily:').id, (g) => g.setDailyTemper(1, 0));
    const keep = answer('keep:1').page!;
    expect(ids(keep)).toEqual(['keep:1:0', 'keep:1:5', 'keep:1:50', 'keep:1:100', 'temper:1']);
    same('keep:1:50', (g) => g.setDailyTemper(1, 50));
    nothing('keep:1:51');
    expect(words(answer('temper:2').page!)).toContain('takes over from your Fallen Heart Flame');
    same('daily:2:on', (g) => g.setDailyTemper(2, 50));
    expect(kept().treasures.daily).toEqual({ uid: 2, keep: 50 });
    expect(words(open())).toContain('Sea Heart Flame is tempered every day');
    // The day turns, and the engine tempers it.
    const s = state();
    s.time.worldSec += DAY_REAL_SEC;
    reopen(s);
    vi.setSystemTime(Date.now() + 2000);
    steam.tick();
    expect(of(2)!.devourPoints).toBe(0.5);
    same('daily:2:off', (g) => g.setDailyTemper(null, 50));
    nothing('keep:2:0');
  });

  it('stops where only devouring goes further', () => {
    be((s) => s.treasures.owned.push(one(7, 'nine_serene_wind_flame')));
    expect(press(answer('one:7').page, 'temper:')).toMatchObject({ can: false, under: expect.stringContaining('Only devouring') as string });
    nothing('tempered:7:nine_serene_wind_flame:0');
    nothing('daily:7:on');
  });
});

describe('leads', () => {
  it('buys a rumour at its price, three at the most, and gives one up after asking', () => {
    be();
    for (let i = 0; i < MAX_LEADS; i++) {
      const told = same(press(answer('leads').page, 'buy:').id, (g) => g.buyTreasureLead());
      expect(told.toast).toContain('A lead on');
      expect(state().treasures.leads[i].need).toBe(LEAD_KILLS);
    }
    const full = press(answer('leads').page, 'buy:');
    expect(full).toMatchObject({ can: false, under: `You are already following ${MAX_LEADS} leads.` });
    nothing(full.id);
    const ask = nothing(press(answer('leads').page, 'lead:1:').id).page!;
    expect(words(ask)).toContain('does not come back');
    same(press(ask, 'drop:').id, (g) => g.dropTreasureLead(1));
    expect(kept().treasures.leads).toHaveLength(MAX_LEADS - 1);
  });

  it('without the stones, none', () => {
    be((s) => void (s.spiritStones = 10));
    expect(press(answer('leads').page, 'buy:')).toMatchObject({ can: false, under: 'Not enough spirit stones.' });
    nothing(press(answer('leads').page, 'buy:').id);
  });

  it('points only to what they are looking for, at the dearer price', () => {
    be();
    const old = press(answer('leads').page, 'buy:').id;
    const pick = press(answer('looking:0').page, 'want:');
    const id = pick.id.split(':')[1];
    same(pick.id, (g) => g.setTreasureWanted(id, true));
    // Offered at the old price: not taken at the new one.
    nothing(old);
    same(press(answer('leads').page, 'buy:').id, (g) => g.buyTreasureLead());
    expect(state().treasures.leads[0].defId).toBe(id);
    // Found by the lead now, it is no longer on the list; nor is one they hold, or one nobody finds.
    for (const no of [id, 'fallen_heart_flame', RANKED_TREASURES[0].id, 'nascent_fire', 'toString', '__proto__']) nothing(`want:${no}:on:0`);
  });
});

describe('refining one by hand', () => {
  it('takes what the recipe asks, once, and says what is short', () => {
    const recipe = NASCENT_RECIPE_BY_ELEMENT.water;
    be();
    expect(press(answer('recipe:water').page, 'refined:')).toMatchObject({ can: false, under: expect.stringContaining('Needs Alchemy') as string });
    nothing('refined:water');
    nothing('refined:fire');
    be((s) => {
      s.skills.alchemy.xp = xpForLevel(60);
      s.skills.forging.xp = xpForLevel(60);
      for (const i of recipe.inputs) s.bank[i.itemId] = i.qty * 3;
    });
    const told = same(press(answer('recipe:water').page, 'refined:').id, (g) => g.refineNascentTreasure('water'));
    expect(told.toast).toContain('Nascent Spring takes shape');
    expect(kept().treasures.owned.at(-1)).toMatchObject({ defId: 'nascent_water', subdued: true });
    for (const no of ['toString', 'constructor', '__proto__', 'NaN', '']) nothing(`refined:${no}`);
  });
});

describe('the Rankings', () => {
  it('names what they may know, and hides the rest', () => {
    be((s) => {
      s.player.realm = 2;
      s.legacy.heavenlyTreasures = ['void_devouring_flame', 'fallen_heart_flame'];
    });
    const lines = answer('rank:heavenly:0').page!.text;
    expect(lines[0]).toBe('1. Void Devouring Flame, Fire. Held before. Made only by devouring.');
    expect(lines[4]).toContain('A name you have not earned.');
    expect(ids(answer('ranks').page!)).not.toContain('rank:immortal:0');
    expect(answer('rank:immortal:0').page!.title).toBe('The Rankings');
    expect(answer('rank:heavenly:1').page!.text.some((l) => l.includes('Frost Soul Spring, Water. Held, not yet subdued.'))).toBe(true);
    be((s) => void (s.player.realm = 9));
    expect(answer('rank:immortal:0').page!.text).toHaveLength(8);
  });
});

describe('every page', () => {
  const states: [string, number, (s: GameState) => void][] = [
    ['a few', 40, () => {}],
    ['every treasure there is, twice, and all slots full', 200, (s) => {
      s.player.realm = 17;
      s.treasures.owned = [...TREASURES, ...TREASURES].map((t, i) => one(i + 1, t.id, { subdued: i % 9 !== 4, devourPoints: (i % 6) / 2, devoured: (i % 5) * 7, ...(i % 11 ? {} : { hold: true }) }));
      s.treasures.nextUid = 500;
      const tame = s.treasures.owned.filter((t) => t.subdued).map((t) => t.uid);
      s.treasures.attuned = s.treasures.attuned.map((_, i) => tame[i * 3]);
      s.treasures.daily = { uid: tame[1], keep: 7 };
      s.treasures.leads = [{ defId: 'gone_from_the_game', regionId: 'nowhere', progress: 3, need: 60 }];
      s.locked = [`treasure:${tame[2]}`];
      for (const t of TREASURES) s.bank[temperCost(s, one(1, t.id)).core] = 1000;
    }],
    ['none, and every lead wanted', 15, (s) => {
      s.treasures.owned = [];
      s.treasures.attuned = s.treasures.attuned.map(() => null);
      s.treasures.wanted = FINDABLE_TREASURES.map((t) => t.id);
    }],
  ];
  it.each(states)('fits, and says nothing broken: %s', (_name, least, change) => {
    be(change);
    const acts = /^(subdue|attune|release|lock|hold|tempered|daily|keep:\d+:|fed|buy|drop|want|refined)(:|$|\d)/;
    // A few ticks are enough of the many ways to tick a long list.
    const deep = (id: string) => /^(eat|meal|best):/.test(id) && (id.split(':').at(-1)!.split('.').length > 2 || Number(id.split(':')[1]) > 45);
    const before = touched(state());
    const seen = new Map<string, Page>([['home', open()]]);
    const queue = ids(open());
    while (queue.length && seen.size < 700) {
      const id = queue.shift()!;
      if (seen.has(id) || acts.test(id) || deep(id)) continue;
      const page = answer(id).page!;
      expect(page, id).toBeTruthy();
      seen.set(id, page);
      queue.push(...ids(page));
    }
    expect(seen.size).toBeGreaterThan(least);
    if (state().treasures.owned.length) for (const kind of ['one:', 'eat:', 'meal:', 'temper:', 'next:', 'stat:', 'rank:', 'recipe:']) expect([...seen.keys()].filter((k) => k.startsWith(kind)).length, kind).toBeGreaterThan(1);
    expect(touched(state())).toEqual(before);
    for (const [id, page] of seen) {
      expect(page.title, id).not.toBe('');
      expect(page.buttons.length, id).toBeLessThanOrEqual(12);
      expect(new Set(ids(page)).size, `${id}: ${ids(page).join(' ')}`).toBe(page.buttons.length);
      expect(ids(page).some((b) => b.startsWith('>')), id).toBe(false);
      expect(words(page), id).not.toMatch(/undefined|NaN|Infinity|\[object|—|\p{Extended_Pictographic}/u);
    }
  });

  it('made-up and stale buttons change nothing', () => {
    be();
    const bad = ['', ':', 'one', 'one:NaN', 'one:99', 'subdue:4', 'subdue:4:9', 'subdue:4:NaN', 'subdue:1:0', 'subdue:-4:0', 'attune:1', 'attune:99', 'attune:1.5', 'release:2', 'release:', 'lock:1', 'lock:1:off', 'lock:1:yes', 'lock:99:on', 'hold:1:off', 'hold:1', 'next:5', 'tempered:1', 'tempered:1:fallen_heart_flame', 'tempered:1:fallen_heart_flame:NaN', 'daily:1:off', 'daily:1', 'daily:5:on', 'keep:1:5', 'eat:1', 'eat:1:NaN:NaN', 'eat:1:0:1.4.99', 'best:4', 'meal:1:', 'meal:1:4', 'fed:1', 'fed:1:fallen_heart_flame', 'fed:1:fallen_heart_flame:', 'fed:1:fallen_heart_flame:1', 'fed:1:fallen_heart_flame:4', 'fed:1:fallen_heart_flame:2.2', 'fed:1:fallen_heart_flame:2.99', 'fed:1:fallen_heart_flame:02', 'fed:1:toString:2', 'buy', 'buy:0', 'buy:0:1', 'buy:NaN:NaN', 'lead:0:x', 'drop:0', 'drop:0:undefined', 'drop:-1:x', 'want:x:on:0', 'recipe:toString', 'group:toString:0', 'group:heavenly:99', 'stat:toString:0', 'stats:NaN', 'wild:99', 'rank:x:0', 'rank:heavenly:NaN', 'held:9'];
    for (const b of bad) {
      const page = nothing(b).page;
      if (page) expect(words(page), b).not.toMatch(/undefined|NaN/);
    }
  });
});
