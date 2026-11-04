import { REALMS, realmTitle } from './realms';
import type { ShopEntry } from './sects';
import type { EquipSlot, ItemDef, Modifier, ModifierKey, WeaponType } from './types';

/**
 * Sect gear (the owner's choice, 2026-10-18; players asked for gear only a sect's own shop sells):
 * each of the six sects makes its own set in its specialty, a weapon, a robe and a charm for each
 * band of the late realms, exchanged for contribution in its treasury at rank and sold nowhere
 * else. No market, forge or auction carries them.
 *
 * Made to the standard of a Superior forging (EQUIP_GRADES), a little behind a Flawless one, with
 * the sect's own touch on every piece and a set bonus in its specialty. The robe and the charm make
 * a pair on their own, so a sect's gear is worth wearing on any path; the weapon is in the sect's
 * own style and completes the set for those who fight with it.
 */

/** Each band: the sect rank that opens it, the realm its pieces are made for, and what each costs. */
export const SECT_GEAR_BANDS = [
  { rank: 5, title: 'Grand Elder’s', realm: 6, cost: 20_000 },
  { rank: 6, title: 'Supreme Elder’s', realm: 9, cost: 50_000 },
  { rank: 7, title: 'Protector’s', realm: 13, cost: 110_000 },
  { rank: 8, title: 'Ancestor’s', realm: 15, cost: 220_000 },
] as const;

/** A Superior forging's strength (data/crafting.ts EQUIP_GRADES). */
const SECT_QUALITY = 1.3;

interface SectStyle {
  /** Short name for the pieces: "Azure Cloud". */
  short: string;
  weapon: { type: WeaponType; noun: string; icon: string; speed: number };
  robe: string;
  charm: string;
  /** On every piece, growing with the band. */
  touch: [ModifierKey, number][];
  /** The set bonus: two pieces, then all three on top. */
  two: [ModifierKey, number][];
  three: [ModifierKey, number][];
  theme: string;
}

