import { describe, expect, it } from 'vitest';
import { BATH_RECIPES, BODY_REALMS } from '../data/bodyRoad';
import { MONSTERS } from '../data/combat';
import { FORMATIONS } from '../data/formations';
import { GLYPH_KINDS } from '../data/enchanting';
import { AFFIX_FAMILIES } from '../data/gearAffixes';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import { SOUL_REALM } from '../data/soul';
import { newSimGame } from './balance/sim';
import { computeTotals } from './modifiers';
import { progressPerSession } from './systems/physique';
import { soulRate } from './systems/soul';

// Soul and Body training speed from four kinds of source, and baths that arrive in time (players, 2026-11-21).

describe('training speed', () => {
  it('each road has a pill, an array, a glyph and a forged stat, each a different kind of use', () => {
    for (const key of ['temperingPct', 'soulPacePct'] as const) {
      const pill = Object.values(ITEMS).find((i) => i.pill?.buff?.modifiers.some((m) => m.key === key));
      expect(pill?.pill?.buff?.durationSec, key).toBeLessThanOrEqual(3600);
      expect(Object.values(SKILL_ACTIONS).some((a) => a.outputs.some((o) => o.itemId === pill!.id))).toBe(true);
      const array = Object.values(FORMATIONS).find((f) => f.modifiers.some((m) => m.key === key))!;
      expect(array.upkeepPerHour).toBeGreaterThan(0);
      expect(ITEMS[`disc_${array.id}`]).toBeTruthy();
      expect(Object.values(SKILL_ACTIONS).some((a) => a.outputs.some((o) => o.itemId === `disc_${array.id}`))).toBe(true);
      expect(GLYPH_KINDS.some((k) => k.key === key)).toBe(true);
      expect(AFFIX_FAMILIES.some((f) => f.key === key)).toBe(true);
    }
  });

  it('Soul cultivation speed reaches the soul\'s pace, and tempering speed the body\'s', () => {
    const g = newSimGame(2);
    const s = g.state;
    s.player.realm = SOUL_REALM;
    const soulBefore = soulRate(s, computeTotals(s));
    const bodyBefore = progressPerSession(g);
    s.buffs.push({ id: 'stillSoul', name: 'Still Soul', kind: 'pill', remainingSec: 600, modifiers: [{ key: 'soulPacePct', value: 40 }] });
    s.buffs.push({ id: 'ironMarrow', name: 'Iron Marrow', kind: 'pill', remainingSec: 600, modifiers: [{ key: 'temperingPct', value: 40 }] });
    g.invalidate();
    expect(soulRate(s, g.mods()) / soulBefore).toBeCloseTo(1.4, 1);
    expect(progressPerSession(g)).toBeGreaterThan(bodyBefore);
  });
});

describe('the baths', () => {
  it('each can be brewed from what drops by the realm it serves', () => {
    const first = new Map<string, number>();
    for (const m of Object.values(MONSTERS)) for (const l of m.loot) first.set(l.itemId, Math.min(first.get(l.itemId) ?? 99, m.realm));
    for (const a of Object.values(SKILL_ACTIONS)) if (!a.inputs.length) for (const o of a.outputs) first.set(o.itemId, Math.min(first.get(o.itemId) ?? 99, a.realmReq ?? 0));
    for (const b of BODY_REALMS) {
      const rec = BATH_RECIPES.find((r) => r.outputs[0].itemId === b.bath);
      if (!rec) continue;
      for (const i of rec.inputs) expect(first.get(i.itemId) ?? 0, `${rec.name}: ${i.itemId}`).toBeLessThanOrEqual(b.qiRealm);
    }
  });
});
