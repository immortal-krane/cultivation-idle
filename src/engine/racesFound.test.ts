import { describe, expect, it } from 'vitest';
import { doseItemId, ITEMS } from '../data/items';
import { MONSTERS } from '../data/combat';
import { RACE_NUMBERS, type RaceId } from '../data/races';
import { RESISTANCE_PER_DOSE } from '../data/resistance';
import { newSimGame } from './balance/sim';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, raceLifeStart, type BeastInstance } from './state';
import { playerStats } from './stats';
import { pillDose, useItem } from './systems/inventory';
import { rebirthState } from './systems/legacy';
import { ghostSenseCap, ghostSoulArtLanded, packStep, packKill, raceChoices, raceFound, tickPack, embersReady } from './systems/races';
import { rewriteRace } from './systems/beyond';
import { armPearlWard, pearlCount, raceFoeAppears, rootHarvest, spendPearl, stoneTemperMult, swarmAway, tickRaceFight } from './systems/races';
import { tickFarming } from './systems/farming';
import { CROPS } from '../data/farming';
import { completeRoadStage, roadStageTarget } from './systems/bodyRoad';
import { simulateLightning, stormSetup } from './systems/tribulation';
import { GU_LIST, GU_MAX_GRADE } from '../data/gu';
import { REALMS } from '../data/realms';
import { tickGu } from './systems/gu';
import { combatAllies } from './systems/allies';
import { chooseVessel, dragonRelease, dragonStore, mirrorReturn, cauldronFiner, raceSources, rehearsalServed, reforgeBlocker, takeInscription, takeRehearsal } from './systems/races';
import { TECHNIQUES } from '../data/combat';
import { roleOf } from '../data/techniqueRole';
import { slotCount } from './systems/treasures';
import { spiritualSense } from './systems/sense';

// Roadmap stage 63, batch 1 (docs/RACES-PLAN.md): four races found in the world, each changing how one
// system is played. Found by a deed in any life, chosen at a life's beginning, never mid-life.

function born(race: RaceId, prepare?: (g: Game) => void): Game {
  const g = new Game(createInitialState(9, 0), 'test');
  prepare?.(g);
  g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian', race });
  return g;
}

const DEEDS: Record<Exclude<RaceId, 'human' | 'demon' | 'divine' | 'fox'>, (g: Game) => void> = {
  ghost: (g) => (g.state.stats.crossedYellowSprings = 1),
  phoenix: (g) => (g.state.codex.beasts.vermilionPhoenix = 1),
  hare: (g) => (g.state.codex.items.furn_jadeRabbit = 1),
  beastkin: (g) => (g.state.stats.beastsHatched = 10),
  verdant: (g) => (g.state.legacy.spiritTree = { growth: 600 }),
  stoneborn: (g) => (g.state.stats.kill_brokenSwordPatriarch = 1),
  jiaoren: (g) => (g.state.stats.kill_isleTurtle = 1),
  guspirit: (g) => (g.state.stats.guRaisedFull = 1),
  dragonkin: (g) => (g.state.stats.kill_abyssalLeviathan = 1),
  dreamborn: (g) => (g.state.stats.dungeon_ghostKingTomb = 1),
  paper: (g) => g.state.map.visited.push('ghostGateHollow'),
  artifact: (g) => (g.state.stats.masterpieces = 1),
};

