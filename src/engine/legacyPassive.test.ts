import { describe, expect, it } from 'vitest';
import { BREATH_LEVEL, THIRD_ANSWER_SHARE, WORKSHOP_PER_LEVEL } from '../data/imprints';
import { SKILL_ACTIONS } from '../data/skills';
import { daoInsightBar, MAX_DAO_LEVEL, UNIQUE_DAOS, type DaoId } from '../data/daos';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { daoModifierSources } from './systems/dao';
import { abilityAwake, abilitySlotBlocker, abilityTier } from './systems/daoAbilities';
import { autoRiddle } from './systems/daoRiddle';
import { breathPair, enlightenedDao, insightDoubling, insightTarget, priorityDao } from './systems/imprintDao';
import { gainUniqueInsight, uniqueInsightToNext } from './systems/dao';
import { orderOptions, setOrder } from './systems/imprintCraft';
import { workshopBinding } from './systems/imprintExtras';
import { prefsOf } from './systems/imprints';
import { daoAwakeLevel, twinSooner } from './systems/memory';
import { effectiveInterval } from './systems/skills';
import { ACQUIRED_PHYSIQUES, PHYSIQUE_TOP } from '../data/physiques';
import { nextCarry } from './systems/carry';
import { bodyRemembered, keptBodyChoice, raiseKeptBody } from './systems/imprintExtras';
import { scarSec } from './systems/imprintBody';
import { marksOf } from './systems/imprints';
import { ruinChance } from './systems/crafting';
import { FIERCE_RUIN_WITH_SALVAGE } from '../data/imprints';
import { youngBlood } from './systems/beasts';
import { passiveRebirth } from './systems/legacyPassive';
import { setApprentice, tickApprentice } from './systems/puppets';
import { MONSTERS } from '../data/combat';
import { COLLECTOR_MULT, INCENSE_PER } from '../data/imprints';
import { TREASURES } from '../data/treasures';
import { beastLore, dropOdds } from './systems/combat';
import { claimFamiliar } from './systems/carryRecords';
import { roadsTaken } from './systems/opportunities';
import { incenseMult, incensePlaces, tickPassives } from './systems/legacyPassive';
import { inheritSect } from './systems/ownSect';
import { impActiveOf } from './systems/imprints';

// The passive Legacy rework (docs/LEGACY-PASSIVE-REWORK.md): buy a perk, feel it, and open a menu
// only to change the build.

function engrave(g: Game, ...perks: string[]) {
  for (const id of perks) g.state.legacy.perks[id] = 1;
  g.invalidate();
}

