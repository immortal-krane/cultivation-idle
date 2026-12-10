import { describe, expect, it } from 'vitest';
import { SKILL_ACTIONS } from '../data/skills';
import { RUINED_OUTPUT } from '../data/crafting';
import { newSimGame } from './balance/sim';
import { ageingStakes, craftStakes, experimentStakes, stakeRuns, studyStakes } from './systems/craftStakes';
import { APART_SEC, STUDY_SEC } from './systems/study';

// The Foundations audit, 8 Dec 2026: a batch says what it surely spends apart from what may come out,
// and the desk, the experiment and the ageing places say what goes in and whether it comes back.

const firstPill = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.level === 1 && a.inputs.length > 0)!;

describe('what a choice commits you to', () => {
  it('keeps what a batch surely spends apart from what may come out', () => {
    const game = newSimGame(5);
    const before = JSON.stringify(game.state);
    const st = craftStakes(game, firstPill.id, 'times', 4)!;
    expect(st.runs).toBe(4);
    expect(st.exact).toBe(true);
    expect(st.spends).toEqual(firstPill.inputs.map((i) => ({ itemId: i.itemId, qty: i.qty * 4 })));
    expect(st.outputs[0]).toEqual({ itemId: firstPill.outputs[0].itemId, qty: firstPill.outputs[0].qty * 4 });
    expect(st.sec).toBeGreaterThan(0);
    expect(st.grades).not.toBeNull();
    // A steady fire ruins nothing; a fierce one says its chance and what a ruined batch leaves.
    expect(st.ruin).toBe(0);
    game.state.crafting.fireMode = 'fierce';
    const fierce = craftStakes(game, firstPill.id, 'times', 4)!;
    expect(fierce.ruin).toBeGreaterThan(0);
    expect(fierce.ruinLeaves).toBe(RUINED_OUTPUT);
    // The spending is the same whatever the fire: a ruined batch spends its share too.
    expect(fierce.spends).toEqual(st.spends);
    // Make counts batches as the plan does, and is only an estimate, since a ruined batch is made again.
    const per = firstPill.outputs[0].qty;
    expect(stakeRuns(game.state, firstPill.id, 'make', per * 3)).toBe(3);
    expect(craftStakes(game, firstPill.id, 'make', per * 3)!.exact).toBe(false);
    // Looking spends and rolls nothing.
    game.state.crafting.fireMode = 'steady';
    expect(JSON.stringify(game.state)).toBe(before);
  });

  it('says whether what goes in comes back, and how long it is held', () => {
    expect(experimentStakes('iron_ore')).toEqual({ itemId: 'iron_ore', qty: 1, fate: 'spent', sec: 0, earlyBack: false });
    expect(studyStakes('x', 'study')).toMatchObject({ fate: 'returned', sec: STUDY_SEC, earlyBack: true });
    expect(studyStakes('x', 'apart')).toMatchObject({ fate: 'spent', sec: APART_SEC, earlyBack: false });
    expect(ageingStakes('springOre')).toEqual({ itemId: 'iron_ore', qty: 6, fate: 'changed', sec: 3600, earlyBack: true });
    expect(ageingStakes('nothing')).toBeNull();
  });
});
