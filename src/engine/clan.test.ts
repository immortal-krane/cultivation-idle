import { describe, expect, it } from 'vitest';
import { CHILD_MONTHS, CULTIVATE_AGE, GROWN_AGE, MAX_CHILDREN, ROOT_ORDER } from '../data/clan';
import { COMPANIONS } from '../data/companions';
import { REGION_MAP } from '../data/map';
import { SETTLEMENTS } from '../data/settlements';
import { DAY_REAL_SEC, DAYS_PER_MONTH, DAYS_PER_YEAR } from '../data/time';
import { gearUp } from './balance/sim';
import { Game } from './game';
import { collectSources } from './modifiers';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import {
  ageOf,
  caravanBlocker,
  caravanTerms,
  childBlocker,
  clanPrestige,
  contestableTowns,
  contestBlocker,
  contestTown,
  decideOnChild,
  foundBlocker,
  foundClan,
  holdChance,
  lessonBlocker,
  nameChild,
  sendCaravan,
  setChildDuty,
  teachChild,
  tickClan,
  townHolder,
} from './systems/clan';
import { bondLevel } from './systems/companions';

// Clans, families and companies (roadmap stage 11): a bloodline, its clan, its caravans and its towns.

const NOW = new Date(2026, 10, 2, 12).getTime();

function parent(seed = 5): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({
    name: 'Xiao Feng', gender: 'male',
    root: { grade: 'earth', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }] },
    physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 4;
  gearUp(g, 4);
  g.state.spiritStones = 1e12;
  const partner = COMPANIONS.find((c) => c.kind === 'wanderer')!;
  g.state.companions.partner = partner.id;
  g.state.companions.bond = 1e7;
  tickClan(g);
  return g;
}

/** Live some days of the world. */
function live(g: Game, days: number): void {
  for (let i = 0; i < days; i++) {
    g.state.time.worldSec += DAY_REAL_SEC;
    tickClan(g);
  }
}

/** A child, born and named, and some years old. */
function withChild(years = 0, seed = 5): Game {
  const g = parent(seed);
  expect(decideOnChild(g)).toBe(true);
  live(g, CHILD_MONTHS * DAYS_PER_MONTH + Math.round(years * DAYS_PER_YEAR));
  return g;
}

describe('the family', () => {
  it('needs a Dao companion and a deep enough bond', () => {
    const g = parent();
    expect(bondLevel(g.state)).toBeGreaterThanOrEqual(3);
    expect(childBlocker(g.state)).toBeNull();
    g.state.companions.partner = null;
    expect(childBlocker(g.state)).toMatch(/Dao companion/);
  });

  it('brings a child ten months after the decision, with a root drawn from both parents, and the family name', () => {
    const g = parent();
    decideOnChild(g);
    expect(childBlocker(g.state)).toMatch(/on the way/);
    live(g, CHILD_MONTHS * DAYS_PER_MONTH - 1);
    expect(g.state.clan.children).toHaveLength(0);
    live(g, 1);
    const c = g.state.clan.children[0];
    expect(c.name.startsWith('Xiao ')).toBe(true);
    const partner = COMPANIONS.find((x) => x.id === g.state.companions.partner)!;
    const lo = Math.min(ROOT_ORDER.indexOf('earth'), ROOT_ORDER.indexOf(partner.root)) - 1;
    const hi = Math.max(ROOT_ORDER.indexOf('earth'), ROOT_ORDER.indexOf(partner.root)) + 1;
    expect(ROOT_ORDER.indexOf(c.grade)).toBeGreaterThanOrEqual(lo);
    expect(ROOT_ORDER.indexOf(c.grade)).toBeLessThanOrEqual(hi);
    expect(nameChild(g, c.uid, 'Xiao Yun')).toBe(true);
    expect(nameChild(g, c.uid, 'Xiao Lan')).toBe(false);
    expect(childBlocker(g.state)).toMatch(/still small/);
  });

  it('keeps no more than a full family', () => {
    const g = parent();
    for (let i = 0; i < MAX_CHILDREN; i++) {
      expect(decideOnChild(g), `child ${i + 1}`).toBe(true);
      live(g, CHILD_MONTHS * DAYS_PER_MONTH + 2 * DAYS_PER_YEAR);
    }
    expect(g.state.clan.children).toHaveLength(MAX_CHILDREN);
    expect(childBlocker(g.state)).toMatch(/as many as/);
  });

  it('cultivates from six, never past one realm below you, and takes a lesson once a day', () => {
    const g = withChild(CULTIVATE_AGE - 1);
    const c = g.state.clan.children[0];
    expect(lessonBlocker(g.state, c.uid, NOW)).toMatch(/Too young/);
    live(g, DAYS_PER_YEAR * 2);
    expect(c.progress + c.realm).toBeGreaterThan(0);
    expect(teachChild(g, c.uid, NOW)).toBe(true);
    expect(teachChild(g, c.uid, NOW)).toBe(false);
    live(g, DAYS_PER_YEAR * 40);
    expect(c.realm).toBe(g.state.player.realm - 1);
    expect(c.progress).toBeLessThan(1);
    expect(ageOf(g.state, c)).toBeGreaterThan(GROWN_AGE);
  });
});

