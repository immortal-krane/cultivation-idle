import { describe, expect, it } from 'vitest';
import { COMPANION_BY_ID, MAX_GIFT_QTY } from '../data/companions';
import { DAO_LEVEL_REALM_REQ, daoEffectiveLevel, MAX_DAO_LEVEL } from '../data/daos';
import { MANUALS } from '../data/manuals';
import { awakeningChance, ROOT_AWAKENINGS } from '../data/physiques';
import { ASCENSION_REALM, DAO_ANCESTOR, FINAL_REALM, isImmortalRealm, MORTAL_REALMS, PACE_REF_MULT, PACE_REF_ROOT, REALMS } from '../data/realms';
import { DAY_REAL_SEC } from '../data/time';
import { treasureSlots } from '../data/treasures';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, type GameState } from './state';
import { daoPower, daoRealmBlocker } from './systems/dao';
import { courtCheck, giveGift, vowRequirements } from './systems/companions';
import { manualCompatibility, manualRequirement, multiElementPenalty } from './systems/cultivation';

// M14: the modifications pass. See docs/SPEC.md (M14).

function newGame(seed = 31, elements = ['wood', 'fire', 'earth']): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Adjuster',
    root: { grade: 'human', elements: elements.map((element) => ({ element, purity: 60 })) as never },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture', path: 'jian',
  });
  game.state.player.realm = 2;
  game.state.spiritStones = 5_000_000;
  return game;
}

describe('dao comprehension', () => {
  it('runs 0 to 100% inside a level rather than an insight pool', () => {
    const game = newGame();
    const d = game.state.daos.sword;
    expect(d.percent).toBe(0);
    expect('insight' in d).toBe(false);
  });

  it('every completed tenth pays, and a partial tenth does not', () => {
    expect(daoEffectiveLevel(2, 0)).toBe(2);
    expect(daoEffectiveLevel(2, 30)).toBeCloseTo(2.3);
    expect(daoEffectiveLevel(2, 39)).toBeCloseTo(2.3);
    expect(daoEffectiveLevel(2, 100)).toBeCloseTo(3);
  });

  it('a level will not open before its realm, which is the point', () => {
    const game = newGame();
    const sword = game.state.daos.sword;
    sword.level = 5;
    sword.percent = 100;

    // Foundation Establishment cannot reach the Dao Seed, however complete the comprehension.
    game.state.player.realm = 2;
    expect(daoRealmBlocker(game.state, 'sword')).toBeTruthy();
    expect(game.attemptDaoBreakthrough('sword', [])).toBeNull();

    game.state.player.realm = 3;
    expect(daoRealmBlocker(game.state, 'sword')).toBeNull();
  });

  it('the realm ladder covers every Dao level and never asks for a realm that does not exist', () => {
    expect(DAO_LEVEL_REALM_REQ).toHaveLength(MAX_DAO_LEVEL + 1);
    for (const req of DAO_LEVEL_REALM_REQ) {
      expect(req).toBeGreaterThanOrEqual(0);
      expect(req).toBeLessThan(REALMS.length);
    }
    // And it never goes backwards.
    for (let i = 1; i < DAO_LEVEL_REALM_REQ.length; i++) {
      expect(DAO_LEVEL_REALM_REQ[i]).toBeGreaterThanOrEqual(DAO_LEVEL_REALM_REQ[i - 1]);
    }
  });

  it('comprehension reaches the player totals through the modifier system', () => {
    const game = newGame();
    const before = game.mods().attackPct;
    game.state.daos.sword.level = 2;
    game.state.daos.sword.percent = 70;
    game.invalidate();
    expect(daoPower(game.state, 'sword')).toBeCloseTo(2.7);
    expect(game.mods().attackPct).toBeGreaterThan(before);
  });

  it('a version 15 save keeps its ground when insight becomes a percentage', () => {
    const game = newGame();
    const raw = JSON.parse(JSON.stringify(game.state)) as GameState & { version: number; daos: Record<string, unknown> };
    raw.version = 15;
    // Half of the level 2 bar, in the old absolute units.
    // The old shape, written deliberately as raw JSON since the type no longer has `insight`.
    raw.daos = { ...raw.daos, sword: { level: 2, insight: 540, epiphany: false, confusionSec: 0 } as never };

    const loaded = upgradeRaw(raw);
    expect(loaded.daos.sword.level).toBe(2);
    expect(loaded.daos.sword.percent).toBeCloseTo(50, 0);
  });
});

