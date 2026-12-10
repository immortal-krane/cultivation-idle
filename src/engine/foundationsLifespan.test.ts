import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { YEAR_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState, type LifeEcho, type PastLife } from './state';
import { burnStakes } from './systems/burnStakes';
import { yearsLeft } from './systems/legacy';
import { echoOrigin, graveOrigin, sealOrigin } from './systems/pastLifeDeeds';

// The Foundations audit, 8 Dec 2026: years spent said in this life's terms, and a past life's
// echo, grave or seal naming the life that left it and its deed.

function game(): Game {
  const g = new Game(createInitialState(41, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return g;
}

const foeId = Object.keys(MONSTERS)[0];
const foe = MONSTERS[foeId].name;

function linYuan(): PastLife {
  return {
    life: 3,
    name: 'Lin Yuan',
    realm: 2,
    stage: 0,
    cause: 'oldAge',
    imprints: 0,
    ageYears: 240.6,
    endedAt: 0,
    breakdown: [],
    marks: { firstMaster: null, greatestFoe: foeId, narrowest: null, rival: null, weapon: { itemId: 'x', name: 'Frost Fang', deeds: 40, felled: foeId } },
  };
}

describe('the Foundations audit: lifespan and past lives', () => {
  it('a burn says its years before and after, their share of what is left and their real time', () => {
    const g = game();
    const left = Math.floor(yearsLeft(g.state, g.mods()));
    const st = burnStakes(g.state, g.mods(), 10)!;
    expect(st.leftNow).toBe(left);
    expect(st.leftAfter).toBe(left - 10);
    expect(st.realSec).toBe(10 * YEAR_REAL_SEC);
    expect(st.shareOfLeft).toBeCloseTo(10 / yearsLeft(g.state, g.mods()), 5);
    expect(st.lateAfter).toBe(false);
    expect(burnStakes(g.state, g.mods(), left - 1)!.lateAfter).toBe(true);
  });

  it('an echo, a grave and a seal name the past life and its deed', () => {
    const g = game();
    g.state.legacy.pastLives.push(linYuan());
    const echo: LifeEcho = {
      uid: 1, kind: 'heirloom', life: 3, lifeName: 'Lin Yuan', met: false,
      weapon: { itemId: 'x', deeds: { kills: 340, bosses: 2, storms: 0, felled: foeId, name: 'Frost Fang', namedAge: 212 } },
    };
    const said = echoOrigin(g.state, echo);
    expect(said).toContain('Your third life, Lin Yuan, left this: Frost Fang, named at 212');
    expect(said).toContain(`brought down ${foe} with Frost Fang`);
    expect(said).toContain('died of age at 240');
    expect(graveOrigin(g.state, { life: 3, name: 'Lin Yuan', regionId: 'r', realm: 2, stones: 0, items: [] })).toContain('Your third life, Lin Yuan, lies here.');
    expect(sealOrigin(g.state, 3)).toContain(`brought down ${foe}`);
  });

  it('a life whose record is gone says so, and still names who it was', () => {
    const g = game();
    const said = echoOrigin(g.state, { uid: 2, kind: 'line', life: 4, lifeName: 'Mei', met: false, disciple: { name: 'Hu Bao', grade: 'human', gender: 'male' } });
    expect(said).toContain('Your fourth life, Mei, left this: Hu Bao');
    expect(said).toContain('no longer kept');
  });
});
