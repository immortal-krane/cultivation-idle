import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { RESISTANCE_PER_DOSE } from '../data/resistance';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { toggleAutoBuff } from './systems/autoBuffs';
import { doseStakes, stockStakes, useBasis } from './systems/foundationsStakes';
import { addItem, consumePill } from './systems/inventory';

// The Foundations audit, 8 Dec 2026: a dose, a stack and a talisman say what they cost and give.

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  g.state.action = { type: 'meditate' };
  return g;
}

describe('the Foundations audit: what a dose, a stack and a talisman cost', () => {
  it('a dose keeps body toxicity apart from resistance to that pill, and matches what taking it does', () => {
    const g = game();
    const s = g.state;
    addItem(s, 'qi_gathering_pill', 3);
    const d = doseStakes(g, 'qi_gathering_pill')!;
    expect(d.gives.length).toBeGreaterThan(0);
    expect(d.toxicityAdded).toBeGreaterThan(0);
    expect(d.resistanceFrom).toBe(0);
    expect(d.resistanceTo).toBe(RESISTANCE_PER_DOSE);
    expect(d.resistanceFadeSec).toBeGreaterThan(0);
    consumePill(g, 'qi_gathering_pill', true);
    expect(s.player.toxicity).toBeCloseTo(d.toxicityTo);
    expect(s.resistance.byPill.qi_gathering_pill).toBe(d.resistanceTo);
    // Another pill shares the body's toxicity but not this pill's resistance.
    addItem(s, 'body_tempering_pill', 1);
    const other = doseStakes(g, 'body_tempering_pill');
    if (other) {
      expect(other.toxicityFrom).toBeCloseTo(s.player.toxicity);
      expect(other.resistanceFrom).toBe(0);
    }
  });

  it('a kept-up stack says how long it lasts and that Gu eat from it too', () => {
    const g = game();
    const s = g.state;
    addItem(s, 'qi_gathering_pill', 4);
    toggleAutoBuff(g, 'qi_gathering_pill');
    const st = stockStakes(s, 'qi_gathering_pill');
    expect(st.perUseSec).toBeGreaterThan(0);
    expect(st.lastsSec).toBeCloseTo(st.perUseSec! * 4);
    expect(st.when).toBe('meditate');
    expect(st.others.map((o) => o.kind)).toEqual(['keepUp']);
    expect(stockStakes(s, 'qi_gathering_pill', 'keepUp').others).toEqual([]);

    addItem(s, 'spirit_grass', 10);
    s.gu.held.push({ uid: 1, defId: 'moonlightGu', hungryDays: 0, grade: 0, fedTotal: 0, refinedAt: 0 });
    const grass = stockStakes(s, 'spirit_grass');
    const gu = grass.others.find((o) => o.kind === 'gu')!;
    expect(gu.words).toBe('your Gu eat 2 a day');
    expect(gu.lastsSec).toBe(5 * DAY_REAL_SEC);
  });

  it('a talisman is one use or per blow, and a formation disc is per hour', () => {
    expect(useBasis('qi_gathering_talisman')).toEqual({ kind: 'once', sec: 900 });
    expect(useBasis('fireball_talisman')).toEqual({ kind: 'perBlow', sec: 12 });
    expect(useBasis('escape_talisman')).toEqual({ kind: 'once' });
    expect(useBasis('lightning_warding_talisman')?.kind).toBe('perBolt');
    const disc = Object.values(ITEMS).find((i) => i.formation === 'lesserGathering')!;
    expect(useBasis(disc.id)).toEqual({ kind: 'perHour', perHour: 20 });
  });
});
