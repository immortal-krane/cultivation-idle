import { describe, expect, it } from 'vitest';
import { COMPANION_BY_ID } from '../data/companions';
import { FRIEND_AFFINITY } from '../data/friendship';
import { ITEMS } from '../data/items';
import { marketPays } from '../data/settlements';
import { SKILL_ACTIONS } from '../data/skills';
import { TRIAL_BOND_REALMS } from '../data/trials';
import { WORLD_LIT_LEVEL } from '../data/worlds';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { consignBlocker } from './systems/auction';
import { answerAsk, askBlocker } from './systems/companionAsks';
import { affinity, giftableQty, giftCheck, giveGift, meetCompanion } from './systems/companions';
import { tradeBlocker, tradeOffer } from './systems/friendship';
import { haveAnyGrade, haveForCost, itemCount, payAnyGrade, payCost } from './systems/inventory';
import { isNatal, lastNatalCopy, lostBonds, NATAL_KEPT, natalGrowth, natalSpares, partingBlocker } from './systems/natal';
import { handInBlocker, orderPieces } from './systems/sectWork';
import { isJunk, junkForSale, junkMarkBlocker } from './systems/settlement';
import { monumentSwords } from './systems/worldGrowth';

// The last copy of a natal treasure stays in your hands (audit finding AD-0077). The forge and
// merging always left the copy a bond lives in; a market, the auction house, a gift and the junk
// sale took it, and the bond was left naming a piece you no longer held. A spare may still go.

const SWORD = 'iron_sword';
const ROBE = 'hemp_robe';
/** Lin Tian treasures this one, so a friend's trade and a companion's wish reach for it. */
const LOVED = 'star_iron_sword';
const NOW = Date.UTC(2026, 10, 26, 12);

/** A cultivator standing in a town with a market and an auction house, wearing nothing. */
function game(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({
    name: 'Keeper',
    gender: 'female',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'basicBreathing',
    path: 'jian',
  });
  g.save = () => {};
  g.saveNow = () => true;
  const s = g.state;
  s.map.regionId = 'azureFoothills';
  s.action = null;
  s.player.realm = 3;
  s.spiritStones = 1000;
  // Nothing worn, so the ring holds every copy a test counts.
  for (const slot of Object.keys(s.equipment) as (keyof typeof s.equipment)[]) s.equipment[slot] = null;
  delete s.bank[SWORD];
  delete s.bank[ROBE];
  return g;
}

/** This many of the piece in the ring, one of them bound as the natal treasure, the way the page binds it. */
function bound(copies: number, itemId = SWORD): Game {
  const g = game();
  g.state.bank[itemId] = copies;
  expect(g.bindNatal(itemId)).toBe(true);
  return g;
}

/** The same, with the bonded copy worn and this many more in the ring. */
function boundAndWorn(inRing: number): Game {
  const g = game();
  g.state.equipment.weapon = SWORD;
  if (inRing > 0) g.state.bank[SWORD] = inRing;
  expect(g.bindNatal(SWORD)).toBe(true);
  return g;
}

