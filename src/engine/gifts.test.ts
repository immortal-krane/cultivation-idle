import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ENVELOPE_WAGERS, FRIEND_GUARD_CHANCE, GIFT_KINDS, GIFTS_OPENED_PER_DAY, LETTER_LINES, MAX_FRIENDS } from '../data/gifts';
import { ITEMS } from '../data/items';
import { REALMS } from '../data/realms';
import { wagerFor } from '../data/stele';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { giftContents, giftsLeftToday, receiveGift } from './systems/gifts';
import { breakthroughChance } from './systems/cultivation';

// Friends and gifts (roadmap stage 9, second release).

const SQL = readFileSync('supabase/migrations/006_friends_gifts.sql', 'utf8');
// The watch at the door joined the gift kinds later (039).
const GUARD_SQL = readFileSync('supabase/migrations/039_friend_guard_gift.sql', 'utf8');
const NOW = new Date(2026, 10, 4, 12).getTime();

function cultivator(realm = 3): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'Friend', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  return g;
}

describe('what a gift holds', () => {
  it('is chosen by the receiver’s realm, never by the sender', () => {
    for (let realm = 0; realm < REALMS.length; realm++) {
      const s = cultivator(realm).state;
      expect(giftContents(s, 'envelope').stones).toBe(Math.round(wagerFor(realm) * ENVELOPE_WAGERS));
      for (const kind of ['pill', 'feast', 'feed'] as const) {
        const c = giftContents(s, kind);
        expect(ITEMS[c.itemId!], `${kind} at realm ${realm}`).toBeTruthy();
        expect(c.qty).toBeGreaterThan(0);
      }
      expect(ITEMS[giftContents(s, 'pill').itemId!].pill?.heal).toBeGreaterThan(0);
      expect(ITEMS[giftContents(s, 'feast').itemId!].food).toBeTruthy();
    }
    // A higher realm opens a better gift.
    const low = giftContents(cultivator(1).state, 'pill').itemId!;
    const high = giftContents(cultivator(8).state, 'pill').itemId!;
    expect(ITEMS[high].pill!.heal!).toBeGreaterThan(ITEMS[low].pill!.heal!);
  });

  it('is opened into the ring, a letter as a little luck, and only so many a day', () => {
    const g = cultivator();
    const stones = g.state.spiritStones;
    expect(receiveGift(g, 'envelope', 0, 'Lin', NOW)).toMatch(/red envelope/);
    expect(g.state.spiritStones).toBeGreaterThan(stones);
    expect(receiveGift(g, 'letter', 2, 'Lin', NOW)).toContain(LETTER_LINES[2]);
    expect(g.state.buffs.some((b) => b.id === 'friendsLetter')).toBe(true);
    expect(giftsLeftToday(g.state, NOW)).toBe(GIFTS_OPENED_PER_DAY - 2);
    expect(giftsLeftToday(g.state, NOW + 86_400_000)).toBe(GIFTS_OPENED_PER_DAY);
    expect(g.state.stats.giftsReceived).toBe(2);
  });
});

describe('the database', () => {
  it('knows the same gifts, letter lines and friend limit as the game', () => {
    for (const k of GIFT_KINDS) expect(SQL + GUARD_SQL).toContain(`'${k.id}'`);
    // Both the gifts and the receipts accept every kind.
    for (const k of GIFT_KINDS) expect(GUARD_SQL.match(new RegExp(`'${k.id}'`, 'g'))?.length, k.id).toBe(2);
    expect(LETTER_LINES.length).toBeLessThanOrEqual(32);
    expect(SQL).toContain(`>= ${MAX_FRIENDS}`);
  });

  it('lets nobody at the tables directly, and only signed-in players at its functions', () => {
    expect(SQL).toMatch(/revoke all on public\.friend_codes, public\.friend_requests, public\.friends, public\.gifts from anon, authenticated;/);
    expect(SQL).not.toMatch(/grant (select|insert|update|delete)/);
    const fns = [...SQL.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]);
    const granted = SQL.slice(SQL.lastIndexOf('grant execute'));
    for (const fn of fns) expect(granted, fn).toContain(`public.${fn}(`);
    for (const fn of fns) expect(SQL.slice(SQL.indexOf(`function public.${fn}(`)).split('$$;')[0], fn).toContain('security definer');
    expect(SQL.match(/set search_path = ''/g)!.length).toBe(fns.length);
  });
});

describe('the save', () => {
  it('counts the gifts opened today, and fills that in for an old save', () => {
    const g = cultivator();
    receiveGift(g, 'feed', 0, 'Lin', NOW);
    expect(deserialize(serialize(g.state)).online.gifts.opened).toBe(1);
    const old = JSON.parse(serialize(g.state));
    delete old.online.gifts;
    old.version = 74;
    expect(deserialize(JSON.stringify(old)).online.gifts).toEqual({ day: '', opened: 0 });
  });
});

describe('a watch at the door (stage 69)', () => {
  it('a friend online stands guard over your next try, one at a time, and it is spent on that try', () => {
    const g = cultivator();
    receiveGift(g, 'guard', 0, 'Mei', NOW);
    expect(g.state.player.friendGuard).toBe('Mei');
    receiveGift(g, 'guard', 0, 'Bo', NOW);
    expect(g.state.player.friendGuard).toBe('Mei');
    const part = breakthroughChance(g, []).parts.find((p) => p.label.startsWith('Mei keeps watch'));
    expect(part?.value).toBe(FRIEND_GUARD_CHANCE);
    expect(giftContents(g.state, 'guard')).toEqual({ stones: 0, itemId: null, qty: 0 });
  });
});
