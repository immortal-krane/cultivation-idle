import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS } from '../data/combat';
import { DUNGEONS } from '../data/dungeons';
import { MISSION_CONTRIBUTION_MULT, SECTS } from '../data/sects';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import { Game } from './game';
import { rollTreatise } from './systems/combat';
import { generateMission } from './systems/sect';
import { xpForLevel } from './xp';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { QUEUE_MAX, queueRunning as fightQueueRunning } from './systems/activityQueue';
import { formationSlotCount, presetMissing } from './systems/formations';
import { addItem, itemCount, removeItem } from './systems/inventory';
import { gainSkillXp, realmInsightMult } from './systems/skills';

function game(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Queue', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.finishOpening();
  return g;
}

describe('formation presets', () => {
  const discs = Object.keys(ITEMS).filter((id) => ITEMS[id].formation && !ITEMS[id].baseId).slice(0, 2);

  it('fill the empty slots with one formation, as many as asked and held, and all come up at once', () => {
    const g = game();
    g.state.player.realm = 20;
    gainSkillXp(g, 'formations', xpForLevel(99));
    const room = formationSlotCount(g.state);
    expect(room).toBeGreaterThan(2);
    g.state.formations.slots = g.state.formations.slots.map(() => null);
    g.state.formations.slots[0] = discs[1];
    addItem(g.state, discs[0], room);
    g.fillFormations(discs[0], 2);
    expect(g.state.formations.slots.filter((id) => id === discs[0])).toHaveLength(2);
    g.fillFormations(discs[0], 99);
    expect(g.state.formations.slots.slice(0, room).every(Boolean)).toBe(true);
    expect(g.state.formations.slots[0]).toBe(discs[1]);
    g.clearFormations();
    expect(g.state.formations.slots.every((id) => id === null)).toBe(true);
    expect(itemCount(g.state, discs[0])).toBe(room);
    expect(itemCount(g.state, discs[1])).toBe(1);
  });

  it('keep a layout, and change into it, with the discs going back to the ring', () => {
    const g = game();
    g.state.formations.slots = [discs[0], null, null, null];
    g.state.player.realm = 20;
    const room = formationSlotCount(g.state);
    g.saveFormationPreset(0, 'Cultivating');
    expect(g.state.formations.presets[0].name).toBe('Cultivating');
    g.state.formations.slots = g.state.formations.slots.map(() => null);
    addItem(g.state, discs[0], 1);
    addItem(g.state, discs[1], 1);
    if (room > 0) g.state.formations.slots[0] = discs[1];
    if (room > 0) removeItem(g.state, discs[1], 1);
    g.applyFormationPreset(0);
    if (room > 0) {
      expect(g.state.formations.slots[0]).toBe(discs[0]);
      expect(itemCount(g.state, discs[1])).toBe(1);
      expect(itemCount(g.state, discs[0])).toBe(0);
    }
  });

  it('count a disc you do not have as missing', () => {
    const g = game();
    g.state.player.realm = 20;
    const room = formationSlotCount(g.state);
    g.state.formations.presets = [{ name: 'X', slots: [discs[0], null, null, null] }];
    expect(presetMissing(g.state, 0)).toEqual(room > 0 ? [discs[0]] : []);
    addItem(g.state, discs[0], 1);
    expect(presetMissing(g.state, 0)).toEqual([]);
  });

  it('come to an old save empty', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    delete raw.formations.presets;
    delete raw.activityQueue;
    raw.version = 99;
    const s = upgradeRaw(raw);
    expect(s.formations.presets).toEqual([]);
    expect(s.activityQueue).toEqual([]);
  });
});

describe('the combat queue', () => {
  const region = REGIONS[0];
  const [a, b] = region.monsters;
  const strong = () => {
    const g = game();
    g.state.player.realm = 12;
    g.state.equipment.weapon = 'iron_sword';
    g.invalidate();
    g.state.player.hp = 1e12;
    return g;
  };

  it('runs each job for its kills, then the next, then goes home', () => {
    const g = strong();
    expect(g.queueFight(region.id, a, 2)).toBe(true);
    expect(g.queueFight(region.id, b, 1)).toBe(true);
    g.runQueue();
    expect(fightQueueRunning(g.state)).toBe(true);
    for (let i = 0; i < 4000 && g.state.activityQueue.length; i++) {
      g.state.player.hp = 1e12;
      g.simulate(0.25, 0.25);
    }
    expect(g.state.activityQueue).toEqual([]);
    expect(g.state.action?.type).toBe('meditate');
    expect(g.state.combat).toBeNull();
    expect(g.state.stats[`kill_${a}`]).toBeGreaterThanOrEqual(2);
    expect(g.state.stats[`kill_${b}`]).toBeGreaterThanOrEqual(1);
  });

  it('is paused by starting something by hand, and carries on where it was', () => {
    const g = strong();
    g.queueFight(region.id, a, 1000);
    g.runQueue();
    for (let i = 0; i < 400; i++) {
      g.state.player.hp = 1e12;
      g.simulate(0.25, 0.25);
    }
    const job = g.state.activityQueue[0];
    const done = job.kind === 'fight' ? job.done : -1;
    expect(done).toBeGreaterThan(0);
    g.startCombat(region.id, b);
    expect(fightQueueRunning(g.state)).toBe(false);
    for (let i = 0; i < 100; i++) {
      g.state.player.hp = 1e12;
      g.simulate(0.25, 0.25);
    }
    expect(g.state.activityQueue[0]).toMatchObject({ done });
    g.runQueue();
    expect(fightQueueRunning(g.state)).toBe(true);
  });

  it(`refuses a beast from another place, and more than ${QUEUE_MAX} jobs`, () => {
    const g = strong();
    expect(g.queueFight(region.id, 'noSuchBeast', 1)).toBe(false);
    for (let i = 0; i < QUEUE_MAX; i++) expect(g.queueFight(region.id, a, 1)).toBe(true);
    expect(g.queueFight(region.id, a, 1)).toBe(false);
  });
});

