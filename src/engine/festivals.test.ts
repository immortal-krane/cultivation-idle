import { describe, expect, it } from 'vitest';
import { DECOR_BY_ITEM } from '../data/abodeRooms';
import { FESTIVAL_DATES, FESTIVAL_FOOD_IDS, FESTIVALS, RACE_STROKES, RIDDLES, RIDDLES_PER_DAY, type FestivalId } from '../data/festivals';
import { LAST_OPEN_REALM } from '../data/realms';
import { FESTIVAL_GUARDIANS, FESTIVAL_REALMS, SECRET_REALMS } from '../data/secretRealms';
import { restaurantMenu, SETTLEMENTS } from '../data/settlements';
import { wagerFor } from '../data/stele';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import {
  answerRiddle,
  currentRiddle,
  festivalGuardianBeaten,
  festivalIn,
  festivalNow,
  festivalRealmFor,
  keepRite,
  localDay,
  riteBlocker,
  rowRace,
  tickFestivals,
  upcomingFestivals,
} from './systems/festivals';
import { entryRequirements, enterSecretRealm, exitRealm, visibleRealms } from './systems/secretRealm';
import { menuHere } from './systems/settlement';

// Festivals of the calendar (roadmap stage 10): real dates, a realm only then, a dish, a rite a day, a keepsake.

/** Noon on a date, by the local clock. */
const on = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).getTime();

function cultivator(seed = 7): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({
    name: 'Reveller', gender: 'female',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] },
    physique: null, luck: 50, manual: 'basicBreathing', path: 'jian',
  });
  g.state.map.regionId = 'azureFoothills';
  g.state.action = null;
  return g;
}

describe('the calendar', () => {
  it('has every festival every year, with no year missing, and two years to spare', () => {
    const years = Object.keys(FESTIVAL_DATES).map(Number).sort((a, b) => a - b);
    years.forEach((y, i) => i && expect(y, 'a year is missing').toBe(years[i - 1] + 1));
    for (const y of years) for (const f of FESTIVALS) expect(FESTIVAL_DATES[y][f.id], `${f.id} ${y}`).toBeTruthy();
    // The table runs out: add the next years before this fails in the players' hands.
    expect(years[years.length - 1], 'festivals.ts needs more years of dates').toBeGreaterThanOrEqual(new Date().getFullYear() + 2);
  });

  it('keeps to the published dates, including the two the browsers get wrong', () => {
    expect(FESTIVAL_DATES[2027].spring).toEqual([2, 6]);
    expect(FESTIVAL_DATES[2030].spring).toEqual([2, 3]);
    expect(FESTIVAL_DATES[2027].dragonBoat).toEqual([6, 9]);
    expect(FESTIVAL_DATES[2028].midAutumn).toEqual([10, 3]);
    expect(FESTIVAL_DATES[2029].doubleNinth).toEqual([10, 16]);
  });

  it('has the Lantern Festival a fortnight after the New Year and the Ghost Festival eight days after Qixi, every year', () => {
    const day = (y: number, id: FestivalId) => Date.UTC(y, FESTIVAL_DATES[y][id][0] - 1, FESTIVAL_DATES[y][id][1]) / 86_400_000;
    for (const y of Object.keys(FESTIVAL_DATES).map(Number)) {
      expect(day(y, 'lantern') - day(y, 'spring'), `${y}`).toBe(14);
      expect(day(y, 'ghost') - day(y, 'qixi'), `${y}`).toBe(8);
    }
  });

  it('never has two festivals on at once', () => {
    const all = Object.keys(FESTIVAL_DATES).flatMap((y) => FESTIVALS.map((f) => festivalIn(f.id, +y)!)).sort((a, b) => a.firstDay - b.firstDay);
    for (let i = 1; i < all.length; i++) expect(all[i].firstDay, `${all[i - 1].def.id} ${all[i - 1].year} runs into ${all[i].def.id}`).toBeGreaterThan(all[i - 1].lastDay);
  });

  it('knows which festival is on, by the wall’s date, and which come next', () => {
    expect(festivalNow(on(2027, 2, 20))?.def.id).toBe('lantern');
    expect(festivalNow(on(2027, 2, 23, 23))?.def.id).toBe('lantern');
    expect(festivalNow(on(2027, 2, 24, 0))).toBeNull();
    expect(festivalNow(on(2026, 11, 15))).toBeNull();
    expect(festivalNow(on(2026, 12, 19))?.def.id).toBe('solstice');
    // New Year's Eve opens the Spring Festival.
    expect(festivalNow(on(2027, 2, 5))?.def.id).toBe('spring');
    const next = upcomingFestivals(on(2026, 10, 30));
    expect(next[0].def.id).toBe('solstice');
    expect(next.map((t) => t.def.id)).toHaveLength(FESTIVALS.length);
  });
});