export const SECT_STYLES: Record<string, SectStyle> = {
  azureCloud: {
    short: 'Azure Cloud',
    weapon: { type: 'jian', noun: 'Sword', icon: '🗡️', speed: 2.2 },
    robe: 'Cloud-Peak Robe',
    charm: 'Sword-Heart Pendant',
    touch: [['critChancePct', 3]],
    two: [['attackPct', 8]],
    three: [['swordIntentGainPct', 30], ['critChancePct', 5]],
    theme: 'One sword, one heart: made for those who cut straight.',
  },
  hundredPills: {
    short: 'Hundred Pills',
    weapon: { type: 'shan', noun: 'Furnace Fan', icon: '🪭', speed: 2.0 },
    robe: 'Furnace-Keeper Robe',
    charm: 'Pill-Heart Gourd',
    touch: [['craftQualityFlat', 2]],
    two: [['toxicityThreshold', 15]],
    three: [['craftQualityFlat', 6], ['skillSpeedPct', 10]],
    theme: 'Made by the Valley for its alchemists: a steadier flame and a body that takes the pills.',
  },
  myriadBeast: {
    short: 'Myriad Beast',
    weapon: { type: 'bian', noun: 'Beast-Taming Whip', icon: '🪢', speed: 2.4 },
    robe: 'Hide-Bound Robe',
    charm: 'Beast-King Fang',
    touch: [['lootChancePct', 4]],
    two: [['maxHpPct', 8]],
    three: [['lootChancePct', 12], ['lifestealPct', 3]],
    theme: 'Worn on the Mountain, where everything you hunt is also hunting you.',
  },
  heavenlyThunder: {
    short: 'Heavenly Thunder',
    weapon: { type: 'gun', noun: 'Vajra Staff', icon: '🦯', speed: 2.6 },
    robe: 'Thunder-Warded Robe',
    charm: 'Thunderbell Prayer Beads',
    touch: [['tribulationResistPct', 4]],
    two: [['physiquePct', 10]],
    three: [['tribulationResistPct', 12], ['heartDemonResist', 8]],
    theme: 'The Monastery’s own: a body that stands under heaven’s lightning and does not kneel.',
  },
  nineStar: {
    short: 'Nine Star',
    weapon: { type: 'qiang', noun: 'Star-Piercing Spear', icon: '🔱', speed: 2.5 },
    robe: 'Star-Chart Robe',
    charm: 'Array-Heart Disc',
    touch: [['insightPct', 4]],
    two: [['insightPct', 10]],
    three: [['craftQualityFlat', 4], ['stabilityPct', 12]],
    theme: 'Cut to the Pavilion’s star charts: for minds that see the array in everything.',
  },
  bloodMoon: {
    short: 'Blood Moon',
    weapon: { type: 'dao', noun: 'Crimson Saber', icon: '🔪', speed: 2.3 },
    robe: 'Blood-Silk Robe',
    charm: 'Moon-Eclipse Seal',
    touch: [['lifestealPct', 1.5]],
    two: [['attackPct', 10]],
    three: [['lifestealPct', 4], ['cultivationPct', 8]],
    theme: 'The Palace’s red: every blow taken back as blood, every life a step up.',
  },
  severedSky: {
    short: 'Severed Sky',
    weapon: { type: 'jian', noun: 'Sky-Cutting Sword', icon: '⚔️', speed: 2.1 },
    robe: 'Falling-Heights Robe',
    charm: 'Thunder-Ledger Seal',
    touch: [['critChancePct', 3.5]],
    two: [['tribulationResistPct', 12]],
    three: [['attackPct', 12], ['critChancePct', 6]],
    theme: 'Cut beneath the wound in the sky: for those who answer heaven with an edge.',
  },
  marginShadow: {
    short: 'Margin Shadow',
    weapon: { type: 'dao', noun: 'Quiet Knife', icon: '🗡️', speed: 2.0 },
    robe: 'Late-Shadow Robe',
    charm: 'Twin-Gu Locket',
    touch: [['lifestealPct', 1.5]],
    two: [['attackPct', 10]],
    three: [['lifestealPct', 4], ['critChancePct', 5]],
    theme: 'Stitched on the edge of the world: for those who strike in the moment they are forgotten.',
  },
  nineCauldron: {
    short: 'Nine Cauldron',
    weapon: { type: 'gun', noun: 'Furnace Poker', icon: '🔥', speed: 2.4 },
    robe: 'Ninth-Fire Robe',
    charm: 'Cauldron-Lid Charm',
    touch: [['craftQualityFlat', 2.5]],
    two: [['toxicityThreshold', 20]],
    three: [['craftQualityFlat', 7], ['skillSpeedPct', 12]],
    theme: 'Woven in the vault’s heat: for hands that feed a fire older than the Hall.',
  },
};

const round3 = (n: number) => {
  if (n < 1000) return Math.round(n);
  const p = Math.pow(10, Math.floor(Math.log10(n)) - 2);
  return Math.round(n / p) * p;
};
const mod = (key: ModifierKey, value: number): Modifier => ({ key, value: Math.round(value * 10) / 10 });
/** How much more each band's touch and set bonus give than the first's. */
const bandGrowth = (b: number) => 1 + 0.4 * b;

export function sectGearId(sectId: string, band: number, slot: EquipSlot): string {
  return `sg_${sectId}_${SECT_GEAR_BANDS[band].realm}_${slot}`;
}

