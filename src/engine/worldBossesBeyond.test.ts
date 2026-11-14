import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { REALMS } from '../data/realms';
import { WORLD_BOSS_ASSAULT_SEC, WORLD_BOSSES } from '../data/worldBosses';
import { gearUp, newSimGame } from './balance/sim';
import { monsterDuelStats, simulateFight, type QuickHabit } from './systems/quickFight';
import { playerDuelStats, type DuelStats } from './systems/rivals';
import { bossForRealm } from './systems/worldBoss';

// World bosses past Dao Ancestor (roadmap stage 38, release 3), each with a habit a quick assault
// plays out (the owner's choice, 2026-11-14).

const DAO_ANCESTOR = 17;

describe('world bosses past Dao Ancestor', () => {
  it('leave no realm more than two above the boss it meets', () => {
    for (let r = DAO_ANCESTOR; r < REALMS.length; r++) expect(r - bossForRealm(r).realm, REALMS[r].name).toBeLessThanOrEqual(2);
  });

  it('each have a habit, and every spoil is a real item', () => {
    for (const b of WORLD_BOSSES) {
      if (b.realm > DAO_ANCESTOR) expect(b.habit, b.name).toBeDefined();
      for (const x of [...b.silver, ...b.gold]) expect(ITEMS[x.itemId], `${b.name}: ${x.itemId}`).toBeDefined();
    }
  });
});

const fighter = (o: Partial<DuelStats> = {}): DuelStats => ({
  realm: 20,
  maxHp: 10_000,
  attack: 300,
  accuracy: 1_000,
  evasion: 0,
  defense: { physical: 0, qi: 0, soul: 0 },
  attackIntervalSec: 1,
  critChance: 0,
  element: null,
  damageType: 'physical',
  ...o,
});

/** Thirty assaults with and without the habit: damage dealt and taken, summed. */
function measure(habit: QuickHabit, me: DuelStats, foe: DuelStats, foeHp = foe.maxHp) {
  const run = (h: QuickHabit | null) => {
    let dealt = 0;
    let taken = 0;
    for (let i = 0; i < 30; i++) {
      const r = simulateFight({ seed: 77 + i }, me, me.maxHp, foe, foeHp, 60, h);
      dealt += r.damageDealt;
      taken += r.damageTaken;
    }
    return { dealt, taken };
  };
  return { plain: run(null), habit: run(habit) };
}

describe('a habit in a quick assault', () => {
  it('the stone shell turns physical blows more than soul ones', () => {
    const foe = fighter({ maxHp: 1e9, attack: 1 });
    const physical = measure('stoneShell', fighter(), foe);
    const soul = measure('stoneShell', fighter({ damageType: 'soul' }), foe);
    expect(physical.habit.dealt).toBeLessThan(physical.plain.dealt);
    expect(physical.habit.dealt / physical.plain.dealt).toBeLessThan(soul.habit.dealt / soul.plain.dealt);
  });

  it('the venom tide wears you down as the fight goes on', () => {
    const r = measure('venomTide', fighter(), fighter({ maxHp: 1e9, attack: 1 }));
    expect(r.habit.taken).toBeGreaterThan(r.plain.taken + 10_000);
  });

  it('the last stand quickens it below a third of its vitality', () => {
    const me = fighter({ maxHp: 1e9, attack: 1 });
    const foe = fighter({ maxHp: 1e6, attack: 100 });
    const low = measure('lastStand', me, foe, foe.maxHp * 0.2);
    const high = measure('lastStand', me, foe, foe.maxHp);
    expect(low.habit.taken).toBeGreaterThan(low.plain.taken * 1.3);
    expect(high.habit.taken).toBeCloseTo(high.plain.taken, -1);
  });
});

describe('a share within reach (the owner’s choice of 2026-11-14)', () => {
  // Before, a cultivator of a boss's own realm dealt 0.1% of it an assault, down to 0.001% by the
  // Path Beyond: Bronze (1%) was out of reach past the first bosses. Now about 2%, at every realm.
  it.each(WORLD_BOSSES.map((b) => [b.name, b] as const))('%s gives a geared cultivator of its realm 1 to 4% an assault', (_, b) => {
    const g = newSimGame(7);
    g.state.player.realm = b.realm;
    g.state.player.stage = 4;
    gearUp(g, b.realm);
    const me = playerDuelStats(g);
    let dealt = 0;
    for (let i = 0; i < 40; i++) dealt += simulateFight({ seed: 900 + i }, me, me.maxHp, monsterDuelStats(b), b.hp, WORLD_BOSS_ASSAULT_SEC, b.habit ?? null).damageDealt;
    const share = dealt / 40 / b.hp;
    expect(share).toBeGreaterThan(0.01);
    expect(share).toBeLessThan(0.04);
  });
});
