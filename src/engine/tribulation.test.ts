import { describe, expect, it } from 'vitest';
import { REALMS, stageRequirement } from '../data/realms';
import { gearUp, newSimGame, tribulationTable } from './balance/sim';
import { MAX_RESIST, MAX_WARD_RESIST, tribulationNeeds } from './systems/tribulation';

// Tribulations with odds (docs/SPEC.md). The owner's three answers, held here:
//   - real odds, not all-or-nothing: preparation raises them, luck and heaven's mood decide between;
//   - the first two can be scraped through on realm gear alone, and preparation makes them certain;
//   - the later ones stay demanding, and the breakthrough panel says how much resistance they want.

const table = tribulationTable();
const row = (name: string) => table.find((r) => r.realm === name)!;

describe('tribulations with odds', () => {
  it('can be carried by a full preparation at every realm, and is never a sure thing past Spirit Severing', () => {
    // It was 0% from Void Refinement up: the report's bot brought five talismans to storms of 83
    // bolts and no healing. Then it was 100% everywhere, and players said so. The aim is 70-90%,
    // and a storm is a steep thing: a little either side of it moves the odds a long way.
    const short = table.filter((r) => r.full < 0.6).map((r) => `${r.realm} ${Math.round(r.full * 100)}%`);
    expect(short).toEqual([]);
    const late = table.slice(table.findIndex((r) => r.realm === 'Void Refinement'));
    expect(late.filter((r) => r.full > 0.97).map((r) => r.realm)).toEqual([]);
  });

  it('gives the first two a real chance on realm gear alone, and near certainty when supplied', () => {
    // Nascent Soul on realm gear alone is 24% since Deeper foundation became its own multiplier
    // (owner accepted, 2026-12-06; it was 25.3%).
    for (const name of ['Core Formation', 'Nascent Soul']) {
      expect(row(name).geared, name).toBeGreaterThanOrEqual(0.24);
      expect(row(name).geared, name).toBeLessThanOrEqual(0.55);
      expect(row(name).full, name).toBeGreaterThan(0.9);
    }
    expect(row('Core Formation').bare).toBeLessThan(0.1);
  });

  it('is a gamble somewhere between unprepared and prepared, not a cliff', () => {
    // Every row used to be 0% or 100%, a few points of preparation either side of the edge.
    const gambles = table.flatMap((r) => [r.geared, r.supplied]).filter((p) => p > 0.1 && p < 0.9);
    expect(gambles.length).toBeGreaterThanOrEqual(3);
    for (const r of table) expect(r.full, r.realm).toBeGreaterThanOrEqual(r.supplied);
  });
});

describe('what the breakthrough panel says about the lightning', () => {
  const atPeakBefore = (target: number) => {
    const game = newSimGame(5);
    const s = game.state;
    s.player.realm = target - 1;
    s.player.stage = REALMS[target - 1].stageNames.length - 1;
    s.player.cultivation = stageRequirement(target - 1, s.player.stage);
    s.autoHeal = { itemId: null, thresholdPct: 50, heldDay: -1 };
    game.invalidate();
    return game;
  };

  it('names the resistance a later storm wants, and stops asking once you have it', () => {
    const bodyIntegration = REALMS.findIndex((r) => r.name === 'Body Integration');
    const game = atPeakBefore(bodyIntegration);
    const s = game.state;
    gearUp(game, bodyIntegration - 1); // realm gear, and the realm's healing on auto-use
    s.bank.lightning_warding_talisman = REALMS[bodyIntegration].tribulation!.bolts;
    game.invalidate();
    const before = tribulationNeeds(game, bodyIntegration);
    expect(before.talismans).toBe(before.bolts);
    // A number to reach, or (null) more than resistance alone can do. Either way it is not done yet.
    expect(before.resistForSure).not.toBe(0);

    // Resistance is counted in two parts, and neither reaches the ceiling alone: wards burned for the
    // storm, and what the cultivator is.
    s.buffs.push({ id: 'test', name: 'test', kind: 'pill', remainingSec: 9999, modifiers: [{ key: 'tribulationResistPct', value: 75 }] });
    game.invalidate();
    expect(tribulationNeeds(game, bodyIntegration).wardsNow).toBe(MAX_WARD_RESIST * 100);
    s.legacy.perks.tribulationMemory = 4;
    s.daos.tribulation.level = 9;
    game.invalidate();
    expect(tribulationNeeds(game, bodyIntegration).resistNow).toBe(MAX_RESIST * 100);
    // Either enough now, or (null) past what resistance alone can do: it has stopped asking for more.
    expect([0, null]).toContain(tribulationNeeds(game, bodyIntegration).resistForSure);
  });

  it('says so when resistance alone could never be enough', () => {
    const top = REALMS.length - 1;
    expect(tribulationNeeds(atPeakBefore(top), top).resistForSure).toBeNull();
  });
});
