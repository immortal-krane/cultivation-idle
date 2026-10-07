import { describe, expect, it } from 'vitest';
import { BEAST_SPECIES } from '../data/beasts';
import { GU_UNLOCK_TAMING_LEVEL } from '../data/gu';
import { SECRET_REALMS } from '../data/secretRealms';
import { sourcesOf } from '../data/techniqueSources';
import { UNLOCKS } from '../data/unlocks';
import { Game } from './game';
import { createInitialState } from './state';
import { gradeOutlook } from './systems/cultivation';

// Answers to a player's questions (Max_4, 2026-10-07), held in place.

describe('what a player could not find', () => {
  it('every spirit beast egg says where it comes from, and the Qilin’s can be had past Nascent Soul', () => {
    for (const b of BEAST_SPECIES) expect(sourcesOf(b.eggItem).length, b.name).toBeGreaterThan(0);
    const qilin = SECRET_REALMS.filter((r) => r.guardianLoot.some((l) => l.itemId === 'egg_qilin'));
    expect(qilin.some((r) => r.maxRealm >= 6)).toBe(true);
  });

  it('Gu says the Beast Taming level that actually opens it', () => {
    const gu = UNLOCKS.find((u) => u.key === 'gu')!;
    expect(gu.requirement).toContain(String(GU_UNLOCK_TAMING_LEVEL));
    expect(gu.requirement).toMatch(/Beast Taming/);
  });

  it('the breakthrough into Nascent Soul says which grade it would likely give, and what decides it', () => {
    const game = new Game(createInitialState(3, 0), 'test');
    game.createCharacter({ name: 'Asker', gender: 'male', root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    game.state.player.realm = 3;
    game.state.player.coreGrade = 'flawless';
    game.state.player.daoHeart = 100;
    game.state.circulation.purity = 100;
    game.state.circulation.flaws = 0;
    const best = gradeOutlook(game.state, 0.6)!;
    expect(best.what).toBe('Nascent Soul');
    expect(best.likely).toBe('Divine Nascent Soul');
    game.state.player.daoHeart = 20;
    game.state.circulation.purity = 30;
    game.state.circulation.flaws = 3;
    expect(gradeOutlook(game.state, 0.6)!.likely).not.toBe('Divine Nascent Soul');
  });
});
