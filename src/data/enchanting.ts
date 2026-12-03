import { REALMS } from './realms';
import type { EquipSlot, ItemDef, ModifierKey, SkillActionDef } from './types';

// Enchanting (XjoeCZOP's idea, approved 2026-11-06): the thirteenth profession. An enchanter inscribes
// glyphs, and a glyph is set into a socket on a gear slot, where it stays whatever you wear there:
// like refinement, it belongs to the slot, not the piece (the game keeps no piece of gear apart from
// another of its kind). See docs/SPEC.md, "Enchanting".
//
// Each slot has its own kinds, so a weapon is made sharper and a robe tougher, never one into the
// other. A kind is set once in a slot at most, so the sockets ask for a choice rather than three of
// the best. Eight grades: four to level 99, four past it with the immortal world's materials.

/** Sockets on each gear slot, and the third that opens at this Enchanting level. */
export const GLYPH_SOCKETS = 2;
export const THIRD_SOCKET_LEVEL = 99;

/** Where a glyph goes: a gear slot, or a gathering tool (data/gatheringTools.ts). */
export type GlyphSlot = EquipSlot | 'tool';

export interface GlyphKind {
  id: string;
  slot: GlyphSlot;
  name: string;
  icon: string;
  key: ModifierKey;
  /** The first grade's value: each grade after multiplies it (GRADE_MULT). */
  value: number;
  /** Where in each grade's band of levels it comes, 0 to 1: the kinds open a few levels apart. */
  offset: number;
  what: string;
}

export const GLYPH_KINDS: GlyphKind[] = [
  { id: 'keen', slot: 'weapon', name: 'Keen Edge', icon: '🗡️', key: 'attackPct', value: 4, offset: 0, what: 'attack' },
  { id: 'eye', slot: 'weapon', name: 'Hunter’s Eye', icon: '🎯', key: 'accuracyPct', value: 5, offset: 0.2, what: 'accuracy' },
  { id: 'fatal', slot: 'weapon', name: 'Fatal Point', icon: '💢', key: 'critChancePct', value: 1, offset: 0.4, what: 'critical chance' },
  { id: 'gale', slot: 'weapon', name: 'Gale Step', icon: '🌬️', key: 'attackSpeedPct', value: 2, offset: 0.6, what: 'attack speed' },
  { id: 'thirst', slot: 'weapon', name: 'Thirsting Blade', icon: '🩸', key: 'lifestealPct', value: 0.5, offset: 0.8, what: 'lifesteal' },
  { id: 'iron', slot: 'robe', name: 'Iron Skin', icon: '🛡️', key: 'maxHpPct', value: 4, offset: 0.1, what: 'health' },
  { id: 'mist', slot: 'robe', name: 'Mist Veil', icon: '🌫️', key: 'evasionPct', value: 5, offset: 0.3, what: 'evasion' },
  { id: 'spring', slot: 'robe', name: 'Living Spring', icon: '💧', key: 'hpRegenPct', value: 5, offset: 0.5, what: 'health regeneration' },
  { id: 'soulward', slot: 'robe', name: 'Soul Ward', icon: '👁️', key: 'soulDefensePct', value: 5, offset: 0.7, what: 'soul defence' },
  { id: 'well', slot: 'treasure', name: 'Deep Well', icon: '🌊', key: 'maxQiPct', value: 5, offset: 0.05, what: 'maximum qi' },
  { id: 'clear', slot: 'treasure', name: 'Clear Stream', icon: '🫧', key: 'qiRegenPct', value: 5, offset: 0.35, what: 'qi regeneration' },
  { id: 'fortune', slot: 'treasure', name: 'Lucky Find', icon: '🍀', key: 'lootChancePct', value: 2, offset: 0.55, what: 'loot chance' },
  // Worn help for the slower roads (players, 2026-11-21).
  { id: 'hide', slot: 'robe', name: 'Tempered Hide', icon: '🦴', key: 'temperingPct', value: 3, offset: 0.9, what: 'tempering speed' },
  { id: 'still', slot: 'treasure', name: 'Still Spirit', icon: '🪷', key: 'soulPacePct', value: 3, offset: 0.9, what: 'soul cultivation speed' },
  { id: 'craft', slot: 'treasure', name: 'Steady Hands', icon: '🤲', key: 'skillSpeedPct', value: 2, offset: 0.75, what: 'profession speed' },
  // On a gathering tool, for that tool's work alone (systems/enchanting.ts, gatherToolBonus).
  { id: 'swing', slot: 'tool', name: 'Swift Swing', icon: '💨', key: 'skillSpeedPct', value: 3, offset: 0.15, what: 'speed at that tool’s work' },
  { id: 'bounty', slot: 'tool', name: 'Bountiful', icon: '🧺', key: 'gatherYieldPct', value: 1.5, offset: 0.45, what: 'chance of a double haul at that tool’s work' },
];

