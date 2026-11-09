import { describe, expect, it } from 'vitest';
import { HEAVENLY_GATES } from '../data/cycles';
import { professionCap } from '../data/skills';
import { SOUL_RANK_BY } from '../data/soul';
import { REALMS } from '../data/realms';
import { ABODE_LOCATION_BY_ID, ROOMS } from '../data/abode';
import { TRIALS, TRIAL_BY_REALM } from '../data/trials';
import { ITEMS } from '../data/items';
import { Game } from './game';
import { computeTotals } from './modifiers';
import { createInitialState } from './state';
import { xpForLevel } from './xp';
import { bindNatal, bonds, isNatal, natalGrowth } from './systems/natal';
import { bondsOpen, claimTrial, currentTrial, trialProgress, trialReady } from './systems/trials';
import { nextGoal } from './systems/goals';
import { endLife, lifeImprints, rebirthState } from './systems/legacy';
import { GLYPH_HOLDERS } from './systems/enchanting';
import { GLYPH_SOCKETS } from '../data/enchanting';

function made(): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  return g;
}

/** Meet the tasks of the trial of Core Formation. */
function meetCore(g: Game) {
  const s = g.state;
  s.player.realm = 3;
  s.skills.alchemy.xp = xpForLevel(30);
  s.abode.rooms = { spiritVein: 3, meditation: 3 };
  bindNatal(g, Object.keys(ITEMS).find((id) => ITEMS[id].equip)!);
  s.natal.realm = 3;
  s.bank[s.natal.itemId!] = 1;
}

describe('every trial can be done at its realm', () => {
  it('covers every realm from Core Formation to Dao Ancestor once', () => {
    expect(TRIALS.map((t) => t.realm)).toEqual(Array.from({ length: 15 }, (_, i) => i + 3));
    expect(REALMS[17].name).toBe('Dao Ancestor');
  });

  it('asks only for what the realm allows', () => {
    const glyphRoom = GLYPH_HOLDERS.length * GLYPH_SOCKETS;
    for (const t of TRIALS) {
      for (const task of t.tasks) {
        if (task.kind === 'skill') expect(task.level, t.name).toBeLessThanOrEqual(professionCap(t.realm));
        if (task.kind === 'soul') expect(SOUL_RANK_BY[task.rank].realmReq, t.name).toBeLessThanOrEqual(t.realm);
        if (task.kind === 'gates') expect(HEAVENLY_GATES.filter((g) => g.realmReq <= t.realm).length, t.name).toBeGreaterThanOrEqual(task.count);
        if (task.kind === 'glyphs') expect(task.count, t.name).toBeLessThanOrEqual(glyphRoom);
        if (task.kind === 'rooms') expect(task.levels, t.name).toBeLessThanOrEqual(ROOMS.length * Math.max(...Object.values(ABODE_LOCATION_BY_ID).filter((l) => l.realmReq <= t.realm).map((l) => l.roomCap)));
        if (task.kind === 'refine') expect(task.level, t.name).toBeLessThanOrEqual(15);
      }
    }
  });
});

describe('a trial', () => {
  it('is offered from its realm, earliest first, and refused until its tasks are met', () => {
    const g = made();
    expect(currentTrial(g.state)).toBeNull();
    g.state.player.realm = 4;
    expect(currentTrial(g.state)?.realm).toBe(3);
    expect(claimTrial(g, 3)).toBe(false);
    expect(claimTrial(g, 5)).toBe(false);
  });

  it('pays cultivation and imprints for this life, and the next life starts over', () => {
    const g = made();
    meetCore(g);
    const before = computeTotals(g.state).cultivationPct;
    const imprints = lifeImprints(g.state, 'voluntary');
    expect(trialProgress(g.state, TRIAL_BY_REALM[3]).every((t) => t.met)).toBe(true);
    expect(nextGoal(g).kind).toBe('trial');
    expect(claimTrial(g, 3)).toBe(true);
    expect(claimTrial(g, 3)).toBe(false);
    expect(computeTotals(g.state).cultivationPct).toBeCloseTo((1 + before / 100) * 1.02 * 100 - 100, 5);
    expect(lifeImprints(g.state, 'voluntary')).toBeGreaterThan(imprints);
    endLife(g, 'voluntary');
    expect(rebirthState(g.state)!.trials.done).toEqual([]);
  });
});

describe('natal treasures from trials', () => {
  const gear = () => Object.keys(ITEMS).filter((id) => ITEMS[id].equip);

  it('opens a bond at Spirit Severing and Earth Immortal, and each grows on its own', () => {
    const g = made();
    const s = g.state;
    expect(bondsOpen(s)).toBe(1);
    s.trials.done = [5, 9];
    expect(bondsOpen(s)).toBe(3);
    const [a, b] = gear().filter((id) => (ITEMS[id].equip?.realmReq ?? 0) === 0);
    s.bank[a] = 1;
    s.bank[b] = 1;
    expect(bindNatal(g, a)).toBe(true);
    expect(bindNatal(g, b)).toBe(true);
    expect(isNatal(s, a) && isNatal(s, b)).toBe(true);
    expect(bonds(s).map((x) => x.itemId).slice(0, 2)).toEqual([a, b]);
    s.natalExtra[0].realm = 6;
    const key = ITEMS[b].equip!.modifiers[0].key;
    expect(natalGrowth(s, b, key)).toBeGreaterThan(natalGrowth(s, a, key));
  });

  it('with no room left, a new treasure takes the first bond', () => {
    const g = made();
    const s = g.state;
    const [a, b] = gear();
    s.bank[a] = 1;
    s.bank[b] = 1;
    bindNatal(g, a);
    bindNatal(g, b);
    expect(s.natal.itemId).toBe(b);
    expect(isNatal(s, a)).toBe(false);
  });
});

it('readiness is every task, not some', () => {
  const g = made();
  g.state.player.realm = 3;
  g.state.skills.alchemy.xp = xpForLevel(30);
  expect(trialReady(g.state, TRIAL_BY_REALM[3])).toBe(false);
});
