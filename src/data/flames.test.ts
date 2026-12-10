import { describe, expect, it } from 'vitest';
import { DUNGEONS } from './dungeons';
import { ITEM_LIST } from './items';
import { MONSTERS } from './combat';

describe('crafting flames', () => {
  const flames = ITEM_LIST.filter((i) => i.tool?.kind === 'flame');

  it('every flame can be found: a dungeon chest or a beast drops it', () => {
    for (const f of flames) {
      const inChest = DUNGEONS.some((d) => d.chest.loot.some((l) => l.itemId === f.id) || d.firstClear.some((c) => c.itemId === f.id));
      const dropped = Object.values(MONSTERS).some((m) => m.loot.some((l) => l.itemId === f.id));
      expect(inChest || dropped, `${f.name} has no source`).toBe(true);
    }
  });

  it('there is a +40 flame, and a dungeon chest holds it', () => {
    const top = flames.find((f) => f.tool?.quality === 40);
    expect(top).toBeDefined();
    expect(DUNGEONS.some((d) => d.chest.loot.some((l) => l.itemId === top!.id))).toBe(true);
  });
});
