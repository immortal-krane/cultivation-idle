import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { nextGoal, nextUnlock, secondsToNextStage } from './systems/goals';
import { addItem } from './systems/inventory';
import { TALISMAN_ID } from './systems/tribulation';
import { REALMS } from '../data/realms';
import { realmLords } from '../data/combat';
import { noteLordBeaten } from './systems/lordNod';
import { shapingSpeed } from './systems/universe';
import { epochsToEnter, UNIVERSES } from '../data/universe';

// The next goal in the top bar (systems/goals.ts). An estimate that is wrong is worse than none:
// "about 12 minutes" that takes an hour teaches a player to ignore the line. So the estimate is
// held against the engine itself: meditate, and see how long the next stage really takes.

function novice(): Game {
  const g = new Game(createInitialState(3, 0), 'test');
  g.createCharacter({
    name: 'T', gender: 'female',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null, luck: 50, manual: 'basicBreathing', path: 'jian',
  });
  return g;
}

/** Meditate until the realm or stage changes, or the base is ready to break through; return the seconds it took. */
function meditateToNext(g: Game, limitSec: number): number {
  const start = { realm: g.state.player.realm, stage: g.state.player.stage };
  let now = g.state.lastUpdate;
  for (let t = 0; t < limitSec * 10; t++) {
    now += 100;
    g.update(now);
    const p = g.state.player;
    const ready = g.state.circulation.phase === 'stabilize' && g.state.circulation.stability >= 100;
    if (p.realm !== start.realm || p.stage !== start.stage || ready) return (t + 1) / 10;
  }
  return Infinity;
}

describe('the next goal', () => {
  it('at the last stage of the last realm, asks for a full base and names nothing to reach', () => {
    const g = novice();
    g.state.player.realm = REALMS.length - 1;
    g.state.player.stage = REALMS[REALMS.length - 1].stageNames.length - 1;
    expect(nextGoal(g).text).toBe('Meditate to fill your base at the peak of this world');
    g.state.circulation.phase = 'stabilize';
    g.meditate();
    expect(nextGoal(g).text).toBe('Steady your base at the peak of this world');
  });

  it('estimates the next stage close to how long meditation actually takes', () => {
    const g = novice();
    g.meditate();
    // Several stages in a row, each estimated at its start and then actually meditated through.
    for (let i = 0; i < 4; i++) {
      const estimate = secondsToNextStage(g)!;
      expect(estimate, 'no estimate at all').toBeGreaterThan(0);
      const actual = meditateToNext(g, estimate * 4 + 60);
      expect(actual, `stage ${i}: estimated ${Math.round(estimate)}s`).toBeLessThan(Infinity);
      // Within a quarter either way, plus a lap for the rounding at each end.
      const slack = estimate * 0.25 + 10;
      expect(Math.abs(actual - estimate), `stage ${i}: estimated ${Math.round(estimate)}s, took ${Math.round(actual)}s`).toBeLessThanOrEqual(slack);
    }
  }, 20_000);

  it('tells a cultivator who is not meditating to meditate', () => {
    const g = novice();
    const goal = nextGoal(g);
    expect(goal.kind).toBe('meditate');
    expect(goal.text).toMatch(/^Meditate/);
    expect(goal.page).toBe('cultivation');
  });

  it('says to break through once the base is ready, and nothing else', () => {
    const g = novice();
    const p = g.state.player;
    p.stage = 8; // Body Tempering's last
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    const goal = nextGoal(g);
    expect(goal.kind).toBe('breakthrough');
    expect(goal.text).toBe('Break through to Grade 2 · Qi Refining');
  });

  it('before the first storm, says to fetch warding talismans and where, once and only then', () => {
    const g = novice();
    const storm = REALMS.findIndex((r) => r.tribulation);
    const p = g.state.player;
    p.realm = storm - 1;
    p.stage = REALMS[storm - 1].stageNames.length - 1;
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    // Every other requirement met: the storm is all that is left.
    for (const d of Object.values(g.state.daos)) d.level = 3;
    const goal = nextGoal(g);
    expect(goal.kind, goal.text + ' ' + REALMS[storm].name).toBe('prepare');
    expect(goal.text).toMatch(/first storm.*Lightning Warding Talismans/);
    expect(goal.go, 'takes you where they are sold or made').toBeTruthy();
    // One held, and the goal is the breakthrough again.
    addItem(g.state, TALISMAN_ID, 1);
    expect(nextGoal(g).kind).toBe('breakthrough');
    // A storm already survived, in this life or a past one: never asked again.
    g.state.bank[TALISMAN_ID] = 0;
    g.state.stats.tribulationsSurvived = 1;
    expect(nextGoal(g).kind).toBe('breakthrough');
  });

  it('held by the universe, says the epoch is taking shape and when it is whole at its own pace', () => {
    const g = novice();
    const realm = REALMS.findIndex((_, i) => i > 0 && epochsToEnter(i + 1) > 0);
    const p = g.state.player;
    p.realm = realm;
    p.stage = REALMS[realm].stageNames.length - 1;
    g.state.circulation.phase = 'stabilize';
    g.state.circulation.stability = 100;
    for (const d of Object.values(g.state.daos)) d.level = 9;
    g.state.uniqueDao = { ...g.state.uniqueDao, id: 'fire' as never, level: 9 };
    for (const m of realmLords(realm)) noteLordBeaten(g.state, m);
    g.state.stats.tribulationsSurvived = 1;
    g.state.legacy.universe = { ...g.state.legacy.universe, epoch: 0, begun: true, hours: 0 };
    const goal = nextGoal(g);
    expect(goal.text, goal.text).toMatch(/epoch.*forged.*: one is taking shape$/);
    expect(goal.etaSec).toBeCloseTo((UNIVERSES.first.epochs[0].hours * 3600) / shapingSpeed(g.state), 0);
  });

  it('names what opens next, and what it takes', () => {
    const g = novice();
    const u = nextUnlock(g.state);
    expect(u, 'a new cultivator has nothing left to look forward to').toBeTruthy();
    expect(u!.requirement.length).toBeGreaterThan(0);
  });
});
