import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { MAX_DAO_LEVEL } from '../data/daos';
import { GU_BY_ID, GU_LIST, GU_MAX_GRADE, KILLER_MOVES, STARVE_DAYS } from '../data/gu';
import type { RaceId } from '../data/races';
import { DAY_REAL_SEC } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { GameState, GuInstance } from '../engine/state';
import { guLarder } from '../engine/systems/foundationsClarity';
import { refineBlocker, upwardCost } from '../engine/systems/gu';
import { xpForLevel } from '../engine/xp';
import { duration } from '../ui/format';

// Their Gu, opened from the menu and pressed as the client presses them.

const open = () => (JSON.parse(steam.speak('self', 'gu')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'gu', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const gu = (uid: number, defId = 'moonlightGu', more: Partial<GuInstance> = {}): GuInstance => ({ uid, defId, hungryDays: 0, fedTotal: 0, refinedAt: 0, grade: 0, ...more });
/** A tamer of level 20 with two Gu awake, stones, and enough of what the first four kinds take. */
function be(change: (s: GameState) => void = () => {}, race: RaceId = 'human') {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.race = race;
  s.player.realm = 4;
  s.player.stage = 1;
  s.action = null;
  s.story.aside = true;
  s.skills.beastTaming.xp = xpForLevel(20);
  s.spiritStones = 100_000;
  s.gu.held = [gu(1), gu(2, 'liquorwormGu')];
  s.gu.nextUid = 3;
  for (const [id, n] of Object.entries({ spirit_grass: 1000, dew_lotus: 100, iron_ore: 500, black_iron: 50, wolf_pelt: 60, beast_core_1: 40, beast_meat: 300 })) s.bank[id] = n;
  change(s);
  s.lastUpdate = Date.now();
  reopen(s);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const touched = (s: GameState) => ({ gu: s.gu, bank: s.bank, stones: s.spiritStones, stats: s.stats, skills: s.skills, daos: s.daos, swarm: s.raceLife.swarm, rng: s.rng });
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
const of = (uid: number) => state().gu.held.find((x) => x.uid === uid);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
});
afterEach(() => vi.useRealTimers());

describe('what is open', () => {
  it('says what a Gu asks before their taming is enough, and offers nothing', () => {
    be((s) => {
      s.skills.beastTaming.xp = xpForLevel(4);
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'gu');
    });
    expect(open().notes[0]).toContain(UNLOCK_BY_KEY.gu.requirement);
    for (const id of ['', 'gu:1', 'released:1', 'made:ironskinGu:0', 'raised:1:0', 'food:0']) expect(nothing(id).page!.buttons, id).toEqual([]);
  });

  it('starts with an empty aperture and the way to a first one', () => {
    be((s) => void (s.gu.held = []));
    expect(open().text[0]).toContain('empty');
    expect(ids(open())).toEqual(['kinds:0']);
    expect(ids(answer('food:0').page!)).toEqual(['kinds:0']);
    expect(ids(answer('moves:0').page!)).toEqual(['kinds:0']);
  });
});

