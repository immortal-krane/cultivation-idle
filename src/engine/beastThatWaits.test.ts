// The Beast That Waits (audit, 2026-12-03): the one inheritance that was not a copy of another perk.
// One chosen beast comes home hatched once there is a pen (the Imprint rework of 2026-12-06): its kind,
// name, gift and cross kept, its level, form and blood left behind.
import { describe, expect, it } from 'vitest';
import { BEAST_GIFTS, BEAST_SPECIES } from '../data/beasts';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { BEAST_WAITS_PERK, WAITED_PURITY, waitingEggLine } from './systems/beasts';
import { rebirthLedger } from './systems/legacy';

function elder(): Game {
  const g = new Game(createInitialState(3, 0), 'test');
  g.createCharacter({ name: 'Elder', gender: 'male', root: { grade: 'human', elements: [{ element: 'earth', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.state.player.realm = 6;
  return g;
}

const SPECIES = BEAST_SPECIES[0];
const GIFT = BEAST_GIFTS[0].id;

describe('the beast that waits', () => {
  it('cannot be chosen without the perk, nor a beast you do not own', () => {
    const g = elder();
    g.state.beasts.owned.push({ uid: 1, species: SPECIES.id, xp: 5000, bound: 2, purity: 90, gift: GIFT });
    g.chooseKeptBeast(1);
    expect(g.state.legacy.keptBeast ?? null).toBeNull();
    g.state.legacy.perks[BEAST_WAITS_PERK] = 1;
    g.chooseKeptBeast(99);
    expect(g.state.legacy.keptBeast ?? null).toBeNull();
    g.chooseKeptBeast(1);
    expect(g.state.legacy.keptBeast).toBe(1);
    expect(rebirthLedger(g.state).asleep.some((l) => l.includes('already hatched'))).toBe(true);
  });

  it('comes home hatched with its kind, name, gift and cross, and not its level or blood', () => {
    const g = elder();
    g.state.legacy.perks[BEAST_WAITS_PERK] = 1;
    const CROSS = BEAST_SPECIES[1].id;
    g.state.beasts.owned.push({ uid: 1, species: SPECIES.id, xp: 5000, bound: 2, purity: 90, gift: GIFT, nick: 'Ash', cross: CROSS, form: 1 });
    g.chooseKeptBeast(1);
    g.endLife();
    g.reincarnate();
    const s = g.state;
    expect(s.beasts.owned).toHaveLength(0);
    expect(s.legacy.waitingBeast).toEqual({ species: SPECIES.id, gift: GIFT, nick: 'Ash', cross: CROSS });
    expect(s.legacy.keptBeast ?? null).toBeNull();
    // It waits through a save, and for a pen.
    const back = new Game(deserialize(serialize(s)), 'test');
    back.simulate(60, 1);
    expect(back.state.beasts.incubators.every((i) => i === null)).toBe(true);
    // Said where a player looks, not waiting in silence (idle audit, Phase 3 row 5).
    expect(waitingEggLine(back.state)).toBe('Ash from your last life waits for a Beast Pen in your Cave Abode, and comes home on its own once there is one.');
    expect(back.state.beasts.owned).toHaveLength(0);
    // With a pen it comes home at once, hatched, needing no incubator, as a newborn of its blood.
    back.state.abode.rooms.beastPen = 1;
    back.simulate(5, 1);
    expect(back.state.legacy.waitingBeast ?? null).toBeNull();
    expect(waitingEggLine(back.state)).toBeNull();
    expect(back.state.beasts.incubators.every((i) => i === null)).toBe(true);
    expect(back.state.beasts.owned).toHaveLength(1);
    const home = back.state.beasts.owned[0];
    expect(home).toMatchObject({ species: SPECIES.id, gift: GIFT, nick: 'Ash', cross: CROSS, purity: WAITED_PURITY, xp: 0, bound: 0 });
    expect(home.form ?? 0).toBe(0);
    // The first beast of a life goes to your side, as a hatched one does.
    expect(back.state.beasts.companions).toContain(home.uid);
    back.simulate(60, 1);
    expect(back.state.beasts.owned).toHaveLength(1);
  });

  it('brings nothing when no beast was chosen', () => {
    const g = elder();
    g.state.legacy.perks[BEAST_WAITS_PERK] = 1;
    g.state.beasts.owned.push({ uid: 1, species: SPECIES.id, xp: 5000, bound: 2, purity: 90 });
    g.endLife();
    g.reincarnate();
    expect(g.state.legacy.waitingBeast ?? null).toBeNull();
  });
});
