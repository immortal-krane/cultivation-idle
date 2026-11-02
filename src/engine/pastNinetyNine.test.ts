import { describe, expect, it } from 'vitest';
import { PAST_99_ITEMS, PAST_99_TIERS } from '../data/pastNinetyNine';
import { professionCap, SKILL_ACTIONS, SKILL_ORDER } from '../data/skills';
import { REALMS } from '../data/realms';
import { CROPS } from '../data/farming';
import { Game } from './game';
import { pathLevel } from './modifiers';
import { createInitialState } from './state';
import { skillCap, skillLevel } from './systems/skills';
import { xpForLevel } from './xp';

// Every profession past 99 (Stage 15): the ceiling rises with the immortal realms, a martial path's
// does not, and every profession has work at each new tier.

describe('a profession past 99', () => {
  it('climbs two levels more with each immortal realm, to 120', () => {
    expect(professionCap(8)).toBe(99);
    expect(professionCap(9)).toBe(101);
    expect(professionCap(17)).toBe(117);
    expect(professionCap(19)).toBe(120);
    expect(professionCap(REALMS.length - 1)).toBe(120);
  });

  it('is held to its realm’s ceiling, while a martial path keeps the realm’s own', () => {
    const g = new Game(createInitialState(3, 0), 'test');
    const s = g.state;
    s.player.realm = 12;
    s.skills.alchemy.xp = xpForLevel(120);
    s.paths[s.player.activePath].xp = xpForLevel(120);
    expect(skillCap(s)).toBe(107);
    expect(skillLevel(s, 'alchemy')).toBe(107);
    expect(pathLevel(s, s.player.activePath)).toBe(REALMS[12].skillCap);
  });

  it('has work at every tier for every profession', () => {
    for (const skill of SKILL_ORDER) {
      const levels = skill === 'farming' ? CROPS.map((c) => c.level) : Object.values(SKILL_ACTIONS).filter((a) => a.skill === skill).map((a) => a.level);
      for (const t of PAST_99_TIERS) expect(levels.some((l) => l >= t.level && l < t.level + 6), `${skill} at ${t.level}`).toBe(true);
    }
  });

  it('uses every material it adds', () => {
    const used = new Set(Object.values(SKILL_ACTIONS).flatMap((a) => a.inputs.map((i) => i.itemId)));
    for (const i of PAST_99_ITEMS) if (i.category === 'herb' || i.category === 'ore' || i.category === 'wood') expect(used.has(i.id), i.id).toBe(true);
  });
});
