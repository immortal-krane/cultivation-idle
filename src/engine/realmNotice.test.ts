import { describe, expect, it } from 'vitest';
import { SECRET_REALM_BY_ID } from '../data/secretRealms';
import { Game } from './game';
import { createInitialState } from './state';
import { announceRealms, nextRealmFor, realmSchedule, REALM_WARNING_MS } from './systems/secretRealm';

// A player missed every secret realm in a whole life: nothing said when they opened.

function newGame(): Game {
  const game = new Game(createInitialState(4, 0), 'test');
  game.createCharacter({
    name: 'Watcher',
    gender: 'female',
    root: { grade: 'human', elements: [{ element: 'water', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'flowingRiverSutra',
    path: 'jian',
  });
  return game;
}

const def = SECRET_REALM_BY_ID.witheredBone;
const at = realmSchedule(def, 1_000_000_000).opensAt;

describe('secret realm openings', () => {
  it('the log warns half an hour ahead, and again as it opens', () => {
    const game = newGame();
    announceRealms(game, at - REALM_WARNING_MS - 1000, at - REALM_WARNING_MS + 1000);
    expect(game.state.log.at(-1)?.text).toMatch(/Withered Bone.*half an hour/);
    announceRealms(game, at - 1000, at + 1000);
    expect(game.state.log.at(-1)?.text).toMatch(/Withered Bone.*has opened/);
  });

  it('says nothing twice, and nothing about realms outside your band', () => {
    const game = newGame();
    announceRealms(game, at + 1000, at + 2000);
    expect(game.state.log.some((l) => /has opened/.test(l.text))).toBe(false);
    game.state.player.realm = 9;
    announceRealms(game, at - 1000, at + 1000);
    expect(game.state.log.some((l) => /Withered Bone/.test(l.text))).toBe(false);
  });

  it('the next realm is the open one you have not entered, or else the soonest', () => {
    const game = newGame();
    expect(nextRealmFor(game.state, at + 1000)).toMatchObject({ open: true, def: { id: 'witheredBone' } });
    game.state.secretRealms.entered.witheredBone = realmSchedule(def, at + 1000).openingId;
    const next = nextRealmFor(game.state, at + 1000)!;
    expect(next.open && next.def.id === 'witheredBone').toBe(false);
    expect(next.at).toBeGreaterThan(at);
  });
});
