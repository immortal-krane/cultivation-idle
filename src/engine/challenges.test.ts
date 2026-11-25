import { describe, expect, it } from 'vitest';
import { MAX_REFINEMENT } from '../data/crafting';
import { RANKED_TREASURES, IMMORTAL_RANKED } from '../data/treasures';
import { REALMS } from '../data/realms';
import { gearUp, newSimGame } from './balance/sim';
import type { Game } from './game';
import { CHALLENGE_REALMS, eliteSource, eliteStats, challengeOdds, readyChallenges } from './systems/challenges';
import { monsterDuelStats } from './systems/quickFight';
import { duelOddsAgainst, playerDuelStats } from './systems/rivals';
import { grantTreasure, slotCount } from './systems/treasures';

// The Proving Grounds, and four builds measured against normal bosses and the elites (players, 2026-11-21).

type Build = 'weak' | 'ordinary' | 'specialist' | 'optimized';

function build(kind: Build, realm: number): Game {
  const g = newSimGame(11);
  const s = g.state;
  s.player.realm = realm;
  s.player.stage = kind === 'weak' ? 0 : REALMS[realm].stageNames.length - 1;
  if (kind === 'weak') {
    s.equipment = { weapon: null, robe: null, treasure: null };
  } else {
    gearUp(g, realm);
  }
  if (kind === 'specialist' || kind === 'optimized') {
    s.refinement = { weapon: MAX_REFINEMENT, robe: MAX_REFINEMENT, treasure: MAX_REFINEMENT };
    if (s.equipment.weapon) s.equipment.weapon = `${s.equipment.weapon}@edge5r3+m2`;
    if (s.equipment.robe) s.equipment.robe = `${s.equipment.robe}@bulwark5r2`;
  }
  if (kind === 'optimized') {
    const list = (realm >= 6 ? IMMORTAL_RANKED : RANKED_TREASURES).filter((t) => t.realmReq <= realm).sort((a, b) => a.rank - b.rank);
    s.treasures.attuned = s.treasures.attuned.map(() => null);
    for (let i = 0; i < slotCount(s) && i < list.length; i++) {
      const t = grantTreasure(g, list[i].id, 0)!;
      t.subdued = true;
      t.devoured = 60;
      s.treasures.attuned[i] = t.uid;
    }
  }
  g.invalidate();
  return g;
}

describe('the Proving Grounds', () => {
  it('has an elite at every cultivation realm with beasts', () => {
    for (let r = 0; r < CHALLENGE_REALMS; r++) if (eliteSource(r)) expect(eliteStats(newSimGame(1).state, r)!.maxHp).toBeGreaterThan(0);
  });

  it('benchmarks: first clears for ordinary players, elites for the prepared', () => {
    const rows: string[] = [];
    for (const realm of [3, 6, 9, 12]) {
      const boss = eliteSource(realm)!;
      const odds: Record<Build, { boss: number; elite: number }> = {} as never;
      for (const kind of ['weak', 'ordinary', 'specialist', 'optimized'] as Build[]) {
        const g = build(kind, realm);
        const bossOdds = duelOddsAgainst(g, `boss:${realm}`, monsterDuelStats(boss), 120);
        odds[kind] = { boss: bossOdds, elite: challengeOdds(g, realm) };
      }
      // An elite is always harder than its boss, and preparation always helps against it.
      for (const k of Object.keys(odds) as Build[]) expect(odds[k].elite, `r${realm} ${k}`).toBeLessThanOrEqual(odds[k].boss + 0.05);
      expect(odds.optimized.elite + 0.05, `r${realm}`).toBeGreaterThanOrEqual(odds.specialist.elite);
      expect(odds.specialist.elite + 0.05, `r${realm}`).toBeGreaterThanOrEqual(odds.weak.elite);
      rows.push(`r${realm} ${boss.name}: ` + (Object.entries(odds) as [Build, { boss: number; elite: number }][]).map(([k, v]) => `${k} boss ${Math.round(v.boss * 100)}% elite ${Math.round(v.elite * 100)}%`).join(' | '));
    }
    console.log('BENCH\n' + rows.join('\n'));
  });

  it('breaking its guard with the right element changes the odds', () => {
    const g = build('ordinary', 6);
    const me = playerDuelStats(g);
    const boss = eliteSource(6)!;
    const guarded = eliteStats(g.state, 6, { ...me, element: null })!;
    expect(guarded.presses).toBeGreaterThan(0);
    const counter = (['fire', 'water', 'wood', 'metal', 'earth'] as const).find((e) => {
      const st = eliteStats(g.state, 6, { ...me, element: e })!;
      return st.presses === 0;
    });
    if (boss.element) expect(counter).toBeTruthy();
  });

  it('is faced once a day, and pays the material on the first clear', () => {
    const g = build('optimized', 6);
    const before = { ...g.state.bank };
    let won = false;
    for (let day = 0; day < 20 && !won; day++) {
      won = !!g.faceChallenge(6);
      expect(g.faceChallenge(6)).toBeNull();
      g.state.time.worldSec += 240;
    }
    expect(won).toBe(true);
    expect(Object.keys(g.state.bank).some((k) => (g.state.bank[k] ?? 0) > (before[k] ?? 0))).toBe(true);
    expect(g.state.challenges?.[6]?.cleared).toBe(1);
  });

  it('Face all fights every elite open today, once each, and none again until tomorrow (Agralian)', () => {
    const g = build('optimized', 6);
    const ready = readyChallenges(g.state);
    expect(ready.length).toBeGreaterThan(1);
    const r = g.faceAllChallenges();
    expect(r.faced).toBe(ready.length);
    for (const realm of ready) expect(g.state.challenges?.[realm]?.day).toBeDefined();
    expect(readyChallenges(g.state)).toEqual([]);
    expect(g.faceAllChallenges()).toEqual({ faced: 0, won: 0 });
    expect(g.state.log.some((l) => new RegExp(`${ready.length} faced today`).test(l.text))).toBe(true);
    // The next day they are all open again.
    g.state.time.worldSec += 240;
    expect(readyChallenges(g.state)).toEqual(ready);
  });
});
