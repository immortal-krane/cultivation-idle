import { describe, expect, it } from 'vitest';
import { DAO_PERCENT_MAX } from '../data/daos';
import { REALMS, stageRequirement } from '../data/realms';
import { SKILL_ACTIONS } from '../data/skills';
import { gearUp, newSimGame } from './balance/sim';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { playerStats } from './stats';
import { attemptBreakthrough, stormBolt } from './systems/cultivation';
import { HERMIT_CUT, turnDefeatAside, WIDOW_HP } from './systems/favours';
import { runTrial } from './systems/heartDemon';
import { completeAction } from './systems/skills';
import { steleOrder } from './systems/stele';
import { beginStorm } from './systems/tribulation';

// A master's favour, called in once (systems/favours.ts). A player asked what Elder Ku's had done:
// nothing, and neither had any of the others. Each now does what it says.

function withMaster(masterId: string, seed = 7): Game {
  const game = newSimGame(seed);
  game.state.lineage.masterId = masterId;
  game.state.lineage.favourUsed = false;
  game.state.lineage.favourArmed = false;
  return game;
}

const coreFormation = REALMS.findIndex((r) => r.name === 'Core Formation');
function atTribulation(game: Game) {
  const s = game.state;
  s.player.realm = coreFormation - 1;
  s.player.stage = REALMS[coreFormation - 1].stageNames.length - 1;
  s.player.cultivation = stageRequirement(coreFormation - 1, s.player.stage);
  gearUp(game, coreFormation - 1);
  s.bank.lightning_warding_talisman = 0;
  game.invalidate();
  s.player.hp = playerStats(s, game.mods()).maxHp;
}

describe('favours that act at once', () => {
  it('Elder Ku opens the vault: the Daos you have begun are understood to the edge of their next level', () => {
    const game = withMaster('nineStarArchivist');
    const s = game.state;
    s.daos.sword = { ...s.daos.sword, level: 2, percent: 30 };
    s.daos.fire = { ...s.daos.fire, level: 1, percent: 5 };
    const said = game.callMasterFavour()!;
    expect(said).toMatch(/vault/);
    expect(s.daos.sword.percent).toBe(DAO_PERCENT_MAX);
    expect(s.daos.fire.percent).toBe(DAO_PERCENT_MAX);
    expect(s.daos.water.percent).toBe(0);
    expect(s.lineage.favourUsed).toBe(true);
    expect(s.lineage.favourArmed).toBe(false);
  });

  it('Elder Ku passes over Daos already at the edge, the Dao of Gu among them (LaughtererOP)', () => {
    const game = withMaster('nineStarArchivist');
    const s = game.state;
    s.daos.gu = { ...s.daos.gu, level: 4, percent: DAO_PERCENT_MAX };
    s.daos.sword = { ...s.daos.sword, level: 3, percent: DAO_PERCENT_MAX };
    s.daos.fire = { ...s.daos.fire, level: 3, percent: 60 };
    s.daos.water = { ...s.daos.water, level: 2, percent: 10 };
    s.daos.earth = { ...s.daos.earth, level: 2, percent: 70 };
    s.daos.wood = { ...s.daos.wood, level: 1, percent: 5 };
    game.callMasterFavour();
    expect(s.daos.fire.percent).toBe(DAO_PERCENT_MAX);
    expect(s.daos.water.percent).toBe(DAO_PERCENT_MAX);
    expect(s.daos.earth.percent).toBe(DAO_PERCENT_MAX);
    // The fourth begun Dao is left for another day: three is what the vault gives.
    expect(s.daos.wood.percent).toBe(5);
  });

  it('the Butcher of Reedmoor takes the name above yours off the stele', () => {
    const game = withMaster('reedmoorButcher');
    const s = game.state;
    s.stele.order = steleOrder(s, game);
    s.stele.order = [...s.stele.order.filter((x) => x !== 'you'), 'you'];
    const above = s.stele.order[s.stele.order.length - 2];
    game.callMasterFavour();
    expect(s.rivals[above].setback).toBeGreaterThan(0);
    expect(s.stele.order.indexOf('you')).toBeLessThan(s.stele.order.indexOf(above));
  });
});

