import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { BEAST_GIFT_BY_ID, BEAST_SPECIES, beastXpForLevel, CROSS_TAMING_LEVEL, EVOLUTIONS, EVOLVE_CORES, evolveCore, LIKED_DISH } from '../data/beasts';
import { PASTIMES } from '../data/circle';
import type { RaceId } from '../data/races';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { BeastInstance, GameState } from '../engine/state';
import { beastKey } from '../engine/systems/natures';
import { xpForLevel } from '../engine/xp';

// Their beasts, opened from the menu and pressed as the client presses them.

const open = () => (JSON.parse(steam.speak('self', 'beast')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'beast', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const DISH = LIKED_DISH.jadeRabbit;

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const beast = (uid: number, species = 'jadeRabbit', level = 10, more: Partial<BeastInstance> = {}): BeastInstance => ({ uid, species, xp: beastXpForLevel(level), bound: 0, purity: 40, ...more });
/** A tamer with a pen of level 3 (two places at their side) and four beasts: two rabbits, a fox, and a third rabbit. */
function be(change: (s: GameState) => void = () => {}, race: RaceId = 'human') {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  if (race !== 'human') s.player.race = race;
  s.player.realm = 4;
  s.player.stage = 1;
  s.action = null;
  s.story.aside = true;
  s.skills.beastTaming.xp = xpForLevel(45);
  s.abode.rooms.beastPen = 3;
  s.beasts.owned = [beast(1, 'jadeRabbit', 30), beast(2, 'jadeRabbit', 28), beast(3, 'cloudFox', 27), beast(4)];
  s.beasts.nextUid = 5;
  s.beasts.companions = [1, null, null];
  s.bank[DISH] = 40;
  change(s);
  reopen(s);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const touched = (s: GameState) => ({ beasts: s.beasts, bank: s.bank, stats: s.stats, skills: s.skills, raceLife: s.raceLife, favourites: s.favourites, circle: s.circle, stones: s.spiritStones, rng: s.rng });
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
const of = (uid: number) => state().beasts.owned.find((b) => b.uid === uid);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
});
afterEach(() => vi.useRealTimers());

describe('what is open', () => {
  const shut = ['beast:1', 'released:1', 'side:1:2', `feed:1:${DISH}:1:40`, 'keep:0'];
  it('says what beasts ask before a home, and before taming', () => {
    be((s) => {
      s.player.realm = 1;
      s.player.stage = 0;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'abode' && k !== 'skill:beastTaming');
    });
    expect(open().notes[0]).toContain(UNLOCK_BY_KEY.abode.requirement);
    expect(open().buttons).toEqual([]);
    shut.forEach(nothing);
    be((s) => {
      s.player.realm = 2;
      s.player.stage = 0;
      s.tutorial.announced = [...s.tutorial.announced.filter((k) => k !== 'skill:beastTaming'), 'abode'];
    });
    expect(open().notes[0]).toContain(UNLOCK_BY_KEY['skill:beastTaming'].requirement);
    shut.forEach(nothing);
  });

  it('points to the home for a pen, and to the beast yard for eggs', () => {
    be((s) => void (s.abode.rooms.beastPen = 0));
    expect(open().notes[0]).toContain('Build a Beast Pen in your home');
    expect(open().buttons).toEqual([]);
    shut.forEach(nothing);
    be((s) => {
      s.beasts.owned = [];
      s.beasts.companions = [null, null, null];
    });
    expect(words(open())).toContain('beast yard');
    expect(open().buttons).toEqual([]);
  });
});