describe('found races', () => {
  it('are hidden until their deed, then chosen when a life begins', () => {
    for (const [race, deed] of Object.entries(DEEDS) as [keyof typeof DEEDS, (g: Game) => void][]) {
      expect(born(race).state.player.race, `${race} before its deed`).toBe('human');
      expect(born(race, deed).state.player.race, `${race} after its deed`).toBe(race);
    }
    const fresh = new Game(createInitialState(9, 0), 'test').state;
    expect(raceChoices(fresh).map((r) => r.id)).toEqual(['human', 'demon', 'divine', 'fox']);
  });

  it('the Moon Hare is also found at Alchemy 60, in this life or remembered from one before', () => {
    const g = new Game(createInitialState(9, 0), 'test');
    expect(raceFound(g.state, 'hare')).toBe(false);
    g.state.legacy.remembered = { skills: { alchemy: 1e12 }, daos: {} };
    expect(raceFound(g.state, 'hare')).toBe(true);
  });

  it('crossing the Yellow Springs is counted on arrival at the far bank', () => {
    const g = new Game(createInitialState(9, 0), 'test');
    expect(raceFound(g.state, 'ghost')).toBe(false);
    g.state.map.visited.push('naiheBridge');
    expect(raceFound(g.state, 'ghost')).toBe(true);
  });

  it('a save from batch 1 keeps its packmate and starts batch 2 empty', () => {
    const g = born('fox');
    const raw = JSON.parse(serialize(g.state));
    raw.version = 159;
    raw.raceLife = { sense: 2, senseDay: '', senseToday: 0, embersBurntAt: null, packmate: 7, bond: 30 };
    const up = upgradeRaw(raw);
    expect(up.raceLife).toEqual({ ...raceLifeStart(), sense: 2, packmate: 7, bond: 30 });
  });

  it('a deed done in one life stays found in the next', () => {
    const g = born('human', DEEDS.phoenix);
    g.state.legacy.ending = { realm: 0, stage: 0, life: 1, name: 'T', age: 20, cause: 'test' } as never;
    const next = rebirthState(g.state)!;
    expect(raceFound(next, 'phoenix')).toBe(true);
  });

  it('the races found by the map walked or a weapon named are kept too (hentaiko, 2026-12-06)', () => {
    const g = born('human', (x) => {
      x.state.map.visited.push('naiheBridge', 'ghostGateHollow');
      x.state.player.realm = 5;
      x.state.weaponDeeds = { anything: { name: 'Old Friend' } } as never;
    });
    for (const id of ['ghost', 'paper', 'artifact'] as const) expect(raceFound(g.state, id), id).toBe(true);
    g.state.legacy.ending = { realm: 5, stage: 0, life: 1, name: 'T', age: 20, cause: 'test' } as never;
    const next = rebirthState(g.state)!;
    expect(next.map.visited).not.toContain('ghostGateHollow');
    for (const id of ['ghost', 'paper', 'artifact'] as const) expect(raceChoices(next).map((r) => r.id), id).toContain(id);
  });

  it('fate cannot rewrite you into a race not yet found', () => {
    const g = born('human');
    g.state.bank.fate_thread = 999;
    expect(rewriteRace(g, 'ghost')).toBe(false);
    expect(g.state.player.race).toBe('human');
  });

  it('a save from before keeps its race and starts the found races empty', () => {
    const g = born('fox');
    const raw = JSON.parse(serialize(g.state));
    raw.version = 158;
    delete raw.raceLife;
    const up = upgradeRaw(raw);
    expect(up.player.race).toBe('fox');
    expect(up.raceLife).toEqual(raceLifeStart());
  });
});

describe('the Ghost Cultivator', () => {
  it('builds Sense from soul arts, a quarter point each, 3 a day at most', () => {
    const g = born('ghost', DEEDS.ghost);
    const before = spiritualSense(g.state);
    const day = new Date(2026, 11, 5, 12).getTime();
    for (let i = 0; i < 40; i++) ghostSoulArtLanded(g.state, day);
    expect(g.state.raceLife.sense).toBe(RACE_NUMBERS.ghostSensePerDay);
    expect(spiritualSense(g.state)).toBe(before + 3);
    ghostSoulArtLanded(g.state, day + 24 * 3600 * 1000);
    expect(g.state.raceLife.sense).toBe(3.25);
  });

  it('builds no more than its ceiling for the realm, and nothing for another race', () => {
    const g = born('ghost', DEEDS.ghost);
    g.state.raceLife.sense = ghostSenseCap(g.state);
    expect(ghostSoulArtLanded(g.state, Date.now())).toBe(0);
    const human = born('human');
    expect(ghostSoulArtLanded(human.state, Date.now())).toBe(0);
  });

  it('a healing pill mends a spirit body 15% less', () => {
    const healed = (race: 'ghost' | 'human') => {
      const g = born(race, DEEDS.ghost);
      g.state.bank.minor_healing_pill = 1;
      g.state.player.hp = 1;
      useItem(g, 'minor_healing_pill');
      return g.state.player.hp - 1;
    };
    expect(healed('ghost')).toBeCloseTo(healed('human') * RACE_NUMBERS.ghostPillHeal, 6);
  });
});

