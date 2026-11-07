import { describe, expect, it } from 'vitest';
import { Game } from '../engine/game';
import { computeTotals } from '../engine/modifiers';
import { createInitialState } from '../engine/state';
import { beastLevelFromXp, beastXpForLevel, BEAST_MAX_LEVEL, BEAST_SPECIES, FEED_XP } from './beasts';
import { CONSTELLATIONS, MANSIONS } from './divination';
import { GATHER_BY_REGION } from './explore';
import { CROPS } from './farming';
import { ITEMS } from './items';
import { PUPPETS, puppetItemId } from './puppets';
import { REALMS } from './realms';
import { actionsForSkill, professionCap, SKILL_ACTIONS, SKILL_ORDER, SKILLS } from './skills';
import type { SkillId } from './types';

// Every profession to 99 (docs/SPEC.md, "Every profession to 99"). The owner found one recipe or
// none past level 60 in most professions and asked for three to five in every twenty levels.

const BANDS: [number, number][] = [
  [1, 20],
  [21, 40],
  [41, 60],
  [61, 80],
  [81, 99],
];

/** What a profession offers at each level: its recipes, and for Spirit Farming its crops. */
function levelsOf(skill: SkillId): number[] {
  return skill === 'farming' ? CROPS.map((c) => c.level) : actionsForSkill(skill).map((a) => a.level);
}

describe('every profession to 99', () => {
  it('has at least three things to do in every twenty levels, for every profession', () => {
    const thin: string[] = [];
    for (const skill of SKILL_ORDER) {
      const levels = levelsOf(skill);
      for (const [lo, hi] of BANDS) {
        const n = levels.filter((l) => l >= lo && l <= hi).length;
        if (n < 3) thin.push(`${SKILLS[skill].name} ${lo}-${hi}: ${n}`);
      }
    }
    expect(thin).toEqual([]);
  });

  it('never asks for a level the realm it asks for cannot hold', () => {
    // A recipe at level 70 that asks only for Core Formation could never be reached there: the
    // cap is 65. The realm a recipe names is the first whose cap reaches its level.
    // Past 99 the ceiling is the profession's own (professionCap), rising with the immortal realms.
    const wrong = Object.values(SKILL_ACTIONS)
      .filter((a) => professionCap(a.realmReq ?? 0) < a.level)
      .map((a) => `${a.name} (level ${a.level}, ${REALMS[a.realmReq ?? 0].name})`);
    expect(wrong).toEqual([]);
  });

  it('gives every herb, ore and wood something to become', () => {
    const consumed = new Set<string>();
    for (const a of Object.values(SKILL_ACTIONS)) for (const i of a.inputs) consumed.add(i.itemId);
    for (const c of CROPS) consumed.add(c.seed);
    // Raw spirit stone is money, not a material: it is sold, which is what it says it is for.
    const spent = new Set(['spirit_stone_shard']);
    const idle = Object.values(SKILL_ACTIONS)
      .filter((a) => SKILLS[a.skill].kind === 'gathering' && a.skill !== 'divination')
      .map((a) => a.outputs[0].itemId)
      .filter((id) => !consumed.has(id) && !spent.has(id));
    expect(idle).toEqual([]);
  });

  it('grows every herb, ore and tree somewhere you can walk to', () => {
    const grown = new Set(Object.values(GATHER_BY_REGION).flat());
    const nowhere = Object.values(SKILL_ACTIONS)
      .filter((a) => ['herbGathering', 'mining', 'woodcutting'].includes(a.skill) && !grown.has(a.id))
      .map((a) => a.name);
    expect(nowhere).toEqual([]);
  });

  it('prices nothing it makes at zero', () => {
    for (const a of Object.values(SKILL_ACTIONS)) for (const o of a.outputs) expect(ITEMS[o.itemId].sellPrice, o.itemId).toBeGreaterThan(0);
  });
});

describe('beasts that grow with their tamer', () => {
  it('grow past 99 with the profession, and a level-99 beast is fed from the recipes of the upper levels', () => {
    expect(BEAST_MAX_LEVEL).toBeGreaterThanOrEqual(120);
    expect(beastLevelFromXp(beastXpForLevel(120))).toBe(120);
    expect(beastLevelFromXp(beastXpForLevel(99))).toBe(99);
    // The best feed takes a beast from 50 to 99 in dozens of servings, not one and not thousands.
    const best = Math.max(...Object.values(FEED_XP));
    const servings = (beastXpForLevel(99) - beastXpForLevel(50)) / best;
    expect(servings).toBeGreaterThan(10);
    expect(servings).toBeLessThan(100);
  });

  it('has a beast to hatch in every stretch of the upper levels', () => {
    const levels = BEAST_SPECIES.map((b) => b.tamingLevel);
    for (const [lo, hi] of [[51, 65], [66, 80], [81, 90], [91, 99]]) expect(levels.some((l) => l >= lo && l <= hi), `${lo}-${hi}`).toBe(true);
  });

  it('feeds every feed a recipe makes', () => {
    for (const a of actionsForSkill('beastTaming')) expect(FEED_XP[a.outputs[0].itemId], a.id).toBeGreaterThan(0);
  });
});

describe('the twenty-eight mansions', () => {
  it('are the whole sky: seven to each of the four quarters', () => {
    expect(MANSIONS).toHaveLength(28);
    for (const c of CONSTELLATIONS) expect(c.mansions, c.name).toHaveLength(7);
    expect(new Set(MANSIONS.map((m) => m.id)).size).toBe(28);
  });

  it('cost what they always cost below 73, and what their level says above it', () => {
    CONSTELLATIONS.forEach((c, quarter) => {
      for (const m of c.mansions) {
        const tier = MANSIONS.find((x) => x.id === m.id)!.tier;
        if (m.level <= 72) expect(tier, m.name).toBe(quarter);
        else expect(tier, m.name).toBeGreaterThanOrEqual(3);
      }
    });
    expect(Math.max(...MANSIONS.map((m) => m.level))).toBeLessThanOrEqual(99);
  });
});

describe('puppets of the upper levels', () => {
  it('never work faster than your own hands', () => {
    for (const p of PUPPETS) if (p.kind === 'worker') expect(p.speed, p.name).toBeLessThanOrEqual(1);
  });

  it('tend the fields from their slot', () => {
    const game = new Game(createInitialState(7, 0), 'test');
    game.createCharacter({ name: 'Tender', root: { grade: 'heavenly', elements: [{ element: 'wood', purity: 80 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    const s = game.state;
    s.abode.rooms.puppetWorkshop = 5;
    const before = computeTotals(s).farmingSpeedPct ?? 0;
    const item = puppetItemId('myriadHands');
    s.bank[item] = 1;
    game.installWorker(0, item);
    expect(s.puppets.workers[0].puppet).toBe(item);
    expect(game.mods().farmingSpeedPct).toBe(before + 20);
  });
});
