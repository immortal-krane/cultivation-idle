import { describe, expect, it } from 'vitest';
import { FOUND_COST, raidPower, RAID_SWING, reputationTier } from '../data/ownSect';
import { DAY_REAL_SEC } from '../data/time';
import { DEVOUR_ONLY_TOP, WEAK_DEVOUR_WORTH,
  DEVOURS_PER_RANK,
  FINDABLE_TREASURES,
  MAX_DEVOUR_RANK_GAP,
  RANKED_TREASURES,
  SAME_ELEMENT_DEVOUR_BONUS,
  TREASURE_BY_ID,
  devourWorth,
  lowestEdibleRank,
  treasureSlots,
} from '../data/treasures';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, MAX_TREASURE_SLOTS, SAVE_VERSION } from './state';
import { computeReputation, foundBlocker, hallLevel, sectDefence, tickOwnSect } from './systems/ownSect';
import {
  affinityFactor,
  attunedTreasures,
  canDevour,
  effectivePotency,
  grantTreasure,
  subdue,
  subdueOdds,
  subduePower,
  treasureDef,
} from './systems/treasures';

// M9: Heaven and Earth Treasures, and founding a sect. See docs/SPEC.md (M9).

function newGame(seed = 42): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Test',
    root: {
      grade: 'human',
      elements: [
        { element: 'wood', purity: 50 },
        { element: 'fire', purity: 50 },
        { element: 'earth', purity: 50 },
      ],
    },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture', path: 'jian',
  });
  return game;
}

function atRealm(realm: number): Game {
  const game = newGame();
  game.state.player.realm = realm;
  game.state.player.stage = 0;
  return game;
}

