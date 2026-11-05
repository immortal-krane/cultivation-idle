import { describe, expect, it } from 'vitest';
import { DAY_REAL_SEC, DAYS_PER_MONTH, DAYS_PER_YEAR } from '../data/time';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, type DiscipleState } from './state';
import { ageOf, childGiftBlocker, giveToChild } from './systems/clan';
import { GIFT_WARMTH, isNurturing, nurtureItems, nurtureStep } from './systems/nurture';
import { discipleGiftBlocker, eliteBlocker, eliteCandidates, giveToDisciple, ownSectModifiers, ownShelves, rootPasses, submittedTribute, takeElite, tickOwnSect } from './systems/ownSect';

// The Discord, 2026-11-05: gifts for children and disciples (Aprix, O_foR_LiL_olD), what a submitted
// sect sends (O_foR_LiL_olD), and the gate's root filter.

const NOW = Date.UTC(2026, 10, 5, 12);
const LATER = NOW + 86_400_000;
const PILL = 'hg_9_pill';

function leader(): Game {
  const g = new Game(createInitialState(11, 0), 'test');
  g.createCharacter({ name: 'Master', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = 12;
  g.state.ownSect.founded = true;
  g.state.ownSect.specialty = 'sword';
  g.state.ownSect.halls = { discipleHall: 5 };
  return g;
}

function disciple(uid = 1): DiscipleState {
  return { uid, name: `Disciple ${uid}`, gender: 'female', grade: 'human', realm: 2, progress: 0, loyalty: 50, duty: 'gathering', joinedAt: 0, trait: 'quiet', story: [], away: null, bond: null };
}

function child(g: Game, years: number) {
  const day = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
  const c = { uid: 1, name: 'Little One', gender: 'female' as const, grade: 'human' as const, elements: [], bornDay: day - years * DAYS_PER_YEAR, realm: 0, progress: 0, closeness: 10, duty: 'cultivate' as const, guardTown: null, lessonDate: null, timeDate: null, named: true };
  g.state.clan.children = [c];
  return g.state.clan.children[0];
}

describe('gifts', () => {
  it('are pills with qi or a breakthrough in them, Dao catalysts and scrolls, and never what is locked', () => {
    expect(isNurturing(PILL)).toBe(true);
    expect(isNurturing('dao_enlightenment_tea')).toBe(true);
    expect(isNurturing('spirit_grass')).toBe(false);
    const g = leader();
    g.state.bank[PILL] = 1;
    expect(nurtureItems(g.state)).toContain(PILL);
    g.state.locked = [PILL];
    expect(nurtureItems(g.state)).not.toContain(PILL);
  });

  it('are worth more the dearer the item, between a small step and a quarter of a realm', () => {
    expect(nurtureStep('spirit_grass', 10)).toBeCloseTo(0.03);
    expect(nurtureStep(PILL, 0)).toBeCloseTo(0.25);
  });

  it('give a disciple a step and loyalty, once a day, and the item is gone', () => {
    const g = leader();
    const d = disciple();
    g.state.ownSect.disciples = [d];
    g.state.bank[PILL] = 2;
    expect(giveToDisciple(g, 1, PILL, NOW)).toBe(true);
    expect(d.loyalty).toBe(50 + GIFT_WARMTH);
    expect(d.progress).toBeGreaterThan(0);
    expect(g.state.bank[PILL]).toBe(1);
    expect(discipleGiftBlocker(g.state, 1, PILL, NOW)).toMatch(/today/);
    expect(discipleGiftBlocker(g.state, 1, PILL, LATER)).toBeNull();
  });

  it('give a child closeness and a year of growing, and a step once they cultivate', () => {
    const g = leader();
    const c = child(g, 2);
    g.state.bank[PILL] = 2;
    expect(giveToChild(g, 1, PILL, NOW)).toBe(true);
    expect(ageOf(g.state, c)).toBeCloseTo(3);
    expect(c.closeness).toBe(10 + GIFT_WARMTH);
    expect(c.progress).toBe(0);
    expect(childGiftBlocker(g.state, 1, PILL, NOW)).toMatch(/today/);
    const older = child(g, 7);
    giveToChild(g, 1, PILL, LATER);
    expect(older.progress).toBeGreaterThan(0);
  });

  it('do not age a grown child', () => {
    const g = leader();
    const c = child(g, 20);
    g.state.bank[PILL] = 1;
    giveToChild(g, 1, PILL, NOW);
    expect(ageOf(g.state, c)).toBeCloseTo(20);
  });
});

describe('a sect that submitted', () => {
  function under(): Game {
    const g = leader();
    g.state.ownSect.submitted = ['bloodMoon'];
    return g;
  }

  it('pays tribute at the turn of each month', () => {
    const g = under();
    g.state.ownSect.reputation = 100;
    const due = (Math.floor(g.state.time.worldSec / DAY_REAL_SEC / DAYS_PER_MONTH) + 1) * DAYS_PER_MONTH;
    g.state.time.worldSec = (due - 1) * DAY_REAL_SEC;
    g.state.ownSect.incomeDay = due - 1;
    g.state.ownSect.pending.stones = 0;
    expect(submittedTribute(g.state)).toBeGreaterThan(0);
    g.state.time.worldSec = due * DAY_REAL_SEC;
    tickOwnSect(g, NOW);
    expect(g.state.ownSect.pending.stones).toBeGreaterThan(0);
  });

  it('teaches your sect half of its own bonus, and sends its gear to your shelves', () => {
    const g = leader();
    const before = ownSectModifiers(g.state).length;
    g.state.ownSect.submitted = ['bloodMoon'];
    expect(ownSectModifiers(g.state).length).toBeGreaterThan(before);
    expect(ownShelves(g.state).some((e) => e.from === 'bloodMoon' && e.hall === 'treasureVault')).toBe(true);
  });

  it('offers the same three elites all month, and one may be called', () => {
    const g = under();
    const three = eliteCandidates(g.state, 'bloodMoon');
    expect(three).toHaveLength(3);
    expect(eliteCandidates(g.state, 'bloodMoon')).toEqual(three);
    expect(takeElite(g, 'bloodMoon', 1, NOW)).toBe(true);
    expect(g.state.ownSect.disciples[0].name).toBe(three[1].name);
    expect(g.state.ownSect.disciples[0].grade).toBe(three[1].grade);
    expect(eliteBlocker(g.state, 'bloodMoon')).toMatch(/this month/);
    expect(takeElite(g, 'bloodMoon', 0, NOW)).toBe(false);
  });

  it('asks for submission before any of it', () => {
    expect(eliteBlocker(leader().state, 'bloodMoon')).toMatch(/not submitted/);
  });
});

describe('the gate', () => {
  it('takes what is at the root asked for or better', () => {
    expect(rootPasses(null, 'pseudo')).toBe(true);
    expect(rootPasses('earth', 'human')).toBe(false);
    expect(rootPasses('earth', 'earth')).toBe(true);
    expect(rootPasses('earth', 'heavenly')).toBe(true);
  });
});

it('a save from before has nothing called, and takes anyone', () => {
  const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
  delete raw.ownSect.eliteMonth;
  delete raw.ownSect.gateRoot;
  raw.version = 94;
  const s = upgradeRaw(raw);
  expect(s.ownSect.eliteMonth).toEqual({});
  expect(s.ownSect.gateRoot).toBeNull();
});
