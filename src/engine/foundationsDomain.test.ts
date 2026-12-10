import { describe, expect, it } from 'vitest';
import { ABILITY_LEVEL, LIFE_COOLDOWN_SEC } from '../data/daoAbilities';
import { MONSTERS } from '../data/combat';
import { Game } from './game';
import { createInitialState } from './state';
import { abilityValue } from './systems/daoAbilities';
import { nextFightLine, nextFightPreview } from './systems/daoFightPreview';

// the Foundations audit, 8 Dec 2026: the Dao page previews the next fight's domain and abilities.
describe('the Foundations audit: next fight preview', () => {
  it('names the queued foe, the chosen domain, slots used and each cooldown', () => {
    const g = new Game(createInitialState(7, 0), 'test');
    g.state.created = true;
    const s = g.state;
    s.player.realm = 6;
    s.daos.fire.level = ABILITY_LEVEL;
    s.daos.life.level = ABILITY_LEVEL;
    s.legacy.daoBuild.combat = ['life'];
    g.chooseDomainDao('fire');
    s.daoPowers.cooldowns.life = 90;
    const monsterId = Object.keys(MONSTERS)[0];
    s.activityQueue.push({ kind: 'fight', regionId: 'x', monsterId, qty: 1, done: 0 });
    g.invalidate();
    expect(abilityValue(s, 'life')).toBeGreaterThan(0);

    const p = nextFightPreview(s);
    expect(p.foe).toBe(MONSTERS[monsterId].name);
    expect(p.slotsUsed).toBe(1);
    expect(p.slotsTotal).toBeGreaterThanOrEqual(1);
    expect(p.domain?.chosen).toBe(true);
    expect(p.domain?.name).toBe('Fire Domain');
    expect(p.abilities[0]).toMatchObject({ readyInSec: 90, cooldownSec: LIFE_COOLDOWN_SEC });
    const line = nextFightLine(p);
    expect(line).toContain(`Next fight, vs ${MONSTERS[monsterId].name}: your Fire Domain adds +`);
    expect(line).toContain('ready in 2m');
  });
});