describe('the passive Dao perks', () => {
  it('One Breath lends two mastered Daos their stats at level 5, and the real level takes over past it', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.legacy.remembered.daos = { fire: 9, water: 9, earth: 4 };
    expect(breathPair(s)).toEqual([]);
    engrave(g, 'oneBreathTwoTruths');
    prefsOf(s).breath = ['fire', 'water'];
    const fire = () => daoModifierSources(s).find((x) => x.source.startsWith('Dao of Fire'));
    expect(fire()?.modifiers[0].value).toBe(2 * BREATH_LEVEL);
    s.daos.fire.level = 7;
    s.daos.fire.percent = 0;
    expect(fire()?.modifiers[0].value).toBe(14);
    // Earth was never mastered, so it cannot be named.
    prefsOf(s).breath = ['fire', 'earth'];
    expect(breathPair(s).sort()).toEqual(['fire', 'water']);
  });

  it('Enlightened Soul holds an earned ability from birth, outside the slots, at the tier reached', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.legacy.remembered.daos = { fire: 8 };
    expect(abilityAwake(s, 'fire')).toBe(false);
    engrave(g, 'enlightenedSoul');
    expect(enlightenedDao(s)).toBe('fire');
    expect(abilityAwake(s, 'fire')).toBe(true);
    expect(abilityTier(s, 'fire')).toBe(2);
    expect(abilitySlotBlocker(s, 'combat', 0, 'fire')).toMatch(/Enlightened Soul/);
  });

  it('Twin Reflections wakes a mastered Dao a realm sooner', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.legacy.remembered.daos = { fire: 9 };
    expect(twinSooner(s, 'fire')).toBe(false);
    engrave(g, 'twinReflections');
    expect(twinSooner(s, 'fire')).toBe(true);
    expect(daoAwakeLevel(2, 'fire', 9, true)).toBeGreaterThan(daoAwakeLevel(2, 'fire', 9, false));
  });

  it('Dao Memory doubles insight into the first awake Dao of the priority, three a realm', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.daos.fire.level = 2;
    s.daos.water.level = 3;
    engrave(g, 'daoMemory');
    expect(priorityDao(s)).toBe('water');
    prefsOf(s).daoPriority = ['fire' as DaoId];
    expect(priorityDao(s)).toBe('fire');
    expect(insightDoubling(g, 'water')).toBe(1);
    expect([1, 2, 3, 4].map(() => insightDoubling(g, 'fire'))).toEqual([2, 2, 2, 1]);
  });

  it('Dao Memory goes to your own Dao once every awake Dao is mastered', () => {
    const g = newSimGame(3);
    const s = g.state;
    for (const id of Object.keys(s.daos) as DaoId[]) {
      s.daos[id].level = 0;
      s.daos[id].percent = 0;
    }
    s.daos.fire.level = MAX_DAO_LEVEL;
    engrave(g, 'daoMemory');
    expect(insightTarget(s)).toBeNull();
    s.uniqueDao = { ...s.uniqueDao, id: UNIQUE_DAOS[0].id, level: 2, percent: 0 };
    expect(insightTarget(s)).toBe('own');
    const bar = uniqueInsightToNext(2);
    gainUniqueInsight(g, bar * 0.2);
    const doubled = s.uniqueDao.percent;
    s.uniqueDao.percent = 0;
    for (let i = 0; i < 2; i++) insightDoubling(g, 'own');
    gainUniqueInsight(g, bar * 0.2);
    expect(doubled).toBeCloseTo(s.uniqueDao.percent * 2, 6);
  });

  it('Gather to Order stays from life to life, its count from nothing', () => {
    const g = newSimGame(3);
    engrave(g, 'gathererSoul');
    const item = orderOptions()[0];
    expect(setOrder(g, item, 50)).toBe(true);
    const next = newSimGame(4);
    next.state.legacy.perks.gathererSoul = 1;
    next.state.legacy.marks = g.state.legacy.marks;
    passiveRebirth(g.state, next.state);
    expect(next.state.legacy.carry!.life.imp!.order).toEqual({ itemId: item, want: 50, count: 0 });
    expect(setOrder(next, null)).toBe(true);
    expect(next.state.legacy.marks!.prefs!.order).toBeUndefined();
  });

  it('A Third Answer solves the day’s riddle once, for a quarter of a level, only when turned on', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.daos.fire.level = 2;
    s.daos.fire.percent = 0;
    engrave(g, 'thirdAnswer');
    const now = new Date(2026, 11, 7, 9).getTime();
    expect(autoRiddle(g, now)).toBe(false);
    prefsOf(s).riddleAuto = true;
    prefsOf(s).riddleDao = 'fire';
    const before = s.daos.fire.percent;
    expect(autoRiddle(g, now)).toBe(true);
    expect(s.daos.fire.percent).toBeGreaterThan(before);
    expect(autoRiddle(g, now + 3600_000)).toBe(false);
    expect(THIRD_ANSWER_SHARE * daoInsightBar('fire', 2)).toBeGreaterThan(0);
  });

  it('Dao in the Workshop takes 3% a level of the bound Dao off its craft, never under a second', () => {
    const g = newSimGame(3);
    const s = g.state;
    const pill = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy')!;
    const plain = effectiveInterval(g, pill);
    engrave(g, 'daoWorkshop');
    prefsOf(s).workshop = { skill: 'alchemy', dao: 'fire' };
    expect(workshopBinding(s)).toEqual({ skill: 'alchemy', dao: 'fire' });
    s.daos.fire.level = 9;
    g.invalidate();
    expect(effectiveInterval(g, pill)).toBeCloseTo(Math.max(1, plain * (1 - 9 * WORKSHOP_PER_LEVEL)), 5);
  });
});

describe('the passive body perks', () => {
  it('Scars into Scripture halves a breakthrough setback the body has healed from', () => {
    const g = newSimGame(3);
    expect(scarSec(g.state, 'meridianInjury', 600)).toBe(600);
    engrave(g, 'scarsIntoScripture');
    marksOf(g.state).healed = ['meridianInjury'];
    expect(scarSec(g.state, 'meridianInjury', 600)).toBe(300);
    expect(scarSec(g.state, 'grievousInjury', 600)).toBe(600);
  });

  it('Smith’s Own Bones keeps a finished body, which wakes grade by grade as the realm allows', () => {
    const g = newSimGame(3);
    const s = g.state;
    const def = ACQUIRED_PHYSIQUES.find((d) => !d.element)!;
    s.physique.bodies = [{ id: def.id, stage: PHYSIQUE_TOP, progress: 0 }];
    expect(keptBodyChoice(s)).toBeNull();
    engrave(g, 'smithsOwnBones');
    expect(keptBodyChoice(s)).toEqual({ id: def.id, stage: PHYSIQUE_TOP });
    const carry = nextCarry(s)!;
    expect(carry.active.imp?.keptBody).toEqual({ id: def.id, stage: PHYSIQUE_TOP });
    // A new life: the body sits in the first slot and rises with the realm.
    s.legacy.carry = carry;
    s.physique.bodies = [];
    s.player.realm = 0;
    raiseKeptBody(s);
    expect(s.physique.bodies[0].id).toBe(def.id);
    const atStart = s.physique.bodies[0].stage;
    s.player.realm = 9;
    expect(raiseKeptBody(s)).toBe(PHYSIQUE_TOP);
    expect(s.physique.bodies[0].stage).toBeGreaterThan(atStart);
    // The kept body is not also one The Body Remembers rebuilds.
    engrave(g, 'bodyRemembers');
    marksOf(s).finished = [def.id];
    expect(bodyRemembered(s, def.id)).toBe(false);
  });
});