describe('the Phoenixkin', () => {
  it('stands once on its feathers against a killing blow, then falls; a human just falls', () => {
    const rabbit = MONSTERS.spiritRabbit;
    const attack = rabbit.attack;
    const run = (race: RaceId) => {
      const g = newSimGame(1);
      g.state.player.race = race;
      g.state.autoHeal.itemId = null;
      g.startCombat('azureFoothills', 'spiritRabbit');
      g.catchUp(g.state.lastUpdate + 60 * 1000);
      return { burnt: g.state.stats.embersBurnt ?? 0, fell: g.state.stats.defeats ?? 0, ready: embersReady(g.state) };
    };
    try {
      rabbit.attack = 1e9;
      const human = run('human');
      const phoenix = run('phoenix');
      expect(human.burnt).toBe(0);
      expect(human.fell).toBeGreaterThan(0);
      expect(phoenix.burnt).toBe(1);
      expect(phoenix.fell).toBeGreaterThan(0);
      expect(phoenix.ready).toBe(false);
    } finally {
      rabbit.attack = attack;
    }
  });

  it('the feathers grow back in a day, or at once for spirit stones, but not while out', () => {
    const g = born('phoenix', DEEDS.phoenix);
    g.state.raceLife.embersBurntAt = g.state.time.worldSec;
    expect(embersReady(g.state)).toBe(false);
    g.state.spiritStones = 1e6;
    g.state.combat = {} as never;
    expect(g.hurryEmbers()).toBe(false);
    g.state.combat = null;
    expect(g.hurryEmbers()).toBe(true);
    expect(embersReady(g.state)).toBe(true);
    g.state.raceLife.embersBurntAt = g.state.time.worldSec;
    g.state.time.worldSec += RACE_NUMBERS.emberRegrowSec;
    expect(embersReady(g.state)).toBe(true);
  });
});

describe('the Moon Hare Spirit', () => {
  it('splits a healing pill into three doses at 40%, and only a Moon Hare can', () => {
    const human = born('human');
    human.state.bank.minor_healing_pill = 2;
    expect(human.splitPill('minor_healing_pill')).toBe(0);

    const g = born('hare', DEEDS.hare);
    g.state.bank.minor_healing_pill = 2;
    const codex = g.state.codex.items.minor_healing_pill ?? 0;
    expect(g.splitPill('minor_healing_pill')).toBe(1);
    const dose = doseItemId('minor_healing_pill');
    expect(g.state.bank.minor_healing_pill).toBe(1);
    expect(g.state.bank[dose]).toBe(3);
    expect(ITEMS[dose].pill!.heal).toBeCloseTo(ITEMS.minor_healing_pill.pill!.heal! * 0.4, 6);
    expect(ITEMS[dose].pill!.toxicity).toBeCloseTo(ITEMS.minor_healing_pill.pill!.toxicity * 0.5, 6);
    expect(g.state.codex.items.minor_healing_pill ?? 0).toBe(codex);
    expect(g.splitPill(dose)).toBe(0);
    expect(g.splitPill('base_consolidation_pill')).toBe(0);
  });

  it('each dose builds resistance like a whole pill, on the whole pill', () => {
    const g = born('hare', DEEDS.hare);
    g.state.bank.minor_healing_pill = 1;
    g.splitPill('minor_healing_pill');
    const dose = doseItemId('minor_healing_pill');
    g.state.player.hp = 1;
    useItem(g, dose);
    useItem(g, dose);
    expect(g.state.resistance.byPill.minor_healing_pill).toBeCloseTo(2 * RESISTANCE_PER_DOSE, 6);
    expect(g.state.resistance.byPill[dose]).toBeUndefined();
    expect(pillDose(g, 'minor_healing_pill')!.resistanceFrom).toBeCloseTo(2 * RESISTANCE_PER_DOSE, 6);
  });
});

