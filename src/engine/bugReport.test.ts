import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { bugReport } from './systems/bugReport';

// The Report Bug button (the roadmap's "Between the stages"): a short note a player reads and copies.
describe('a bug report', () => {
  it('says the build, the page, where you stand and what you wrote, and never your name or save', () => {
    const g = new Game(createInitialState(1, 0), 'test');
    g.createCharacter({ name: 'Xiao Secret', root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'blazingSunArt', path: 'jian' });
    const text = bugReport(g.state, { page: 'skill:alchemy', version: '0.2.1', built: '2026-12-05', edition: 'web', width: 390, height: 844 }, 'a pill', 'nothing came out');
    expect(text).toContain('Build: 0.2.1, built 2026-12-05, web');
    expect(text).toContain('Page: skill:alchemy');
    expect(text).toContain('phone size');
    expect(text).toMatch(/Realm: .+, life 1, .+ path/);
    expect(text).toContain('What happened: nothing came out');
    expect(text).toContain('What I expected: a pill');
    expect(text).not.toContain('Xiao Secret');
    expect(text.split('\n').length).toBeLessThan(20);
  });
});