describe('the only copy of a natal treasure, lying in the ring', () => {
  it('is not sold at a market, and the chronicle says why', () => {
    const g = bound(1);
    const s = g.state;
    expect(g.sellGoods(SWORD, 1)).toBe(false);
    expect(itemCount(s, SWORD)).toBe(1);
    expect(s.spiritStones).toBe(1000);
    expect(isNatal(s, SWORD)).toBe(true);
    expect(s.log.at(-1)?.text).toBe(`${ITEMS[SWORD].name} is bound as your natal treasure. Release the bond first, or keep a spare.`);
    // The old way of selling, which the pages no longer use, is shut too.
    g.sell(SWORD, 1);
    expect(itemCount(s, SWORD)).toBe(1);
    expect(s.spiritStones).toBe(1000);
  });

  it('is not consigned to the auction house', () => {
    const g = bound(1);
    const s = g.state;
    expect(g.consignItem(SWORD, 1)).toBe(false);
    expect(itemCount(s, SWORD)).toBe(1);
    expect(s.auction.consignments).toHaveLength(0);
    expect(consignBlocker(s, SWORD, 1)).toBe(NATAL_KEPT);
    expect(NATAL_KEPT).toBe('Bound as your natal treasure. Release the bond first, or keep a spare.');
  });

  it('is not given to a companion, and the day’s gift is not used up', () => {
    const g = bound(1);
    const s = g.state;
    meetCompanion(g, 'huaLian');
    expect(giveGift(g, 'huaLian', SWORD, NOW)).toBeNull();
    expect(itemCount(s, SWORD)).toBe(1);
    expect(affinity(s, 'huaLian')).toBe(0);
    expect(giftCheck(s, 'huaLian', NOW).ok).toBe(true);
    expect(giftableQty(s, SWORD)).toBe(0);
    expect(s.log.at(-1)?.text).toMatch(/bound as your natal treasure/);
  });

  it('cannot be marked as junk, and is in no junk sale', () => {
    const g = bound(1);
    const s = g.state;
    g.toggleJunk(SWORD);
    expect(s.junk).not.toContain(SWORD);
    expect(junkMarkBlocker(s, SWORD)).toBe(NATAL_KEPT);
    expect(isJunk(s, SWORD)).toBe(false);
    expect(junkForSale(s).some((j) => j.itemId === SWORD)).toBe(false);
  });

  it('carrying a junk mark from before, it is still in no junk sale, and the mark comes off', () => {
    const g = bound(1);
    const s = g.state;
    s.junk = [SWORD];
    expect(isJunk(s, SWORD)).toBe(false);
    expect(junkForSale(s).some((j) => j.itemId === SWORD)).toBe(false);
    expect(g.sellJunk()).toBe(0);
    expect(g.sellJunkToPedlar()).toBe(0);
    expect(itemCount(s, SWORD)).toBe(1);
    expect(s.spiritStones).toBe(1000);
    // A mark already there can be taken off.
    expect(junkMarkBlocker(s, SWORD)).toBeNull();
    g.toggleJunk(SWORD);
    expect(s.junk).not.toContain(SWORD);
  });

  it('a second bond is kept the same way as the first', () => {
    const g = bound(1);
    const s = g.state;
    s.trials.done.push(TRIAL_BOND_REALMS[0]);
    s.bank[ROBE] = 1;
    expect(g.bindNatal(ROBE)).toBe(true);
    expect(s.natalExtra[0].itemId).toBe(ROBE);
    expect(g.sellGoods(ROBE, 1)).toBe(false);
    expect(g.consignItem(ROBE, 1)).toBe(false);
    expect(itemCount(s, ROBE)).toBe(1);
  });

  it('can go once the bond is released', () => {
    const g = bound(1);
    const s = g.state;
    expect(g.releaseNatal(0)).toBe(true);
    expect(g.sellGoods(SWORD, 1)).toBe(true);
    expect(itemCount(s, SWORD)).toBe(0);
    expect(s.spiritStones).toBe(1000 + marketPays(SWORD));
  });
});

