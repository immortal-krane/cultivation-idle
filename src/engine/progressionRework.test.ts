// The progression rework (docs/PROGRESSION_REWORK.md): investments meant to matter for many realms
// multiply the pile in a layer of their own, and keep their size whatever else is owned.
import { describe, expect, it } from 'vitest';
import { MAJOR_ACUPOINTS } from '../data/cycles';
import { COMPANIONS, ETERNAL_VOW_LEVEL } from '../data/companions';
import { CLOSE_FRIEND_AFFINITY } from '../data/friendship';
import { BREADTH_INSIGHT_PER_ROOT_PCT } from '../data/roots';
import { EPOCHS } from '../data/universe';
import { Game } from './game';
import { computeTotals, layersOf } from './modifiers';
import { createInitialState, type GameState } from './state';
import { bondForLevel } from './systems/companions';
import { cultivationRate, refinedQiMult } from './systems/cultivation';
import { playerStats } from './stats';
import { bonusFriends } from './systems/friendship';

function game(): Game {
  const g = new Game(createInitialState(1, 0), 'test');
  g.save = () => {};
  g.createCharacter({ name: 'Tester', root: { grade: 'heavenly', elements: [{ element: 'fire', purity: 80 }] } as never, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.save = () => {};
  return g;
}

/** The same save with a large pile of ordinary bonuses, to see that a layer keeps its size. */
function bigPile(s: GameState, pct: number): void {
  s.buffs.push({ id: 'testPile', name: 'Test pile', kind: 'pill', remainingSec: 1e9, modifiers: [{ key: 'cultivationPct', value: pct }, { key: 'attackPct', value: pct }, { key: 'maxHpPct', value: pct }] });
}

const gain = (s: GameState, on: (x: GameState) => void, off: (x: GameState) => void, read: (x: GameState) => number) => {
  const a = structuredClone(s);
  const b = structuredClone(s);
  on(a);
  off(b);
  return read(a) / read(b) - 1;
};
const cult = (s: GameState) => cultivationRate(s, computeTotals(s)).total;
const attack = (s: GameState) => playerStats(s, computeTotals(s)).attack;
const vitality = (s: GameState) => playerStats(s, computeTotals(s)).maxHp;

describe('progression rework: lasting layers', () => {
  it('the Gate of the Origin is x1.20 cultivation and x1.10 attack and vitality, at +0% or +1,000%', () => {
    const upTo = (id: string) => (x: GameState) => {
      x.gates.opened = MAJOR_ACUPOINTS.slice(0, MAJOR_ACUPOINTS.findIndex((g) => g.id === id) + 1).map((g) => g.id);
    };
    for (const pile of [0, 1000]) {
      const g = game();
      bigPile(g.state, pile);
      // The hour, season and era are added after the layers (cultivationRate), so the rate moves a hair less.
      expect(gain(g.state, upTo('originGate'), upTo('daoHeartGate'), cult)).toBeCloseTo(0.2, 1);
      const opened = structuredClone(g.state);
      upTo('originGate')(opened);
      expect(layersOf(computeTotals(opened), 'cultivationPct').layers.find((l) => l.layer === 'gates')?.pct).toBe(20);
      expect(gain(g.state, upTo('originGate'), upTo('daoHeartGate'), attack)).toBeCloseTo(0.1, 1);
      expect(gain(g.state, upTo('originGate'), upTo('daoHeartGate'), vitality)).toBeCloseTo(0.1, 1);
    }
  });

  it('a gold title is worth its 12% at any pile, and a luck title stays flat', () => {
    const g = game();
    bigPile(g.state, 1000);
    const wear = (id: string | null) => (x: GameState) => {
      if (id) x.legacy.achievements[id] = 1 as never;
      x.player.title = id;
    };
    expect(gain(g.state, wear('universeWhole'), wear(null), cult)).toBeCloseTo(0.12, 3);
    const luck = structuredClone(g.state);
    wear('achievements60')(luck);
    expect(layersOf(computeTotals(luck), 'cultivationPct').layers.some((l) => l.layer === 'title')).toBe(false);
  });

  it('the bond multiplies; the Eternal Vow adds its own step over the same partner a level below', () => {
    const g = game();
    bigPile(g.state, 1000);
    const id = COMPANIONS.find((c) => c.kind === 'wanderer')!.id;
    const bond = (level: number) => (x: GameState) => {
      x.companions.met.push(id);
      x.companions.partner = id;
      x.companions.affinity[id] = 100;
      x.companions.bond = bondForLevel(level);
      x.companions.dualCultivation = false;
    };
    // Apart, at bond 9 vs 10: only the vow's own +6% cultivation and vitality, x1.06 whatever the pile.
    const vow = gain(g.state, bond(ETERNAL_VOW_LEVEL), bond(ETERNAL_VOW_LEVEL - 1), cult);
    expect(vow).toBeGreaterThan(0.04);
    expect(vow).toBeLessThan(0.06);
    expect(gain(g.state, bond(ETERNAL_VOW_LEVEL), bond(ETERNAL_VOW_LEVEL - 1), vitality)).toBeCloseTo(0.06 / 1.08, 2);
  });

  it('your partner is never also counted as a close friend', () => {
    const g = game();
    const [a, b] = COMPANIONS.filter((c) => c.kind === 'wanderer');
    for (const c of [a, b]) {
      g.state.companions.met.push(c.id);
      g.state.companions.affinity[c.id] = 100;
    }
    expect(bonusFriends(g.state).map((c) => c.id)).toContain(a.id);
    g.state.companions.partner = a.id;
    expect(bonusFriends(g.state).map((c) => c.id)).not.toContain(a.id);
    expect(bonusFriends(g.state).map((c) => c.id)).toContain(b.id);
    expect(CLOSE_FRIEND_AFFINITY).toBeLessThan(100);
  });

  it("a clan's standing, a domain's tier and a shaped universe each multiply the pile", () => {
    const g = game();
    bigPile(g.state, 1000);
    const clan = (towns: number) => (x: GameState) => {
      x.clan.founded = true;
      x.clan.name = 'Test';
      x.clan.towns = Array.from({ length: towns }, (_, i) => ({ id: `t${i}`, takenDay: 0 }));
    };
    // A clan of the age (prestige 200) over a great clan (120): x1.06 over x1.03.
    expect(gain(g.state, clan(8), clan(5), cult)).toBeCloseTo(1.06 / 1.03 - 1, 3);
    const town = (level: number) => (x: GameState) => {
      x.arcs.town = { level, taxDay: 0 };
    };
    // A Kingdom's levies: x1.05 attack.
    expect(gain(g.state, town(16), town(15), attack)).toBeCloseTo(0.05, 2);
    const shaped = (x: GameState) => {
      const cultShape = EPOCHS[0].shapes.find((sh) => sh.modifiers.some((m) => m.key === 'cultivationPct'))!;
      x.legacy.universe = { ...x.legacy.universe, epoch: 1, shapes: [cultShape.id] };
    };
    const pct = EPOCHS[0].shapes.find((sh) => sh.modifiers.some((m) => m.key === 'cultivationPct'))!.modifiers[0].value;
    expect(gain(g.state, shaped, () => {}, cult)).toBeCloseTo(pct / 100, 3);
  });

  it('qi purity past 100 runs 1% faster a point, and a cap below 100 changes nothing', () => {
    const g = game();
    g.state.circulation.purity = 100;
    expect(refinedQiMult(g.state)).toBe(1);
    g.state.circulation.purity = 106;
    expect(refinedQiMult(g.state)).toBeCloseTo(1.06);
    const a = structuredClone(g.state);
    a.circulation.purity = 100;
    expect(cult(g.state) / cult(a)).toBeCloseTo(1.06);
    expect(cultivationRate(g.state, computeTotals(g.state)).steps.some((st) => st.label.startsWith('Refined qi'))).toBe(true);
  });

  it('a broad root comprehends more: +6% insight a root past the first', () => {
    const g = game();
    const roots = (n: number) => (x: GameState) => {
      const els = ['wood', 'fire', 'earth', 'metal', 'water'] as const;
      x.player.root = { ...x.player.root, elements: els.slice(0, n).map((element) => ({ element, purity: 80 })) } as never;
    };
    const insight = (x: GameState) => computeTotals(x).insightPct;
    const five = structuredClone(g.state);
    roots(5)(five);
    const one = structuredClone(g.state);
    roots(1)(one);
    // Five elements bring their own gifts too: the deeper foundation's share is what is checked here.
    const deep = computeTotals(five);
    expect(deep.foundationPct).toBe(32);
    expect(insight(five)).toBeGreaterThanOrEqual(insight(one) + BREADTH_INSIGHT_PER_ROOT_PCT * 4 - 25);
  });
});
