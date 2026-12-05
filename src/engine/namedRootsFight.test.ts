import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { MARK_SEC } from '../data/moments';
import { FROST_SLOW, MIRROR_PCT, VEIL_COOLDOWN_SEC, VEIL_GUARD_PCT, type NamedRootId } from '../data/namedRoots';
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

  it('Thunderline: alternating metal and wood builds momentum, the same twice breaks it', () => {
    const g = rooted('thunderline', 'metal', 'wood');
    expect(elementArtRoots(g, 'metal')).toBe(1);
    expect(elementArtRoots(g, 'wood')).toBeCloseTo(1.04);
    expect(elementArtRoots(g, 'metal')).toBeCloseTo(1.08);
    for (let i = 0; i < 6; i++) elementArtRoots(g, i % 2 ? 'metal' : 'wood');
    expect(fightOf(g.state.combat!).momentum).toBe(5);
    expect(elementArtRoots(g, 'metal')).toBe(1);
  });

  it('Deepfrost: three heavy blows taken put the foe’s next attack back a quarter swing; light blows build nothing', () => {
    const g = rooted('deepfrost', 'water', 'earth');
    const c = g.state.combat!;
    const stats = playerStats(g.state, g.mods());
    const timer = c.enemyAttackTimer;
    namedRootTakes(g, 1, stats);
    expect(fightOf(c).frost ?? 0).toBe(0);
    for (let i = 0; i < 3; i++) namedRootTakes(g, stats.maxHp / 2, stats);
    expect(c.enemyAttackTimer).toBeCloseTo(timer + MONSTERS[c.monsterId].attackIntervalSec * FROST_SLOW);
  });

  it('Mirror Lake: the first heavy blow of a boss beaten before lands 20% lighter; a new foe’s does not', () => {
    const g = rooted('mirrorLake', 'water', 'metal');
    const s = g.state;
    const stats = playerStats(s, g.mods());
    const heavy = stats.maxHp / 2;
    expect(namedRootTakes(g, heavy, stats)).toBe(heavy);
    s.combat = newCombatState(s.combat!.monsterId);
    s.stats[`kill_${s.combat.monsterId}`] = 1;
    expect(namedRootTakes(g, heavy, stats)).toBeCloseTo(heavy * (1 - MIRROR_PCT / 100));
    expect(namedRootTakes(g, heavy, stats)).toBe(heavy);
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

  it('Primordial Five-Phase: a whole cycle finds it; awake, each step in order is 4% stronger and the fifth 20%', () => {
    const g = rooted('primordial', 'wood', 'fire', 'earth', 'metal', 'water');
    g.state.rootLife.named = null;
    g.state.legacy.rootsFound = [];
    for (const el of ['wood', 'fire', 'earth', 'metal', 'water']) elementArtRoots(g, el);
    expect(g.state.legacy.rootsFound).toContain('primordial');
    g.state.rootLife.named = 'primordial';
    expect(elementArtRoots(g, 'wood')).toBeCloseTo(1.04);
    expect(elementArtRoots(g, 'fire')).toBeCloseTo(1.08);
    expect(elementArtRoots(g, 'metal')).toBe(1);
    for (const el of ['wood', 'fire', 'earth', 'metal']) elementArtRoots(g, el);
    expect(elementArtRoots(g, 'water')).toBeCloseTo(1.2);
  });
});
