import { describe, expect, it } from 'vitest';
import { REACTIONS } from '../data/moments';
import { REALMS } from '../data/realms';
import { damageReduction } from '../engine/systems/combat';
import { mechanics } from './mechanics';

describe('the Codex’s How it works', () => {
  it('lists only the reactions you have found and works your damage reduction out as the fight does', () => {
    const [first, ...rest] = REACTIONS;
    const text = mechanics(3, { physical: 500, qi: 200, soul: 0 }, [first.id]).flatMap((p) => p.lines).join('\n');
    expect(text).toContain(first.line);
    for (const x of rest) expect(text).not.toContain(x.line);
    expect(text).toContain(`turns ${Math.round(damageReduction(500, 3, true) * 100)}% of a blow`);
    expect(text).not.toMatch(/undefined|NaN|Infinity%/);
  });

  it('gives the most defence can turn at every realm, the last one too', () => {
    for (const realm of [0, 6, REALMS.length - 1])
      expect(mechanics(realm, { physical: 0, qi: 0, soul: 0 }, [])[0].lines[0]).toContain('75% of a blow at most');
  });
});
