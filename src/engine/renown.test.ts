import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS } from '../data/combat';
import { REGION_MAP, neighboursOf } from '../data/map';
import { DEED_RENOWN, FAME_TIERS, INFAMY_TIERS, MASK_EXPOSED_SHARE, NEMESIS_WOUND_PCT, RUMOUR_TAKES } from '../data/renown';
import { SETTLEMENTS } from '../data/settlements';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { witness } from './systems/natures';
import { currentRegionId } from './systems/place';
import {
  blackLots,
  fameOffHere,
  heroBlocker,
  heroOffer,
  infamyMarkupHere,
  maskBlocker,
  nemesisLeftSec,
  renown,
  renownIn,
  tickRenown,
} from './systems/renown';
import { stallsHere, tradeBlocker } from './systems/settlement';

// Your name in the world (roadmap stage 60, Release 3).

function newGame(): Game {
  const game = new Game(createInitialState(13, 0), 'test');
  game.createCharacter({
    name: 'Renown',
    gender: 'male',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return game;
}

function days(game: Game, n: number) {
  for (let i = 0; i < n; i++) {
    game.state.time.worldSec += DAY_REAL_SEC;
    tickRenown(game);
  }
}

const here = (game: Game) => currentRegionId(game.state);

describe('renown: deeds and word spreading', () => {
  it('a kindness raises your fame where you stand, a cruel deed your infamy', () => {
    const game = newGame();
    witness(game, 'kind', 'Helped a farmer');
    expect(renownIn(game.state, here(game)).fame).toBe(DEED_RENOWN.kind!.fame);
    witness(game, 'cruel', 'Robbed a merchant');
    expect(renownIn(game.state, here(game)).infamy).toBe(DEED_RENOWN.cruel!.infamy);
  });

  it('word reaches the lands a road away, slowly and never as loud', () => {
    const game = newGame();
    renown(game.state).lands[here(game)] = { fame: 80, infamy: 0 };
    // The first day only starts the count.
    days(game, 2);
    const n = neighboursOf(here(game)).find((id) => REGION_MAP.some((r) => r.id === id))!;
    const once = renownIn(game.state, n).fame;
    expect(once).toBeGreaterThan(0);
    days(game, 100);
    expect(renownIn(game.state, n).fame).toBeGreaterThan(once);
    expect(renownIn(game.state, n).fame).toBeLessThanOrEqual(40);
  });

  it('never draws from the game\'s random stream', () => {
    const game = newGame();
    renown(game.state).lands[here(game)] = { fame: 80, infamy: 80 };
    const seed = game.state.rng.seed;
    days(game, 60);
    for (let i = 0; i < 20; i++) witness(game, 'cruel', 'Again');
    expect(game.state.rng.seed).toBe(seed);
  });
});

describe('renown: towns that answer', () => {
  /** Stand in a town with a market and a teahouse. */
  function inTown(game: Game) {
    // A town whose land has beasts of its own, so a black stall and a hero's request have something to offer.
    const town = SETTLEMENTS.find(
      (t) => t.venues.includes('market') && t.venues.includes('teahouse') && (REGIONS.find((r) => r.id === t.regionId)?.monsters.some((m) => MONSTERS[m] && !MONSTERS[m].boss) ?? false),
    )!;
    game.state.map.regionId = town.regionId;
    return town;
  }

  it('fame softens a market\'s prices, and infamy dearer ones', () => {
    const game = newGame();
    inTown(game);
    const plain = stallsHere(game.state).find((e) => e.price > 100)!;
    renown(game.state).lands[here(game)] = { fame: FAME_TIERS[1].from, infamy: 0 };
    expect(fameOffHere(game.state)).toBe(FAME_TIERS[1].priceOff);
    expect(stallsHere(game.state).find((e) => e.itemId === plain.itemId)!.price).toBeLessThan(plain.price);
    renown(game.state).lands[here(game)] = { fame: 0, infamy: INFAMY_TIERS[0].from };
    expect(infamyMarkupHere(game.state)).toBeGreaterThan(0);
    expect(stallsHere(game.state).find((e) => e.itemId === plain.itemId)!.price).toBeGreaterThan(plain.price);
  });

  it('notorious, the teahouse shuts its door and a black stall opens', () => {
    const game = newGame();
    inTown(game);
    expect(tradeBlocker(game.state, 'teahouse')).toBeNull();
    expect(blackLots(game.state)).toEqual([]);
    renown(game.state).lands[here(game)] = { fame: 0, infamy: INFAMY_TIERS[1].from };
    expect(tradeBlocker(game.state, 'teahouse')).toMatch(/shuts its door/);
    expect(tradeBlocker(game.state, 'market')).toBeNull();
    const lots = blackLots(game.state);
    expect(lots.length).toBeGreaterThan(0);
    game.state.spiritStones = lots[0].price;
    expect(game.buyBlackLot(lots[0].id)).toBe(true);
    expect(blackLots(game.state).some((l) => l.id === lots[0].id)).toBe(false);
  });

  it('famed, a land asks a hero to put down its beasts, and pays', () => {
    const game = newGame();
    const town = inTown(game);
    expect(heroOffer(game.state)).toBeNull();
    renown(game.state).lands[town.regionId] = { fame: FAME_TIERS[1].from, infamy: 0 };
    const offer = heroOffer(game.state)!;
    expect(game.takeHeroRequest()).toBe(true);
    expect(heroBlocker(game.state)).toMatch(/0 of/);
    game.state.stats[`kill_${offer.monsterId}`] = (game.state.stats[`kill_${offer.monsterId}`] ?? 0) + offer.qty;
    const stones = game.state.spiritStones;
    expect(game.finishHeroRequest()).toBe(true);
    expect(game.state.spiritStones).toBe(stones + offer.stones);
  });
});

describe('renown: rumours', () => {
  it('a rival with a grudge talks where you are famous, and the deed the rumour names answers it', () => {
    const game = newGame();
    const s = game.state;
    s.companions.met.push('linTian');
    s.rivals.linTian.grudge = 3;
    renown(s).lands[here(game)] = { fame: 50, infamy: 0 };
    for (let i = 0; i < 400 && !renown(s).rumour; i++) days(game, 1);
    const rumour = renown(s).rumour!;
    expect(rumour.by).toBe('linTian');
    expect(renownIn(s, rumour.regionId).fame).toBeLessThanOrEqual(50 - RUMOUR_TAKES + 1);
    const before = renownIn(s, rumour.regionId).fame;
    witness(game, rumour.answers[0] as never, 'An answer');
    expect(renown(s).rumour).toBeNull();
    expect(renownIn(s, rumour.regionId).fame).toBeGreaterThanOrEqual(before + rumour.lost);
  });
});

describe('renown: nemeses', () => {
  it('a cruel deed now and then makes a nemesis, who comes back, waits, and fights', () => {
    const game = newGame();
    const s = game.state;
    for (let i = 0; i < 300 && !renown(s).nemesis; i++) {
      s.time.worldSec += 7;
      witness(game, 'cruel', 'A cruel deed');
    }
    const n = renown(s).nemesis!;
    expect(n.name).toBeTruthy();
    expect(nemesisLeftSec(s)).toBeNull();
    while (renown(s).nemesis?.waitingSec === null) days(game, 1);
    expect(nemesisLeftSec(s)).toBeGreaterThan(0);
    const r = game.faceNemesis()!;
    expect(renown(s).nemesis).toBeNull();
    if (!r.result.won) expect(s.buffs.find((b) => b.id === 'nemesisWound')?.modifiers[0].value).toBe(NEMESIS_WOUND_PCT);
  });
});

describe('renown: masks', () => {
  it('from Foundation, deeds in a mask go to its name, until it is seen through', () => {
    const game = newGame();
    const s = game.state;
    expect(maskBlocker(s, 'The Grey Fox')).not.toBeNull();
    s.player.realm = 2;
    expect(maskBlocker(s, s.player.name)).not.toBeNull();
    expect(game.makeMask('The Grey Fox')).toBe(true);
    witness(game, 'cruel', 'Masked');
    const mask = renown(s).mask!;
    if (!mask.exposed) {
      expect(renownIn(s, here(game)).infamy).toBe(0);
      expect(mask.lands[here(game)].infamy).toBeGreaterThan(0);
    }
    // Sooner or later someone sees through it.
    for (let i = 0; i < 500 && !mask.exposed; i++) {
      s.time.worldSec += 3;
      witness(game, 'cruel', 'Masked');
    }
    expect(mask.exposed).toBe(true);
    expect(renownIn(s, here(game)).infamy).toBeGreaterThan(0);
    expect(renownIn(s, here(game)).infamy).toBeLessThanOrEqual(mask.lands[here(game)].infamy * MASK_EXPOSED_SHARE + 1);
    expect(game.wearMask(true)).toBe(false);
  });
});

describe('renown: saves', () => {
  it('an older save starts unknown everywhere', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, unknown>;
    delete raw.renown;
    raw.version = 151;
    const up = upgradeRaw(raw as never) as { renown: { lands: object; mask: unknown } };
    expect(up.renown.lands).toEqual({});
    expect(up.renown.mask).toBeNull();
  });
});