describe('the passive craft perks', () => {
  it('Salvage the Prototype cuts a Fierce fire’s ruin to 5%', () => {
    const g = newSimGame(3);
    const s = g.state;
    const pill = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy')!;
    s.crafting.fireMode = 'fierce';
    expect(ruinChance(s, pill)).toBe(0.15);
    engrave(g, 'salvagePrototype');
    expect(ruinChance(s, pill)).toBe(FIERCE_RUIN_WITH_SALVAGE);
    s.crafting.fireMode = 'gentle';
    expect(ruinChance(s, pill)).toBe(0);
  });

  it('Bloodline Ledger: a young is never weaker than its parents’ average and one', () => {
    const g = newSimGame(3);
    const s = g.state;
    const a = { purity: 40 } as never;
    const b = { purity: 50 } as never;
    engrave(g, 'bloodlineLedger');
    for (let i = 0; i < 200; i++) expect(youngBlood(s, a, b).purity).toBeGreaterThanOrEqual(46);
  });

  it('Grandmaster’s Legacy keeps the best comprehension of each recipe across lives, never summed', () => {
    const old = newSimGame(3);
    const next = newSimGame(4);
    old.state.skills.alchemy.comprehension = { a: 500 };
    marksOf(next.state).comprehension = { alchemy: { a: 800, b: 100 } };
    next.state.legacy.perks.grandmasterLegacy = 1;
    passiveRebirth(old.state, next.state);
    expect(next.state.skills.alchemy.comprehension).toMatchObject({ a: 800, b: 100 });
    old.state.skills.alchemy.comprehension = { a: 900 };
    passiveRebirth(old.state, next.state);
    expect(next.state.skills.alchemy.comprehension.a).toBe(900);
  });

  it('Master and Apprentice: a standing worker at full speed, paying inputs, waiting when short', () => {
    const g = newSimGame(3);
    const s = g.state;
    const gather = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'woodcutting' && a.level <= 1 && !a.inputs.length)!;
    engrave(g, 'masterApprentice');
    s.abode.rooms = { ...(s.abode.rooms ?? {}), puppetWorkshop: 1 } as never;
    expect(setApprentice(g, gather.id)).toBe(true);
    const out = gather.outputs.find((o) => o.chance === undefined)!.itemId;
    const before = s.bank[out] ?? 0;
    tickApprentice(g, gather.intervalSec * 3.5);
    expect((s.bank[out] ?? 0) - before).toBeGreaterThanOrEqual(1);
  });
});

