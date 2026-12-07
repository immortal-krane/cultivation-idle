import { describe, expect, it } from 'vitest';
import { TECHNIQUES } from '../data/combat';
import { turnNeed } from '../data/karmaRings';
import { SAMSARA_LEVEL, SIX_PATH_ARTS, SIX_PATHS_REALM, WHEEL_SUTRAS } from '../data/sixPaths';
import { Game } from './game';
import { createInitialState } from './state';
import { techniqueReached } from './systems/combat';
import { addItem, itemCount } from './systems/inventory';
import { karmaRings } from './systems/karmaRings';
import { artFitsPath, comprehendSixPaths, sixPathPower } from './systems/sixPaths';
import { howToLearn } from '../data/techniqueSources';
import { REGIONS } from '../data/combat';
import { playerStats } from './stats';

// The Six Paths arts (MMJ, 2026-12-06; the owner's pick "Six arts on rings").

function cultivator(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.save = () => {};
  g.state.player.realm = SIX_PATHS_REALM;
  return g;
}

describe('the Six Paths arts', () => {
  it('are six, three to each ring, each told how it is learned', () => {
    expect(SIX_PATH_ARTS).toHaveLength(6);
    expect(SIX_PATH_ARTS.filter((t) => t.sixPath!.ring === 'merit')).toHaveLength(3);
    for (const t of SIX_PATH_ARTS) {
      expect(TECHNIQUES[t.id]).toBeDefined();
      expect(howToLearn(t)).toMatch(/Dao of Samsara/);
    }
  });

  it('belt on any martial path, not on spellcraft, and grow with the lit turns of their ring', () => {
    const g = cultivator();
    const s = g.state;
    const asura = TECHNIQUES.sixpath_asura;
    expect(artFitsPath(asura, 'jian')).toBe(true);
    expect(artFitsPath(asura, 'dao')).toBe(true);
    expect(artFitsPath(asura, 'spell')).toBe(false);
    s.player.learnedTechniques.push(asura.id);
    expect(techniqueReached(s, asura)).toBe(true);
    g.setLoadoutSlot(1, asura.id);
    expect(s.player.loadout[1]).toBe(asura.id);
    // Unlit: as written. A demonic cultivator with the Crimson Ring at five turns: 60% more.
    expect(sixPathPower(s, asura)).toBe(1);
    karmaRings(s).sin = turnNeed(5);
    s.player.karma = -80;
    expect(sixPathPower(s, asura)).toBeCloseTo(1.6);
    // A righteous one's Crimson Ring does not burn.
    s.player.karma = 80;
    expect(sixPathPower(s, asura)).toBe(1);

    // And it is cast in a real fight, on a path it is not written for.
    s.player.loadout = [null, asura.id, null, null];
    s.player.qi = 1e9;
    g.invalidate();
    s.player.hp = playerStats(s, g.mods()).maxHp;
    const region = REGIONS[0];
    g.startCombat(region.id, region.monsters[0]);
    g.simulate(120, 0.1);
    expect(s.techniqueMastery[asura.id] ?? 0).toBeGreaterThan(0);
  });

  it('the Dao of Samsara works out those the ring has turned for, and a wheel sutra teaches the next', () => {
    const g = cultivator();
    const s = g.state;
    karmaRings(s).merit = turnNeed(3);
    comprehendSixPaths(g);
    expect(s.player.learnedTechniques).not.toContain('sixpath_deva');
    s.daos.samsara.level = SAMSARA_LEVEL;
    comprehendSixPaths(g);
    expect(s.player.learnedTechniques).toContain('sixpath_deva');
    expect(s.player.learnedTechniques).toContain('sixpath_human');
    expect(s.player.learnedTechniques).not.toContain('sixpath_animal');

    // The lower wheel's sutra: Asura at the first turn of Sin, and kept when nothing is left to teach.
    karmaRings(s).sin = turnNeed(1);
    addItem(s, WHEEL_SUTRAS.sin, 2);
    g.readManual(WHEEL_SUTRAS.sin);
    expect(s.player.learnedTechniques).toContain('sixpath_asura');
    g.readManual(WHEEL_SUTRAS.sin);
    expect(s.player.learnedTechniques).not.toContain('sixpath_ghost');
    expect(itemCount(s, WHEEL_SUTRAS.sin)).toBe(1);
  });
});
