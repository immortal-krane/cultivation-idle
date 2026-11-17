import { describe, expect, it } from 'vitest';
import { CRAFT_GRADES, FIRE_SKILLS, QUALITY_SKILLS } from '../data/crafting';
import { gradedItemId, gradeMult, isGraded, ITEMS } from '../data/items';
import { PUPPET_BY_ITEM, puppetItemId } from '../data/puppets';
import { SKILL_ACTIONS } from '../data/skills';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { qualityParts } from './systems/crafting';
import { formationOf } from './systems/formations';

// Stage 15, "Masters of every craft": talismans, arrays, dishes and puppets come in grades, each
// craft with a tool of its own, as pills and gear always have.

function game(): Game {
  const g = new Game(createInitialState(3, 0), 'test');
  g.state.created = true;
  return g;
}

describe('the four crafts', () => {
  it('each roll quality with a tool of their own, and only the fire crafts take a flame', () => {
    for (const skill of ['talismans', 'formations', 'cuisine', 'puppetry'] as const) {
      const tool = QUALITY_SKILLS[skill];
      expect(tool, skill).toBeDefined();
      // Four tools to a craft and a fifth past level 99, every one of them made by a recipe.
      const tools = Object.values(ITEMS).filter((i) => i.tool?.kind === tool);
      expect(tools, skill).toHaveLength(5);
      for (const t of tools) expect(Object.values(SKILL_ACTIONS).some((a) => a.outputs.some((o) => o.itemId === t.id)), `${t.id} is made somewhere`).toBe(true);
    }
    expect(FIRE_SKILLS.has('cuisine')).toBe(true);
    expect(FIRE_SKILLS.has('talismans')).toBe(false);
  });

  it('give a bench craft no flame in its quality, and a fire craft one', () => {
    const g = game();
    const brush = Object.values(SKILL_ACTIONS).find((a) => a.id === 'ins_fireball')!;
    const dish = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'cuisine')!;
    expect(qualityParts(g, brush).some((p) => /fire/i.test(p.label))).toBe(false);
    expect(qualityParts(g, brush).some((p) => p.label === 'Steady pace')).toBe(true);
    expect(qualityParts(g, dish).some((p) => p.label === 'Mundane fire')).toBe(true);
  });
});

describe('a better grade', () => {
  it('makes a talisman strike harder', () => {
    const id = gradedItemId('fireball_talisman', 3);
    expect(id).toBe('fireball_talisman_masterwork');
    const plain = ITEMS.fireball_talisman.talisman!.combat!;
    const best = ITEMS[id].talisman!.combat!;
    expect(plain.kind === 'attack' && best.kind === 'attack' && best.mult).toBeCloseTo(plain.kind === 'attack' ? plain.mult * 1.5 : 0);
  });

  it('makes a dish heal more and its meal last as long', () => {
    const plain = ITEMS.herb_braised_meat.food!;
    const fine = ITEMS[gradedItemId('herb_braised_meat', 1)].food!;
    expect(fine.heal).toBe(Math.round(plain.heal * 1.15));
    expect(fine.buff!.durationSec).toBe(plain.buff!.durationSec);
    expect(fine.buff!.modifiers[0].value).toBeCloseTo(plain.buff!.modifiers[0].value * 1.15);
  });

  it('makes an array give more', () => {
    const disc = Object.values(ITEMS).find((i) => i.formation === 'lesserGathering' && !i.baseId)!;
    const heaven = gradedItemId(disc.id, 4);
    expect(gradeMult(heaven)).toBe(1.75);
    expect(formationOf(heaven)!.modifiers[0].value).toBeCloseTo(formationOf(disc.id)!.modifiers[0].value * 1.75);
    expect(formationOf(heaven)!.name).toMatch(/^Heaven-Made /);
  });

  it('makes a puppet stronger, and a worker quicker by the grade, past your own hands at the top', () => {
    const blade = puppetItemId('bladePuppet');
    expect(PUPPET_BY_ITEM[blade + '_exquisite'].modifiers![0].value).toBeCloseTo(PUPPET_BY_ITEM[blade].modifiers![0].value * 1.3);
    const miner = puppetItemId('ironMiner');
    expect(PUPPET_BY_ITEM[miner + '_masterwork'].speed).toBeCloseTo(0.75);
    expect(PUPPET_BY_ITEM[puppetItemId('starIronWorker') + '_heavenmade'].speed).toBeCloseTo(1.75);
    // A Masterwork and a Heaven-Made Spirit Jade worker both ran at 1 (2026-11-16).
    const jade = puppetItemId('spiritJadeWorker');
    expect(PUPPET_BY_ITEM[jade + '_heavenmade'].speed!).toBeGreaterThan(PUPPET_BY_ITEM[jade + '_masterwork'].speed!);
    // Every graded puppet has its item.
    for (const id of Object.keys(PUPPET_BY_ITEM)) expect(ITEMS[id], id).toBeDefined();
  });

  it('is not given to an escape talisman, which does one thing whatever its grade', () => {
    expect(isGraded('escape_talisman')).toBe(false);
    expect(isGraded('fireball_talisman')).toBe(true);
    expect(CRAFT_GRADES[0].suffix).toBe('');
  });
});

describe('a save from before the four tools', () => {
  it('gets the four empty slots', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    for (const k of ['brush', 'compass', 'wok', 'knife']) delete raw.crafting[k];
    raw.version = 86;
    const state = upgradeRaw(raw);
    expect(state.version).toBe(SAVE_VERSION);
    expect([state.crafting.brush, state.crafting.compass, state.crafting.wok, state.crafting.knife]).toEqual([null, null, null, null]);
  });
});
