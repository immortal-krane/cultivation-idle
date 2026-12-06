import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { MARK_SEC } from '../data/moments';
import { FROST_SLOW, FROST_STACKS, MIRROR_BOSS_PCT, MOMENTUM_MAX, MOMENTUM_PCT, PRIMAL_CYCLE_PCT, PRIMAL_STEP_PCT, VEIL_COOLDOWN_SEC, VEIL_GUARD_PCT, type NamedRootId } from '../data/namedRoots';
import type { Element } from '../data/types';
import { gearUp, newSimGame } from './balance/sim';
import type { Game } from './game';
import { elementArtRoots, fightOf, mendTo, namedRootTakes, newCombatState } from './systems/combat';
import { fightRead, tickRead, touchElement } from './systems/moments';
import { playerStats } from './stats';

// The named roots of Release 7 inside a fight (data/namedRoots.ts, systems/combat.ts).

/** A Core Formation cultivator with this named root woken, facing a boss. */
function rooted(id: NamedRootId, ...elements: Element[]): Game {
  const g = newSimGame(7);
  const s = g.state;
  s.player.realm = 4;
  gearUp(g, 4);
  s.player.root = { grade: elements.length === 1 ? 'heavenly' : 'earth', elements: elements.map((element) => ({ element, purity: 80 })) };
  s.legacy.rootsFound = [id];
  s.rootLife.named = id;
  const boss = Object.values(MONSTERS).find((m) => m.realm === 4 && m.boss)!;
  s.action = { type: 'combat', regionId: 'x', monsterId: boss.id } as never;
  s.combat = newCombatState(boss.id);
  g.invalidate();
  return g;
}

const maxHp = (g: Game) => playerStats(g.state, g.mods()).maxHp;

describe('named roots in a fight', () => {
  it('Steam made in a fight is marked for the Steam Veil deed', () => {
    const g = rooted('steamVeil', 'fire', 'water');
    touchElement(g, 'fire', 100, 'art', MARK_SEC, 'a');
    touchElement(g, 'water', 100, 'art', MARK_SEC, 'b');
    expect(fightOf(g.state.combat!).steamMade).toBe(true);
  });

  it('Steam Veil: fire then water veils you in evasion, water then fire hardens you, once every 12 s', () => {
    const g = rooted('steamVeil', 'fire', 'water');
    const s = g.state;
    const c = s.combat!;
    elementArtRoots(g, 'fire');
    elementArtRoots(g, 'water');
    expect(s.buffs.some((b) => b.id === 'steamVeil')).toBe(true);
    // Inside the cooldown, the other order does nothing.
    elementArtRoots(g, 'fire');
    expect(fightOf(c).veilGuard ?? 0).toBe(0);
    // After the cooldown: water then fire hardens you instead.
    tickRead(c, VEIL_COOLDOWN_SEC);
    fightOf(c).veilLast = 'water';
    elementArtRoots(g, 'fire');
    expect(fightOf(c).veilGuard).toBeGreaterThan(fightRead(c).clock);
    expect(namedRootTakes(g, 100, playerStats(s, g.mods()))).toBeCloseTo(100 * (1 - VEIL_GUARD_PCT / 100));
  });

  it('Thunderline: alternating metal and wood builds momentum; the same twice loses a step', () => {
    const g = rooted('thunderline', 'metal', 'wood');
    expect(elementArtRoots(g, 'metal')).toBe(1);
    expect(elementArtRoots(g, 'wood')).toBeCloseTo(1 + MOMENTUM_PCT / 100);
    expect(elementArtRoots(g, 'metal')).toBeCloseTo(1 + (2 * MOMENTUM_PCT) / 100);
    for (let i = 0; i < 6; i++) elementArtRoots(g, i % 2 ? 'metal' : 'wood');
    expect(fightOf(g.state.combat!).momentum).toBe(MOMENTUM_MAX);
    expect(elementArtRoots(g, 'metal')).toBeCloseTo(1 + ((MOMENTUM_MAX - 1) * MOMENTUM_PCT) / 100);
  });

  it('Deepfrost: every three blows taken put the foe’s next attack back a quarter swing', () => {
    const g = rooted('deepfrost', 'water', 'earth');
    const c = g.state.combat!;
    const stats = playerStats(g.state, g.mods());
    const timer = c.enemyAttackTimer;
    for (let i = 0; i < FROST_STACKS - 1; i++) namedRootTakes(g, 1, stats);
    expect(c.enemyAttackTimer).toBe(timer);
    namedRootTakes(g, 1, stats);
    expect(c.enemyAttackTimer).toBeCloseTo(timer + MONSTERS[c.monsterId].attackIntervalSec * FROST_SLOW);
    expect(fightOf(c).frost).toBe(0);
  });

  it('Mirror Lake: every blow of a boss beaten before lands 15% lighter; a new foe’s does not', () => {
    const g = rooted('mirrorLake', 'water', 'metal');
    const s = g.state;
    const stats = playerStats(s, g.mods());
    const blow = stats.maxHp / 20;
    expect(namedRootTakes(g, blow, stats)).toBe(blow);
    s.stats[`kill_${s.combat!.monsterId}`] = 1;
    expect(namedRootTakes(g, blow, stats)).toBeCloseTo(blow * (1 - MIRROR_BOSS_PCT / 100));
    expect(namedRootTakes(g, blow, stats)).toBeCloseTo(blow * (1 - MIRROR_BOSS_PCT / 100));
    expect(fightOf(s.combat!).mirrored).toBe(true);
  });

  it('Withered Spring: healing past full vitality is counted, and only with the root awake', () => {
    const g = rooted('witheredSpring', 'wood');
    const hp = maxHp(g);
    expect(mendTo(g.state, hp, hp + 300)).toBe(hp);
    expect(fightOf(g.state.combat!).overflow).toBe(300);
    g.state.rootLife.named = null;
    mendTo(g.state, hp, hp + 300);
    expect(fightOf(g.state.combat!).overflow).toBe(300);
  });

  it('Primordial Five-Phase: four elements then one more close the cycle and find it; awake, each new element a step and the closer 40%', () => {
    const g = rooted('primordial', 'wood', 'fire', 'earth', 'metal', 'water');
    g.state.rootLife.named = null;
    g.state.legacy.rootsFound = [];
    for (const el of ['metal', 'wood', 'wood', 'water', 'fire', 'earth']) elementArtRoots(g, el);
    expect(g.state.legacy.rootsFound).toContain('primordial');
    g.state.rootLife.named = 'primordial';
    expect(elementArtRoots(g, 'fire')).toBe(1);
    expect(elementArtRoots(g, 'water')).toBeCloseTo(1 + PRIMAL_STEP_PCT / 100);
    // A repeat holds the step it stands on.
    expect(elementArtRoots(g, 'water')).toBeCloseTo(1 + PRIMAL_STEP_PCT / 100);
    expect(elementArtRoots(g, 'earth')).toBeCloseTo(1 + (2 * PRIMAL_STEP_PCT) / 100);
    expect(elementArtRoots(g, 'wood')).toBeCloseTo(1 + (3 * PRIMAL_STEP_PCT) / 100);
    expect(elementArtRoots(g, 'wood')).toBeCloseTo(1 + PRIMAL_CYCLE_PCT / 100);
    expect(elementArtRoots(g, 'metal')).toBe(1);
  });
});
