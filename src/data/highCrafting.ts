import { highRegionParts } from './highRealms';
import { REALMS } from './realms';
import type { ItemDef, ModifierKey, SkillActionDef, WeaponType } from './types';
import { realmTitle } from '../data/realms';

/**
 * Equipment and recipes for every rank above Core Formation.
 *
 * Void Iron and Dao Fragments dropped from a hundred and forty-eight monsters and no recipe in the
 * game consumed either of them. Adding recipes meant first answering what they could possibly
 * make — and that turned up the larger problem underneath.
 *
 * MEASURED: the best weapon in the game was a realm-3 sabre with attackFlat 228. A Core Formation
 * cultivator has 150 attack, so it is worth +152% to them. A Void Refinement cultivator has 11,000
 * and it is worth +2%. A Dao Ancestor has 10,700,000,000 and it is worth nothing at all that can be
 * written as a percentage. Fourteen of the eighteen ranks had no equipment that did anything,
 * because stats climb exponentially and a flat modifier cannot follow.
 *
 * So this is a tier of gear per immortal band, with its numbers DERIVED FROM THE REALM IT IS FOR,
 * exactly as the monsters and the technique ladder are. The ratios come from the four tiers that
 * already exist rather than from taste: a top weapon of a rank is worth about one and a half times
 * that rank's attack, a top robe about six tenths of its vitality, and the defensive numbers a
 * little over its defence. Hold the ratio and the item is worth the same to a Golden Immortal as
 * the Sky-Severing Saber was to a Core Formation cultivator, whatever the digits say.
 */

/** Ratios read off the existing r0–r3 gear, continuing their gentle decline. */
const WEAPON_ATTACK = 1.5;
const ROBE_HP = 0.63;
const ROBE_PHYSIQUE = 1.2;
const ROBE_QI_SHIELD = 1.8;

export interface HighTier {
  /** Rank the gear is for, and whose curve its numbers come from. */
  realm: number;
  /** Forging/alchemy level the recipes ask for: higher than the tier below, so more skill always means a better item (Spartan). */
  level: number;
  /** Naming for the whole tier. */
  epithet: string;
  /** The rare material this tier is built out of — the reason the tier exists. */
  rare: string;
  /** The second material it asks for, usually the beast core of the band. */
  core: string;
  /** How many of each a single piece costs. */
  rareQty: number;
  coreQty: number;
  secs: number;
}