describe('a spare of a natal treasure may go', () => {
  it('with two copies, one is sold and the bond keeps its piece', () => {
    const g = bound(2);
    const s = g.state;
    expect(natalSpares(s, SWORD)).toBe(1);
    // Asking for both sells the spare and no more.
    expect(g.sellGoods(SWORD, 2)).toBe(true);
    expect(itemCount(s, SWORD)).toBe(1);
    expect(s.spiritStones).toBe(1000 + marketPays(SWORD));
    expect(isNatal(s, SWORD)).toBe(true);
    expect(lostBonds(s)).toEqual([]);
    expect(g.sellGoods(SWORD, 1)).toBe(false);
    expect(itemCount(s, SWORD)).toBe(1);
  });

  it('with two copies, one is consigned and the bond keeps its piece', () => {
    const g = bound(2);
    const s = g.state;
    expect(consignBlocker(s, SWORD, 2)).toBe('One of these is your natal treasure and stays. Only 1 can go.');
    expect(g.consignItem(SWORD, 2)).toBe(false);
    expect(itemCount(s, SWORD)).toBe(2);
    expect(consignBlocker(s, SWORD, 1)).toBeNull();
    expect(g.consignItem(SWORD, 1)).toBe(true);
    expect(itemCount(s, SWORD)).toBe(1);
    expect(isNatal(s, SWORD)).toBe(true);
    expect(consignBlocker(s, SWORD, 1)).toBe(NATAL_KEPT);
  });

  it('with two copies, one is given and the bond keeps its piece', () => {
    const g = bound(2);
    const s = g.state;
    meetCompanion(g, 'huaLian');
    expect(giftableQty(s, SWORD)).toBe(1);
    // Asking to give five gives the one spare.
    expect(giveGift(g, 'huaLian', SWORD, NOW, 5)).not.toBeNull();
    expect(itemCount(s, SWORD)).toBe(1);
    expect(isNatal(s, SWORD)).toBe(true);
  });

  it('with three copies marked as junk, the junk sale takes two', () => {
    const g = bound(3);
    const s = g.state;
    expect(junkMarkBlocker(s, SWORD)).toBeNull();
    g.toggleJunk(SWORD);
    expect(s.junk).toContain(SWORD);
    expect(junkForSale(s).find((j) => j.itemId === SWORD)).toEqual({ itemId: SWORD, qty: 2, paid: marketPays(SWORD) * 2 });
    expect(g.sellJunk()).toBe(marketPays(SWORD) * 2);
    expect(itemCount(s, SWORD)).toBe(1);
    // The mark is still on it, and the last copy is no longer junk.
    expect(junkForSale(s).some((j) => j.itemId === SWORD)).toBe(false);
    expect(g.sellJunkToPedlar()).toBe(0);
    expect(itemCount(s, SWORD)).toBe(1);
  });

  it('a goal that keeps one back is met by the bonded copy, not added to it', () => {
    const g = bound(3);
    const s = g.state;
    g.toggleJunk(SWORD);
    s.goals.push({ itemId: SWORD, qty: 1 } as (typeof s.goals)[number]);
    expect(junkForSale(s).find((j) => j.itemId === SWORD)?.qty).toBe(2);
    s.goals[s.goals.length - 1].qty = 2;
    expect(junkForSale(s).find((j) => j.itemId === SWORD)?.qty).toBe(1);
  });
});

describe('a worn natal treasure with one more in the ring', () => {
  it('lets the one in the ring be sold', () => {
    const g = boundAndWorn(1);
    const s = g.state;
    expect(natalSpares(s, SWORD)).toBe(1);
    expect(g.sellGoods(SWORD, 1)).toBe(true);
    expect(itemCount(s, SWORD)).toBe(0);
    expect(s.equipment.weapon).toBe(SWORD);
    expect(lostBonds(s)).toEqual([]);
  });

  it('lets the one in the ring be consigned', () => {
    const g = boundAndWorn(1);
    expect(consignBlocker(g.state, SWORD, 1)).toBeNull();
    expect(g.consignItem(SWORD, 1)).toBe(true);
    expect(itemCount(g.state, SWORD)).toBe(0);
  });

  it('lets the one in the ring be given', () => {
    const g = boundAndWorn(1);
    meetCompanion(g, 'huaLian');
    expect(giveGift(g, 'huaLian', SWORD, NOW)).not.toBeNull();
    expect(itemCount(g.state, SWORD)).toBe(0);
  });

  it('lets the one in the ring be marked and sold as junk', () => {
    const g = boundAndWorn(1);
    const s = g.state;
    g.toggleJunk(SWORD);
    expect(junkForSale(s).find((j) => j.itemId === SWORD)?.qty).toBe(1);
    expect(g.sellJunk()).toBe(marketPays(SWORD));
    expect(itemCount(s, SWORD)).toBe(0);
    expect(s.equipment.weapon).toBe(SWORD);
  });
});