describe('the passive fortune and life perks', () => {
  it('A Collector’s Bargain lifts boss drops by a tenth, and only boss drops', () => {
    const g = newSimGame(3);
    const s = g.state;
    engrave(g, 'collectorsBargain');
    expect(dropOdds(s, g.mods(), 0.2, true).chance / dropOdds(s, g.mods(), 0.2, false).chance).toBeCloseTo(COLLECTOR_MULT, 5);
    expect(dropOdds(s, g.mods(), 1, true).collector).toBe(1);
  });

  it('The Hunter’s List counts lore twice and kills once', () => {
    const g = newSimGame(3);
    const s = g.state;
    const id = Object.keys(MONSTERS)[0];
    s.stats[`kill_${id}`] = 10;
    expect(beastLore(s, id).kills).toBe(10);
    s.stats[`lore_${id}`] = 10;
    expect(beastLore(s, id).kills).toBe(20);
    expect(s.stats[`kill_${id}`]).toBe(10);
  });

  it('Roads Taken only for an encounter resolved in a life before', () => {
    const g = newSimGame(3);
    const s = g.state;
    const inst = { uid: 1, id: 'villagePlague', foundAt: 0, realm: 1, rivalId: null, companionId: null };
    engrave(g, 'roadNotTaken');
    expect(roadsTaken(s, inst)).toBe(false);
    marksOf(s).faced = ['villagePlague'];
    expect(roadsTaken(s, inst)).toBe(true);
  });

  it('A Familiar Opponent: every boss an earlier life beat forgets its habit once this life', () => {
    const g = newSimGame(3);
    const s = g.state;
    const boss = Object.values(MONSTERS).find((m) => m.boss)!.id;
    engrave(g, 'familiarOpponent');
    expect(claimFamiliar(s, boss)).toBe(false);
    marksOf(s).beaten = [boss];
    expect(claimFamiliar(s, boss)).toBe(true);
    expect(claimFamiliar(s, boss)).toBe(false);
  });

  it('Incense counts every place ever found, or three a region, whichever is more', () => {
    const g = newSimGame(3);
    const s = g.state;
    expect(incenseMult(s)).toBe(1);
    engrave(g, 'incenseAcrossLifetimes');
    marksOf(s).regions = ['a', 'b', 'c', 'd'];
    marksOf(s).landmarks = ['x'];
    const places = incensePlaces(s);
    expect(places).toBe(3 * new Set([...s.map.visited, 'a', 'b', 'c', 'd']).size);
    expect(incenseMult(s)).toBeCloseTo(1 + INCENSE_PER * places, 9);
  });

  it('The Empty Chair gives its treasure back subdued, once the realm could subdue it', () => {
    const g = newSimGame(3);
    const s = g.state;
    const def = TREASURES[0];
    engrave(g, 'emptyChair');
    impActiveOf(s).keptTreasure = { defId: def.id, devourPoints: 5, devoured: 2 };
    s.player.realm = def.realmReq - 1;
    tickPassives(g);
    expect(s.treasures.owned.some((t) => t.defId === def.id)).toBe(false);
    s.player.realm = def.realmReq;
    tickPassives(g);
    const back = s.treasures.owned.find((t) => t.defId === def.id)!;
    expect(back).toMatchObject({ subdued: true, devourPoints: 5, devoured: 2 });
    tickPassives(g);
    expect(s.treasures.owned.filter((t) => t.defId === def.id)).toHaveLength(1);
  });

  it('A Disciple Remembers brings the roster back at Nascent Soul', () => {
    const g = newSimGame(3);
    const s = g.state;
    engrave(g, 'discipleRemembers');
    marksOf(s).roster = [{ uid: 9, origin: 'abode', name: 'Lin Yue', gender: 'female', grade: 'earth', lives: [1, 2] }];
    s.player.realm = 3;
    tickPassives(g);
    expect(s.lineage.disciples).toHaveLength(0);
    s.player.realm = 4;
    tickPassives(g);
    expect(s.lineage.disciples.map((d) => [d.name, d.realm])).toEqual([['Lin Yue', 4]]);
    tickPassives(g);
    expect(s.lineage.disciples).toHaveLength(1);
    expect(s.stats.disciplesVisited).toBe(1);
  });

  it('A returned disciple counts for What They Left Behind, also for saves made before it did', () => {
    const g = newSimGame(3);
    const s = g.state;
    engrave(g, 'discipleRemembers');
    marksOf(s).roster = [{ uid: 9, origin: 'abode', name: 'Lin Yue', gender: 'female', grade: 'earth', lives: [1], returned: true }];
    s.player.realm = 4;
    expect(s.stats.disciplesVisited ?? 0).toBe(0);
    tickPassives(g);
    expect(s.stats.disciplesVisited).toBe(1);
  });

  it('Name on the Gate offers back the sect you died leading, with no founding fee', () => {
    const g = newSimGame(3);
    const s = g.state;
    engrave(g, 'nameOnGate');
    impActiveOf(s).sectLine = { name: 'Azure Peak', alignment: s.ownSect.alignment, specialty: s.ownSect.specialty, halls: { discipleHall: 3 }, grounds: 2, conquered: 1, outer: [], submitted: [], reputation: 500 };
    s.player.realm = 4;
    s.spiritStones = 0;
    expect(inheritSect(g, 0)).toBe(true);
    expect(s.ownSect).toMatchObject({ founded: true, name: 'Azure Peak', grounds: 2, conquered: 1, reputation: 500 });
    expect(inheritSect(g, 0)).toBe(false);
  });

  it('Name on the Gate keeps how the other sects stood toward yours, regard and pact', () => {
    const g = newSimGame(3);
    const s = g.state;
    engrave(g, 'nameOnGate');
    s.ownSect.founded = true;
    s.ownSect.name = 'Azure Peak';
    s.ownSect.relations = { rivalA: { regard: 40, pact: 'ally', giftDay: 9, strikeDay: -1, wins: 0 }, rivalB: { regard: -30, pact: 'war', giftDay: -1, strikeDay: 8, wins: 2, suing: true } };
    const next = newSimGame(4);
    passiveRebirth(s, next.state);
    expect(next.state.legacy.carry!.active.imp!.sectLine!.relations).toEqual({ rivalA: { regard: 40, pact: 'ally' }, rivalB: { regard: -30, pact: 'war' } });
  });
});
