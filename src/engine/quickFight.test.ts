import { describe, expect, it } from 'vitest';
import type { DuelStats } from './systems/rivals';
import { fightOdds, simulateFight } from './systems/quickFight';
import { REALM_FIGHT_MAX_SEC } from '../data/secretRealms';

// The instant fights of secret realms and world boss assaults (systems/quickFight.ts).

const fighter = (o: Partial<DuelStats>): DuelStats => ({
  realm: 5,
  maxHp: 10_000,
  attack: 1_000,
  accuracy: 500,
  evasion: 200,
  defense: { physical: 10, qi: 10, soul: 10 },
  attackIntervalSec: 2,
  critChance: 0,
  element: null,
  damageType: 'physical',
  ...o,
});

describe('a quick fight', () => {
  it('a guardian you would beat without a scratch is a win, however long its vitality lasts', () => {
    // A player wrote in: an easy guardian on the Combat page showed 0% in its secret realm,
    // because the fight took longer than the realm's old three-minute limit.
    const me = fighter({});
    const guardian = fighter({ realm: 4, maxHp: 400_000, attack: 20, accuracy: 100 });
    expect(fightOdds(me, me.maxHp, guardian, REALM_FIGHT_MAX_SEC)).toBe(1);
    const r = simulateFight({ seed: 3 }, me, me.maxHp, guardian, guardian.maxHp, REALM_FIGHT_MAX_SEC);
    expect(r.won).toBe(true);
    expect(r.seconds).toBeGreaterThan(180);
  });

  it('one that would kill you is still a loss, and the clock still ends a fight that goes on too long', () => {
    const me = fighter({});
    expect(fightOdds(me, me.maxHp, fighter({ attack: 50_000, maxHp: 1e9 }), REALM_FIGHT_MAX_SEC)).toBe(0);
    const stalemate = simulateFight({ seed: 1 }, fighter({ attack: 1 }), 10_000, fighter({ attack: 1 }), 1e12, 60);
    expect(stalemate.won).toBe(false);
    expect(stalemate.seconds).toBe(60);
  });
});
