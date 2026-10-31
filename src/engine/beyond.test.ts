import { describe, expect, it } from 'vitest';
import { DAOS, MAX_DAO_LEVEL, type DaoId } from '../data/daos';
import { BEYOND_OPEN, DAO_ANCESTOR, LAST_OPEN_REALM, REALMS } from '../data/realms';
import { epochsToEnter } from '../data/universe';
import { Game } from './game';
import { collectSources } from './modifiers';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { addItem } from './systems/inventory';
import { breakthroughChance } from './systems/cultivation';
import { chooseSupreme, daoPress, masteredDaos, PRESS_MAX, raiseBlocker, raiseSupreme, seatThrone, supremeCost, throneBlocker } from './systems/beyond';
import { playerDuelStats, simulateDuel } from './systems/rivals';

// The realms past Dao Ancestor (the owner's ladder, 2026-10-30), and the first three's own things.

const NOW = new Date(2026, 10, 5, 12).getTime();

function sovereign(realm = DAO_ANCESTOR + 1, mastered: DaoId[] = ['fire', 'water', 'sword', 'life']): Game {
  const g = new Game(createInitialState(8, 0), 'test');
  g.createCharacter({ name: 'Sovereign', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  for (const id of mastered) g.state.daos[id] = { ...(g.state.daos[id] ?? { percent: 0, epiphany: false, confusionSec: 0 }), level: MAX_DAO_LEVEL } as never;
  g.invalidate();
  return g;
}

describe('the ladder past Dao Ancestor', () => {
  it('runs to the Nameless One, eighteen realms on, each harder than the last, and only the first few open', () => {
    expect(REALMS).toHaveLength(36);
    expect(REALMS[DAO_ANCESTOR + 1].name).toBe('Dao Sovereign');
    expect(REALMS[35].name).toBe('Nameless One');
    expect(LAST_OPEN_REALM).toBe(DAO_ANCESTOR + BEYOND_OPEN);
    for (let r = DAO_ANCESTOR + 1; r < REALMS.length; r++) {
      expect(REALMS[r].stats.hp, REALMS[r].name).toBeGreaterThan(REALMS[r - 1].stats.hp);
      expect(REALMS[r].stats.attack).toBeGreaterThan(REALMS[r - 1].stats.attack);
      expect(REALMS[r].stageBaseQi).toBeGreaterThan(REALMS[r - 1].stageBaseQi);
      expect(!!REALMS[r].locked, REALMS[r].name).toBe(r > LAST_OPEN_REALM);
    }
  });

  it('is climbed through the universe: each realm asks for epochs forged, nine by the last', () => {
    expect(epochsToEnter(DAO_ANCESTOR)).toBe(0);
    expect(epochsToEnter(DAO_ANCESTOR + 1)).toBe(1);
    expect(epochsToEnter(35)).toBe(9);
    const g = sovereign(DAO_ANCESTOR);
    const need = () => breakthroughChance(g, []).requirements.find((r) => r.label.includes('epoch'));
    expect(need()!.met).toBe(false);
    g.state.legacy.universe.epoch = 1;
    expect(need()!.met).toBe(true);
  });
});

describe('the Dao Throne', () => {
  it('seats up to three mastered Daos, once a day, and they give what they give twice', () => {
    const g = sovereign();
    expect(throneBlocker(g.state, ['fire', 'water', 'sword', 'life'], NOW)).toMatch(/3 seats/);
    expect(throneBlocker(g.state, ['earth'], NOW)).toMatch(/mastered/);
    const before = collectSources(g.state).filter((x) => x.source === 'The Dao Throne');
    expect(before).toHaveLength(0);
    expect(seatThrone(g, ['fire', 'sword'], NOW)).toBe(true);
    const throne = collectSources(g.state).find((x) => x.source === 'The Dao Throne')!;
    expect(throne.modifiers.length).toBe(DAOS.fire.perLevel.length + DAOS.sword.perLevel.length);
    expect(throneBlocker(g.state, ['life'], NOW)).toMatch(/today/);
    expect(throneBlocker(g.state, ['life'], NOW + 86_400_000)).toBeNull();
  });

  it('is not there below Dao Sovereign', () => {
    const g = sovereign(DAO_ANCESTOR);
    expect(throneBlocker(g.state, ['fire'], NOW)).toMatch(/Dao Sovereign/);
  });
});

describe('suppression', () => {
  it('takes a share off every enemy blow for each mastered Dao, from Dao Emperor, to a limit', () => {
    expect(daoPress(sovereign(DAO_ANCESTOR + 1).state)).toBe(0);
    const g = sovereign(DAO_ANCESTOR + 2);
    expect(daoPress(g.state)).toBeCloseTo(0.04);
    const all = Object.keys(DAOS) as DaoId[];
    expect(daoPress(sovereign(DAO_ANCESTOR + 2, all).state)).toBe(PRESS_MAX);
    expect(playerDuelStats(g).presses).toBeCloseTo(0.04);
  });

  it('wins more duels than the same build without it', () => {
    let pressed = 0;
    let plain = 0;
    const all = Object.keys(DAOS) as DaoId[];
    for (let seed = 1; seed <= 30; seed++) {
      const g = sovereign(DAO_ANCESTOR + 2, all);
      const me = playerDuelStats(g);
      const rival = { ...me, presses: 0, attack: me.attack * 1.3, maxHp: me.maxHp * 1.3 };
      const rng = (n: number) => ({ seed: n * 7919 });
      if (simulateDuel(rng(seed), me, rival).won) pressed++;
      if (simulateDuel(rng(seed), { ...me, presses: 0 }, rival).won) plain++;
    }
    expect(pressed).toBeGreaterThan(plain);
  });
});

describe('the Supreme Dao', () => {
  it('takes one mastered Dao past the last level, a Dao Seal cost at a time, from Dao Supreme', () => {
    const g = sovereign(DAO_ANCESTOR + 3);
    expect(masteredDaos(g.state)).toContain('fire');
    expect(chooseSupreme(g, 'earth')).toBe(false);
    expect(chooseSupreme(g, 'fire')).toBe(true);
    expect(raiseBlocker(g.state)).toMatch(/Dao Seal/);
    addItem(g.state, 'dao_seal', supremeCost(0) + supremeCost(1));
    expect(raiseSupreme(g)).toBe(true);
    expect(raiseSupreme(g)).toBe(true);
    expect(g.state.beyond.supremeLevel).toBe(2);
    expect(collectSources(g.state).some((x) => x.source.startsWith('Supreme Dao of Fire'))).toBe(true);
    // Choosing another starts it again.
    chooseSupreme(g, 'water');
    expect(g.state.beyond.supremeLevel).toBe(0);
  });
});

describe('the save', () => {
  it('keeps the throne and the Supreme Dao, and fills them in for an old save', () => {
    const g = sovereign(DAO_ANCESTOR + 3);
    seatThrone(g, ['fire'], NOW);
    expect(deserialize(serialize(g.state)).beyond.throne).toEqual(['fire']);
    const old = JSON.parse(serialize(g.state));
    delete old.beyond;
    old.version = 76;
    expect(deserialize(JSON.stringify(old)).beyond).toEqual({ throne: [], throneDay: '', supreme: null, supremeLevel: 0 });
  });
});