describe('a piece that is not a natal treasure', () => {
  it('is sold, consigned, given and junked as before', () => {
    expect(marketPays(SWORD)).toBeGreaterThan(0);

    const sold = game();
    sold.state.bank[SWORD] = 2;
    expect(partingBlocker(sold.state, SWORD, 2)).toBeNull();
    expect(lastNatalCopy(sold.state, SWORD)).toBe(false);
    expect(sold.sellGoods(SWORD, 2)).toBe(true);
    expect(itemCount(sold.state, SWORD)).toBe(0);
    expect(sold.state.spiritStones).toBe(1000 + marketPays(SWORD) * 2);

    const old = game();
    old.state.bank[SWORD] = 2;
    old.sell(SWORD, 2);
    expect(itemCount(old.state, SWORD)).toBe(0);

    const consigned = game();
    consigned.state.bank[SWORD] = 1;
    expect(consignBlocker(consigned.state, SWORD, 1)).toBeNull();
    expect(consigned.consignItem(SWORD, 1)).toBe(true);
    expect(itemCount(consigned.state, SWORD)).toBe(0);

    const given = game();
    given.state.bank[SWORD] = 3;
    meetCompanion(given, 'huaLian');
    expect(giftableQty(given.state, SWORD)).toBe(3);
    expect(giveGift(given, 'huaLian', SWORD, NOW, 3)).not.toBeNull();
    expect(itemCount(given.state, SWORD)).toBe(0);

    const junked = game();
    junked.state.bank[SWORD] = 1;
    junked.toggleJunk(SWORD);
    expect(junked.state.junk).toContain(SWORD);
    expect(junkForSale(junked.state).find((j) => j.itemId === SWORD)?.qty).toBe(1);
    expect(junked.sellJunk()).toBe(marketPays(SWORD));
    expect(itemCount(junked.state, SWORD)).toBe(0);
  });

  it('a gift of something you do not hold is refused and changes nothing', () => {
    const g = game();
    meetCompanion(g, 'huaLian');
    expect(giveGift(g, 'huaLian', SWORD, NOW)).toBeNull();
    expect(affinity(g.state, 'huaLian')).toBe(0);
    expect(giftCheck(g.state, 'huaLian', NOW).ok).toBe(true);
  });
});

