import { describe, expect, it } from 'vitest';
import { REALMS, stageRequirement } from '../data/realms';
import { gearUp, newSimGame } from './balance/sim';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { finishStorm, stormBolt } from './systems/cultivation';
import { ARRAY_CUT, ARRAY_DISC, ARRAY_RADIUS, beginStorm, COMPANION_SAVE_BELOW, GRAZE, plantArray, plantBlocker, raiseTreasure, TREASURE_TAKES } from './systems/tribulation';
import { playerStats } from './stats';

// The tribulation faced in person (Roadmap stage 2, systems/tribulation.ts). The owner's three
// answers, held here: stepping out from under a bolt makes it a graze, 40% weaker; once a storm your
// Dao companion takes whole the bolt that would break you; and nobody escapes heaven by leaving.

const coreFormation = REALMS.findIndex((r) => r.name === 'Core Formation');

/** A cultivator at the peak before a tribulation, geared for it, with the storm gathered overhead. */
function underStorm(seed = 5, target = coreFormation): Game {
  const game = newSimGame(seed);
  const s = game.state;
  s.player.realm = target - 1;
  s.player.stage = REALMS[target - 1].stageNames.length - 1;
  s.player.cultivation = stageRequirement(target - 1, s.player.stage);
  gearUp(game, target - 1);
  game.invalidate();
  s.player.hp = playerStats(s, game.mods()).maxHp;
  beginStorm(game, target, 0.8);
  return game;
}

describe('a storm faced in person', () => {
  it('gathers without striking, and is kept in the save', () => {
    const game = underStorm();
    expect(game.state.storm?.bolt).toBe(0);
    expect(game.state.storm?.bolts).toEqual([]);
    expect(JSON.parse(serialize(game.state)).storm.target).toBe(coreFormation);
  });

  it('hits a bolt you stay under in full, and grazes one you step out from', () => {
    const hit = underStorm(9);
    const grazed = underStorm(9);
    for (const g of [hit, grazed]) g.state.bank.lightning_warding_talisman = 0;
    const a = stormBolt(hit, false)!.bolt.damage;
    const b = stormBolt(grazed, true)!.bolt.damage;
    expect(b / a).toBeCloseTo(1 - GRAZE, 1);
  });

  it('comes through into the new realm, every bolt struck in its turn', () => {
    const game = underStorm();
    game.state.bank.lightning_warding_talisman = 999;
    const bolts = REALMS[coreFormation].tribulation!.bolts;
    let last = null;
    for (let i = 0; i < bolts && game.state.storm; i++) last = stormBolt(game, true);
    expect(last?.report?.inPerson).toBe(true);
    expect(game.state.storm).toBeNull();
    if (last?.report?.success) expect(game.state.player.realm).toBe(coreFormation);
    else expect(game.state.player.realm).toBe(coreFormation - 1);
  });

  it('falls, base shattered, when a bolt takes the last of you', () => {
    const game = underStorm();
    game.state.bank.lightning_warding_talisman = 0;
    game.state.autoHeal = { itemId: null, thresholdPct: 50, heldDay: -1 };
    game.state.storm!.hp = 1;
    const strike = stormBolt(game, false)!;
    expect(strike.report?.success).toBe(false);
    expect(game.state.storm).toBeNull();
    expect(game.state.player.realm).toBe(coreFormation - 1);
    expect(game.state.player.hp).toBe(1);
  });
});

describe('your Dao companion in the storm', () => {
  it('takes whole, once, the bolt that would leave you below a quarter of your vitality', () => {
    const game = underStorm();
    const s = game.state;
    s.companions.partner = s.companions.partner ?? 'suMeiyue';
    s.bank.lightning_warding_talisman = 0;
    const max = playerStats(s, game.mods()).maxHp;
    s.storm!.hp = max * COMPANION_SAVE_BELOW * 0.5;
    s.player.hp = s.storm!.hp;
    const saved = stormBolt(game, false)!.bolt;
    expect(saved.companion).toBe(true);
    expect(saved.damage).toBe(0);
    // Only once a storm.
    if (s.storm) {
      const next = stormBolt(game, false)!.bolt;
      expect(next.companion).toBe(false);
    }
  });
});

describe('leaving the storm', () => {
  it('strikes the rest in full when you walk away', () => {
    const game = underStorm();
    stormBolt(game, true);
    const strike = finishStorm(game)!;
    expect(strike.report).not.toBeNull();
    expect(game.state.storm).toBeNull();
    expect(strike.report!.bolts.slice(1).every((b) => !('graze' in b) || (b as { graze: boolean }).graze === false)).toBe(true);
  });

  it('finishes a storm found in a save when the game opens, and says what happened', () => {
    const game = underStorm();
    stormBolt(game, true);
    const raw = JSON.parse(serialize(game.state));
    const reopened = Game.fromState(upgradeRaw(raw), 'test', raw.lastUpdate);
    expect(reopened.state.storm).toBeNull();
    expect(reopened.tribulationReport).not.toBeNull();
  });

  it('a save from before storms has none overhead', () => {
    const game = underStorm();
    const raw = JSON.parse(serialize(game.state));
    delete raw.storm;
    raw.version = 28;
    expect(upgradeRaw(raw).storm).toBeNull();
  });
});