/** Each grade's level band, realm, value and materials. The four past 99 open together, as every profession's do (data/pastNinetyNine.ts). */
export const GLYPH_GRADES = [
  { roman: 'I', from: 1, span: 24, realm: 0, mult: 1, ore: 'copper_ore', herb: 'spirit_grass', price: 15 },
  { roman: 'II', from: 25, span: 24, realm: 1, mult: 1.75, ore: 'spirit_jade', herb: 'jade_ginseng', price: 80 },
  { roman: 'III', from: 50, span: 24, realm: 2, mult: 2.5, ore: 'thunder_crystal', herb: 'ember_ginseng', price: 300 },
  { roman: 'IV', from: 75, span: 24, realm: 3, mult: 3.5, ore: 'golden_essence_ore', herb: 'dragon_blood_grass', price: 800 },
  { roman: 'V', from: 101, span: 0, realm: 9, mult: 4.5, ore: 'cloud_silver', herb: 'cloudsea_lingzhi', price: 3_000 },
  { roman: 'VI', from: 107, span: 0, realm: 12, mult: 5.5, ore: 'star_core_ore', herb: 'heaven_dao_grass', price: 7_000 },
  { roman: 'VII', from: 113, span: 0, realm: 15, mult: 6.5, ore: 'dao_pattern_ore', herb: 'nine_turn_lotus', price: 16_000 },
  { roman: 'VIII', from: 119, span: 0, realm: 18, mult: 7.5, ore: 'chaos_gold', herb: 'primordial_ginseng', price: 34_000 },
] as const;

export const glyphId = (kind: GlyphKind, grade: number) => `glyph_${kind.id}_${grade + 1}`;
export const glyphValue = (kind: GlyphKind, grade: number) => Math.round(kind.value * GLYPH_GRADES[grade].mult * 10) / 10;
const SLOT_NAMES: Record<GlyphSlot, string> = { weapon: 'your weapon slot', robe: 'your robe slot', treasure: 'your treasure slot', tool: 'a tool: an axe, pickaxe, sickle, leash, divining board, spirit hoe, stylus or fishing rod' };

export const GLYPH_ITEMS: ItemDef[] = GLYPH_KINDS.flatMap((k) =>
  GLYPH_GRADES.map((g, i) => ({
    id: glyphId(k, i),
    name: `Glyph of ${k.name} ${g.roman}`,
    category: 'glyph' as const,
    icon: k.icon,
    sellPrice: g.price,
    description: `Set into a socket of ${SLOT_NAMES[k.slot]} on the Enchanting page: +${glyphValue(k, i)}% ${k.what}. It stays there, whatever you change it for.`,
    glyph: { slot: k.slot, kind: k.id, grade: i, modifiers: [{ key: k.key, value: glyphValue(k, i) }] },
  })),
);

/** A level's work: a little longer and better paid the higher it is, in step with the other crafts. */
export function glyphActions(): SkillActionDef[] {
  return GLYPH_KINDS.flatMap((k) =>
    GLYPH_GRADES.map((g, i) => {
      const past = i >= 4;
      const level = past ? g.from : Math.max(1, Math.round(g.from + k.offset * g.span));
      const intervalSec = past ? 17 + (i - 4) : Math.round((6 + level / 4) * 2) / 2;
      const xp = past ? [1300, 1800, 2400, 3200][i - 4] : Math.round(intervalSec * (3 + level * 0.4));
      const n = 2 + Math.floor(i / 2);
      return {
        id: `ench_${k.id}_${i + 1}`,
        skill: 'enchanting' as const,
        name: `Glyph of ${k.name} ${g.roman}`,
        icon: k.icon,
        level,
        intervalSec,
        xp,
        // The first realm whose ceiling holds the level (data/realms.ts, skillCap).
        realmReq: Math.max(g.realm, REALMS.findIndex((r) => r.skillCap >= level)) || undefined,
        inputs: [
          { itemId: g.ore, qty: n },
          { itemId: g.herb, qty: n },
        ],
        outputs: [{ itemId: glyphId(k, i), qty: 1 }],
      };
    }),
  );
}
