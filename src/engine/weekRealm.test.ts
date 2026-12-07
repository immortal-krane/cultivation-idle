import { describe, expect, it } from 'vitest';
import { hallWarReward } from '../data/sectHalls';
import { Game } from './game';
import { createInitialState } from './state';
import type { Receipt } from './systems/receipts';
import { noteWeekRealm, realmForWeek, sectWeekOf, WEEK_REALMS_KEPT } from './systems/weekRealm';

// A sect or Calamity share is worth the realm held the week it was earned, never more than now
// (fair-play audit F8, docs/LOOPHOLE-AUDIT-2026-12-07.md). Valued at the realm when paid, a share
// held back while climbing paid more.

function made(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  g.saveNow = () => true;
  return g;
}

const war = (id: number, week: string): Receipt => ({ id, kind: 'sect_war', gift_kind: null, gift_line: null, from_name: null, outcome: 'won', week, at: '2026-12-07T00:00:00Z' });

describe('a share is worth the realm it was earned at', () => {
  it('names weeks as the server does (ISO week, UTC)', () => {
    expect(sectWeekOf(Date.UTC(2026, 11, 7))).toBe('2026-50');
    expect(sectWeekOf(Date.UTC(2027, 0, 1))).toBe('2026-53');
    expect(sectWeekOf(Date.UTC(2025, 11, 29))).toBe('2026-01');
    expect(sectWeekOf(Date.UTC(2026, 11, 6, 23, 59))).toBe('2026-49');
  });

  it('a war share earned at realm 10 and paid at realm 15 pays the realm-10 amount', () => {
    const g = made();
    g.state.player.realm = 15;
    g.state.online.weekRealm = { '0000-00': 9, '2026-47': 10, '2026-50': 15 };
    const before = g.state.spiritStones;
    g.payReceipts([war(1, '2026-49')]);
    expect(g.state.spiritStones - before).toBe(hallWarReward(10, 'won'));
    expect(hallWarReward(10, 'won')).toBeLessThan(hallWarReward(15, 'won'));
  });

  it('never more than the realm held now, and a save with no record pays at the realm held now', () => {
    const g = made();
    g.state.player.realm = 3;
    g.state.online.weekRealm = { '0000-00': 9, '2026-47': 20 };
    expect(realmForWeek(g.state, '2026-49')).toBe(3);
    delete g.state.online.weekRealm;
    expect(realmForWeek(g.state, '2026-49')).toBe(3);
  });

  it('a breakthrough notes the week, and before the first note is the realm it rose from', () => {
    const g = made();
    const s = g.state;
    s.player.realm = 6;
    noteWeekRealm(s, 6, 5, Date.UTC(2026, 11, 7));
    s.player.realm = 8;
    expect(realmForWeek(s, '2026-49')).toBe(5);
    expect(realmForWeek(s, '2026-50')).toBe(6);
    for (let w = 0; w < WEEK_REALMS_KEPT + 5; w++) noteWeekRealm(s, 6, 5, Date.UTC(2027, 0, 4 + 7 * w));
    expect(Object.keys(s.online.weekRealm!).length).toBe(WEEK_REALMS_KEPT);
  });
});