describe('what needs them today', () => {
  it('nothing, while they are fed', () => {
    be();
    expect(open().text).toEqual(['Nothing needs you today. They are fed.']);
    expect(press(open(), 'gu:1').under).toContain('Fed. Food for');
    expect(press(open(), 'gu:1').under).toContain('Ready to refine upward');
  });

  it('the food that runs out, as the larder counts it, and who would last longer without', () => {
    be((s) => void (s.bank.spirit_grass = 53));
    const line = guLarder(state()).lines[0];
    expect(line.days).toBe(10);
    expect(open().text).toEqual([`Spirit Grass runs out in ${duration(line.realSec)}.`]);
    expect(press(open(), 'gu:1').under).toContain('Hungry soon');
    const page = answer(press(answer(press(open(), 'food:').id).page, 'stock:').id).page!;
    expect(page.notes[0]).toContain('5 eaten');
    expect(page.notes[1]).toContain(`Without the Liquorworm Gu, it would last ${duration(line.without!.realSec)}`);
    expect(page.notes[2]).toContain('Found: ');
    be((s) => void (s.bank.spirit_grass = 4));
    expect(open().text[0]).toContain('you hold 4 of 5');
    expect(press(open(), 'gu:2').under).toContain('Hungry: not enough food');
  });

  it('time passes: they eat, fall asleep, and wake when food is put in the ring', () => {
    const wait = (days: number, change: (s: GameState) => void = () => {}) => {
      const s = state();
      change(s);
      s.lastUpdate = Date.now();
      vi.setSystemTime(Date.now() + days * DAY_REAL_SEC * 1000);
      reopen(s);
    };
    be((s) => {
      s.gu.held = [gu(1)];
      s.bank.spirit_grass = 4;
    });
    wait(1);
    wait(5);
    const slept = of(1)!.hungryDays;
    expect(slept).toBeGreaterThan(0);
    expect(state().bank.spirit_grass ?? 0).toBe(0);
    const left = duration((STARVE_DAYS - slept) * DAY_REAL_SEC);
    expect(open().text[0]).toContain(`asleep from hunger. It dies in ${left} unless it is fed`);
    expect(answer('gu:1').page!.notes[0]).toContain('Asleep it gives nothing');
    nothing('raised:1:0');
    wait(0, (s) => void (s.bank.spirit_grass = 50));
    expect(open().text[0]).toContain('it wakes at its next meal');
    wait(2);
    expect(of(1)!.hungryDays).toBe(0);
    expect(press(open(), 'gu:1').under).toContain('Fed');
  });

  it('the hungriest stands first, and a Dao of Gu at Unity promises no death', () => {
    const sleeping = (s: GameState) => {
      s.gu.held = [gu(1), gu(2, 'liquorwormGu', { hungryDays: 3 }), gu(3, 'ironskinGu', { hungryDays: 9 })];
      s.bank.spirit_grass = 0;
      s.bank.iron_ore = 0;
    };
    be(sleeping);
    expect(ids(open()).slice(0, 3)).toEqual(['gu:3', 'gu:2', 'gu:1']);
    expect(open().text[0]).toMatch(/^Ironskin Gu: asleep.*1 more sleeps too\.$/);
    expect(words(answer('food:0').page!)).toContain('it dies');
    be((s) => {
      sleeping(s);
      s.daos.gu.level = MAX_DAO_LEVEL;
      s.legacy.daoBuild.utility = ['gu'];
    });
    expect(open().text[0]).toContain('keeps it alive');
    expect(words(open())).not.toContain('dies');
    expect(words(answer('food:0').page!)).not.toContain('it dies');
  });
});

