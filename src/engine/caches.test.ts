import { describe, expect, it } from 'vitest';
import { CACHES_PER_REGION, EXCHANGE_POOL, EXCHANGE_SHELF, EXCHANGE_TOP_REALM, EXCHANGE_WEEK_DAYS, exchangeShelf, TALLY } from '../data/caches';
import { ITEMS } from '../data/items';
import { DAY_REAL_SEC } from '../data/time';
import { newSimGame } from './balance/sim';
import { serialize, upgradeRaw } from './save';
import { cachesLeft, exchangeBlocker, exchangeOffer, isDug } from './systems/caches';
import { addItem, itemCount } from './systems/inventory';
import { bearingWords, placeCaches } from '../world3d/wilds';
import { siteFor } from '../world3d/site';

// Buried caches in the walk and the Tally Exchange (Aprix's treasure hunt).

describe('buried caches', () => {
  it('a land has a few each day, somewhere new each day, on ground you can stand on', () => {
    const site = siteFor('azureFoothills');
    const today = placeCaches('azureFoothills', 10, site.land, site.solids, []);
    const tomorrow = placeCaches('azureFoothills', 11, site.land, site.solids, []);
    expect(today).toHaveLength(CACHES_PER_REGION);
    expect(today).toEqual(placeCaches('azureFoothills', 10, site.land, site.solids, []));
    expect(tomorrow.map((c) => c.x)).not.toEqual(today.map((c) => c.x));
  });

  it('each is dug once a day, holds tallies and something of the land, and a new day buries more', () => {
    const game = newSimGame(3);
    const s = game.state;
    expect(cachesLeft(s, 'azureFoothills')).toBe(CACHES_PER_REGION);
    const got = game.digCache('azureFoothills', 0)!;
    expect(got.find((x) => x.itemId === TALLY)!.qty).toBeGreaterThanOrEqual(3);
    expect(got.length).toBe(2);
    expect(itemCount(s, TALLY)).toBeGreaterThanOrEqual(3);
    expect(game.digCache('azureFoothills', 0)).toBeNull();
    expect(isDug(s, 'azureFoothills', 0)).toBe(true);
    expect(cachesLeft(s, 'azureFoothills')).toBe(CACHES_PER_REGION - 1);
    // Another land's are its own.
    expect(cachesLeft(s, 'blackwindMarsh')).toBe(CACHES_PER_REGION);
    s.time.worldSec += DAY_REAL_SEC;
    expect(isDug(s, 'azureFoothills', 0)).toBe(false);
  });

  it('says which way the nearest lies', () => {
    expect(bearingWords(0, 0, 0, -100)).toBe('far to the north');
    expect(bearingWords(0, 0, 40, 0)).toBe('to the east');
    expect(bearingWords(0, 0, 3, 3)).toBe('close by, here somewhere');
  });
});

describe('the Tally Exchange', () => {
  it('stocks only real things, a few a week, the same all week and for the realm', () => {
    for (const e of EXCHANGE_POOL) expect(ITEMS[e.itemId], e.itemId).toBeTruthy();
    for (const realm of [0, 3, 6, 9, 13, 17]) {
      const shelf = exchangeShelf(5, realm);
      expect(shelf.length, `realm ${realm}`).toBeGreaterThan(0);
      expect(shelf.length).toBeLessThanOrEqual(EXCHANGE_SHELF);
      expect(shelf.every((e) => realm >= e.minRealm && realm <= e.maxRealm)).toBe(true);
    }
    expect(exchangeShelf(5, 6)).toEqual(exchangeShelf(5, 6));
  });

  it('keeps its top shelf past the last realm it stocks for (mrityunjay)', () => {
    for (const week of [3, 4, 5]) {
      const top = exchangeShelf(week, EXCHANGE_TOP_REALM);
      expect(top.length).toBeGreaterThan(0);
      expect(exchangeShelf(week, EXCHANGE_TOP_REALM + 1)).toEqual(top);
      expect(exchangeShelf(week, EXCHANGE_TOP_REALM + 10)).toEqual(top);
    }
  });

  it('takes tallies, one of each a week, and a new week a new shelf', () => {
    const game = newSimGame(7);
    const s = game.state;
    const first = exchangeOffer(s)[0];
    expect(exchangeBlocker(s, first.itemId)).toMatch(/Jade Tallies/);
    addItem(s, TALLY, first.price * 3);
    const before = itemCount(s, first.itemId);
    game.buyFromExchange(first.itemId);
    expect(itemCount(s, first.itemId)).toBe(before + 1);
    expect(itemCount(s, TALLY)).toBe(first.price * 2);
    expect(exchangeBlocker(s, first.itemId)).toMatch(/Already taken/);
    s.time.worldSec += EXCHANGE_WEEK_DAYS * DAY_REAL_SEC;
    expect(exchangeOffer(s).every((e) => !e.bought)).toBe(true);
  });

  it('a save from before has nothing dug and nothing bought', () => {
    const raw = JSON.parse(serialize(newSimGame(3).state));
    raw.version = 67;
    delete raw.caches;
    delete raw.exchange;
    const up = upgradeRaw(raw);
    expect(up.caches).toEqual({ day: -1, dug: [] });
    expect(up.exchange).toEqual({ week: -1, bought: [] });
  });
});