export const HIGH_TIERS: HighTier[] = [
  // The mortal ranks above Core Formation. Their gear used to be a realm-3 sword: five ranks of
  // cultivation during which nothing you held changed. These three tiers sit between the old top
  // tier and the immortal ones, so the line from Body Tempering to Dao Ancestor has no gap in it.
  { realm: 4, level: 64, epithet: 'Soulforged', rare: 'beast_core_4', core: 'golden_essence_ore', rareQty: 3, coreQty: 4, secs: 16 },
  { realm: 6, level: 67, epithet: 'Voidtouched', rare: 'spirit_shard', core: 'beast_core_4', rareQty: 4, coreQty: 3, secs: 19 },
  { realm: 8, level: 70, epithet: 'Ascendant', rare: 'ascendant_marrow', core: 'beast_core_4', rareQty: 4, coreQty: 4, secs: 22 },

  // And above the gate, one tier every two ranks, each on the band whose materials it eats. The
  // first draft put these at 9, 12, 14 and 16, which left an Earth Immortal wearing the same robe
  // for three ranks — the very thing the mortal tiers above were added to stop.
  { realm: 9, level: 73, epithet: 'Jade Immortal', rare: 'immortal_jade', core: 'beast_core_5', rareQty: 4, coreQty: 3, secs: 24 },
  { realm: 11, level: 76, epithet: 'Void-Forged', rare: 'void_iron', core: 'beast_core_5', rareQty: 4, coreQty: 4, secs: 27 },
  { realm: 13, level: 80, epithet: 'Dao-Marked', rare: 'void_iron', core: 'beast_core_6', rareQty: 5, coreQty: 3, secs: 32 },
  { realm: 15, level: 86, epithet: 'Ageless', rare: 'dao_fragment', core: 'beast_core_7', rareQty: 4, coreQty: 3, secs: 38 },
  { realm: 17, level: 94, epithet: 'Origin', rare: 'dao_fragment', core: 'beast_core_8', rareQty: 8, coreQty: 4, secs: 45 },
  // Past Dao Ancestor (data/realms.ts, BEYOND), on the Dao Seals its creatures leave.
  { realm: 19, level: 95, epithet: 'Sovereign', rare: 'dao_seal', core: 'beast_core_8', rareQty: 5, coreQty: 5, secs: 52 },
  { realm: 20, level: 95, epithet: 'Supreme', rare: 'dao_seal', core: 'dao_fragment', rareQty: 8, coreQty: 4, secs: 60 },
  // And on the Severed Fate Threads of the realms that defy heaven.
  { realm: 22, level: 95, epithet: 'Fate-Severed', rare: 'severed_thread', core: 'dao_seal', rareQty: 5, coreQty: 6, secs: 68 },
  { realm: 23, level: 95, epithet: 'Timeless', rare: 'severed_thread', core: 'dao_seal', rareQty: 8, coreQty: 8, secs: 76 },
  // And on the primordial qi of the realms before heaven, and the chaos after it.
  { realm: 25, level: 95, epithet: 'Primordial', rare: 'primordial_qi', core: 'severed_thread', rareQty: 5, coreQty: 6, secs: 84 },
  { realm: 26, level: 95, epithet: 'Chaos-Born', rare: 'primordial_qi', core: 'severed_thread', rareQty: 8, coreQty: 8, secs: 92 },
  // And on the shards of the laws set down in chaos.
  { realm: 28, level: 95, epithet: 'Law-Forged', rare: 'law_shard', core: 'primordial_qi', rareQty: 5, coreQty: 6, secs: 100 },
  { realm: 29, level: 95, epithet: 'Wellspring', rare: 'law_shard', core: 'primordial_qi', rareQty: 8, coreQty: 8, secs: 108 },
  // And on the sparks struck off universes as they are made.
  { realm: 31, level: 95, epithet: 'First-Principle', rare: 'genesis_spark', core: 'law_shard', rareQty: 5, coreQty: 6, secs: 116 },
  { realm: 32, level: 95, epithet: 'Worldmaker', rare: 'genesis_spark', core: 'law_shard', rareQty: 8, coreQty: 8, secs: 124 },
  // And, last, on motes of what lies past space and time.
  { realm: 34, level: 95, epithet: 'Worldwalker', rare: 'boundless_mote', core: 'genesis_spark', rareQty: 5, coreQty: 6, secs: 132 },
  { realm: 35, level: 95, epithet: 'Unnamed', rare: 'boundless_mote', core: 'genesis_spark', rareQty: 8, coreQty: 8, secs: 140 },
  // The path beyond the Dao: the Abyssal Pearl from Void Walker, Unwritten Ink from Beyond Creation.
  { realm: 37, level: 95, epithet: 'Gapwalker', rare: 'abyss_pearl', core: 'boundless_mote', rareQty: 5, coreQty: 6, secs: 148 },
  { realm: 38, level: 95, epithet: 'Unbound', rare: 'abyss_pearl', core: 'boundless_mote', rareQty: 8, coreQty: 8, secs: 156 },
  { realm: 40, level: 95, epithet: 'Unwritten', rare: 'unwritten_ink', core: 'abyss_pearl', rareQty: 5, coreQty: 6, secs: 164 },
  { realm: 41, level: 95, epithet: 'Everlasting', rare: 'unwritten_ink', core: 'abyss_pearl', rareQty: 8, coreQty: 8, secs: 172 },
];

