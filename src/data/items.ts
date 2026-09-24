import { BEAST_SPECIES } from './beasts';
import { EQUIP_GRADES, PILL_GRADES, type GradeDef } from './crafting';
import { highGear } from './highCrafting';
import { PUPPETS, puppetItemId } from './puppets';
import type { ItemDef } from './types';

const list: ItemDef[] = [
  // ── Herbs ────────────────────────────────────────────────
  { id: 'spirit_grass', name: 'Spirit Grass', category: 'herb', icon: '🌱', sellPrice: 1, description: 'Common grass steeped in faint qi. The base of countless pills.' },
  { id: 'dew_lotus', name: 'Morning Dew Lotus', category: 'herb', icon: '🪷', sellPrice: 3, description: 'Harvested before sunrise, when its qi is purest.' },
  { id: 'bloodvine', name: 'Crimson Bloodvine', category: 'herb', icon: '🥀', sellPrice: 6, description: 'A vine that feeds on the blood of fallen beasts.' },
  { id: 'jade_ginseng', name: 'Jade Ginseng', category: 'herb', icon: '🫚', sellPrice: 12, description: 'Translucent root prized by alchemists.' },
  { id: 'hundred_year_ginseng', name: 'Hundred-Year Jade Ginseng', category: 'herb', icon: '✨', sellPrice: 90, description: 'A century of gathered qi. Rarely found among younger roots.' },
  { id: 'flame_lily', name: 'Flame Heart Lily', category: 'herb', icon: '🌺', sellPrice: 20, description: 'Grows only where earth-fire vents breach the soil.' },
  { id: 'frost_orchid', name: 'Frost Soul Orchid', category: 'herb', icon: '💠', sellPrice: 28, description: 'Cold to the touch; calms turbulent qi.' },
  { id: 'earth_marrow_root', name: 'Earth Marrow Root', category: 'herb', icon: '🪵', sellPrice: 45, description: 'Draws deep earth qi. Essential for Foundation Establishment Pills.' },

  { id: 'thunderwood_bark', name: 'Thunderstruck Wood Bark', category: 'herb', icon: '🌳', sellPrice: 70, description: 'Bark from a tree struck by heavenly lightning. Still crackles.' },
  { id: 'ember_ginseng', name: 'Ember Root Ginseng', category: 'herb', icon: '🥕', sellPrice: 85, description: 'Warm to the touch; grows in the ash of the Ember Wastes.' },
  { id: 'snow_lotus', name: 'Thousand-Year Snow Lotus', category: 'herb', icon: '🤍', sellPrice: 220, description: 'Blooms once in a thousand years on Frostpeak’s summit.' },
  { id: 'dragon_blood_grass', name: 'Dragon Blood Grass', category: 'herb', icon: '🌾', sellPrice: 300, description: 'Said to grow where a dragon bled.' },
  { id: 'soul_calming_orchid', name: 'Soul-Calming Orchid', category: 'herb', icon: '🪻', sellPrice: 380, description: 'Its scent quiets even heart demons.' },

  // ── Ores ─────────────────────────────────────────────────
  { id: 'scorch_iron', name: 'Scorch Iron', category: 'ore', icon: '🟥', sellPrice: 75, description: 'Iron tempered by earth-fire for ten thousand years.' },
  { id: 'thunder_crystal', name: 'Thunder Crystal', category: 'ore', icon: '🔮', sellPrice: 110, description: 'Holds a spark of lightning qi.' },
  { id: 'frost_jade', name: 'Frost Jade', category: 'ore', icon: '🧊', sellPrice: 200, description: 'Jade that never warms.' },
  { id: 'golden_essence_ore', name: 'Golden Essence Ore', category: 'ore', icon: '🟨', sellPrice: 280, description: 'Metal qi so dense it glows.' },
  { id: 'copper_ore', name: 'Spirit Copper Ore', category: 'ore', icon: '🟤', sellPrice: 2, description: 'Soft ore faintly responsive to qi.' },
  { id: 'iron_ore', name: 'Cold Iron Ore', category: 'ore', icon: '⚫', sellPrice: 5, description: 'Stays cold even in a furnace.' },
  { id: 'spirit_stone_shard', name: 'Raw Spirit Stone Shard', category: 'ore', icon: '💎', sellPrice: 10, description: 'Unrefined fragments from a spirit vein. Sells for spirit stones.' },
  { id: 'spirit_jade', name: 'Spirit Jade', category: 'ore', icon: '🟢', sellPrice: 16, description: 'Jade that stores qi. Used in pills and formations.' },
  { id: 'black_iron', name: 'Black Meteoric Iron', category: 'ore', icon: '🌑', sellPrice: 30, description: 'Fell from the sky ages ago.' },
  { id: 'earth_marrow_crystal', name: 'Earth Marrow Crystal', category: 'ore', icon: '🔶', sellPrice: 60, description: 'Crystallised earth qi from the deepest veins.' },

  // ── Monster materials ────────────────────────────────────
  { id: 'rabbit_fur', name: 'Spirit Rabbit Fur', category: 'material', icon: '🐇', sellPrice: 2, description: 'Soft, faintly warm.' },
  { id: 'wolf_pelt', name: 'Grey Wolf Pelt', category: 'material', icon: '🐺', sellPrice: 5, description: 'Tough hide from a foothill wolf.' },
  { id: 'serpent_gall', name: 'Green Serpent Gall', category: 'material', icon: '🐍', sellPrice: 12, description: 'Bitter and potent. Alchemists pay well.' },
  { id: 'boar_tusk', name: 'Iron-back Boar Tusk', category: 'material', icon: '🦴', sellPrice: 18, description: 'Hard as tempered iron.' },
  { id: 'beast_core_1', name: 'First-Tier Beast Core', category: 'material', icon: '🔴', sellPrice: 35, description: 'Condensed qi of a first-tier spirit beast.' },
  { id: 'beast_core_2', name: 'Second-Tier Beast Core', category: 'material', icon: '🟣', sellPrice: 140, description: 'The core of a beast at the Foundation threshold.' },
  { id: 'blood_essence', name: 'Blood Essence', category: 'material', icon: '🩸', sellPrice: 25, description: 'Refined lifeblood of a cultivator or beast.' },
  { id: 'spider_silk', name: 'Corpse Spider Silk', category: 'material', icon: '🕸️', sellPrice: 22, description: 'Resists qi. Used for robes and array flags.' },
  { id: 'toad_venom', name: 'Marsh Toad Venom', category: 'material', icon: '🐸', sellPrice: 15, description: 'Numbing venom from Blackwind Marsh.' },
  { id: 'beast_core_3', name: 'Third-Tier Beast Core', category: 'material', icon: '🟠', sellPrice: 600, description: 'The core of a beast equal to a Core Formation cultivator.' },
  { id: 'beast_core_4', name: 'Fourth-Tier Beast Core', category: 'material', icon: '🌟', sellPrice: 2800, description: 'A core that has begun to form a spirit of its own.' },
  // Cores from beasts above the mortal world. They keep climbing because the ladder does: a beast
  // at Dao Ancestor is not a fourth-tier beast with more health.
  { id: 'beast_core_5', name: 'Fifth-Tier Beast Core', category: 'material', icon: '💫', sellPrice: 14_000, description: 'The spirit inside it has a will, and the will does not want to be held.' },
  { id: 'beast_core_6', name: 'Sixth-Tier Beast Core', category: 'material', icon: '☄️', sellPrice: 70_000, description: 'Warm to the touch in a room with no fire in it.' },
  { id: 'beast_core_7', name: 'Seventh-Tier Beast Core', category: 'material', icon: '🌠', sellPrice: 350_000, description: 'A beast that had begun to cultivate, and got further than most cultivators.' },
  { id: 'beast_core_8', name: 'Eighth-Tier Beast Core', category: 'material', icon: '✴️', sellPrice: 1_800_000, description: 'Whatever this was, it was old before the sects were founded, and it did not die easily.' },
  // The mortal ranks above Core Formation had one drop between them — a Fourth-Tier Beast Core,
  // four ranks running, identical every time. These are the two bands that were missing, and they
  // are what the gear for Spirit Severing through Great Ascension is made out of.
  { id: 'spirit_shard', name: 'Severed Spirit Shard', category: 'material', icon: '🔹', sellPrice: 5_000, description: 'What comes loose when a cultivator severs a spirit and the spirit objects.' },
  { id: 'ascendant_marrow', name: 'Ascendant Marrow', category: 'material', icon: '🦴', sellPrice: 9_000, description: 'Bone from something that had begun to change, and did not finish.' },
  { id: 'immortal_jade', name: 'Immortal Jade', category: 'material', icon: '🟢', sellPrice: 40_000, description: 'Jade that formed above the mortal world, where the qi is thick enough to set.' },
  { id: 'void_iron', name: 'Void Iron', category: 'material', icon: '⬛', sellPrice: 200_000, description: 'Cold metal from the gap between worlds. It weighs nothing and cannot be bent.' },
  { id: 'dao_fragment', name: 'Dao Fragment', category: 'material', icon: '🔆', sellPrice: 900_000, description: 'A piece of somebody else’s understanding, left behind when they ascended past needing it.' },
  { id: 'ember_scale', name: 'Ember Scorpion Scale', category: 'material', icon: '🦂', sellPrice: 60, description: 'Hot enough to light paper.' },
  { id: 'frost_wolf_fang', name: 'Frost Wolf Fang', category: 'material', icon: '🐺', sellPrice: 95, description: 'Rimed with ice that never melts.' },
  { id: 'thunder_eagle_feather', name: 'Thunder Eagle Feather', category: 'material', icon: '🪶', sellPrice: 180, description: 'Sparks leap between its barbs.' },
  { id: 'leviathan_scale', name: 'Leviathan Scale', category: 'material', icon: '🐋', sellPrice: 420, description: 'A single scale as broad as a shield.' },

  // ── Pills ────────────────────────────────────────────────
  {
    id: 'qi_gathering_pill', name: 'Qi Gathering Pill', category: 'pill', icon: '🟡', sellPrice: 8,
    description: 'Helps the body draw in ambient qi.',
    pill: { toxicity: 4, buff: { id: 'qiGathering', name: 'Qi Gathering', modifiers: [{ key: 'cultivationPct', value: 25 }], durationSec: 300 } },
  },
  {
    id: 'minor_healing_pill', name: 'Minor Healing Pill', category: 'pill', icon: '🟢', sellPrice: 6,
    description: 'Closes wounds and restores vitality.',
    pill: { toxicity: 1, heal: 60 },
  },
  {
    id: 'body_tempering_pill', name: 'Body Tempering Pill', category: 'pill', icon: '🟠', sellPrice: 30,
    description: 'Burns through the flesh, leaving it harder than before.',
    pill: { toxicity: 6, buff: { id: 'bodyTempering', name: 'Tempered Body', modifiers: [{ key: 'maxHpPct', value: 15 }, { key: 'physiqueFlat', value: 10 }], durationSec: 600 } },
  },
  {
    id: 'spirit_condensing_pill', name: 'Spirit Condensing Pill', category: 'pill', icon: '🔵', sellPrice: 70,
    description: 'Releases a burst of refined qi straight into the dantian.',
    pill: { toxicity: 8, cultivation: 400 },
  },
  {
    id: 'vitality_pill', name: 'Vitality Restoration Pill', category: 'pill', icon: '💚', sellPrice: 28,
    description: 'Restores a great deal of vitality.',
    pill: { toxicity: 2, heal: 300 },
  },
  {
    id: 'burning_blood_pill', name: 'Burning Blood Pill', category: 'pill', icon: '❤️‍🔥', sellPrice: 60,
    description: 'Ignites the blood for a surge of strength.',
    pill: { toxicity: 7, buff: { id: 'burningBlood', name: 'Burning Blood', modifiers: [{ key: 'attackPct', value: 20 }, { key: 'attackSpeedPct', value: 10 }], durationSec: 300 } },
  },
  {
    id: 'clear_mind_pill', name: 'Clear Mind Pill', category: 'pill', icon: '🤍', sellPrice: 90,
    description: 'Stills the mind before a breakthrough. (+8% breakthrough chance)',
    pill: { toxicity: 5, breakthroughBonus: 0.08 },
  },
  {
    id: 'foundation_establishment_pill', name: 'Foundation Establishment Pill', category: 'pill', icon: '🏵️', sellPrice: 600,
    description: 'Every Qi Refining cultivator dreams of one. (+30% breakthrough chance into Foundation Establishment)',
    pill: { toxicity: 20, breakthroughBonus: 0.3, breakthroughRealm: 2 },
  },
  {
    id: 'calm_qi_pill', name: 'Calm Qi Pill', category: 'pill', icon: '🩵', sellPrice: 10,
    description: 'Soothes turbulent qi in the meridians. (−40 turbulence)',
    pill: { toxicity: 3, turbulence: -40 },
  },
  {
    id: 'base_consolidation_pill', name: 'Base Consolidation Pill', category: 'pill', icon: '🟤', sellPrice: 40,
    description: 'Packs loose qi into the cultivation base. (+20 stability)',
    pill: { toxicity: 6, stability: 20 },
  },
  {
    id: 'meridian_mending_pill', name: 'Meridian Mending Pill', category: 'pill', icon: '🩹', sellPrice: 70,
    description: 'Knits torn meridians. Cures Meridian Injury and Qi Deviation.',
    pill: { toxicity: 6, cleanse: ['meridianInjury', 'qiDeviation'] },
  },
  {
    id: 'purity_refining_pill', name: 'Purity Refining Pill', category: 'pill', icon: '💎', sellPrice: 160,
    description: 'Burns away impurities in your qi. (+8 Qi Purity)',
    pill: { toxicity: 6, purity: 8 },
  },
  {
    id: 'greater_vitality_pill', name: 'Greater Vitality Pill', category: 'pill', icon: '💖', sellPrice: 90,
    description: 'Restores a great flood of vitality.',
    pill: { toxicity: 3, heal: 1200 },
  },
  {
    id: 'thunder_warding_pill', name: 'Thunder-Warding Pill', category: 'pill', icon: '🌩️', sellPrice: 380,
    description: 'Your meridians learn the shape of lightning. (+25% tribulation resistance for 30 min)',
    pill: { toxicity: 10, buff: { id: 'thunderWarding', name: 'Thunder Warding', modifiers: [{ key: 'tribulationResistPct', value: 25 }], durationSec: 1800 } },
  },
  {
    id: 'core_condensing_pill', name: 'Golden Core Condensing Pill', category: 'pill', icon: '🌕', sellPrice: 2400,
    description: 'Compresses a foundation toward a core. (+20% breakthrough chance into Core Formation)',
    pill: { toxicity: 25, breakthroughBonus: 0.2, breakthroughRealm: 3 },
  },
  {
    id: 'supreme_vitality_pill', name: 'Supreme Vitality Pill', category: 'pill', icon: '❤️', sellPrice: 300,
    description: 'Could bring a dying beast back to its feet.',
    pill: { toxicity: 3, heal: 5000 },
  },
  {
    id: 'heart_calming_pill', name: 'Heart-Calming Pill', category: 'pill', icon: '🪷', sellPrice: 900,
    description: 'Clears the mind of demons. Cures Heart Demon; +15 heart demon resistance for 30 min.',
    pill: { toxicity: 8, cleanse: ['heartDemon'], buff: { id: 'heartCalm', name: 'Calm Heart', modifiers: [{ key: 'heartDemonResist', value: 15 }], durationSec: 1800 } },
  },
  {
    id: 'soul_condensation_pill', name: 'Soul Condensation Pill', category: 'pill', icon: '👁️', sellPrice: 12000,
    description: 'Gives shape to a soul still unborn. (+15% breakthrough chance into Nascent Soul)',
    pill: { toxicity: 30, breakthroughBonus: 0.15, breakthroughRealm: 4 },
  },

  {
    id: 'meridian_breaking_pill', name: 'Meridian Breaking Pill', category: 'pill', icon: '💥', sellPrice: 450,
    description: 'Shatters a seal from within. (+10% chance when breaching a Heavenly Gate)',
    pill: { toxicity: 12, breachBonus: 0.1 },
  },
  {
    id: 'spirit_spring_water', name: 'Spirit Spring Water', category: 'pill', icon: '💧', sellPrice: 60,
    description: 'Water from a hidden spirit spring. Washes the meridians clean. (+12 Qi Purity, no impurities)',
    pill: { toxicity: 0, purity: 12 },
  },

  // ── Dao catalysts ────────────────────────────────────────
  { id: 'dao_enlightenment_tea', name: 'Dao Enlightenment Tea', category: 'material', icon: '🍵', sellPrice: 120, description: 'Clears the mind before a Dao breakthrough. (+15% comprehension chance, any Dao)', daoCatalyst: { bonus: 0.15 } },
  { id: 'stele_rubbing', name: 'Ancient Stele Rubbing', category: 'material', icon: '📃', sellPrice: 800, description: 'A rubbing of a character carved by an ancient sage. (+30% comprehension chance, any Dao)', daoCatalyst: { bonus: 0.3 } },
  ...(['sword', 'strength', 'metal', 'wood', 'water', 'fire', 'earth', 'lightning'] as const).map((dao): ItemDef => ({
    id: `dao_seed_${dao}`,
    name: `Dao Seed of ${dao[0].toUpperCase()}${dao.slice(1)}`,
    category: 'material',
    icon: '🌰',
    sellPrice: 1500,
    description: `A crystallised fragment of the Dao of ${dao[0].toUpperCase()}${dao.slice(1)}. (+40% comprehension chance for that Dao only)`,
    daoCatalyst: { bonus: 0.4, dao },
  })),

  // ── Physique forging methods ─────────────────────────────
  { id: 'forging_iron_bone', name: 'Method: Iron Bone Refining Art', category: 'manual', icon: '📗', sellPrice: 2000, description: 'Teaches how to forge the acquired Iron Bone Body.', teaches: { kind: 'physique', id: 'ironBone' } },
  { id: 'forging_jade_meridian', name: 'Method: Jade Meridian Sutra', category: 'manual', icon: '📗', sellPrice: 2500, description: 'Teaches how to forge the acquired Jade Meridian Body.', teaches: { kind: 'physique', id: 'jadeMeridian' } },
  { id: 'forging_sword_marrow', name: 'Method: Sword Marrow Refinement', category: 'manual', icon: '📗', sellPrice: 4000, description: 'Teaches how to forge the acquired Sword Marrow Body.', teaches: { kind: 'physique', id: 'swordMarrow' } },
  { id: 'forging_thunder_body', name: 'Method: Thunder Body Scripture', category: 'manual', icon: '📗', sellPrice: 4500, description: 'Teaches how to forge the acquired Thunder-Tempered Body.', teaches: { kind: 'physique', id: 'thunderTempered' } },
  { id: 'forging_golden_blood', name: 'Method: Golden Blood Transformation', category: 'manual', icon: '📗', sellPrice: 9000, description: 'Teaches how to forge the acquired Golden Blood Body.', teaches: { kind: 'physique', id: 'goldenBlood' } },

  // ── Talismans ────────────────────────────────────────────
  { id: 'lightning_warding_talisman', name: 'Lightning Warding Talisman', category: 'talisman', icon: '🧧', sellPrice: 250, description: 'Consumed automatically during a tribulation: absorbs 40% of one lightning bolt.' },

  // ── Equipment ────────────────────────────────────────────
  { id: 'wooden_sword', name: 'Peachwood Sword', category: 'weapon', icon: '🗡️', sellPrice: 2, description: 'A practice sword.', equip: { slot: 'weapon', weaponType: 'jian', realmReq: 0, attackSpeedSec: 2.4, modifiers: [{ key: 'attackFlat', value: 3 }] } },
  { id: 'iron_sword', name: 'Cold Iron Sword', category: 'weapon', icon: '⚔️', sellPrice: 25, description: 'A proper blade for a proper cultivator.', equip: { slot: 'weapon', weaponType: 'jian', realmReq: 0, attackSpeedSec: 2.4, modifiers: [{ key: 'attackFlat', value: 9 }, { key: 'accuracyFlat', value: 10 }] } },
  { id: 'azure_steel_sword', name: 'Azure Steel Sword', category: 'weapon', icon: '🔷', sellPrice: 180, description: 'Hums when qi runs through it.', equip: { slot: 'weapon', weaponType: 'jian', realmReq: 1, attackSpeedSec: 2.2, modifiers: [{ key: 'attackFlat', value: 26 }, { key: 'critChancePct', value: 4 }, { key: 'accuracyFlat', value: 40 }] } },
  { id: 'iron_knuckles', name: 'Iron Knuckles', category: 'weapon', icon: '🥊', sellPrice: 20, description: 'Favoured by body cultivators.', equip: { slot: 'weapon', weaponType: 'fist', realmReq: 0, attackSpeedSec: 2.0, modifiers: [{ key: 'attackFlat', value: 7 }, { key: 'maxHpFlat', value: 15 }] } },
  { id: 'tiger_bone_gauntlets', name: 'Tiger Bone Gauntlets', category: 'weapon', icon: '🦾', sellPrice: 170, description: 'Carved from a spirit tiger’s forelimbs.', equip: { slot: 'weapon', weaponType: 'fist', realmReq: 1, attackSpeedSec: 2.0, modifiers: [{ key: 'attackFlat', value: 20 }, { key: 'maxHpPct', value: 8 }] } },
  { id: 'hemp_robe', name: 'Outer Disciple Robe', category: 'robe', icon: '👘', sellPrice: 3, description: 'Plain hemp, faint protective runes.', equip: { slot: 'robe', realmReq: 0, modifiers: [{ key: 'physiqueFlat', value: 2 }, { key: 'maxHpFlat', value: 15 }] } },
  { id: 'beast_hide_robe', name: 'Beast Hide Robe', category: 'robe', icon: '🧥', sellPrice: 40, description: 'Stitched from wolf pelts.', equip: { slot: 'robe', realmReq: 0, modifiers: [{ key: 'physiqueFlat', value: 7 }, { key: 'maxHpFlat', value: 40 }] } },
  { id: 'cloud_silk_robe', name: 'Cloud Silk Robe', category: 'robe', icon: '☁️', sellPrice: 220, description: 'Light as mist; turns aside qi attacks.', equip: { slot: 'robe', realmReq: 1, modifiers: [{ key: 'physiqueFlat', value: 18 }, { key: 'qiShieldFlat', value: 15 }, { key: 'maxHpFlat', value: 110 }] } },
  { id: 'jade_pendant', name: 'Calm Jade Pendant', category: 'treasure', icon: '📿', sellPrice: 60, description: 'Keeps the mind still during meditation.', equip: { slot: 'treasure', realmReq: 0, modifiers: [{ key: 'cultivationPct', value: 10 }] } },
  { id: 'wolf_fang_charm', name: 'Wolf King Fang Charm', category: 'treasure', icon: '🦷', sellPrice: 250, description: 'The fang of the Moonshadow Wolf King.', equip: { slot: 'treasure', realmReq: 1, modifiers: [{ key: 'critChancePct', value: 6 }, { key: 'attackFlat', value: 6 }] } },

  { id: 'koi_scale_amulet', name: 'Koi Scale Amulet', category: 'treasure', icon: '🎏', sellPrice: 120, description: 'A golden koi scale. Fortune follows those who wear it.', equip: { slot: 'treasure', realmReq: 0, modifiers: [{ key: 'luckFlat', value: 6 }] } },
  { id: 'flamesteel_sword', name: 'Flamesteel Sword', category: 'weapon', icon: '🔥', sellPrice: 900, description: 'Forged in earth-fire; it never cools.', equip: { slot: 'weapon', weaponType: 'jian', realmReq: 2, attackSpeedSec: 2.2, modifiers: [{ key: 'attackFlat', value: 70 }, { key: 'critChancePct', value: 5 }, { key: 'accuracyFlat', value: 120 }] } },
  { id: 'frostbone_gauntlets', name: 'Frostbone Gauntlets', category: 'weapon', icon: '🧤', sellPrice: 880, description: 'Carved from frost wolf bones.', equip: { slot: 'weapon', weaponType: 'fist', realmReq: 2, attackSpeedSec: 2.0, modifiers: [{ key: 'attackFlat', value: 55 }, { key: 'maxHpPct', value: 12 }] } },
  { id: 'flame_silk_robe', name: 'Flame Silk Robe', category: 'robe', icon: '🧣', sellPrice: 950, description: 'Woven from fire-silkworm thread.', equip: { slot: 'robe', realmReq: 2, modifiers: [{ key: 'physiqueFlat', value: 45 }, { key: 'qiShieldFlat', value: 40 }, { key: 'maxHpFlat', value: 400 }] } },
  { id: 'thunderwood_charm', name: 'Thunderwood Charm', category: 'treasure', icon: '🪬', sellPrice: 1400, description: 'Carved from lightning-struck wood. Heaven’s wrath slides off it.', equip: { slot: 'treasure', realmReq: 2, modifiers: [{ key: 'tribulationResistPct', value: 12 }, { key: 'maxHpPct', value: 5 }] } },
  { id: 'heavens_fortune_pendant', name: 'Heaven’s Fortune Pendant', category: 'treasure', icon: '🧿', sellPrice: 2000, description: 'The heavens smile a little wider on its wearer.', equip: { slot: 'treasure', realmReq: 1, modifiers: [{ key: 'luckFlat', value: 12 }, { key: 'breakthroughChance', value: 2 }] } },
  { id: 'star_iron_sword', name: 'Star Iron Sword', category: 'weapon', icon: '🌠', sellPrice: 4200, description: 'Meteoric iron that remembers the stars.', equip: { slot: 'weapon', weaponType: 'jian', realmReq: 3, attackSpeedSec: 2.1, modifiers: [{ key: 'attackFlat', value: 190 }, { key: 'critChancePct', value: 7 }, { key: 'accuracyFlat', value: 350 }] } },
  { id: 'dragon_bone_gauntlets', name: 'Dragon Bone Gauntlets', category: 'weapon', icon: '🐲', sellPrice: 4100, description: 'Heavy with the might of an ancient wyrm.', equip: { slot: 'weapon', weaponType: 'fist', realmReq: 3, attackSpeedSec: 2.0, modifiers: [{ key: 'attackFlat', value: 150 }, { key: 'maxHpPct', value: 15 }, { key: 'physiqueFlat', value: 40 }] } },

  // Weapons for the styles beyond sword and fist. See src/data/weapons.ts.
  { id: 'willow_leaf_saber', name: 'Willow-Leaf Saber', category: 'weapon', icon: '🔪', sellPrice: 26, description: 'A single edge, curved so the cut carries on past the target.', equip: { slot: 'weapon', weaponType: 'dao', realmReq: 0, attackSpeedSec: 2.6, modifiers: [{ key: 'attackFlat', value: 11 }] } },
  { id: 'nine_ring_saber', name: 'Nine-Ring Saber', category: 'weapon', icon: '🌗', sellPrice: 190, description: 'The rings ring. That is not decoration; it is so you cannot hear your own footwork.', equip: { slot: 'weapon', weaponType: 'dao', realmReq: 1, attackSpeedSec: 2.6, modifiers: [{ key: 'attackFlat', value: 31 }, { key: 'lifestealPct', value: 3 }] } },
  { id: 'ember_tide_saber', name: 'Ember Tide Saber', category: 'weapon', icon: '🌋', sellPrice: 960, description: 'Quenched in earth-fire and never fully cooled since.', equip: { slot: 'weapon', weaponType: 'dao', realmReq: 2, attackSpeedSec: 2.5, modifiers: [{ key: 'attackFlat', value: 84 }, { key: 'lifestealPct', value: 5 }, { key: 'critChancePct', value: 3 }] } },
  { id: 'sky_severing_saber', name: 'Sky-Severing Saber', category: 'weapon', icon: '🌑', sellPrice: 4400, description: 'Heavy enough that stopping it is harder than swinging it.', equip: { slot: 'weapon', weaponType: 'dao', realmReq: 3, attackSpeedSec: 2.5, modifiers: [{ key: 'attackFlat', value: 228 }, { key: 'lifestealPct', value: 8 }, { key: 'attackPct', value: 6 }] } },
  { id: 'ash_shaft_spear', name: 'Ash Shaft Spear', category: 'weapon', icon: '🔱', sellPrice: 25, description: 'Plain ash, iron head, longer than you are tall.', equip: { slot: 'weapon', weaponType: 'qiang', realmReq: 0, attackSpeedSec: 2.3, modifiers: [{ key: 'attackFlat', value: 9 }, { key: 'accuracyFlat', value: 14 }] } },
  { id: 'serpent_tongue_spear', name: 'Serpent Tongue Spear', category: 'weapon', icon: '🐍', sellPrice: 185, description: 'The head forks. Both forks are the point.', equip: { slot: 'weapon', weaponType: 'qiang', realmReq: 1, attackSpeedSec: 2.3, modifiers: [{ key: 'attackFlat', value: 26 }, { key: 'accuracyFlat', value: 55 }, { key: 'evasionFlat', value: 12 }] } },
  { id: 'cinder_lance', name: 'Cinder Lance', category: 'weapon', icon: '🎇', sellPrice: 920, description: 'The tassel below the head is soaked in oil. It is not for show.', equip: { slot: 'weapon', weaponType: 'qiang', realmReq: 2, attackSpeedSec: 2.2, modifiers: [{ key: 'attackFlat', value: 70 }, { key: 'accuracyFlat', value: 150 }, { key: 'evasionFlat', value: 30 }] } },
  { id: 'starfall_spear', name: 'Starfall Spear', category: 'weapon', icon: '✨', sellPrice: 4300, description: 'Thrown once, by someone who never needed to throw it twice.', equip: { slot: 'weapon', weaponType: 'qiang', realmReq: 3, attackSpeedSec: 2.2, modifiers: [{ key: 'attackFlat', value: 190 }, { key: 'accuracyFlat', value: 400 }, { key: 'evasionFlat', value: 70 }] } },
  { id: 'hardwood_staff', name: 'Hardwood Staff', category: 'weapon', icon: '🦯', sellPrice: 22, description: 'A walking stick until somebody makes it otherwise.', equip: { slot: 'weapon', weaponType: 'gun', realmReq: 0, attackSpeedSec: 2.8, modifiers: [{ key: 'attackFlat', value: 7 }, { key: 'maxHpFlat', value: 20 }] } },
  { id: 'iron_banded_staff', name: 'Iron-Banded Staff', category: 'weapon', icon: '🪵', sellPrice: 175, description: 'Banded at both ends so the ends survive what you do with them.', equip: { slot: 'weapon', weaponType: 'gun', realmReq: 1, attackSpeedSec: 2.8, modifiers: [{ key: 'attackFlat', value: 21 }, { key: 'maxHpPct', value: 6 }, { key: 'qiShieldFlat', value: 12 }] } },
  { id: 'earth_marrow_staff', name: 'Earth Marrow Staff', category: 'weapon', icon: '🪨', sellPrice: 890, description: 'Cut from a vein of earth marrow. It does not bend and it does not care.', equip: { slot: 'weapon', weaponType: 'gun', realmReq: 2, attackSpeedSec: 2.7, modifiers: [{ key: 'attackFlat', value: 56 }, { key: 'maxHpPct', value: 11 }, { key: 'qiShieldFlat', value: 40 }] } },
  { id: 'heaven_propping_pillar', name: 'Heaven-Propping Pillar', category: 'weapon', icon: '🏛️', sellPrice: 4150, description: 'Too heavy for a person. That has never stopped anyone who could lift it.', equip: { slot: 'weapon', weaponType: 'gun', realmReq: 3, attackSpeedSec: 2.7, modifiers: [{ key: 'attackFlat', value: 152 }, { key: 'maxHpPct', value: 16 }, { key: 'qiShieldFlat', value: 110 }, { key: 'physiqueFlat', value: 35 }] } },
  { id: 'leather_nine_whip', name: 'Leather Nine-Section Whip', category: 'weapon', icon: '➰', sellPrice: 24, description: 'Nine sections of hardened leather. It hurts you first, while you learn.', equip: { slot: 'weapon', weaponType: 'bian', realmReq: 0, attackSpeedSec: 1.8, modifiers: [{ key: 'attackFlat', value: 7 }, { key: 'critChancePct', value: 3 }] } },
  { id: 'coiled_iron_whip', name: 'Coiled Iron Chain Whip', category: 'weapon', icon: '⛓️', sellPrice: 180, description: 'No line to block, because it has no line.', equip: { slot: 'weapon', weaponType: 'bian', realmReq: 1, attackSpeedSec: 1.8, modifiers: [{ key: 'attackFlat', value: 20 }, { key: 'critChancePct', value: 6 }, { key: 'attackSpeedPct', value: 5 }] } },
  { id: 'scorch_chain', name: 'Scorch Chain', category: 'weapon', icon: '🔗', sellPrice: 900, description: 'Links forged from scorch iron, still warm where they touch.', equip: { slot: 'weapon', weaponType: 'bian', realmReq: 2, attackSpeedSec: 1.7, modifiers: [{ key: 'attackFlat', value: 53 }, { key: 'critChancePct', value: 9 }, { key: 'attackSpeedPct', value: 9 }] } },
  { id: 'thunder_serpent_chain', name: 'Thunder Serpent Chain', category: 'weapon', icon: '🐉', sellPrice: 4250, description: 'It moves before your arm does, which the wielder gets used to eventually.', equip: { slot: 'weapon', weaponType: 'bian', realmReq: 3, attackSpeedSec: 1.7, modifiers: [{ key: 'attackFlat', value: 143 }, { key: 'critChancePct', value: 12 }, { key: 'attackSpeedPct', value: 14 }] } },
  { id: 'paper_war_fan', name: 'Paper War Fan', category: 'weapon', icon: '🪭', sellPrice: 23, description: 'Paper over bamboo. The ribs are sharpened, which is the joke.', equip: { slot: 'weapon', weaponType: 'shan', realmReq: 0, attackSpeedSec: 1.9, modifiers: [{ key: 'attackFlat', value: 6 }, { key: 'evasionFlat', value: 12 }] } },
  { id: 'iron_ribbed_fan', name: 'Iron-Ribbed Fan', category: 'weapon', icon: '🌬️', sellPrice: 182, description: 'A sword you are allowed to carry into a banquet.', equip: { slot: 'weapon', weaponType: 'shan', realmReq: 1, attackSpeedSec: 1.9, modifiers: [{ key: 'attackFlat', value: 18 }, { key: 'evasionFlat', value: 45 }, { key: 'maxQiFlat', value: 60 }] } },
  { id: 'cinder_feather_fan', name: 'Cinder Feather Fan', category: 'weapon', icon: '🪶', sellPrice: 910, description: 'Fanned once, and the fire goes where you were pointing.', equip: { slot: 'weapon', weaponType: 'shan', realmReq: 2, attackSpeedSec: 1.8, modifiers: [{ key: 'attackFlat', value: 49 }, { key: 'evasionFlat', value: 110 }, { key: 'maxQiFlat', value: 220 }, { key: 'qiRegenFlat', value: 4 }] } },
  { id: 'frost_cloud_fan', name: 'Frost Cloud Fan', category: 'weapon', icon: '❄️', sellPrice: 4180, description: 'Closed, it is a rod of frost jade. Opened, the weather changes.', equip: { slot: 'weapon', weaponType: 'shan', realmReq: 3, attackSpeedSec: 1.8, modifiers: [{ key: 'attackFlat', value: 133 }, { key: 'evasionFlat', value: 260 }, { key: 'maxQiFlat', value: 700 }, { key: 'qiRegenFlat', value: 12 }] } },
  { id: 'leviathan_scale_robe', name: 'Leviathan Scale Robe', category: 'robe', icon: '🛡️', sellPrice: 5200, description: 'Stitched from the scales of a sea sovereign.', equip: { slot: 'robe', realmReq: 3, modifiers: [{ key: 'physiqueFlat', value: 140 }, { key: 'qiShieldFlat', value: 120 }, { key: 'maxHpFlat', value: 1500 }] } },

  // ── Manuals ──────────────────────────────────────────────
  { id: 'manual_nine_suns', name: 'Scroll: Nine Suns Scripture', category: 'manual', icon: '📙', sellPrice: 1500, description: 'A Profound-grade fire cultivation manual.', teaches: { kind: 'manual', id: 'nineSunsScripture' } },
  { id: 'manual_frozen_heart', name: 'Scroll: Frozen Heart Sutra', category: 'manual', icon: '📙', sellPrice: 1500, description: 'A Profound-grade water cultivation manual.', teaches: { kind: 'manual', id: 'frozenHeartSutra' } },
  { id: 'manual_mountain_sea', name: 'Scroll: Mountain and Sea Canon', category: 'manual', icon: '📙', sellPrice: 1500, description: 'A Profound-grade earth cultivation manual.', teaches: { kind: 'manual', id: 'mountainSeaCanon' } },
  { id: 'manual_azure_wood', name: 'Scroll: Azure Wood Scripture', category: 'manual', icon: '📜', sellPrice: 50, description: 'A Yellow-grade wood cultivation manual.', teaches: { kind: 'manual', id: 'azureWoodScripture' } },
  { id: 'manual_blazing_sun', name: 'Scroll: Blazing Sun Art', category: 'manual', icon: '📜', sellPrice: 50, description: 'A Yellow-grade fire cultivation manual.', teaches: { kind: 'manual', id: 'blazingSunArt' } },
  { id: 'manual_iron_mountain', name: 'Scroll: Iron Mountain Canon', category: 'manual', icon: '📜', sellPrice: 50, description: 'A Yellow-grade earth cultivation manual.', teaches: { kind: 'manual', id: 'ironMountainCanon' } },
  { id: 'manual_flowing_river', name: 'Scroll: Flowing River Sutra', category: 'manual', icon: '📜', sellPrice: 50, description: 'A Yellow-grade water cultivation manual.', teaches: { kind: 'manual', id: 'flowingRiverSutra' } },
  { id: 'manual_golden_edge', name: 'Scroll: Golden Edge Classic', category: 'manual', icon: '📜', sellPrice: 50, description: 'A Yellow-grade metal cultivation manual.', teaches: { kind: 'manual', id: 'goldenEdgeClassic' } },
  { id: 'tech_sword_crescent', name: 'Martial Scroll: Sword Qi Crescent', category: 'manual', icon: '📘', sellPrice: 80, description: 'Teaches a Profound-grade sword technique.', teaches: { kind: 'technique', id: 'swordQiCrescent' } },
  { id: 'tech_flowing_water', name: 'Martial Scroll: Flowing Water Sword', category: 'manual', icon: '📘', sellPrice: 80, description: 'Teaches a Profound-grade sword technique.', teaches: { kind: 'technique', id: 'flowingWaterSword' } },
  { id: 'tech_ten_thousand', name: 'Martial Scroll: Ten Thousand Swords Return to One', category: 'manual', icon: '📕', sellPrice: 400, description: 'Teaches an Earth-grade sword technique.', teaches: { kind: 'technique', id: 'tenThousandSwords' } },
  { id: 'tech_bronze_skin', name: 'Martial Scroll: Bronze Skin Tempering', category: 'manual', icon: '📘', sellPrice: 80, description: 'Teaches a Yellow-grade body technique.', teaches: { kind: 'technique', id: 'bronzeSkin' } },
  { id: 'tech_blood_surge', name: 'Martial Scroll: Blood Qi Surge', category: 'manual', icon: '📘', sellPrice: 80, description: 'Teaches a Profound-grade body technique.', teaches: { kind: 'technique', id: 'bloodQiSurge' } },
  { id: 'tech_vajra', name: 'Martial Scroll: Unbreakable Vajra Body', category: 'manual', icon: '📕', sellPrice: 400, description: 'Teaches an Earth-grade body technique.', teaches: { kind: 'technique', id: 'vajraUnbreakable' } },

  // ── M5: secret realm treasures ───────────────────────────
  {
    id: 'heaven_defying_fruit', name: 'Heaven-Defying Spirit Fruit', category: 'pill', icon: '🍑', sellPrice: 8000,
    description: 'Ripens once a millennium inside a secret realm. Permanently raises the purity of every spirit root by 8.',
    pill: { toxicity: 0, rootPurity: 8 },
  },
  ...(
    [
      ['manual_primordial_chaos', 'primordialChaosScripture', 'Primordial Chaos Scripture'],
      ['manual_sword_sovereign', 'swordSovereignCanon', 'Sword Sovereign Canon'],
      ['manual_vermilion_bird', 'vermilionBirdSutra', 'Vermilion Bird Sutra'],
      ['manual_black_tortoise', 'blackTortoiseClassic', 'Black Tortoise Classic'],
      ['manual_azure_dragon', 'azureDragonArt', 'Azure Dragon Art'],
      ['manual_qilin_earth', 'qilinEarthMandate', 'Qilin Earth Mandate'],
    ] as const
  ).map(([id, manual, name]): ItemDef => ({
    id,
    name: `Jade Slip: ${name}`,
    category: 'manual',
    icon: '🟨',
    sellPrice: 30000,
    description: 'A Heaven-grade cultivation manual left behind by an ancient inheritance.',
    teaches: { kind: 'manual', id: manual },
  })),

  // ── M3: combat materials, pills & technique scrolls ──────
  { id: 'soul_essence', name: 'Soul Essence', category: 'material', icon: '🫧', sellPrice: 20, description: 'The residue of a shattered ghost. Nourishes the soul.' },
  { id: 'gu_venom', name: 'Gu Venom', category: 'material', icon: '🧪', sellPrice: 35, description: 'Venom milked from gu creatures.' },
  {
    id: 'soul_nourishing_pill', name: 'Soul Nourishing Pill', category: 'pill', icon: '🔮', sellPrice: 180,
    description: 'Thickens the soul against attack. (+40 soul defense, +40 max qi for 20 min)',
    pill: { toxicity: 6, buff: { id: 'soulNourishing', name: 'Nourished Soul', modifiers: [{ key: 'soulDefenseFlat', value: 40 }, { key: 'maxQiFlat', value: 40 }], durationSec: 1200 } },
  },
  {
    id: 'venom_essence_pill', name: 'Venom Essence Pill', category: 'pill', icon: '💚', sellPrice: 260,
    description: 'Controlled poison that sharpens every strike. (+12% attack, +3% crit for 15 min)',
    pill: { toxicity: 8, buff: { id: 'venomEssence', name: 'Venom Essence', modifiers: [{ key: 'attackPct', value: 12 }, { key: 'critChancePct', value: 3 }], durationSec: 900 } },
  },
  ...(
    [
      ['tech_soul_needle', 'soulNeedle', 'Soul Needle', 80],
      ['tech_mind_shatter', 'mindShatter', 'Mind Shatter', 250],
      ['tech_soul_ward', 'soulWard', 'Soul Ward', 300],
      ['tech_soul_execution', 'soulExecution', 'Heavenly Soul Execution', 1200],
      ['tech_fire_bolt', 'fireBolt', 'Fire Bolt', 60],
      ['tech_earth_spike', 'earthSpike', 'Earth Spike', 90],
      ['tech_metal_blades', 'metalBlades', 'Golden Blade Storm', 300],
      ['tech_tidal_wave', 'tidalWave', 'Tidal Wave', 350],
      ['tech_verdant_storm', 'verdantStorm', 'Verdant Storm', 400],
      ['tech_cataclysm', 'fiveElementsCataclysm', 'Five Elements Cataclysm', 2000],
      ['tech_venom_palm', 'venomPalm', 'Venom Palm', 80],
      ['tech_miasma_cloud', 'miasmaCloud', 'Miasma Cloud', 300],
      ['tech_corrosive_gu', 'corrosiveGu', 'Corrosive Gu', 350],
      ['tech_venom_burst', 'myriadVenomBurst', 'Myriad Venom Burst', 1500],
      ['tech_trapping_array', 'trappingArray', 'Trapping Array', 120],
      ['tech_sword_qi_array', 'swordQiArray', 'Sword Qi Array', 500],
      ['tech_heaven_locking', 'heavenLockingArray', 'Heaven-Locking Array', 900],
      ['tech_myriad_killing', 'myriadKillingArray', 'Myriad Killing Array', 3000],
    ] as const
  ).map(([id, technique, name, sellPrice]): ItemDef => ({
    id,
    name: `Martial Scroll: ${name}`,
    category: 'manual',
    icon: sellPrice >= 1000 ? '📕' : '📘',
    sellPrice,
    description: 'Comprehend it to learn a combat technique.',
    teaches: { kind: 'technique', id: technique },
  })),

  // ── M2: woods ────────────────────────────────────────────
  { id: 'spirit_wood', name: 'Spirit Wood', category: 'wood', icon: '🪵', sellPrice: 2, description: 'Pale wood that holds a trace of qi. Paper, flags and hafts.' },
  { id: 'ironwood', name: 'Ironwood', category: 'wood', icon: '🌲', sellPrice: 8, description: 'Heavy enough to sink. Makes sturdy hafts and array flags.' },
  { id: 'cloud_pine', name: 'Cloud Pine', category: 'wood', icon: '🌳', sellPrice: 24, description: 'Grows above the clouds. Its fibres make fine talisman paper.' },
  { id: 'ember_wood', name: 'Ember Wood', category: 'wood', icon: '🔥', sellPrice: 60, description: 'Smoulders forever without burning away.' },
  { id: 'frost_pine', name: 'Frost Pine', category: 'wood', icon: '🎄', sellPrice: 150, description: 'Needles like ice shards; sap that never freezes.' },

  // ── M2: crafting materials ───────────────────────────────
  { id: 'pill_dregs', name: 'Pill Dregs', category: 'material', icon: '🟫', sellPrice: 1, description: 'A ruined batch. Useless as medicine, excellent as fertilizer.' },
  { id: 'refining_stone', name: 'Refining Stone', category: 'material', icon: '🪨', sellPrice: 15, description: 'Used to carve refinement runes into equipment slots.' },
  { id: 'talisman_paper', name: 'Talisman Paper', category: 'material', icon: '📄', sellPrice: 2, description: 'Yellow spirit-wood paper.' },
  { id: 'cloud_paper', name: 'Cloud Talisman Paper', category: 'material', icon: '📜', sellPrice: 12, description: 'Paper that can hold powerful inscriptions.' },
  { id: 'spirit_ink', name: 'Spirit Ink', category: 'material', icon: '🖋️', sellPrice: 3, description: 'Cinnabar ink infused with qi.' },
  { id: 'array_flag', name: 'Array Flag', category: 'material', icon: '🚩', sellPrice: 4, description: 'Marks the nodes of a formation.' },
  { id: 'jade_array_flag', name: 'Jade Array Flag', category: 'material', icon: '🎌', sellPrice: 30, description: 'A flag with a spirit jade core, for true formations.' },
  { id: 'beast_meat', name: 'Beast Meat', category: 'material', icon: '🥩', sellPrice: 3, description: 'Qi-rich meat from a spirit beast.' },
  { id: 'spirit_rice', name: 'Spirit Rice', category: 'herb', icon: '🍚', sellPrice: 2, description: 'Grown only in spirit fields. Plant it to grow more.' },

  // ── M2: tools & flames ───────────────────────────────────
  { id: 'bronze_furnace', name: 'Bronze Pill Furnace', category: 'tool', icon: '🏺', sellPrice: 60, description: 'A beginner’s furnace. (+8 alchemy quality)', tool: { kind: 'furnace', quality: 8 } },
  { id: 'jade_furnace', name: 'Jade Pill Furnace', category: 'tool', icon: '🟢', sellPrice: 600, description: 'Holds heat evenly. (+15 alchemy quality)', tool: { kind: 'furnace', quality: 15 } },
  { id: 'purple_gold_furnace', name: 'Purple-Gold Furnace', category: 'tool', icon: '🟣', sellPrice: 3000, description: 'Sect-treasury grade. (+24 alchemy quality)', tool: { kind: 'furnace', quality: 24 } },
  { id: 'star_iron_furnace', name: 'Star Iron Furnace', category: 'tool', icon: '🌠', sellPrice: 12000, description: 'Forged from meteoric iron. (+32 alchemy quality)', tool: { kind: 'furnace', quality: 32 } },
  { id: 'iron_hammer', name: 'Iron Forging Hammer', category: 'tool', icon: '🔨', sellPrice: 40, description: 'A smith’s first hammer. (+8 forging quality)', tool: { kind: 'hammer', quality: 8 } },
  { id: 'jade_hammer', name: 'Spirit Jade Hammer', category: 'tool', icon: '⚒️', sellPrice: 500, description: 'Each blow carries qi. (+15 forging quality)', tool: { kind: 'hammer', quality: 15 } },
  { id: 'scorch_hammer', name: 'Scorch Iron Hammer', category: 'tool', icon: '🛠️', sellPrice: 2600, description: 'Glows red at every strike. (+24 forging quality)', tool: { kind: 'hammer', quality: 24 } },
  { id: 'star_hammer', name: 'Star-Falling Hammer', category: 'tool', icon: '☄️', sellPrice: 11000, description: 'Rings like a bell struck by a star. (+32 forging quality)', tool: { kind: 'hammer', quality: 32 } },
  { id: 'earth_fire_seed', name: 'Earth Fire Seed', category: 'tool', icon: '🔥', sellPrice: 800, description: 'A captured spark of earth-fire. (+10 quality to Alchemy and Forging)', tool: { kind: 'flame', quality: 10 } },
  { id: 'salamander_flame', name: 'Salamander Flame', category: 'tool', icon: '🦎', sellPrice: 3500, description: 'The living flame of a beast king. (+18 quality)', tool: { kind: 'flame', quality: 18 } },
  { id: 'cold_soul_flame', name: 'Cold Soul Flame', category: 'tool', icon: '💙', sellPrice: 6000, description: 'A blue flame that burns without heat. (+22 quality)', tool: { kind: 'flame', quality: 22 } },
  { id: 'nine_nether_flame', name: 'Nine Nether Flame', category: 'tool', icon: '🖤', sellPrice: 25000, description: 'A flame from beneath the ninth hell. (+32 quality)', tool: { kind: 'flame', quality: 32 } },

  // ── M2: talismans ────────────────────────────────────────
  { id: 'fireball_talisman', name: 'Fireball Talisman', category: 'talisman', icon: '🔥', sellPrice: 8, description: 'Belt talisman: hurls a fireball for 400% attack as qi damage (12 s cooldown).', talisman: { combat: { kind: 'attack', mult: 4, damageType: 'qi', cooldownSec: 12 } } },
  { id: 'golden_shield_talisman', name: 'Golden Shield Talisman', category: 'talisman', icon: '🛡️', sellPrice: 12, description: 'Belt talisman: below 60% vitality, a golden shield grants +60 physique and +60 qi shield for 8 s (25 s cooldown).', talisman: { combat: { kind: 'shield', modifiers: [{ key: 'physiqueFlat', value: 60 }, { key: 'qiShieldFlat', value: 60 }], durationSec: 8, hpBelowPct: 60, cooldownSec: 25 } } },
  { id: 'escape_talisman', name: 'Escape Talisman', category: 'talisman', icon: '💨', sellPrice: 40, description: 'Belt talisman: burns itself to pull you out of a lethal blow. You flee at 25% vitality with no defeat.', talisman: { combat: { kind: 'escape' } } },
  { id: 'qi_gathering_talisman', name: 'Qi Gathering Talisman', category: 'talisman', icon: '🌀', sellPrice: 20, description: 'Use: +15% cultivation for 15 minutes.', talisman: { buff: { id: 'qiGatheringTalisman', name: 'Qi Gathering Talisman', modifiers: [{ key: 'cultivationPct', value: 15 }], durationSec: 900 } } },
  { id: 'thunder_talisman', name: 'Thunder Talisman', category: 'talisman', icon: '⚡', sellPrice: 90, description: 'Belt talisman: calls lightning for 700% attack as qi damage (20 s cooldown).', talisman: { combat: { kind: 'attack', mult: 7, damageType: 'qi', cooldownSec: 20 } } },
  { id: 'flame_dragon_talisman', name: 'Flame Dragon Talisman', category: 'talisman', icon: '🐉', sellPrice: 400, description: 'Belt talisman: a dragon of flame deals 1200% attack as qi damage (30 s cooldown).', talisman: { combat: { kind: 'attack', mult: 12, damageType: 'qi', cooldownSec: 30 } } },

  // ── M2: formation discs ──────────────────────────────────
  ...(
    [
      ['lesserGathering', 'Lesser Spirit Gathering Array', 40],
      ['herbNurturing', 'Herb Nurturing Array', 80],
      ['stabilizing', 'Base Stabilizing Array', 150],
      ['mindClearing', 'Mind Clearing Array', 600],
      ['spiritGathering', 'Spirit Gathering Array', 700],
      ['killing', 'Five Elements Killing Array', 900],
      ['tribulationWarding', 'Tribulation Warding Array', 3000],
      ['greaterGathering', 'Greater Spirit Gathering Array', 4000],
      ['heavensFavour', 'Heaven’s Favour Array', 20000],
    ] as const
  ).map(([formation, name, sellPrice]): ItemDef => ({
    id: `disc_${formation}`,
    name: `Formation Disc: ${name}`,
    category: 'formation',
    icon: '🔯',
    sellPrice,
    description: 'Install it in a cave abode formation slot (Formations skill page).',
    formation,
  })),

  // ── M2: food ─────────────────────────────────────────────
  { id: 'steamed_spirit_rice', name: 'Steamed Spirit Rice', category: 'food', icon: '🍚', sellPrice: 6, description: 'Simple and nourishing.', food: { heal: 50 } },
  { id: 'roast_beast_meat', name: 'Roast Beast Meat', category: 'food', icon: '🍖', sellPrice: 8, description: 'Charred over a spirit-wood fire.', food: { heal: 90 } },
  { id: 'herb_braised_meat', name: 'Herb-Braised Meat', category: 'food', icon: '🥘', sellPrice: 20, description: 'Slow-braised with spirit grass.', food: { heal: 220, buff: { name: 'Well Fed', modifiers: [{ key: 'hpRegenFlat', value: 2 }], durationSec: 300 } } },
  { id: 'bloodvine_stew', name: 'Bloodvine Stew', category: 'food', icon: '🍲', sellPrice: 55, description: 'Warms the blood.', food: { heal: 600, buff: { name: 'Warm Blood', modifiers: [{ key: 'attackPct', value: 8 }], durationSec: 600 } } },
  { id: 'jade_ginseng_soup', name: 'Jade Ginseng Soup', category: 'food', icon: '🥣', sellPrice: 120, description: 'A sect elder’s favourite.', food: { heal: 1500, buff: { name: 'Ginseng Vigor', modifiers: [{ key: 'maxHpPct', value: 8 }], durationSec: 900 } } },
  { id: 'ember_skewers', name: 'Ember Scorpion Skewers', category: 'food', icon: '🍢', sellPrice: 300, description: 'Still smoking when served.', food: { heal: 4000, buff: { name: 'Ember Hide', modifiers: [{ key: 'physiqueFlat', value: 40 }], durationSec: 900 } } },
  { id: 'dragon_blood_feast', name: 'Dragon Blood Feast', category: 'food', icon: '🍱', sellPrice: 900, description: 'A banquet fit for a Nascent Soul elder.', food: { heal: 9000, buff: { name: 'Dragon’s Feast', modifiers: [{ key: 'attackPct', value: 15 }, { key: 'maxHpPct', value: 10 }], durationSec: 1200 } } },

  // ── M7: longevity ────────────────────────────────────────
  { id: 'longevity_pill', name: 'Longevity Pill', category: 'pill', icon: '🍑', sellPrice: 600, description: 'Adds 10 years of lifespan. Each further Longevity Pill works half as well.', pill: { lifespan: 10, toxicity: 6 } },
  { id: 'tortoise_longevity_pill', name: 'Black Tortoise Longevity Pill', category: 'pill', icon: '🐢', sellPrice: 8000, description: 'Adds 30 years of lifespan. Each further one works half as well.', pill: { lifespan: 30, toxicity: 12 } },

  // ── M6: beast taming ─────────────────────────────────────
  ...BEAST_SPECIES.map((b): ItemDef => ({
    id: b.eggItem,
    name: `${b.name} Egg`,
    category: 'egg',
    icon: '🥚',
    sellPrice: b.eggPrice,
    description: `Place it in a Beast Pen incubator to hatch a ${b.name} (Beast Taming ${b.tamingLevel}).`,
  })),
  { id: 'beast_feed', name: 'Beast Feed', category: 'material', icon: '🥣', sellPrice: 3, description: 'Mash of spirit grass and rice. Beasts grow on it. (+30 beast xp)' },
  { id: 'spirit_beast_feed', name: 'Spirit Beast Feed', category: 'material', icon: '🍖', sellPrice: 25, description: 'Ginseng-soaked meat. (+160 beast xp)' },
  { id: 'blood_marrow_feed', name: 'Blood Marrow Feed', category: 'material', icon: '🩸', sellPrice: 180, description: 'Only beasts with a bloodline can stomach it. (+900 beast xp)' },

  // ── M6: puppetry ─────────────────────────────────────────
  { id: 'puppet_joint', name: 'Puppet Joints', category: 'material', icon: '⚙️', sellPrice: 3, description: 'Carved spirit-wood joints bound with copper pins.' },
  { id: 'spirit_thread', name: 'Spirit Thread', category: 'material', icon: '🧵', sellPrice: 6, description: 'Thread spun from spirit fur. It carries qi like a meridian.' },
  { id: 'puppet_jade_core', name: 'Puppet Jade Core', category: 'material', icon: '🟩', sellPrice: 70, description: 'A jade heart that lets a puppet hold simple commands.' },
  ...PUPPETS.map((p): ItemDef => ({
    id: puppetItemId(p.id),
    name: p.name,
    category: 'puppet',
    icon: p.icon,
    sellPrice: p.sellPrice,
    description: `${p.description} Install it in the Puppet Workshop (Cave Abode).`,
  })),

  // ── M6: divination ───────────────────────────────────────
  { id: 'fate_thread', name: 'Fate Thread', category: 'material', icon: '🪡', sellPrice: 2, description: 'A glimmer of karma caught from the stars. Used to attune star mansions and reroll the day’s fortune.' },
  { id: 'star_fragment', name: 'Star Fragment', category: 'material', icon: '🌟', sellPrice: 400, description: 'A shard of starlight made solid. Needed for the highest mansion attunements.' },
];

