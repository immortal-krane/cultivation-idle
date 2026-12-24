import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../../data/manuals';
import { BOND_AT, type BeastDef } from '../../../data/steamWorks';
import { WALK_DAY_SEC } from '../../../data/time';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { createInitialState } from '../../state';
import { stepOf } from '../known';
import { beastStage, careFor, careWhy, seenOf } from './beastCare';
import { bondOf } from './bond';
import { worldAfterRebirth } from './state';

const GOOSE: BeastDef = {
  id: 'redDust:inventedYard.goose', place: 'redDust:inventedYard', name: 'The goose', kind: 'goose', eats: ['spirit_grass', 'spirit_rice'], likes: 'spirit_rice',
  says: [{ of: 0, says: 'It hisses.' }, { of: 2, says: 'It hisses at others.' }], does: { feed: 'It eats.', groom: 'It allows it.', sit: 'It sits.' },
  gives: [{ of: 1, gain: { item: 'spirit_grass' } }, { of: 2, gain: { topic: 'redDust:inventedYard.geese' } }],
};
const KEY = GOOSE.id, now = Date.UTC(2026, 9, 6, 12);
let g: Game;
beforeEach(() => {
  setClock(() => now);
  g = new Game(createInitialState(7, now), 'care-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  g.state.bank = { spirit_rice: 30, spirit_grass: 30 };
});
afterEach(() => { g.dispose(); setClock(null); });
const nextDay = (n = 1) => { g.state.time.worldSec += WALK_DAY_SEC * n; };

describe('a kept animal', () => {
  it('is fed, groomed and sat beside, each once a day, and what it likes counts twice', () => {
    expect(careFor(g, KEY, GOOSE, 'feed', 'spirit_rice')).toMatchObject({ liked: true, was: 0, stage: 1 });
    expect(g.state.bank.spirit_rice).toBe(29);
    expect(careFor(g, KEY, GOOSE, 'feed', 'spirit_grass')).toBeNull();
    expect(careFor(g, KEY, GOOSE, 'groom')).not.toBeNull();
    expect(careFor(g, KEY, GOOSE, 'groom')).toBeNull();
    expect(careFor(g, KEY, GOOSE, 'sit')).not.toBeNull();
    expect(bondOf(g.state, KEY).p).toBe(4);
    nextDay();
    expect(careFor(g, KEY, GOOSE, 'feed', 'spirit_grass')).toMatchObject({ liked: false });
    expect(bondOf(g.state, KEY).p).toBe(5);
  });

  it('forgets nobody who was away, and changes as it comes to know them, up to the last stage and no further', () => {
    careFor(g, KEY, GOOSE, 'sit');
    nextDay(400);
    expect(bondOf(g.state, KEY).p).toBe(1);
    expect(seenOf(GOOSE, beastStage(g.state, KEY))).toBe('It hisses.');
    for (let i = 0; i < 12; i++) { for (const a of ['groom', 'sit'] as const) careFor(g, KEY, GOOSE, a); careFor(g, KEY, GOOSE, 'feed', 'spirit_rice'); nextDay(); }
    expect(bondOf(g.state, KEY).p).toBe(BOND_AT[4]);
    expect(seenOf(GOOSE, beastStage(g.state, KEY))).toBe('It hisses at others.');
    expect(careFor(g, KEY, GOOSE, 'sit')).not.toBeNull();
  });

  it('gives at its stages once, not again in another town nor in another life', () => {
    expect(careFor(g, KEY, GOOSE, 'feed', 'spirit_rice')!.said.join()).toContain('You are given');
    expect(g.state.bank.spirit_grass).toBe(31);
    g.state.kept.world = worldAfterRebirth(g.state.kept.world);
    expect(beastStage(g.state, KEY)).toBe(0);
    expect(careFor(g, KEY, GOOSE, 'feed', 'spirit_rice')!.said).toEqual([]);
    expect(careFor(g, `redDust:room.town.stable.${KEY}`, GOOSE, 'feed', 'spirit_rice')!.said).toEqual([]);
    expect(g.state.bank.spirit_grass).toBe(31);
    careFor(g, KEY, GOOSE, 'groom');
    expect(careFor(g, KEY, GOOSE, 'sit')!.stage).toBe(2);
    expect(g.state.kept.world.topics).toContain('redDust:inventedYard.geese');
    expect(stepOf(g.state, `${GOOSE.id}.gave`)).toBe(2);
  });

  it('takes nothing that it does not eat, nothing that is not there, and nothing in a ranked season', () => {
    g.state.bank.iron_ore = 3;
    expect(careFor(g, KEY, GOOSE, 'feed', 'iron_ore')).toBeNull();
    expect(careFor(g, KEY, GOOSE, 'feed')).toBeNull();
    expect(careWhy(g.state, KEY, { ...GOOSE, does: { feed: 'It eats.' } }, 'groom')).toBeTruthy();
    expect(careWhy(g.state, KEY, GOOSE, 'constructor' as 'sit')).toBeTruthy();
    g.state.bank.spirit_rice = 0;
    expect(careFor(g, KEY, GOOSE, 'feed', 'spirit_rice')).toBeNull();
    g.state.legacy.seasonal = true;
    expect(careFor(g, KEY, GOOSE, 'sit')).toBeNull();
    expect(g.state.kept.world.bonds).toEqual({});
    expect(g.state.bank).toEqual({ spirit_rice: 0, spirit_grass: 30, iron_ore: 3 });
  });
});
