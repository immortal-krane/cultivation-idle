import type { EquipSlot, ItemDef, Modifier, ModifierKey } from './types';

// Gear you build toward (players, 2026-11-21). The game keeps no piece of gear apart from another of
// its kind: every Iron Sword is the same item. So a piece with a forged stat, or a merged one, is an
// item of its own, named after the piece it was made from: `iron_sword@edge3`, `iron_sword@edge3+m1`.
// Two such pieces made the same way stack as one, and a save holds only the name (items.ts builds
// the rest from this file when it is asked for).
//
// - The material chooses the stat (a family): iron for an edge, feathers for speed, and so on.
// - Forging skill chooses how well it takes: a band from I to V, rolled within the range your level
//   reaches (forgeBandRange).
// - A boss's or a secret realm's material gives a trait instead, and pieces worn together with the
//   same trait make a set.
// - Weapons can be merged: two identical pieces, spirit stones and a beast core of the piece's realm,
//   at long odds; both are lost on failure. Twice at most.

export type AffixFamilyId = 'edge' | 'swift' | 'precise' | 'thirst' | 'bulwark' | 'grace' | 'ward' | 'well' | 'temper' | 'stilled';
export type TraitId = 'storm' | 'ascender' | 'tribunal' | 'genesis' | 'abyss';

export interface AffixFamily {
  id: AffixFamilyId;
  slot: EquipSlot;
  name: string;
  key: ModifierKey;
  /** The value at band V from a material of realm 0; each realm of material adds 30% of it. */
  value: number;
  what: string;
  /** The materials that give it, and the realm each is found from. */
  materials: { itemId: string; realm: number }[];
}

export const AFFIX_FAMILIES: AffixFamily[] = [
  { id: 'edge', slot: 'weapon', name: 'Keen', key: 'attackPct', value: 4, what: 'attack', materials: [{ itemId: 'copper_ore', realm: 0 }, { itemId: 'iron_ore', realm: 2 }, { itemId: 'black_iron', realm: 3 }] },
  { id: 'swift', slot: 'weapon', name: 'Swift', key: 'attackSpeedPct', value: 3, what: 'attack speed', materials: [{ itemId: 'thunder_eagle_feather', realm: 3 }] },
  { id: 'precise', slot: 'weapon', name: 'Piercing', key: 'critChancePct', value: 2, what: 'critical chance', materials: [{ itemId: 'frost_wolf_fang', realm: 2 }, { itemId: 'frost_jade', realm: 3 }] },
  { id: 'thirst', slot: 'weapon', name: 'Thirsting', key: 'lifestealPct', value: 0.8, what: 'lifesteal', materials: [{ itemId: 'blood_essence', realm: 1 }, { itemId: 'ember_scale', realm: 2 }] },
  { id: 'bulwark', slot: 'robe', name: 'Bulwark', key: 'maxHpPct', value: 4, what: 'max vitality', materials: [{ itemId: 'boar_tusk', realm: 1 }, { itemId: 'earth_marrow_crystal', realm: 2 }] },
  { id: 'grace', slot: 'robe', name: 'Graceful', key: 'evasionPct', value: 4, what: 'evasion', materials: [{ itemId: 'rabbit_fur', realm: 0 }, { itemId: 'spider_silk', realm: 2 }] },
  { id: 'ward', slot: 'robe', name: 'Warded', key: 'soulDefensePct', value: 5, what: 'soul defence', materials: [{ itemId: 'soul_essence', realm: 1 }, { itemId: 'spirit_shard', realm: 5 }] },
  { id: 'temper', slot: 'robe', name: 'Tempering', key: 'temperingPct', value: 6, what: 'tempering speed', materials: [{ itemId: 'boar_tusk', realm: 1 }, { itemId: 'earth_marrow_crystal', realm: 2 }] },
  { id: 'stilled', slot: 'treasure', name: 'Stilled', key: 'soulPacePct', value: 6, what: 'soul cultivation speed', materials: [{ itemId: 'soul_essence', realm: 1 }, { itemId: 'spirit_shard', realm: 5 }] },
  { id: 'well', slot: 'treasure', name: 'Deep', key: 'maxQiPct', value: 5, what: 'max qi', materials: [{ itemId: 'leviathan_scale', realm: 3 }] },
];

