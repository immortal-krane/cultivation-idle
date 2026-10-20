import { describe, expect, it } from 'vitest';
import { GENIUSES } from '../data/cast';
import { COMPANION_BY_ID } from '../data/companions';
import { MASTER_ACK_FOR_TRIAL, MASTER_FAVOUR_FOR_TRIAL, MASTERS, PARTING_LESSON_SHARE } from '../data/lineage';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type MasterTask } from './state';
import { personBeast, personGear, tickCast } from './systems/cast';
import { companionStats } from './systems/companions';
import { partingLessonSources, sparBlocker, taskBlocker, trialBlocker } from './systems/masterBond';
import { statsAtProgress } from './systems/rivals';
import { PATHS } from '../data/combat';
import { companionProgress } from './systems/companions';

// The cast and the master (2026-10-19): a page for each person, their breakthroughs told, geniuses
// above their realm; sparring with your master, their tasks, and the trial you graduate by.

function game(realm = 2): Game {
  const g = new Game(createInitialState(44, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = realm;
  g.state.time.worldSec = 30 * DAY_REAL_SEC + 10;
  g.invalidate();
  return g;
}

describe('the cast', () => {
  it('each person carries gear of their path and realm, the same on every look', () => {
    const g = game();
    const gear = personGear(g.state, 'linTian');
    expect(gear.weapon).not.toBeNull();
    expect(personGear(g.state, 'linTian').weapon!.id).toBe(gear.weapon!.id);
    expect(gear.weapon!.id.startsWith('sg_')).toBe(false);
    expect(personBeast(g.state, 'lanRuoxi')).not.toBeNull();
  });

  it('a genius fights above the realm they stand at', () => {
    const g = game();
    const id = GENIUSES[0];
    const def = COMPANION_BY_ID[id];
    const plain = statsAtProgress(companionProgress(g.state, id), def.talent, def.element, PATHS[def.path].damageType, def.root);
    expect(companionStats(g.state, id).attack).toBeGreaterThan(plain.attack);
  });

  it('breakthroughs are told once someone has been looked at, and not on the first look', () => {
    const g = game();
    tickCast(g);
    const before = g.state.log.length;
    expect(Object.keys(g.state.cast.realms).length).toBeGreaterThan(0);
    const id = Object.keys(g.state.cast.realms)[0];
    g.state.cast.realms[id] -= 1;
    g.state.time.worldSec += DAY_REAL_SEC;
    tickCast(g);
    expect(g.state.log.length).toBeGreaterThan(before);
    expect(g.state.log.some((l) => /has broken through/.test(l.text))).toBe(true);
  });
});

describe('your master', () => {
  function withMaster(): Game {
    const g = game(1);
    const m = MASTERS.find((x) => x.minRealm <= 1 && x.maxRealm >= 1)!;
    expect(g.takeMaster(m.id)).toBe(true);
    return g;
  }

  it('spars once a day: a loss teaches, a win acknowledges', () => {
    const g = withMaster();
    expect(g.sparWithMaster()).not.toBeNull();
    expect(sparBlocker(g.state)).toMatch(/today/);
    g.state.time.worldSec += DAY_REAL_SEC;
    g.state.player.realm = 12;
    g.invalidate();
    const ack = g.state.lineage.ack;
    expect(g.sparWithMaster()!.won).toBe(true);
    expect(g.state.lineage.ack).toBe(ack + 1);
  });

  it('a task done earns favour and makes guidance ready again', () => {
    const g = withMaster();
    g.askGuidance();
    const task: MasterTask = { kind: 'fetch', itemId: 'spirit_grass', qty: 2, monsterId: null, since: 0, regionId: null, untilDay: 999, text: 'fetch' };
    g.state.lineage.task = task;
    g.state.bank.spirit_grass = 0;
    expect(taskBlocker(g.state)).toMatch(/need/);
    g.state.bank.spirit_grass = 2;
    expect(g.reportMasterTask()).toBeTruthy();
    expect(g.state.lineage.favourPts).toBe(1);
    expect(g.askGuidance()).toBeTruthy();
  });

  it('the trial opens with acknowledgement and favour; passed, you leave with a blessing and half their bonus', () => {
    const g = withMaster();
    const m = MASTERS.find((x) => x.id === g.state.lineage.masterId)!;
    expect(trialBlocker(g.state)).toMatch(/spars/);
    g.state.lineage.ack = MASTER_ACK_FOR_TRIAL;
    g.state.lineage.favourPts = MASTER_FAVOUR_FOR_TRIAL;
    expect(trialBlocker(g.state)).toBeNull();
    g.state.player.realm = 14;
    g.invalidate();
    const karma = g.state.player.karma;
    expect(g.takeMasterTrial()!.won).toBe(true);
    expect(g.state.lineage.masterId).toBeNull();
    expect(g.state.lineage.lessons).toContain(m.id);
    expect(g.state.player.karma).toBe(karma);
    const lesson = partingLessonSources(g.state)[0];
    expect(lesson.modifiers[0].value).toBeCloseTo(m.modifiers[0].value * PARTING_LESSON_SHARE, 1);
  });
});

describe('save migration to version 60', () => {
  it('a version 59 save has no spars, tasks, lessons, or cast seen', () => {
    const g = game();
    const raw = JSON.parse(serialize(g.state));
    for (const k of ['ack', 'favourPts', 'sparDay', 'taskDay', 'task', 'lessons']) delete raw.lineage[k];
    delete raw.cast;
    raw.version = 59;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.lineage.lessons).toEqual([]);
    expect(loaded.lineage.task).toBeNull();
    expect(loaded.cast.realms).toEqual({});
  });
});
