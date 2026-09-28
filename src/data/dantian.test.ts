import { describe, expect, it } from 'vitest';
import { DANTIAN_ORDER, dantianLook, dantianStage } from './dantian';
import { CORE_GRADES, REALMS } from './realms';

const none = { foundationGrade: null, coreGrade: null, soulStrength: null };

describe('the dantian, realm by realm', () => {
  it('never goes backwards as the realms climb, and reaches every stage', () => {
    const seen = REALMS.map((_, r) => DANTIAN_ORDER.indexOf(dantianStage(r)));
    for (let r = 1; r < seen.length; r++) expect(seen[r], `${REALMS[r].name} looks less advanced than the realm below it`).toBeGreaterThanOrEqual(seen[r - 1]);
    expect(new Set(seen.map((i) => DANTIAN_ORDER[i]))).toEqual(new Set(DANTIAN_ORDER));
  });

  it('matches the realms whose names say what should be there', () => {
    const at = (name: string) => dantianStage(REALMS.findIndex((r) => r.name === name));
    expect(at('Foundation Establishment')).toBe('pool');
    expect(at('Core Formation')).toBe('core');
    expect(at('Nascent Soul')).toBe('soul');
    expect(at('Spirit Severing')).toBe('severed');
    expect(at('Earth Immortal')).toBe('immortal');
    expect(at('Dao Ancestor')).toBe('ancestor');
  });

  it('names the grade you earned, and shines by it', () => {
    const core = REALMS.findIndex((r) => r.name === 'Core Formation');
    const best = dantianLook(core, { ...none, coreGrade: CORE_GRADES[0].id });
    const worst = dantianLook(core, { ...none, coreGrade: CORE_GRADES[CORE_GRADES.length - 1].id });
    expect(best.title).toBe(CORE_GRADES[0].name);
    expect(best.radiance).toBeGreaterThan(worst.radiance);
    expect(worst.radiance).toBeGreaterThan(0);
  });

  it('shows a cracked foundation as cracked', () => {
    const f = REALMS.findIndex((r) => r.name === 'Foundation Establishment');
    expect(dantianLook(f, { ...none, foundationGrade: 'cracked' }).cracked).toBe(true);
    expect(dantianLook(f, { ...none, foundationGrade: 'perfect' }).cracked).toBe(false);
  });

  it('gives the immortal halo more rings the higher you go, up to three', () => {
    const rings = REALMS.map((_, r) => dantianLook(r, none).rings);
    for (let r = 1; r < rings.length; r++) expect(rings[r]).toBeGreaterThanOrEqual(rings[r - 1]);
    expect(Math.max(...rings)).toBe(3);
  });
});
