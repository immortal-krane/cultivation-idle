import { describe, expect, it } from 'vitest';
import { FORK_PASSAGES, LAMP_CLARITY, SECRET_REALMS } from '../data/secretRealms';
import { Game } from './game';
import { createInitialState, type FloorEvent } from './state';
import { chooseFloor, floorChoices } from './systems/secretRealm';

// Forks in the secret realms (the Soul Road, release 3): the way splits, each passage hiding a floor
// of its own; the Soul Lamp's light or a Sight manual's echo shows what is down one.

const NOW = Date.UTC(2026, 10, 20, 12);
const def = SECRET_REALMS.find((d) => d.floors >= 6)!;

function inside(soulRank = 0, method: string | null = null): Game {
  const g = new Game(createInitialState(41, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = def.minRealm;
  g.state.soul.rank = soulRank;
  if (method) {
    g.state.player.learnedTechniques.push(method);
    g.state.soul.method = method;
  }
  const base = { resolved: false, result: null, success: null };
  const routes: FloorEvent[] = [
    { type: 'spring', ...base },
    { type: 'beast', monsterId: def.monsters[0], ...base },
  ];
  g.state.secretRealms.run = {
    realmId: def.id, openingId: 1, closesAt: NOW + 3_600_000, floor: 2, hp: 1e12, supplies: 5,
    bag: {}, secured: {}, bagStones: 0, securedStones: 0, steleUsed: false,
    event: { type: 'fork', routes, seen: [false, false], ...base },
  };
  return g;
}

const ids = (g: Game) => floorChoices(g).map((c) => c.id);

describe('a fork in a secret realm', () => {
  it('offers both passages, says nothing of either, and the passage taken is the next floor', () => {
    const g = inside();
    expect(ids(g)).toEqual(['take0', 'take1']);
    expect(floorChoices(g).every((c) => /cannot tell/.test(c.detail ?? ''))).toBe(true);
    chooseFloor(g, 'take1', NOW);
    expect(g.state.secretRealms.run!.event.resolved).toBe(true);
    chooseFloor(g, 'deeper', NOW);
    expect(g.state.secretRealms.run!.floor).toBe(3);
    expect(g.state.secretRealms.run!.event).toMatchObject({ type: 'beast', monsterId: def.monsters[0] });
  });

  it('the Soul Lamp shows down a passage for Clarity, without taking it', () => {
    const g = inside(6);
    expect(ids(g)).toContain('lamp0');
    chooseFloor(g, 'lamp0', NOW);
    const run = g.state.secretRealms.run!;
    expect(g.state.soul.clarity).toBe(100 - LAMP_CLARITY);
    expect(run.event.resolved).toBe(false);
    expect(run.event.result).toMatch(/running water/);
    expect(floorChoices(g).find((c) => c.id === 'take0')!.detail).toMatch(/running water/);
    expect(ids(g)).not.toContain('lamp0');
    g.state.soul.clarity = LAMP_CLARITY - 1;
    chooseFloor(g, 'lamp1', NOW);
    expect(g.state.secretRealms.run!.event.seen).toEqual([true, false]);
  });

  it('a Sight Soul Manual reads one echo free a fork; without Soul Lamp or Sight there is nothing to see by', () => {
    const g = inside(5, 'cat_soul_spiritLanternVisualization');
    expect(ids(g)).toEqual(['take0', 'take1', 'echo0', 'echo1']);
    chooseFloor(g, 'echo1', NOW);
    expect(g.state.soul.clarity).toBe(100);
    expect(floorChoices(g).find((c) => c.id === 'take1')!.detail).toMatch(/breathing/);
    // One echo a fork.
    expect(ids(g)).toEqual(['take0', 'take1']);
    expect(ids(inside(5))).toEqual(['take0', 'take1']);
  });

  it('turns up in a long run, never just before the guardian, and each passage leads somewhere different', () => {
    const g = inside();
    let forks = 0;
    for (let n = 0; n < 60; n++) {
      g.state.secretRealms.run!.floor = 1;
      g.state.secretRealms.run!.event = { type: 'spring', resolved: true, result: null, success: true };
      for (let f = 1; f < def.floors; f++) {
        const run = g.state.secretRealms.run!;
        run.event.resolved = true;
        chooseFloor(g, 'deeper', NOW);
        const ev = g.state.secretRealms.run!.event;
        if (ev.type === 'fork') {
          forks++;
          expect(g.state.secretRealms.run!.floor + 1).toBeLessThan(def.floors);
          expect(ev.routes![0].type).not.toBe(ev.routes![1].type);
          expect(ev.routes!.length).toBe(FORK_PASSAGES.length);
          chooseFloor(g, 'take0', NOW);
        }
      }
    }
    expect(forks).toBeGreaterThan(5);
  });
});
