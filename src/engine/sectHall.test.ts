import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { HALL_MAX_LEVEL, HALL_PERKS, hallGiftCost, hallLevel, xpForHallLevel } from '../data/sectHalls';
import { Game } from './game';
import { computeTotals } from './modifiers';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { earnHallReward, hallGiftBlocker, payHallGift, setHallLevel } from './systems/sectHall';
import { endLife, rebirthState } from './systems/legacy';
import { HallStandingView } from '../ui/HallStanding';
import type { HallStanding } from '../platform/sectHalls';

// The page's own hook needs a browser; the test only needs its game.
let shown: Game;
vi.mock('../ui/useGame', () => ({ useGame: () => shown }));

function made(): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  return g;
}

describe('hall levels', () => {
  it('climb with experience and stop at the top', () => {
    expect(hallLevel(0)).toBe(1);
    expect(hallLevel(99)).toBe(1);
    expect(hallLevel(100)).toBe(2);
    expect(hallLevel(xpForHallLevel(7))).toBe(7);
    expect(hallLevel(1e9)).toBe(HALL_MAX_LEVEL);
  });

  it('give each perk from its level, and only while in a hall', () => {
    const g = made();
    const plain = computeTotals(g.state).skillXpPct;
    setHallLevel(g, 2);
    expect(computeTotals(g.state).skillXpPct).toBeCloseTo(plain + 2, 5);
    setHallLevel(g, HALL_MAX_LEVEL);
    const every = HALL_PERKS.flatMap((p) => p.modifiers).filter((m) => m.key === 'skillXpPct').reduce((a, m) => a + m.value, 0);
    expect(computeTotals(g.state).skillXpPct).toBeCloseTo(plain + every, 5);
    setHallLevel(g, 0);
    expect(computeTotals(g.state).skillXpPct).toBeCloseTo(plain, 5);
  });

  it('stays through a rebirth, because the hall is the account\'s', () => {
    const g = made();
    setHallLevel(g, 4);
    g.state.player.realm = 3;
    endLife(g, 'voluntary');
    expect(rebirthState(g.state)!.hallLevel).toBe(4);
  });
});

describe('paying and being paid', () => {
  it('a gift costs what it says, and is refused without the stones', () => {
    const g = made();
    const cost = hallGiftCost(g.state.player.realm);
    g.state.spiritStones = cost - 1;
    expect(hallGiftBlocker(g.state)).toMatch(/costs/);
    g.state.spiritStones = cost;
    expect(hallGiftBlocker(g.state)).toBeNull();
    payHallGift(g);
    expect(g.state.spiritStones).toBe(0);
    earnHallReward(g, 50);
    expect(g.state.spiritStones).toBe(50);
  });
});

const standing = (over: Partial<HallStanding> = {}): HallStanding => ({
  xp: 450, gifts_today: 1, week_gifts: 12, goal_target: 30, goal_claimed: false, in_war: true, entered_next: false, struck_today: false,
  our_points: 300, foe_name: 'Rival Hall', foe_points: 250, war_to_claim: false, roster: [], ...over,
});

describe('the hall page', () => {
  const draw = (t: HallStanding, founder = true) => {
    shown = made();
    return renderToString(createElement(HallStandingView, { standing: t, founder, busy: false, act: async () => {} }));
  };

  it('shows the level, the goal and the war', () => {
    const html = draw(standing());
    expect(html).toMatch(/Level (<!-- -->)?3/);
    expect(html).toContain('12 / 30 gifts');
    expect(html).toContain('Rival Hall');
    expect(html).toContain('Enter next week');
  });

  it('lets only the founder enter, and offers a claim when the goal is met', () => {
    expect(draw(standing(), false)).not.toContain('Enter next week');
    expect(draw(standing({ week_gifts: 30 }))).toContain('Claim');
    expect(draw(standing({ in_war: false, foe_name: null }))).toContain('not at war');
  });
});

it('an old save starts with no hall perks', () => {
  const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as { version: number; hallLevel?: number };
  raw.version = 103;
  delete raw.hallLevel;
  expect(upgradeRaw(raw).hallLevel).toBe(0);
});
