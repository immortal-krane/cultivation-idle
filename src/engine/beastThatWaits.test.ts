// The Beast That Waits (audit, 2026-12-03): the one inheritance that was not a copy of another perk.
// One chosen beast returns as an egg: its kind and gift kept, its level, form and blood left behind.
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
    expect(rebirthLedger(g.state).keep.some((l) => l.includes('as an egg'))).toBe(true);
  });

  it('returns as one egg of its kind with its gift, and not its level or blood', () => {
    const g = elder();
    g.state.legacy.perks[BEAST_WAITS_PERK] = 1;
    g.state.beasts.owned.push({ uid: 1, species: SPECIES.id, xp: 5000, bound: 2, purity: 90, gift: GIFT });
    g.chooseKeptBeast(1);
    g.endLife();
    g.reincarnate();
    const s = g.state;
    expect(s.beasts.owned).toHaveLength(0);
    expect(s.legacy.waitingBeast).toEqual({ species: SPECIES.id, gift: GIFT });
    expect(s.legacy.keptBeast ?? null).toBeNull();
    // It waits through a save, and for a pen.
    const back = new Game(deserialize(serialize(s)), 'test');
    back.simulate(60, 1);
    expect(back.state.beasts.incubators.every((i) => i === null)).toBe(true);
    // Said where a player looks, not waiting in silence (idle audit, Phase 3 row 5).
    expect(waitingEggLine(back.state)).toBe(`Your ${SPECIES.name} from your last life waits as an egg for a Beast Pen in your Cave Abode, and settles in on its own.`);
    back.state.abode.rooms.beastPen = 1;
    back.simulate(5, 1);
    expect(back.state.legacy.waitingBeast ?? null).toBeNull();
    expect(waitingEggLine(back.state)).toBeNull();
    expect(back.state.beasts.incubators[0]).toMatchObject({ eggItem: SPECIES.eggItem, blood: { purity: WAITED_PURITY, gift: GIFT } });
    // It hatches at the ordinary pace, once, as a newborn.
    back.state.beasts.incubators[0]!.progressSec = SPECIES.hatchSec;
    back.simulate(5, 1);
    expect(back.state.beasts.owned).toHaveLength(1);
    expect(back.state.beasts.owned[0]).toMatchObject({ species: SPECIES.id, gift: GIFT, purity: WAITED_PURITY, xp: 0, bound: 0 });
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