describe('formations and treasures raised against the sky', () => {
  const nascentSoul = REALMS.findIndex((r) => r.name === 'Nascent Soul');

  it('plants your Tribulation Warding Array once, if you have one, and a bolt that finds you inside it is weaker', () => {
    const none = underStorm(11, nascentSoul);
    none.state.bank[ARRAY_DISC] = 0;
    none.state.formations.slots = none.state.formations.slots.map(() => null);
    expect(plantBlocker(none.state)).toMatch(/no Tribulation Warding Array/);

    const outside = underStorm(11, nascentSoul);
    const inside = underStorm(11, nascentSoul);
    for (const g of [outside, inside]) {
      g.state.bank[ARRAY_DISC] = 1;
      g.state.bank.lightning_warding_talisman = 0;
      expect(plantArray(g, { x: 0, z: 0 })).toBe(true);
    }
    expect(plantBlocker(inside.state)).toMatch(/already planted/);
    const a = stormBolt(outside, false, { x: ARRAY_RADIUS + 2, z: 0 })!.bolt;
    const b = stormBolt(inside, false, { x: 1, z: 1 })!.bolt;
    expect(b.inArray).toBe(true);
    expect(a.inArray).toBe(false);
    expect(b.damage / a.damage).toBeCloseTo(1 - ARRAY_CUT, 1);
  });

  it('raises each attuned treasure once a storm: it takes half of the next bolt, or all of it if it is lightning', () => {
    const plain = underStorm(13, nascentSoul);
    const raised = underStorm(13, nascentSoul);
    for (const g of [plain, raised]) {
      const s = g.state;
      s.bank.lightning_warding_talisman = 0;
      s.treasures.owned = [
        { uid: 1, defId: 'nine_serene_wind_flame', subdued: true, devourPoints: 0, devoured: 0, foundAt: 0 },
        { uid: 2, defId: 'nine_dragon_lightning', subdued: true, devourPoints: 0, devoured: 0, foundAt: 0 },
      ] as typeof s.treasures.owned;
      s.treasures.attuned = [1, 2];
      g.invalidate();
    }
    // The treasures are part of what you carry, so both cultivators meet the same storm.
    const first = raiseTreasure(raised);
    expect(first).toBeTruthy();
    expect(raiseTreasure(raised)).toBeNull(); // one held up at a time
    const a = stormBolt(plain, false)!.bolt;
    const b = stormBolt(raised, false)!.bolt;
    expect(b.treasure).toBe(first);
    expect(b.damage / a.damage).toBeCloseTo(1 - TREASURE_TAKES, 1);
    // The lightning pearl drinks the next one whole; then there is nothing left to raise.
    raiseTreasure(raised);
    expect(stormBolt(raised, false)!.bolt.damage).toBe(0);
    expect(raiseTreasure(raised)).toBeNull();
  });

  it('a storm saved before arrays and treasures has neither', () => {
    const game = underStorm();
    const raw = JSON.parse(serialize(game.state));
    delete raw.storm.array;
    delete raw.storm.treasuresUsed;
    delete raw.storm.raised;
    raw.version = 29;
    const up = upgradeRaw(raw);
    expect(up.storm?.array).toBeNull();
    expect(up.storm?.treasuresUsed).toEqual([]);
  });
});

describe('a storm faced by hand (the tribulation by hand)', () => {
  it('begins from the breakthrough wherever you stand, the Upper Lands too, and is marked as by hand', () => {
    const game = newSimGame(7);
    const s = game.state;
    s.player.realm = coreFormation - 1;
    s.player.stage = REALMS[coreFormation - 1].stageNames.length - 1;
    s.player.cultivation = stageRequirement(coreFormation - 1, s.player.stage);
    s.circulation.phase = 'stabilize';
    s.circulation.stability = 100;
    s.daos.sword.level = 9;
    s.map.regionId = 'sunderedMonastery';
    gearUp(game, coreFormation - 1);
    game.invalidate();
    for (let i = 0; i < 40 && !game.state.storm; i++) {
      const out = game.faceTribulationByHand([]);
      if (!out) break;
      if (!out.storm) {
        // A failed threshold: put the peak back and try again.
        s.player.realm = coreFormation - 1;
        s.player.cultivation = stageRequirement(coreFormation - 1, s.player.stage);
        s.circulation.phase = 'stabilize';
        s.circulation.stability = 100;
        s.buffs = [];
      }
    }
    expect(game.state.storm?.byHand).toBe(true);
    // And it plays out the way the walk's does.
    const bolts = REALMS[coreFormation].tribulation!.bolts;
    for (let i = 0; i < bolts && game.state.storm; i++) stormBolt(game, true);
    expect(game.state.storm).toBeNull();
  });
});

describe('healing between bolts in a storm faced in person', () => {
  /** Pills eaten across the first bolts of a storm at this heal threshold. */
  function pillsUsed(thresholdPct: number): number {
    const game = underStorm();
    game.state.bank.minor_healing_pill = 50;
    game.state.autoHeal = { itemId: 'minor_healing_pill', thresholdPct, heldDay: -1 };
    game.state.storm!.hp = game.state.storm!.hp * 0.6;
    for (let i = 0; i < 3 && game.state.storm; i++) stormBolt(game, true);
    return 50 - game.state.bank.minor_healing_pill;
  }
  it('eats pills by the set threshold, not at 100%', () => {
    expect(pillsUsed(5)).toBeLessThan(pillsUsed(95));
  });
});