/** The most experience a high recipe pays a second: about what the best ordinary recipes do. */
const HIGH_XP_PER_SEC = 250;

/** One weapon per type per tier, so no path is left holding a mortal blade. */
const WEAPONS: { type: WeaponType; noun: string; icon: string; speed: number }[] = [
  { type: 'jian', noun: 'Sword', icon: '🗡️', speed: 2.2 },
  { type: 'dao', noun: 'Sabre', icon: '⚔️', speed: 2.3 },
  { type: 'qiang', noun: 'Spear', icon: '🔱', speed: 2.5 },
  { type: 'gun', noun: 'Staff', icon: '🥢', speed: 2.4 },
  { type: 'bian', noun: 'Whip', icon: '🪢', speed: 2.0 },
  { type: 'shan', noun: 'Fan', icon: '🪭', speed: 2.1 },
  { type: 'fist', noun: 'Gauntlets', icon: '🥊', speed: 1.9 },
  { type: 'gong', noun: 'Bow', icon: '🏹', speed: 2.5 },
  { type: 'xian', noun: 'Threads', icon: '🧵', speed: 2.2 },
  { type: 'huabi', noun: 'Painting Brush', icon: '🖌️', speed: 2.0 },
  { type: 'maobi', noun: 'Writing Brush', icon: '✒️', speed: 2.0 },
];

const round3 = (n: number) => {
  if (n <= 0) return 0;
  const mag = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 2));
  return Math.round(n / mag) * mag;
};

/**
 * Worth, for the sell price and for nothing else — none of this is ever on a market shelf. Below
 * realm 9 it climbs from the realm-3 gear's price (5,200) to realm 9's, rather than following the
 * immortal curve down to a Nascent Soul robe worth seventy stones.
 */
/** What the crafted goods of a realm are priced from: a piece of its gear sells for this, a pill a quarter, a banquet a tenth. */
export const worthOf = (realm: number) => (realm < 9 ? round3(5_200 * Math.pow(20_000 / 5_200, (realm - 3) / 6)) : round3(20_000 * Math.pow(3.1, realm - 9)));


const mod = (key: ModifierKey, value: number) => ({ key, value });

function weaponsFor(tier: HighTier): ItemDef[] {
  const p = REALMS[tier.realm].stats;
  return WEAPONS.map((w) => ({
    id: `hg_${tier.realm}_${w.type}`,
    name: `${tier.epithet} ${w.noun}`,
    category: 'weapon' as const,
    icon: w.icon,
    sellPrice: worthOf(tier.realm),
    description: `Made for ${realmTitle(tier.realm)}. It answers to qi the way mortal steel answers to a hand.`,
    equip: {
      slot: 'weapon' as const,
      weaponType: w.type,
      realmReq: tier.realm,
      attackSpeedSec: w.speed,
      modifiers: [
        mod('attackFlat', round3(p.attack * WEAPON_ATTACK)),
        mod('accuracyFlat', round3(p.accuracy * 0.6)),
        mod('critChancePct', 6),
      ],
    },
  }));
}

function robeFor(tier: HighTier): ItemDef {
  const p = REALMS[tier.realm].stats;
  return {
    id: `hg_${tier.realm}_robe`,
    name: `${tier.epithet} Robe`,
    category: 'robe',
    icon: '🥻',
    sellPrice: worthOf(tier.realm),
    description: `Woven for a body that no longer works the way a mortal one does.`,
    equip: {
      slot: 'robe',
      realmReq: tier.realm,
      modifiers: [
        mod('maxHpFlat', round3(p.hp * ROBE_HP)),
        mod('physiqueFlat', round3(p.defense * ROBE_PHYSIQUE)),
        mod('qiShieldFlat', round3(p.defense * 0.6 * ROBE_QI_SHIELD)),
        mod('soulDefenseFlat', round3(p.defense * 0.3 * 1.5)),
      ],
    },
  };
}

