import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { toxicityThreshold } from './stats';
import { AUTO_HEAL_DESPERATE, autoHealHolds } from './systems/combat';

// A player fighting idle found 1,600 pill toxicity "without using any pills": auto-heal took a
// healing pill every few blows, faster than toxicity falls. Now it holds off over the limit.

function game(): Game {
  const g = new Game(createInitialState(8, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.autoHeal = { itemId: 'minor_healing_pill', thresholdPct: 40, heldDay: -1 };
  return g;
}

describe('auto-heal and pill toxicity', () => {
  it('takes its pill while toxicity is under the limit', () => {
    const g = game();
    g.state.player.toxicity = 0;
    expect(autoHealHolds(g, 0.3)).toBe(false);
  });

  it('holds off over the limit, but never when near death', () => {
    const g = game();
    g.state.player.toxicity = toxicityThreshold(g.mods()) + 5;
    expect(autoHealHolds(g, 0.3)).toBe(true);
    expect(autoHealHolds(g, AUTO_HEAL_DESPERATE - 0.01)).toBe(false);
  });

  it('says so in the chronicle once a day, not every blow', () => {
    const g = game();
    g.state.player.toxicity = toxicityThreshold(g.mods()) + 5;
    for (let i = 0; i < 20; i++) autoHealHolds(g, 0.3);
    expect(g.state.log.filter((e) => e.text.includes('auto-heal holds off')).length).toBe(1);
  });

  it('food, which adds no toxicity, is never held back', () => {
    const g = game();
    g.state.autoHeal.itemId = 'dragon_blood_feast';
    g.state.player.toxicity = toxicityThreshold(g.mods()) + 50;
    expect(autoHealHolds(g, 0.3)).toBe(false);
  });

  it('a save from before loads with the hold never said', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 37;
    delete raw.autoHeal.heldDay;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.autoHeal.heldDay).toBe(-1);
  });
});
