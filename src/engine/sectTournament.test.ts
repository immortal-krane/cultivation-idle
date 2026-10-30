import { describe, expect, it } from 'vitest';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState, type DiscipleState } from './state';
import { computeReputation } from './systems/ownSect';
import { boutChance, CHAMPION_LOYALTY, ENTRANT_LOYALTY, holdSectTournament, SECT_TOURNAMENT_EVERY_DAYS, sectTournamentBlocker } from './systems/sectTournament';

// Your own sect's tournament (Dekar Light): once a month, the disciples at home fight for a purse.

function disciple(uid: number, realm: number): DiscipleState {
  return {
    uid, name: `Disciple ${uid}`, gender: uid % 2 ? 'male' : 'female', grade: 'earth', realm, progress: 0.2, loyalty: 50, duty: 'cultivating', joinedAt: 0,
    trait: 'steady', story: [], away: null, bond: null,
  };
}

function withSect(count: number): Game {
  const g = new Game(createInitialState(55, 0), 'test');
  g.createCharacter({
    name: 'Master',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 6;
  g.state.spiritStones = 1e12;
  g.state.ownSect.founded = true;
  g.state.ownSect.name = 'Quiet Pine Sect';
  g.state.ownSect.grounds = 5;
  g.state.ownSect.disciples = Array.from({ length: count }, (_, i) => disciple(i + 1, 1 + (i % 3)));
  return g;
}

describe('the sect tournament', () => {
  it('needs a sect, four at home, a month between, and the purse', () => {
    expect(sectTournamentBlocker(withSect(3).state)).toMatch(/needs 4/);
    const g = withSect(6);
    g.state.ownSect.disciples[0].away = { kind: 'leave', regionId: null, untilDay: 1e9 };
    expect(sectTournamentBlocker(g.state)).toBeNull();
    expect(holdSectTournament(g)).not.toBeNull();
    expect(sectTournamentBlocker(g.state)).toMatch(/next in/);
    g.state.time.worldSec += DAY_REAL_SEC * SECT_TOURNAMENT_EVERY_DAYS;
    expect(sectTournamentBlocker(g.state)).toBeNull();
    g.state.spiritStones = 0;
    expect(sectTournamentBlocker(g.state)).toMatch(/purse/);
  });

  it('every disciple at home fights; the champion climbs furthest and is warmest for it', () => {
    const g = withSect(7);
    const away = g.state.ownSect.disciples[6];
    away.away = { kind: 'leave', regionId: null, untilDay: 1e9 };
    const before = new Map(g.state.ownSect.disciples.map((d) => [d.uid, { at: d.realm + d.progress, loyalty: d.loyalty }]));
    const rep = computeReputation(g.state);
    const r = holdSectTournament(g)!;
    const fought = new Set(r.rounds.flat().flatMap((b) => [b.a, b.b]));
    expect(fought.size).toBe(6);
    expect(fought.has(away.uid)).toBe(false);
    const gain = (uid: number) => {
      const d = g.state.ownSect.disciples.find((x) => x.uid === uid)!;
      return d.realm + d.progress - before.get(uid)!.at;
    };
    for (const uid of fought) if (uid !== r.champion) expect(gain(r.champion)).toBeGreaterThan(gain(uid));
    const champ = g.state.ownSect.disciples.find((x) => x.uid === r.champion)!;
    expect(champ.loyalty - before.get(r.champion)!.loyalty).toBeGreaterThanOrEqual(Math.round(CHAMPION_LOYALTY * 0.5));
    expect(champ.story.at(-1)!.text).toMatch(/Won the sect tournament/);
    expect(away.loyalty).toBe(before.get(away.uid)!.loyalty);
    expect(computeReputation(g.state)).toBeGreaterThan(rep);
    expect(ENTRANT_LOYALTY).toBeLessThan(CHAMPION_LOYALTY);
  });

  it('a realm ahead usually wins, but not always', () => {
    const p = boutChance({ realm: 3, progress: 0 }, { realm: 2, progress: 0 });
    expect(p).toBeGreaterThan(0.8);
    expect(p).toBeLessThan(0.99);
    expect(boutChance({ realm: 2, progress: 0.5 }, { realm: 2, progress: 0.5 })).toBeCloseTo(0.5);
  });
});
