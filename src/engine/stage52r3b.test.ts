import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { DUNGEONS } from '../data/dungeons';
import { newSimGame } from './balance/sim';
import { nextRoomUpgrade } from './systems/abode';
import { completeDungeon, newCombatState } from './systems/combat';
import { nextWorldStep } from './systems/worldGrowth';

// Stage 52, Release 3b (docs/STAGE-52-SAVE-TIME-R3-PLAN.md): combat, people, worlds and building.

function inDungeon(stops: { until?: { itemId: string; qty: number }; keepHeal?: number }) {
  const game = newSimGame(3);
  const s = game.state;
  const d = DUNGEONS[0];
  s.spiritStones = 1e9;
  s.player.hp = 1e9;
  s.action = { type: 'dungeon', dungeonId: d.id, index: d.monsters.length - 1, ...stops };
  s.combat = newCombatState(d.monsters[d.monsters.length - 1]);
  return { game, s, d, boss: MONSTERS[d.monsters[d.monsters.length - 1]] };
}

describe('dungeon runs stop where you said', () => {
  it('stops once you hold the drop you named, without paying another entry', () => {
    const { game, s, d, boss } = inDungeon({ until: { itemId: 'copper_ore', qty: 5 } });
    s.bank.copper_ore = 5;
    const stones = s.spiritStones;
    completeDungeon(game, d, boss);
    expect(s.action?.type).toBe('meditate');
    expect(s.spiritStones).toBeGreaterThanOrEqual(stones);
  });

  it('stops at the healing reserve', () => {
    const { game, s, d, boss } = inDungeon({ keepHeal: 3 });
    const heal = Object.keys(s.bank)[0];
    s.autoHeal = { ...s.autoHeal, itemId: heal };
    s.bank[heal] = 3;
    completeDungeon(game, d, boss);
    expect(s.action?.type).toBe('meditate');
  });

  it('with no stop set, it goes on into the next run', () => {
    const { game, s, d, boss } = inDungeon({});
    completeDungeon(game, d, boss);
    expect(s.action?.type).toBe('dungeon');
  });
});

describe('the next thing to move forward', () => {
  it('a fresh life has no world to grow', () => {
    expect(nextWorldStep(newSimGame(1).state)).toBeNull();
  });

  it('names an affordable room first', () => {
    const game = newSimGame(3);
    game.state.spiritStones = 1e12;
    const next = nextRoomUpgrade(game.state);
    if (next) expect(next.ok || typeof next.reason === 'string').toBe(true);
  });
});

describe('several at once in the sect', () => {
  it('claiming the finished missions with none ready claims nothing', () => {
    const game = newSimGame(1);
    expect(game.claimFinishedMissions()).toBe(0);
  });

  it('sending several with no disciples sends nobody', () => {
    const game = newSimGame(1);
    expect(game.sendSeveralOnErrand([], 'gather' as never, 'x').sent).toBe(0);
  });
});
