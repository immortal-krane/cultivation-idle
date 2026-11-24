import { describe, expect, it } from 'vitest';
import { ALL_DAO_ORDER, MAX_DAO_LEVEL } from '../data/daos';
import { WORLD_LIT_LEVEL } from '../data/worlds';
import { SANCTUARY } from '../data/worldGrowth';
import { newSimGame } from './balance/sim';
import { Game } from './game';
import { deserialize } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { autoBuffWhen, tickAutoBuffs } from './systems/autoBuffs';
import { highestOpenDaoPick } from './systems/dao';
import { mealPotency } from './systems/treasures';
import { resumeBlocker } from './systems/worldGrowth';

// Discord reports, 2026-11-21 to 2026-11-23.

describe('player reports 2026-11-23', () => {
  it('a hermit, rift or heart illusion does not always teach Fire when Daos are level (LaughtererOP)', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.player.realm = 12;
    // Every Dao at Unity: nothing can grow, and the first in the list took every lesson.
    for (const id of ALL_DAO_ORDER) {
      s.daos[id].level = MAX_DAO_LEVEL;
      s.daos[id].percent = 0;
    }
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) seen.add(highestOpenDaoPick(s));
    expect(seen.size).toBeGreaterThan(5);
    // A clear best still wins every time.
    for (const id of ALL_DAO_ORDER) s.daos[id].level = 3;
    s.daos.water.level = 4;
    for (let i = 0; i < 20; i++) expect(highestOpenDaoPick(s)).toBe('water');
  });

  it('a treasure of its own element grows potency as much as it is worth, up to two meals (LaughtererOP)', () => {
    expect(mealPotency(0.1)).toBe(0.1);
    expect(mealPotency(1)).toBe(1);
    expect(mealPotency(2)).toBe(2);
    expect(mealPotency(5)).toBe(2);
  });

  it('the Treatise on the Crafts is kept up while you work a profession (geprochi)', () => {
    expect(autoBuffWhen('craft_treatise')).toBe('profession');
    const g = newSimGame(4);
    const s = g.state;
    s.bank.craft_treatise = 2;
    g.toggleAutoBuff('craft_treatise');
    expect(s.autoBuffs).toContain('craft_treatise');
    s.action = { type: 'skill', actionId: 'x', progressSec: 0 };
    tickAutoBuffs(g);
    expect(s.bank.craft_treatise).toBe(1);
    expect(s.buffs.some((b) => b.id === 'craftTreatise')).toBe(true);
    // Not taken while meditating, where it helps nothing.
    s.buffs = [];
    s.action = { type: 'meditate' };
    tickAutoBuffs(g);
    expect(s.bank.craft_treatise).toBe(1);
  });

  it('a sanctuary is never asked for an offering (Aaru)', () => {
    const g = new Game(createInitialState(11, 0), 'test');
    g.state.created = true;
    g.state.player.realm = 12;
    g.state.daos.earth.level = WORLD_LIT_LEVEL;
    g.state.legacy.worlds.earth = { stage: SANCTUARY as 0, progressSec: 0, paid: false, region: 'Earth & Mountains' };
    expect(resumeBlocker(g.state, 'earth')).toMatch(/sanctuary/);
  });

  it('an old awakened bloodline has the purity its body road earned (jkr621)', () => {
    const g = newSimGame(1);
    const raw = g.state as unknown as { version: number; bodyRoad: Record<string, unknown> };
    raw.bodyRoad.bloodline = 'thunderRoc';
    raw.bodyRoad.awakened = true;
    // Five body trials won past Blood Refining, two stages into the next: 20 + 5 × (4 + 6) + 4.
    raw.bodyRoad.realm = 10;
    raw.bodyRoad.stage = 2;
    raw.bodyRoad.purity = 30;
    raw.version = 136;
    const back = deserialize(JSON.stringify(raw));
    expect(back.version).toBe(SAVE_VERSION);
    expect(back.bodyRoad.purity).toBe(74);
    // Never lowered.
    const raw2 = newSimGame(1).state as unknown as { version: number; bodyRoad: Record<string, unknown> };
    Object.assign(raw2.bodyRoad, { bloodline: 'thunderRoc', awakened: true, realm: 5, stage: 0, purity: 50 });
    raw2.version = 136;
    expect(deserialize(JSON.stringify(raw2)).bodyRoad.purity).toBe(50);
  });
});
