import { describe, expect, it } from 'vitest';
import { actionsForSkill } from '../data/skills';
import { Game } from './game';
import { createInitialState } from './state';
import { generateMission, missionLocked } from './systems/sect';

function made(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  g.saveNow = () => true;
  return g;
}

describe('sect missions and hidden professions', () => {
  it('never ask for a profession still hidden, and grey out one already posted', () => {
    const g = made();
    const s = g.state;
    s.player.realm = 2;
    s.player.stage = 0;
    s.skills.cuisine = { ...(s.skills.cuisine ?? { xp: 0 }), level: 99 } as never;
    s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'skill:cuisine');
    const food = new Set(actionsForSkill('cuisine').map((a) => a.outputs[0].itemId));
    for (let i = 0; i < 300; i++) expect(food.has(generateMission(g).target)).toBe(false);

    const old = { ...generateMission(g), type: 'deliver' as const, target: [...food][0], qty: 3, stat: null, base: 0 };
    s.sect.missions = [old];
    expect(missionLocked(s, old)).toMatch(/Needs/);
    expect(g.missionJob(old.uid)).toBeNull();
    s.tutorial.announced.push('skill:cuisine');
    expect(missionLocked(s, old)).toBeNull();
  });
});
