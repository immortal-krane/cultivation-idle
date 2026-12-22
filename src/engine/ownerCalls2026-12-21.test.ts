import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { ABILITY_LEVEL, PAINTING_SEC } from '../data/daoAbilities';
import { CROPS } from '../data/farming';
import { CROP_KIND } from '../data/garden';
import { ITEMS } from '../data/items';
import { TEACH_PERCENT_COST, TEACH_PERCENT_RETURN } from '../data/lineage';
import { SECRET_REALMS, sealItemId } from '../data/secretRealms';
import { DAY_REAL_SEC } from '../data/time';
import { devourWorth, IMMORTAL_RANKED, RANKED_TREASURES, WEAK_DEVOUR_WORTH } from '../data/treasures';
import type { RootGrade } from '../data/types';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { upgradeRaw } from './save';
import { addItem } from './systems/inventory';
import { enterSecretRealm, enterWithSeal, entryRequirements, realmSchedule, sealBlocker } from './systems/secretRealm';
import { enterSeclusion, seclusionBlocker } from './systems/seclusion';
import { lessonCostLine } from './systems/lineage';

// The owner's five calls of 2026-12-21, each as the player meets it.

function withPupil(grade: RootGrade, progress = 0): Game {
  const g = newSimGame(7);
  g.state.player.realm = 8;
  g.state.lineage.disciples = [{ uid: 1, name: 'Wen', gender: 'female', grade, realm: 1, progress, taughtCount: 0, takenAt: 0, background: 'x', closeness: 0, read: 0, choice: null, timeDate: null }];
  g.state.daos.sword = { ...g.state.daos.sword, level: 5, percent: 90 };
  g.invalidate();
  return g;
}

/** Teach until they break through; how much comprehension it left you with against where you began. */
function teachThrough(g: Game): number {
  const dao = g.state.daos.sword;
  const before = dao.percent + (dao.banked ?? 0);
  const realm = g.state.lineage.disciples[0].realm;
  for (let i = 0; i < 12 && g.state.lineage.disciples[0].realm === realm; i++) g.teachDisciple(1);
  expect(g.state.lineage.disciples[0].realm).toBe(realm + 1);
  return dao.percent + (dao.banked ?? 0) - before;
}

describe('teaching a disciple', () => {
  it('leaves you a little ahead once they break through, whatever their root', () => {
    for (const grade of ['pseudo', 'mixed', 'human', 'earth', 'variant', 'heavenly'] as const) {
      const g = withPupil(grade);
      const gain = teachThrough(g);
      expect(gain, grade).toBeGreaterThan(0);
      // A small gain: lessons take no time, so a large one would stand in for hours of contemplation.
      expect(gain, grade).toBeLessThanOrEqual(6);
      expect(g.state.lineage.disciples[0].given).toBe(0);
    }
  });

  it('pays the least return for one lesson, so progress from elsewhere is not paid back as lessons', () => {
    expect(teachThrough(withPupil('human', 0.95))).toBeCloseTo(TEACH_PERCENT_RETURN - TEACH_PERCENT_COST, 5);
  });

  it('says beside the button what it costs and gives back', () => {
    expect(lessonCostLine(withPupil('human').state)).toMatch(/spends 6% .* get back all their lessons spent and 3% more, never less than 18%/);
  });

  it('counts the lessons an older save already spent on a disciple partway there', () => {
    const g = withPupil('human', 0.54);
    g.state.lineage.disciples[0].taughtCount = 3;
    const raw = JSON.parse(JSON.stringify(g.state));
    raw.version = 168;
    expect(upgradeRaw(raw).lineage.disciples[0].given).toBe(18);
  });
});

