import { describe, expect, it } from 'vitest';
import { FISH_BY_ID, LIKED_MULT, POND_BREED_SEC, POND_FISHING_HALF, POND_MAX, POND_PER_SPRING, SPIRIT_CHANCE, WATERS } from '../data/fishing';
import { xpForLevel } from './xp';
import { TREE_STAGES } from '../data/garden';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { deserialize, serialize } from './save';
import { fertiliserYield, gardenFull, treeStage } from './systems/garden';
import { CROP_BY_ID } from '../data/farming';
import { FERTILISER_BY_ID } from '../data/garden';
import { addItem, itemCount } from './systems/inventory';
import { completeAction, skillLevel } from './systems/skills';
import { caughtHere, pondBreedSec, pondMax, spiritChance } from './systems/fishing';
import { plotCount } from './systems/farming';
import { equipTool } from './systems/crafting';
import { gatherToolBonus } from './systems/enchanting';
import { effectiveInterval } from './systems/skills';
import { installWorker, setWorkerAction } from './systems/puppets';

// Roadmap stage 58, Release 4: the spirit garden and Fishing.

describe('the spirit garden', () => {
  it('each fertiliser does most for the crop it suits', () => {
    const ginseng = CROP_BY_ID.jadeGinseng;
    const lotus = CROP_BY_ID.dewLotus;
    expect(fertiliserYield(FERTILISER_BY_ID.beast_manure, ginseng)).toBeGreaterThan(fertiliserYield(FERTILISER_BY_ID.beast_manure, lotus));
    expect(fertiliserYield(FERTILISER_BY_ID.spring_silt, lotus)).toBeGreaterThan(fertiliserYield(FERTILISER_BY_ID.pill_dregs, lotus));
  });

  it('the Beast Pen and Spirit Spring give their fertiliser every two hours', () => {
    const game = newSimGame(1);
    game.state.abode.rooms.beastPen = 1;
    game.state.abode.rooms.spiritSpring = 1;
    game.simulate(0.1, 0.05);
    const manure = itemCount(game.state, 'beast_manure');
    game.state.time.worldSec += 4 * 3600;
    game.simulate(0.1, 0.05);
    expect(itemCount(game.state, 'beast_manure') - manure).toBe(2);
    expect(itemCount(game.state, 'spring_silt')).toBeGreaterThanOrEqual(2);
  });

  it('the tree is planted once, grows from harvests and keeps across lives', () => {
    const game = newSimGame(2);
    game.plantTree();
    expect(game.state.legacy.spiritTree, 'no Herb Garden yet').toBeUndefined();
    game.state.abode.rooms.herbGarden = 1;
    game.plantTree();
    expect(treeStage(game.state)).toBe(0);
    game.state.legacy.spiritTree!.growth = TREE_STAGES[3].growth;
    expect(treeStage(game.state)).toBe(3);
    expect(game.mods().qiRegenPct).toBeGreaterThan(0);
    const back = deserialize(serialize(game.state));
    expect(back.legacy.spiritTree?.growth).toBe(TREE_STAGES[3].growth);
  });

  it('a full garden takes a fifth off the arrays’ upkeep', () => {
    const game = newSimGame(3);
    game.state.abode.rooms.herbGarden = 1;
    const n = plotCount(game.state);
    expect(gardenFull(game.state, n)).toBe(false);
    for (let i = 0; i < n; i++) game.state.farming.plots[i] = { crop: 'spiritRice', growthSec: 0, fertilized: false };
    expect(gardenFull(game.state, n)).toBe(true);
  });
});

