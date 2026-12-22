import { describe, expect, it } from 'vitest';
import { SEASON_CLOSED_PERKS } from '../data/rankedStart';
import { createInitialState } from './state';
import { perkBuyCheck } from './systems/legacy';
import { PERK_BY_ID, perkCost } from '../data/legacy';
import { deserialize, serialize } from './save';

describe('perks a season cannot use', () => {
  it('closed perks cannot be bought in a season, and can outside one', () => {
    const season = createInitialState(1, 0);
    season.legacy.seasonal = true;
    season.legacy.imprints = 100000;
    const regular = createInitialState(1, 0);
    regular.legacy.imprints = 100000;
    expect(SEASON_CLOSED_PERKS).toEqual(['masterApprentice', 'sealedBreath', 'daoWorkshop', 'thirdAnswer']);
    for (const id of SEASON_CLOSED_PERKS) {
      expect(perkBuyCheck(season, id), id).toMatchObject({ ok: false, reason: 'Not in a season' });
      expect(perkBuyCheck(regular, id).reason ?? '', id).not.toBe('Not in a season');
    }
  });

  it('imprints already spent on them in a season come back, once, and nothing changes outside one', () => {
    const old = (seasonal: boolean) => {
      const s = createInitialState(1, 0);
      s.legacy.seasonal = seasonal;
      s.legacy.imprints = 7;
      s.legacy.perks = { masterApprentice: 1, thirdAnswer: 1, longLife: 2 };
      return JSON.stringify({ ...JSON.parse(serialize(s)), version: 169 });
    };
    const spent = perkCost(PERK_BY_ID.masterApprentice, 0) + perkCost(PERK_BY_ID.thirdAnswer, 0);
    const season = deserialize(old(true));
    expect(season.legacy.imprints).toBe(7 + spent);
    expect(season.legacy.perks).toEqual({ longLife: 2 });
    expect(deserialize(serialize(season)).legacy.imprints, 'loaded again').toBe(7 + spent);
    const regular = deserialize(old(false));
    expect(regular.legacy.imprints).toBe(7);
    expect(regular.legacy.perks).toEqual({ masterApprentice: 1, thirdAnswer: 1, longLife: 2 });
  });
});