describe('the top of the treasure Rankings', () => {
  it('weak food stops one place below it, and good food still climbs', () => {
    for (const [list, top] of [[RANKED_TREASURES, 4], [IMMORTAL_RANKED, 2]] as const) {
      const at = (r: number) => list.find((t) => t.rank === r)!;
      const weak = list[list.length - 1];
      expect(devourWorth(at(top + 1), weak)).toBe(0);
      expect(devourWorth(at(top + 2), weak)).toBe(WEAK_DEVOUR_WORTH);
      expect(devourWorth(at(top + 1), at(top + 1))).toBeGreaterThan(0);
    }
  });
});

describe('the painted beast', () => {
  it('stands beside you for half the day, not all of it', () => {
    expect(PAINTING_SEC).toBe(DAY_REAL_SEC / 2);
    const g = newSimGame(7);
    const s = g.state;
    s.player.realm = 6;
    s.daos.painting = { ...s.daos.painting, level: ABILITY_LEVEL };
    s.legacy.daoBuild.combat = ['painting'];
    const beast = MONSTERS.spiritRabbit;
    s.daoPowers.painted = beast.id;
    s.player.hp = 1e12;
    g.invalidate();
    g.startCombat('azureFoothills', beast.id);
    let beside = 0;
    for (let i = 0; i < DAY_REAL_SEC * 2; i++) {
      g.simulate(1, 1);
      if (s.daoPowers.paintSec > 0) beside++;
    }
    expect(beside).toBeGreaterThan(DAY_REAL_SEC * 0.5);
    expect(beside).toBeLessThan(DAY_REAL_SEC * 1.3);
  });
});

describe('flowers in the garden', () => {
  it('each has a rare find for Spirit Spring Silt to double, worth a small part of the harvest', () => {
    const flowers = CROPS.filter((c) => CROP_KIND[c.id] === 'flower');
    expect(flowers.length).toBeGreaterThan(0);
    for (const c of flowers) {
      expect(c.bonus, c.id).toBeDefined();
      const harvest = (ITEMS[c.harvest].sellPrice * (c.yield[0] + c.yield[1])) / 2;
      expect(ITEMS[c.bonus!.itemId].sellPrice, c.id).toBeGreaterThan(ITEMS[c.harvest].sellPrice);
      expect((ITEMS[c.bonus!.itemId].sellPrice * c.bonus!.chance) / harvest, c.id).toBeLessThan(0.08);
    }
  });
});

describe('seclusion and secret realms', () => {
  const realm = SECRET_REALMS.find((d) => !d.festival)!;
  const now = realmSchedule(realm, 1_800_000_000_000).opensAt + 1000;
  const ready = (): Game => {
    const g = newSimGame(7);
    g.state.player.realm = realm.minRealm;
    g.state.player.hp = 1e12;
    g.invalidate();
    return g;
  };

  it('no realm opens from behind the sealed door, by its hour or by its seal, and the page says why', () => {
    const g = ready();
    addItem(g.state, sealItemId(realm.id), 1);
    expect(entryRequirements(g, realm, now).every((r) => r.met)).toBe(true);
    expect(sealBlocker(g, realm, now)).toBeNull();
    g.state.seclusion.termId = 'short';
    expect(entryRequirements(g, realm, now).filter((r) => !r.met).map((r) => r.label)).toEqual(['Out of seclusion']);
    expect(sealBlocker(g, realm, now)).toMatch(/seclusion/);
    expect(enterSecretRealm(g, realm.id, now)).toBe(false);
    expect(enterWithSeal(g, realm.id, now)).toBe(false);
    expect(g.state.secretRealms.run).toBeNull();
    // The opening is not spent by the refusal.
    g.state.seclusion.termId = null;
    expect(enterSecretRealm(g, realm.id, now)).toBe(true);
  });

  it('the door cannot be sealed from inside a realm', () => {
    const g = ready();
    expect(enterSecretRealm(g, realm.id, now)).toBe(true);
    g.state.player.realm = 6;
    expect(seclusionBlocker(g.state, g, 'short')).toMatch(/secret realm/);
    expect(enterSeclusion(g, 'short')).toBe(false);
  });
});
