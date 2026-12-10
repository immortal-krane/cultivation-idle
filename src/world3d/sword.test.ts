import { describe, expect, it } from 'vitest';
import { carriesSword, DRAW_SEC, GRIP_SEC, inHand, REST_SEC, SEAT_SEC, SHEATHE_SEC, SHEATHED, swordAway, swordFight, swordInterrupt, swordStep, swordToggle, type Sword } from './sword';

const run = (s: Sword, sec: number, threatened = false) => {
  for (let t = 0; t < sec - 1e-9; t += 0.01) s = swordStep(s, 0.01, threatened);
  return s;
};
const drawn = () => run(swordToggle(SHEATHED), DRAW_SEC + 0.1);

describe('the carried sword', () => {
  it('draws on the key, and is in the hand from the frame the hand closes on the hilt', () => {
    let s = swordToggle(SHEATHED);
    expect(s.state).toBe('drawing');
    s = run(s, GRIP_SEC.draw - 0.02);
    expect(inHand(s)).toBe(false);
    s = run(s, 0.03);
    expect(inHand(s)).toBe(true);
    s = run(s, DRAW_SEC);
    expect(s.state).toBe('drawn');
  });

  it('takes a beat with the hand on the hilt before the blade moves: the grip comes well before the draw ends', () => {
    expect(GRIP_SEC.draw).toBeGreaterThan(0.25);
    expect(GRIP_SEC.draw).toBeLessThan(DRAW_SEC * 0.5);
  });

  it('sheathes on the key, and is back on the belt from the frame it is seated', () => {
    let s = swordToggle(drawn());
    expect(s.state).toBe('sheathing');
    expect(inHand(s)).toBe(true);
    s = run(s, SEAT_SEC + 0.02);
    expect(inHand(s)).toBe(false);
    s = run(s, SHEATHE_SEC);
    expect(s.state).toBe('sheathed');
  });

  it('is never in two places: in the hand and at the belt are one state', () => {
    let s = swordToggle(SHEATHED);
    let changes = 0;
    let was = inHand(s);
    for (let i = 0; i < 400; i++) {
      s = swordStep(s, 0.01, false);
      if (inHand(s) !== was) changes++;
      was = inHand(s);
    }
    s = swordToggle(s);
    for (let i = 0; i < 400; i++) {
      s = swordStep(s, 0.01, false);
      if (inHand(s) !== was) changes++;
      was = inHand(s);
    }
    // Into the hand once, back to the belt once.
    expect(changes).toBe(2);
  });

  it('answers a cut from the sheath at once with its own draw, and one from the hand as it is', () => {
    const cut = swordFight(SHEATHED);
    expect(cut.fromSheath).toBe(true);
    expect(cut.sword.via).toBe('cut');
    expect(inHand(cut.sword)).toBe(false);
    expect(inHand(run(cut.sword, GRIP_SEC.cut + 0.02))).toBe(true);
    const moon = swordFight(SHEATHED, 'moon');
    expect(moon.sword.via).toBe('moon');
    const out = swordFight(drawn());
    expect(out.fromSheath).toBe(false);
    expect(out.sword.state).toBe('drawn');
  });

  it('restarts a draw that has not reached the hilt as the cut draw, and keeps one that has', () => {
    const early = run(swordToggle(SHEATHED), GRIP_SEC.draw * 0.5);
    expect(swordFight(early).fromSheath).toBe(true);
    const late = run(swordToggle(SHEATHED), GRIP_SEC.draw + 0.05);
    expect(swordFight(late)).toEqual({ sword: { state: 'drawn', t: 0, quiet: 0 }, fromSheath: false });
    // A sheathe not yet seated is still in the hand: a cut keeps it there.
    expect(swordFight(run(swordToggle(drawn()), SEAT_SEC * 0.5)).fromSheath).toBe(false);
  });

  it('is left where it was by a roll or a flinch: at the belt before the grip, in the hand before the seat', () => {
    const early = swordInterrupt(run(swordToggle(SHEATHED), GRIP_SEC.draw * 0.5));
    expect(early.state).toBe('sheathed');
    const gripped = swordInterrupt(run(swordToggle(SHEATHED), GRIP_SEC.draw + 0.05));
    expect(gripped.state).toBe('drawn');
    const unseated = swordInterrupt(run(swordToggle(drawn()), SEAT_SEC * 0.5));
    expect(unseated.state).toBe('drawn');
    const seated = swordInterrupt(run(swordToggle(drawn()), SEAT_SEC + 0.05));
    expect(seated.state).toBe('sheathed');
  });

  it('turns a draw or a sheathe back on the key without the sword leaving its place', () => {
    const early = run(swordToggle(SHEATHED), GRIP_SEC.draw * 0.5);
    expect(swordToggle(early).state).toBe('sheathed');
    const unseated = run(swordToggle(drawn()), SEAT_SEC * 0.5);
    expect(swordToggle(unseated).state).toBe('drawn');
  });

  it('goes back by itself once the fight has been quiet a while', () => {
    let s = drawn();
    s = run(s, REST_SEC - 0.5 - DRAW_SEC);
    expect(s.state).toBe('drawn');
    s = run(s, 1.5);
    expect(s.state).toBe('sheathing');
    expect(run(s, SHEATHE_SEC + 0.1).state).toBe('sheathed');
  });

  it('stays out while something is coming for you, and while you keep fighting', () => {
    let s = swordFight(drawn()).sword;
    s = run(s, REST_SEC * 3, true);
    expect(s.state).toBe('drawn');
    for (let i = 0; i < 10; i++) s = swordFight(run(s, REST_SEC * 0.8)).sword;
    expect(s.state).toBe('drawn');
  });

  it('is put away at once on going inside', () => {
    expect(swordAway()).toEqual(SHEATHED);
  });

  it('is carried on the sword path only', () => {
    expect(carriesSword('jian')).toBe(true);
    expect(carriesSword('fist')).toBe(false);
    expect(carriesSword('dao')).toBe(false);
  });
});

describe('the sword arts\' forms', () => {
  it('belong to five real sword arts, and change nothing about them', async () => {
    const { FORM_OF } = await import('./swordForms');
    const { TECHNIQUES } = await import('../data/combat');
    for (const id of Object.keys(FORM_OF)) {
      expect(TECHNIQUES[id], id).toBeDefined();
      expect(TECHNIQUES[id].path).toBe('jian');
    }
    expect(Object.keys(FORM_OF)).toHaveLength(5);
    // Ten Thousand Swords keeps the column of light every art without a form has.
    const { formFx } = await import('./swordForms');
    expect(formFx('myriad', true)).toEqual([{ kind: 'cast', after: 0, at: 'target', colour: null }]);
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