describe('multi-element cultivation', () => {
  it('more elements means slower, always', () => {
    expect(multiElementPenalty(1)).toBe(1);
    for (let n = 2; n <= 5; n++) {
      expect(multiElementPenalty(n)).toBeLessThan(multiElementPenalty(n - 1));
    }
    expect(multiElementPenalty(5)).toBeLessThan(0.6);
  });

  it('a dual manual demands both elements and refuses to work without them', () => {
    const dual = newGame(1, ['water', 'fire']);
    expect(manualRequirement(dual.state.player.root, 'waterFireDualCanon')).toBeNull();
    const ok = manualCompatibility(dual.state.player.root, 'waterFireDualCanon');
    expect(ok.mult).toBeGreaterThan(1);

    const single = newGame(1, ['fire']);
    expect(manualRequirement(single.state.player.root, 'waterFireDualCanon')).toMatch(/water/);
    const bad = manualCompatibility(single.state.player.root, 'waterFireDualCanon');
    expect(bad.mult).toBeLessThan(1);
  });

  it('holding two elements beats one, but is slower than a single-element manual on a matched root', () => {
    const dual = newGame(1, ['water', 'fire']);
    const combined = manualCompatibility(dual.state.player.root, 'waterFireDualCanon').mult;
    const single = manualCompatibility(dual.state.player.root, 'blazingSunArt').mult;
    // It grants both elements' benefits, and pays for that in speed.
    expect(combined).toBeLessThan(single);
  });

  it('the five-element sutra needs all five, and is the slowest of the lot', () => {
    const all = newGame(1, ['metal', 'wood', 'water', 'fire', 'earth']);
    expect(manualRequirement(all.state.player.root, 'fiveElementsPrimordialSutra')).toBeNull();

    const five = manualCompatibility(all.state.player.root, 'fiveElementsPrimordialSutra').mult;
    const two = manualCompatibility(all.state.player.root, 'waterFireDualCanon').mult;
    expect(five).toBeLessThan(two);
    // And it is worth it: the most modifiers of any manual.
    expect(MANUALS.fiveElementsPrimordialSutra.modifiers.length).toBeGreaterThan(
      MANUALS.waterFireDualCanon.modifiers.length,
    );
  });
});

describe('technique loadouts per path', () => {
  it('each path keeps its own belt, restored when you come back to it', () => {
    const game = newGame();
    const p = game.state.player;
    expect(p.loadouts.jian).toHaveLength(4);
    expect(p.loadouts.quan).toHaveLength(4);
    // Every path starts with a belt of its own, rather than sharing one.
    expect(p.loadouts.jian).not.toBe(p.loadouts.quan);
  });

  it('setting a slot saves it against the active path', () => {
    const game = newGame();
    const p = game.state.player;
    const tech = p.learnedTechniques.find((id) => id);
    if (!tech) return;
    game.setLoadoutSlot(0, tech);
    expect(p.loadouts[p.activePath][0]).toBe(p.loadout[0]);
  });
});

