import { describe, expect, it } from 'vitest';
import { CROPS } from '../data/farming';
import { REGION_MAP_BY_ID } from '../data/map';
import { MANUALS } from '../data/manuals';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { AGELESS_REALM } from './systems/beyond';
import { manualCompatibility } from './systems/cultivation';
import { teleportBlocker, teleportCost } from './systems/map';

// Player reports, 2026-11-14.

describe('stepping outside time (Mostnongenericname)', () => {
  it('lasts its two hours through the end of a fight', () => {
    const game = newSimGame(3) as unknown as Game;
    game.state.player.realm = AGELESS_REALM;
    expect(game.stepOutsideTime('cultivation')).toBe(true);
    // Meditating ends any fight, which sweeps away the fight's own technique buffs.
    game.meditate();
    expect(game.state.buffs.some((b) => b.id === 'outsideTime')).toBe(true);
  });
});

describe('the teleportation array (O_foR_LiL_olD)', () => {
  it('can send you somewhere you have never been', () => {
    const game = newSimGame(3) as unknown as Game;
    const s = game.state;
    s.player.realm = 30;
    s.spiritStones = 1e30;
    // Any region not yet visited that a road reaches.
    const candidates = Object.keys(REGION_MAP_BY_ID).filter(
      (id) => id !== s.map.regionId && !s.map.visited.includes(id) && Number.isFinite(teleportCost(s, id)),
    );
    expect(candidates.length).toBeGreaterThan(0);
    expect(teleportBlocker(s, candidates[0])).toBeNull();
  });
});

describe('ginseng crops (Laughterer)', () => {
  it('every ginseng-family crop that gathering can give a Hundred-Year Jade Ginseng can give one on the farm', () => {
    for (const id of ['jadeGinseng', 'earthMarrow', 'emberGinseng', 'purpleLingzhi']) {
      expect(CROPS.find((c) => c.id === id)?.bonus?.itemId, id).toBe('hundred_year_ginseng');
    }
  });
});

describe('the Five Elements Primordial Sutra (flawzz, WNGMN05)', () => {
  it('says what it comes to, rather than "for the extra ones"', () => {
    const root = { grade: 'pseudo', elements: ['metal', 'wood', 'water', 'fire', 'earth'].map((element) => ({ element, purity: 50 })) };
    const c = manualCompatibility(root as never, 'fiveElementsPrimordialSutra');
    expect(c.label).toContain('All 5 of its elements held');
    // With its own ×3.6 it is at least as quick as a matched single-element manual of its realm.
    const single = MANUALS.azureDragonArt.cultivationMult * 1.5;
    expect(MANUALS.fiveElementsPrimordialSutra.cultivationMult * c.mult).toBeGreaterThanOrEqual(single);
  });
});

describe('emoji an older device cannot draw (an Earth Marrow Root with no picture)', () => {
  it('every emoji newer than Emoji 12 in the game has an older stand-in', async () => {
    const { OLDER_EMOJI } = await import('../ui/emojiFallback');
    const { readdirSync, readFileSync, statSync } = await import('node:fs');
    const { join } = await import('node:path');
    // Emoji 13 and later: the 1FA96-1FAFF block and the parts of 1FA70-1FA8F after Emoji 12, plus a few elsewhere.
    const isNew = (c: number) =>
      (c >= 0x1fa96 && c <= 0x1faff) || (c >= 0x1fa74 && c <= 0x1fa77) || (c >= 0x1fa7b && c <= 0x1fa7f) || (c >= 0x1fa83 && c <= 0x1fa8f) || [0x1f977, 0x1f978, 0x1f9a3, 0x1f9a4, 0x1f972, 0x1f90c, 0x26a7].includes(c);
    const missing = new Set<string>();
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.tsx?$/.test(f) && !f.includes('.test.') && !p.includes('emojiFallback')) {
          for (const ch of readFileSync(p, 'utf8')) if (isNew(ch.codePointAt(0)!) && !(ch in OLDER_EMOJI)) missing.add(ch);
        }
      }
    };
    walk('src/data');
    expect([...missing]).toEqual([]);
  });

  it('swaps only what the device cannot draw', async () => {
    const { withDrawable } = await import('../ui/emojiFallback');
    expect(withDrawable('🪵', new Map([['🪵', '🌲']]))).toBe('🌲');
    expect(withDrawable('🪵', new Map())).toBe('🪵');
  });
});