describe('heaven and earth treasures', () => {
  it('a found treasure arrives unsubdued and gives nothing until it yields', () => {
    const game = atRealm(4);
    // Nine Serene Wind Flame is an alchemist's treasure, so skill speed is what it should move.
    const before = game.mods().skillSpeedPct;
    const inst = grantTreasure(game, 'nine_serene_wind_flame', 0)!;

    expect(inst.subdued).toBe(false);
    // A wild treasure cannot be attuned at all, so the slot stays empty.
    game.attuneTreasure(0, inst.uid);
    expect(game.state.treasures.attuned[0]).toBeNull();
    expect(attunedTreasures(game.state)).toHaveLength(0);
    expect(game.mods().skillSpeedPct).toBe(before);

    // Once it yields, the same call works and its strength reaches you.
    inst.subdued = true;
    game.attuneTreasure(0, inst.uid);
    expect(attunedTreasures(game.state)).toHaveLength(1);
    expect(game.mods().skillSpeedPct).toBeGreaterThan(before);
  });

  it('a treasure far above your realm cannot be attempted at all', () => {
    const game = atRealm(2);
    const inst = grantTreasure(game, 'nine_serene_wind_flame', 0)!;
    expect(subdueOdds(game.state, game, inst).blocked).toBeTruthy();
  });

  it('a failed subdue costs vitality and turbulence but never the treasure', () => {
    const game = atRealm(2);
    const weak = grantTreasure(game, 'whisper_wind_pearl', 0)!;
    game.state.player.hp = 500;
    game.state.circulation.turbulence = 0;

    const result = subdue(game, weak.uid, () => 0.999)!;

    expect(result.success).toBe(false);
    expect(game.state.player.hp).toBeLessThan(500);
    expect(game.state.circulation.turbulence).toBeGreaterThan(0);
    expect(game.state.treasures.owned.some((t) => t.uid === weak.uid)).toBe(true);
    expect(game.state.treasures.failures).toBe(1);
  });

  it('a spirit root of the same element makes a treasure easier to hold', () => {
    const game = atRealm(4);
    // The test cultivator is wood, fire and earth, and metal overcomes none of those directly.
    expect(affinityFactor(game.state, 'fire')).toBeGreaterThan(affinityFactor(game.state, 'metal'));
    expect(subduePower(game.state, game, 'fire')).toBeGreaterThan(subduePower(game.state, game, 'metal'));
  });

  it('devouring consumes the food, frees its slot, and climbs the Ranking', () => {
    const game = atRealm(5);
    const eater = grantTreasure(game, 'whisper_wind_pearl', 0)!; // rank 24
    const food = [
      grantTreasure(game, 'stone_vein_essence', 0)!,
      grantTreasure(game, 'dark_yellow_flame', 0)!,
      grantTreasure(game, 'iron_bark_heart', 0)!,
    ];
    for (const t of [eater, ...food]) t.subdued = true;
    game.attuneTreasure(1, food[0].uid);
    // An attuned treasure is never food: it must leave its slot first (a player fed his by mistake).
    expect(canDevour(game.state, eater.uid, food[0].uid)).toMatch(/attuned/);
    game.attuneTreasure(1, null);

    for (const f of food) game.devourTreasure(eater.uid, f.uid);

    expect(game.state.treasures.owned).toHaveLength(1);
    // A devoured treasure must not be left sitting in a slot.
    expect(game.state.treasures.attuned.includes(food[0].uid)).toBe(false);
    expect(treasureDef(eater).rank).toBe(23);
    expect(effectivePotency(eater)).toBeGreaterThan(TREASURE_BY_ID.whisper_wind_pearl.potency);
  });

  it('what it eats at one rank is beneath it at the next', () => {
    const game = atRealm(5);
    const byRank = (r: number) => RANKED_TREASURES.find((t) => t.rank === r)!;
    const eater = grantTreasure(game, byRank(12).id, 0)!;
    const first = grantTreasure(game, byRank(14).id, 0)!;
    const second = grantTreasure(game, byRank(14).id, 0)!;
    for (const t of [eater, first, second]) t.subdued = true;

    // Rank 14 is two places beneath rank 12: the very edge of what it will stoop to.
    expect(canDevour(game.state, eater.uid, first.uid)).toBeNull();

    // Put it one bite from climbing, then let it climb.
    eater.devourPoints = DEVOURS_PER_RANK - 0.1;
    const result = game.devourTreasure(eater.uid, first.uid)!;
    expect(result.climbed).toBe(true);
    expect(treasureDef(eater).rank).toBe(11);

    // The same treasure that fed it a moment ago is now beneath it: worth only a tenth.
    expect(canDevour(game.state, eater.uid, second.uid)).toBeNull();
    expect(devourWorth(treasureDef(eater), treasureDef(second))).toBe(WEAK_DEVOUR_WORTH);
  });

  it('scraps are worth a tenth, and never carry a treasure into the top places', () => {
    const game = atRealm(5);
    const eater = grantTreasure(game, RANKED_TREASURES.find((t) => t.rank === 10)!.id, 0)!;
    const scrap = grantTreasure(game, RANKED_TREASURES.find((t) => t.rank === 20)!.id, 0)!;
    eater.subdued = true;
    scrap.subdued = true;

    expect(canDevour(game.state, eater.uid, scrap.uid)).toBeNull();
    const before = eater.devourPoints;
    expect(game.devourTreasure(eater.uid, scrap.uid)).not.toBeNull();
    expect(eater.devourPoints).toBeCloseTo(before + WEAK_DEVOUR_WORTH, 5);
    // At the edge of the devour-only places, a scrap is refused: the peak is reached on real food.
    const top = RANKED_TREASURES.find((t) => t.rank === DEVOUR_ONLY_TOP.mortal)!;
    expect(devourWorth(top, RANKED_TREASURES.find((t) => t.rank === 20)!)).toBe(0);
  });

  it('better food is worth more, and its own element doubles whatever it is worth', () => {
    const byRank = (r: number) => RANKED_TREASURES.find((t) => t.rank === r)!;
    const eater = byRank(12);
    const peer = byRank(12);
    const oneBelow = byRank(13);
    const twoBelow = byRank(14);

    expect(devourWorth(eater, peer)).toBeGreaterThan(devourWorth(eater, oneBelow));
    expect(devourWorth(eater, oneBelow)).toBeGreaterThan(devourWorth(eater, twoBelow));
    expect(devourWorth(eater, twoBelow)).toBeGreaterThan(0);
    expect(devourWorth(eater, byRank(15))).toBe(WEAK_DEVOUR_WORTH);

    // Same element, same rank: worth exactly double.
    const kin = { ...oneBelow, element: eater.element };
    const stranger = { ...oneBelow, element: eater.element === 'fire' ? 'water' : 'fire' } as typeof oneBelow;
    expect(devourWorth(eater, kin)).toBe(devourWorth(eater, stranger) * SAME_ELEMENT_DEVOUR_BONUS);
  });

  it('a hand-made treasure is the poorest food there is', () => {
    const nascent = TREASURE_BY_ID.nascent_fire;
    const worst = RANKED_TREASURES[RANKED_TREASURES.length - 1];
    // Only the very bottom of the Ranking will touch it.
    expect(devourWorth(worst, nascent)).toBeGreaterThan(0);
    expect(devourWorth(RANKED_TREASURES.find((t) => t.rank === worst.rank - MAX_DEVOUR_RANK_GAP - 1)!, nascent)).toBe(WEAK_DEVOUR_WORTH);
  });

  it('the peak cannot be reached on treasures you merely found', () => {
    // A rank 2 treasure takes nothing worse than rank 4, and rank 4 never drops.
    expect(lowestEdibleRank(2)).toBe(4);
    const mortal = FINDABLE_TREASURES.filter((t) => !t.tier);
    expect(mortal.some((t) => t.rank <= 4)).toBe(false);
    expect(Math.min(...mortal.map((t) => t.rank))).toBe(5);
    // The Immortal Ranking keeps its top two for devouring the same way.
    expect(Math.min(...FINDABLE_TREASURES.filter((t) => t.tier === 'immortal').map((t) => t.rank))).toBe(3);
  });

  it('a treasure made by hand needs no breaking, holds no rank, and cannot devour', () => {
    const game = atRealm(4);
    const nascent = grantTreasure(game, 'nascent_fire', 0)!;
    const real = grantTreasure(game, 'whisper_wind_pearl', 0)!;
    real.subdued = true;

    expect(nascent.subdued).toBe(true);
    expect(treasureDef(nascent).rank).toBe(0);
    expect(canDevour(game.state, nascent.uid, real.uid)).toBeTruthy();
    // It is, however, perfectly good food.
    expect(canDevour(game.state, real.uid, nascent.uid)).toBeNull();
  });

  it('a hand-made treasure is meaningfully weaker than a true one', () => {
    const nascent = TREASURE_BY_ID.nascent_fire;
    const lowestTrue = TREASURE_BY_ID.whisper_wind_pearl;
    expect(nascent.potency).toBeLessThan(lowestTrue.potency);
    expect(nascent.rank).toBe(0);
  });

  it('attunement slots open with the realm, and a treasure cannot sit in two', () => {
    expect(treasureSlots(1)).toBe(0);
    expect(treasureSlots(2)).toBe(1);
    expect(treasureSlots(4)).toBe(3);

    const game = atRealm(4);
    const t = grantTreasure(game, 'whisper_wind_pearl', 0)!;
    t.subdued = true;
    game.attuneTreasure(0, t.uid);
    game.attuneTreasure(2, t.uid);
    expect(game.state.treasures.attuned.filter((u) => u === t.uid)).toHaveLength(1);
  });

  it('an attuned treasure actually reaches the player totals', () => {
    const game = atRealm(4);
    const before = game.mods().attackSpeedPct;
    const t = grantTreasure(game, 'whisper_wind_pearl', 0)!;
    t.subdued = true;
    game.attuneTreasure(0, t.uid);
    expect(game.mods().attackSpeedPct).toBeGreaterThan(before);
  });
});

