import { describe, expect, it } from 'vitest';
import { ABILITY_LEVEL } from '../data/daoAbilities';
import { MAX_DAO_LEVEL } from '../data/daos';
import { SPECIES_BY_EGG } from '../data/beasts';
import { DEMONIC_KARMA } from '../data/worldBelow';
import { newSimGame } from './balance/sim';
import { eggCheck, eggRequirements } from './systems/beasts';

// The Dao of Beast Taming, mastered and slotted, sets aside the Blood Jiao's and the Yin-Yang Koi's
// bonding conditions (players, 2026-11-21), and the Moonlit Bai Ze's (2026-12-04).

const JIAO = 'egg_bloodJiao';
const KOI = 'egg_yinYangKoi';
const BAIZE = 'egg_baize';

function setup(level: number, slotted: boolean) {
  const g = newSimGame(4);
  const s = g.state;
  s.player.realm = 14;
  s.skills.beastTaming.xp = 1e12;
  s.player.karma = 0;
  s.player.root.grade = 'human' as never;
  s.daos.beastTaming.level = level;
  s.legacy.daoBuild.utility = slotted ? ['beastTaming'] : [];
  for (const e of [JIAO, KOI, BAIZE]) s.bank[e] = 1;
  return g;
}

describe('the egg conditions the Dao sets aside', () => {
  it('the canonical eggs and their conditions', () => {
    expect(SPECIES_BY_EGG[JIAO].bindableBy).toBe('demonic');
    expect(SPECIES_BY_EGG[KOI].bindableBy).toBe('heavenly');
    expect(DEMONIC_KARMA).toBe(-50);
  });

  it('maxed but not slotted: still outstanding, and the card says to slot it', () => {
    const g = setup(MAX_DAO_LEVEL, false);
    expect(eggCheck(g.state, JIAO).ok).toBe(false);
    expect(eggRequirements(g.state, JIAO).find((r) => r.status === 'outstanding')!.note).toMatch(/slot/);
  });

  it('slotted below its highest level: still outstanding', () => {
    const g = setup(ABILITY_LEVEL, true);
    expect(eggCheck(g.state, KOI).ok).toBe(false);
    expect(eggRequirements(g.state, KOI).find((r) => r.status === 'outstanding')!.note).toMatch(/highest level/);
  });

  it('maxed and slotted: set aside, and both hatch through the incubator', () => {
    const g = setup(MAX_DAO_LEVEL, true);
    for (const egg of [JIAO, KOI]) {
      expect(eggRequirements(g.state, egg).map((r) => r.status)).toEqual(['met', 'waived']);
      expect(eggCheck(g.state, egg).ok).toBe(true);
    }
    g.state.beasts.incubators = [null, null];
    g.state.abode.rooms.beastPen = 2;
    g.placeEgg(0, JIAO);
    g.placeEgg(1, KOI);
    expect(g.state.beasts.incubators.filter(Boolean)).toHaveLength(2);
    const before = g.state.beasts.owned.length;
    g.simulate(SPECIES_BY_EGG[KOI].hatchSec + 600, 10);
    const hatched = g.state.beasts.owned.slice(before).map((b) => b.species);
    expect(hatched).toContain(SPECIES_BY_EGG[JIAO].id);
    expect(hatched).toContain(SPECIES_BY_EGG[KOI].id);
  });

  it('the Bai Ze bonds with a master of beasts not born divine (hentaiko, 2026-12-04), and not before', () => {
    expect(eggCheck(setup(ABILITY_LEVEL, true).state, BAIZE).ok).toBe(false);
    const g = setup(MAX_DAO_LEVEL, true);
    expect(eggRequirements(g.state, BAIZE).map((r) => r.status)).toEqual(['met', 'waived']);
    expect(eggCheck(g.state, BAIZE).ok).toBe(true);
  });

  it('met naturally is said as met', () => {
    const g = setup(0, false);
    g.state.player.karma = -60;
    expect(eggRequirements(g.state, JIAO).map((r) => r.status)).toEqual(['met', 'met']);
  });
});

describe('a name of your own for a beast (Shinobi, 2026-12-05)', () => {
  it('is kept, trimmed to its length, and given back when cleared', async () => {
    const { beastName, renameBeast, BEAST_NAME_MAX } = await import('./systems/beasts');
    const g = newSimGame(4);
    g.state.beasts.owned.push({ uid: 900, species: 'baize', xp: 0, bound: 0 });
    const beast = g.state.beasts.owned.find((b) => b.uid === 900)!;
    const kind = beastName(beast);
    expect(renameBeast(g, 900, '  Little   Moon  ')).toBe(true);
    expect(beastName(beast)).toBe('Little Moon');
    renameBeast(g, 900, 'x'.repeat(60));
    expect(beastName(beast)).toHaveLength(BEAST_NAME_MAX);
    renameBeast(g, 900, '   ');
    expect(beastName(beast)).toBe(kind);
    expect('nick' in beast).toBe(false);
  });
});