describe('their places', () => {
  it('takes one along to a free place, and lets it rest', () => {
    be();
    same(press(answer('beast:3').page, 'side:').id, (g) => g.setCompanion(1, 3));
    expect(kept().beasts.companions.slice(0, 2)).toEqual([1, 3]);
    same('rest:3', (g) => g.setCompanion(1, null));
  });

  it('asks whose place it takes when none is free, and never moves one already there', () => {
    be((s) => void (s.beasts.companions = [1, 3, null]));
    const page = nothing(press(answer('beast:2').page, 'along:').id).page!;
    nothing('side:1:1');
    nothing('side:2:2');
    same(press(page, 'side:0:').id, (g) => g.setCompanion(0, 2));
  });

  it('sends one hunting and calls it back', () => {
    be();
    nothing('hunt:1');
    same('hunt:3', (g) => g.setBeastHunting(3, true));
    expect(words(answer('beast:3').page!)).toContain('out hunting');
    same('call:3', (g) => g.setBeastHunting(3, false));
  });

  it('keeps a layout, lays it out again, and asks before one is lost', () => {
    be();
    same(press(answer('layouts').page, 'keep:').id, (g) => g.saveBeastLayout(0, ''));
    answer('side:1:3');
    same('keep:1', (g) => g.saveBeastLayout(1, ''));
    same(press(answer('layout:0').page, 'lay:').id, (g) => g.loadBeastLayout(0));
    expect(state().beasts.companions.slice(0, 2)).toEqual([1, null]);
    same(press(nothing(press(answer('layout:1').page, 'over:').id).page, 'saved:').id, (g) => g.saveBeastLayout(1, 'Layout 2'));
    const id = press(nothing(press(answer('layout:0').page, 'forget:').id).page, 'forgot:').id;
    same(id, (g) => g.deleteBeastLayout(0));
    expect(kept().beasts.layouts).toHaveLength(1);
  });
});