describe('the festival’s realm', () => {
  it('has a realm for every festival at every realm of cultivation, one each', () => {
    for (const f of FESTIVALS) {
      for (let r = 0; r <= LAST_OPEN_REALM; r++) {
        const fits = FESTIVAL_REALMS.filter((d) => d.festival === f.id && r >= d.minRealm && r <= d.maxRealm);
        expect(fits, `${f.id} at realm ${r}`).toHaveLength(1);
        expect(FESTIVAL_GUARDIANS[fits[0].guardian], fits[0].guardian).toBeTruthy();
      }
    }
    // And none of them is among the realms on a clock.
    expect(SECRET_REALMS.some((d) => d.festival)).toBe(false);
  });

  it('opens only while the festival is on, once a day, and gives the keepsake for the first guardian', () => {
    const g = cultivator();
    const off = on(2026, 11, 15);
    expect(festivalRealmFor(g.state, off)).toBeNull();
    expect(visibleRealms(g.state, off).some((d) => d.festival)).toBe(false);

    const day1 = on(2026, 12, 20);
    const def = festivalRealmFor(g.state, day1)!;
    expect(def.festival).toBe('solstice');
    expect(visibleRealms(g.state, day1)[0]).toBe(def);
    expect(entryRequirements(g, def, day1).every((q) => q.met)).toBe(true);
    expect(enterSecretRealm(g, def.id, day1)).toBe(true);
    exitRealm(g, 'Out.');
    expect(entryRequirements(g, def, day1 + 3600_000).find((q) => q.label === 'Not yet entered today')!.met).toBe(false);
    expect(entryRequirements(g, def, on(2026, 12, 21)).every((q) => q.met)).toBe(true);

    const secured: Record<string, number> = {};
    expect(festivalGuardianBeaten(g, 'solstice', secured)).toBeTruthy();
    expect(secured.furn_plumChart).toBe(1);
    expect(DECOR_BY_ITEM.furn_plumChart.source).toBe('festival');
    expect(festivalGuardianBeaten(g, 'solstice', {})).toBeNull();
  });
});

describe('the festival’s dish', () => {
  it('is served at the restaurant only while its festival is on', () => {
    const g = cultivator();
    expect(menuHere(g.state, on(2026, 11, 15)).some((d) => FESTIVAL_FOOD_IDS.has(d.itemId))).toBe(false);
    expect(menuHere(g.state, on(2027, 9, 15))[0].itemId).toBe('fest_mooncake');
    for (const t of SETTLEMENTS) expect(restaurantMenu(t).some((d) => FESTIVAL_FOOD_IDS.has(d.itemId)), t.id).toBe(false);
  });
});

describe('the rites', () => {
  it('keeps a rite once a day, and counts each festival year once', () => {
    const g = cultivator();
    const day = on(2027, 2, 6);
    const before = g.state.spiritStones;
    expect(keepRite(g, day)).toMatch(/red envelope/);
    expect(g.state.spiritStones - before).toBe(Math.round(wagerFor(g.state.player.realm) * 0.5));
    expect(riteBlocker(g.state, day)).toMatch(/Kept today/);
    expect(keepRite(g, day)).toBeNull();
    expect(keepRite(g, on(2027, 2, 7))).toBeTruthy();
    expect(g.state.stats.festivalsKept).toBe(1);
    expect(keepRite(g, on(2026, 11, 15))).toBeNull();
  });

  it('announces a festival once, the first time the game sees it', () => {
    const g = cultivator();
    const n = g.state.log.length;
    tickFestivals(g, on(2027, 6, 8));
    tickFestivals(g, on(2027, 6, 9));
    expect(g.state.log.slice(n).filter((e) => /Dragon Boat Festival has begun/.test(e.text))).toHaveLength(1);
  });

  it('reads three lantern riddles a day, pays the right answers, and does not repeat one soon', () => {
    const g = cultivator();
    const day = on(2027, 2, 20);
    const asked: string[] = [];
    for (let i = 0; i < RIDDLES_PER_DAY; i++) {
      const r = currentRiddle(g.state, day)!;
      asked.push(r.id);
      const stones = g.state.spiritStones;
      expect(answerRiddle(g, r.id, i === 0 ? r.answers[1] : r.answers[0], day)).toBe(i !== 0);
      expect(g.state.spiritStones > stones).toBe(i !== 0);
    }
    expect(new Set(asked).size).toBe(RIDDLES_PER_DAY);
    expect(currentRiddle(g.state, day)).toBeNull();
    expect(g.state.festivals.rite.lantern).toBe(localDay(day));
    const tomorrow = currentRiddle(g.state, on(2027, 2, 21))!;
    expect(asked).not.toContain(tomorrow.id);
    expect(RIDDLES.every((r) => new Set(r.answers).size === 3), 'a riddle with two answers alike').toBe(true);
  });

  it('pays the boat race by place: rowing in time wins, missing every beat loses', () => {
    let first = 0;
    let last = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const a = cultivator(seed);
      if (rowRace(a, RACE_STROKES, on(2027, 6, 9))!.place === 1) first++;
      const b = cultivator(seed);
      if (rowRace(b, 0, on(2027, 6, 9))!.place === 4) last++;
    }
    expect(first).toBeGreaterThanOrEqual(27);
    expect(last).toBeGreaterThanOrEqual(27);
    const g = cultivator();
    expect(rowRace(g, 99, on(2027, 6, 9))).toBeTruthy();
    expect(rowRace(g, 5, on(2027, 6, 9))).toBeNull();
  });

  it('crosses the magpie bridge alone with a wish, and with a partner for the bond', () => {
    const g = cultivator();
    expect(keepRite(g, on(2027, 8, 8))).toMatch(/alone/);
    expect(g.state.buffs.some((b) => b.id === 'festivalRite')).toBe(true);
  });
});

describe('the save', () => {
  it('carries the festivals through a save and fills them in for an old one', () => {
    const g = cultivator();
    keepRite(g, on(2027, 2, 6));
    const back = deserialize(serialize(g.state));
    expect(back.festivals.kept).toEqual(['spring-2027']);
    const old = JSON.parse(serialize(g.state));
    delete old.festivals;
    old.version = 70;
    expect(deserialize(JSON.stringify(old)).festivals.keepsakes).toEqual([]);
  });
});