describe('the clan', () => {
  it('is founded with a child of your blood and a seat, and its standing gives you something', () => {
    const g = parent();
    expect(foundBlocker(g.state, 'cloudrest')).toMatch(/child/);
    decideOnChild(g);
    live(g, CHILD_MONTHS * DAYS_PER_MONTH + 20 * DAYS_PER_YEAR);
    expect(foundClan(g, 'cloudrest', '')).toBe(true);
    expect(g.state.clan.name).toBe('Xiao Clan');
    expect(clanPrestige(g.state)).toBeGreaterThan(0);
    // A town held is what lifts a family into a clan of note.
    g.state.clan.towns.push({ id: 'cloudrest', takenDay: 0 });
    expect(collectSources(g.state).some((x) => x.source.startsWith('Xiao Clan'))).toBe(true);
  });
});

describe('the trading house', () => {
  it('sends a caravan, which comes home with more than it took, or less if bandits find it', () => {
    const g = withChild(GROWN_AGE + 1);
    foundClan(g, 'cloudrest', 'House of Xiao');
    const far = SETTLEMENTS.filter((t) => t.id !== 'cloudrest').sort((a, b) => caravanTerms(g.state, b.id, false).profit - caravanTerms(g.state, a.id, false).profit)[0];
    const kid = g.state.clan.children[0];
    const before = g.state.spiritStones;
    const terms = caravanTerms(g.state, far.id, true);
    expect(terms.bandits).toBeLessThan(caravanTerms(g.state, far.id, false).bandits);
    expect(sendCaravan(g, far.id, 'great', kid.uid)).toBe(true);
    expect(kid.duty).toBe('escort');
    expect(caravanBlocker(g.state, far.id, 'small', null)).toMatch(/on the road/);
    live(g, terms.days);
    expect(g.state.clan.caravans).toHaveLength(0);
    expect(kid.duty).toBe('cultivate');
    expect(g.state.spiritStones).not.toBe(before);
  });

  it('sends a caravan again when it comes home, only while a child runs the trading house', () => {
    const g = withChild(GROWN_AGE + 1);
    foundClan(g, 'cloudrest', 'House of Xiao');
    const kid = g.state.clan.children[0];
    const days = caravanTerms(g.state, 'kingsrest', false).days;
    // With nobody in charge it goes once.
    sendCaravan(g, 'kingsrest', 'small', null, true);
    expect(g.state.clan.caravans[0].again).toBeUndefined();
    live(g, days);
    expect(g.state.clan.caravans).toHaveLength(0);

    expect(setChildDuty(g, kid.uid, 'overseer')).toBe(true);
    expect(caravanBlocker(g.state, 'kingsrest', 'small', kid.uid)).toMatch(/trading house/);
    sendCaravan(g, 'kingsrest', 'small', null, true);
    const first = g.state.clan.caravans[0];
    live(g, days);
    expect(g.state.clan.caravans).toHaveLength(1);
    expect(g.state.clan.caravans[0].id).not.toBe(first.id);
    expect(g.state.clan.caravans[0].back).toBe(first.back + days);
    expect(deserialize(serialize(g.state)).clan.caravans[0].again).toBe(true);
    // Taken off the duty, the next homecoming is the last.
    setChildDuty(g, kid.uid, 'cultivate');
    live(g, days);
    expect(g.state.clan.caravans).toHaveLength(0);
  });

  it('pays over many caravans, and an escort makes it pay better', () => {
    const run = (escort: boolean) => {
      let made = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const g = withChild(GROWN_AGE + 1, seed);
        foundClan(g, 'cloudrest', '');
        const to = 'kingsrest';
        const before = g.state.spiritStones;
        sendCaravan(g, to, 'train', escort ? g.state.clan.children[0].uid : null);
        live(g, caravanTerms(g.state, to, escort).days);
        made += g.state.spiritStones - before;
      }
      return made;
    };
    const alone = run(false);
    const guarded = run(true);
    expect(guarded).toBeGreaterThan(0);
    expect(guarded).toBeGreaterThanOrEqual(alone);
  });
});

