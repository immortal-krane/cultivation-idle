import { describe, expect, it } from 'vitest';
import { CARAVAN_PRESTIGE_CAP, PRESTIGE_PER_CARAVAN } from '../data/clan';
import { SETTLEMENTS } from '../data/settlements';
import { Game } from './game';
import { collectSources } from './modifiers';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { CLAN_LINE_MAX, clanLineModifiers, clanTierIndex } from './systems/clan';
import { endLife, rebirthState } from './systems/legacy';

// The roadmap's clan extras: what a clan leaves to the next life.

function withClan(): Game {
  const g = new Game(createInitialState(8, 0), 'test');
  g.createCharacter({ name: 'Founder', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = 6;
  g.state.clan = { ...g.state.clan, founded: true, name: 'House of Pines', seat: SETTLEMENTS[0].id, caravansHome: CARAVAN_PRESTIGE_CAP / PRESTIGE_PER_CARAVAN };
  return g;
}

describe('a clan founded in one life', () => {
  it('is the one the next life is born into, with its name and seat, and none of the old life’s children or caravans', () => {
    const g = withClan();
    const tier = clanTierIndex(g.state);
    expect(tier).toBeGreaterThan(0);
    endLife(g, 'voluntary');
    const next = new Game(rebirthState(g.state)!, 'test');
    expect(next.state.clan).toMatchObject({ founded: true, name: 'House of Pines', seat: SETTLEMENTS[0].id, children: [], caravans: [], towns: [] });
    expect(next.state.legacy.clanLine).toEqual({ name: 'House of Pines', seat: SETTLEMENTS[0].id, tier });
  });

  it('leaves blood that runs stronger the greater it grew, up to a limit', () => {
    const g = withClan();
    endLife(g, 'voluntary');
    const next = new Game(rebirthState(g.state)!, 'test');
    const mods = clanLineModifiers(next.state);
    expect(mods.find((m) => m.key === 'luckFlat')?.value).toBe(Math.min(CLAN_LINE_MAX, clanTierIndex(g.state)));
    expect(collectSources(next.state).some((x) => x.source === 'Born of the House of Pines')).toBe(true);
  });

  it('a life with no clan leaves none', () => {
    const g = new Game(createInitialState(8, 0), 'test');
    g.createCharacter({ name: 'Wanderer', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    endLife(g, 'voluntary');
    const next = new Game(rebirthState(g.state)!, 'test');
    expect(next.state.clan.founded).toBe(false);
    expect(next.state.legacy.clanLine).toBeNull();
  });
});

it('a save from before has no clan line', () => {
  const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
  delete raw.legacy.clanLine;
  raw.version = 93;
  expect(upgradeRaw(raw).legacy.clanLine).toBeNull();
});
