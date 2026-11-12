import { expect, it } from 'vitest';
import { ITEMS } from './items';
import { SKILL_ACTIONS } from './skills';

// A level 38 Thunder Talisman did less a second than a level 12 Marsh Venom one (Laughterer, 2026-11-12).
it('an attack talisman made at a higher level does more damage a second', () => {
  const rows = Object.values(ITEMS)
    .filter((i) => !i.baseId && i.talisman?.combat?.kind === 'attack')
    .map((i) => {
      const c = i.talisman!.combat as { mult: number; cooldownSec: number };
      return { id: i.id, level: Object.values(SKILL_ACTIONS).find((a) => a.outputs.some((o) => o.itemId === i.id))?.level ?? 0, perSec: c.mult / c.cooldownSec };
    })
    .sort((a, b) => a.level - b.level);
  for (let i = 1; i < rows.length; i++) expect(rows[i].perSec, `${rows[i].id} against ${rows[i - 1].id}`).toBeGreaterThan(rows[i - 1].perSec);
});
