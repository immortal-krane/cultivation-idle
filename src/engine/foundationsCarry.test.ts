import { describe, expect, it } from 'vitest';
import { MOUNTAIN_SEC } from '../data/carry';
import { ALL_DAO_ORDER } from '../data/daos';
import { DISCIPLINES } from '../data/disciplines';
import { ECHOES, VOWS } from '../data/legacy';
import { Game } from './game';
import { createInitialState } from './state';
import { CARRY_PERKS } from './systems/carry';
import { CARRY_FACTS, carriedHere, carryNextReady } from './systems/foundationsCarry';
import { commitmentExample, commitmentStanding } from './systems/foundationsVows';

// The Foundations audit, 8 Dec 2026: each carry says when it pays, who receives it, when it is next
// ready and whether it needs choosing, and shows its first payoff on the page it changes; each Echo,
// Vow and Discipline has a worked example and says how this life stands by it.

function game(): Game {
  const g = new Game(createInitialState(41, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return g;
}

describe('the Foundations audit: carries and commitments', () => {
  it('says each carry’s trigger, recipient and choice, and only the chosen ones ask for a choice', () => {
    for (const perk of CARRY_PERKS) {
      expect(CARRY_FACTS[perk].trigger.length).toBeGreaterThan(10);
      expect(CARRY_FACTS[perk].recipient.length).toBeGreaterThan(5);
    }
    expect(CARRY_PERKS.filter((p) => CARRY_FACTS[p].choose)).toEqual(['unfinishedVerse', 'unpaidKindness']);
  });

  it('shows a carried perk’s first payoff on the page it changes, until it is spent', () => {
    const g = game();
    const s = g.state;
    s.legacy.perks.firstMountain = 1;
    s.legacy.lifetime.bestClimb = 5;
    const here = carriedHere(s, 'cultivation');
    expect(here.map((l) => l.perk)).toEqual(['firstMountain']);
    expect(here[0].text).toMatch(/30 minutes of doubled meditation left/);
    expect(carriedHere(s, 'dao')).toEqual([]);
    expect(carryNextReady(s, 'firstMountain')).toBeNull();

    s.legacy.carry = { life: { mountainSec: MOUNTAIN_SEC }, picks: {}, active: {} };
    expect(carriedHere(s, 'cultivation')).toEqual([]);
    expect(carryNextReady(s, 'firstMountain')?.text).toBe('Ready again in your next life.');

    s.legacy.perks.unfinishedVerse = 1;
    s.legacy.carry.active.verse = { dao: ALL_DAO_ORDER[0], points: 6 };
    expect(carriedHere(s, 'dao')[0]).toMatchObject({ perk: 'unfinishedVerse' });
    expect(carriedHere(s, 'dao')[0].text).toMatch(/\+6 comprehension/);
  });

  it('gives every Echo, Vow and Discipline a worked example, and says whether this life keeps it', () => {
    for (const d of [...ECHOES, ...VOWS, ...DISCIPLINES]) expect(commitmentExample(d.id)).toMatch(/^e\.g\. /);

    const s = game().state;
    s.legacy.vow = 'slowRoad';
    s.legacy.highestRealm = 3;
    s.player.realm = 2;
    expect(commitmentStanding(s, 'vow')).toMatchObject({ standing: 'notYet' });
    s.player.realm = 3;
    expect(commitmentStanding(s, 'vow')).toMatchObject({ standing: 'kept' });

    s.legacy.discipline = 'selfTaught';
    expect(commitmentStanding(s, 'discipline')?.standing).toBe('holding');
    s.legacy.discipline = null;
    s.legacy.disciplinesKept = { selfTaught: s.legacy.lives + 1 };
    expect(commitmentStanding(s, 'discipline')?.standing).toBe('kept');
  });
});