describe('the Spirit Beastkin', () => {
  function withRabbit(feeling = 50): { g: Game; rabbit: BeastInstance } {
    const g = born('beastkin', DEEDS.beastkin);
    const rabbit: BeastInstance = { uid: 77, species: 'jadeRabbit', xp: 0, bound: 0, feeling };
    g.state.abode.rooms.beastPen = 5;
    g.state.beasts.owned.push(rabbit);
    g.state.beasts.companions[0] = 77;
    return { g, rabbit };
  }

  it('a packmate learns its move after 25 foes slain together, and mends you with it', () => {
    const { g } = withRabbit();
    expect(g.setPackmate(77)).toBe(true);
    for (let i = 0; i < 24; i++) packKill(g);
    expect(packStep(g.state)).toBe(0);
    packKill(g);
    expect(packStep(g.state)).toBe(1);
    g.startCombat('azureFoothills', 'spiritRabbit');
    const maxHp = playerStats(g.state, g.mods()).maxHp;
    g.state.player.hp = 1;
    tickPack(g, g.state.combat!, RACE_NUMBERS.packMoveSec, maxHp);
    expect(g.state.player.hp).toBeCloseTo(1 + maxHp * 0.08, 6);
  });

  it('a resentful beast will not bond; another packmate starts again; one released is gone', () => {
    const { g, rabbit } = withRabbit(5);
    expect(g.setPackmate(77)).toBe(false);
    rabbit.feeling = 50;
    expect(g.setPackmate(77)).toBe(true);
    for (let i = 0; i < 30; i++) packKill(g);
    const fox: BeastInstance = { uid: 78, species: 'cloudFox', xp: 0, bound: 0 };
    g.state.beasts.owned.push(fox);
    expect(g.setPackmate(78)).toBe(true);
    expect(g.state.raceLife.bond).toBe(0);
    g.releaseBeast(78);
    expect(g.state.raceLife.packmate).toBeNull();
  });
});

describe('the Verdant Spirit', () => {
  function rooted(): Game {
    const g = born('verdant', DEEDS.verdant);
    g.state.farming.plots[0] = { crop: CROPS[0].id, growthSec: 0, fertilized: false };
    g.state.farming.plots[1] = { crop: CROPS[0].id, growthSec: 0, fertilized: false };
    expect(g.takeRoot(0)).toBe(true);
    return g;
  }

  it('its field grows at double pace while it meditates, and no faster otherwise', () => {
    const g = rooted();
    g.state.action = { type: 'meditate' };
    tickFarming(g, 10);
    const [mine, other] = g.state.farming.plots;
    expect(mine.growthSec).toBeCloseTo(other.growthSec * 2, 6);
    g.state.action = null;
    const before = [mine.growthSec, other.growthSec];
    tickFarming(g, 10);
    expect(mine.growthSec - before[0]).toBeCloseTo(other.growthSec - before[1], 6);
  });

  it('a hunt pulls the roots up, and the crop keeps what it grew', () => {
    const g = rooted();
    g.state.action = { type: 'meditate' };
    tickFarming(g, 10);
    const grown = g.state.farming.plots[0].growthSec;
    g.startCombat('azureFoothills', 'spiritRabbit');
    tickFarming(g, 0);
    expect(g.state.raceLife.rootedPlot).toBeNull();
    expect(g.state.farming.plots[0].growthSec).toBeGreaterThanOrEqual(grown);
  });

  it('a crop grown wholly rooted bears half again, once; one rooted late does not', () => {
    const g = rooted();
    expect(rootHarvest(g.state, 0)).toBe(1.5);
    expect(rootHarvest(g.state, 0)).toBe(1);
    g.state.farming.plots[1].growthSec = 5;
    g.pullRoots();
    g.takeRoot(1);
    expect(rootHarvest(g.state, 1)).toBe(1);
    expect(born('human').takeRoot(0)).toBe(false);
  });
});

