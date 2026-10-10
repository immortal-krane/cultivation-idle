import { describe, expect, it } from 'vitest';
import { REALMS, stageRequirement } from '../data/realms';
import { gearUp, newSimGame } from './balance/sim';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { finishStorm, stormBolt } from './systems/cultivation';
import { beginStorm, COMPANION_SAVE_BELOW, GRAZE } from './systems/tribulation';
import { playerStats } from './stats';

// The tribulation faced in person (Roadmap stage 2, systems/tribulation.ts). The owner's three
// answers, held here: stepping out from under a bolt makes it a graze, 40% weaker; once a storm your
// Dao companion takes whole the bolt that would break you; and nobody escapes heaven by leaving.

const coreFormation = REALMS.findIndex((r) => r.name === 'Core Formation');

/** A cultivator at the peak before a tribulation, geared for it, with the storm gathered overhead. */
function underStorm(seed = 5, target = coreFormation): Game {
  const game = newSimGame(seed);
  const s = game.state;
  s.player.realm = target - 1;
  s.player.stage = REALMS[target - 1].stageNames.length - 1;
  s.player.cultivation = stageRequirement(target - 1, s.player.stage);
  gearUp(game, target - 1);
  game.invalidate();
  s.player.hp = playerStats(s, game.mods()).maxHp;
  beginStorm(game, target, 0.8);
  return game;
}

describe('a storm faced in person', () => {
  it('gathers without striking, and is kept in the save', () => {
    const game = underStorm();
    expect(game.state.storm?.bolt).toBe(0);
    expect(game.state.storm?.bolts).toEqual([]);
    expect(JSON.parse(serialize(game.state)).storm.target).toBe(coreFormation);
  });

  it('hits a bolt you stay under in full, and grazes one you step out from', () => {
    const hit = underStorm(9);
    const grazed = underStorm(9);
    for (const g of [hit, grazed]) g.state.bank.lightning_warding_talisman = 0;
    const a = stormBolt(hit, false)!.bolt.damage;
    const b = stormBolt(grazed, true)!.bolt.damage;
    expect(b / a).toBeCloseTo(1 - GRAZE, 1);
  });

  it('comes through into the new realm, every bolt struck in its turn', () => {
    const game = underStorm();
    game.state.bank.lightning_warding_talisman = 999;
    const bolts = REALMS[coreFormation].tribulation!.bolts;
    let last = null;
    for (let i = 0; i < bolts && game.state.storm; i++) last = stormBolt(game, true);
    expect(last?.report?.inPerson).toBe(true);
    expect(game.state.storm).toBeNull();
    if (last?.report?.success) expect(game.state.player.realm).toBe(coreFormation);
    else expect(game.state.player.realm).toBe(coreFormation - 1);
  });

  it('falls, base shattered, when a bolt takes the last of you', () => {
    const game = underStorm();
    game.state.bank.lightning_warding_talisman = 0;
    game.state.autoHeal = { itemId: null, thresholdPct: 50 };
    game.state.storm!.hp = 1;
    const strike = stormBolt(game, false)!;
    expect(strike.report?.success).toBe(false);
    expect(game.state.storm).toBeNull();
    expect(game.state.player.realm).toBe(coreFormation - 1);
    expect(game.state.player.hp).toBe(1);
  });
});

describe('your Dao companion in the storm', () => {
  it('takes whole, once, the bolt that would leave you below a quarter of your vitality', () => {
    const game = underStorm();
    const s = game.state;
    s.companions.partner = s.companions.partner ?? 'suMeiyue';
    s.bank.lightning_warding_talisman = 0;
    const max = playerStats(s, game.mods()).maxHp;
    s.storm!.hp = max * COMPANION_SAVE_BELOW * 0.5;
    s.player.hp = s.storm!.hp;
    const saved = stormBolt(game, false)!.bolt;
    expect(saved.companion).toBe(true);
    expect(saved.damage).toBe(0);
    // Only once a storm.
    if (s.storm) {
      const next = stormBolt(game, false)!.bolt;
      expect(next.companion).toBe(false);
    }
  });
});

describe('leaving the storm', () => {
  it('strikes the rest in full when you walk away', () => {
    const game = underStorm();
    stormBolt(game, true);
    const strike = finishStorm(game)!;
    expect(strike.report).not.toBeNull();
    expect(game.state.storm).toBeNull();
    expect(strike.report!.bolts.slice(1).every((b) => !('graze' in b) || (b as { graze: boolean }).graze === false)).toBe(true);
  });

  it('finishes a storm found in a save when the game opens, and says what happened', () => {
    const game = underStorm();
    stormBolt(game, true);
    const raw = JSON.parse(serialize(game.state));
    const reopened = Game.fromState(upgradeRaw(raw), 'test', raw.lastUpdate);
    expect(reopened.state.storm).toBeNull();
    expect(reopened.tribulationReport).not.toBeNull();
  });

  it('a save from before storms has none overhead', () => {
    const game = underStorm();
    const raw = JSON.parse(serialize(game.state));
    delete raw.storm;
    raw.version = 28;
    expect(upgradeRaw(raw).storm).toBeNull();
  });
});