// ── Grade variants ─────────────────────────────────────────
const round3 = (n: number) => Math.round(n * 1000) / 1000;
const NO_VARIANTS = new Set(['spirit_spring_water']);

function pillVariant(base: ItemDef, grade: GradeDef): ItemDef {
  const p = base.pill!;
  const m = grade.mult;
  return {
    ...base,
    id: base.id + grade.suffix,
    name: `${grade.name} ${base.name}`,
    sellPrice: Math.max(1, Math.round(base.sellPrice * grade.sellMult)),
    baseId: base.id,
    grade: grade.id,
    pill: {
      ...p,
      toxicity: round3(p.toxicity * grade.toxicity),
      heal: p.heal && Math.round(p.heal * m),
      cultivation: p.cultivation && Math.round(p.cultivation * m),
      breakthroughBonus: p.breakthroughBonus && round3(p.breakthroughBonus * m),
      breachBonus: p.breachBonus && round3(p.breachBonus * m),
      purity: p.purity && round3(p.purity * m),
      stability: p.stability && round3(p.stability * m),
      turbulence: p.turbulence && round3(p.turbulence * m),
      lifespan: p.lifespan && round3(p.lifespan * m),
      buff: p.buff && { ...p.buff, modifiers: p.buff.modifiers.map((x) => ({ key: x.key, value: round3(x.value * m) })) },
    },
  };
}

