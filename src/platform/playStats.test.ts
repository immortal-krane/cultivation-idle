import { describe, expect, it } from 'vitest';
import { Game } from '../engine/game';
import { createInitialState } from '../engine/state';
import { reconcile } from './settings';
import { shouldSend, statsRow } from './playStats';

describe('anonymous play statistics', () => {
  it('are off until the player says yes, as the privacy policy promised', () => {
    const fresh = reconcile(null);
    expect(fresh.shareStats).toBe(false);
    expect(fresh.statsAsked).toBe(false);
  });

  it('go once a day, from a living cultivator, never from itch, and only when allowed', () => {
    const base = { enabled: true, created: true, lastDay: '2026-10-05', today: '2026-10-06', itch: false };
    expect(shouldSend(base)).toBe(true);
    expect(shouldSend({ ...base, lastDay: '2026-10-06' })).toBe(false);
    expect(shouldSend({ ...base, enabled: false })).toBe(false);
    expect(shouldSend({ ...base, created: false })).toBe(false);
    expect(shouldSend({ ...base, itch: true })).toBe(false);
  });

  it('carry realm, life and hours, and nothing that names anyone', () => {
    const g = new Game(createInitialState(2, 0), 'test');
    g.createCharacter({ name: 'Secret Name', gender: 'male', root: { grade: 'human', elements: [{ element: 'fire', purity: 50 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    g.state.player.realm = 6;
    g.state.playSec = 5400;
    const row = statsRow(g.state);
    expect(row).toEqual({ realm: 6, life: 1, hours: 1.5 });
    expect(JSON.stringify(row)).not.toContain('Secret Name');
  });
});
