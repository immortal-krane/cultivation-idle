import { describe, expect, it } from 'vitest';
import { newSimGame } from './balance/sim';
import { calamityLabels, invasionLabels, placeDeeds, worldBossLabels } from './systems/foundationsWorld';
import { tickWorldBoss } from './systems/worldBoss';
import { freshArcs, freshWilds } from './state';

// The Foundations audit, 8 Dec 2026: a town's sheet links your deed to the place it changed, and each
// world event names who is fought, your attempts, everyone's progress and the claim rule.

const dur = (sec: number) => `${Math.round(sec)}s`;

describe('the Foundations audit: deeds on a town sheet', () => {
  it('a slain terror and a held throne say what they changed, and the throne its cost', () => {
    const game = newSimGame(1);
    const s = game.state;
    expect(placeDeeds(s, 'redDust', Date.now(), dur)).toEqual([]);
    s.wilds ??= freshWilds();
    s.wilds.terrors.redDust = { tracks: 99, slain: true };
    s.arcs ??= freshArcs();
    s.arcs.throne = { kingdomId: 'qinghe', sinceDay: 0, taxDay: 0 };
    s.arcs.nextPretenderDay = Math.floor(s.time.worldSec / 240) + 12;
    const deeds = placeDeeds(s, 'redDust', Date.now(), dur);
    expect(deeds[0].deed).toBe('You slew Red Ledger, the Bandit Lord');
    expect(deeds[0].changed).toMatch(/50% fewer ambushes/);
    expect(deeds[1].deed).toMatch(/You took the throne from King Wen/);
    expect(deeds[1].changed).toMatch(/spirit stones a day.*pretender rises every 30 to 60 days, the next in about 12 days/);
    s.arcs.pretender = { untilDay: Math.floor(s.time.worldSec / 240) + 3 };
    const contested = placeDeeds(s, 'redDust', Date.now(), dur)[1];
    expect(contested.warning).toBe(true);
    expect(contested.changed).toMatch(/answer them within 3 days, or it is theirs/);
  });
});

describe('the Foundations audit: world event labels', () => {
  it('the world boss names its foe, your assaults, everyone’s progress and the claim rule', () => {
    const game = newSimGame(1);
    const s = game.state;
    s.player.realm = Math.max(1, s.player.realm);
    const now = Date.now();
    tickWorldBoss(game, now);
    s.worldBoss.hp = s.worldBoss.maxHp * 0.6;
    s.worldBoss.playerDamage = s.worldBoss.maxHp * 0.07;
    const l = worldBossLabels(s, now, dur)!;
    expect(l.actor).toMatch(/not players/);
    expect(l.attempts).toBe('0 of 3 assaults used today, 3 left. A failed assault still counts its damage.');
    expect(l.shared).toBe('Everyone together: 40% of its vitality gone, 3% more each hour. Your part: 7%.');
    expect(l.claim).toMatch(/Bronze at 1%, Silver at 6%, Gold at 15%\)\. You claim it once it falls/);
    s.worldBoss.slainAt = now;
    expect(worldBossLabels(s, now, dur)!.claim).toMatch(/^Claim your Silver now\. Left unclaimed, it is paid when the next one comes in 43200s/);
  });

  it('the Calamity and an invasion say whose fight it is and when the reward comes', () => {
    const game = newSimGame(1);
    const s = game.state;
    const now = Date.parse('2026-12-10T00:00:00Z');
    const c = calamityLabels(s, { pool: 1000, dealt: 250, fallen_at: null, ends_at: '2026-12-10T01:00:00Z', strikers: 12, my_points: 4, my_strikes: 2, today: 1, to_claim: false }, 'The Storm Serpent', now, dur);
    expect(c.actor).toMatch(/12 real cultivators have struck it/);
    expect(c.attempts).toBe('1 of 3 strikes used today, 2 left. 2 this week.');
    expect(c.shared).toMatch(/^Everyone together: 25% of its vitality gone\. Your part: 4 points\./);
    expect(c.claim).toMatch(/Claimed when the week ends, in 3600s\.$/);

    expect(invasionLabels(s, now, dur, (id) => id)).toBeNull();
    s.invasion.active = { kind: 'beasts', townId: Object.keys(s.invasion.fallen)[0] ?? 'redDustTown', regionId: 'redDust', force: ['bandit', 'bandit', 'tollKing'], startedAt: now, endsAt: now + 600_000 };
    const inv = invasionLabels(s, now, dur, (id) => id)!;
    expect(inv.attempts).toMatch(/^No limit: go out as often as you like in the 600s it has/);
    expect(inv.shared).toBe('Yours alone: nobody else holds this gate.');
    expect(inv.claim).toMatch(/at once\. If the time runs out, the town falls and shuts for 12 hours\.$/);
  });
});
