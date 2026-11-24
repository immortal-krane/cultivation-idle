import { describe, expect, it } from 'vitest';
import { MONSTERS, TECHNIQUES } from '../data/combat';
import { Game } from './game';
import { createInitialState } from './state';
import { newCombatState, tickCombat } from './systems/combat';
import { techniqueEffects } from '../ui/techniqueEffects';

// Miasma Cloud lingers: foes that spawn while it hangs start envenomed.

const FOE = Object.keys(MONSTERS)[0];

function cast(): Game {
  const g = new Game(createInitialState(31, 0), 'test');
  g.state.created = true;
  g.state.player.activePath = 'poison';
  g.state.player.loadout = ['miasmaCloud', null, null, null];
  g.state.player.qi = 1e9;
  g.state.action = { type: 'combat', regionId: 'x' } as never;
  g.state.combat = newCombatState(FOE);
  g.state.combat.enemyHp = 1e12;
  for (let i = 0; i < 20 && !g.state.combat.cloud; i++) {
    g.state.player.hp = 1e9;
    tickCombat(g, 0.1);
  }
  return g;
}

function nextFoe(g: Game): number {
  const c = g.state.combat!;
  c.enemyHp = 1e12;
  c.respawnSec = 0.05;
  g.state.player.hp = 1e9;
  tickCombat(g, 0.1);
  return c.effects.venom;
}

describe('Miasma Cloud', () => {
  it('envenoms the next foe spawned inside the window, not one after it', () => {
    const g = cast();
    const c = g.state.combat!;
    expect(c.cloud).toBeDefined();
    const stacks = c.cloud!.stacks;
    expect(stacks).toBe(TECHNIQUES.miasmaCloud.venomStacks);
    c.effects.venom = 0;
    expect(nextFoe(g)).toBeGreaterThanOrEqual(stacks);
    // Wait the cloud out (the cooldown keeps it from being cast again for the length of the cloud).
    c.cooldowns.miasmaCloud = 1e9;
    c.cloud!.sec = 0.05;
    g.state.player.hp = 1e9;
    tickCombat(g, 0.2);
    expect(c.cloud).toBeUndefined();
    c.effects.venom = 0;
    expect(nextFoe(g)).toBe(0);
  });

  it('a card says what the cloud does, matching the art', () => {
    const t = TECHNIQUES.miasmaCloud;
    expect(t.lingerSec).toBeGreaterThan(0);
    expect(t.description).toContain(`${t.lingerSec}s`);
    expect(techniqueEffects(t).join(' ')).toContain(`hangs for ${t.lingerSec}s`);
  });
});
