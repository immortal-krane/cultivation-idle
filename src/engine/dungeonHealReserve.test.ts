import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { resumeDungeon, startDungeon, tickCombat } from './systems/combat';
import { itemCount } from './systems/inventory';

// "Stops at your last N healing" in a dungeon run: at the reserve the run is paused, not abandoned.

const PILL = 'minor_healing_pill';
const RESERVE = 3;

function runWithReserve(): Game {
  const g = new Game(createInitialState(8, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.autoHeal = { itemId: PILL, thresholdPct: 40, heldDay: -1 };
  g.state.spiritStones = 100_000;
  g.state.bank[PILL] = RESERVE + 1;
  return g;
}

describe('dungeon run at the healing reserve', () => {
  it('eats one heal above the reserve, then pauses the run at it, and the run can be resumed', () => {
    const g = runWithReserve();
    expect(startDungeon(g, 'wolfDen', undefined, { keepHeal: RESERVE })).toBe(true);
    const hurt = () => {
      g.state.player.hp = playerStats(g.state, g.mods()).maxHp * 0.1;
    };

    hurt();
    tickCombat(g, 0.01);
    expect(itemCount(g.state, PILL)).toBe(RESERVE);
    expect(g.state.action?.type).toBe('dungeon');
    expect(g.state.dungeonRecords.wolfDen?.paused ?? null).toBeNull();

    hurt();
    tickCombat(g, 0.01);
    expect(itemCount(g.state, PILL)).toBe(RESERVE);
    expect(g.state.action?.type).not.toBe('dungeon');
    expect(g.state.dungeonRecords.wolfDen?.paused).toMatchObject({ index: 0 });
    expect(g.state.combat).toBeNull();

    g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
    expect(resumeDungeon(g, 'wolfDen')).toBe(true);
    expect(g.state.action?.type).toBe('dungeon');
    expect(g.state.dungeonRecords.wolfDen?.paused).toBeNull();
  });
});
