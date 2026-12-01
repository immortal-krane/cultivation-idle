import { describe, expect, it } from 'vitest';
import { CODEX_ITEMS, itemSources, itemUses } from './systems/codex';
import { ITEM_LIST } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import { REGIONS } from '../data/combat';
import { ALL_MAP_REGIONS } from '../data/map';
import { regionName } from './systems/map';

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
    // Each place has its own ("Dropped by beasts in…", "Grows wild in…"), and they grow with the world;
    // the rest are a short list. Counted by what they name, since a place can have one of each.
    const hints = new Set(CODEX_ITEMS.flatMap((i) => itemSources(i.id).map((x) => x.hint)));
    const places = [...new Set([...REGIONS.map((r) => r.id), ...ALL_MAP_REGIONS.map((r) => r.id)])].map(regionName);
    expect([...hints].filter((h) => !places.some((p) => h.endsWith(p))).length).toBeLessThan(40);
    for (const i of CODEX_ITEMS) for (const x of itemSources(i.id)) expect(x.hint === x.text && x.page !== null).toBe(false);
  });

  it('names each place once', () => {
    for (const i of CODEX_ITEMS) {
      const texts = itemSources(i.id).map((x) => x.text);
      expect(new Set(texts).size).toBe(texts.length);
    }
  });
});

describe('codex links land on the exact recipe (roadmap stage 39)', () => {
  it('every profession source and use names a recipe that exists, on its own profession page', () => {
    let checked = 0;
    for (const item of ITEM_LIST) {
      if (item.baseId) continue;
      // Every source on a profession page, and every recipe that takes it, lands on that recipe. A use
      // that is not a recipe (Set up, Inscribe, Hatch) opens the profession's own page instead.
      const lines = [...itemSources(item.id), ...itemUses(item.id).filter((u) => u.verb === 'Craft' || u.focus)];
      for (const line of lines) {
        if (!line.page?.startsWith('skill:')) continue;
        expect(line.focus, `${item.id}: ${line.text}`).toMatch(/^recipe:/);
        const action = SKILL_ACTIONS[line.focus!.slice('recipe:'.length)];
        expect(action, `${item.id}: ${line.focus}`).toBeDefined();
        expect(`skill:${action.skill}`).toBe(line.page);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(500);
  });
});
