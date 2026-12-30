import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { EXPEDITION_ROLES, expeditionReward, expeditionScore, orderReward } from '../data/sectWork';
import { hallRewardUnit } from '../data/sectHalls';
import { ITEMS } from '../data/items';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { addItem, itemCount } from './systems/inventory';
import { handInBlocker, orderPieces } from './systems/sectWork';
import type { Receipt } from './systems/receipts';

// Roadmap stage 44, release 2: sect expeditions and the weekly order (supabase/migrations/020_sect_expeditions_and_orders.sql).

function made(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  g.saveNow = () => true;
  return g;
}

const receipt = (id: number, over: Partial<Receipt>): Receipt => ({ id, kind: 'expedition', gift_kind: null, gift_line: null, from_name: null, outcome: null, week: null, at: '', ...over });

describe('expeditions', () => {
  it('scores a party by its members over five places', () => {
    expect(expeditionScore([1, 1, 1, 1, 1])).toBe(1);
    expect(expeditionScore([1, 0.5])).toBeCloseTo(0.3);
    expect(expeditionScore([2, -1])).toBeCloseTo(0.2);
  });

  it('pays the same by the hour wherever it goes, more for a better party', () => {
    expect(expeditionReward(5, 16, 1) / 16).toBeCloseTo(expeditionReward(5, 4, 1) / 4, 0);
    expect(expeditionReward(5, 8, 1)).toBe(hallRewardUnit(5) * 8);
    expect(expeditionReward(5, 8, 0)).toBe(Math.round(hallRewardUnit(5) * 2));
  });

  it('measures every role between 0 and 1, and a new fighter well short of full', () => {
    const g = made();
    for (const r of EXPEDITION_ROLES) {
      const v = g.roleStrength(r.id);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
    expect(g.roleStrength('fighter1')).toBeLessThan(0.5);
    const mid = new Game(upgradeRaw(JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'))), 'test');
    expect(mid.roleStrength('fighter1')).toBeGreaterThan(g.roleStrength('fighter1'));
  });

  it('pays a returned party once, by the receiver\'s realm', () => {
    const g = made();
    const before = g.state.spiritStones;
    const r = receipt(9, { place: 'battlefield', hours: 8, score: 0.6 });
    g.payReceipts([r]);
    g.payReceipts([r]);
    expect(g.state.spiritStones - before).toBe(expeditionReward(g.state.player.realm, 8, 0.6));
  });
});

describe('the weekly order', () => {
  it('counts only the pieces the week asks for, and takes them from storage once handed in', () => {
    const g = made();
    const pill = Object.keys(ITEMS).find((id) => ITEMS[id].category === 'pill')!;
    const ore = Object.keys(ITEMS).find((id) => ITEMS[id].category === 'ore')!;
    addItem(g.state, pill, 5);
    addItem(g.state, ore, 5);
    expect(orderPieces(g.state, 'pill').map((p) => p.itemId)).toContain(pill);
    expect(orderPieces(g.state, 'pill').map((p) => p.itemId)).not.toContain(ore);
    expect(handInBlocker(g.state, 'pill', ore, 1)).toMatch(/pills/);
    expect(handInBlocker(g.state, 'pill', pill, itemCount(g.state, pill) + 1)).toMatch(/only/);
    expect(handInBlocker(g.state, 'pill', pill, 3)).toBeNull();
    const had = itemCount(g.state, pill);
    g.handInToOrder(pill, 3);
    expect(itemCount(g.state, pill)).toBe(had - 3);
  });

  it('pays a filled order as the gift goal does', () => {
    const g = made();
    const before = g.state.spiritStones;
    g.payReceipts([receipt(10, { kind: 'sect_order', order_kind: 'food', week: '2026-47' })]);
    expect(g.state.spiritStones - before).toBe(orderReward(g.state.player.realm));
  });
});
