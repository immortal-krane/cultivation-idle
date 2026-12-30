// The common beasts of the last two lands take longer to fall and pay what they paid (the owner's yes to card c71, 29 December 2026;
// docs/world-plan/finish/LAST-LANDS-PROPOSAL.md has the measurement).
import { describe, expect, it } from 'vitest';
import { landKillWorth } from '../engine/systems/wilds';
import { MONSTERS, monsterThreat, REGIONS } from './combat';
import { terrorId } from './terrors';

/** Vitality, bite before the realm's own share, path experience, stones: the last three as they were before the change. */
const EIGHT: Record<string, { hp: number; bite: number; xp: number; stones: [number, number] }> = {
  cloudCrane: { hp: 57_375, bite: 1.15, xp: 6_885, stones: [1_275, 2_338] },
  snowLeopard: { hp: 64_125, bite: 1.1, xp: 7_695, stones: [1_425, 2_613] },
  cliffApe: { hp: 140_400, bite: 1, xp: 8_100, stones: [1_500, 2_750] },
  failedAscendant: { hp: 80_325, bite: 1.1, xp: 6_885, stones: [1_275, 2_338] },
  ancientTusker: { hp: 136_080, bite: 1, xp: 7_290, stones: [1_350, 2_475] },
  canopyWeaver: { hp: 94_500, bite: 1.05, xp: 8_100, stones: [1_500, 2_750] },
  shadowTiger: { hp: 60_750, bite: 1.15, xp: 7_290, stones: [1_350, 2_475] },
  walkingElder: { hp: 135_135, bite: 0.9, xp: 8_910, stones: [1_650, 3_025] },
};

describe('the common beasts of the last two lands', () => {
  it('have the vitality the owner said yes to, all eight and no other', () => {
    const commons = ['cloudpiercer', 'southernWilds'].flatMap((l) => REGIONS.find((r) => r.id === l)!.monsters.filter((id) => !MONSTERS[id].boss));
    expect([...commons].sort()).toEqual(Object.keys(EIGHT).sort());
    for (const [id, was] of Object.entries(EIGHT)) expect(MONSTERS[id].hp, id).toBe(was.hp);
    // Those they are modelled on stay as they are.
    expect(['ashMonk', 'cloisterSerpent', 'kneelingStatue', 'gateLionOfStone'].map((id) => MONSTERS[id].hp)).toEqual([54_000, 54_000, 70_200, 75_600]);
  });

  it('bite as they did and pay as they did for a kill', () => {
    for (const [id, was] of Object.entries(EIGHT)) {
      const m = MONSTERS[id];
      expect(m.attack, id).toBe(Math.round(Math.round(480 * was.bite) * monsterThreat(4)));
      expect(m.pathXp, id).toBe(was.xp);
      expect(m.spiritStones, id).toEqual(was.stones);
      expect(m.loot.find((l) => l.itemId === 'beast_core_4')?.chance, id).toBe(id === 'cloudCrane' ? 0.4 : 0.45);
    }
  });

  it('leave the kings, the terrors and all that is paid by a kill where they were', () => {
    expect([MONSTERS.stairGatekeeper.hp, MONSTERS.whiteStag.hp]).toEqual([180_000, 400_000]);
    expect([MONSTERS[terrorId('cloudpiercer')].hp, MONSTERS[terrorId('southernWilds')].hp]).toEqual([720_000, 1_600_000]);
    // Requests, orders, caches, finds and a hero's requests are all reckoned from this one figure.
    expect(landKillWorth('cloudpiercer')).toBeCloseTo(1_939.25);
    expect(landKillWorth('southernWilds')).toBeCloseTo(2_071.875);
  });
});
