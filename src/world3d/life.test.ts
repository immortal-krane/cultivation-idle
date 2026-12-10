import { describe, expect, it } from 'vitest';
import { lifeAt } from './life';
import { siteFor } from './site';

// The small life of a place (life.ts).

const kinds = (l: { kind: string }[]) => l.map((x) => x.kind);

describe('the life of a place', () => {
  it('fireflies after dark and butterflies on a fair day, where things live', () => {
    const site = siteFor('azureFoothills');
    expect(kinds(lifeAt(site, { night: 1, season: 'summer', weather: 'clear' }))).toContain('fireflies');
    expect(kinds(lifeAt(site, { night: 1, season: 'summer', weather: 'clear' }))).not.toContain('butterflies');
    expect(kinds(lifeAt(site, { night: 0, season: 'summer', weather: 'clear' }))).toContain('butterflies');
    expect(kinds(lifeAt(site, { night: 0, season: 'summer', weather: 'clear' }))).not.toContain('fireflies');
  });

  it('nothing flies in the rain', () => {
    const wet = kinds(lifeAt(siteFor('azureFoothills'), { night: 1, season: 'summer', weather: 'rain' }));
    expect(wet).not.toContain('fireflies');
    expect(wet).not.toContain('butterflies');
  });

  it('blossom off the foothills in spring, leaves in autumn, pollen in the jungle by day', () => {
    expect(kinds(lifeAt(siteFor('azureFoothills'), { night: 0, season: 'spring', weather: 'clear' }))).toContain('petals');
    expect(kinds(lifeAt(siteFor('azureFoothills'), { night: 0, season: 'autumn', weather: 'clear' }))).toContain('leaves');
    expect(kinds(lifeAt(siteFor('venomJungle'), { night: 0, season: 'summer', weather: 'clear' }))).toContain('pollen');
  });

  it('ghost lights drift over the fens, faint by day and thick after dark, and nowhere else', () => {
    const fens = siteFor('ghostlightFens');
    const day = lifeAt(fens, { night: 0, season: 'summer', weather: 'rain' }).find((l) => l.kind === 'ghostlights');
    const night = lifeAt(fens, { night: 1, season: 'summer', weather: 'clear' }).find((l) => l.kind === 'ghostlights');
    expect(day!.strength).toBeLessThan(night!.strength);
    expect(kinds(lifeAt(siteFor('blackwindMarsh'), { night: 1, season: 'summer', weather: 'clear' }))).not.toContain('ghostlights');
  });

  it('embers rise in the lava lands, day and night, and nothing there flies', () => {
    for (const night of [0, 1]) {
      const l = kinds(lifeAt(siteFor('emberWastes'), { night, season: 'summer', weather: 'clear' }));
      expect(l).toEqual(['embers']);
    }
    expect(lifeAt(siteFor('frostpeak'), { night: 1, season: 'summer', weather: 'clear' })).toEqual([]);
  });
});
