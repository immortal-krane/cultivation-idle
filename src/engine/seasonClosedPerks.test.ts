import { describe, expect, it } from 'vitest';
import { SEASON_CLOSED_PERKS } from '../data/rankedStart';
import { createInitialState } from './state';
import { perkBuyCheck } from './systems/legacy';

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
});
