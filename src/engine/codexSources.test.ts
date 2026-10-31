import { describe, expect, it } from 'vitest';
import { CODEX_ITEMS, itemSources } from './systems/codex';
import { REGIONS } from '../data/combat';

// The complete codex (the roadmap): every item says where it comes from. An item added without a
// way to get it would have an empty card, and a player hunting for it would have nowhere to look.

describe('where things come from', () => {
  it('names at least one source for every item in the codex', () => {
    const none = CODEX_ITEMS.filter((i) => itemSources(i.id).length === 0).map((i) => i.id);
    expect(none, 'items nothing in the game hands out').toEqual([]);
  });

  it('says where a herb grows, who drops it and who sells it, and links to the page', () => {
    const grass = itemSources('spirit_grass');
    expect(grass.some((x) => x.page === 'skill:herbGathering')).toBe(true);
    expect(grass.some((x) => x.page === 'combat' && /Dropped in/.test(x.text))).toBe(true);
    expect(grass.some((x) => /market/.test(x.text))).toBe(true);
  });

  it('gives an unfound item a hint of where to look, not the full line that names the recipe or beast', () => {
    // A hint is a kind of place ("Made in Alchemy", "Dropped by beasts in the Ember Wastes"): drawn
    // from a short list, never the recipe, the beasts or the towns the full line names.
    // One for each hunting ground, which grow with the world, and a short list besides.
    const hints = new Set(CODEX_ITEMS.flatMap((i) => itemSources(i.id).map((x) => x.hint)));
    expect(hints.size - REGIONS.length).toBeLessThan(70);
    for (const i of CODEX_ITEMS) for (const x of itemSources(i.id)) expect(x.hint === x.text && x.page !== null).toBe(false);
  });

  it('names each place once', () => {
    for (const i of CODEX_ITEMS) {
      const texts = itemSources(i.id).map((x) => x.text);
      expect(new Set(texts).size).toBe(texts.length);
    }
  });
});