describe('the Stoneborn', () => {
  it('holds ore through a Body Road stage, tempers faster, and draws out half again the ingots', () => {
    const g = born('stoneborn', DEEDS.stoneborn);
    g.state.bank.copper_ore = 20;
    expect(g.holdOre('copper_ore', 2)).toBe(true);
    expect(g.state.bank.copper_ore).toBe(12);
    expect(g.holdOre('copper_ore', 1)).toBe(false);
    expect(stoneTemperMult(g.state)).toBeCloseTo(1.1, 6);
    g.state.bodyRoad.progress = roadStageTarget(g.state);
    completeRoadStage(g);
    expect(g.state.bank.copper_ingot).toBe(3);
    expect(g.state.raceLife.stoneOre).toBeNull();
    expect(stoneTemperMult(g.state)).toBe(1);
  });

  it('only a Stoneborn holds ore, and only ore the smith smelts', () => {
    const human = born('human');
    human.state.bank.copper_ore = 20;
    expect(human.holdOre('copper_ore', 1)).toBe(false);
    const g = born('stoneborn', DEEDS.stoneborn);
    g.state.bank.spider_silk = 20;
    expect(g.holdOre('spider_silk', 1)).toBe(false);
  });
});

describe('the Jiaoren Pearlfolk', () => {
  it('forms a pearl every 8 hours, three at most, and a full shell starts the next when one is spent', () => {
    const g = born('jiaoren', DEEDS.jiaoren);
    const s = g.state;
    s.raceLife.pearlAt = s.time.worldSec;
    expect(pearlCount(s)).toBe(0);
    s.time.worldSec += RACE_NUMBERS.pearlSec * 5;
    expect(pearlCount(s)).toBe(3);
    expect(spendPearl(s)).toBe(true);
    expect(pearlCount(s)).toBe(2);
    s.time.worldSec += RACE_NUMBERS.pearlSec;
    expect(pearlCount(s)).toBe(3);
    expect(pearlCount(born('human').state)).toBe(0);
  });

  it('a shield talisman that ends rises again at half strength on a pearl', () => {
    const g = born('jiaoren', DEEDS.jiaoren);
    const s = g.state;
    s.raceLife.pearls = 1;
    s.raceLife.pearlAt = s.time.worldSec;
    g.startCombat('azureFoothills', 'spiritRabbit');
    armPearlWard(s, 'talisman:x', 'Ward', [{ key: 'physiquePct', value: 40 }], 8);
    s.buffs.push({ id: 'talisman:x', name: 'Ward', kind: 'technique', modifiers: [], remainingSec: 1 });
    tickRaceFight(g, s.combat!);
    expect(s.buffs.some((b) => b.id === 'pearlWard')).toBe(false);
    s.buffs = s.buffs.filter((b) => b.id !== 'talisman:x');
    tickRaceFight(g, s.combat!);
    const ward = s.buffs.find((b) => b.id === 'pearlWard')!;
    expect(ward.modifiers).toEqual([{ key: 'physiquePct', value: 20 }]);
    expect(pearlCount(s)).toBe(0);
  });

  it('in a storm, a pearl takes half a talisman from one bolt after the last talisman, once', () => {
    const g = born('jiaoren', DEEDS.jiaoren);
    const st = { ...stormSetup(g, REALMS.findIndex((r) => r.tribulation)), talismans: 1, heals: 0, hp: 1e12, maxHp: 1e12, bolts: 4 };
    const plain = simulateLightning(g.state.rng, { ...st, pearl: false }, 1);
    const pearled = simulateLightning(g.state.rng, { ...st, pearl: true }, 1);
    expect(pearled.pearlUsed).toBe(true);
    expect(pearled.bolts[1].damage).toBeLessThan(plain.bolts[1].damage);
    expect(pearled.bolts[2].damage).toBe(plain.bolts[2].damage);
    const none = simulateLightning(g.state.rng, { ...st, talismans: 0, pearl: true }, 1);
    expect(none.pearlUsed).toBe(false);
  });
});

