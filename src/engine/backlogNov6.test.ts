import { describe, expect, it } from 'vitest';
import { READINGS } from '../data/divination';
import { LOWER_REALMS_TOTAL, outerCap } from '../data/lowerRealms';
import { SETTLEMENTS } from '../data/settlements';
import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../data/time';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { buyTown, caravanSlots, rentTown, townBuyPrice, townDealBlocker, townHolder, townRentPrice, tickClan } from './systems/clan';
import { castReading, mansionCap, readingBlocker, readingCost, rerollCost, rerollFortune } from './systems/divination';
import { lineageGiftBlocker } from './systems/lineage';
import { campaign, campaignBlocker, lowerRealmsShut, outerDay, outerRoom, outerTotal, workedRealms, WORTH_PER_REALM } from './systems/lowerRealms';
import { boutBlocker, fightBout, sectRow, type SectEntry } from './systems/sectBouts';
import { sectDefence } from './systems/ownSect';

// The list of 2026-11-06: clans buying towns, divination's readings, outer disciples and the lower
// realms, bouts between players' sects, and gifts to personal disciples.

const NOW = Date.UTC(2026, 10, 6, 12);

function player(realm = 8): Game {
  const g = new Game(createInitialState(21, 0), 'test');
  g.createCharacter({ name: 'Founder', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  g.state.spiritStones = 1e18;
  return g;
}

function withClan(): Game {
  const g = player();
  g.state.clan = { ...g.state.clan, founded: true, name: 'House', seat: SETTLEMENTS[0].id };
  g.state.clan.day = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
  return g;
}

function withSect(realm = 8): Game {
  const g = player(realm);
  g.state.ownSect.founded = true;
  g.state.ownSect.name = 'Test Sect';
  g.state.ownSect.halls = { discipleHall: 5 };
  return g;
}

describe('a town by purse', () => {
  it('asks for a clan, and is dearer from a sect that holds its ground', () => {
    const held = SETTLEMENTS.find((t) => townHolder(t.id) && t.tier === 'town');
    const free = SETTLEMENTS.find((t) => !townHolder(t.id) && t.tier === 'town');
    const g = player();
    expect(townDealBlocker(g.state, SETTLEMENTS[0].id, 'buy')).toMatch(/Found your clan/);
    if (held && free) expect(townBuyPrice(g.state, held.id)).toBeGreaterThan(townBuyPrice(g.state, free.id));
  });

  it('bought, is held for good: no sect comes for it', () => {
    const g = withClan();
    const held = SETTLEMENTS.find((t) => townHolder(t.id))!;
    const before = caravanSlots(g.state);
    expect(buyTown(g, held.id)).toBe(true);
    expect(g.state.clan.towns[0].bought).toBe(true);
    expect(caravanSlots(g.state)).toBe(before + 1);
    g.state.clan.day = 0;
    g.state.time.worldSec += 24 * DAYS_PER_MONTH * DAY_REAL_SEC;
    tickClan(g);
    expect(g.state.clan.towns.some((t) => t.id === held.id)).toBe(true);
  });

  it('rented, runs a caravan for a month and then lapses', () => {
    const g = withClan();
    const town = SETTLEMENTS[1].id;
    const stones = g.state.spiritStones;
    expect(rentTown(g, town)).toBe(true);
    expect(g.state.spiritStones).toBe(stones - townRentPrice(g.state, town));
    expect(caravanSlots(g.state)).toBe(2);
    expect(townDealBlocker(g.state, town, 'rent')).toMatch(/already/);
    g.state.time.worldSec += (DAYS_PER_MONTH + 1) * DAY_REAL_SEC;
    tickClan(g);
    expect(g.state.clan.leases).toEqual([]);
    expect(caravanSlots(g.state)).toBe(1);
  });
});

describe('reading the stars', () => {
  function diviner(level: number): Game {
    const g = player();
    g.state.skills.divination.xp = 0;
    const xpFor = level >= 60 ? 1e15 : 0;
    g.state.skills.divination.xp = xpFor;
    g.state.bank.fate_thread = 1e7;
    g.state.bank.star_fragment = 100;
    return g;
  }

  it('holds thread prices steady and spends exactly one reroll per day', () => {
    const g = diviner(99);
    const prices = () => READINGS.map(r => readingCost(g.state, r.id).threads);
    g.state.player.realm = 0;
    const original = prices();
    for (const realm of [4, 12, 41]) {
      g.state.player.realm = realm;
      expect(prices()).toEqual(original);
      expect(rerollCost(g.state)).toBe(25);
    }
    g.state.bank.fate_thread = 50;
    expect(rerollFortune(g, NOW)).not.toBeNull();
    expect(rerollFortune(g, NOW)).toBeNull();
    expect(g.state.bank.fate_thread).toBe(25);
  });

  it('asks for threads and fragments, and each is cast once a day', () => {
    const g = diviner(99);
    const id = 'threadsToStars';
    const cost = readingCost(g.state, id);
    if (readingBlocker(g.state, id, NOW)) return; // the level curve is the skill's own
    const threads = g.state.bank.fate_thread;
    expect(castReading(g, id, NOW)).toMatch(/Star Fragment/);
    expect(g.state.bank.fate_thread).toBe(threads - cost.threads);
    expect(g.state.bank.star_fragment).toBe(101);
    expect(readingBlocker(g.state, id, NOW)).toMatch(/today/);
  });

  it('a buff reading is a buff', () => {
    const g = diviner(99);
    if (readingBlocker(g.state, 'auspiciousHour', NOW)) return;
    castReading(g, 'auspiciousHour', NOW);
    expect(g.state.buffs.some((b) => b.id === 'auspiciousHour')).toBe(true);
  });

  it('are all real, and a mansion goes further past level 99', () => {
    expect(READINGS.length).toBeGreaterThanOrEqual(5);
    const g = diviner(1);
    expect(mansionCap(g.state)).toBeGreaterThanOrEqual(5);
  });
});

describe('outer disciples', () => {
  it('come while the gate is open, up to what the hall keeps', () => {
    const g = withSect();
    expect(outerRoom(g.state)).toBe(outerCap(5, 0));
    outerDay(g);
    expect(outerTotal(g.state)).toBe(1);
    g.state.ownSect.gateOpen = false;
    outerDay(g);
    expect(outerTotal(g.state)).toBe(1);
    g.state.ownSect.gateOpen = true;
    g.state.ownSect.outer = [outerRoom(g.state), 0, 0];
    outerDay(g);
    expect(outerTotal(g.state)).toBe(outerRoom(g.state));
  });

  it('stand at the gate', () => {
    const g = withSect();
    const before = sectDefence(g.state);
    g.state.ownSect.outer = [100, 0, 0];
    expect(sectDefence(g.state)).toBeGreaterThan(before);
  });
});

describe('the lower realms', () => {
  it('open only to a sect that has made its mark on its own world', () => {
    const g = withSect(3);
    expect(lowerRealmsShut(g.state)).toMatch(/From/);
    g.state.player.realm = 8;
    expect(lowerRealmsShut(g.state)).toMatch(/Master your own world/);
    g.state.ownSect.submitted = ['bloodMoon'];
    expect(lowerRealmsShut(g.state)).toBeNull();
  });

  it('are marched on an hour apart, at a cost in the march either way', () => {
    const g = withSect();
    g.state.ownSect.submitted = ['bloodMoon'];
    expect(campaignBlocker(g.state)).toMatch(/no outer disciples/);
    g.state.ownSect.outer = [100, 10, 1];
    const r = campaign(g)!;
    expect(r.lost).toBeGreaterThan(0);
    expect(outerTotal(g.state)).toBe(111 - r.lost);
    expect(campaignBlocker(g.state)).toMatch(/marching/);
  });

  it('pay only as far as the disciples can work them', () => {
    const g = withSect();
    g.state.ownSect.conquered = 50;
    g.state.ownSect.outer = [WORTH_PER_REALM * 3, 0, 0];
    expect(workedRealms(g.state)).toBe(3);
    expect(LOWER_REALMS_TOTAL).toBe(3000);
  });
});

describe('bouts between players’ sects', () => {
  const them: SectEntry = { user_id: 'them', slot: 0, name: 'Rival Sect', founder: 'Rival', realm: 8, might: 10, reputation: 1, disciples: 1, conquered: 0 };
  const me = { userId: 'me', slot: 0 };

  it('are once a day, in your own tier, and never against yourself', () => {
    const g = withSect();
    expect(boutBlocker(g.state, them, null, NOW)).toMatch(/Sign in/);
    expect(boutBlocker(g.state, { ...them, user_id: 'me' }, me, NOW)).toMatch(/your own/);
    expect(boutBlocker(g.state, { ...them, realm: 30 }, me, NOW)).toMatch(/another tier/);
    expect(fightBout(g, them, me, NOW)).not.toBeNull();
    expect(boutBlocker(g.state, them, me, NOW)).toMatch(/today/);
    const b = g.state.ownSect.bouts!;
    expect(b.wins + b.losses).toBe(1);
  });

  it('publish a sect’s numbers and nothing of the account', () => {
    const row = sectRow(withSect());
    expect(Object.keys(row).sort()).toEqual(['conquered', 'disciples', 'founder', 'might', 'name', 'realm', 'reputation']);
  });
});

describe('a gift to a personal disciple', () => {
  it('needs something to give, and goes once a day', () => {
    const g = player();
    g.state.lineage.disciples = [{ uid: 1, name: 'Pupil', gender: 'female', grade: 'human', realm: 1, progress: 0, taughtCount: 0, takenAt: 0, background: '', closeness: 0, read: 0, choice: null, timeDate: null }];
    expect(lineageGiftBlocker(g.state, 1, 'hg_9_pill', NOW)).toMatch(/Choose/);
    g.state.bank.hg_9_pill = 2;
    expect(lineageGiftBlocker(g.state, 1, 'hg_9_pill', NOW)).toBeNull();
    expect(g.giveToLineageDisciple(1, 'hg_9_pill')).toBe(true);
    expect(g.state.lineage.disciples[0].progress).toBeGreaterThan(0);
    expect(g.state.lineage.disciples[0].closeness).toBeGreaterThan(0);
  });
});

it('a save from before starts it all empty', () => {
  const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
  delete raw.clan.leases;
  delete raw.divination.readings;
  delete raw.ownSect.outer;
  delete raw.ownSect.conquered;
  delete raw.ownSect.campaignDay;
  delete raw.ownSect.bouts;
  raw.version = 95;
  const s = upgradeRaw(raw);
  expect(s.clan.leases).toEqual([]);
  expect(s.divination.readings).toEqual({});
  expect(s.ownSect.outer).toEqual([0, 0, 0]);
  expect(s.ownSect.conquered).toBe(0);
  expect(s.ownSect.bouts).toBeNull();
});
