import { describe, expect, it } from 'vitest';
import { MONSTERS, TECHNIQUES } from '../data/combat';
import { Game } from './game';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { artBlocker, artCooldown, castByHand } from './systems/hunt';

// The arts on your belt, cast by hand in the walk (Roadmap: combat moves; systems/hunt.ts).

function game(): Game {
  const g = new Game(createInitialState(9, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }, { element: 'fire', purity: 40 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = 3;
  g.state.player.qi = 10_000;
  return g;
}

const prey = Object.values(MONSTERS).find((m) => !m.boss && m.realm === 2)!;

describe('arts by hand', () => {
  it('cost their qi, count toward their mastery, and strike as many times as the art does', () => {
    const g = game();
    g.state.player.loadout = ['art_plum_blossom', null, null, null];
    const qi = g.state.player.qi;
    const r = castByHand(g, 0, prey)!;
    expect(r.blows).toHaveLength(TECHNIQUES.art_plum_blossom.hits!);
    expect(g.state.player.qi).toBe(qi - TECHNIQUES.art_plum_blossom.qiCost);
    expect(g.state.techniqueMastery.art_plum_blossom).toBe(1);
    expect(artCooldown(g.state, TECHNIQUES.art_plum_blossom)).toBeGreaterThan(0);
  });

  it('a striking art needs something in reach; an empty slot or too little qi is said plainly', () => {
    const g = game();
    g.state.player.loadout = ['art_plum_blossom', null, null, null];
    expect(artBlocker(g, 0, null)).toBe('Nothing in reach.');
    expect(castByHand(g, 0, null)).toBeNull();
    expect(artBlocker(g, 1, prey)).toMatch(/Nothing on your belt/);
    g.state.player.qi = 1;
    expect(artBlocker(g, 0, prey)).toMatch(/needs \d+ qi/);
  });

  it('a healing art heals, with nothing to aim at', () => {
    const g = game();
    const healer = Object.values(TECHNIQUES).find((t) => t.healPctMaxHp && !t.damageMult && !t.flagCost && !t.hpCostPct)!;
    g.state.player.loadout = [healer.id, null, null, null];
    const max = playerStats(g.state, g.mods()).maxHp;
    g.state.player.hp = max * 0.2;
    const r = castByHand(g, 0, null)!;
    expect(r.healed).toBeGreaterThan(0);
    expect(g.state.player.hp).toBeGreaterThan(max * 0.2);
  });

  it('cast at a monster of the hunt or a raider through the game, and at nothing that is not there', () => {
    const g = game();
    g.state.player.loadout = ['art_plum_blossom', null, null, null];
    expect(g.castArt(0, { monsterId: 'nothing-here' })).toBeNull();
    expect(g.castArt(0, { raider: 0 })).toBeNull();
  });
});