describe('the Gu Spirit', () => {
  function withGu(): Game {
    const g = born('guspirit', DEEDS.guspirit);
    g.state.gu.held.push({ uid: 5, defId: GU_LIST[0].id, hungryDays: 0, grade: 0, fedTotal: 0, refinedAt: 0 });
    return g;
  }

  it('each share of the swarm away takes 10% of maximum vitality', () => {
    const g = withGu();
    const full = playerStats(g.state, g.mods()).maxHp;
    g.sendSwarm('fight', true);
    g.sendSwarm('scout', 'azureFoothills');
    g.sendSwarm('tend', 5);
    expect(swarmAway(g.state)).toBe(3);
    expect(playerStats(g.state, g.mods()).maxHp).toBeLessThan(full);
    g.sendSwarm('tend', null);
    expect(swarmAway(g.state)).toBe(2);
    expect(g.sendSwarm('tend', 999)).toBe(false);
  });

  it('a tended Gu eats nothing of yours', () => {
    const g = withGu();
    g.sendSwarm('tend', 5);
    g.state.gu.lastFedDay = 0;
    g.state.time.worldSec += 3 * 240;
    tickGu(g);
    expect(g.state.gu.held[0].hungryDays).toBe(0);
  });

  it('the fighting swarm strikes beside you, and the scouted ground marks its foes', () => {
    const g = withGu();
    expect(combatAllies(g.state, 100).some((a) => a.name === 'Your swarm')).toBe(false);
    g.sendSwarm('fight', true);
    expect(combatAllies(g.state, 100).some((a) => a.name === 'Your swarm')).toBe(true);
    g.sendSwarm('scout', 'azureFoothills');
    g.startCombat('azureFoothills', 'spiritRabbit');
    raceFoeAppears(g.state, 'azureFoothills');
    expect(g.state.combat!.effects.shredPct).toBe(RACE_NUMBERS.scoutShredPct);
  });

  it('is found by refining a Gu upward as far as it goes', () => {
    const g = new Game(createInitialState(9, 0), 'test');
    expect(raceFound(g.state, 'guspirit')).toBe(false);
    g.state.gu.held.push({ uid: 1, defId: GU_LIST[0].id, hungryDays: 0, grade: GU_MAX_GRADE, fedTotal: 0, refinedAt: 0 });
    expect(raceFound(g.state, 'guspirit')).toBe(true);
  });
});

describe('the Dragonkin', () => {
  it('stores a share of the qi its arts spend, and a full pearl makes the next art half again as strong', () => {
    const g = born('dragonkin', DEEDS.dragonkin);
    g.startCombat('azureFoothills', 'spiritRabbit');
    dragonStore(g.state, 1000, 1000);
    expect(g.state.combat!.dragonPearl).toBeCloseTo(150, 6);
    expect(dragonRelease(g, false, 1000)).toBe(1);
    dragonStore(g.state, 1000, 1000);
    expect(g.state.combat!.dragonPearl).toBeCloseTo(200, 6);
    g.state.player.qi = 1000;
    tickRaceFight(g, g.state.combat!, 1000);
    expect(g.state.player.qi).toBeCloseTo(800, 6);
    expect(dragonRelease(g, false, 1000)).toBeCloseTo(1.5, 6);
    expect(g.state.combat!.dragonPearl).toBe(0);
  });

  it('kept for bosses, a full pearl waits through an ordinary foe', () => {
    const g = born('dragonkin', DEEDS.dragonkin);
    g.setDragonForBosses(true);
    g.startCombat('azureFoothills', 'spiritRabbit');
    dragonStore(g.state, 2000, 1000);
    expect(dragonRelease(g, false, 1000)).toBe(1);
    expect(dragonRelease(g, true, 1000)).toBeCloseTo(1.5, 6);
    const human = born('human');
    human.startCombat('azureFoothills', 'spiritRabbit');
    dragonStore(human.state, 2000, 1000);
    expect(human.state.combat!.dragonPearl ?? 0).toBe(0);
  });
});

