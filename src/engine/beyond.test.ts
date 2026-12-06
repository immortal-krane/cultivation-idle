import { realmLords } from '../data/combat';
import { describe, expect, it } from 'vitest';
import { noteLordBeaten } from './systems/lordNod';
import { DAOS, MAX_DAO_LEVEL, type DaoId } from '../data/daos';
import { BEYOND_OPEN, DAO_ANCESTOR, LAST_OPEN_REALM, REALMS } from '../data/realms';
import { epochsToEnter } from '../data/universe';
import { Game } from './game';
import { collectSources } from './modifiers';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { addItem, itemCount } from './systems/inventory';
import { attemptBreakthrough, breakthroughChance, nextRealmAvailable } from './systems/cultivation';
import {
  AGELESS_REALM,
  chooseSupreme,
  supremeSealsSpent,
  supremeSwitchRefund,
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
import {
  CONDENSE_SEC,
  FORGE_LEVELS,
  FORGE_PER_LEVEL,
  forgeBlocker,
  forgeCost,
  forgeGear,
  OWN_REALM_COST,
  OWN_REALM_ID,
  ownRealmCandidates,
  ownRealmDef,
  PRIMORDIAL,
  PRIMORDIAL_REALM,
  REALM_MAKER_REALM,
  shapeBlocker,
  shapeRealm,
} from './systems/beyond';
import { tickCultivation } from './systems/cultivation';
import { enterSecretRealm, visibleRealms } from './systems/secretRealm';
import { eggCheck } from './systems/beasts';
import { MONSTERS, REGIONS } from '../data/combat';
import { BEAST_SPECIES, CHAOS_SPECIES } from '../data/beasts';
import { CHAOS_BEAST_REALM } from '../data/worldBelow';
import { gearModifiers } from './systems/natal';
import { CHAOS_TEMPER_MAX, fillWell, WELL_FILL_SEC, WELL_REALM, WELL_STORE } from './systems/beyond';
import {
  CHAOS_STORM_REALM,
  chaosStorm,
  drawFromWell,
  faceChaosStorm,
  receiveTribute,
  stormBlocker,
  TRIBUTE_REALM,
  tributeBlocker,
  tributeOf,
  wellDraw,
  wellReady,
} from './systems/beyondOrigin';
import { SKILLS } from '../data/skills';
import { principleBlocker, PRINCIPLE_REALM, rewritePrinciples } from './systems/beyondOrigin';
import { PRINCIPLE_BY_ID, PRINCIPLE_SLOTS } from '../data/principles';
import { beginBlocker, beginEpoch, chooseShape, chosenShapes, REMAKE_COST, REMAKE_REALM, remakeBlocker, remakeShape, tickUniverse, universeSources } from './systems/universe';
import { SECOND_EPOCHS, UNIVERSES } from '../data/universe';
import { ACROSS_REALM, acrossBlocker, borrowShape, knownShapes } from './systems/beyondOrigin';
import { ECHO_REALM, NAME_LEVELS, NAME_REALM, nameBlocker, pastLifeEchoes, writeName } from './systems/beyond';
import { combatAllies } from './systems/allies';
import { readFileSync } from 'node:fs';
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
  it('runs to True Eternity, twenty-four realms on, each harder than the last', () => {
    expect(REALMS).toHaveLength(42);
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
    // A lord of the realm beaten, as every immortal breakthrough asks (systems/cultivation.ts).
    for (const m of realmLords(realm)) {
      g.state.stats[`kill_${m.id}`] = 1;
      noteLordBeaten(g.state, m);
    }
    g.invalidate();
    return g;
  }

  it('takes a Dao Supreme through the storm into Heavenly Transcendent, and defying it pays', () => {
    const g = atThePeak(DAO_ANCESTOR + 3);
    expect(breakthroughChance(g, []).requirements.every((r) => r.met)).toBe(true);
    // Heaven's storm for the realm, against a body many times what the realm gives.
    // A greater body draws a greater storm (STORM_GROWTH), so it is met prepared: whole, warded, and
    // with a talisman for every bolt.
    g.state.buffs.push({ id: 'unbreakable', name: 'Unbreakable', kind: 'pill', modifiers: [{ key: 'maxHpFlat', value: 1e30 }, { key: 'tribulationResistPct', value: 45 }, { key: 'heartDemonResist', value: 1000 }], remainingSec: 9999 });
    addItem(g.state, 'lightning_warding_talisman', 100);
    g.invalidate();
    g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
    const out = attemptBreakthrough(g, []);
    expect(out?.success, JSON.stringify(out?.tribulation?.heartDemon)).toBe(true);
    expect(g.state.player.realm).toBe(DEFY_REALM);
  });

  it('takes an Eternal Sovereign through the storm into Primordial Monarch', () => {
    const g = atThePeak(AGELESS_REALM);
    expect(breakthroughChance(g, []).requirements.filter((r) => !r.met)).toEqual([]);
    // A body heaven cannot break, as a bonus the storm reads like any other.
    g.state.buffs.push({ id: 'unbreakable', name: 'Unbreakable', kind: 'technique', modifiers: [{ key: 'maxHpFlat', value: 1e40 }, { key: 'tribulationResistPct', value: 75 }, { key: 'heartDemonResist', value: 1000 }], remainingSec: 1e9 });
    g.invalidate();
    g.state.player.hp = 1e40;
    const out = attemptBreakthrough(g, []);
    expect(out?.success, JSON.stringify(out?.tribulation?.heartDemon)).toBe(true);
    expect(g.state.player.realm).toBe(PRIMORDIAL_REALM);
  });

  it('takes a Chaos Sovereign through the storm into Chaos Emperor', () => {
    const g = atThePeak(TRIBUTE_REALM - 1);
    expect(breakthroughChance(g, []).requirements.filter((r) => !r.met)).toEqual([]);
    g.state.buffs.push({ id: 'unbreakable', name: 'Unbreakable', kind: 'technique', modifiers: [{ key: 'maxHpFlat', value: 1e40 }, { key: 'tribulationResistPct', value: 75 }, { key: 'heartDemonResist', value: 1000 }], remainingSec: 1e9 });
    g.invalidate();
    g.state.player.hp = 1e40;
    expect(attemptBreakthrough(g, [])?.success).toBe(true);
    expect(g.state.player.realm).toBe(TRIBUTE_REALM);
  });

  it('takes an Origin Lord through the storm into Origin Sovereign', () => {
    const g = atThePeak(PRINCIPLE_REALM - 1);
    expect(breakthroughChance(g, []).requirements.filter((r) => !r.met)).toEqual([]);
    g.state.buffs.push({ id: 'unbreakable', name: 'Unbreakable', kind: 'technique', modifiers: [{ key: 'maxHpFlat', value: 1e45 }, { key: 'tribulationResistPct', value: 75 }, { key: 'heartDemonResist', value: 1000 }], remainingSec: 1e9 });
    g.invalidate();
    g.state.player.hp = 1e45;
    expect(attemptBreakthrough(g, [])?.success).toBe(true);
    expect(g.state.player.realm).toBe(PRINCIPLE_REALM);
  });

  it('takes a Genesis Supreme through the storm into Boundless Transcendent', () => {
    const g = atThePeak(ACROSS_REALM - 1);
    expect(breakthroughChance(g, []).requirements.filter((r) => !r.met)).toEqual([]);
    g.state.buffs.push({ id: 'unbreakable', name: 'Unbreakable', kind: 'technique', modifiers: [{ key: 'maxHpFlat', value: 1e50 }, { key: 'tribulationResistPct', value: 75 }, { key: 'heartDemonResist', value: 1000 }], remainingSec: 1e9 });
    g.invalidate();
    g.state.player.hp = 1e50;
    expect(attemptBreakthrough(g, [])?.success).toBe(true);
    expect(g.state.player.realm).toBe(ACROSS_REALM);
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
    // Choosing another starts it again, and half the 6 seals spent (2 + 4) come back.
    expect(itemCount(g.state, 'dao_seal')).toBe(0);
    chooseSupreme(g, 'water');
    expect(g.state.beyond.supremeLevel).toBe(0);
    expect(itemCount(g.state, 'dao_seal')).toBe(3);
  });

  it('gives back half the seals spent when switched, rounded down, and nothing for re-choosing the same one', () => {
    expect(supremeSealsSpent(0)).toBe(0);
    expect(supremeSealsSpent(3)).toBe(12);
    expect(supremeSealsSpent(9)).toBe(90);
    expect(supremeSwitchRefund(1)).toBe(1);
    expect(supremeSwitchRefund(9)).toBe(45);
    const g = sovereign(DAO_ANCESTOR + 3);
    expect(chooseSupreme(g, 'fire')).toBe(true);
    expect(chooseSupreme(g, 'water')).toBe(true);
    // Nothing had been spent, so nothing comes back.
    expect(itemCount(g.state, 'dao_seal')).toBe(0);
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
    expect(deserialize(JSON.stringify(old)).beyond).toEqual({ throne: [], throneDay: '', supreme: null, supremeLevel: 0, defy: false, fateRewritten: null, timeDay: '', condenseSec: 0, forged: {}, ownRealm: null, tributeDay: '', stormDay: '', chaosTempered: 0, wellSec: 0, principles: [], principleDay: '', remakeDay: '', acrossDay: '', voidDay: '', voidWalk: null, voidBest: 0, pact: null, pactDay: '', unbound: null, unboundDay: '', being: null, lastFailure: null, unwritten: false, ladder: { rung: 0, shutDay: '' } });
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

describe('primordial qi', () => {
  it('condenses only around a Primordial Monarch who meditates, a wisp each ten minutes', () => {
    const g = sovereign(PRIMORDIAL_REALM - 1);
    g.state.action = { type: 'meditate' } as never;
    tickCultivation(g, CONDENSE_SEC * 3);
    expect(itemCount(g.state, PRIMORDIAL)).toBe(0);
    g.state.player.realm = PRIMORDIAL_REALM;
    for (let i = 0; i < 30; i++) tickCultivation(g, CONDENSE_SEC / 10);
    expect(itemCount(g.state, PRIMORDIAL)).toBe(3);
    g.state.action = null;
    tickCultivation(g, CONDENSE_SEC * 3);
    expect(itemCount(g.state, PRIMORDIAL)).toBe(3);
  });

  it('tempers what is worn in a place, a share more of all it gives each level, nine levels', () => {
    const g = sovereign(PRIMORDIAL_REALM);
    const slot = 'weapon' as const;
    const weapon = g.state.equipment[slot]!;
    const before = gearModifiers(g.state, slot, weapon);
    expect(forgeBlocker(g.state, slot)).toMatch(/Needs/);
    addItem(g.state, PRIMORDIAL, 1000);
    for (let i = 0; i < FORGE_LEVELS; i++) expect(forgeGear(g, slot)).toBe(true);
    expect(forgeGear(g, slot)).toBe(false);
    expect(forgeBlocker(g.state, slot)).toMatch(/as far/);
    const spent = Array.from({ length: FORGE_LEVELS }, (_, i) => forgeCost(i)).reduce((a, b) => a + b, 0);
    expect(itemCount(g.state, PRIMORDIAL)).toBe(1000 - spent);
    const after = gearModifiers(g.state, slot, weapon);
    for (const [i, m] of before.entries()) expect(after[i].value).toBeCloseTo(m.value * (1 + FORGE_PER_LEVEL * FORGE_LEVELS));
    expect(g.state.stats.primordialForgedFull).toBe(1);
    expect(forgeBlocker(g.state, 'robe')).toBeNull();
  });
});

describe('a realm of your own', () => {
  /** A Primordial Emperor who has hunted the last few realms' beasts and their guardians. */
  function maker(): Game {
    const g = sovereign(REALM_MAKER_REALM);
    for (const m of Object.values(MONSTERS)) if (m.realm >= REALM_MAKER_REALM - 6 && m.realm <= REALM_MAKER_REALM) g.state.stats[`kill_${m.id}`] = 1;
    addItem(g.state, PRIMORDIAL, 100);
    return g;
  }

  it('is shaped from beasts and a guardian you have slain, of the last few realms, for primordial qi', () => {
    const g = maker();
    const beasts = ownRealmCandidates(g.state, false);
    const guardians = ownRealmCandidates(g.state, true);
    expect(beasts.length).toBeGreaterThan(8);
    expect(guardians.length).toBeGreaterThan(1);
    expect(beasts.every((m) => !m.boss && m.realm >= REALM_MAKER_REALM - 6)).toBe(true);
    const design = { name: 'The Valley of Half a River', monsters: beasts.slice(0, 5).map((m) => m.id), guardian: guardians[0].id, floors: 18 };
    expect(shapeBlocker(g.state, { ...design, name: ' ' })).toMatch(/name/);
    expect(shapeBlocker(g.state, { ...design, monsters: design.monsters.slice(0, 2) })).toMatch(/3 to 8/);
    expect(shapeBlocker(g.state, { ...design, monsters: [...design.monsters.slice(0, 4), 'greyWolf'] })).toMatch(/slain/);
    expect(shapeBlocker(g.state, { ...design, floors: 13 })).toMatch(/deep/);
    expect(shapeRealm(g, design)).toBe(true);
    expect(itemCount(g.state, PRIMORDIAL)).toBe(100 - OWN_REALM_COST);
    const def = ownRealmDef(g.state)!;
    expect(def.name).toBe('The Valley of Half a River');
    expect(def.floors).toBe(18);
    expect(def.guardian).toBe(guardians[0].id);
    for (const w of [...def.herbs, ...def.treasures, ...def.guardianLoot]) expect(w.weight).toBeGreaterThan(0);
    // What it yields is its own beasts': their parts, and the rare drop of their realms.
    expect(def.herbs.some((w) => w.itemId === `part_${design.monsters[0]}`)).toBe(true);
  });

  it('opens among the secret realms, and is entered once a day', () => {
    const g = maker();
    expect(visibleRealms(g.state, NOW).some((d) => d.id === OWN_REALM_ID)).toBe(false);
    const beasts = ownRealmCandidates(g.state, false).slice(0, 4).map((m) => m.id);
    shapeRealm(g, { name: 'Clayhold', monsters: beasts, guardian: ownRealmCandidates(g.state, true)[0].id, floors: 12 });
    expect(visibleRealms(g.state, NOW)[0].id).toBe(OWN_REALM_ID);
    g.state.player.hp = 1e40;
    expect(enterSecretRealm(g, OWN_REALM_ID, NOW)).toBe(true);
    expect(g.state.secretRealms.run!.realmId).toBe(OWN_REALM_ID);
    expect(g.state.secretRealms.run!.closesAt).toBeGreaterThan(NOW + 60 * 60_000);
    g.state.secretRealms.run = null;
    expect(enterSecretRealm(g, OWN_REALM_ID, NOW + 60_000)).toBe(false);
    expect(enterSecretRealm(g, OWN_REALM_ID, NOW + 86_400_000)).toBe(true);
  });

  it('is not there below Primordial Emperor', () => {
    const g = maker();
    shapeRealm(g, { name: 'Clayhold', monsters: ownRealmCandidates(g.state, false).slice(0, 4).map((m) => m.id), guardian: ownRealmCandidates(g.state, true)[0].id, floors: 12 });
    g.state.player.realm = REALM_MAKER_REALM - 1;
    expect(ownRealmDef(g.state)).toBeNull();
    expect(shapeBlocker(g.state, g.state.beyond.ownRealm!)).toMatch(/Primordial Emperor/);
  });
});

describe('the beasts of chaos', () => {
  it('are four, a tier above every beast before them, and each egg falls in the Sea of Chaos', () => {
    expect(CHAOS_SPECIES).toHaveLength(4);
    const before = BEAST_SPECIES.filter((b) => !CHAOS_SPECIES.includes(b));
    const strongest = Math.max(...before.map((b) => b.combatPower));
    const sea = new Set(REGIONS.find((r) => r.id === 'chaosSea')!.monsters);
    for (const b of CHAOS_SPECIES) {
      expect(b.combatPower, b.id).toBeGreaterThan(strongest);
      expect(sea.has(b.eggSource!.monsterId), b.id).toBe(true);
      expect(MONSTERS[b.eggSource!.monsterId].loot.some((l) => l.itemId === b.eggItem), b.id).toBe(true);
    }
  });

  it('bond only with a Chaos Sovereign', () => {
    const g = sovereign(CHAOS_BEAST_REALM - 1);
    g.state.skills.beastTaming.xp = 1e12;
    addItem(g.state, 'egg_chaosHundun', 1);
    expect(eggCheck(g.state, 'egg_chaosHundun').reason).toMatch(/Chaos Sovereign/);
    g.state.player.realm = CHAOS_BEAST_REALM;
    expect(eggCheck(g.state, 'egg_chaosHundun').ok).toBe(true);
  });
});

describe('life in your universe', () => {
  it('sends what you ask once a day, more the more of the universe is forged', () => {
    const g = sovereign(TRIBUTE_REALM);
    g.state.legacy.universe.epoch = 5;
    expect(tributeBlocker(sovereign(TRIBUTE_REALM - 1).state, 'qi', NOW)).toMatch(/Chaos Emperor/);
    const wisps = tributeOf(g.state, 'qi').items[0].qty;
    expect(receiveTribute(g, 'qi', NOW)).toBe(true);
    expect(itemCount(g.state, PRIMORDIAL)).toBe(wisps);
    expect(tributeBlocker(g.state, 'relics', NOW)).toMatch(/today/);
    expect(receiveTribute(g, 'relics', NOW + 86_400_000)).toBe(true);
    expect(itemCount(g.state, 'law_shard')).toBeGreaterThan(0);
    g.state.legacy.universe.epoch = 9;
    expect(tributeOf(g.state, 'qi').items[0].qty).toBeGreaterThan(wisps);
    expect(g.state.stats.tributesReceived).toBe(2);
  });

  it('can send a child of your universe with a heavenly root, to be taught', () => {
    const g = sovereign(TRIBUTE_REALM);
    g.state.lineage.candidates = [];
    expect(receiveTribute(g, 'disciple', NOW)).toBe(true);
    expect(g.state.lineage.candidates).toHaveLength(1);
    expect(g.state.lineage.candidates[0].grade).toBe('heavenly');
  });
});

describe('the Chaos Tribulation', () => {
  it('comes once a day from Chaos Supreme, and is not beaten bare', () => {
    expect(stormBlocker(sovereign(CHAOS_STORM_REALM - 1).state, NOW)).toMatch(/Chaos Supreme/);
    const g = sovereign(CHAOS_STORM_REALM);
    g.state.player.hp = 1e9;
    expect(faceChaosStorm(g, NOW)).toEqual({ won: false });
    expect(g.state.player.hp).toBeGreaterThanOrEqual(1);
    expect(stormBlocker(g.state, NOW)).toMatch(/today/);
    expect(faceChaosStorm(g, NOW)).toBeNull();
  });

  it('tempers whoever beats it, nine times a life, and comes back stronger each time', () => {
    const g = sovereign(CHAOS_STORM_REALM);
    g.state.buffs.push({ id: 'mighty', name: 'Mighty', kind: 'technique', modifiers: [{ key: 'maxHpFlat', value: 1e40 }, { key: 'attackFlat', value: 1e30 }], remainingSec: 1e12 });
    g.invalidate();
    const first = chaosStorm(g.state).hp;
    const hpBefore = g.mods().maxHpPct;
    for (let day = 0; day < CHAOS_TEMPER_MAX + 2; day++) {
      g.state.player.hp = 1e40;
      expect(faceChaosStorm(g, NOW + day * 86_400_000)?.won).toBe(true);
    }
    expect(g.state.beyond.chaosTempered).toBe(CHAOS_TEMPER_MAX);
    expect(chaosStorm(g.state).hp).toBeGreaterThan(first);
    g.invalidate();
    expect(g.mods().maxHpPct).toBeGreaterThan(hpBefore);
    expect(collectSources(g.state).some((x) => x.source.startsWith('Tempered by chaos'))).toBe(true);
  });
});

describe('the Origin Well', () => {
  it('fills with time from Origin Lord, three draws at most', () => {
    const g = sovereign(WELL_REALM - 1);
    fillWell(g.state, WELL_FILL_SEC * 2);
    expect(wellReady(g.state)).toBe(0);
    g.state.player.realm = WELL_REALM;
    fillWell(g.state, WELL_FILL_SEC * 0.5);
    expect(drawFromWell(g)).toBe(false);
    fillWell(g.state, WELL_FILL_SEC * 10);
    expect(wellReady(g.state)).toBe(WELL_STORE);
  });

  it('gives a little of every gathering profession’s work, with primordial qi and a shard of law', () => {
    const g = sovereign(WELL_REALM);
    fillWell(g.state, WELL_FILL_SEC);
    const draw = wellDraw(g.state);
    const gathering = Object.values(SKILLS).filter((x) => x.kind === 'gathering').length;
    expect(draw.length).toBeGreaterThanOrEqual(gathering + 2);
    expect(drawFromWell(g)).toBe(true);
    for (const d of draw) expect(itemCount(g.state, d.itemId), d.itemId).toBeGreaterThanOrEqual(d.qty);
    expect(wellReady(g.state)).toBe(0);
    expect(g.state.stats.wellDraws).toBe(1);
  });
});

describe('rewriting principles', () => {
  it('bends the world two ways at most, each a trade, once a day, from Origin Sovereign', () => {
    expect(principleBlocker(sovereign(PRINCIPLE_REALM - 1).state, ['swiftQi'], NOW)).toMatch(/Origin Sovereign/);
    const g = sovereign(PRINCIPLE_REALM);
    const before = { ...g.mods() };
    expect(principleBlocker(g.state, ['swiftQi', 'heavyBlows', 'quickHands'], NOW)).toMatch(`${PRINCIPLE_SLOTS} at a time`);
    expect(rewritePrinciples(g, ['swiftQi', 'heavyBlows'], NOW)).toBe(true);
    g.invalidate();
    expect(g.mods().cultivationPct - before.cultivationPct).toBeCloseTo(30);
    expect(g.mods().maxHpPct - before.maxHpPct).toBeCloseTo(-10);
    expect(principleBlocker(g.state, ['clearSight'], NOW)).toMatch(/today/);
    expect(rewritePrinciples(g, ['clearSight'], NOW + 86_400_000)).toBe(true);
    expect(g.state.beyond.principles).toEqual(['clearSight']);
    for (const pr of Object.values(PRINCIPLE_BY_ID)) {
      expect(pr.modifiers.some((m) => m.value > 0), pr.id).toBe(true);
      expect(pr.modifiers.some((m) => m.value < 0), pr.id).toBe(true);
    }
  });
});

describe('a second universe', () => {
  it('is made from Origin Emperor, of its own epochs, begun with shards of chaos law', () => {
    const g = sovereign(UNIVERSES.second.realm - 1, Object.keys(DAOS) as DaoId[]);
    expect(beginBlocker(g.state, 'second')).toMatch(/Origin Emperor/);
    g.state.player.realm = UNIVERSES.second.realm;
    expect(beginBlocker(g.state, 'second')).toMatch(/Shard of Chaos Law/);
    addItem(g.state, 'law_shard', 100);
    expect(beginEpoch(g, 'second')).toBe(true);
    g.state.action = { type: 'meditate' } as never;
    tickUniverse(g, SECOND_EPOCHS[0].hours * 3600);
    expect(chooseShape(g, SECOND_EPOCHS[0].shapes[1].id, 'second')).toBe(true);
    expect(g.state.legacy.universe2.epoch).toBe(1);
    expect(g.state.legacy.universe.epoch).toBe(0);
    expect(universeSources(g.state).some((x) => x.source.startsWith('Your second universe'))).toBe(true);
  });
});

describe('unmaking and remaking', () => {
  it('gives an epoch already formed another of its shapes, once a day, from Genesis Supreme', () => {
    const g = sovereign(REMAKE_REALM);
    g.state.legacy.universe = { epoch: 2, shapes: ['whiteSun', 'highHeaven'], begun: false, hours: 0 };
    expect(remakeBlocker(g.state, 'first', 0, 'slowDawn', NOW)).toMatch(/Needs/);
    addItem(g.state, 'law_shard', REMAKE_COST * 2);
    expect(remakeBlocker(g.state, 'first', 2, 'longDays', NOW)).toMatch(/already formed/);
    expect(remakeBlocker(g.state, 'first', 0, 'whiteSun', NOW)).toMatch(/already has/);
    expect(remakeShape(g, 'first', 0, 'slowDawn', NOW)).toBe(true);
    expect(chosenShapes(g.state).map((x) => x.shape.id)).toEqual(['slowDawn', 'highHeaven']);
    expect(g.state.legacy.universe.epoch).toBe(2);
    expect(remakeBlocker(g.state, 'first', 1, 'deepEarth', NOW)).toMatch(/today/);
    expect(remakeBlocker(sovereign(REMAKE_REALM - 1).state, 'first', 0, 'slowDawn', NOW)).toMatch(/Genesis Supreme/);
  });
});

describe('across universes', () => {
  it('takes only shapes the game knows from what the server sends', () => {
    expect(knownShapes(['whiteSun', 'noSuchShape', 7, 'twinDawns'])).toEqual([
      expect.objectContaining({ id: 'whiteSun' }),
      expect.objectContaining({ id: 'twinDawns' }),
    ]);
    expect(knownShapes(null)).toEqual([]);
  });

  it('brings one shape of a friend’s universe back for a day, once a day, from Boundless Transcendent', () => {
    expect(acrossBlocker(sovereign(ACROSS_REALM - 1).state, NOW)).toMatch(/Boundless Transcendent/);
    const g = sovereign(ACROSS_REALM);
    const before = g.mods().cultivationPct;
    expect(borrowShape(g, 'Lin Mei', 'nowhere', NOW)).toBe(false);
    expect(borrowShape(g, 'Lin Mei', 'whiteSun', NOW)).toBe(true);
    expect(g.mods().cultivationPct - before).toBeCloseTo(4);
    expect(g.state.buffs.find((b) => b.id === 'acrossUniverses')!.name).toMatch(/Lin Mei/);
    expect(acrossBlocker(g.state, NOW)).toMatch(/today/);
    expect(borrowShape(g, 'Lin Mei', 'twinDawns', NOW + 86_400_000)).toBe(true);
    expect(g.state.buffs.filter((b) => b.id === 'acrossUniverses')).toHaveLength(1);
  });

  it('shares only shape names the database accepts', () => {
    const sql = readFileSync('supabase/migrations/008_universes.sql', 'utf8');
    expect(sql).toContain("'^[A-Za-z]{1,32}$'");
    for (const u of Object.values(UNIVERSES)) for (const e of u.epochs) for (const sh of e.shapes) expect(sh.id).toMatch(/^[A-Za-z]{1,32}$/);
    expect(UNIVERSES.first.epochs).toHaveLength(9);
    expect(UNIVERSES.second.epochs).toHaveLength(6);
  });
});

describe('echoes of past lives', () => {
  it('bring the three greatest past lives to fight beside an Eternal Origin', () => {
    const g = sovereign(ECHO_REALM - 1);
    const life = (name: string, realm: number) => ({ life: 1, name, realm, stage: 0, cause: 'voluntary' as const, imprints: 0, ageYears: 1, endedAt: 0, breakdown: [] });
    g.state.legacy.pastLives = [life('Low', 3), life('High', 30), life('Mid', 12), life('Top', 33)];
    expect(pastLifeEchoes(g.state)).toEqual([]);
    g.state.player.realm = ECHO_REALM;
    expect(pastLifeEchoes(g.state).map((e) => e.name)).toEqual(['Top', 'High', 'Mid']);
    expect(combatAllies(g.state, 100).filter((a) => a.name.startsWith('Echo of'))).toHaveLength(3);
    const [top, , mid] = pastLifeEchoes(g.state);
    expect(top.power).toBeGreaterThan(mid.power);
  });
});

describe('a name in the Dao', () => {
  it('is written by the Nameless One once a life, and gives in every life after', () => {
    expect(nameBlocker(sovereign(NAME_REALM - 1).state, 'fire', 'Xiao')).toMatch(/Nameless One/);
    const g = sovereign(NAME_REALM);
    expect(nameBlocker(g.state, 'fire', '  ')).toMatch(/Write a name/);
    expect(writeName(g, 'fire', 'Xiao Feng')).toBe(true);
    expect(nameBlocker(g.state, 'water', 'Again')).toMatch(/this life/);
    const source = collectSources(g.state).find((x) => x.source === `Your name in the ${DAOS.fire.name}`)!;
    expect(source.modifiers).toEqual(DAOS.fire.perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * NAME_LEVELS * 100) / 100 })));
    // A new life, back at the first realm: the name is still on the page, and still gives.
    g.state.legacy.lives++;
    g.state.player.realm = 0;
    expect(collectSources(g.state).some((x) => x.source === `Your name in the ${DAOS.fire.name}`)).toBe(true);
    const old = JSON.parse(serialize(g.state));
    delete old.legacy.nameInDao;
    old.version = 81;
    expect(deserialize(JSON.stringify(old)).legacy.nameInDao).toBeNull();
  });
});
