import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { BELOW_MAP } from '../data/belowMap';
import { ARENA_ROUNDS, GHOST_LOTS, GRAVES_KEPT, HIDDEN_MASTERS, MASTER_REFUSE_DAYS, MASTER_WAIT_DAYS } from '../data/finds';
import { REGION_MAP_BY_ID } from '../data/map';
import { DAY_REAL_SEC } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { GameState, Grave } from '../engine/state';
import { ghostLots, roughStones } from '../engine/systems/finds';

// What the land hides, opened from the menu and pressed as the client presses it.

const open = () => (JSON.parse(steam.speak('self', 'hidden')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'hidden', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const HOME = 'azureFoothills';
const COAST = HIDDEN_MASTERS[0].regionId;
const BELOW = BELOW_MAP[0].id;

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** Someone standing in this land, a realm past what it asks. */
function be(land: string, change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = Math.max(3, REGION_MAP_BY_ID[land].realmReq + 1);
  s.player.stage = 1;
  s.player.hp = 1e30;
  s.action = null;
  s.story.aside = true;
  s.spiritStones = 1e15;
  s.time.worldSec = 400 * DAY_REAL_SEC + 5;
  s.map.regionId = land;
  s.map.visited = [...new Set([...s.map.visited, land])];
  s.tutorial.announced = [...new Set([...s.tutorial.announced, 'world'])];
  change(s);
  reopen(s);
}
const today = (s: GameState) => Math.floor(s.time.worldSec / DAY_REAL_SEC);
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const touched = (s: GameState) => ({ finds: s.finds, inheritance: s.legacy.inheritance, player: s.player, stones: s.spiritStones, bank: s.bank, stats: s.stats, codex: s.codex, action: s.action, map: s.map, rng: s.rng });
/** What the website's button leaves behind, pressed on a copy of the same cultivator. */
function website(act: (g: Game) => void) {
  const g = Game.fromState(state(), 'twin', Date.now());
  act(g);
  return touched(JSON.parse(JSON.stringify(g.state)) as GameState);
}
/** The press does what the website's button does, and pressed again gives nothing more. */
function same(button: string, act: (g: Game) => void) {
  const want = website(act);
  expect(want).not.toEqual(touched(state()));
  const told = answer(button);
  expect(touched(state())).toEqual(want);
  answer(button);
  expect(touched(state()), 'pressed again').toEqual(want);
  return told;
}
const nothing = (button: string) => {
  const before = touched(state());
  const told = answer(button);
  expect(touched(state()), button).toEqual(before);
  return told;
};
/** A fight's end hangs on the dice: the first seed on which it ends this way. */
function seeded(land: string, change: (s: GameState) => void, act: (g: Game) => void, want: (s: GameState) => boolean) {
  for (let seed = 1; seed < 60; seed++) {
    be(land, (s) => {
      change(s);
      s.rng = { ...s.rng, seed };
    });
    const g = Game.fromState(state(), 'twin', Date.now());
    act(g);
    if (want(g.state)) return;
  }
  throw new Error('no such ending');
}
const grave = (life: number, land: string, realm = 1): Grave => ({ life, name: `Lin Yuan ${life}`, regionId: land, realm, stones: 500 * life, items: [{ itemId: 'spirit_grass', qty: 7 }] });
const clan = (s: GameState) => {
  Object.assign(s.clan, { founded: true, name: 'Wei', seat: HOME, foundedDay: 1 });
  s.tutorial.announced = [...new Set([...s.tutorial.announced, 'clan'])];
  s.legacy.lives = 2;
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
});
afterEach(() => vi.useRealTimers());

describe('what is open', () => {
  it('says what the world asks, and offers nothing before it', () => {
    be(COAST, (s) => {
      Object.assign(s.player, { realm: 0, stage: 0 });
      s.tutorial.announced = [];
    });
    expect(open().notes).toEqual([`${UNLOCK_BY_KEY.world.requirement}.`]);
    expect(open().buttons).toEqual([]);
    for (const b of ['master', `wait:${COAST}`, `duel:${COAST}`, 'stones', 'ghost', 'graves:0', 'blood', 'seal:5']) nothing(b);
  });

  it('gives no master away from another land, and shows each in their own', () => {
    be(HOME);
    for (const m of HIDDEN_MASTERS) {
      expect(words(open())).not.toContain(m.name);
      for (const b of ['master', `wait:${m.regionId}`, `dare:${m.regionId}`, `duel:${m.regionId}`]) expect(words(nothing(b).page!)).not.toContain(m.name);
    }
    for (const m of HIDDEN_MASTERS) {
      be(m.regionId);
      expect(press(open(), 'master').label).toBe(m.name);
      expect(words(answer('master').page!)).toContain(m.sits);
    }
  });

  it('offers nothing of a land while they are on the road', () => {
    be(COAST, (s) => Object.assign(s.map, { travellingTo: HOME, arrivesOnDay: 900 }));
    expect(open().text).toEqual(['You are on the road.']);
    expect(open().buttons).toEqual([]);
    for (const b of ['master', `wait:${COAST}`, `duel:${COAST}`, 'stones']) nothing(b);
  });
});

describe('a hidden master', () => {
  it('is waited on once, and teaches when the year is out', () => {
    be(COAST);
    const page = answer('master').page!;
    const told = same(press(page, 'wait:').id, (g) => g.waitOnMaster(COAST));
    expect(told.toast).toContain('You sit down near');
    expect(ids(told.page!)).not.toContain(`wait:${COAST}`);
    expect(words(told.page!)).toContain(`Waited 0 of ${MASTER_WAIT_DAYS} days`);
    expect(kept().finds.waiting?.regionId).toBe(COAST);
    const s = kept();
    s.finds.waiting!.sinceDay = today(s) - MASTER_WAIT_DAYS;
    reopen(s);
    vi.setSystemTime(Date.now() + 1000);
    steam.tick();
    expect(state().finds.masters).toEqual([COAST]);
    const after = answer('master').page!;
    expect(ids(after)).toEqual(['home']);
    expect(words(after)).toContain('They have taught you what they will this life.');
    for (const b of [`wait:${COAST}`, `dare:${COAST}`, `duel:${COAST}`]) nothing(b);
  });

  it('is challenged only after asking, and teaches once when beaten', () => {
    seeded(COAST, () => {}, (g) => void g.challengeMaster(COAST), (s) => s.finds.masters.length === 1);
    const ask = nothing(press(answer('master').page, 'dare:').id).page!;
    expect(words(ask)).toContain('they will not see you for a season');
    const told = same(press(ask, 'duel:').id, (g) => g.challengeMaster(COAST));
    expect(told.toast).toContain('keeps their word');
    expect(kept().finds.masters).toEqual([COAST]);
  });

  it('sends off whoever loses, the waiting with it, and says for how long', () => {
    const lost = (s: GameState) => {
      s.finds.waiting = { regionId: COAST, sinceDay: today(s) - 5 };
      s.player.hp = 1;
    };
    seeded(COAST, lost, (g) => void g.challengeMaster(COAST), (s) => !!s.finds.refused[COAST]);
    expect(words(answer('master').page!)).toContain(`Waited 5 of ${MASTER_WAIT_DAYS} days`);
    expect(words(answer(`dare:${COAST}`).page!)).toContain('your waiting is lost');
    const told = same(`duel:${COAST}`, (g) => g.challengeMaster(COAST));
    expect(kept().finds).toMatchObject({ waiting: null, masters: [] });
    for (const start of ['wait:', 'dare:']) expect(press(told.page, start)).toMatchObject({ can: false, under: `They will not see you for ${MASTER_REFUSE_DAYS} more days.` });
    for (const b of [`wait:${COAST}`, `dare:${COAST}`, `duel:${COAST}`]) nothing(b);
  });

  it('is not challenged from another master’s page', () => {
    be(COAST);
    for (const m of HIDDEN_MASTERS.slice(1)) for (const verb of ['wait', 'dare', 'duel']) nothing(`${verb}:${m.regionId}`);
  });
});

describe('graves of earlier lives', () => {
  it('are opened once, in their own land and at the realm that life reached', () => {
    be(HOME, (s) => {
      s.legacy.lives = 4;
      s.legacy.inheritance = { graves: [grave(1, COAST), grave(2, HOME), grave(3, HOME, 30)], sealed: null, recipes: [], sectLine: null };
    });
    expect(press(open(), 'graves').under).toBe('2 here, 1 in other lands');
    const list = answer('graves:0').page!;
    expect(ids(list)).toEqual(['grave:2', 'grave:3', 'grave:1', 'home']);
    expect(press(list, 'grave:1').under).toContain('It lies in');
    expect(press(list, 'grave:3').under).toContain('Its seal answers only');
    nothing('sweep:1');
    nothing('sweep:3');
    const page = nothing('grave:2').page!;
    expect(words(page)).toMatch(/1,000 spirit stones, 7 Spirit Grass/);
    const told = same(press(page, 'sweep:').id, (g) => g.openGrave(2));
    expect(told.toast).toContain('You sweep the grave of Lin Yuan 2');
    expect(kept().legacy.inheritance!.graves.map((x) => x.life)).toEqual([1, 3]);
  });

  it('keeps to pages when as many wait as can', () => {
    be(HOME, (s) => void (s.legacy.inheritance = { graves: Array.from({ length: GRAVES_KEPT }, (_, i) => grave(i + 1, i % 2 ? HOME : COAST)), sealed: null, recipes: [], sectLine: null }));
    const seen = new Set([...ids(answer('graves:0').page!), ...ids(answer('graves:1').page!)].filter((id) => /^grave:/.test(id)));
    expect(seen.size).toBe(GRAVES_KEPT);
  });
});

describe('rough stones', () => {
  it('are bought and cut from the market’s table, once each', () => {
    be(HOME);
    const [stone] = roughStones(state());
    expect(press(open(), 'stones').label).toBe('Rough stones (3)');
    const page = answer('stones').page!;
    same(press(page, 'cut:').id, (g) => g.buyAndCut(stone.id));
    expect(kept().finds.cut).toEqual([stone.id]);
    expect(answer('home').page!.title).toBe(open().title);
  });

  it('are put away while the town has fallen, and where nobody trades', () => {
    be(HOME, (s) => (s.invasion.fallen = { cloudrest: Date.now() + 3 * 3_600_000 }));
    expect(ids(open())).toEqual([]);
    nothing('stones');
    nothing(`cut:${roughStones(state())[0].id}`);
  });
});

describe('the World Below', () => {
  it('sells a lot once, for its price, and nothing of it from above', () => {
    be(HOME);
    for (const b of ['ghost', 'sand', 'step', 'fight', `buy:${BELOW}:400:0`, `risk:${BELOW}:400:3`]) nothing(b);
    be(BELOW);
    const lots = ghostLots(state());
    expect(lots).toHaveLength(GHOST_LOTS);
    const page = answer('ghost').page!;
    const told = same(press(page, `buy:${BELOW}:${lots[0].id}`).id, (g) => g.buyGhostLot(lots[0].id));
    expect(told.toast).toContain('in the Ghost Market');
    expect(kept().finds.ghostBought).toEqual([lots[0].id]);
    // A lot of another land below bears the same number and is not the same thing.
    nothing(`buy:${BELOW_MAP[1].id}:${lots[1].id}`);
    be(BELOW, (s) => void (s.spiritStones = 0));
    expect(press(answer('ghost').page, 'buy:')).toMatchObject({ can: false });
    for (const l of ghostLots(state())) for (const verb of ['buy', 'risk']) nothing(`${verb}:${BELOW}:${l.id}`);
  });

  it('asks before the contested lot, which is won or lost with what was paid', () => {
    be(BELOW);
    const lot = ghostLots(state()).find((l) => l.contested)!;
    for (const won of [true, false]) {
      seeded(BELOW, (s) => void (s.player.hp = won ? 1e30 : 1), (g) => void g.buyGhostLot(lot.id), (s) => (s.bank[lot.itemId] ?? 0) >= lot.qty === won);
      const ask = nothing(`buy:${BELOW}:${lot.id}`).page!;
      expect(words(ask)).toContain('what you paid is gone');
      const before = state();
      same(press(ask, 'risk:').id, (g) => g.buyGhostLot(lot.id));
      expect(state().spiritStones).toBe(before.spiritStones - lot.price);
      expect((state().bank[lot.itemId] ?? 0) - (before.bank[lot.itemId] ?? 0)).toBe(won ? lot.qty : 0);
    }
  });

  it('lets them onto the sand once a week, after asking', () => {
    be(BELOW);
    const page = answer('sand').page!;
    expect(words(page)).toContain(`${ARENA_ROUNDS} rounds`);
    const ask = nothing(press(page, 'step').id).page!;
    const told = same(press(ask, 'fight').id, (g) => g.fightArena());
    expect(told.toast).toContain('the Arena of the Drowned');
    expect(press(told.page, 'step')).toMatchObject({ can: false });
    reopen(kept());
    nothing('step');
    nothing('fight');
  });
});

describe('every page', () => {
  it('fits, and says nothing broken, in every land that hides something', () => {
    let seen = 0;
    for (const land of [HOME, ...HIDDEN_MASTERS.map((m) => m.regionId), ...BELOW_MAP.map((r) => r.id)]) {
      be(land, (s) => {
        clan(s);
        s.finds.waiting = HIDDEN_MASTERS.some((m) => m.regionId === land) ? { regionId: land, sinceDay: today(s) - 40 } : null;
        s.legacy.inheritance = { graves: Array.from({ length: GRAVES_KEPT }, (_, i) => ({ ...grave(i + 1, i % 2 ? land : HOME), items: i ? [] : [{ itemId: 'spirit_grass', qty: 3 }], stones: i % 3 ? 5 : 0 })), sealed: { stones: 1e9, realm: 34, life: 1, released: 0 }, recipes: [], sectLine: null };
      });
      const before = touched(state());
      const pages = new Map<string, Page>([['home', open()]]);
      const queue = ids(open());
      while (queue.length) {
        const id = queue.shift()!;
        const contested = ghostLots(state()).some((l) => l.contested && id.endsWith(l.id));
        if (pages.has(id) || /^(wait|duel|sweep|cut|risk|fight):?/.test(id) || (id.startsWith('buy') && !contested)) continue;
        const page = answer(id).page!;
        pages.set(id, page);
        queue.push(...ids(page));
      }
      expect(touched(state())).toEqual(before);
      expect(pages.size, land).toBeGreaterThan(11);
      seen += pages.size;
      for (const [id, page] of pages) {
        expect(page.title, id).not.toBe('');
        expect(page.buttons.length, id).toBeLessThanOrEqual(12);
        expect(new Set(ids(page)).size, id).toBe(page.buttons.length);
        expect(ids(page).some((b) => b.startsWith('>')), id).toBe(false);
        expect(words(page), id).not.toMatch(/undefined|NaN|Infinity|\[object|—|\p{Extended_Pictographic}/u);
      }
    }
    expect(seen).toBeGreaterThan(150);
  }, 120_000);

  it('made-up and stale buttons change nothing', () => {
    for (const land of [HOME, COAST, BELOW]) {
      be(land, clan);
      for (const b of ['', ':', 'toString', '__proto__', 'constructor:x', 'wait', 'wait:', 'dare:toString', 'duel', 'duel:__proto__', 'graves:-1', 'graves:NaN', 'grave:1', 'grave:NaN', 'sweep', 'sweep:1', 'cut', 'cut:', 'cut:cloudrest:NaN:0', 'cut:cloudrest:1:0', 'buy', 'buy:::', `buy:${land}:1:0`, `risk:${land}:NaN:3`, 'seal:toString', 'seal:1e', 'ask:NaN', 'ware:oldHu:x', 'place:spirit_grass']) {
        expect(words(nothing(b).page!), b).not.toMatch(/undefined|NaN/);
      }
    }
  });
});
