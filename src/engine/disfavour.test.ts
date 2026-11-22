import { describe, expect, it } from 'vitest';
import { RANKED_BY_ID, isHeavenJealous } from '../data/physiqueRanks';
import { REALMS } from '../data/realms';
import { newSimGame } from './balance/sim';
import { disfavourSteps, disfavourWord, heavenFavour, MAX_STEPS, overcomeDisfavour, OVERCOME_DAO_HEART, stepBolts } from './systems/disfavour';
import { heartDemonParts, tribulationNeeds } from './systems/tribulation';

// The heavens' disfavour (roadmap stage 52, Release 2): named steps before every storm.

const CORE = REALMS.findIndex((r) => r.tribulation && !r.tribulation.heartDemon);

function game() {
  const g = newSimGame(1);
  const s = g.state;
  s.player.root = { grade: 'human', elements: [{ element: 'fire', purity: 60 }, { element: 'water', purity: 60 }, { element: 'wood', purity: 60 }] } as never;
  s.player.physique = null;
  s.player.karma = 0;
  return g;
}

describe("the heavens' disfavour", () => {
  it('takes no step against an ordinary cultivator', () => {
    expect(disfavourSteps(game().state)).toEqual([]);
  });

  it('counts dark karma, a rare root and a heaven-jealous body, each named, four at most', () => {
    const g = game();
    const s = g.state;
    s.player.karma = -60;
    expect(disfavourSteps(s).map((x) => x.reason)).toEqual(['Karma -60']);
    s.player.karma = -95;
    s.player.root = { grade: 'heavenly', elements: [{ element: 'fire', purity: 90 }] } as never;
    expect(disfavourSteps(s)).toHaveLength(3);
    s.player.physique = 'heavenSpeakingBody';
    const steps = disfavourSteps(s);
    expect(steps).toHaveLength(MAX_STEPS);
    expect(steps[3].name).toBe('Talents that affront heaven');
    expect(steps[3].reason).toContain('Heaven-Speaking Body');
  });

  it('marks the Chaos and Transcendent bodies, and the Heaven-Speaking Body, as heaven-jealous', () => {
    expect(isHeavenJealous(RANKED_BY_ID.heavenSpeakingBody)).toBe(true);
    expect(isHeavenJealous(RANKED_BY_ID.primordialChaos)).toBe(true);
    expect(isHeavenJealous(RANKED_BY_ID.nineYangBody)).toBe(false);
  });

  it('adds bolts to the storm for each step', () => {
    const g = game();
    const s = g.state;
    s.player.realm = CORE - 1;
    const plain = tribulationNeeds(g, CORE).bolts;
    s.player.root = { grade: 'variant', elements: [{ element: 'lightning', purity: 90 }] } as never;
    g.invalidate();
    expect(tribulationNeeds(g, CORE).bolts).toBe(plain + stepBolts(plain, 1));
  });

  it('feeds the heart demon past the second step', () => {
    const g = game();
    const s = g.state;
    s.player.karma = -95;
    s.player.root = { grade: 'heavenly', elements: [{ element: 'fire', purity: 90 }] } as never;
    expect(heartDemonParts(s, 0).demon.some((x) => x.label === 'The heavens’ disfavour')).toBe(true);
    s.player.karma = -60;
    expect(heartDemonParts(s, 0).demon.some((x) => x.label === 'The heavens’ disfavour')).toBe(false);
  });

  it('looks kindly on a good name', () => {
    const g = game();
    g.state.player.karma = 95;
    expect(heavenFavour(g.state)).toBeCloseTo(0.2);
    expect(disfavourWord(95)).toBe('bolts 20% weaker');
    expect(disfavourWord(-55)).toBe("1 step of heaven's disfavour");
  });

  it('steadies the Dao Heart of one who stands through it, once a realm', () => {
    const g = game();
    const s = g.state;
    s.player.daoHeart = 50;
    overcomeDisfavour(g, CORE, 2);
    expect(s.player.daoHeart).toBe(50 + 2 * OVERCOME_DAO_HEART);
    overcomeDisfavour(g, CORE, 2);
    expect(s.player.daoHeart).toBe(50 + 2 * OVERCOME_DAO_HEART);
  });
});
