import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { Game } from './game';
import { createInitialState, type Blow } from './state';
import { newCombatState, tickCombat } from './systems/combat';

// Combat that shows what happened (roadmap stage 43, release 1): a wind-up is sent before each
// attack, so the screen can show the tell before the impact; it is only shown, never felt.

const FOE = Object.keys(MONSTERS)[0];

function fight(record: boolean): { game: Game; seen: Blow[] } {
  const g = new Game(createInitialState(23, 0), 'test');
  g.state.created = true;
  const seen: Blow[] = [];
  if (record) g.blow = (b: Blow) => void seen.push(b);
  else (g as { blow?: unknown }).blow = undefined;
  g.state.action = { type: 'combat', regionId: 'x' } as never;
  g.state.combat = newCombatState(FOE);
  g.state.combat.enemyHp = 1e12;
  for (let i = 0; i < 600; i++) {
    g.state.player.hp = 1e9;
    tickCombat(g, 0.1);
  }
  return { game: g, seen };
}

describe('combat that shows what happened', () => {
  it('every attack of the foe is told by a wind-up first, and every one of yours', () => {
    const { seen } = fight(true);
    const foeAttacks = seen.filter((b) => b.kind === 'struck' || (b.kind === 'miss' && b.by === 'foe'));
    const myAttacks = seen.filter((b) => (b.kind === 'strike' && b.by === 'you' && !b.technique) || (b.kind === 'miss' && b.by === 'you' && !b.technique));
    expect(foeAttacks.length).toBeGreaterThan(5);
    // Each attack follows a wind-up of its own side that no other attack has used.
    for (const by of ['foe', 'you'] as const) {
      let tells = 0;
      let blows = 0;
      for (const b of seen) {
        if (b.kind === 'windup' && b.by === by) tells++;
        const attack = by === 'foe' ? b.kind === 'struck' || (b.kind === 'miss' && b.by === 'foe') : (b.kind === 'strike' && b.by === 'you' && !b.technique) || (b.kind === 'miss' && b.by === 'you' && !b.technique);
        if (attack) {
          blows++;
          expect(tells, `${by} blow ${blows}`).toBeGreaterThanOrEqual(blows);
        }
      }
    }
    expect(myAttacks.length).toBeGreaterThan(5);
  });

  it('the wind-up changes nothing: the same fight with no one watching ends the same', () => {
    const watched = fight(true).game.state;
    const unwatched = fight(false).game.state;
    expect(watched.combat!.enemyHp).toBe(unwatched.combat!.enemyHp);
    expect(watched.stats.damageTaken).toBe(unwatched.stats.damageTaken);
  });
});