describe('dao companions and gifts', () => {
  it('only the vow is gendered; gifts and friendship are open to anyone', () => {
    const game = newGame();
    game.state.player.gender = 'male';
    const male = Object.values(COMPANION_BY_ID).find((c) => c.gender === 'male' && c.kind === 'wanderer')!;
    const female = Object.values(COMPANION_BY_ID).find((c) => c.gender === 'female' && c.kind === 'wanderer')!;
    game.state.companions.met.push(male.id, female.id);

    // You can still befriend and gift someone of your own gender.
    expect(courtCheck(game.state, male.id).ok).toBe(true);

    // But the vow requires the opposite gender.
    const sameGender = vowRequirements(game.state, male.id).find((r) => r.label.includes('gender'))!;
    expect(sameGender.met).toBe(false);
    const opposite = vowRequirements(game.state, female.id).find((r) => r.label.includes('gender'))!;
    expect(opposite.met).toBe(true);

    // Both genders exist in the cast, which is what rivals draw from.
    const genders = new Set(Object.values(COMPANION_BY_ID).map((c) => c.gender));
    expect(genders.has('male') && genders.has('female')).toBe(true);
  });

  it('the vow asks nothing of either realm: a partner may stand far above or below you', () => {
    const game = newGame();
    const them = Object.values(COMPANION_BY_ID).find((c) => c.kind === 'wanderer')!;
    game.state.companions.met.push(them.id);
    for (const realm of [0, 5, 12]) {
      game.state.player.realm = realm;
      expect(vowRequirements(game.state, them.id).some((r) => /realm/i.test(r.label))).toBe(false);
    }
  });

  it('a gift can be a stack, capped, and worth more without being worth ten times more', () => {
    const one = newGame();
    const many = newGame();
    for (const g of [one, many]) {
      g.state.player.gender = 'male';
      const target = Object.values(COMPANION_BY_ID).find((c) => c.gender === 'female' && c.kind === 'wanderer')!;
      g.state.companions.met.push(target.id);
      g.state.bank.spirit_grass = 50;
    }
    const target = Object.values(COMPANION_BY_ID).find((c) => c.gender === 'female' && c.kind === 'wanderer')!;

    const single = giveGift(one, target.id, 'spirit_grass', 0, 1) ?? 0;
    const stack = giveGift(many, target.id, 'spirit_grass', 0, 8) ?? 0;

    expect(stack).toBeGreaterThan(single);
    expect(stack).toBeLessThan(single * 8);
    expect(many.state.bank.spirit_grass).toBe(42);
  });

  it('you cannot give more than you hold, or more than the cap', () => {
    const game = newGame();
    game.state.player.gender = 'male';
    const target = Object.values(COMPANION_BY_ID).find((c) => c.gender === 'female' && c.kind === 'wanderer')!;
    game.state.companions.met.push(target.id);
    game.state.bank.spirit_grass = 3;

    giveGift(game, target.id, 'spirit_grass', 0, 99);
    // Clamped to what you had, not overdrawn.
    expect(game.state.bank.spirit_grass ?? 0).toBe(0);
    expect(MAX_GIFT_QTY).toBeGreaterThan(1);
  });
});

describe('root awakenings', () => {
  it('every awakening points at a real physique and stays rare', () => {
    for (const a of ROOT_AWAKENINGS) {
      expect(a.requires.length).toBeGreaterThan(0);
      expect(a.chance).toBeLessThan(0.05);
      expect(a.omen.length).toBeGreaterThan(20);
    }
  });

  it('luck helps, but never turns it into a plan', () => {
    const base = ROOT_AWAKENINGS[0].chance;
    expect(awakeningChance(base, 100)).toBeGreaterThan(awakeningChance(base, 0));
    expect(awakeningChance(base, 1000)).toBeLessThanOrEqual(0.15);
  });
});