describe('the Dreamborn', () => {
  it('a rehearsed art is readied by a seclusion served, gives its gift once, and is lost off the belt', () => {
    const g = born('dreamborn', DEEDS.dreamborn);
    const art = Object.values(TECHNIQUES).find((x) => roleOf(x) === 'strike' && !g.state.player.loadout.includes(x.id))!;
    expect(g.rehearse(art.id)).toBe(false);
    g.state.player.loadout[0] = art.id;
    expect(g.rehearse(art.id)).toBe(true);
    expect(takeRehearsal(g.state, art)).toBeNull();
    rehearsalServed(g);
    expect(takeRehearsal(g.state, art)).toBe('crit');
    expect(takeRehearsal(g.state, art)).toBeNull();
    rehearsalServed(g);
    g.state.player.loadout[0] = null;
    expect(takeRehearsal(g.state, art)).toBeNull();
  });
});

describe('the Paper Spirit', () => {
  it('inscribes a talisman it holds, spending it, and it fires once on its own trigger', () => {
    const g = born('paper', DEEDS.paper);
    g.state.bank.golden_shield_talisman = 1;
    expect(g.inscribe('golden_shield_talisman', 'storm')).toBe(false);
    expect(g.inscribe('golden_shield_talisman', 'low')).toBe(true);
    expect(g.state.bank.golden_shield_talisman ?? 0).toBe(0);
    expect(takeInscription(g.state, 'boss')).toBeNull();
    expect(takeInscription(g.state, 'low')).toBe('golden_shield_talisman');
    expect(takeInscription(g.state, 'low')).toBeNull();
    expect(born('human').inscribe('golden_shield_talisman', 'low')).toBe(false);
  });

  it("an inscribed warding talisman takes its share of a storm's first bolt", () => {
    const g = born('paper', DEEDS.paper);
    const st = { ...stormSetup(g, REALMS.findIndex((r) => r.tribulation)), talismans: 0, heals: 0, hp: 1e12, maxHp: 1e12, bolts: 3 };
    const plain = simulateLightning(g.state.rng, { ...st, paper: false }, 1);
    const inked = simulateLightning(g.state.rng, { ...st, paper: true }, 1);
    expect(inked.bolts[0].damage).toBeCloseTo(plain.bolts[0].damage * 0.6, -1);
    expect(inked.bolts[1].damage).toBe(plain.bolts[1].damage);
  });
});

describe('the Awakened Artifact', () => {
  it('chooses its vessel once a life, and reforging asks the realm, stones and metal', () => {
    const g = born('artifact', DEEDS.artifact);
    expect(reforgeBlocker(g.state)).toBe('Choose your vessel first');
    expect(chooseVessel(g, 'sword')).toBe(true);
    expect(chooseVessel(g, 'bell')).toBe(false);
    expect(reforgeBlocker(g.state)).toBe('Not enough spirit stones');
    g.state.spiritStones = 1e6;
    g.state.bank.copper_ingot = 5;
    expect(g.reforgeVessel()).toBe(true);
    expect(g.state.raceLife.vesselStep).toBe(1);
    expect(raceSources(g.state).flatMap((x) => x.modifiers)).toEqual([
      { key: 'critChancePct', value: 3 },
      { key: 'attackPct', value: 2 },
    ]);
  });

  it('the mirror turns soul blows back and the cauldron finds a finer grade, by step', () => {
    const g = born('artifact', DEEDS.artifact);
    g.chooseVessel('mirror');
    expect(mirrorReturn(g.state, 1000)).toBe(0);
    g.state.raceLife.vesselStep = 2;
    expect(mirrorReturn(g.state, 1000)).toBeCloseTo(120, 6);
    const c = born('artifact', DEEDS.artifact);
    c.chooseVessel('cauldron');
    c.state.raceLife.vesselStep = 5;
    let finer = 0;
    for (let i = 0; i < 400; i++) if (cauldronFiner(c.state, c.state.rng)) finer++;
    expect(finer / 400).toBeGreaterThan(0.65);
    expect(finer / 400).toBeLessThan(0.85);
  });

  it('the vessel fills a treasure slot', () => {
    const g = born('artifact', DEEDS.artifact);
    g.state.player.realm = 6;
    g.state.treasures.attuned = [null, null, null, null, null, null];
    const before = slotCount(g.state);
    g.chooseVessel('bell');
    expect(slotCount(g.state)).toBe(Math.max(0, before - 1));
  });
});
