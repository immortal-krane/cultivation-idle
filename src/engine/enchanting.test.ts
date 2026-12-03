import { describe, expect, it } from 'vitest';
import { GLYPH_KINDS, GLYPH_SOCKETS, glyphId } from '../data/enchanting';
import { ITEMS } from '../data/items';
import { actionsForSkill } from '../data/skills';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { gatherToolBonus, inscribeBlocker, slotGlyphs, socketCount } from './systems/enchanting';
import { effectiveInterval } from './systems/skills';
import { addItem, isCultivationPill, itemCount } from './systems/inventory';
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
    expect(up.enchantments).toEqual({ weapon: [], robe: [], treasure: [], axe: [], pickaxe: [], sickle: [], leash: [], board: [], hoe: [], stylus: [], rod: [] });
    expect(up.skills.enchanting).toEqual({ xp: 0, comprehension: {} });
  });
});

describe('gathering tools', () => {
  const axe = ITEMS['iron_axe'];
  const swing = GLYPH_KINDS.find((k) => k.id === 'swing')!;

  it('are forged, set up in the rack, and quicken their own work alone', () => {
    const g = game();
    expect(axe.tool?.kind).toBe('axe');
    expect(actionsForSkill('forging').some((a) => a.outputs[0].itemId === 'iron_axe')).toBe(true);
    const wood = actionsForSkill('woodcutting')[0];
    const ore = actionsForSkill('mining')[0];
    const before = { wood: effectiveInterval(g, wood), ore: effectiveInterval(g, ore) };
    addItem(g.state, 'iron_axe', 1);
    expect(g.equipTool('iron_axe')).not.toBe(false);
    expect(g.state.crafting.axe).toBe('iron_axe');
    expect(gatherToolBonus(g.state, 'woodcutting')).toEqual({ speedPct: axe.tool!.gather!.speedPct, yieldPct: axe.tool!.gather!.yieldPct });
    expect(effectiveInterval(g, wood)).toBeLessThan(before.wood);
    expect(effectiveInterval(g, ore)).toBeCloseTo(before.ore);
  });

  it('take tool glyphs, which help that tool’s work and nothing else', () => {
    const g = game();
    addItem(g.state, glyphId(swing, 0), 1);
    addItem(g.state, glyphId(keen, 0), 1);
    expect(inscribeBlocker(g.state, 'axe', 0, glyphId(keen, 0))).toMatch(/weapon/);
    expect(inscribeBlocker(g.state, 'weapon', 0, glyphId(swing, 0))).toMatch(/axe/);
    const speed = g.mods().skillSpeedPct;
    expect(g.inscribeGlyph('pickaxe', 0, glyphId(swing, 0))).toBe(true);
    expect(gatherToolBonus(g.state, 'mining').speedPct).toBeCloseTo(swing.value);
    expect(gatherToolBonus(g.state, 'woodcutting').speedPct).toBe(0);
    expect(g.mods().skillSpeedPct).toBe(speed);
  });

  it('come to an older save as an empty rack', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, any>;
    delete raw.crafting.axe;
    delete raw.enchantments.sickle;
    raw.version = 101;
    const up = upgradeRaw(raw) as unknown as Record<string, any>;
    expect(up.crafting.axe).toBeNull();
    expect(up.enchantments.sickle).toEqual([]);
  });
});

describe('the Cultivation page’s pills', () => {
  it('keep a pill that heals and also cures, and leave out one that only heals', () => {
    expect(isCultivationPill(ITEMS.blood_jade_rebirth_pill.pill!)).toBe(true);
    const onlyHeals = Object.values(ITEMS).find((i) => i.pill?.heal && !i.pill.buff && !i.pill.purity && !i.pill.cleanse?.length)!;
    expect(isCultivationPill(onlyHeals.pill!)).toBe(false);
  });
});
