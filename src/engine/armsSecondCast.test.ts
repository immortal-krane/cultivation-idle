import { describe, expect, it, vi } from 'vitest';
import { MONSTERS, TECHNIQUES } from '../data/combat';
import { REALMS } from '../data/realms';
import { gearUp, newSimGame } from './balance/sim';
import type { Game } from './game';
import { playerStats } from './stats';
import { newCombatState, techniqueQiCost, tickCombat } from './systems/combat';

// An arms art (systems/supreme.ts): "the technique comes again at no cost". The second cast was
// made free by handing back the art's written price and casting it again, and that cast paid the
// price as mastery and Yang had cut it. So every doubled cast left more qi than a single one: half
// the art's price at Great Perfection. Here the chance is held at none or at certain.
const arms = vi.hoisted(() => ({ chance: 0 }));
vi.mock('./systems/supreme', async (original) => ({ ...(await original<typeof import('./systems/supreme')>()), armsChance: () => arms.chance }));

const REALM = 5;

/** A geared cultivator with one art on the belt, mastered, facing a lord it cannot kill in a blow. */
function ready(): { g: Game; art: string } {
  const g = newSimGame(7);
  const s = g.state;
  s.player.realm = REALM;
  s.player.stage = REALMS[REALM].stageNames.length - 1;
  gearUp(g, REALM);
  const art = s.player.loadout.find((id) => id && TECHNIQUES[id].damageMult && TECHNIQUES[id].qiCost > 0 && !TECHNIQUES[id].resourceCost)!;
  s.player.loadout = [art, null, null, null];
  // Great Perfection: the art costs less than its written price.
  s.techniqueMastery[art] = 1e9;
  const lord = Object.values(MONSTERS).filter((m) => m.realm === REALM && m.boss).sort((a, b) => b.hp - a.hp)[0];
  s.action = { type: 'combat', regionId: 'x', monsterId: lord.id } as never;
  s.combat = newCombatState(lord.id);
  s.player.qi = playerStats(s, g.mods()).maxQi * 0.5;
  return { g, art };
}

describe('an arms art’s second cast', () => {
  it('costs nothing, and gives nothing back', () => {
    arms.chance = 0;
    const once = ready();
    const qiBefore = once.g.state.player.qi;
    tickCombat(once.g, 0.1);
    const single = once.g.state.player.qi;
    expect(once.g.state.stats[`cast_${once.art}`]).toBe(1);
    // The art is cheaper than written, so the old refund would have shown.
    expect(techniqueQiCost(once.g.state, TECHNIQUES[once.art])).toBeLessThan(TECHNIQUES[once.art].qiCost);
    // One cast, paid once, with the tick's own regeneration.
    const regen = playerStats(once.g.state, once.g.mods()).qiRegen * 0.1;
    expect(single).toBeCloseTo(qiBefore + regen - techniqueQiCost(once.g.state, TECHNIQUES[once.art]), 6);

    arms.chance = 1;
    const twice = ready();
    tickCombat(twice.g, 0.1);
    expect(twice.g.state.stats[`cast_${twice.art}`]).toBe(2);
    // Qi after a doubled cast is qi after a single one.
    expect(twice.g.state.player.qi).toBeCloseTo(single, 6);
    arms.chance = 0;
  });
});