export interface GearTrait {
  id: TraitId;
  name: string;
  /** The special material, and where it is found, said on the forge so it can be sought. */
  itemId: string;
  source: string;
  realm: number;
  /** What one piece with it gives, by slot. */
  piece: Partial<Record<EquipSlot, Modifier[]>>;
  /** The set: what two, and three, worn pieces with it give on top. */
  sets: { pieces: number; modifiers: Modifier[] }[];
}

export const GEAR_TRAITS: GearTrait[] = [
  {
    id: 'storm',
    name: 'Stormkeeper',
    itemId: 'thunder_crystal',
    source: 'The Keeper of the Long Stair, a boss of realm 4',
    realm: 4,
    piece: { weapon: [{ key: 'attackSpeedPct', value: 4 }], robe: [{ key: 'evasionPct', value: 4 }], treasure: [{ key: 'qiRegenPct', value: 6 }] },
    sets: [
      { pieces: 2, modifiers: [{ key: 'attackSpeedPct', value: 8 }, { key: 'critChancePct', value: 3 }] },
      { pieces: 3, modifiers: [{ key: 'attackPct', value: 10 }] },
    ],
  },
  {
    id: 'ascender',
    name: 'Fallen Ascender',
    itemId: 'immortal_jade',
    source: 'The Hall of the Fallen Ascenders, a secret realm of realm 9',
    realm: 9,
    piece: { weapon: [{ key: 'attackPct', value: 5 }], robe: [{ key: 'maxHpPct', value: 6 }], treasure: [{ key: 'maxQiPct', value: 6 }] },
    sets: [
      { pieces: 2, modifiers: [{ key: 'maxHpPct', value: 12 }, { key: 'soulDefensePct', value: 10 }] },
      { pieces: 3, modifiers: [{ key: 'attackPct', value: 12 }] },
    ],
  },
  {
    id: 'tribunal',
    name: 'Jade Tribunal',
    itemId: 'void_iron',
    source: 'The Jade Tribunal, a secret realm of realm 11',
    realm: 11,
    piece: { weapon: [{ key: 'attackPct', value: 7 }], robe: [{ key: 'maxHpPct', value: 7 }], treasure: [{ key: 'accuracyPct', value: 8 }] },
    sets: [
      { pieces: 2, modifiers: [{ key: 'attackPct', value: 14 }, { key: 'accuracyPct', value: 8 }] },
      { pieces: 3, modifiers: [{ key: 'critChancePct', value: 5 }] },
    ],
  },
  {
    id: 'genesis',
    name: 'Genesis',
    itemId: 'genesis_spark',
    source: 'Into the Forge of Genesis, a secret realm of realm 30',
    realm: 30,
    piece: { weapon: [{ key: 'attackPct', value: 9 }], robe: [{ key: 'maxHpPct', value: 9 }], treasure: [{ key: 'maxQiPct', value: 9 }] },
    sets: [
      { pieces: 2, modifiers: [{ key: 'cultivationPct', value: 12 }] },
      { pieces: 3, modifiers: [{ key: 'attackPct', value: 16 }, { key: 'maxHpPct', value: 16 }] },
    ],
  },
  {
    id: 'abyss',
    name: 'Abyssal',
    itemId: 'abyss_pearl',
    source: 'The Long Fall, a secret realm of realm 37',
    realm: 37,
    piece: { weapon: [{ key: 'critChancePct', value: 4 }], robe: [{ key: 'evasionPct', value: 10 }], treasure: [{ key: 'soulDefensePct', value: 10 }] },
    sets: [
      { pieces: 2, modifiers: [{ key: 'soulDefensePct', value: 14 }, { key: 'evasionPct', value: 14 }] },
      { pieces: 3, modifiers: [{ key: 'attackPct', value: 20 }] },
    ],
  },
];

export const TRAIT_BY_ID = Object.fromEntries(GEAR_TRAITS.map((t) => [t.id, t])) as Record<TraitId, GearTrait>;
export const FAMILY_BY_ID = Object.fromEntries(AFFIX_FAMILIES.map((f) => [f.id, f])) as Record<AffixFamilyId, AffixFamily>;

/** Bands I to V, as a share of the material's full value. */
export const BAND_SHARE = [0.6, 0.7, 0.8, 0.9, 1] as const;
export const BAND_NAMES = ['I', 'II', 'III', 'IV', 'V'] as const;
/** What forging a stat or a trait takes beside the material. */
export const AFFIX_MATERIAL_QTY = 8;
export const TRAIT_MATERIAL_QTY = 3;

