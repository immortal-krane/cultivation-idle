import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { HUNTED_FROM_REALM, VOW_BY_ID } from '../data/legacy';
import { newSimGame } from './balance/sim';
import { blowFrom } from './systems/combat';
import { HUNT_PIP, tickJealousy } from './systems/jealousy';

// A harder life by choice (roadmap stages 53 and 57): the Vow of the Hunted Life.

describe('the Vow of the Hunted Life', () => {
  it('pays like the other hard vows and turns breakthroughs harder, drops richer', () => {
    const v = VOW_BY_ID.huntedLife!;
    expect(v.imprintPct).toBe(50);
    expect(v.modifiers).toContainEqual({ key: 'breakthroughChance', value: -10 });
    expect(v.modifiers).toContainEqual({ key: 'lootChancePct', value: 25 });
  });

  it('makes foes strike harder, over many seeds', () => {
    const m = MONSTERS.spiritRabbit ?? Object.values(MONSTERS)[0]!;
    let plain = 0;
    let hunted = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const a = newSimGame(seed);
      const b = newSimGame(seed);
      b.state.legacy.vow = 'huntedLife';
      for (let i = 0; i < 20; i++) {
        plain += blowFrom(a, m).amount;
        hunted += blowFrom(b, m).amount;
      }
    }
    expect(hunted).toBeGreaterThan(plain * 1.1);
  });

  it('brings heaven\'s hunters from Foundation, and not before or without the vow', () => {
    const g = newSimGame(7);
    g.state.legacy.vow = 'huntedLife';
    g.state.player.realm = HUNTED_FROM_REALM - 1;
    tickJealousy(g, 1);
    expect(g.state.heaven?.jealousy ?? 0).toBe(0);
    g.state.player.realm = HUNTED_FROM_REALM;
    tickJealousy(g, 1);
    expect(g.state.heaven!.jealousy).toBe(HUNT_PIP);
    expect(g.state.heaven!.huntDueSec).toBeGreaterThanOrEqual(0);

    const plain = newSimGame(7);
    plain.state.player.realm = HUNTED_FROM_REALM;
    tickJealousy(plain, 1);
    expect(plain.state.heaven?.jealousy ?? 0).toBe(0);
  });
});