function piecesFor(sectId: string, st: SectStyle, b: number): ItemDef[] {
  const band = SECT_GEAR_BANDS[b];
  const p = REALMS[band.realm].stats;
  const touch = st.touch.map(([k, v]) => mod(k, v * bandGrowth(b)));
  // Worth what forged gear of its realm is (data/highCrafting.ts), so contribution never turns into
  // a fortune at a market counter.
  const worth = round3(band.realm < 9 ? 5_200 * Math.pow(20_000 / 5_200, (band.realm - 3) / 6) : 20_000 * Math.pow(3.1, band.realm - 9));
  const made = `Made by the ${st.short} for its ${band.title.replace('’s', 's').toLowerCase()}, and sold to nobody else. ${realmTitle(band.realm)} work.`;
  return [
    {
      id: sectGearId(sectId, b, 'weapon'),
      name: `${st.short} ${band.title} ${st.weapon.noun}`,
      category: 'weapon',
      icon: st.weapon.icon,
      sellPrice: worth,
      description: made,
      equip: {
        slot: 'weapon',
        weaponType: st.weapon.type,
        realmReq: band.realm,
        attackSpeedSec: st.weapon.speed,
        modifiers: [mod('attackFlat', round3(p.attack * 1.5 * SECT_QUALITY)), mod('accuracyFlat', round3(p.accuracy * 0.6 * SECT_QUALITY)), mod('critChancePct', 6), ...touch],
      },
    },
    {
      id: sectGearId(sectId, b, 'robe'),
      name: `${st.short} ${band.title} ${st.robe}`,
      category: 'robe',
      icon: '🥻',
      sellPrice: worth,
      description: made,
      equip: {
        slot: 'robe',
        realmReq: band.realm,
        modifiers: [
          mod('maxHpFlat', round3(p.hp * 0.63 * SECT_QUALITY)),
          mod('physiqueFlat', round3(p.defense * 1.2 * SECT_QUALITY)),
          mod('qiShieldFlat', round3(p.defense * 0.6 * 1.8 * SECT_QUALITY)),
          mod('soulDefenseFlat', round3(p.defense * 0.3 * 1.5 * SECT_QUALITY)),
          ...touch,
        ],
      },
    },
    {
      id: sectGearId(sectId, b, 'treasure'),
      name: `${st.short} ${band.title} ${st.charm}`,
      category: 'treasure',
      icon: '🪬',
      sellPrice: worth,
      description: made,
      equip: {
        slot: 'treasure',
        realmReq: band.realm,
        // A charm is utility, as every charm is: shares that never fall behind the realm.
        modifiers: [mod('cultivationPct', 12 + b * 7), mod('insightPct', 10 + b * 6), mod('tribulationResistPct', 6 + b * 5), ...touch],
      },
    },
  ];
}

/** Every piece of every sect's gear, for the item list. */
export function sectGear(): ItemDef[] {
  return Object.entries(SECT_STYLES).flatMap(([id, st]) => SECT_GEAR_BANDS.flatMap((_, b) => piecesFor(id, st, b)));
}

/** Every piece's id, so the forge's grades are never made of them. */
export const SECT_GEAR_IDS = new Set(sectGear().map((i) => i.id));

/** What a sect's treasury holds of its own gear, by rank. */
export function sectGearShelf(sectId: string): ShopEntry[] {
  if (!SECT_STYLES[sectId]) return [];
  return SECT_GEAR_BANDS.flatMap((band, b) =>
    (['weapon', 'robe', 'treasure'] as EquipSlot[]).map((slot) => ({ itemId: sectGearId(sectId, b, slot), cost: band.cost, rank: band.rank })),
  );
}

/** The sets, for data/equipSets.ts. */
export function sectSets() {
  return Object.entries(SECT_STYLES).flatMap(([id, st]) =>
    SECT_GEAR_BANDS.map((band, b) => ({
      id: `sg_${id}_${band.realm}`,
      name: `${st.short} ${band.title}`,
      realm: band.realm,
      theme: st.theme,
      pieces: { weapon: [sectGearId(id, b, 'weapon')], robe: [sectGearId(id, b, 'robe')], treasure: [sectGearId(id, b, 'treasure')] },
      two: st.two.map(([k, v]) => mod(k, v * bandGrowth(b))),
      three: st.three.map(([k, v]) => mod(k, v * bandGrowth(b))),
    })),
  );
}
