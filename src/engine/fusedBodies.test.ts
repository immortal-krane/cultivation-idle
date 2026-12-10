import { describe, expect, it } from 'vitest';
import { ACQUIRED_BY_ID, FUSED_BODIES, PHYSIQUE_STAGE_NAMES, PHYSIQUE_TOP, STAGE_BONUS_FRACTION } from '../data/physiques';
import { nextSkillTitle, skillTitle } from '../data/skills';
import type { Element } from '../data/types';
import { Game } from './game';
import { createInitialState } from './state';
import { fuseBlocker, fuseChanges, slotsUsed } from './systems/physique';

// Fused bodies (data/physiques.ts), physique grades, and profession titles (data/skills.ts).

function newGame(elements: Element[] = ['wood', 'fire', 'earth']): Game {
  const game = new Game(createInitialState(4, 0), 'test');
  game.createCharacter({
    name: 'Smith',
    root: { grade: 'human', elements: elements.map((element) => ({ element, purity: 60 })) },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'quan',
  });
  game.state.action = null;
  game.state.player.realm = 4;
  return game;
}

const forge = (g: Game, ...ids: string[]) => {
  for (const id of ids) {
    g.beginForging(id);
    g.state.physique.bodies.find((b) => b.id === id)!.stage = PHYSIQUE_TOP;
  }
};

describe('forged bodies are graded', () => {
  it('Grade 1 to Grade 6', () => {
    expect(PHYSIQUE_STAGE_NAMES).toEqual(['Unformed', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6']);
  });
});

describe('fused bodies', () => {
  it('each fuses two different element bodies, no pair twice', () => {
    const pairs = FUSED_BODIES.map((f) => [...f.parents].sort().join('+'));
    expect(new Set(pairs).size).toBe(pairs.length);
    for (const f of FUSED_BODIES) for (const p of f.parents) expect(ACQUIRED_BY_ID[p]?.element).toBeTruthy();
  });

  it('needs both halves carried at Grade 3', () => {
    const g = newGame();
    forge(g, 'fireBody');
    expect(fuseBlocker(g.state, 'phoenixBody')).toMatch(/Evergreen Wood Body at Grade 3/);
    forge(g, 'woodBody');
    expect(fuseBlocker(g.state, 'phoenixBody')).toBeNull();
  });

  it('the two become one: both gone, the fused body takes a single slot and gives its bonus', () => {
    const g = newGame();
    forge(g, 'fireBody', 'woodBody');
    const before = g.mods().maxHpPct;
    expect(slotsUsed(g.state)).toBe(2);
    expect(g.fuseBodies('phoenixBody')).toBe(true);
    expect(g.state.physique.bodies).toEqual([]);
    expect(g.state.physique.fused).toBe('phoenixBody');
    expect(slotsUsed(g.state)).toBe(1);
    g.invalidate();
    // The halves gave +20% vitality between them; the Phoenix Body gives +25%.
    expect(g.mods().maxHpPct).toBeGreaterThan(before);
  });

  it('one a life', () => {
    const g = newGame();
    forge(g, 'fireBody', 'woodBody');
    g.fuseBodies('phoenixBody');
    forge(g, 'earthBody');
    g.beginForging('fireBody');
    g.state.physique.bodies.find((b) => b.id === 'fireBody')!.stage = PHYSIQUE_TOP;
    expect(fuseBlocker(g.state, 'magmaBody')).toMatch(/for this life/);
  });

  // The fusion card says which slot, form and benefit change (the Foundations audit, 8 Dec 2026).
  it('says before fusing: one slot frees, both halves end, the fused body starts at its grade', () => {
    const g = newGame();
    forge(g, 'fireBody', 'woodBody');
    const c = fuseChanges(g.state, 'phoenixBody');
    expect(c.slotsBefore).toBe(2);
    expect(c.slotsAfter).toBe(1);
    expect(c.ends.map((e) => e.name).sort()).toEqual([ACQUIRED_BY_ID.fireBody.name, ACQUIRED_BY_ID.woodBody.name].sort());
    const full = Math.round(STAGE_BONUS_FRACTION[PHYSIQUE_TOP] * 100);
    expect(c.startsPct).toBe(full);
    for (const e of c.ends) expect(e.pct).toBe(full);
  });
});

describe('profession titles', () => {
  it('a title for every ten levels to 99, then every five past it, and a last one at 120', () => {
    expect(skillTitle('alchemy', 1)).toBe('Novice Alchemist');
    expect(skillTitle('alchemy', 19)).toBe('Apprentice Alchemist');
    expect(skillTitle('puppetry', 60)).toBe('Grandmaster Puppeteer');
    expect(skillTitle('mining', 99)).toBe('Ancestral Miner');
    expect(nextSkillTitle('mining', 55)).toEqual({ level: 60, title: 'Grandmaster Miner' });
    expect(nextSkillTitle('mining', 99)).toEqual({ level: 105, title: 'Celestial Miner' });
    expect(skillTitle('mining', 120)).toBe('Eternal Miner');
    expect(nextSkillTitle('mining', 120)).toBeNull();
  });
});