describe('profession experience', () => {
  it('a late Ascension Pill pays about what the best ordinary pill does for its time', () => {
    const pills = Object.values(SKILL_ACTIONS).filter((a) => a.skill === 'alchemy' && a.name.endsWith('Ascension Pill'));
    expect(pills.length).toBeGreaterThan(5);
    for (const a of pills) expect(a.xp / a.intervalSec, a.name).toBeLessThanOrEqual(350);
    const last = pills.find((a) => a.name.startsWith('Everlasting'))!;
    expect(last.xp).toBeLessThan(40_000);
  });

  it('learns faster the further below your realm a craft is, and not at all at the top', () => {
    expect(realmInsightMult(119, 120)).toBe(1);
    expect(realmInsightMult(100, 120)).toBe(1);
    expect(realmInsightMult(80, 120)).toBe(2);
    // Never more than twice: a new craft is not a minute's work for an immortal (XjoeCZOP).
    expect(realmInsightMult(1, 120)).toBe(2);
    const low = game();
    low.state.player.realm = 20;
    const high = game();
    gainSkillXp(low, 'mining', 100);
    gainSkillXp(high, 'mining', 100);
    expect(low.state.skills.mining.xp).toBeGreaterThan(high.state.skills.mining.xp);
  });
});

describe('levels past 99', () => {
  it('leave every level up to 99 as it was, and cost about half as much in all to 120', () => {
    expect(xpForLevel(99)).toBe(13034431);
    const past = xpForLevel(120) - xpForLevel(99);
    expect(past).toBeLessThan(50_000_000);
    expect(past).toBeGreaterThan(25_000_000);
    expect(xpForLevel(120)).toBeGreaterThan(xpForLevel(119));
  });
});

describe('the Treatise on the Crafts', () => {
  it('doubles profession experience, and never wears off with reading', () => {
    const g = game();
    addItem(g.state, 'craft_treatise', 5);
    for (let i = 0; i < 5; i++) expect(g.usePill('craft_treatise')).not.toBe(false);
    expect(g.mods().skillXpPct).toBeGreaterThanOrEqual(100);
    expect(g.state.player.toxicity).toBe(0);
    expect(g.state.resistance.byPill.craft_treatise ?? 0).toBe(0);
  });

  it('turns up only in a dungeon near your own realm', () => {
    const first = MONSTERS.moonshadowWolfKing;
    const rolls = (realm: number) => {
      const g = game();
      g.state.player.realm = realm;
      for (let i = 0; i < 400; i++) rollTreatise(g, first);
      return itemCount(g.state, 'craft_treatise');
    };
    expect(rolls(first.realm)).toBeGreaterThan(10);
    expect(rolls(first.realm + 5)).toBe(0);
    const last = DUNGEONS[DUNGEONS.length - 1];
    const lord = MONSTERS[last.monsters[last.monsters.length - 1]];
    const g = game();
    g.state.player.realm = 60;
    for (let i = 0; i < 400; i++) rollTreatise(g, lord);
    expect(itemCount(g.state, 'craft_treatise')).toBeGreaterThan(10);
  });
});

describe('sect contribution', () => {
  it('pays half as much again on a newly posted mission', () => {
    const g = game();
    g.state.player.realm = 5;
    g.joinSect(SECTS[0].id);
    const missions = g.state.sect.missions;
    expect(missions.length).toBeGreaterThan(0);
    for (const m of missions) expect(m.contribution).toBeGreaterThanOrEqual(Math.floor(15 * 6 * MISSION_CONTRIBUTION_MULT));
    // The mission that replaces a finished one pays the same.
    for (let i = 0; i < 40; i++) expect(generateMission(g).contribution).toBeGreaterThanOrEqual(Math.floor(15 * 6 * MISSION_CONTRIBUTION_MULT));
  });
});
