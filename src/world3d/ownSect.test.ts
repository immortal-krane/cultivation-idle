import { describe, expect, it } from 'vitest';
import { inside } from './controller';
import { ownSectPeople } from './people';
import { HOME_RADIUS, OWN_SECT_REGION, ownSectSite } from './site';
import { slopeAt } from './terrain';
import { Walker } from './walker';

// The sect you founded, as a place to walk (Roadmap stage 3): built from its halls as they stand,
// with its disciples at their duties.

const duties = ['guarding', 'alchemy', 'gathering', 'cultivating'] as const;

function sect(halls: Record<string, number>, disciples = 0) {
  return {
    ownSect: {
      name: 'Cloud-Piercing Sect',
      alignment: 'righteous',
      specialty: 'sword',
      halls,
      disciples: Array.from({ length: disciples }, (_, i) => ({ uid: i + 1, name: `Disciple ${i + 1}`, gender: (i % 2 ? 'female' : 'male') as 'male' | 'female', duty: duties[i % duties.length] })),
    },
  };
}

describe('your sect, as a place', () => {
  it('stands the halls you have built, and leaves a plot where you have not', () => {
    const site = ownSectSite(sect({ discipleHall: 2, alchemyHall: 0, scripturePavilion: 3 }));
    expect(site.regionId).toBe(OWN_SECT_REGION);
    expect(site.pieces.some((p) => p.kind === 'hall' && p.label === 'Disciple Hall')).toBe(true);
    expect(site.pieces.some((p) => p.kind === 'hall' && p.label === 'Alchemy Hall')).toBe(false);
    expect(site.pieces.find((p) => p.kind === 'pagoda')?.storeys).toBe(5);
    expect(site.places.map((p) => p.name)).toContain('Alchemy Hall (not yet built)');
    expect(site.places.map((p) => p.name)).toContain('Disciple Hall · level 2');
    // Its gate bears its name, and its main hall's door leads back to its page.
    expect(site.pieces.find((p) => p.kind === 'gate')?.label).toBe('Cloud-Piercing Sect');
    expect(site.doors.filter((d) => d.home)).toHaveLength(1);
  });

  it('is built anew from the halls as they stand', () => {
    const before = ownSectSite(sect({ treasureVault: 0 }));
    const after = ownSectSite(sect({ treasureVault: 1 }));
    expect(before.places.some((p) => p.name === 'Treasure Vault (not yet built)')).toBe(true);
    expect(after.places.some((p) => p.name === 'Treasure Vault · level 1')).toBe(true);
  });

  it('sets you down on level ground before the gate, outside the walls', () => {
    const site = ownSectSite(sect({}));
    const w = new Walker(site);
    expect(Math.hypot(w.mover.x, w.mover.z)).toBeGreaterThan(HOME_RADIUS);
    expect(inside(w.mover.x, w.mover.z, site.solids, 0.4)).toBe(false);
  });
});

describe('your sect’s disciples', () => {
  it('stand at their duties, each somewhere reachable, as many as there is room for', () => {
    const state = sect({ discipleHall: 5, alchemyHall: 3 }, 24);
    const site = ownSectSite(state);
    const people = ownSectPeople(state, site);
    expect(people.npcs.length).toBeGreaterThan(15);
    for (const n of people.npcs) {
      expect(inside(n.x, n.z, site.solids, 0.3), n.name).toBe(false);
      expect(slopeAt(site.land, n.x, n.z), n.name).toBeLessThan(0.45);
      for (const p of n.route ?? []) expect(inside(p.x, p.z, site.solids, 0.3), `${n.name}'s walk`).toBe(false);
      expect(n.lines.length, n.name).toBeGreaterThan(0);
    }
    // The guards are at the gate; the ones cultivating drill.
    const guard = people.npcs.find((n) => n.lines.some((l) => /gate/.test(l)))!;
    expect(guard.z).toBeGreaterThan(HOME_RADIUS * 0.7);
    expect(people.npcs.filter((n) => n.drilling).length).toBeGreaterThan(0);
  });
});
