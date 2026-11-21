import { describe, expect, it } from 'vitest';
import { carriesSword, DRAW_SEC, inHand, reach, REST_SEC, SHEATHE_SEC, SHEATHED, swordAway, swordFight, swordStep, swordToggle, type Sword } from './sword';

const run = (s: Sword, sec: number, threatened = false) => {
  for (let t = 0; t < sec; t += 0.05) s = swordStep(s, 0.05, threatened);
  return s;
};

describe('the carried sword', () => {
  it('draws on the key, and is in the hand from halfway through', () => {
    let s = swordToggle(SHEATHED);
    expect(s.state).toBe('drawing');
    expect(inHand(s)).toBe(false);
    s = run(s, DRAW_SEC * 0.6);
    expect(inHand(s)).toBe(true);
    s = run(s, DRAW_SEC);
    expect(s.state).toBe('drawn');
  });

  it('sheathes on the key, and is at the hip from halfway through', () => {
    let s = run(swordToggle(SHEATHED), 1);
    s = swordToggle(s);
    expect(s.state).toBe('sheathing');
    expect(inHand(s)).toBe(true);
    s = run(s, SHEATHE_SEC + 0.1);
    expect(s.state).toBe('sheathed');
    expect(inHand(s)).toBe(false);
  });

  it('is drawn by the first cut at once, losing no time', () => {
    const s = swordFight(SHEATHED);
    expect(s.state).toBe('drawn');
    expect(inHand(s)).toBe(true);
    expect(swordFight(swordToggle(run(swordToggle(SHEATHED), 1))).state).toBe('drawn');
  });

  it('goes back by itself once the fight has been quiet a while', () => {
    let s = swordFight(SHEATHED);
    s = run(s, REST_SEC - 0.5);
    expect(s.state).toBe('drawn');
    s = run(s, 1);
    expect(s.state).toBe('sheathing');
    expect(run(s, 1).state).toBe('sheathed');
  });

  it('stays out while something is coming for you, and while you keep fighting', () => {
    let s = swordFight(SHEATHED);
    s = run(s, REST_SEC * 3, true);
    expect(s.state).toBe('drawn');
    for (let i = 0; i < 10; i++) s = swordFight(run(s, REST_SEC * 0.8));
    expect(s.state).toBe('drawn');
  });

  it('is put away at once on going inside', () => {
    expect(swordAway()).toEqual(SHEATHED);
  });

  it('reaches to the hip and back during a draw, and not otherwise', () => {
    expect(reach(SHEATHED)).toBe(0);
    let s = swordToggle(SHEATHED);
    const seen: number[] = [];
    for (let i = 0; i < 9; i++) {
      seen.push(reach(s));
      s = swordStep(s, DRAW_SEC / 8, false);
    }
    expect(Math.max(...seen)).toBeCloseTo(1, 1);
    expect(seen[0]).toBe(0);
    expect(reach(run(swordToggle(SHEATHED), 1))).toBe(0);
  });

  it('is carried on the sword path only', () => {
    expect(carriesSword('jian')).toBe(true);
    expect(carriesSword('fist')).toBe(false);
    expect(carriesSword('dao')).toBe(false);
  });
});

describe('the sword arts\' forms', () => {
  it('belong to four real sword arts, and change nothing about them', async () => {
    const { FORM_OF } = await import('./swordForms');
    const { TECHNIQUES } = await import('../data/combat');
    for (const id of Object.keys(FORM_OF)) {
      expect(TECHNIQUES[id], id).toBeDefined();
      expect(TECHNIQUES[id].path).toBe('jian');
    }
    expect(Object.keys(FORM_OF)).toHaveLength(4);
  });

  it('give Plum Blossom five points, each with its petals, and the thrust a lunge', async () => {
    const { formFx, FORM_LOOK } = await import('./swordForms');
    expect(formFx('plum', true).filter((f) => f.kind === 'petal' && f.at === 'target')).toHaveLength(5);
    expect(FORM_LOOK.plum.repeat).toBe(5);
    expect(FORM_LOOK.thrust.lunge).toBeGreaterThan(0);
    expect(formFx('plum', false).every((f) => f.at === 'self')).toBe(true);
  });

  it('lunge forward on the thrust, not under Reduced motion, and trail water after Flowing Water', async () => {
    const { Walker } = await import('./walker');
    const { siteFor } = await import('./site');
    const w = new Walker(siteFor('azureFoothills'));
    const from = { ...w.mover };
    w.cast(null, 'thrust');
    for (let i = 0; i < 20; i++) w.tick(1 / 60);
    expect(Math.hypot(w.mover.x - from.x, w.mover.z - from.z)).toBeGreaterThan(1);
    expect(w.sword.state).toBe('drawn');
    const still = new Walker(siteFor('azureFoothills'));
    const at = { ...still.mover };
    still.cast(null, 'thrust', true);
    for (let i = 0; i < 20; i++) still.tick(1 / 60);
    expect(Math.hypot(still.mover.x - at.x, still.mover.z - at.z)).toBeLessThan(0.05);
    w.cast(null, 'flowing');
    expect(w.flowing).toBe(true);
    for (let i = 0; i < 9 * 60; i++) w.tick(1 / 60);
    expect(w.flowing).toBe(false);
  });
});