describe('founding a sect', () => {
  it('is barred below Nascent Soul, and while you serve another sect', () => {
    const game = newGame();
    game.state.spiritStones = 1_000_000;
    expect(foundBlocker(game.state)).toMatch(/Nascent Soul/);

    game.state.player.realm = 4;
    expect(foundBlocker(game.state)).toBeNull();

    game.state.sect.id = 'azureCloud';
    expect(foundBlocker(game.state)).toMatch(/Leave your current sect/);
  });

  it('founding costs stones, raises the first hall, and grants the specialty', () => {
    const game = newGame();
    game.state.player.realm = 4;
    game.state.spiritStones = FOUND_COST + 500;

    expect(game.foundOwnSect('Nine Clouds Pavilion', 'righteous', 'seclusion')).toBe(true);
    expect(game.state.ownSect.name).toBe('Nine Clouds Pavilion');
    expect(game.state.spiritStones).toBe(500);
    expect(hallLevel(game.state, 'discipleHall')).toBe(1);
    // The specialty reaches the player's own totals.
    expect(game.mods().cultivationPct).toBeGreaterThan(0);
  });

  it('a day of sect life pays out, and never runs twice for the same day', () => {
    const game = newGame();
    game.state.player.realm = 4;
    game.state.spiritStones = FOUND_COST;
    game.foundOwnSect('Iron Bell Sect', 'neutral', 'body');
    game.state.ownSect.halls = { discipleHall: 3, treasureVault: 2 };

    tickOwnSect(game, 0);
    const first = game.state.ownSect.pending.stones;
    tickOwnSect(game, 0);
    expect(game.state.ownSect.pending.stones).toBe(first);

    game.state.time.worldSec += DAY_REAL_SEC * 20;
    tickOwnSect(game, 0);
    expect(game.state.ownSect.pending.stones).toBeGreaterThan(first);
    expect(game.state.ownSect.disciples.length).toBeGreaterThan(0);
  });

  it('offline catch-up is capped, so a decade away cannot pay out a decade of tribute', () => {
    const game = newGame();
    game.state.player.realm = 4;
    game.state.spiritStones = FOUND_COST;
    game.foundOwnSect('Cap Test', 'neutral', 'pill');
    game.state.ownSect.halls = { discipleHall: 1, treasureVault: 1 };

    game.state.time.worldSec += DAY_REAL_SEC * 5000;
    tickOwnSect(game, 0);
    // The ceiling is 120 days, at roughly 260 stones a day from a level 1 vault.
    expect(game.state.ownSect.pending.stones).toBeLessThan(260 * 121 * 2);
  });

  it('collecting tribute moves it into your own pouch exactly once', () => {
    const game = newGame();
    game.state.player.realm = 4;
    game.state.spiritStones = FOUND_COST;
    game.foundOwnSect('Tribute Test', 'neutral', 'sword');
    game.state.ownSect.pending = { stones: 1234, items: { spirit_grass: 7 } };

    const before = game.state.spiritStones;
    game.collectSectIncome();
    expect(game.state.spiritStones).toBe(before + 1234);
    expect(game.state.bank.spirit_grass ?? 0).toBeGreaterThanOrEqual(7);
    expect(game.collectSectIncome()).toBeNull();
  });

  it('reputation rises as the sect is built, which lifts the specialty with it', () => {
    const game = newGame();
    game.state.player.realm = 4;
    game.state.spiritStones = FOUND_COST;
    game.foundOwnSect('Growth Test', 'neutral', 'seclusion');
    const small = game.mods().cultivationPct;

    game.state.ownSect.halls = { discipleHall: 5, scripturePavilion: 5, treasureVault: 5, spiritVein: 3 };
    game.state.ownSect.reputation = 6000;
    game.invalidate();
    expect(game.mods().cultivationPct).toBeGreaterThan(small);
  });
});

