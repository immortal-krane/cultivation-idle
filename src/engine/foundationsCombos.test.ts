import { describe, expect, it } from 'vitest';
import { MONSTERS, TECHNIQUE_LIST } from '../data/combat';
import { COMBO_TIER, MARK_SEC } from '../data/moments';
import { REALMS } from '../data/realms';
import { roleOf } from '../data/techniqueRole';
import { gearUp, newSimGame } from './balance/sim';
import { newCombatState } from './systems/combat';
import { comboFor, fightRead, noteSetup, touchElement } from './systems/moments';

// the Foundations audit, 8 Dec 2026: the last combo or reaction names both arts in the order they landed.

function inFight() {
  const g = newSimGame(11, undefined, undefined, 'jian');
  const s = g.state;
  s.player.realm = 4;
  s.player.stage = REALMS[4].stageNames.length - 1;
  gearUp(g, 4);
  const lord = Object.values(MONSTERS).filter((m) => m.realm === 4 && m.boss).sort((a, b) => b.hp - a.hp)[0];
  s.action = { type: 'combat', regionId: 'x', monsterId: lord.id } as never;
  s.combat = newCombatState(lord.id);
  return g;
}

describe('the Foundations audit: combos and reactions in order', () => {
  it('the last combo and reaction name both arts in the order they landed', () => {
    const g = inFight();
    const c = g.state.combat!;
    const a = TECHNIQUE_LIST.find((t) => roleOf(t) === 'control' && TECHNIQUE_LIST.some((u) => u.path === t.path && roleOf(u) === 'finisher'))!;
    const b = TECHNIQUE_LIST.find((t) => t.path === a.path && roleOf(t) === 'finisher')!;
    noteSetup(c, a);
    const combo = comboFor(g, b, () => COMBO_TIER)!;
    expect(fightRead(c).shown?.text).toBe(`🎴 ${a.name}, then ${b.name}: ${combo.name}`);

    const [x, y] = TECHNIQUE_LIST.filter((t) => t.id !== a.id).slice(0, 2);
    touchElement(g, 'water', 100, 'art', MARK_SEC, x.id);
    const out = touchElement(g, 'earth', 100, 'art', MARK_SEC, y.id);
    expect(out.reaction?.id).toBe('dammed');
    expect(fightRead(c).shown?.text).toContain(`${x.name}, then ${y.name}: ${out.reaction!.name}`);
  });
});