/**
 * Treasures stay what they have always been: utility rather than raw numbers, and therefore
 * percentages, which need no scaling at all and cannot fall behind the curve.
 */
function charmFor(tier: HighTier): ItemDef {
  const step = HIGH_TIERS.indexOf(tier);
  return {
    id: `hg_${tier.realm}_charm`,
    name: `${tier.epithet} Charm`,
    category: 'treasure',
    icon: '🪬',
    sellPrice: worthOf(tier.realm),
    description: 'Worn for the climb: faster cultivation, clearer insight, better luck and a steadier stand under tribulation.',
    equip: {
      slot: 'treasure',
      realmReq: tier.realm,
      modifiers: [
        mod('cultivationPct', 10 + step * 6),
        mod('insightPct', 8 + step * 5),
        mod('luckFlat', 4 + step * 2),
        mod('tribulationResistPct', 5 + step * 4),
      ],
    },
  };
}

/**
 * Pills for the ranks that had none. A breakthrough at Nascent Soul and above was attempted with a
 * Golden Core Condensing Pill or with nothing, and "with nothing" was winning.
 */
function pillFor(tier: HighTier): ItemDef {
  const step = HIGH_TIERS.indexOf(tier);
  return {
    id: `hg_${tier.realm}_pill`,
    name: `${tier.epithet} Ascension Pill`,
    category: 'pill',
    icon: '🌟',
    sellPrice: Math.round(worthOf(tier.realm) / 4),
    description: 'Refined for a body that heaven has already looked at once. Taken at a breakthrough, it raises your chance.',
    // A FRACTION added to the breakthrough roll, not a percentage: the existing pills sit between
    // 0.08 and 0.3, and these have to live in the same arithmetic or a single pill makes every
    // remaining breakthrough a formality. No heal and no buff, so it stays a breakthrough pill —
    // `isBreakthroughOnly` is what keeps it out of the ordinary consume path.
    pill: {
      toxicity: 20 + step * 3,
      // Climbing a little each tier, to the most any pill gives: past Dao Ancestor they stop at it.
      breakthroughBonus: Math.min(0.32, 0.12 + step * 0.025),
    },
  };
}

/**
 * What you swallow and eat past Dao Sovereign (roadmap stage 47, Fairer balance). The last healing
 * anything made was the Primordial Feast's six trillion, under 3% of a Heavenly Transcendent's
 * vitality and nothing at all by Primordial Emperor, and past Dao Sovereign the only pills a cauldron
 * made were for breakthroughs. Each forged tier from here makes a healing pill and a cultivation pill
 * at Alchemy and a feast at Cuisine, their healing drawn from the vitality of the realm they are for.
 */
export const LATE_CONSUMABLES_FROM = 19;
/** A Mending Pill restores this share of its realm's vitality; a feast this share. */
export const LATE_HEAL_SHARE = 0.4;
export const LATE_FEAST_HEAL_SHARE = 0.25;