describe('Fishing', () => {
  it('has a cast for every water and bait, and a dish for every water', () => {
    for (const w of WATERS) {
      expect(SKILL_ACTIONS[`fish_${w.id}_bait_worms`]?.skill).toBe('fishing');
      expect(SKILL_ACTIONS[`cook_dish_${w.id}`]?.inputs.map((i) => i.itemId)).toEqual([w.fish[0].id, w.fish[1].id]);
    }
  });

  it('teaches about as much a second as the other gathering crafts, bait included', () => {
    const all = Object.values(SKILL_ACTIONS);
    const crafts = ['herbGathering', 'mining', 'woodcutting', 'divination'] as const;
    const others = (lv: number) => crafts.reduce((n, c) => n + Math.max(...all.filter((a) => a.skill === c && a.level <= lv).map((a) => a.xp / a.intervalSec)), 0) / crafts.length;
    // A cast with the bait it eats made first, at the best of what the level opens.
    const fishing = (lv: number) => Math.max(...all.filter((a) => a.fishing && a.level <= lv).map((a) => {
      const bait = all.find((b) => b.outputs.some((o) => o.itemId === a.inputs[0].itemId))!;
      const share = 1 / bait.outputs[0].qty;
      return (a.xp + bait.xp * share) / (a.intervalSec + bait.intervalSec * share);
    }));
    // From each water's or bait's own level up to the next: the average over the stretch is what is levelled.
    for (const [from, to] of [[1, 15], [15, 33], [33, 50], [50, 72], [72, 85], [85, 101], [101, 107], [107, 113], [113, 119]]) {
      let mine = 0;
      let theirs = 0;
      for (let lv = from; lv < to; lv++) {
        mine += 1 / fishing(lv);
        theirs += 1 / others(lv);
      }
      const ratio = theirs / mine;
      expect(ratio, `levels ${from} to ${to - 1}`).toBeGreaterThan(0.85);
      expect(ratio, `levels ${from} to ${to - 1}`).toBeLessThan(1.1);
    }
  });

  it('a spirit fish bites four times as often on the bait it likes', () => {
    const w = WATERS[0];
    expect(spiritChance(w.id, w.fish[1].likes)).toBeCloseTo(SPIRIT_CHANCE * LIKED_MULT);
    expect(spiritChance(w.id, 'bait_pearl')).toBeCloseTo(SPIRIT_CHANCE);
  });

  it('a cast spends its bait, lands a fish and writes it in the fish book', () => {
    const game = newSimGame(4);
    game.state.player.realm = Math.max(game.state.player.realm, 1);
    const cast = SKILL_ACTIONS.fish_stream_bait_worms;
    addItem(game.state, 'bait_worms', 3);
    expect(completeAction(game, cast)).toBe(true);
    expect(itemCount(game.state, 'bait_worms')).toBe(2);
    const caught = caughtHere(game.state, cast.id);
    expect(caught.length).toBe(1);
    expect(FISH_BY_ID[caught[0]]).toBeTruthy();
    expect(itemCount(game.state, caught[0])).toBeGreaterThan(0);
  });

  it('the pond breeds a pair up to its fill', () => {
    const game = newSimGame(5);
    game.state.abode.rooms.spiritSpring = 1;
    addItem(game.state, 'jade_carp', 2);
    game.stockPond('jade_carp');
    expect(game.state.fishing?.pond?.count).toBe(2);
    // Every pair breeds each brood: 2, 3, 4, 6.
    game.state.time.worldSec += pondBreedSec(game.state) * 3;
    game.simulate(0.1, 0.05);
    expect(game.state.fishing?.pond?.count).toBe(6);
    game.emptyPond(true);
    expect(itemCount(game.state, 'jade_carp')).toBe(4);
    expect(game.state.fishing?.pond?.count).toBe(2);
  });

  it('the pond widens with the Spirit Spring and breeds faster for a skilled angler (Adorian)', () => {
    const game = newSimGame(5);
    game.state.abode.rooms.spiritSpring = 1;
    expect(pondMax(game.state)).toBe(POND_MAX);
    game.state.abode.rooms.spiritSpring = 10;
    expect(pondMax(game.state)).toBe(POND_MAX + 9 * POND_PER_SPRING);
    const slow = pondBreedSec(game.state);
    game.state.skills.fishing.xp = xpForLevel(99);
    const level = skillLevel(game.state, 'fishing');
    expect(level).toBeGreaterThan(1);
    expect(pondBreedSec(game.state)).toBeCloseTo(POND_BREED_SEC / (1 + level / POND_FISHING_HALF));
    expect(pondBreedSec(game.state)).toBeLessThan(slow);
    addItem(game.state, 'jade_carp', 2);
    game.stockPond('jade_carp');
    game.state.time.worldSec += POND_BREED_SEC * 20;
    game.simulate(0.1, 0.05);
    expect(game.state.fishing?.pond?.count).toBe(pondMax(game.state));
  });
});

// Player reports 2026-12-03: a fishing rod, and worker puppets that fish.
describe('a fishing rod and puppets at the water', () => {
  it('a rod quickens the cast, and an older save holds none', () => {
    const bare = newSimGame(6);
    const rodded = newSimGame(6);
    for (const g of [bare, rodded]) g.state.player.realm = Math.max(g.state.player.realm, 1);
    const cast = SKILL_ACTIONS.fish_stream_bait_worms;
    addItem(rodded.state, 'iron_rod', 1);
    expect(equipTool(rodded, 'iron_rod')).toBe(true);
    expect(gatherToolBonus(rodded.state, 'fishing').speedPct).toBeGreaterThan(0);
    expect(effectiveInterval(rodded, cast)).toBeLessThan(effectiveInterval(bare, cast));
    const raw = JSON.parse(serialize(bare.state));
    raw.version = 155;
    delete raw.crafting.rod;
    delete raw.enchantments.rod;
    const back = deserialize(JSON.stringify(raw));
    expect(back.crafting.rod).toBeNull();
    expect(back.enchantments.rod).toEqual([]);
  });

  it('a gatherer puppet casts with your bait and lands real fish', () => {
    const game = newSimGame(7);
    const s = game.state;
    s.player.realm = Math.max(s.player.realm, 1);
    s.abode.rooms.puppetWorkshop = 1;
    addItem(s, 'puppet_woodenGatherer', 1);
    addItem(s, 'bait_worms', 20);
    expect(installWorker(game, 0, 'puppet_woodenGatherer')).toBe(true);
    setWorkerAction(game, 0, 'fish_stream_bait_worms');
    expect(s.puppets.workers[0].actionId).toBe('fish_stream_bait_worms');
    game.meditate();
    game.simulate(120, 0.25);
    expect(itemCount(s, 'bait_worms')).toBeLessThan(20);
    const caught = caughtHere(s, 'fish_stream_bait_worms');
    expect(caught.length).toBeGreaterThan(0);
    expect(itemCount(s, caught[0])).toBeGreaterThan(0);
  });
});