function equipVariant(base: ItemDef, grade: GradeDef): ItemDef {
  const e = base.equip!;
  return {
    ...base,
    id: base.id + grade.suffix,
    name: `${grade.name} ${base.name}`,
    sellPrice: Math.round(base.sellPrice * grade.sellMult),
    baseId: base.id,
    grade: grade.id,
    equip: { ...e, modifiers: e.modifiers.map((x) => ({ key: x.key, value: round3(x.value * grade.mult) })) },
  };
}

// Equipment for the immortal ranks, derived from the realm curve rather than hand-written, and
// graded by the same rules as everything else a forge turns out.
list.push(...highGear());

const variants: ItemDef[] = [];
for (const base of list) {
  if (NO_VARIANTS.has(base.id)) continue;
  if (base.pill) for (const g of PILL_GRADES) if (g.suffix) variants.push(pillVariant(base, g));
  if (base.equip) for (const g of EQUIP_GRADES) if (g.suffix) variants.push(equipVariant(base, g));
}
for (const base of list) {
  if (base.pill && !NO_VARIANTS.has(base.id)) base.grade = 'mid';
  if (base.equip) base.grade = 'common';
}

const all = [...list, ...variants];

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(all.map((i) => [i.id, i]));
export const ITEM_LIST = all;

/** The item id produced at a given quality tier (0..3). */
export function gradedItemId(baseId: string, tier: number): string {
  const base = ITEMS[baseId];
  if (!base || NO_VARIANTS.has(baseId)) return baseId;
  if (base.pill) return baseId + PILL_GRADES[tier].suffix;
  if (base.equip) return baseId + EQUIP_GRADES[tier].suffix;
  return baseId;
}

export function isGraded(baseId: string): boolean {
  const base = ITEMS[baseId];
  return !!base && !NO_VARIANTS.has(baseId) && !!(base.pill || base.equip);
}

export function item(id: string): ItemDef {
  const def = ITEMS[id];
  if (!def) throw new Error(`Unknown item: ${id}`);
  return def;
}
