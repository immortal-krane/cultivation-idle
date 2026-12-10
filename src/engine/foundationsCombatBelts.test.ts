import { describe, expect, it } from 'vitest';
import { AMMO } from '../data/ammo';
import { PATHS, TECHNIQUE_LIST } from '../data/combat';
import { createInitialState } from './state';
import { beltSlotShortfall } from './systems/loadout';
import { artBeltsLine } from './systems/secondPath';

// The Foundations audit, 8 Dec 2026: a stalled belt slot names what it is short of, and an art says
// which belts it fits before it is paid for.

describe('the Foundations audit, 8 Dec 2026: belt clarity', () => {
  it('a stalled slot names its shortfall, and which belts an art fits', () => {
    const s = createInitialState(1, 0);
    const qiArt = TECHNIQUE_LIST.find((t) => t.qiCost >= 5 && !t.ammo && !t.flagCost && !t.beastArt && !t.sixPath)!;
    s.player.qi = 0;
    expect(beltSlotShortfall(s, qiArt)).toMatch(/^Waiting: needs \d+ qi, you have 0\.$/);
    s.player.qi = 1e9;
    expect(beltSlotShortfall(s, qiArt)).toBeNull();

    const bowArt = TECHNIQUE_LIST.find((t) => t.ammo && AMMO[t.path])!;
    expect(beltSlotShortfall(s, bowArt)).toBe(`Waiting: no ${AMMO[bowArt.path]!.many} left.`);

    expect(artBeltsLine(s, qiArt)).toContain(`the ${PATHS[qiArt.path].name} belt`);
    // An art spending what its own fight builds never fits the second belt.
    expect(artBeltsLine(s, bowArt)).toMatch(/ only\.$/);
    const six = TECHNIQUE_LIST.find((t) => t.sixPath);
    if (six) expect(artBeltsLine(s, six)).toContain('any martial path');
  });
});
