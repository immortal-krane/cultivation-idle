import { describe, expect, it } from 'vitest';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import { groupSideJobs } from './systems/daoAbilities';

const gathering = Object.values(SKILL_ACTIONS).filter((a) => SKILLS[a.skill].kind === 'gathering');

describe('No Master job picker', () => {
  it('groups side jobs by profession and filters them by search', () => {
    const all = groupSideJobs(gathering, '');
    expect(all.length).toBeGreaterThan(1);
    expect(all.reduce((n, g) => n + g.jobs.length, 0)).toBe(gathering.length);
    for (const g of all) expect(g.jobs.every((a) => SKILLS[a.skill].name === g.name)).toBe(true);
    const word = gathering[0].name.split(' ')[0].toUpperCase();
    const hit = groupSideJobs(gathering, word);
    expect(hit.flatMap((g) => g.jobs)).toContain(gathering[0]);
    expect(groupSideJobs(gathering, 'zzzz-nothing')).toEqual([]);
    const byProfession = groupSideJobs(gathering, SKILLS[gathering[0].skill].name);
    expect(byProfession.find((g) => g.skill === gathering[0].skill)?.jobs.length).toBeGreaterThan(0);
  });
});
