import { describe, expect, it } from 'vitest';
import { COMFORT_AFFINITY, SWORN_BETRAY_AFFINITY, SWORN_MAX } from '../data/circle';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { combatAllies } from './systems/allies';
import { circle, comfortBlocker, pastimeBlocker, swearBlocker, tickCircle } from './systems/circle';
import { witness } from './systems/natures';

// Your circle has a life (roadmap stage 60, Release 2).

function newGame(): Game {
  const game = new Game(createInitialState(11, 0), 'test');
  game.createCharacter({
    name: 'Circle',
    gender: 'female',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return game;
}

/** Wanderers, so no rivalry has to warm first. */
const FRIENDS = ['huaLian', 'baiLuoxue', 'fengXiao', 'yunQingxuan'];

function know(game: Game, id: string, affinity: number) {
  if (!game.state.companions.met.includes(id)) game.state.companions.met.push(id);
  game.state.companions.affinity[id] = affinity;
}

/** Live through some in-game days, one tick of the circle each. */
function days(game: Game, n: number) {
  for (let i = 0; i < n; i++) {
    game.state.time.worldSec += DAY_REAL_SEC;
    tickCircle(game);
  }
}

describe('circle: friends who come to you', () => {
  it('a close friend turns up now and then, and says who and why', () => {
    const game = newGame();
    know(game, 'huaLian', 80);
    game.state.spiritStones = 1e9;
    let visits = 0;
    for (let i = 0; i < 365; i++) {
      const n = game.state.log.length;
      days(game, 1);
      if (game.state.log.slice(n).some((l) => l.text.startsWith('🏮') && l.text.includes('Hua Lian'))) visits++;
    }
    // About one visit in two weeks (VISIT_CHANCE_PER_DAY).
    expect(visits).toBeGreaterThan(10);
    expect(visits).toBeLessThan(50);
  });

  it('nobody comes when nobody is close', () => {
    const game = newGame();
    days(game, 60);
    expect(game.state.log.some((l) => l.text.startsWith('🏮'))).toBe(false);
  });

  it('never draws from the game\'s random stream, so later rolls stay as they were', () => {
    const game = newGame();
    know(game, 'huaLian', 80);
    const seed = game.state.rng.seed;
    days(game, 60);
    expect(game.state.rng.seed).toBe(seed);
  });

  it('a loan comes when you are short, and is paid back by itself once you can', () => {
    const game = newGame();
    know(game, 'huaLian', 80);
    game.state.spiritStones = 0;
    for (let i = 0; i < 400 && !circle(game.state).loan; i++) days(game, 1);
    const loan = circle(game.state).loan!;
    expect(loan.id).toBe('huaLian');
    expect(game.state.spiritStones).toBe(loan.stones);
    game.state.spiritStones = loan.stones * 2;
    days(game, 1);
    expect(circle(game.state).loan).toBeNull();
    expect(game.state.spiritStones).toBe(loan.stones);
  });

  it('a loan left too long is minded', () => {
    const game = newGame();
    know(game, 'huaLian', 80);
    circle(game.state).loan = { id: 'huaLian', stones: 1e12, day: 0, mindedDay: 0 };
    circle(game.state).day = 0;
    days(game, 25);
    expect(game.state.companions.affinity.huaLian).toBeLessThan(80);
  });
});

describe('circle: sworn kin', () => {
  it('only a close friend at a full bond, and three at most', () => {
    const game = newGame();
    know(game, 'huaLian', 99);
    expect(swearBlocker(game.state, 'huaLian')).not.toBeNull();
    for (const id of FRIENDS) know(game, id, 100);
    for (const id of FRIENDS.slice(0, SWORN_MAX)) expect(game.swearKin(id)).toBe(true);
    expect(swearBlocker(game.state, FRIENDS[SWORN_MAX])).toContain(String(SWORN_MAX));
    expect(game.swearKin('huaLian')).toBe(false);
  });

  it('the first of your sworn kin fights beside you', () => {
    const game = newGame();
    know(game, 'huaLian', 100);
    const before = combatAllies(game.state, 100).length;
    game.swearKin('huaLian');
    const allies = combatAllies(game.state, 100);
    expect(allies.length).toBe(before + 1);
    expect(allies.some((a) => a.name === 'Hua Lian')).toBe(true);
  });

  it('minds a bond broken, whatever their nature', () => {
    const game = newGame();
    know(game, 'huaLian', 100);
    game.swearKin('huaLian');
    witness(game, 'betray', 'Left your master');
    // Hua Lian is Cheerful and Curious: neither minds a bond broken; the oath does.
    expect(game.state.companions.affinity.huaLian).toBe(100 - SWORN_BETRAY_AFFINITY);
  });
});

describe('circle: news and comfort', () => {
  it('friends have news of their own, and a loss can be answered once', () => {
    const game = newGame();
    for (const id of FRIENDS) know(game, id, 50);
    days(game, 200);
    const c = circle(game.state);
    const heard = Object.values(c.news).flat();
    expect(heard.length).toBeGreaterThan(5);
    expect(game.state.log.some((l) => l.text.startsWith('Your circle: '))).toBe(true);
    // Never more than one wedding a person in a life.
    expect(new Set(c.wed).size).toBe(c.wed.length);
    // Find a loss and answer it.
    c.comfort = { id: 'huaLian', untilDay: Math.floor(game.state.time.worldSec / DAY_REAL_SEC) + 5 };
    const before = game.state.companions.affinity.huaLian;
    expect(game.sendComfort('huaLian')).toBe(true);
    expect(game.state.companions.affinity.huaLian).toBe(before + COMFORT_AFFINITY);
    expect(comfortBlocker(game.state, 'huaLian')).not.toBeNull();
    expect(game.sendComfort('huaLian')).toBe(false);
  });
});

describe('circle: for the fun of it', () => {
  it('gives nothing and asks nothing back, and is only for those close to you', () => {
    const game = newGame();
    know(game, 'huaLian', 30);
    expect(pastimeBlocker(game.state, 'huaLian')).not.toBeNull();
    know(game, 'huaLian', 80);
    const stones = game.state.spiritStones;
    const line = game.spendIdleHour('huaLian', 'go');
    expect(line).toContain('Hua Lian');
    expect(game.state.companions.affinity.huaLian).toBe(80);
    expect(game.state.spiritStones).toBe(stones);
    expect(game.spendIdleHour('huaLian', 'race')).toBeNull();
    expect(game.spendIdleHour('huaLian', 'go')).not.toBeNull();
  });
});

describe('circle: saves', () => {
  it('an older save gains an empty circle', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, unknown>;
    delete raw.circle;
    raw.version = 150;
    const up = upgradeRaw(raw as never) as { circle: { sworn: unknown[]; loan: unknown } };
    expect(up.circle.sworn).toEqual([]);
    expect(up.circle.loan).toBeNull();
  });
});