describe('refining', () => {
  it('a new one, asked first, once and with its price', () => {
    be();
    const page = nothing(press(nothing(press(answer(press(open(), 'kinds:').id).page, 'kind:ironskinGu').id).page, 'make:').id).page!;
    expect(words(page)).toContain('It takes 5,000 spirit stones (you have 100,000), 40 Cold Iron Ore (you hold 500), 4 Black Meteoric Iron (you hold 50).');
    expect(words(page)).toContain('for as long as it lives');
    const id = press(page, 'made:').id;
    const told = same(id, (g) => g.refineGu('ironskinGu'));
    expect(told.toast).toContain('already hungry');
    expect(told.page!.title).toBe('Ironskin Gu');
    expect(kept().gu.held.map((x) => x.defId)).toEqual(['moonlightGu', 'liquorwormGu', 'ironskinGu']);
    // Let go since, the old page refines no second one.
    answer(`released:${state().gu.held[2].uid}`);
    nothing(id);
  });

  it('gives the engine\'s reason where it cannot be done, and shows only the next one out of reach', () => {
    be((s) => void (s.spiritStones = 100));
    const page = answer('kinds:0').page!;
    expect(ids(page)).toEqual(['kind:ironskinGu', 'kind:huntingGu', 'kind:springAutumnCicada', 'home']);
    for (const b of page.buttons.slice(0, 3)) expect(b.under).toBe(refineBlocker(state(), b.id.slice(5)));
    expect(press(answer('kind:ironskinGu').page, 'make:')).toMatchObject({ can: false, under: 'Needs 5,000 spirit stones.' });
    for (const id of ['made:ironskinGu:0', 'made:springAutumnCicada:0', 'made:moonlightGu:0', 'made:eternalLifeGu:0']) nothing(id);
  });

  it('says when the price is paid in what they eat', () => {
    be((s) => {
      s.gu.held = [gu(1)];
      s.bank.spirit_grass = 60;
    });
    expect(answer('make:liquorwormGu').page!.notes[1]).toBe(`The Gu you hold eat 2 Spirit Grass a meal: after this, ${duration(10 * DAY_REAL_SEC)} of it is left.`);
  });

  it('upward, a grade at a time, as far as it goes', () => {
    be();
    const page = nothing(press(answer('gu:1').page, 'raise:').id).page!;
    expect(words(page)).toContain(upwardCost(of(1)!).stones.toLocaleString());
    expect(words(page)).toContain('It would give +13.5% Attack. Now it gives +9% Attack');
    expect(words(page)).toContain('It would eat 3 Spirit Grass a meal, not 2');
    const told = same(press(page, 'raised:').id, (g) => g.refineGuUpward(1));
    expect(told.page!.sub).toBe('Rank 2, refined upward once');
    expect(told.page!.notes[0]).toContain('+13.5% Attack');
    same('raised:1:1', (g) => g.refineGuUpward(1));
    expect(kept().gu.held[0].grade).toBe(GU_MAX_GRADE);
    expect(state().stats.guRaisedFull).toBe(1);
    expect(words(answer('gu:1').page!)).toContain('Refined as far upward as it goes');
    nothing('raised:1:2');
  });

  it('nothing goes upward without room, or asleep', () => {
    be((s) => void (s.gu.held[0].hungryDays = 2));
    expect(press(answer('raise:1').page, 'raised:')).toMatchObject({ can: false, under: 'Feed it first: a dormant Gu takes nothing in.' });
    nothing('raised:1:0');
    be((s) => {
      s.sense.tempered = 0;
      s.gu.held = [gu(1), gu(2, 'ironskinGu', { grade: 2 }), gu(3, 'huntingGu', { grade: 1 }), gu(4, 'springAutumnCicada')];
    });
    expect(open().sub).toBe('11 of 11 of the aperture taken');
    expect(press(answer('raise:1').page, 'raised:')).toMatchObject({ can: false, under: 'Your aperture has no room for it to grow.' });
    nothing('raised:1:0');
  });
});

describe('letting one go', () => {
  it('asks first, says what is lost, and does it once', () => {
    be((s) => void (s.gu.held[0].grade = 1));
    const page = nothing(press(answer('gu:1').page, 'release:').id).page!;
    expect(page.buttons[0].label).toBe('Keep it');
    expect(words(page)).toContain('does not survive outside you');
    expect(words(page)).toContain('Drunken Moon Blade');
    expect(words(page)).toContain('refine it upward once is lost too');
    same(press(page, 'released:').id, (g) => g.releaseGu(1));
    expect(kept().gu.held.map((x) => x.uid)).toEqual([2]);
  });
});

describe('killer moves', () => {
  it('says which are ready, which rest and what the others lack', () => {
    be();
    const page = answer(press(open(), 'moves:').id).page!;
    expect(page.buttons[0]).toMatchObject({ id: 'move:drunkenMoon', under: 'Ready' });
    expect(press(page, 'move:ironHound').under).toBe('You lack the Ironskin Gu and Hunting Gu');
    // An immortal's moves are not spoken of before the realm that holds them.
    expect(ids(page)).not.toContain('move:bloodStarfall');
    expect(answer('move:bloodStarfall').page!.title).toBe('Killer moves');
    expect(words(answer('move:drunkenMoon').page!)).toContain('+8% Attack');
    be((s) => void (s.gu.held[1].hungryDays = 1));
    expect(press(answer('moves:0').page, 'move:drunkenMoon').under).toBe('Resting: the Liquorworm Gu must wake');
  });
});

describe('a Gu Spirit\'s swarm', () => {
  it('tends one, moves to another, and is called back', () => {
    be(() => {}, 'guspirit');
    same(press(answer('gu:1').page, 'tend:').id, (g) => g.sendSwarm('tend', 1));
    expect(press(open(), 'gu:1').under).toContain('Fed by your swarm');
    expect(press(answer('gu:2').page, 'tend:').under).toContain('leaves the Moonlight Gu');
    same('tend:2', (g) => g.sendSwarm('tend', 2));
    expect(kept().raceLife.swarm.tend).toBe(2);
    nothing('untend:1');
    same(press(answer('gu:2').page, 'untend:').id, (g) => g.sendSwarm('tend', null));
  });

  it('is nobody else\'s', () => {
    be();
    expect(ids(answer('gu:1').page!).some((b) => b.startsWith('tend'))).toBe(false);
    nothing('tend:1');
    nothing('untend:1');
  });
});