describe('towns from the sects', () => {
  it('can be stormed only while you are at war with the sect that holds them', () => {
    const g = withChild(GROWN_AGE + 1);
    foundClan(g, 'cloudrest', '');
    const held = SETTLEMENTS.find((t) => townHolder(t.id))!;
    const holder = townHolder(held.id)!;
    expect(REGION_MAP.some((r) => r.heldBy === holder)).toBe(true);
    g.state.sect.id = null;
    expect(contestableTowns(g.state, NOW).some((t) => t.id === held.id)).toBe(false);
    expect(contestBlocker(g.state, held.id, NOW)).toMatch(/at war/);
    g.state.ownSect.founded = true;
    g.state.ownSect.relations = { ...(g.state.ownSect.relations ?? {}), [holder]: { regard: -100, pact: 'war', giftDay: -1, strikeDay: -1, wins: 0 } };
    expect(contestableTowns(g.state, NOW).some((t) => t.id === held.id)).toBe(true);
    expect(contestBlocker(g.state, held.id, NOW)).toBeNull();
  });

  it('falls after three bouts won, pays a tribute, and a guard makes it hold', () => {
    let taken = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const g = withChild(GROWN_AGE + 1, seed);
      foundClan(g, 'cloudrest', '');
      const held = SETTLEMENTS.find((t) => townHolder(t.id))!;
      g.state.ownSect.founded = true;
      g.state.ownSect.relations = { [townHolder(held.id)!]: { regard: -100, pact: 'war', giftDay: -1, strikeDay: -1, wins: 0 } };
      g.state.clan.leases = [{ id: held.id, untilDay: 1e9 }];
      for (let day = 0; day < 10 && !g.state.clan.towns.length; day++) {
        contestTown(g, held.id, NOW);
        expect(contestTown(g, held.id, NOW)).toBeNull();
        live(g, 1);
      }
      if (!g.state.clan.towns.length) continue;
      // Rented before it was stormed, it is no longer rented: it paid twice.
      expect(g.state.clan.leases).toEqual([]);
      taken++;
      const kid = g.state.clan.children[0];
      const bare = holdChance(g.state, held.id);
      expect(setChildDuty(g, kid.uid, 'guard', held.id)).toBe(true);
      expect(holdChance(g.state, held.id)).toBeGreaterThan(bare);
      const before = g.state.spiritStones;
      live(g, 1);
      expect(g.state.spiritStones).toBeGreaterThan(before);
    }
    // A prepared cultivator takes a town in ten days most of the time, but not always.
    expect(taken).toBeGreaterThanOrEqual(4);
  });
});

describe('a town taken from a sect', () => {
  // Altemus (2026-12-04): a sect that had submitted to theirs kept coming to retake the clan's town.
  const keptFor = (relation: 'submitted' | 'ally' | 'war') => {
    const g = withChild(GROWN_AGE + 1);
    foundClan(g, 'cloudrest', '');
    const held = SETTLEMENTS.find((t) => townHolder(t.id))!;
    const sect = townHolder(held.id)!;
    g.state.ownSect.founded = true;
    g.state.ownSect.submitted = relation === 'submitted' ? [sect] : [];
    g.state.ownSect.relations = { [sect]: { regard: 0, pact: relation === 'ally' ? 'ally' : relation === 'war' ? 'war' : null, giftDay: -1, strikeDay: -1, wins: 0 } };
    g.state.clan.towns.push({ id: held.id, takenDay: 0 });
    live(g, DAYS_PER_YEAR * 10);
    return g.state.clan.towns.some((t) => t.id === held.id);
  };

  it('is never retaken by a sect that has submitted to yours, or is your ally', () => {
    expect(keptFor('submitted')).toBe(true);
    expect(keptFor('ally')).toBe(true);
    // A sect still at war does come for it: ten years without a guard is long enough to lose it.
    expect(keptFor('war')).toBe(false);
  });
});

describe('the save', () => {
  it('carries the clan and fills it in for an old save', () => {
    const g = withChild(1);
    const back = deserialize(serialize(g.state));
    expect(back.clan.children).toHaveLength(1);
    const old = JSON.parse(serialize(g.state));
    delete old.clan;
    old.version = 71;
    expect(deserialize(JSON.stringify(old)).clan.children).toEqual([]);
  });
});
