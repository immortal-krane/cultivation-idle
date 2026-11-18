import { describe, expect, it } from 'vitest';
import { MASTERS } from '../data/lineage';
import { RIVALS } from '../data/rivals';
import { REGION_MAP_BY_ID } from '../data/map';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState, type LifeRecord, type PastLife } from './state';
import { metPastLife, PAST_LIFE_HALL, pastLifeMeeting } from './systems/pastLifeMeeting';
import { roadDaysTo, travelTo } from './systems/map';

// The meeting at the Hall of Past Lives (a review, 2026-11-18): the first visit in a life, one figure
// from the last life's record steps forward and speaks of it.

const hall = REGION_MAP_BY_ID[PAST_LIFE_HALL];
const beside = hall.neighbours[0];

function game(): Game {
  const g = new Game(createInitialState(41, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = 40;
  g.state.map.regionId = beside;
  g.state.spiritStones = 1e30;
  return g;
}

function pastLife(marks: Partial<LifeRecord>): PastLife {
  return {
    life: 1, name: 'Old Wen', realm: 9, stage: 0, cause: 'oldAge', imprints: 0, ageYears: 300, endedAt: 0, breakdown: [],
    marks: { firstMaster: null, greatestFoe: null, narrowest: null, rival: null, weapon: null, ...marks },
  };
}

function walkIn(g: Game) {
  g.state.action = null;
  expect(travelTo(g, PAST_LIFE_HALL)).toBe(true);
  g.simulate((roadDaysTo(g.state, PAST_LIFE_HALL) + 1) * DAY_REAL_SEC, 5);
  expect(g.state.map.regionId).toBe(PAST_LIFE_HALL);
}

const meetings = (g: Game) => g.state.log.filter((l) => l.text.startsWith('🕯️')).length;

describe('the meeting at the Hall of Past Lives', () => {
  it('your first master steps forward and names the weapon you carried, once a life, and the journal keeps it', () => {
    const g = game();
    const master = MASTERS[0];
    g.state.legacy.pastLives.push(pastLife({ firstMaster: master.id, weapon: { itemId: 'x', name: 'Frostbite', deeds: 40, felled: null } }));
    expect(metPastLife(g.state)).toBe(false);
    walkIn(g);
    const said = g.state.log.find((l) => l.text.startsWith('🕯️'))!.text;
    expect(said).toContain(master.name);
    expect(said).toContain('“Frostbite,”');
    expect(said).toContain('your first life, when you were Old Wen');
    expect(metPastLife(g.state)).toBe(true);
    expect(pastLifeMeeting(g.state)!.text).toBe(said.replace('🕯️ ', ''));
    // Away and back again: it does not happen twice in one life.
    g.state.action = null;
    expect(travelTo(g, beside)).toBe(true);
    g.simulate((roadDaysTo(g.state, beside) + 1) * DAY_REAL_SEC, 5);
    walkIn(g);
    expect(meetings(g)).toBe(1);
  });

  it('with no master, the rival comes; with neither, your own old face, by what that life is remembered for', () => {
    const g = game();
    const rival = RIVALS[0];
    g.state.legacy.pastLives.push(pastLife({ rival: { id: rival.id, wins: 3, losses: 2 }, narrowest: { kind: 'storm', what: 'the Nine Heavens', hpPct: 0.02, age: 88 } }));
    expect(pastLifeMeeting(g.state)!.who).toBe(rival.name);
    expect(pastLifeMeeting(g.state)!.text).toMatch(/3 bouts won by you, 2 lost.*the tribulation of the Nine Heavens\. You were 88/);
    g.state.legacy.pastLives = [pastLife({})];
    expect(pastLifeMeeting(g.state)!.who).toBe('Old Wen');
    expect(pastLifeMeeting(g.state)!.text).toMatch(/it is your own: Old Wen.*You reached .*, that time\./);
  });

  it('a first life has nobody to meet', () => {
    const g = game();
    walkIn(g);
    expect(meetings(g)).toBe(0);
    expect(metPastLife(g.state)).toBe(false);
  });
});
