import { describe, expect, it } from 'vitest';
import { newSimGame } from './balance/sim';
import { fightOf } from './systems/combat';

// A dungeon run left and taken up again is the same fight (fair-play audit F6,
// docs/LOOPHOLE-AUDIT-2026-12-07.md). Resuming built a fresh fight, so every once-a-fight save (the
// Indestructible Body, the Unbroken Frame, the Immortal Soul's anchor, Indomitable Frame, a whole Dao's
// answer, Mind over Flesh) came back, and the foe stood at full vitality again.

function inRun() {
  const g = newSimGame(7);
  g.state.spiritStones = 1_000_000;
  g.state.player.hp = 500;
  g.startDungeon('wolfDen');
  expect(g.state.action?.type).toBe('dungeon');
  if (g.state.action?.type === 'dungeon') g.state.action.index = 1;
  return g;
}

describe('a paused dungeon run keeps its spent saves', () => {
  it('saves spent before leaving stay spent, and the foe keeps its wounds', () => {
    const g = inRun();
    const c = g.state.combat!;
    c.anchorHeld = true;
    fightOf(c).unbroken = true;
    fightOf(c).frame = true;
    fightOf(c).wholeAnswered = true;
    c.imp = { frame: true, mindUsed: true };
    c.enemyHp = 7;
    g.meditate();
    g.resumeDungeon('wolfDen');
    const back = g.state.combat!;
    expect(back.anchorHeld).toBe(true);
    expect(back.dao).toMatchObject({ unbroken: true, frame: true, wholeAnswered: true });
    expect(back.imp).toMatchObject({ frame: true, mindUsed: true });
    expect(back.enemyHp).toBe(7);
  });

  it('a run left with nothing spent comes back with every save still to use', () => {
    const g = inRun();
    g.meditate();
    g.resumeDungeon('wolfDen');
    const back = g.state.combat!;
    expect(back.anchorHeld).toBeFalsy();
    expect(back.dao?.unbroken).toBeFalsy();
    expect(back.dao?.frame).toBeFalsy();
    expect(back.imp?.frame).toBeFalsy();
  });
});