/** The bands a Forging level can land: the floor and the ceiling both rise with it. */
export function forgeBandRange(level: number): [number, number] {
  const lo = Math.min(2, Math.floor(level / 40));
  const hi = Math.min(4, 1 + Math.floor(level / 25));
  return [lo, hi];
}

/** A family's value at a band, from a material of this realm. */
export function familyValue(f: AffixFamily, band: number, materialRealm: number): number {
  return Math.round(f.value * (1 + 0.3 * materialRealm) * BAND_SHARE[band] * 10) / 10;
}

// ── Merging ──

export const MERGE_MAX = 2;
/** The chance a merge holds, by the tier it would make. */
export const MERGE_CHANCE = [0.3, 0.2] as const;
/**
 * What a merged piece's own numbers are, by tier: bounded, not doubled. Doubling twice made a +15
 * blade with a high roll four times its kind (tested against a crafted piece, 2026-11-21); 1.35 and
 * 1.7 keep a twice-merged blade ahead of a better-grade one without leaving realms behind. The forged
 * stat or trait carries over unchanged, and the runes (+15) stay with the slot, as always.
 */
export const MERGE_MULT = [1, 1.35, 1.7] as const;

// ── The names of forged and merged pieces ──

export interface ForgedParts {
  base: string;
  family?: AffixFamilyId;
  band?: number;
  /** The material's realm, which sets a family's value. */
  matRealm?: number;
  trait?: TraitId;
  merge: number;
}

const PATTERN = /^(.+?)@(?:([a-z]+)([1-5])r(\d+)|t-([a-z]+))?(?:\+m([12]))?$/;

export function parseForged(id: string): ForgedParts | null {
  const m = PATTERN.exec(id);
  if (!m) return null;
  const [, base, fam, band, realm, trait, merge] = m;
  if (fam && !(fam in FAMILY_BY_ID)) return null;
  if (trait && !(trait in TRAIT_BY_ID)) return null;
  return {
    base,
    ...(fam ? { family: fam as AffixFamilyId, band: Number(band) - 1, matRealm: Number(realm) } : {}),
    ...(trait ? { trait: trait as TraitId } : {}),
    merge: merge ? Number(merge) : 0,
  };
}

export function forgedId(p: ForgedParts): string {
  const affix = p.family !== undefined ? `${p.family}${(p.band ?? 0) + 1}r${p.matRealm ?? 0}` : p.trait ? `t-${p.trait}` : '';
  if (!affix && !p.merge) return p.base;
  return `${p.base}@${affix}${p.merge ? `+m${p.merge}` : ''}`;
}

/** A forged or merged piece's item, built from the piece it was made from. */
export function buildForgedItem(id: string, lookup: (id: string) => ItemDef | undefined): ItemDef | undefined {
  const p = parseForged(id);
  if (!p) return undefined;
  const base = lookup(p.base);
  if (!base?.equip) return undefined;
  const mult = MERGE_MULT[p.merge] ?? 1;
  const own = base.equip.modifiers.map((m) => ({ key: m.key, value: Math.round(m.value * mult * 10) / 10 }));
  const extra: Modifier[] = [];
  let label = '';
  if (p.family) {
    const f = FAMILY_BY_ID[p.family];
    extra.push({ key: f.key, value: familyValue(f, p.band ?? 0, p.matRealm ?? 0) });
    label = `${f.name} ${BAND_NAMES[p.band ?? 0]}`;
  } else if (p.trait) {
    const t = TRAIT_BY_ID[p.trait];
    extra.push(...(t.piece[base.equip.slot] ?? []));
    label = t.name;
  }
  const merged = p.merge ? ` +${p.merge}` : '';
  return {
    ...base,
    id,
    baseId: base.baseId ?? p.base,
    name: `${label ? `${label} ` : ''}${base.name}${merged}`,
    sellPrice: Math.round(base.sellPrice * (1 + p.merge) * (label ? 1.5 : 1)),
    description: `${base.description}${label ? ` Forged ${label}.` : ''}${p.merge ? ` Merged ${p.merge === 1 ? 'once' : 'twice'}.` : ''}`,
    equip: { ...base.equip, modifiers: [...own, ...extra] },
  };
}
