import { describe, expect, it } from 'vitest';
import { DAOS, MAX_DAO_LEVEL, type DaoId } from '../data/daos';
import { BEYOND_OPEN, DAO_ANCESTOR, LAST_OPEN_REALM, REALMS } from '../data/realms';
import { epochsToEnter } from '../data/universe';
import { Game } from './game';
import { collectSources } from './modifiers';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { addItem, itemCount } from './systems/inventory';
import { attemptBreakthrough, breakthroughChance, nextRealmAvailable } from './systems/cultivation';
import {
  AGELESS_REALM,
  chooseSupreme,
  daoPress,
  DEFY_ANGER,
  DEFY_REALM,
  defyFactor,
  defying,
  FATE_COST,
  FATE_REALM,
  fateBlocker,
  heavenDefied,
  masteredDaos,
  PRESS_MAX,
  quickenBlocker,
  quickenTime,
  raiseBlocker,
  raiseSupreme,
  rewritePhysique,
  rewriteRace,
  rewriteRoot,
  rootRewriteBlocker,
  seatThrone,
  setDefy,
  supremeCost,
  throneBlocker,
} from './systems/beyond';
import { tickTime } from './systems/time';
import { YEAR_REAL_SEC } from '../data/time';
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

describe('climbing it', () => {
  /** A cultivator at the peak of a realm with every requirement met and a body heaven cannot break. */
  function atThePeak(realm: number): Game {
    const g = sovereign(realm, Object.keys(DAOS) as DaoId[]);
    const p = g.state.player;
    p.stage = REALMS[realm].stageNames.length - 1;
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    g.state.uniqueDao = { ...g.state.uniqueDao, id: 'fire' as never, level: MAX_DAO_LEVEL };
    g.state.legacy.universe.epoch = 9;
    // The Mistress of the Falling Star's favour (or one like it) names the hour: the attempt holds.
    g.state.lineage.masterId = 'sovereignOfTheEmptyThrone';
    g.state.lineage.favourArmed = true;
    g.state.circulation.flaws = 0;
    p.daoHeart = 100;
    g.invalidate();
    return g;
  }

  it('takes a Dao Supreme through the storm into Heavenly Transcendent, and defying it pays', () => {
    const g = atThePeak(DAO_ANCESTOR + 3);
    expect(breakthroughChance(g, []).requirements.every((r) => r.met)).toBe(true);
    // Heaven's storm for the realm, against a body many times what the realm gives.
    g.state.player.hp = 1e30;
    const stats = g.mods();
    stats.maxHpFlat += 1e30;
    stats.tribulationResistPct = 75;
    stats.heartDemonResist = 1000;
    const out = attemptBreakthrough(g, []);
    expect(out?.success, JSON.stringify(out?.tribulation?.heartDemon)).toBe(true);
    expect(g.state.player.realm).toBe(DEFY_REALM);
  });

  it('stops at the last open realm: the next one is sealed', () => {
    expect(nextRealmAvailable(atThePeak(LAST_OPEN_REALM - 1).state)).toBe(true);
    const g = atThePeak(LAST_OPEN_REALM);
    expect(nextRealmAvailable(g.state)).toBe(false);
    expect(attemptBreakthrough(g, [])).toBeNull();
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
    expect(deserialize(JSON.stringify(old)).beyond).toEqual({ throne: [], throneDay: '', supreme: null, supremeLevel: 0, defy: false, fateRewritten: null, timeDay: '' });
    const v77 = JSON.parse(serialize(g.state));
    delete v77.beyond.defy;
    delete v77.beyond.timeDay;
    v77.version = 77;
    expect(deserialize(JSON.stringify(v77)).beyond).toMatchObject({ throne: ['fire'], defy: false, timeDay: '' });
  });
});