describe('the same fault elsewhere in the ring', () => {
  /** Lin Tian is a rival, so known from the start; warm enough to trade. */
  function friendOfLinTian(copies: number): Game {
    const g = bound(copies, LOVED);
    g.state.companions.affinity.linTian = FRIEND_AFFINITY;
    g.invalidate();
    return g;
  }

  it('a friend’s trade does not take the bonded copy of what they treasure', () => {
    expect(ITEMS[LOVED].equip).toBeTruthy();
    const g = friendOfLinTian(1);
    const s = g.state;
    expect(haveAnyGrade(s, LOVED)).toBe(0);
    // He asks for the least dear thing he treasures instead, and "you have none" is true of that.
    const wants = tradeOffer(s, 'linTian')!.wants;
    expect(wants).not.toBe(LOVED);
    expect(tradeBlocker(s, 'linTian')).toBe(`${COMPANION_BY_ID.linTian.name} would trade for ${ITEMS[wants].name}, and you have none.`);
    expect(g.tradeWithFriend('linTian')).toBe(false);
    expect(itemCount(s, LOVED)).toBe(1);
  });

  it('a friend’s trade says why none counts, where what is asked for is the piece you have bound', () => {
    // Today no friend asks for gear first (it is never the least dear thing they treasure), so one is
    // made to here: the words must not say "you have none" beside a ring that shows one.
    const def = COMPANION_BY_ID.linTian;
    const loves = def.loves;
    def.loves = [LOVED];
    try {
      const g = friendOfLinTian(1);
      expect(tradeOffer(g.state, 'linTian')!.wants).toBe(LOVED);
      expect(tradeBlocker(g.state, 'linTian')).toBe(`${def.name} would trade for ${ITEMS[LOVED].name}. The only one you hold is your natal treasure, and it stays.`);
      expect(g.tradeWithFriend('linTian')).toBe(false);
      expect(itemCount(g.state, LOVED)).toBe(1);
      // Holding none at all, the old words stand.
      expect(g.releaseNatal(0)).toBe(true);
      delete g.state.bank[LOVED];
      expect(tradeBlocker(g.state, 'linTian')).toBe(`${def.name} would trade for ${ITEMS[LOVED].name}, and you have none.`);
    } finally {
      def.loves = loves;
    }
  });

  it('a friend’s trade takes a spare of it', () => {
    const g = friendOfLinTian(2);
    const s = g.state;
    expect(haveAnyGrade(s, LOVED)).toBe(1);
    expect(tradeBlocker(s, 'linTian')).toBeNull();
    expect(g.tradeWithFriend('linTian')).toBe(true);
    expect(itemCount(s, LOVED)).toBe(1);
    expect(isNatal(s, LOVED)).toBe(true);
  });

  it('a companion’s wish for it is not answered with the bonded copy', () => {
    const g = bound(1, LOVED);
    const s = g.state;
    s.companions.ask = { id: 'linTian', kind: 'gift', itemId: LOVED, qty: 1, monsterId: null, since: 0, regionId: null, untilDay: 1e9, text: '' };
    // The ring shows one, so the wish says why it does not count.
    expect(askBlocker(s)).toBe(`You need 1 ${ITEMS[LOVED].name}. The only one you hold is your natal treasure, and it stays.`);
    expect(answerAsk(g)).toBeNull();
    expect(payAnyGrade(s, LOVED, 1)).toBe(false);
    expect(itemCount(s, LOVED)).toBe(1);
    s.bank[LOVED] = 2;
    expect(askBlocker(s)).toBeNull();
    expect(answerAsk(g)).not.toBeNull();
    expect(itemCount(s, LOVED)).toBe(1);
  });

  it('a wish says why its count is short of the ring, and only then', () => {
    const wish = (qty: number) => ({ id: 'linTian', kind: 'gift' as const, itemId: LOVED, qty, monsterId: null, since: 0, regionId: null, untilDay: 1e9, text: '' });
    const name = ITEMS[LOVED].name;
    // Three asked for, three in the ring, and one of them is the bonded copy.
    const three = bound(3, LOVED);
    three.state.companions.ask = wish(3);
    expect(askBlocker(three.state)).toBe(`You need 3 ${name}. One you hold is your natal treasure, and it stays.`);
    three.state.companions.ask = wish(2);
    expect(askBlocker(three.state)).toBeNull();
    // The bonded copy worn, none in the ring: the ring shows none, and the plain words stand.
    const worn = game();
    worn.state.equipment.weapon = LOVED;
    expect(worn.bindNatal(LOVED)).toBe(true);
    worn.state.companions.ask = wish(1);
    expect(askBlocker(worn.state)).toBe(`You need 1 ${name}.`);
    // Not bound at all, and none held.
    const none = game();
    none.state.companions.ask = wish(1);
    expect(askBlocker(none.state)).toBe(`You need 1 ${name}.`);
    // Not bound, two short of three.
    none.state.bank[LOVED] = 1;
    none.state.companions.ask = wish(3);
    expect(askBlocker(none.state)).toBe(`You need 3 ${name}.`);
  });

  it('the sect hall’s order of weapons and robes is not offered the bonded copy', () => {
    const one = bound(1);
    expect(orderPieces(one.state, 'weapon').some((p) => p.itemId === SWORD)).toBe(false);
    expect(handInBlocker(one.state, 'weapon', SWORD, 1)).toBe(NATAL_KEPT);
    const two = bound(2);
    expect(orderPieces(two.state, 'weapon').find((p) => p.itemId === SWORD)?.qty).toBe(1);
    expect(handInBlocker(two.state, 'weapon', SWORD, 1)).toBeNull();
    expect(handInBlocker(two.state, 'weapon', SWORD, 2)).toMatch(/Only 1 can go/);
    const plain = game();
    plain.state.bank[SWORD] = 2;
    expect(orderPieces(plain.state, 'weapon').find((p) => p.itemId === SWORD)?.qty).toBe(2);
  });

  it('a broken monument is not restored with the bonded copy', () => {
    const region = 'Sword & Martial Paths';
    const one = bound(1);
    one.state.player.realm = 12;
    one.state.daos.sword.level = WORLD_LIT_LEVEL;
    expect(monumentSwords(one.state, 'sword')).not.toContain(SWORD);
    expect(one.worldRuleAct({ kind: 'monument', itemId: SWORD }, 'sword', region)).toBe(false);
    expect(itemCount(one.state, SWORD)).toBe(1);

    const two = bound(2);
    two.state.player.realm = 12;
    two.state.daos.sword.level = WORLD_LIT_LEVEL;
    expect(monumentSwords(two.state, 'sword')).toContain(SWORD);
    expect(two.worldRuleAct({ kind: 'monument', itemId: SWORD }, 'sword', region)).toBe(true);
    expect(itemCount(two.state, SWORD)).toBe(1);
    expect(monumentSwords(two.state, 'sword')).not.toContain(SWORD);
  });
});