function lateConsumablesFor(tier: HighTier): ItemDef[] {
  if (tier.realm < LATE_CONSUMABLES_FROM) return [];
  const hp = REALMS[tier.realm].stats.hp;
  const worth = worthOf(tier.realm);
  return [
    {
      id: `hg_${tier.realm}_mending`,
      name: `${tier.epithet} Mending Pill`,
      category: 'pill',
      icon: '💊',
      sellPrice: Math.round(worth / 8),
      description: `Closes wounds at the realm of ${realmTitle(tier.realm)}. (Restores about ${Math.round(LATE_HEAL_SHARE * 100)}% of that realm’s vitality.)`,
      pill: { toxicity: 8, heal: round3(hp * LATE_HEAL_SHARE) },
    },
    {
      id: `hg_${tier.realm}_gathering`,
      name: `${tier.epithet} Qi-Gathering Pill`,
      category: 'pill',
      icon: '🌀',
      sellPrice: Math.round(worth / 6),
      description: 'Qi of the realm it was brewed in, held in one pill. (+60% cultivation and +20% insight for 60 min. Every realm\'s Qi-Gathering Pill gives the same, one at a time.)',
      pill: { toxicity: 25, buff: { id: 'lateGathering', name: `${tier.epithet} Qi-Gathering`, modifiers: [{ key: 'cultivationPct', value: 60 }, { key: 'insightPct', value: 20 }], durationSec: 3600 } },
    },
    {
      id: `hg_${tier.realm}_feast`,
      name: `${tier.epithet} Banquet`,
      category: 'food',
      icon: '🍲',
      sellPrice: Math.round(worth / 10),
      description: 'A feast for those who have stopped needing to eat, and come to the table anyway.',
      food: { heal: round3(hp * LATE_FEAST_HEAL_SHARE), buff: { name: `${tier.epithet} Banquet`, modifiers: [{ key: 'attackPct', value: 45 }, { key: 'maxHpPct', value: 45 }, { key: 'cultivationPct', value: 25 }], durationSec: 1800 } },
    },
  ];
}

/** Every piece of immortal equipment and every immortal pill, for `items.ts` to take in. */
export function highGear(): ItemDef[] {
  return HIGH_TIERS.flatMap((t) => [...weaponsFor(t), robeFor(t), charmFor(t), pillFor(t), ...lateConsumablesFor(t)]);
}

/** How many of a monster's part a piece asks for: two of an ordinary part, one of a boss's. */
const PART_QTY = 2;
const BOSS_PART_QTY = 1;

/**
 * Which monster parts each recipe of a tier asks for.
 *
 * A tier takes the parts of the hunting grounds that lead up to it: every high region whose first
 * rank is at or below the tier's and above the tier before. Ordinary parts are dealt across the
 * weapons, the robe and the pill so every one is wanted by something; a boss's part goes into the
 * charm, the piece a cultivator wears longest. Dealt in a fixed order, so a recipe never changes
 * between loads.
 */
export function partsForTier(tier: HighTier): Record<string, { itemId: string; qty: number }[]> {
  const i = HIGH_TIERS.indexOf(tier);
  const below = i > 0 ? HIGH_TIERS[i - 1].realm : -Infinity;
  const regions = highRegionParts().filter((r) => r.floor <= tier.realm && r.floor > below);
  const ordinary = regions.flatMap((r) => r.parts);
  const bosses = regions.flatMap((r) => r.bossParts);
  const takers = [...WEAPONS.map((w) => `forge_hg_${tier.realm}_${w.type}`), `forge_hg_${tier.realm}_robe`, `brew_hg_${tier.realm}_pill`];
  const out: Record<string, { itemId: string; qty: number }[]> = {};
  ordinary.forEach((itemId, k) => (out[takers[k % takers.length]] ??= []).push({ itemId, qty: PART_QTY }));
  for (const itemId of bosses) (out[`forge_hg_${tier.realm}_charm`] ??= []).push({ itemId, qty: BOSS_PART_QTY });
  return out;
}

/**
 * The recipes. Forging for what you hold and wear, alchemy for what you swallow.
 *
 * Every one of them consumes the rare material of its band, which is the whole point: a Void Iron
 * that nothing wants is a drop that tells the player their kill did not matter.
 */
