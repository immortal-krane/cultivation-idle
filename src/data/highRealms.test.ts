import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS, monsterThreat } from './combat';
import { ITEMS } from './items';
import { LAST_OPEN_REALM, REALMS } from './realms';

// Monsters stopped at realm 4 while the ladder ran to seventeen: thirteen ranks with techniques,
// stat curves and tribulations, and nothing whatsoever to fight. These are the rules that keep
// that from happening again as the ladder moves.

const all = Object.values(MONSTERS);

describe('the ranks above Core Formation have something in them', () => {
  it('every realm on the ladder has enemies', () => {
    for (let realm = 0; realm <= LAST_OPEN_REALM; realm++) {
      const here = all.filter((m) => m.realm === realm);
      expect(here.length, `${REALMS[realm].name} (realm ${realm}) has no monsters`).toBeGreaterThan(0);
    }
  });

  it('gives every rank above Core Formation a place worth standing in, not two posters on a wall', () => {
    // "Not empty" was the first pass. A cultivator spends thirty hours or more on one stage up
    // here, and the early ranks carry seven to thirteen enemies apiece; two is not a world.
    for (let realm = 4; realm <= LAST_OPEN_REALM; realm++) {
      const here = all.filter((m) => m.realm === realm);
      expect(here.length, `${REALMS[realm].name} holds only ${here.length} monsters`).toBeGreaterThanOrEqual(6);
      const places = REGIONS.filter((r) => r.monsters.some((id) => MONSTERS[id]?.realm === realm));
      expect(places.length, `${REALMS[realm].name} happens in one place only`).toBeGreaterThan(1);
    }
  });

  it('never leaves a rank where every enemy is a boss', () => {
    // Nascent Soul had three monsters and all three were bosses, so the whole rank was "fight a
    // boss or do not fight". Ordinary enemies are what a rank is actually made of.
    for (let realm = 0; realm <= LAST_OPEN_REALM; realm++) {
      const ordinary = all.filter((m) => m.realm === realm && !m.boss);
      expect(ordinary.length, `every enemy at ${REALMS[realm].name} is a boss`).toBeGreaterThan(0);
    }
  });

  it('keeps the immortal world out of mortal loot tables, and the reverse', () => {
    for (const m of all) {
      const ids = m.loot.map((l) => l.itemId);
      if (m.realm < 9) {
        for (const id of ids) {
          expect(/immortal_jade|void_iron|dao_fragment/.test(id), `${m.name} is mortal and drops ${id}`).toBe(false);
        }
      }
    }
  });

  it('every realm has somewhere to fight them', () => {
    for (let realm = 0; realm <= LAST_OPEN_REALM; realm++) {
      const reachable = REGIONS.some((r) => r.monsters.some((id) => MONSTERS[id]?.realm === realm));
      expect(reachable, `${REALMS[realm].name} has monsters but no region lists them`).toBe(true);
    }
  });

  it('every region points at monsters that exist', () => {
    // A region naming a monster that is not in the roster is a region that crashes when entered.
    for (const region of REGIONS) {
      expect(region.monsters.length, `${region.name} is empty`).toBeGreaterThan(0);
      for (const id of region.monsters) {
        expect(MONSTERS[id], `${region.name} lists "${id}", which does not exist`).toBeTruthy();
      }
    }
  });

  it('every monster id and name is unique', () => {
    const ids = all.map((m) => m.id);
    expect(new Set(ids).size, 'duplicate monster ids').toBe(ids.length);
    const names = all.map((m) => m.name);
    const dupes = [...new Set(names.filter((n, i) => names.indexOf(n) !== i))];
    expect(dupes, 'duplicate monster names').toEqual([]);
  });

  it('every monster drops something that exists', () => {
    for (const m of all) {
      for (const entry of m.loot) {
        expect(ITEMS[entry.itemId], `${m.name} drops "${entry.itemId}", which is not an item`).toBeTruthy();
      }
    }
  });

  it('is a fight rather than a wall or a pushover, at every rank', () => {
    // Scaled from the player's own curve: a rank-appropriate enemy should be worth several of your
    // health bars without being unkillable, and should hit near your own attack rather than wildly
    // above it. Bosses are allowed to be much worse on both counts.
    for (const m of all.filter((x) => x.realm >= 5)) {
      const p = REALMS[m.realm].stats;
      const hp = m.hp / p.hp;
      const atk = m.attack / p.attack;
      if (m.boss) {
        expect(hp, `${m.name} is a boss with ${hp.toFixed(1)}x player hp`).toBeGreaterThan(8);
      } else {
        expect(hp, `${m.name} has ${hp.toFixed(1)}x player hp`).toBeGreaterThan(2);
        expect(hp, `${m.name} has ${hp.toFixed(1)}x player hp`).toBeLessThan(15);
        // As written, before every realm's beasts are brought up to Core Formation's bite together
        // (data/combat.ts, monsterThreat): no one beast written wildly above its fellows.
        const written = atk / monsterThreat(m.realm);
        expect(written, `${m.name} is written to hit for ${written.toFixed(1)}x player attack`).toBeLessThan(3);
      }
    }
  });

  it('pays enough to be worth the climb', () => {
    // Experience and stones that stopped growing would make the top of the ladder a grind against
    // numbers rather than a progression.
    const byRealm = (realm: number) => all.filter((m) => m.realm === realm && !m.boss);
    for (let realm = 6; realm <= LAST_OPEN_REALM; realm++) {
      const here = byRealm(realm);
      const below = byRealm(realm - 1);
      if (!here.length || !below.length) continue;
      const best = (list: typeof all) => Math.max(...list.map((m) => m.pathXp));
      expect(best(here), `realm ${realm} pays no better than realm ${realm - 1}`).toBeGreaterThan(best(below));
    }
  });

  it('the immortal world drops immortal things, not more fourth-tier cores', () => {
    for (const m of all.filter((x) => x.realm >= 12)) {
      const ids = m.loot.map((l) => l.itemId);
      expect(ids.some((id) => /beast_core_[6-8]|void_iron|dao_fragment/.test(id)), `${m.name} drops only ${ids.join(', ')}`).toBe(true);
    }
  });
});
