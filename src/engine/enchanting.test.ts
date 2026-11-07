import { describe, expect, it } from 'vitest';
import { GLYPH_KINDS, GLYPH_SOCKETS, glyphId } from '../data/enchanting';
import { ITEMS } from '../data/items';
import { actionsForSkill } from '../data/skills';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { inscribeBlocker, slotGlyphs, socketCount } from './systems/enchanting';
import { addItem, itemCount } from './systems/inventory';
import { xpForLevel } from './xp';

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  return g;
}

const keen = GLYPH_KINDS.find((k) => k.id === 'keen')!;
const eye = GLYPH_KINDS.find((k) => k.id === 'eye')!;
const iron = GLYPH_KINDS.find((k) => k.id === 'iron')!;

describe('Enchanting recipes', () => {
  it('make glyphs that exist, from materials that exist', () => {
    const recipes = actionsForSkill('enchanting');
    expect(recipes.length).toBe(GLYPH_KINDS.length * 8);
    for (const r of recipes) {
      for (const i of [...r.inputs, ...r.outputs]) expect(ITEMS[i.itemId], `${r.name}: ${i.itemId}`).toBeTruthy();
      expect(ITEMS[r.outputs[0].itemId].glyph).toBeTruthy();
    }
  });

  it('open something new every few levels up to 99, so no stretch is empty', () => {
    const levels = [...new Set(actionsForSkill('enchanting').map((r) => r.level))].filter((l) => l <= 99).sort((a, b) => a - b);
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `after level ${levels[i - 1]}`).toBeLessThanOrEqual(6);
  });
});

describe('sockets', () => {
  it('take a glyph from the bag, and its bonus counts', () => {
    const g = game();
    const before = g.mods().attackPct;
    addItem(g.state, glyphId(keen, 1), 1);
    expect(g.inscribeGlyph('weapon', 0, glyphId(keen, 1))).toBe(true);
    expect(itemCount(g.state, glyphId(keen, 1))).toBe(0);
    expect(g.mods().attackPct - before).toBeCloseTo(ITEMS[glyphId(keen, 1)].glyph!.modifiers[0].value);
  });

  it('take a slot’s own kinds only, one of each kind, and a new one over an old loses the old', () => {
    const g = game();
    addItem(g.state, glyphId(iron, 0), 1);
    expect(inscribeBlocker(g.state, 'weapon', 0, glyphId(iron, 0))).toMatch(/robe/);
    addItem(g.state, glyphId(keen, 0), 2);
    addItem(g.state, glyphId(keen, 2), 1);
    addItem(g.state, glyphId(eye, 0), 1);
    expect(g.inscribeGlyph('weapon', 0, glyphId(keen, 0))).toBe(true);
    expect(inscribeBlocker(g.state, 'weapon', 1, glyphId(keen, 0))).toMatch(/already holds/);
    expect(g.inscribeGlyph('weapon', 1, glyphId(eye, 0))).toBe(true);
    // A better Keen Edge over the first: allowed in its own socket.
    expect(g.inscribeGlyph('weapon', 0, glyphId(keen, 2))).toBe(true);
    expect(slotGlyphs(g.state, 'weapon')).toEqual([glyphId(keen, 2), glyphId(eye, 0)]);
  });

  it('are two to a slot, and three for a master enchanter', () => {
    const g = game();
    expect(socketCount(g.state)).toBe(GLYPH_SOCKETS);
    expect(inscribeBlocker(g.state, 'robe', 2, glyphId(iron, 0))).toMatch(/not open/);
    g.state.player.realm = 9;
    g.state.skills.enchanting.xp = xpForLevel(99);
    expect(socketCount(g.state)).toBe(GLYPH_SOCKETS + 1);
  });

  it('are given to an older save, empty', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, unknown> & { skills: Record<string, unknown> };
    delete raw.enchantments;
    delete raw.skills.enchanting;
    raw.version = 100;
    const up = upgradeRaw(raw) as unknown as { enchantments: unknown; skills: Record<string, unknown> };
    expect(up.enchantments).toEqual({ weapon: [], robe: [], treasure: [] });
    expect(up.skills.enchanting).toEqual({ xp: 0, comprehension: {} });
  });
});
