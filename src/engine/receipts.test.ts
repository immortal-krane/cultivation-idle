import { describe, expect, it } from 'vitest';
import { hallGoalReward, hallWarReward } from '../data/sectHalls';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { endLife, rebirthState } from './systems/legacy';
import { RECEIPTS_KEPT, type Receipt } from './systems/receipts';

// Roadmap stage 44, release 1: rewards that can never go missing (supabase/migrations/019_reward_receipts.sql).
// The server keeps a receipt until the save has the reward; the save remembers what it has paid.

function made(seed = 7): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  g.saveNow = () => true;
  return g;
}

const receipt = (id: number, over: Partial<Receipt> = {}): Receipt => ({
  id,
  kind: 'gift',
  gift_kind: 'envelope',
  gift_line: 0,
  from_name: 'Lin',
  outcome: null,
  week: null,
  at: '2026-11-16T00:00:00Z',
  ...over,
});

describe('reward receipts', () => {
  it('pays a gift once, however many times the server hands it back', () => {
    const g = made();
    const before = g.state.spiritStones;
    const first = g.payReceipts([receipt(1)]);
    expect(first.said).toHaveLength(1);
    expect(first.saved).toBe(true);
    const paid = g.state.spiritStones;
    expect(paid).toBeGreaterThan(before);
    // The settle never reached the server; next time the game opens it hands the receipt back.
    const again = g.payReceipts([receipt(1)]);
    expect(again.said).toHaveLength(0);
    expect(g.state.spiritStones).toBe(paid);
    expect(g.state.stats.giftsReceived).toBe(1);
  });

  it('pays the sect goal and the war by the realm the cultivator is at', () => {
    const g = made();
    const before = g.state.spiritStones;
    g.payReceipts([receipt(2, { kind: 'sect_goal', gift_kind: null }), receipt(3, { kind: 'sect_war', gift_kind: null, outcome: 'won' })]);
    const realm = g.state.player.realm;
    expect(g.state.spiritStones - before).toBe(hallGoalReward(realm) + hallWarReward(realm, 'won'));
  });

  it('says when the save could not be written, so the receipt stays unsettled', () => {
    const g = made();
    g.saveNow = () => false;
    expect(g.payReceipts([receipt(4)]).saved).toBe(false);
    // The reward is in this session's save all the same, and it will not be paid twice once it is written.
    expect(g.state.online.receipts).toContain(4);
  });

  it('remembers paid receipts through rebirth, and only so many', () => {
    const g = made();
    g.payReceipts(Array.from({ length: RECEIPTS_KEPT + 5 }, (_, i) => receipt(100 + i, { gift_kind: 'letter' })));
    expect(g.state.online.receipts).toHaveLength(RECEIPTS_KEPT);
    expect(g.state.online.receipts.at(-1)).toBe(100 + RECEIPTS_KEPT + 4);
    endLife(g, 'voluntary');
    const next = rebirthState(g.state)!;
    expect(next.online.receipts).toEqual(g.state.online.receipts);
  });

  it('gives saves from before the change an empty list', () => {
    const raw = JSON.parse(JSON.stringify(made().state)) as { version: number; online: Record<string, unknown> };
    raw.version = 118;
    delete raw.online.receipts;
    expect(upgradeRaw(raw).online.receipts).toEqual([]);
  });
});

describe('expedition receipt matches the hall preview', () => {
  it('pays what the hall showed for the same realm, hours and score, with the same words', async () => {
    const { expeditionReward, expeditionScoreText } = await import('../data/sectWork');
    for (const score of [0, 0.02, 0.2, 0.98, 1]) {
      const g = made();
      const before = g.state.spiritStones;
      const out = g.payReceipts([receipt(50 + Math.round(score * 100), { kind: 'expedition', place: 'battlefield', hours: 8, score })]);
      const preview = expeditionReward(g.state.player.realm, 8, score);
      expect(g.state.spiritStones - before).toBe(preview);
      expect(out.said[0]).toContain(expeditionScoreText(score));
    }
  });
});