describe('favours that wait for what they name', () => {
  it('say so when called, and stay until spent', () => {
    const game = withMaster('swordHermit');
    expect(game.callMasterFavour()).toMatch(/waits until then/);
    expect(game.state.lineage.favourArmed).toBe(true);
  });

  it('the Hermit’s sword takes its share of every bolt of the next tribulation, and is spent by it', () => {
    const plain = withMaster('swordHermit', 3);
    const armed = withMaster('swordHermit', 3);
    for (const g of [plain, armed]) atTribulation(g);
    armed.callMasterFavour();
    for (const g of [plain, armed]) beginStorm(g, coreFormation, 0.9);
    const a = stormBolt(plain, false)!.bolt.damage;
    const b = stormBolt(armed, false)!.bolt.damage;
    expect(b / a).toBeCloseTo(1 - HERMIT_CUT, 1);
    for (let i = 0; i < 200 && armed.state.storm; i++) stormBolt(armed, true);
    expect(armed.state.lineage.favourArmed).toBe(false);
  });

  it('the Sky-Sealing Monk takes the one bolt that would break you', () => {
    const game = withMaster('skySealingMonk');
    atTribulation(game);
    game.callMasterFavour();
    beginStorm(game, coreFormation, 0.9);
    game.state.storm!.hp = 5;
    game.state.player.hp = 5;
    const bolt = stormBolt(game, false)!.bolt;
    expect(bolt.damage).toBe(0);
    expect(game.state.lineage.favourArmed).toBe(false);
  });

  it('the Mistress of the Falling Star names the hour: the next breakthrough cannot fail', () => {
    const game = withMaster('fallingStarMistress');
    const s = game.state;
    s.player.realm = 0;
    s.player.stage = REALMS[0].stageNames.length - 1;
    s.player.cultivation = stageRequirement(0, s.player.stage);
    s.circulation.phase = 'stabilize';
    s.circulation.stability = 100;
    game.callMasterFavour();
    // Whatever the odds, every one of twenty seeds goes through.
    let attempted = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const g = withMaster('fallingStarMistress', seed);
      Object.assign(g.state.player, { realm: 0, stage: s.player.stage, cultivation: s.player.cultivation });
      Object.assign(g.state.circulation, { phase: 'stabilize', stability: 100 });
      g.callMasterFavour();
      const out = attemptBreakthrough(g, []);
      if (!out) continue;
      attempted++;
      expect(out.success, `seed ${seed}`).toBe(true);
    }
    expect(attempted).toBe(20);
  });

  it('the Monk Who Counts Stones sits with you at the next heart demon trial', () => {
    const game = withMaster('wanderingMonk');
    const s = game.state;
    s.player.daoHeart = 0;
    s.circulation.flaws = 20;
    game.callMasterFavour();
    expect(runTrial(game, 1).passed).toBe(true);
    expect(s.lineage.favourArmed).toBe(false);
  });

  it('the Widow of the Ash Gate turns your next defeat aside, standing', () => {
    const game = withMaster('ashGateWidow');
    game.callMasterFavour();
    game.state.player.hp = 0;
    expect(turnDefeatAside(game)).toBe(true);
    expect(game.state.player.hp).toBeCloseTo(playerStats(game.state, game.mods()).maxHp * WIDOW_HP, 0);
    expect(turnDefeatAside(game)).toBe(false);
  });

  it('Grandmother Ye refines your next pill in her own furnace, and it cannot be ruined', () => {
    const game = withMaster('pillCrone');
    const s = game.state;
    const brew = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.level <= 1)!;
    s.skills.alchemy.xp = 0;
    for (const i of brew.inputs) s.bank[i.itemId] = (s.bank[i.itemId] ?? 0) + i.qty * 3;
    game.callMasterFavour();
    const ruinedBefore = s.stats.ruinedBatches ?? 0;
    completeAction(game, brew);
    expect(s.stats.ruinedBatches ?? 0).toBe(ruinedBefore);
    expect(s.lineage.favourArmed).toBe(false);
  });
});

describe('a favour called before favours worked', () => {
  it('is kept the next time the game opens, for those that act at once', () => {
    const game = withMaster('nineStarArchivist');
    const s = game.state;
    s.daos.sword = { ...s.daos.sword, level: 2, percent: 30 };
    // As a save from before: called in, marked waiting, and nothing done.
    s.lineage.favourUsed = true;
    s.lineage.favourArmed = true;
    const raw = JSON.parse(serialize(s));
    const reopened = Game.fromState(upgradeRaw(raw), 'test', raw.lastUpdate);
    expect(reopened.state.daos.sword.percent).toBe(DAO_PERCENT_MAX);
    expect(reopened.state.lineage.favourArmed).toBe(false);
  });
});