describe('raids on your own sect', () => {
  /** A full sect: every hall at its height, twenty disciples at the realm cap with ordinary roots. */
  function fullSect(guarding: number, formation: number): Game {
    const game = newGame();
    game.state.player.realm = 5;
    game.state.spiritStones = FOUND_COST;
    game.foundOwnSect('Gate Test', 'neutral', 'sword');
    const sect = game.state.ownSect;
    sect.halls = { discipleHall: 5, scripturePavilion: 5, alchemyHall: 5, treasureVault: 5, spiritVein: 5, guardianFormation: formation };
    sect.disciples = Array.from({ length: 20 }, (_, i) => ({
      uid: i + 1,
      name: `Guard ${i}`,
      gender: 'male' as const,
      grade: i % 2 ? ('mixed' as const) : ('human' as const),
      realm: 5,
      progress: 0,
      loyalty: 60,
      duty: i < guarding ? ('guarding' as const) : ('gathering' as const),
      joinedAt: 0,
      // A nature that changes nothing, so the gate's sums are the plain ones.
      trait: 'quiet',
      story: [],
      away: null,
      bond: null,
    }));
    sect.raidsWon = 50;
    sect.reputation = computeReputation(game.state);
    return game;
  }

  it('a full gate holds against the strongest raid a Dominant sect draws', () => {
    // A player wrote in: formation at its height, six guards at Spirit Severing, and every raid lost.
    const game = fullSect(6, 5);
    expect(reputationTier(game.state.ownSect.reputation).name).toBe('Dominant Sect');
    expect(sectDefence(game.state)).toBeGreaterThanOrEqual(raidPower(game.state.ownSect.reputation) * (1 + RAID_SWING));
  });

  it('a full gate keeps holding over a season, and the disciples grow more loyal for it', () => {
    const game = fullSect(6, 5);
    const sect = game.state.ownSect;
    sect.incomeDay = 0;
    game.state.time.worldSec = 90 * DAY_REAL_SEC;
    tickOwnSect(game, 0);
    expect(sect.raidsLost).toBeLessThanOrEqual(sect.raidsWon * 0.05);
    expect(sect.raidsWon).toBeGreaterThan(50);
    expect(sect.disciples.every((d) => d.loyalty > 60)).toBe(true);
  });

  it('the formation alone holds a Great Sect’s raids, but not a Dominant one’s', () => {
    expect(sectDefence(fullSect(0, 5).state)).toBeGreaterThan(raidPower(1800));
    const dominant = fullSect(0, 5);
    expect(sectDefence(dominant.state)).toBeLessThan(raidPower(dominant.state.ownSect.reputation));
  });

  it('a sect with no formation and no guards cannot hold', () => {
    const bare = fullSect(0, 0);
    expect(sectDefence(bare.state)).toBe(0);
    expect(raidPower(bare.state.ownSect.reputation) * (1 - RAID_SWING)).toBeGreaterThan(0);
  });
});

