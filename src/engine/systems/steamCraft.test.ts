import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../data/manuals';
import { SKILL_ACTIONS } from '../../data/skills';
import { settlementOf } from '../../data/settlements';
import { BED_PRICE, KARMA_GAIN_EVER, LEFT, ORDER_WORTH_MOST, PIECES } from '../../data/steamCrafts';
import { DAY_REAL_SEC, WALK_DAY_SEC } from '../../data/time';
import { FLOOD_LANDS } from '../../data/weather';
import { setClock } from '../clock';
import { Game } from '../game';
import { deserialize, serialize } from '../save';
import { createInitialState, SAVE_VERSION, type GameState } from '../state';
import { activeBlessing } from './blessing';
import { catchFish } from './fishing';
import { itemCount, MEAL_BUFF_ID } from './inventory';
import { newKept } from './kept';
import { fairGain, type Gain } from './knownGain';
import { leaveWhy, leftAt } from './leftThere';
import { endLife, rebirthState } from './legacy';
import { fairOrder, orderPay, ordersLeft, orderWhy } from './orders';
import { senseOfRealm, senses, spiritualSense } from './sense';
import { isLocked } from './settlement';
import { craftRank, knowsRecipe, pieceWhy, piecesMade, rawWhy } from './steamCraft';
import { bedWhy, inChest } from './steamHome';
import { calendar } from './time';
import { floodDays } from './weather';
import { boardFor } from './wilds';
import { playerStats } from '../stats';

