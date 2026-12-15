import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { ABILITY_LEVEL } from '../data/daoAbilities';
import { SKILLS } from '../data/skills';
import { Game } from '../engine/game';
import { createInitialState } from '../engine/state';
import { groupSideJobs, sideJobs } from '../engine/systems/daoAbilities';
import { DaoAbilitySlots } from './pages/DaoAbilities';

// The server renderer cannot subscribe to the engine, so the page is handed the game as it stands.
const held = vi.hoisted(() => ({ game: null as unknown }));
vi.mock('./useGame', () => ({ useGame: () => held.game }));

describe('No Master job picker layout', () => {
  it('chooses the profession first, then lists only that profession’s jobs, best first', () => {
    const g = new Game(createInitialState(7, 0), 'test');
    g.state.created = true;
    g.state.daos.freedom.level = ABILITY_LEVEL;
    g.state.legacy.daoBuild.utility = ['freedom'];
    for (const skill of Object.values(SKILLS)) if (skill.kind === 'gathering') g.state.skills[skill.id].xp = 2_000;
    held.game = g;
    const groups = groupSideJobs(sideJobs(g.state), '');
    expect(groups.length).toBeGreaterThan(1);
    const html = renderToString(createElement(DaoAbilitySlots));
    expect(html).toContain('No Master: the profession');
    const jobs = html.slice(html.indexOf('No Master: the job'));
    const first = [...groups[0].jobs].sort((a, b) => b.level - a.level);
    const listed = [...jobs.slice(0, jobs.indexOf('</select>')).matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
    expect(listed).toEqual(first.map((a) => a.id));
  });
});