describe('save migration to version 12', () => {
  it('a version 11 save loads with treasures and a sect, owing nothing', () => {
    const game = newGame();
    const raw = JSON.parse(serialize(game.state));
    delete raw.treasures;
    delete raw.ownSect;
    raw.version = 11;

    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.treasures.owned).toEqual([]);
    expect(loaded.treasures.attuned).toHaveLength(MAX_TREASURE_SLOTS);
    expect(loaded.ownSect.founded).toBe(false);
    // Day counters start at zero, which each tick reads as "begin counting today".
    expect(loaded.ownSect.incomeDay).toBe(-1);
    expect(loaded.treasures.veinDay).toBe(-1);
  });

  it('an older save that has never seen a sect is not owed a century of tribute', () => {
    const game = newGame();
    game.state.player.realm = 4;
    game.state.spiritStones = FOUND_COST;
    game.foundOwnSect('Old Save', 'neutral', 'pill');
    game.state.ownSect.halls = { treasureVault: 3 };
    // Simulate a save written before the sect existed, loaded into a world that has run on.
    game.state.ownSect.incomeDay = -1;
    game.state.time.worldSec = DAY_REAL_SEC * 900;

    tickOwnSect(game, 0);
    expect(game.state.ownSect.pending.stones).toBe(0);
  });
});