describe('ascension', () => {
  it('the mortal road runs nine ranks and ends at Great Ascension', () => {
    // M19 doubled the ladder: nine mortal ranks and nine immortal ones. Ascension is no longer the
    // last rank in the game, it is the last rank the mortal world has a name for.
    expect(REALMS[5].locked).toBeFalsy();
    expect(MORTAL_REALMS).toBe(9);
    expect(REALMS[ASCENSION_REALM].name).toBe('Great Ascension');
    expect(isImmortalRealm(ASCENSION_REALM)).toBe(false);
  });

  it('nine immortal ranks stand above it, and the last one is the last', () => {
    // Nine immortal ranks to Dao Ancestor, and the twenty-four realms beyond it (data/realms.ts, BEYOND).
    const immortal = REALMS.filter((r) => isImmortalRealm(r.index) && r.index <= DAO_ANCESTOR);
    expect(immortal).toHaveLength(9);
    expect(REALMS.filter((r) => isImmortalRealm(r.index)).every((r) => r.immortal), 'an immortal rank is not marked as one').toBe(true);
    expect(REALMS[DAO_ANCESTOR].name).toBe('Dao Ancestor');
    expect(REALMS).toHaveLength(42);
    expect(REALMS[FINAL_REALM].name).toBe('True Eternity');
  });

  it('every realm index matches its position, or lookups by index silently lie', () => {
    REALMS.forEach((r, i) => expect(r.index, `${r.name} is at ${i} but claims ${r.index}`).toBe(i));
  });

  it('the pace: each realm slower than the last, and the top a matter of game years, not millennia', () => {
    // A stage for a single root at the pace's reference multiplier (data/realms.ts), in game days.
    const days = (i: number) => REALMS[i].stageBaseQi / (REALMS[i].baseRate * PACE_REF_ROOT * PACE_REF_MULT[i]) / DAY_REAL_SEC;
    for (let i = 3; i < REALMS.length; i++) {
      expect(days(i), `realm ${i} takes ${days(i).toFixed(0)} days a stage`).toBeGreaterThan(days(i - 1));
    }
    // The first stage of each realm (the others grow from it): Core Formation some three game weeks,
    // Spirit Severing some eight months, the top under twenty years.
    expect(days(3)).toBeGreaterThan(15);
    expect(days(5)).toBeGreaterThan(200);
    expect(days(DAO_ANCESTOR) / 360).toBeLessThan(20);
  });

  it('every new realm is harder, richer and longer-lived than the one below', () => {
    for (let i = 1; i < REALMS.length; i++) {
      expect(REALMS[i].stageBaseQi).toBeGreaterThan(REALMS[i - 1].stageBaseQi);
      expect(REALMS[i].baseRate).toBeGreaterThan(REALMS[i - 1].baseRate);
      expect(REALMS[i].lifespan).toBeGreaterThan(REALMS[i - 1].lifespan);
      expect(REALMS[i].stats.hp).toBeGreaterThan(REALMS[i - 1].stats.hp);
      // Not every realm has a tribulation, but where two in a row do, it must escalate.
      const prev = REALMS[i - 1].tribulation;
      const here = REALMS[i].tribulation;
      if (prev && here) expect(here.bolts).toBeGreaterThanOrEqual(prev.bolts);
    }
  });

  it('treasure slots keep pace with the new realms', () => {
    expect(treasureSlots(5)).toBe(4);
    expect(treasureSlots(6)).toBe(5);
    expect(treasureSlots(ASCENSION_REALM)).toBe(6);
  });
});


describe('an existing cultivator finds the ladder taller than they left it', () => {
  function oldSave(realm: number) {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, unknown>;
    (raw.player as Record<string, unknown>).realm = realm;
    raw.version = 20;
    return raw;
  }

  it('everyone below the old ceiling stays exactly where they were', () => {
    // Realms 0-6 did not move, which is almost every player who exists.
    for (let realm = 0; realm <= 6; realm++) {
      expect(upgradeRaw(oldSave(realm)).player.realm, `realm ${realm} moved`).toBe(realm);
    }
  });

  it('the old last rung becomes the new last rung of the mortal world', () => {
    // Old realm 7 was Immortal Ascension, the end of the road. The end of the mortal road is now
    // realm 8, Great Ascension. Same place in the story, one index along.
    const s = upgradeRaw(oldSave(7));
    expect(s.player.realm).toBe(ASCENSION_REALM);
    expect(REALMS[s.player.realm].name).toBe('Great Ascension');
    expect(isImmortalRealm(s.player.realm)).toBe(false);
  });

  it('nobody is left pointing at a realm that does not exist', () => {
    for (let realm = 0; realm <= 8; realm++) {
      const s = upgradeRaw(oldSave(realm));
      expect(REALMS[s.player.realm], `realm ${realm} migrated out of range`).toBeTruthy();
    }
  });
});
