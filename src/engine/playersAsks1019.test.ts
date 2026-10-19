import { describe, expect, it } from 'vitest';
import { FOUND_COST } from '../data/ownSect';
import { SKILL_ACTIONS } from '../data/skills';
import { RANKED_TREASURES } from '../data/treasures';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type DiscipleState } from './state';
import { changeAffinity } from './systems/companions';
import { PROMOTE_LOYALTY, promoteBlocker } from './systems/lineage';
import { isNewcomer, tickOwnSect } from './systems/ownSect';
import { canPerform } from './systems/skills';
import { grantTreasure } from './systems/treasures';
import { xpForLevel } from './xp';

// Players' asks of 2026-10-19: a treasure that seemed to be eaten, a rival's vow that would not
// move, a sect that took in everyone, and talismans that never said where their ink came from.

function newGame(): Game {
  const game = new Game(createInitialState(7, 0), 'test');
  game.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return game;
}

function disciple(uid: number, over: Partial<DiscipleState> = {}): DiscipleState {
  return {
    uid,
    name: `Disciple ${uid}`,
    gender: 'female',
    grade: 'human',
    realm: 3,
    progress: 0,
    loyalty: 60,
    duty: 'gathering',
    joinedAt: 0,
    trait: 'quiet',
    story: [],
    away: null,
    bond: null,
    ...over,
  };
}

function sect(disciples: DiscipleState[]): Game {
  const game = newGame();
  game.state.player.realm = 4;
  game.state.spiritStones = FOUND_COST;
  game.foundOwnSect('Asks Test', 'neutral', 'sword');
  const s = game.state.ownSect;
  s.halls = { discipleHall: 5 };
  s.disciples = disciples;
  s.nextDiscipleUid = disciples.length + 1;
  game.state.time.worldSec = 100 * DAY_REAL_SEC + 10;
  s.incomeDay = 100;
  return game;
}

describe('devouring the attuned copy of a pair', () => {
  it('the eater takes the slot of the one it ate, and the feed list says which is attuned', () => {
    const game = newGame();
    const def = RANKED_TREASURES[RANKED_TREASURES.length - 5];
    const a = grantTreasure(game, def.id, 0)!;
    const b = grantTreasure(game, def.id, 0)!;
    a.subdued = true;
    b.subdued = true;
    game.state.treasures.attuned[0] = a.uid;
    expect(game.devourTreasure(b.uid, a.uid)).not.toBeNull();
    expect(game.state.treasures.owned.map((t) => t.uid)).toEqual([b.uid]);
    expect(game.state.treasures.attuned[0]).toBe(b.uid);
  });
});

describe('a rival companion’s relationship', () => {
  it('moves with warmth even when affinity is already full', () => {
    const game = newGame();
    game.state.companions.affinity.suMeiyue = 100;
    game.state.rivals.suMeiyue.relation = 34;
    changeAffinity(game, 'suMeiyue', 8);
    expect(game.state.companions.affinity.suMeiyue).toBe(100);
    expect(game.state.rivals.suMeiyue.relation).toBe(37);
    // Coldness does not mend it.
    changeAffinity(game, 'suMeiyue', -8);
    expect(game.state.rivals.suMeiyue.relation).toBe(37);
  });
});

describe('the sect’s gate', () => {
  it('closed, nobody new comes up the mountain', () => {
    const game = sect([]);
    game.state.ownSect.reputation = 3000;
    game.setSectGate(false);
    for (let i = 0; i < 60; i++) {
      game.state.time.worldSec += DAY_REAL_SEC;
      tickOwnSect(game, 0);
    }
    expect(game.state.ownSect.disciples).toHaveLength(0);
    game.setSectGate(true);
    for (let i = 0; i < 60; i++) {
      game.state.time.worldSec += DAY_REAL_SEC;
      tickOwnSect(game, 0);
    }
    expect(game.state.ownSect.disciples.length).toBeGreaterThan(0);
  });

  it('a newcomer sent home costs nobody loyalty; an old hand expelled does', () => {
    const game = sect([disciple(1), disciple(2), disciple(3)]);
    game.state.lastUpdate = 10 * 24 * 3600 * 1000;
    game.state.ownSect.disciples[0].joinedAt = game.state.lastUpdate - 1000;
    expect(isNewcomer(game.state, game.state.ownSect.disciples[0])).toBe(true);
    game.expelSectDisciple(1);
    expect(game.state.ownSect.disciples.map((d) => d.loyalty)).toEqual([60, 60]);
    game.expelSectDisciple(2);
    expect(game.state.ownSect.disciples.map((d) => d.loyalty)).toEqual([56]);
  });
});

describe('taking a sect disciple as your own', () => {
  it('asks for loyalty, then moves them from the register to your lineage with their realm', () => {
    const game = sect([disciple(1, { loyalty: PROMOTE_LOYALTY - 1, realm: 3 }), disciple(2)]);
    expect(promoteBlocker(game.state, 1)).toMatch(/loyalty/);
    expect(game.promoteSectDisciple(1)).toBe(false);
    game.state.ownSect.disciples[0].loyalty = PROMOTE_LOYALTY;
    expect(game.promoteSectDisciple(1)).toBe(true);
    expect(game.state.ownSect.disciples.map((d) => d.uid)).toEqual([2]);
    const own = game.state.lineage.disciples.at(-1)!;
    expect(own.name).toBe('Disciple 1');
    expect(own.realm).toBe(3);
  });

  it('never above you', () => {
    const game = sect([disciple(1, { loyalty: 100, realm: 5 })]);
    game.promoteSectDisciple(1);
    expect(game.state.lineage.disciples.at(-1)!.realm).toBeLessThan(game.state.player.realm);
  });
});

describe('a missing ingredient says where it comes from', () => {
  it('a talisman without ink points at the ink, on the same page', () => {
    const game = newGame();
    game.state.skills.talismans.xp = xpForLevel(10);
    const reason = canPerform(game.state, SKILL_ACTIONS.ins_fireball).reason ?? '';
    // Paper and ink are both made on the Talisman Crafting page itself.
    expect(reason).toMatch(/^Missing (Talisman Paper|Spirit Ink)\. Make it first, on this page\.$/);
  });
});

describe('save migration to version 55', () => {
  it('a version 54 save keeps its gate open', () => {
    const game = sect([]);
    const raw = JSON.parse(serialize(game.state));
    delete raw.ownSect.gateOpen;
    raw.version = 54;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.ownSect.gateOpen).toBe(true);
  });
});