describe('every page', () => {
  const states: [string, (s: GameState) => void, number, RaceId?][] = [
    ['two Gu', () => {}, 14],
    ['every Gu there is, some asleep, one tended', (s) => {
      s.player.realm = 16;
      s.skills.beastTaming.xp = xpForLevel(99);
      s.sense.tempered = 2000;
      s.spiritStones = 1e15;
      s.gu.held = GU_LIST.map((d, i) => gu(i + 1, d.id, { hungryDays: i % 4 ? 0 : i, grade: i % 3 }));
      s.gu.starved = 3;
      s.gu.refined = 40;
      GU_LIST.forEach((d, i) => { s.bank[d.upkeep.itemId] = i * 9; });
      s.raceLife.swarm.tend = 5;
    }, 60, 'guspirit'],
    ['a great tamer with none', (s) => {
      s.player.realm = 16;
      s.skills.beastTaming.xp = xpForLevel(99);
      s.sense.tempered = 2000;
      s.spiritStones = 1e15;
      s.gu.held = [];
      for (const d of GU_LIST) for (const i of d.refineInputs) s.bank[i.itemId] = 500;
    }, 35],
  ];
  it.each(states)('fits, and says nothing broken: %s', (_name, change, least, race) => {
    be(change, race);
    const acts = /^(made|raised|released|tend|untend)(:|$)/;
    const before = touched(state());
    const seen = new Map<string, Page>([['start', open()]]);
    const queue = ids(open());
    while (queue.length && seen.size < 300) {
      const id = queue.shift()!;
      if (seen.has(id) || acts.test(id)) continue;
      const page = answer(id).page!;
      expect(page, id).toBeTruthy();
      seen.set(id, page);
      queue.push(...ids(page));
    }
    expect(seen.size).toBeGreaterThan(least);
    expect(touched(state())).toEqual(before);
    for (const [id, page] of seen) {
      expect(page.title, id).not.toBe('');
      expect(page.buttons.length, id).toBeLessThanOrEqual(12);
      expect(new Set(ids(page)).size, `${id}: ${ids(page).join(' ')}`).toBe(page.buttons.length);
      expect(ids(page).some((b) => b.startsWith('>')), id).toBe(false);
      expect(words(page), id).not.toMatch(/undefined|NaN|Infinity|∞|\[object|—|\.\.|\p{Extended_Pictographic}/u);
    }
  });

  it('every kind and every killer move can be read', () => {
    be(states[2][1]);
    for (const d of GU_LIST) expect(answer(`kind:${d.id}`).page!.title).toBe(d.name);
    be(states[1][1]);
    for (const k of KILLER_MOVES) expect(answer(`move:${k.id}`).page!.title).toBe(k.name);
    expect(Object.keys(GU_BY_ID)).toHaveLength(state().gu.held.length);
  });

  it('made-up and stale buttons change nothing', () => {
    be();
    const bad = ['', ':', 'gu', 'gu:NaN', 'gu:99', 'gu:1.0', 'held:NaN', 'held:99999', 'food:-1', 'stock:toString', 'stock:__proto__', 'stock:', 'moves:NaN', 'move:constructor', 'kinds:NaN', 'kind:toString', 'kind:__proto__', 'make', 'make:constructor', 'made', 'made:ironskinGu', 'made:ironskinGu:NaN', 'made:ironskinGu:1', 'made:toString:0', 'raise', 'raise:99', 'raised:1', 'raised:1:NaN', 'raised:1:1', 'raised:99:0', 'raised:-1:0', 'release:99', 'released', 'released:', 'released:NaN', 'released:99', 'released:1e0', 'tend:', 'untend:'];
    for (const b of bad) expect(words(nothing(b).page!), b).not.toMatch(/undefined|NaN/);
  });
});
