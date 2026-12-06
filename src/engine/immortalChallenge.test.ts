import { describe, expect, it } from 'vitest';
import { noteLordBeaten } from './systems/lordNod';
import { LORD_GROWTH_UNTIL, MONSTERS, lordGrowth, monsterThreat, realmLords } from '../data/combat';
import { REALMS } from '../data/realms';
import { Game } from './game';
import { createInitialState } from './state';
import { damageReduction } from './systems/combat';
import { breakthroughChance } from './systems/cultivation';

// Step 4 of the 2026-11-07 plan: past Nascent Soul nothing could hurt a cultivator, and an immortal's
// breakthrough asked only for a full bar (O_foR_LiL_olD).

function game(realm: number): Game {
  const g = new Game(createInitialState(9, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  g.state.player.stage = REALMS[realm].stageNames.length - 1;
  return g;
}

describe('armour', () => {
  it('is as it was up to Foundation (Core Formation moves by a hair), and never reaches the cap at a realm’s own level past Nascent Soul', () => {
    for (let r = 0; r <= 2; r++) expect(damageReduction(100, r, true)).toBeCloseTo(damageReduction(100, r));
    for (let r = 5; r <= 17; r++) {
      const worn = 3 * REALMS[r].stats.defense;
      expect(damageReduction(worn, r)).toBe(0.75);
      expect(damageReduction(worn, r, true)).toBeLessThan(0.5);
      // Better armour still turns more.
      expect(damageReduction(worn * 2, r, true)).toBeGreaterThan(damageReduction(worn, r, true));
    }
  });
});

describe('the beasts past Core Formation', () => {
  it('bite as hard for their realm as Core Formation’s do', () => {
    const bite = (r: number) => {
      const ms = Object.values(MONSTERS).filter((m) => m.realm === r && !m.boss);
      return ms.reduce((s, m) => s + m.attack, 0) / ms.length / REALMS[r].stats.hp;
    };
    for (let r = 0; r <= 3; r++) expect(monsterThreat(r)).toBe(1);
    for (let r = 4; r <= 17; r++) {
      expect(monsterThreat(r)).toBeGreaterThan(1);
      expect(bite(r) / bite(3)).toBeCloseTo(1, 1);
    }
  });

  it('have lords that grow past their land from Earth Immortal, and stop growing at Dao Ancestor', () => {
    expect(lordGrowth({ realm: 8, boss: true })).toBe(1);
    expect(lordGrowth({ realm: 9, boss: false })).toBe(1);
    expect(lordGrowth({ realm: 10, boss: true })).toBeGreaterThan(lordGrowth({ realm: 9, boss: true }));
    // Past Dao Ancestor they keep growing, gently enough to stay within reach.
    expect(lordGrowth({ realm: 30, boss: true })).toBeGreaterThan(lordGrowth({ realm: LORD_GROWTH_UNTIL, boss: true }));
    expect(lordGrowth({ realm: 41, boss: true }) / lordGrowth({ realm: LORD_GROWTH_UNTIL, boss: true })).toBeLessThan(11);
  });
});

describe('an immortal breakthrough', () => {
  it('asks for a lord of your own realm beaten, and not before the immortal realms', () => {
    expect(breakthroughChance(game(4), []).requirements.some((r) => r.label.startsWith('Defeat a lord'))).toBe(false);
    for (const realm of [8, 12, 16]) {
      const g = game(realm);
      const lords = realmLords(realm);
      expect(lords.length, REALMS[realm].name).toBeGreaterThan(0);
      const need = () => breakthroughChance(g, []).requirements.find((r) => r.label.startsWith('Defeat a lord'));
      expect(need()?.met).toBe(false);
      expect(need()?.label).toContain(lords[0].name);
      noteLordBeaten(g.state, lords[lords.length - 1]);
      expect(need()?.met).toBe(true);
    }
  });
});