describe('one beast', () => {
  it('feeds as much as they choose, and a page already old feeds nothing', () => {
    be();
    const page = answer(press(answer('foods:4:0').page, `food:4:${DISH}`).id).page!;
    const one = press(page, `feed:4:${DISH}:1:`).id;
    const told = same(one, (g) => g.feedBeast(4, DISH, 1));
    expect(told.toast).toContain('eats 1');
    const all = answer(`food:4:${DISH}`).page!.buttons.filter((b) => b.id.startsWith('feed:')).at(-1)!;
    const n = Number(all.id.split(':')[3]);
    expect(n).toBeGreaterThan(1);
    same(all.id, (g) => g.feedBeast(4, DISH, n));
    expect(kept().beasts.owned.find((b) => b.uid === 4)!.xp).toBe(of(4)!.xp);
  });

  it('at the limit, offers cores for its blood and says other food only warms it', () => {
    be((s) => {
      s.beasts.owned[0].xp = beastXpForLevel(45);
      s.bank.beast_core_1 = 2000;
    });
    const page = answer('foods:1:0').page!;
    expect(page.notes[0]).toContain('grows no more');
    expect(page.buttons[0].id).toBe('food:1:beast_core_1');
    expect(press(page, `food:1:${DISH}`).under).toContain('Only warms it');
    const enough = answer('food:1:beast_core_1').page!.buttons.find((b) => b.under.includes('purity feeding'))!;
    same(enough.id, (g) => g.feedBeast(1, 'beast_core_1', Number(enough.id.split(':')[3])));
    expect(of(1)!.purity).toBeCloseTo(75, 5);
  });

  it('evolves one that is ready, after asking, and says what is short for one that is not', () => {
    const core = evolveCore(1);
    be((s) => {
      s.beasts.owned[0] = beast(1, 'jadeRabbit', 42, { purity: 70 });
      s.bank[core] = EVOLVE_CORES * 3;
    });
    expect(words(answer('evolve:3').page!)).toContain('Still to meet');
    nothing('evolved:3');
    const page = nothing(press(open(), 'evolve:1').id).page!;
    expect(words(page)).toContain('for good');
    const told = same(press(page, 'evolved:').id, (g) => g.evolveBeast(1));
    expect(told.toast).not.toContain('✦');
    expect(told.page!.text[0]).toBe(EVOLUTIONS.jadeRabbit.line);
    expect(kept().beasts.owned.find((b) => b.uid === 1)!.form).toBe(1);
  });

  it('binds a spare into the one named, once', () => {
    be();
    nothing('bound:1:2');
    nothing('bound:4:3');
    nothing('bound:4:4');
    const list = answer(press(answer('blood:4').page, 'bind:').id).page!;
    const page = nothing(press(list, 'binding:4:2').id).page!;
    expect(words(page)).toContain('Lost for good');
    same(press(page, 'bound:').id, (g) => g.bindBeast(4, 2));
    expect(of(4)).toBeUndefined();
    expect(of(2)!.bound).toBe(1);
  });

  it('lets one go only after saying what is lost', () => {
    be((s) => void (s.beasts.pair = { a: 2, b: 4, progressSec: 60, egg: null, laid: 0 }));
    const page = nothing(press(answer('more:2').page, 'release:').id).page!;
    expect(words(page)).toContain('cannot be undone');
    expect(words(page)).toContain('Its pair is parted');
    same(press(page, 'released:').id, (g) => g.releaseBeast(2));
    expect(kept().beasts.owned.map((b) => b.uid)).toEqual([1, 3, 4]);
  });

  it('stars it, moves it, and drops a name it was given', () => {
    be((s) => void (s.beasts.owned[2].nick = 'Little Ash'));
    same('star:3:on', (g) => g.toggleFavourite('beast:3'));
    expect(answer('list:0').page!.buttons[0].id).toBe('beast:3');
    same('star:3:off', (g) => g.toggleFavourite('beast:3'));
    const want = website((g) => g.moveBeast(4, -1));
    answer('move:4:up');
    expect(touched(state())).toEqual(want);
    nothing('move:4:sideways');
    same(press(nothing('unname:3').page, 'unnamed:').id, (g) => g.renameBeast(3, ''));
  });

  it('spends an idle hour that gives nothing', () => {
    be();
    const p = PASTIMES.find((x) => x.with === 'beast')!;
    const want = website((g) => g.spendIdleHour(beastKey(1), p.id));
    const told = answer(press(answer('fun:1').page, `play:1:${p.id}`).id);
    expect(touched(state())).toEqual(want);
    expect(told.page!.text).toHaveLength(1);
    nothing('play:1:tea');
  });

  it('is a packmate only to a Spirit Beastkin', () => {
    be();
    expect(ids(answer('beast:3').page!)).not.toContain('pack:3');
    nothing('packed:3');
    be(() => {}, 'beastkin');
    same(press(answer('pack:3').page, 'packed:').id, (g) => g.setPackmate(3));
    const s = state();
    s.raceLife.bond = 12;
    reopen(s);
    const page = nothing('pack:2').page!;
    expect(words(page)).toContain('Your bond of 12');
    same(press(page, 'packed:').id, (g) => g.setPackmate(2));
  });
});

describe('the breeding pen', () => {
  it('pairs two of a kind, and parts them after asking', () => {
    be();
    const mates = answer(press(answer('pen').page, 'mates:1').id).page!;
    expect(ids(mates).some((b) => b === 'pairing:1:3')).toBe(false);
    nothing('paired:1:3');
    nothing('paired:1:4');
    nothing('paired:1:1');
    const page = nothing(press(mates, 'pairing:1:2').id).page!;
    expect(words(page)).toContain('leaves your side');
    same(press(page, 'paired:').id, (g) => g.setPair(1, 2));
    expect(kept().beasts.pair).toMatchObject({ a: 1, b: 2 });
    nothing('side:0:1');
    same(press(nothing('part').page, 'parted:').id, (g) => g.partPair());
  });

  it('crosses two kinds at the level it asks, and turns the pair round once', () => {
    be((s) => void (s.skills.beastTaming.xp = xpForLevel(CROSS_TAMING_LEVEL)));
    const page = answer('pairing:1:3').page!;
    expect(words(page)).toContain('thinner for the cross');
    expect(ids(page)).toContain('pairing:3:1');
    same('paired:1:3', (g) => g.setPair(1, 3));
    same(press(answer('pen').page, 'swap:').id, (g) => g.swapPair());
    expect(state().beasts.pair).toMatchObject({ a: 3, b: 1 });
  });
});

