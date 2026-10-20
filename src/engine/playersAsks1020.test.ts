import { describe, expect, it } from 'vitest';
import { daoLevelRealmReq, DAOS, MAX_DAO_LEVEL } from '../data/daos';
import { MASTERS } from '../data/lineage';
import { REALMS } from '../data/realms';
import { Game } from './game';
import { createInitialState } from './state';
import { favourWaiting } from './systems/favours';
import { masterBlocker } from './systems/lineage';

// Players' notes (2026-10-20): no master above Golden Immortal, and the Cosmological Daos' set bonus
// arriving only at the last realm.

function game(realm: number): Game {
  const g = new Game(createInitialState(8, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = realm;
  g.invalidate();
  return g;
}

describe('a master for every realm', () => {
  it('somebody will take you at every realm from the first to Dao Ancestor', () => {
    for (let realm = 0; realm < REALMS.length; realm++) {
      if (REALMS[realm].locked) continue;
      const g = game(realm);
      expect(MASTERS.some((m) => masterBlocker(g.state, m.id) === null), `realm ${realm}`).toBe(true);
    }
  });

  it('the top masters’ favours work as the Mistress’s and the One Who Came Back’s', () => {
    const g = game(13);
    expect(g.takeMaster('cloudCraneSovereign')).toBe(true);
    g.callMasterFavour();
    expect(favourWaiting(g.state, 'fallingStarMistress')).toBe(true);
    expect(favourWaiting(g.state, 'theOneWhoReturned')).toBe(false);

    const h = game(16);
    expect(h.takeMaster('namelessAncestor')).toBe(true);
    h.callMasterFavour();
    expect(favourWaiting(h.state, 'theOneWhoReturned')).toBe(true);
  });
});

describe('the Cosmological Daos', () => {
  it('reach Unity at Immortal Venerate, a realm before the last', () => {
    const cosmic = Object.values(DAOS).find((d) => d.category === 'cosmological')!;
    expect(daoLevelRealmReq(cosmic.id, MAX_DAO_LEVEL)).toBe(16);
    expect(REALMS[16].name).toBe('Immortal Venerate');
  });
});