export function highRecipes(): SkillActionDef[] {
  const out: SkillActionDef[] = [];

  for (const tier of HIGH_TIERS) {
    const parts = partsForTier(tier);
    const rare = { itemId: tier.rare, qty: tier.rareQty };
    const core = { itemId: tier.core, qty: tier.coreQty };
    // Half as much again for each tier, up to about what the best ordinary recipe pays for the same time
    // (HIGH_XP_PER_SEC). It ran on with no limit once the realms went past Dao Ancestor: the last pill paid
    // 3.6 million a craft against an ordinary pill's 6,000, and took a craft from level 95 to 120 in an hour.
    const xp = Math.round(Math.min(400 * Math.pow(1.5, HIGH_TIERS.indexOf(tier)), tier.secs * HIGH_XP_PER_SEC));

    for (const w of WEAPONS) {
      out.push({
        id: `forge_hg_${tier.realm}_${w.type}`,
        skill: 'forging',
        name: `${tier.epithet} ${w.noun}`,
        icon: w.icon,
        level: tier.level,
        intervalSec: tier.secs,
        xp,
        realmReq: tier.realm,
        inputs: [rare, core, ...(parts[`forge_hg_${tier.realm}_${w.type}`] ?? [])],
        outputs: [{ itemId: `hg_${tier.realm}_${w.type}`, qty: 1 }],
      });
    }

    out.push({
      id: `forge_hg_${tier.realm}_robe`,
      skill: 'forging',
      name: `${tier.epithet} Robe`,
      icon: '🥻',
      level: tier.level + 2,
      intervalSec: tier.secs,
      xp,
      realmReq: tier.realm,
      inputs: [rare, { itemId: tier.core, qty: tier.coreQty + 2 }, ...(parts[`forge_hg_${tier.realm}_robe`] ?? [])],
      outputs: [{ itemId: `hg_${tier.realm}_robe`, qty: 1 }],
    });

    out.push({
      id: `forge_hg_${tier.realm}_charm`,
      skill: 'forging',
      name: `${tier.epithet} Charm`,
      icon: '🪬',
      level: tier.level + 4,
      intervalSec: Math.round(tier.secs * 1.4),
      xp: Math.round(xp * 1.4),
      realmReq: tier.realm,
      inputs: [{ itemId: tier.rare, qty: tier.rareQty + 3 }, core, ...(parts[`forge_hg_${tier.realm}_charm`] ?? [])],
      outputs: [{ itemId: `hg_${tier.realm}_charm`, qty: 1 }],
    });

    out.push({
      id: `brew_hg_${tier.realm}_pill`,
      skill: 'alchemy',
      name: `${tier.epithet} Ascension Pill`,
      icon: '🌟',
      level: tier.level,
      intervalSec: Math.round(tier.secs * 0.6),
      xp: Math.round(xp * 0.8),
      realmReq: tier.realm,
      inputs: [{ itemId: tier.rare, qty: 2 }, { itemId: tier.core, qty: 1 }, ...(parts[`brew_hg_${tier.realm}_pill`] ?? []).map((p) => ({ ...p, qty: 1 }))],
      outputs: [{ itemId: `hg_${tier.realm}_pill`, qty: 1 }],
    });

    // The late tier's healing, cultivation pill and feast (lateConsumablesFor), from its own materials.
    if (tier.realm >= LATE_CONSUMABLES_FROM) {
      const make = (id: string, skill: 'alchemy' | 'cuisine', name: string, icon: string, qty: number) =>
        out.push({
          id: `${skill === 'alchemy' ? 'brew' : 'cook'}_hg_${tier.realm}_${id}`,
          skill,
          name,
          icon,
          level: tier.level,
          intervalSec: Math.round(tier.secs * 0.5),
          xp: Math.round(xp * 0.6),
          realmReq: tier.realm,
          inputs: [{ itemId: tier.rare, qty: 1 }, { itemId: tier.core, qty: 1 }],
          outputs: [{ itemId: `hg_${tier.realm}_${id}`, qty }],
        });
      make('mending', 'alchemy', `${tier.epithet} Mending Pill`, '💊', 3);
      make('gathering', 'alchemy', `${tier.epithet} Qi-Gathering Pill`, '🌀', 1);
      make('feast', 'cuisine', `${tier.epithet} Banquet`, '🍲', 2);
    }
  }

  return out;
}