describe('every page', () => {
  const states: [string, (s: GameState) => void, RaceId?][] = [
    ['a few', () => {}],
    ['a full pen, a full larder and a pair', (s) => {
      const gift = Object.keys(BEAST_GIFT_BY_ID)[0];
      s.skills.beastTaming.xp = xpForLevel(99);
      s.abode.rooms.beastPen = 5;
      s.beasts.owned = Array.from({ length: 30 }, (_, i) => beast(i + 1, BEAST_SPECIES[i % 6].id, 20 + (i * 7) % 70, { purity: 20 + i, gift: i % 4 ? undefined : gift, cross: i % 5 ? undefined : 'cloudFox', bound: i % 6, nick: i % 7 ? undefined : '🐇 Snow', brought: i % 3 ? undefined : ['Iron x2'], form: i % 9 ? 0 : 1, feeling: (i * 13) % 100 }));
      s.beasts.companions = [1, 2, 3];
      s.beasts.owned[9].hunt = { killSec: 0, reportSec: 0, bag: {} };
      s.beasts.layouts = Array.from({ length: 5 }, (_, i) => ({ name: `🐢 Pack ${i}`, companions: [i + 1, 77, null], hunting: [10, 88] }));
      s.beasts.pair = { a: 7, b: 14, progressSec: 600, egg: null, laid: 2 };
      for (const d of new Set(Object.values(LIKED_DISH))) s.bank[d] = 30;
      for (let t = 1; t <= 4; t++) s.bank[`beast_core_${t}`] = 50;
    }, 'beastkin'],
    ['a full pen and no pair', (s) => {
      s.skills.beastTaming.xp = xpForLevel(99);
      s.beasts.owned = Array.from({ length: 12 }, (_, i) => beast(i + 1, BEAST_SPECIES[i % 2].id, 30));
    }],
  ];
  it.each(states)('fits, and says nothing broken: %s', (_name, change, race) => {
    be(change, race);
    const acts = /^(side|rest|hunt|call|feed|evolved|bound|packed|play|star|move|unnamed|released|paired|swap|parted|keep|lay|saved|forgot)(:|$)/;
    const before = touched(state());
    const seen = new Map<string, Page>([['home', open()]]);
    const queue = ids(open());
    while (queue.length && seen.size < 500) {
      const id = queue.shift()!;
      if (seen.has(id) || acts.test(id)) continue;
      const page = answer(id).page!;
      expect(page, id).toBeTruthy();
      seen.set(id, page);
      queue.push(...ids(page));
    }
    expect(seen.size).toBeGreaterThan(30);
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
    const bad = ['', ':', 'beast', 'beast:NaN', 'beast:99', 'side:0:1', 'side:-1:2', 'side:1.5:2', 'side:NaN:2', 'side:1:99', 'side:9:2', 'rest:2', 'call:2', 'feed:1', `feed:1:${DISH}:NaN:40`, `feed:1:${DISH}:-1:40`, `feed:1:${DISH}:1:39`, `feed:1:${DISH}:41:40`, `feed:1:${DISH}:1e9:40`, 'feed:1:toString:1:1', 'feed:1:constructor:1:1', 'food:1:__proto__', 'evolved:1', 'bound:4:99', 'bound:4', 'packed:1', 'play:1:toString', 'star:1:off', 'unnamed:1', 'released:99', 'released:', 'paired:1', 'paired:NaN:2', 'swap:1:2', 'parted:1:2', 'part', 'keep:1', 'keep:NaN', 'lay:0', 'saved:0', 'saved:-1', 'forgot:0:0', 'layout:99', 'pen:99999', 'list:NaN', 'mates:4:0'];
    for (const b of bad) {
      const page = nothing(b).page;
      if (page) expect(words(page), b).not.toMatch(/undefined|NaN/);
    }
  });
});
