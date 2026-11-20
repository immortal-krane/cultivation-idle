import { describe, expect, it } from 'vitest';
import { SECRET_REALMS } from '../data/secretRealms';
import { Game } from './game';
import { createInitialState } from './state';
import { chooseFloor } from './systems/secretRealm';

// An inheritance won at a stele goes to the storage ring at once (AaruOP): it waited with the secured
// haul until the realm was left, and looked lost to a player who checked the ring meanwhile.

const NOW = Date.UTC(2026, 10, 20, 12);
const def = SECRET_REALMS.find((d) => d.inheritance.some((w) => w.itemId === 'manual_five_elements'))!;

describe('an inheritance won in a secret realm', () => {
  it('is in the storage ring while you are still inside', () => {
    const g = new Game(createInitialState(7, 0), 'test');
    g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    g.state.action = null;
    g.state.player.realm = def.minRealm;
    g.state.player.daoHeart = 1000;
    const prizes = new Set(def.inheritance.map((w) => w.itemId));
    const held = () => [...prizes].reduce((n, id) => n + (g.state.bank[id] ?? 0), 0);
    let won = false;
    for (let i = 0; i < 200 && !won; i++) {
      g.state.secretRealms.run = {
        realmId: def.id, openingId: 1, closesAt: NOW + 3_600_000, floor: 5, hp: 1e12, supplies: 5,
        bag: {}, secured: {}, bagStones: 0, securedStones: 0, steleUsed: false,
        event: { type: 'stele', resolved: false, result: null, success: null },
      };
      chooseFloor(g, 'trial', NOW);
      const run = g.state.secretRealms.run!;
      if (run.event.success && held() > 0) {
        won = true;
        expect(run.secured).toEqual({});
        expect(run.event.result).toMatch(/storage ring/);
      }
    }
    expect(won).toBe(true);
  });
});