describe('what the ring holds still counts as held', () => {
  it('a bonded copy in the ring counts toward "until you hold", and no cost takes it', () => {
    // The queue reads haveForCost as how many you hold (a craft or a hunt "until you hold N"), so it
    // agrees with the ring. Paying is another matter: the bonded copy is never taken.
    const g = bound(1);
    expect(haveForCost(g.state, SWORD)).toBe(1);
    expect(payCost(g.state, SWORD, 1)).toBe(false);
    expect(itemCount(g.state, SWORD)).toBe(1);
    const two = bound(2);
    expect(haveForCost(two.state, SWORD)).toBe(2);
    expect(payCost(two.state, SWORD, 1)).toBe(true);
    expect(itemCount(two.state, SWORD)).toBe(1);
  });

  it('no recipe takes a piece of gear as an input', () => {
    // If this fails, a cost now names gear: haveForCost counts a natal treasure's bonded copy and
    // payCost will not take it, so that recipe would read as affordable and go unpaid. Make its
    // count leave the bonded copy out (as haveAnyGrade does) before shipping it.
    const takers = Object.values(SKILL_ACTIONS)
      .filter((a) => a.inputs.some((i) => ITEMS[i.itemId]?.equip))
      .map((a) => a.id);
    expect(takers).toEqual([]);
  });
});

describe('a bond already left on nothing', () => {
  /** A save from before the fix: the bond names a sword tempered four realms on, and the sword is gone. */
  function stranded(): Game {
    const g = game();
    g.state.natal = { itemId: SWORD, realm: 4 };
    return g;
  }

  it('is listed, and is not taken away', () => {
    const g = stranded();
    const s = g.state;
    expect(lostBonds(s)).toEqual([{ bond: 0, itemId: SWORD, realm: 4 }]);
    expect(s.natal).toEqual({ itemId: SWORD, realm: 4 });
    // Loading the save leaves it as it is.
    const back = deserialize(serialize(s));
    expect(back.natal).toEqual({ itemId: SWORD, realm: 4 });
    expect(lostBonds(back)).toEqual([{ bond: 0, itemId: SWORD, realm: 4 }]);
  });

  it('takes the same piece back with all it had grown, if you come by one again', () => {
    const g = stranded();
    const s = g.state;
    s.bank[SWORD] = 1;
    expect(lostBonds(s)).toEqual([]);
    expect(isNatal(s, SWORD)).toBe(true);
    expect(s.natal.realm).toBe(4);
    expect(natalGrowth(s, SWORD, 'attackFlat')).toBeGreaterThan(1);
    // And it is the bonded copy again: it does not go.
    expect(g.sellGoods(SWORD, 1)).toBe(false);
  });

  it('can be released, which empties the bond', () => {
    const g = stranded();
    const s = g.state;
    expect(g.releaseNatal(lostBonds(s)[0].bond)).toBe(true);
    expect(s.natal).toEqual({ itemId: null, realm: 0 });
    expect(lostBonds(s)).toEqual([]);
  });

  it('a bond whose piece is worn or in the ring is not listed', () => {
    expect(lostBonds(bound(1).state)).toEqual([]);
    expect(lostBonds(boundAndWorn(0).state)).toEqual([]);
    expect(lostBonds(game().state)).toEqual([]);
  });
});