const DAY = 86_400_000;
const HOUR = 3600;
let now = 0;
let g: Game;
const s = (): GameState => g.state;
beforeEach(() => {
  now = Date.UTC(2026, 9, 6, 12);
  setClock(() => now);
  g = new Game(createInitialState(7, now), 'steam-craft-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
});
afterEach(() => { g.dispose(); setClock(null); });
const have = (o: Record<string, number>): void => { Object.assign(s().bank, o); };
const wait = (hours: number): void => { s().time.worldSec += hours * HOUR; };

describe('the crafts of the Steam world', () => {
  it('make nobody anything before a teacher takes them on, and give a rank for three different pieces, never for thirty of one', () => {
    have({ thin_cane: 100, lake_reed: 100 });
    expect(craftRank(s(), 'bamboo')).toBe(0);
    expect(g.makePiece('bamboo.basket')).toEqual([]);
    expect(g.beginCraft('bamboo')).toBe(true);
    expect(g.beginCraft('bamboo')).toBe(false);
    for (let i = 0; i < 30; i++) g.makePiece('bamboo.basket');
    expect([craftRank(s(), 'bamboo'), itemCount(s(), 'furn_caneBasket'), itemCount(s(), 'thin_cane')]).toEqual([1, 30, 40]);
    expect(pieceWhy(s(), 'bamboo.screen')).toContain('Hand');
    g.makePiece('bamboo.mat');
    expect(g.makePiece('bamboo.flute').join()).toContain('Apprentice');
    expect([craftRank(s(), 'bamboo'), piecesMade(s(), 'bamboo').length]).toEqual([2, 3]);
  });

  it('take what a piece is made of, or nothing at all when some of it is missing', () => {
    g.beginCraft('bees');
    have({ pale_honey: 1 });
    expect(g.makePiece('bees.cake')).toEqual([]);
    expect(itemCount(s(), 'pale_honey')).toBe(1);
  });

  it('count for a profession once on a real day, and not while that profession is closed', () => {
    g.beginCraft('bamboo');
    have({ thin_cane: 20 });
    s().tutorial.announced.push('skill:woodcutting');
    const was = s().skills.woodcutting.xp;
    g.makePiece('bamboo.basket');
    const after = s().skills.woodcutting.xp;
    expect(after).toBeGreaterThan(was);
    g.makePiece('bamboo.flute');
    expect(s().skills.woodcutting.xp).toBe(after);
    // A clock set back is no other day.
    now -= DAY;
    g.makePiece('bamboo.flute');
    expect(s().skills.woodcutting.xp).toBe(after);
    now += 2 * DAY;
    g.makePiece('bamboo.basket');
    expect(s().skills.woodcutting.xp).toBeGreaterThan(after);
    // Beast Taming is shut to them still, and the day's lesson is not used up by finding that out.
    const beasts = s().skills.beastTaming.xp;
    expect(g.gainAt('meadow', { skill: 'beastTaming' }).join()).toContain('later on');
    expect(s().skills.beastTaming.xp).toBe(beasts);
    s().player.realm = 4;
    g.gainAt('meadow', { skill: 'beastTaming' });
    expect(s().skills.beastTaming.xp).toBeGreaterThan(beasts);
  });

  it('dig a day’s clay once a day of the walk, and show the humming clay only to whoever can feel it', () => {
    expect([g.gatherRaw('blueClay'), g.gatherRaw('blueClay')]).toEqual([true, false]);
    expect(itemCount(s(), 'blue_clay')).toBe(6);
    s().time.worldSec += WALK_DAY_SEC;
    expect(g.gatherRaw('blueClay')).toBe(true);
    expect(rawWhy(s(), 'spiritClay')).toContain('mud');
    s().player.realm = 3;
    expect(g.gatherRaw('spiritClay')).toBe(true);
    expect(g.gatherRaw('toString')).toBe(false);
  });

  it('teach the antidote, which clears a poison and heals nothing', () => {
    have({ spirit_grass: 2, rice_vinegar: 1, medicine_jar: 1 });
    expect(g.makePiece('remedy.antidote')).toEqual([]);
    expect(g.gainAt('healer', { recipe: 'remedy.antidote' }).join()).toContain('antidote');
    expect(knowsRecipe(s(), 'remedy.antidote')).toBe(true);
    expect(g.makePiece('remedy.antidote').length).toBeGreaterThan(0);
    s().buffs.push({ id: 'poisoned', name: 'Poisoned', kind: 'injury', modifiers: [], remainingSec: 600 });
    s().player.hp = 10;
    g.usePill('plain_antidote');
    expect(s().buffs.some((b) => b.id === 'poisoned')).toBe(false);
    expect(s().player.hp).toBe(10);
  });
});

describe('what a place gives, grown', () => {
  it('holds to its limits, whoever writes the gain', () => {
    const bad = [{}, { karma: 0 }, { karma: 4 }, { karma: 1.5 }, { karma: Number.NaN }, { skill: 'toString' }, { recipe: 'clay.cups' }, { craft: 'staff' }, { piece: 'clay.cups' }, { piece: 'constructor' }, { blessing: 'cord' }];
    for (const x of bad) expect(fairGain(x as Gain), JSON.stringify(x)).toBe(false);
    for (const x of [{ karma: -3 }, { skill: 'forging' }, { craft: 'clay' }, { piece: 'beasts.brush' }, { blessing: 'fishing' }]) expect(fairGain(x as Gain), JSON.stringify(x)).toBe(true);
  });

  it('moves karma once at a place, and only so far over all places together', () => {
    s().player.karma = 0;
    g.gainAt('bridge', { karma: 3 });
    g.gainAt('bridge', { karma: 3 });
    expect(s().player.karma).toBe(3);
    for (let i = 0; i < 40; i++) g.gainAt(`place${i}`, { karma: 2 });
    expect(s().player.karma).toBe(KARMA_GAIN_EVER);
  });

  it('gives a Ranked Ascent cultivator none of it', () => {
    s().legacy.seasonal = true;
    have({ blessing_cord: 1, thin_cane: 9, crab_pot: 1 });
    expect(g.gainAt('a', { karma: 2, skill: 'forging', craft: 'clay', recipe: 'remedy.antidote', blessing: 'fishing' })).toEqual([]);
    expect([g.beginCraft('clay'), g.gatherRaw('blueClay'), g.tieCord(), g.blessAt('a', 'fishing'), g.leaveThere('pot', 'a', 'lake')]).toEqual([false, false, false, false, false]);
    expect(g.makePiece('bamboo.basket')).toEqual([]);
  });
});

describe('things left to ripen', () => {
  it('fire a kiln: the clay goes in, the pots come out when it has cooled, and it waits for as long as it likes', () => {
    g.beginCraft('clay');
    have({ blue_clay: 6 });
    expect(leaveWhy(s(), 'kiln', 'kiln1', 'clay.cups', { n: 4 })).toContain('3');
    expect(g.leaveThere('kiln', 'kiln1', 'clay.bowlWhole', { n: 3 })).toBe(true);
    expect(itemCount(s(), 'blue_clay')).toBe(0);
    expect(g.takeLeft('kiln1')).toEqual([]);
    expect(leftAt(s(), 'kiln1')!.nextSec).toBe(LEFT.kiln.hours * HOUR);
    wait(500);
    expect(g.takeLeft('kiln1').join()).toContain('Blue Bowl');
    expect([itemCount(s(), 'furn_clayBowlWhole'), leftAt(s(), 'kiln1')]).toEqual([3, null]);
    expect(piecesMade(s(), 'clay')).toEqual(['clay.bowlWhole']);
    expect(g.takeLeft('kiln1')).toEqual([]);
  });

  it('fill a hive again and again, but never owe more than one filling', () => {
    g.beginCraft('bees');
    expect(g.leaveThere('hive', 'bank', 'pale')).toBe(true);
    expect(g.leaveThere('hive', 'bank2', 'dark')).toBe(false);
    wait(600);
    g.takeLeft('bank');
    expect([itemCount(s(), 'pale_honey'), itemCount(s(), 'beeswax')]).toEqual([2, 1]);
    expect(g.takeLeft('bank')).toEqual([]);
    expect(g.moveHive('bank', 'dark')).toBe(true);
    wait(6);
    expect(g.moveHive('bank', 'pale')).toBe(false);
    g.takeLeft('bank');
    expect(itemCount(s(), 'dark_honey')).toBe(2);
  });

  it('age a wine through its five ages, twice as quickly in the humming clay', () => {
    g.beginCraft('brewing');
    have({ mountain_plum: 4, spirit_rice: 6, wine_yeast: 2, jar_seal: 2, wine_jar: 1, spirit_clay_jar: 1 });
    expect(g.leaveThere('jar', 'shelf1', 'plum')).toBe(true);
    expect(g.leaveThere('jar', 'shelf2', 'plum', { spiritJar: true })).toBe(true);
    const ages: string[] = [];
    for (const hours of [5, 1, 18, 48, 168, 480]) { wait(hours); ages.push(leftAt(s(), 'shelf1')!.stage); }
    expect(ages).toEqual(['', 'One Season', 'One Year', 'Three Years', 'Ten Years', 'Thirty Years']);
    expect(leftAt(s(), 'shelf1')!.nextSec).toBe(0);
    expect(g.takeLeft('shelf1').length).toBeGreaterThan(1);
    expect(itemCount(s(), 'wine_plum_thirty')).toBe(3);
    expect(piecesMade(s(), 'brewing').sort()).toEqual(['brewing.old', 'brewing.plum']);
    g.takeLeft('shelf2');
    expect(itemCount(s(), 'spirit_clay_jar')).toBe(1);
  });

  it('ripen twice as quickly in the humming clay', () => {
    g.beginCraft('brewing');
    have({ mountain_plum: 2, spirit_rice: 3, wine_yeast: 1, jar_seal: 1, spirit_clay_jar: 1 });
    g.leaveThere('jar', 'shelf', 'plum', { spiritJar: true });
    expect(leftAt(s(), 'shelf')!.nextSec).toBe(3 * HOUR);
    wait(3);
    expect(leftAt(s(), 'shelf')!.stage).toBe('One Season');
  });

  it('keep the crab pot where it was sunk, and no more than three', () => {
    have({ crab_pot: 5 });
    expect(['a', 'b', 'c', 'd'].map((x) => g.leaveThere('pot', `pot.${x}`, 'lake'))).toEqual([true, true, true, false]);
    wait(8);
    g.takeLeft('pot.a');
    expect([itemCount(s(), 'lake_crab'), itemCount(s(), 'crab_pot'), leftAt(s(), 'pot.a')!.ready]).toEqual([2, 2, false]);
  });
});

describe('the save of what waits', () => {
  /** A save of the version before, with no trace of the store. */
  const before = (): string => { const old = { ...(JSON.parse(serialize(s())) as Record<string, unknown>), version: 171 } as Record<string, unknown>; delete old.kept; delete old.sum; delete old.csum; return JSON.stringify(old); };

  it('opens a save from before it, with everything else as it was', () => {
    g.rememberBook('herbsAzure');
    have({ spirit_grass: 12 });
    const back = deserialize(before());
    expect(back.version).toBe(SAVE_VERSION);
    expect(back.kept).toEqual(newKept());
    expect([back.bank.spirit_grass, back.known.read, back.player.name]).toEqual([12, ['herbsAzure'], 'Wei Lan']);
  });

  it('comes back as it was saved', () => {
    have({ crab_pot: 1, boat_sail: 1 });
    g.leaveThere('pot', 'pot.a', 'lake');
    g.takeHouse(); g.takeBoat(); g.fitBoat('sail');
    expect(deserialize(serialize(s())).kept).toEqual(s().kept);
  });

  it('mends a broken one and keeps what of it can be read', () => {
    s().time.worldSec = 1000;
    const good = { at: 'pot.a', kind: 'pot', what: 'lake', n: 1, since: 10 };
    const left = [good, { ...good }, null, 7, { ...good, at: '__proto__' }, { ...good, at: 'b', kind: 'toString' }, { ...good, at: 'c', what: 'gold' }, { at: 'd', kind: 'kiln', what: 'clay.cups', n: 1e9, since: 9e9 }, { at: 'e', kind: 'jar', what: 'plum', n: 1, since: 'x' }];
    (s() as unknown as { kept: unknown }).kept = { left, house: 'yes', boat: { own: false, sail: true } };
    const { kept } = deserialize(serialize(s()));
    expect(kept.left.map((x) => [x.at, x.n, x.since])).toEqual([['pot.a', 1, 10], ['d', 3, 1000], ['e', 1, 1000]]);
    expect([kept.house, kept.boat.sail]).toEqual([false, false]);
    for (const junk of [null, 5, [], 'x', { left: {} }]) {
      (s() as unknown as { kept: unknown }).kept = junk;
      expect(deserialize(serialize(s())).kept).toEqual(newKept());
    }
  });

  it('is there for the next life, and so is the craft', () => {
    have({ crab_pot: 1 });
    g.beginCraft('clay'); g.takeHouse(); g.leaveThere('pot', 'pot.a', 'lake');
    endLife(g, 'oldAge');
    const next = rebirthState(s())!;
    expect([next.kept.house, next.kept.left.length, craftRank(next, 'clay')]).toEqual([true, 1, 1]);
    expect(next.kept).not.toBe(s().kept);
  });
});

describe('one blessing at a time', () => {
  it('gives the lake’s for an hour, once a day at a place, and lets a cord take its place', () => {
    have({ blessing_cord: 1 });
    expect([g.blessAt('dragon', 'fishing'), g.blessAt('dragon', 'fishing'), activeBlessing(s())]).toEqual([true, false, 'fishing']);
    expect([g.tieCord(), activeBlessing(s()), itemCount(s(), 'blessing_cord')]).toEqual([true, 'cord', 0]);
    expect(s().buffs.filter((b) => b.id.startsWith('blessing.'))).toHaveLength(1);
  });

  it('brings a spirit fish a quarter more often, and nothing else', () => {
    const cast = Object.values(SKILL_ACTIONS).find((a) => a.fishing)!;
    const caught = (blessed: boolean): number => {
      s().rng.seed = 11;
      s().stats.spiritFishCaught = 0;
      s().buffs = blessed ? [{ id: 'blessing.fishing', name: 'x', kind: 'pill', modifiers: [], remainingSec: 9 }] : [];
      for (let i = 0; i < 40_000; i++) catchFish(g, cast, false);
      return s().stats.spiritFishCaught;
    };
    const plain = caught(false);
    expect(plain).toBeGreaterThan(500);
    expect(caught(true) / plain).toBeCloseTo(1.25, 1);
  });

  it('keeps the spring floods off one journey, and comes off on arrival', () => {
    while (calendar(s()).season !== 'spring') s().time.worldSec += DAY_REAL_SEC;
    expect(floodDays(s(), FLOOD_LANDS[0], 'x')).toBeGreaterThan(0);
    have({ blessing_cord: 1 });
    g.tieCord();
    expect(floodDays(s(), FLOOD_LANDS[0], 'x')).toBe(0);
    s().map.travellingTo = 'redDust';
    s().map.arrivesOnDay = 0;
    g.step(1);
    expect([s().map.regionId, activeBlessing(s())]).toEqual(['redDust', null]);
  });
});

describe('a bed, a cup, a chest, a house and a boat', () => {
  it('sells a bed for the night: the hour of morning, their health, and not one second of the world’s clock', () => {
    s().player.hp = 1;
    s().spiritStones = BED_PRICE;
    const at = s().time.worldSec;
    expect(g.sleepAt('inn')).toEqual({ hour: 6 });
    expect([s().spiritStones, s().time.worldSec]).toEqual([0, at]);
    expect(s().player.hp).toBe(playerStats(s(), g.mods()).maxHp);
    expect([g.sleepAt('inn'), g.sleepAt('house')]).toEqual([null, null]);
    g.takeHouse();
    expect(g.sleepAt('house')).toEqual({ hour: 6 });
    s().map.travellingTo = 'redDust';
    expect(bedWhy(s(), 'house')).toContain('road');
  });

  it('fills one cup and drinks it, and the cup is there still', () => {
    have({ stone_cup: 1 });
    s().player.hp = 1;
    expect([g.drinkCup(), g.fillCup(), g.fillCup(), g.drinkCup()]).toEqual([false, true, false, true]);
    expect([itemCount(s(), 'stone_cup'), itemCount(s(), 'stone_cup_full')]).toEqual([1, 0]);
    expect(s().player.hp).toBeCloseTo(1 + playerStats(s(), g.mods()).maxHp / 5, 5);
  });

  it('makes a meal last a tenth longer out of a blue bowl', () => {
    have({ herb_braised_meat: 2 });
    g.eatAtHome('herb_braised_meat');
    const plain = s().buffs.find((b) => b.id === MEAL_BUFF_ID)!.remainingSec;
    have({ furn_clayBowlThumb: 1 });
    g.eatAtHome('herb_braised_meat');
    expect(s().buffs.find((b) => b.id === MEAL_BUFF_ID)!.remainingSec).toBeCloseTo(plain * 1.1, 5);
  });

  it('locks what is laid in the camphor chest, and only with a chest', () => {
    have({ spirit_grass: 5 });
    expect(g.putInChest('spirit_grass')).toBe(false);
    have({ furn_camphorChest: 1 });
    expect([g.putInChest('spirit_grass'), g.putInChest('spirit_grass'), isLocked(s(), 'spirit_grass'), inChest(s())]).toEqual([true, false, true, ['spirit_grass']]);
    expect([g.takeFromChest('spirit_grass'), isLocked(s(), 'spirit_grass')]).toEqual([true, false]);
  });

  it('fits a boat only when there is one, and each thing once', () => {
    have({ boat_sail: 2 });
    expect([g.fitBoat('sail'), g.takeBoat(), g.takeBoat(), g.fitBoat('sail'), g.fitBoat('sail')]).toEqual([false, true, false, true, false]);
    expect(itemCount(s(), 'boat_sail')).toBe(1);
  });
});

describe('deliveries', () => {
  const order = { id: 'heron.jar', land: 'willowmere', wants: [{ itemId: 'wine_jar', qty: 2 }] };
  it('are three in a week with the town board’s own, and pay once each', () => {
    const land = ['willowmere', 'azureForest', 'cloudrest', 'redDust'].find((x) => settlementOf(x))!;
    const town = settlementOf(land)!.id;
    const o = { ...order, land };
    have({ wine_jar: 20 });
    const stones = s().spiritStones;
    expect(ordersLeft(s(), land)).toBe(3);
    expect(g.deliver(o)).toBe(orderPay(o));
    expect(s().spiritStones).toBe(stones + orderPay(o));
    expect(boardFor(s(), town).length).toBeLessThanOrEqual(2);
    g.deliver(o); g.deliver(o);
    expect([g.deliver(o), ordersLeft(s(), land), boardFor(s(), town).length, itemCount(s(), 'wine_jar')]).toEqual([0, 0, 0, 14]);
    expect(orderWhy(s(), o)).toContain('this week');
    s().time.worldSec += 7 * DAY_REAL_SEC;
    expect(ordersLeft(s(), land)).toBe(3);
  });

  it('are refused without the goods, and may not be written for more than their most', () => {
    const o = { ...order, land: s().map.regionId };
    expect(g.deliver(o)).toBe(0);
    expect(ordersLeft(s(), o.land)).toBe(3);
    expect(fairOrder({ ...o, wants: [{ itemId: 'spirit_grass', qty: ORDER_WORTH_MOST * 2 }] })).toBe(false);
    expect([fairOrder({ ...o, land: 'nowhere' }), fairOrder({ ...o, wants: [] }), fairOrder({ ...o, wants: [{ itemId: 'spirit_grass', qty: -1 }] })]).toEqual([false, false, false]);
  });
});

describe('spiritual sense at a place', () => {
  it('is felt at the number and not under it', () => {
    s().player.realm = 3;
    const n = spiritualSense(s());
    expect(n).toBeGreaterThanOrEqual(senseOfRealm(3));
    expect([senses(s(), n), senses(s(), n + 1)]).toEqual([true, false]);
  });
});

it('every deed can be written down at a place, and nothing that is made can', () => {
  for (const p of PIECES) expect(fairGain({ piece: p.id }), p.id).toBe(!p.makes && !p.uses && !p.from);
});