describe('defying heaven', () => {
  it('opens the storm harder and every answered bolt weakens the rest, to less in all', () => {
    expect(defyFactor(0)).toBeCloseTo(DEFY_ANGER);
    expect(defyFactor(40)).toBeLessThan(1);
    // Over Dao Ancestor's storm, weighted as its bolts grow, it is the lighter one to stand through.
    const bolts = REALMS[DEFY_REALM + 1].tribulation!.bolts;
    let plain = 0;
    let defied = 0;
    for (let i = 0; i < bolts; i++) {
      plain += 1 + 0.22 * i;
      defied += (1 + 0.22 * i) * defyFactor(i);
    }
    expect(defied / plain).toBeGreaterThan(0.6);
    expect(defied / plain).toBeLessThan(0.85);
  });

  it('is a Heavenly Transcendent’s choice, and a storm stood through leaves heaven’s fruit', () => {
    const below = sovereign(DEFY_REALM - 1);
    expect(setDefy(below, true)).toBe(false);
    const g = sovereign(DEFY_REALM);
    expect(setDefy(g, true)).toBe(true);
    expect(defying(g.state)).toBe(true);
    const fruit = itemCount(g.state, 'heaven_defying_fruit');
    heavenDefied(g);
    expect(itemCount(g.state, 'heaven_defying_fruit')).toBe(fruit + 1);
    expect(g.state.stats.heavensDefied).toBe(1);
  });
});

describe('rewriting fate', () => {
  it('rewrites one thing once a life, for Severed Fate Threads, from Fate Severing', () => {
    expect(fateBlocker(sovereign(FATE_REALM - 1).state)).toMatch(/Fate Severing/);
    const g = sovereign(FATE_REALM);
    expect(fateBlocker(g.state)).toMatch(/Severed Fate Thread/);
    addItem(g.state, 'severed_thread', FATE_COST * 2);
    g.state.player.root = { grade: 'human', elements: [{ element: 'wood', purity: 70 }, { element: 'fire', purity: 40 }, { element: 'water', purity: 55 }] };
    expect(rewriteRoot(g)).toBe(true);
    expect(g.state.player.root.grade).toBe('earth');
    // The weakest element is the one let go.
    expect(g.state.player.root.elements.map((e) => e.element)).toEqual(['wood', 'water']);
    expect(itemCount(g.state, 'severed_thread')).toBe(FATE_COST);
    expect(fateBlocker(g.state)).toMatch(/once/);
    expect(rewriteRace(g, 'fox')).toBe(false);
  });

  it('can change the race or the physique instead, and a heavenly root has nowhere higher to go', () => {
    const g = sovereign(FATE_REALM);
    addItem(g.state, 'severed_thread', FATE_COST);
    expect(rewriteRace(g, 'fox')).toBe(true);
    expect(g.state.player.race).toBe('fox');
    const h = sovereign(FATE_REALM);
    addItem(h.state, 'severed_thread', FATE_COST);
    expect(rewritePhysique(h, 'nineYangBody')).toBe(true);
    expect(h.state.player.physique).toBe('nineYangBody');
    h.state.player.root = { grade: 'heavenly', elements: [{ element: 'fire', purity: 90 }] };
    expect(rootRewriteBlocker(h.state)).toMatch(/as high/);
  });
});

describe('outside time', () => {
  it('stops an Eternal Sovereign ageing', () => {
    const g = sovereign(AGELESS_REALM - 1);
    const age = g.state.player.ageYears;
    tickTime(g, YEAR_REAL_SEC, false);
    expect(g.state.player.ageYears).toBeCloseTo(age + 1);
    g.state.player.realm = AGELESS_REALM;
    tickTime(g, YEAR_REAL_SEC * 5, false);
    expect(g.state.player.ageYears).toBeCloseTo(age + 1);
  });

  it('runs one part of a life at twice the pace for two hours, once a day', () => {
    const g = sovereign(AGELESS_REALM);
    expect(quickenTime(g, 'cultivation', NOW)).toBe(true);
    expect(g.mods().cultivationMorePct).toBeGreaterThanOrEqual(100);
    expect(quickenBlocker(g.state, NOW)).toMatch(/today/);
    expect(quickenTime(g, 'combat', NOW + 86_400_000)).toBe(true);
    expect(g.state.buffs.filter((b) => b.id === 'outsideTime')).toHaveLength(1);
    expect(g.mods().attackSpeedPct).toBeGreaterThanOrEqual(100);
  });
});
