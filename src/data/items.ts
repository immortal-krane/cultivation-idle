import { an } from '../engine/numText';
import { buildForgedItem } from './gearAffixes';
import { BEAST_SPECIES } from './beasts';
import { BODY_ROAD_ITEMS } from './bodyRoad';
import { LIFE_PILL_ITEMS } from './lifePills';
import { SOUL_ROAD_ITEMS } from './soul';
import { CRAFT_GRADES, EQUIP_GRADES, MASTERPIECE_GRADES, PILL_GRADES, type GradeDef } from './crafting';
import { catalogueScrolls } from './catalogueArts';
import { WHEEL_SUTRA_ITEMS } from './sixPaths';
import { highGear } from './highCrafting';
import { ammoItems } from './ammo';
import { highRealmParts } from './highRealms';
import { SECT_GEAR_IDS, sectGear } from './sectGear';
import { ROAD_ITEMS } from './roads';
import { pathManualItems } from './pathManuals';
import { decorItems } from './abodeRooms';
import { festivalItems } from './festivals';
import { belowItems } from './worldBelow';
import { PUPPETS, puppetItemId } from './puppets';
import { SECRET_REALMS, sealItemId } from './secretRealms';
import { PAST_99_ITEMS } from './pastNinetyNine';
import { GLYPH_ITEMS } from './enchanting';
import { GATHER_TOOL_ITEMS } from './gatheringTools';
import { BLADE_POISON_ITEMS, buildElixir, REFINED_ITEMS } from './refined';
import { buildSlip, SLIP_PREFIX } from './jadeSlips';
import { TECHNIQUES } from './combat';
import { LINE_CORE_ITEMS } from './lineCores';
import { HIDDEN_ITEMS } from './hiddenRecipes';
import { NAMED_ROOT_ITEMS } from './namedRoots';
import { GARDEN_ITEMS } from './garden';
import { FISHING_ITEMS } from './fishing';
import { STEAM_GOODS } from './steamGoods';
import type { ItemDef, Modifier } from './types';
import { RACE_NUMBERS } from './races';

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
  { id: 'toad_venom', name: 'Marsh Toad Venom', category: 'material', icon: '🐸', sellPrice: 15, description: 'Numbing venom from Blackwind Marsh. Talisman crafters ink it into venom needles.' },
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
  { id: 'dao_seal', name: 'Dao Seal', category: 'material', icon: '🀄', sellPrice: 3_600_000, description: 'The mark a ruled Dao leaves when it kneels. Past Dao Ancestor, it is what gear is forged from.' },
  { id: 'severed_thread', name: 'Severed Fate Thread', category: 'material', icon: '🧵', sellPrice: 48_000_000, description: 'A cut end of somebody’s fate, still warm. From Heavenly Transcendent, gear is forged from it, and a fate can be rewritten with it.' },
  { id: 'primordial_qi', name: 'Wisp of Primordial Qi', category: 'material', icon: '🌫️', sellPrice: 640_000_000, description: 'Qi from before heaven and earth were parted, heavier than any qi since. From Primordial Monarch it condenses while you meditate, gear is forged from it, and what you wear can be tempered in it.' },
  { id: 'law_shard', name: 'Shard of Chaos Law', category: 'material', icon: '⚖️', sellPrice: 8_400_000_000, description: 'A law once set down in chaos, broken off where it held. From Chaos Emperor, gear is forged from it.' },
  { id: 'genesis_spark', name: 'Spark of Genesis', category: 'material', icon: '✴️', sellPrice: 110_000_000_000, description: 'A spark struck off a universe as it was made. From Origin Sovereign, gear is forged from it.' },
  { id: 'boundless_mote', name: 'Mote of the Boundless', category: 'material', icon: '♾️', sellPrice: 1_450_000_000_000, description: 'A speck of what lies past space and time, with no edge anywhere. From Boundless Transcendent, gear is forged from it.' },
  { id: 'abyss_pearl', name: 'Abyssal Pearl', category: 'material', icon: '🫧', sellPrice: 19_000_000_000_000, description: 'Grown around a grain of nothing, at a depth where nothing is all there is. Hold it to your ear and the sea goes quiet.' },
  { id: 'unwritten_ink', name: 'Unwritten Ink', category: 'material', icon: '🖋️', sellPrice: 245_000_000_000_000, description: 'Ink for a stroke that has not been made. Whatever you put it to has not quite happened yet.' },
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
    description: 'Burns through the flesh, leaving it harder than before, and burns out a poison a fight left. Cures Poisoned.',
    pill: { toxicity: 6, cleanse: ['poisoned'], buff: { id: 'bodyTempering', name: 'Tempered Body', modifiers: [{ key: 'maxHpPct', value: 15 }, { key: 'physiqueFlat', value: 10 }], durationSec: 600 } },
  },
  // A training session's push (players, 2026-11-21): half an hour, toxicity like any pill. The arrays
  // (data/formations.ts) are the lasting, slot-costly kind; glyphs and forged gear the kind you wear.
  {
    id: 'iron_marrow_pill', name: 'Iron Marrow Pill', category: 'pill', icon: '🦴', sellPrice: 60,
    description: 'Drives medicine into the marrow: for half an hour, a tempered body takes the hammer faster.',
    pill: { toxicity: 8, buff: { id: 'ironMarrow', name: 'Iron Marrow', modifiers: [{ key: 'temperingPct', value: 40 }], durationSec: 1800 } },
  },
  {
    id: 'still_soul_pill', name: 'Still Soul Pill', category: 'pill', icon: '🪷', sellPrice: 140,
    description: 'Quiets the mind around the soul: for half an hour, nurturing it goes faster. Cures a Soul Scar.',
    pill: { toxicity: 8, cleanse: ['soulScar'], buff: { id: 'stillSoul', name: 'Still Soul', modifiers: [{ key: 'soulPacePct', value: 40 }], durationSec: 1800 } },
  },
  {
    id: 'spirit_condensing_pill', name: 'Spirit Condensing Pill', category: 'pill', icon: '🔵', sellPrice: 70,
    description: 'Releases a burst of refined qi straight into the dantian, warm enough to thaw Cold Qi.',
    pill: { toxicity: 8, cultivation: 400, cleanse: ['coldQi'] },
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
    description: 'Knits torn meridians. Cures Meridian Injury, Torn Meridians, Cracked Meridians and Qi Deviation.',
    pill: { toxicity: 6, cleanse: ['meridianInjury', 'tornMeridians', 'crackedMeridians', 'qiDeviation'] },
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
  // A second gate pill, for the gates that come later. A player with low luck found the chance
  // sat near half however they prepared; this stacks with the Meridian Breaking Pill.
  {
    id: 'gate_piercing_pill', name: 'Heaven-Gate Piercing Pill', category: 'pill', icon: '🗝️', sellPrice: 2400,
    description: 'Thunder and marrow, pressed into one pill that knocks from both sides. (+15% chance when breaching a Heavenly Gate; stacks with a Meridian Breaking Pill)',
    pill: { toxicity: 18, breachBonus: 0.15 },
  },
  // The Immortal Gates (data/cycles.ts) open at a few per cent before talent; the two gate pills
  // above were all there was, and both are early. A third for the immortal realms, stacking with them.
  {
    id: 'gate_sundering_pill', name: 'Gate-Sundering Immortal Pill', category: 'pill', icon: '🔓', sellPrice: 9_500,
    description: 'Bodhi, tribulation lotus and immortal jade: a pill that does not knock on a gate but takes it off its hinges. (+20% chance when breaching a gate; stacks with the other gate pills)',
    pill: { toxicity: 24, breachBonus: 0.2 },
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

  // Dao Fruit (the Dao page, again; 2026-10-20): a catalyst for any Dao in three grades. Tea and
  // rubbings are sold only early and a Dao Seed knows one of eight Daos, so the later Daos of eighty-two
  // ran short at their Dao Barriers. Found in secret realms, world bosses' shares and at auction.
  { id: 'dao_fruit_lesser', name: 'Lesser Dao Fruit', category: 'material', icon: '🍐', sellPrice: 2500, description: 'A fruit grown where a Dao was once understood. (+25% comprehension chance, any Dao)', daoCatalyst: { bonus: 0.25 } },
  { id: 'dao_fruit_greater', name: 'Greater Dao Fruit', category: 'material', icon: '🍑', sellPrice: 40000, description: 'Its skin carries the patterns of a Dao, if you look long enough. (+45% comprehension chance, any Dao)', daoCatalyst: { bonus: 0.45 } },
  { id: 'dao_fruit_heavenly', name: 'Heavenly Dao Fruit', category: 'material', icon: '🌟', sellPrice: 900000, description: 'Heaven grows a few a millennium, and is careful where it drops them. (+70% comprehension chance, any Dao)', daoCatalyst: { bonus: 0.7 } },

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
  { id: 'nine_ring_saber', name: 'Nine-Ring Saber', category: 'weapon', icon: '🌗', sellPrice: 190, description: 'The rings are there so you cannot hear your own footwork.', equip: { slot: 'weapon', weaponType: 'dao', realmReq: 1, attackSpeedSec: 2.6, modifiers: [{ key: 'attackFlat', value: 31 }, { key: 'lifestealPct', value: 3 }] } },
  { id: 'ember_tide_saber', name: 'Ember Tide Saber', category: 'weapon', icon: '🌋', sellPrice: 960, description: 'Quenched in earth-fire and never fully cooled since.', equip: { slot: 'weapon', weaponType: 'dao', realmReq: 2, attackSpeedSec: 2.5, modifiers: [{ key: 'attackFlat', value: 84 }, { key: 'lifestealPct', value: 5 }, { key: 'critChancePct', value: 3 }] } },
  { id: 'sky_severing_saber', name: 'Sky-Severing Saber', category: 'weapon', icon: '🌑', sellPrice: 4400, description: 'Heavy enough that stopping it is harder than swinging it.', equip: { slot: 'weapon', weaponType: 'dao', realmReq: 3, attackSpeedSec: 2.5, modifiers: [{ key: 'attackFlat', value: 228 }, { key: 'lifestealPct', value: 8 }, { key: 'attackPct', value: 6 }] } },
  { id: 'ash_shaft_spear', name: 'Ash Shaft Spear', category: 'weapon', icon: '🔱', sellPrice: 25, description: 'Plain ash, iron head, longer than you are tall.', equip: { slot: 'weapon', weaponType: 'qiang', realmReq: 0, attackSpeedSec: 2.3, modifiers: [{ key: 'attackFlat', value: 9 }, { key: 'accuracyFlat', value: 14 }] } },
  { id: 'serpent_tongue_spear', name: 'Serpent Tongue Spear', category: 'weapon', icon: '🐍', sellPrice: 185, description: 'The head forks. Both forks are the point.', equip: { slot: 'weapon', weaponType: 'qiang', realmReq: 1, attackSpeedSec: 2.3, modifiers: [{ key: 'attackFlat', value: 26 }, { key: 'accuracyFlat', value: 55 }, { key: 'evasionFlat', value: 12 }] } },
  { id: 'cinder_lance', name: 'Cinder Lance', category: 'weapon', icon: '🎇', sellPrice: 920, description: 'The tassel below the head is soaked in oil. It is not for show.', equip: { slot: 'weapon', weaponType: 'qiang', realmReq: 2, attackSpeedSec: 2.2, modifiers: [{ key: 'attackFlat', value: 70 }, { key: 'accuracyFlat', value: 150 }, { key: 'evasionFlat', value: 30 }] } },
  { id: 'starfall_spear', name: 'Starfall Spear', category: 'weapon', icon: '✨', sellPrice: 4300, description: 'Thrown once, by someone who never needed to throw it twice.', equip: { slot: 'weapon', weaponType: 'qiang', realmReq: 3, attackSpeedSec: 2.2, modifiers: [{ key: 'attackFlat', value: 190 }, { key: 'accuracyFlat', value: 400 }, { key: 'evasionFlat', value: 70 }] } },
  { id: 'hardwood_staff', name: 'Hardwood Staff', category: 'weapon', icon: '🦯', sellPrice: 22, description: 'A walking stick until somebody makes it otherwise.', equip: { slot: 'weapon', weaponType: 'gun', realmReq: 0, attackSpeedSec: 2.8, modifiers: [{ key: 'attackFlat', value: 7 }, { key: 'maxHpFlat', value: 20 }] } },
  { id: 'willow_staff', name: 'Plain Willow Staff', category: 'weapon', icon: '🦯', sellPrice: 1, steam: true, description: 'Cut from the hall’s own hedge. It bends a little before it says no.', equip: { slot: 'weapon', weaponType: 'gun', realmReq: 0, attackSpeedSec: 2.8, modifiers: [{ key: 'attackFlat', value: 7 }, { key: 'maxHpFlat', value: 20 }] } },
  { id: 'iron_banded_staff', name: 'Iron-Banded Staff', category: 'weapon', icon: '🪵', sellPrice: 175, description: 'Banded at both ends so the ends survive what you do with them.', equip: { slot: 'weapon', weaponType: 'gun', realmReq: 1, attackSpeedSec: 2.8, modifiers: [{ key: 'attackFlat', value: 21 }, { key: 'maxHpPct', value: 6 }, { key: 'qiShieldFlat', value: 12 }] } },
  { id: 'earth_marrow_staff', name: 'Earth Marrow Staff', category: 'weapon', icon: '🪨', sellPrice: 890, description: 'Cut from a vein of earth marrow. It does not bend and it does not care.', equip: { slot: 'weapon', weaponType: 'gun', realmReq: 2, attackSpeedSec: 2.7, modifiers: [{ key: 'attackFlat', value: 56 }, { key: 'maxHpPct', value: 11 }, { key: 'qiShieldFlat', value: 40 }] } },
  { id: 'heaven_propping_pillar', name: 'Heaven-Propping Pillar', category: 'weapon', icon: '🏛️', sellPrice: 4150, description: 'Too heavy for a person. That has never stopped anyone who could lift it.', equip: { slot: 'weapon', weaponType: 'gun', realmReq: 3, attackSpeedSec: 2.7, modifiers: [{ key: 'attackFlat', value: 152 }, { key: 'maxHpPct', value: 16 }, { key: 'qiShieldFlat', value: 110 }, { key: 'physiqueFlat', value: 35 }] } },
  { id: 'leather_nine_whip', name: 'Leather Nine-Section Whip', category: 'weapon', icon: '➰', sellPrice: 24, description: 'Nine sections of hardened leather. It hurts you first, while you learn.', equip: { slot: 'weapon', weaponType: 'bian', realmReq: 0, attackSpeedSec: 1.8, modifiers: [{ key: 'attackFlat', value: 7 }, { key: 'critChancePct', value: 3 }] } },
  { id: 'coiled_iron_whip', name: 'Coiled Iron Chain Whip', category: 'weapon', icon: '⛓️', sellPrice: 180, description: 'No line to block, because it has no line.', equip: { slot: 'weapon', weaponType: 'bian', realmReq: 1, attackSpeedSec: 1.8, modifiers: [{ key: 'attackFlat', value: 20 }, { key: 'critChancePct', value: 6 }, { key: 'attackSpeedPct', value: 5 }] } },
  { id: 'scorch_chain', name: 'Scorch Chain', category: 'weapon', icon: '🔗', sellPrice: 900, description: 'Links forged from scorch iron, still warm where they touch.', equip: { slot: 'weapon', weaponType: 'bian', realmReq: 2, attackSpeedSec: 1.7, modifiers: [{ key: 'attackFlat', value: 53 }, { key: 'critChancePct', value: 9 }, { key: 'attackSpeedPct', value: 9 }] } },
  { id: 'thunder_serpent_chain', name: 'Thunder Serpent Chain', category: 'weapon', icon: '🐉', sellPrice: 4250, description: 'It moves before your arm does, which the wielder gets used to eventually.', equip: { slot: 'weapon', weaponType: 'bian', realmReq: 3, attackSpeedSec: 1.7, modifiers: [{ key: 'attackFlat', value: 143 }, { key: 'critChancePct', value: 12 }, { key: 'attackSpeedPct', value: 14 }] } },
  // The bow (roadmap stage 41): slow to loose, sure to land, and its arts spend arrows (data/arrows.ts).
  { id: 'bamboo_shortbow', name: 'Bamboo Shortbow', category: 'weapon', icon: '🏹', sellPrice: 22, description: 'Bamboo and gut. It is enough to learn on.', equip: { slot: 'weapon', weaponType: 'gong', realmReq: 0, attackSpeedSec: 2.6, modifiers: [{ key: 'attackFlat', value: 7 }, { key: 'accuracyFlat', value: 15 }] } },
  { id: 'horn_recurve_bow', name: 'Horn Recurve Bow', category: 'weapon', icon: '🏹', sellPrice: 185, description: 'Horn, sinew and wood glued in layers, the way the steppe makes them.', equip: { slot: 'weapon', weaponType: 'gong', realmReq: 1, attackSpeedSec: 2.6, modifiers: [{ key: 'attackFlat', value: 22 }, { key: 'accuracyFlat', value: 50 }, { key: 'critChancePct', value: 4 }] } },
  { id: 'ember_yew_bow', name: 'Ember Yew Bow', category: 'weapon', icon: '🔥', sellPrice: 920, description: 'Its arrows leave the string already warm.', equip: { slot: 'weapon', weaponType: 'gong', realmReq: 2, attackSpeedSec: 2.5, modifiers: [{ key: 'attackFlat', value: 58 }, { key: 'accuracyFlat', value: 110 }, { key: 'critChancePct', value: 8 }] } },
  { id: 'thunder_eagle_bow', name: 'Thunder Eagle Bow', category: 'weapon', icon: '🦅', sellPrice: 4300, description: 'Strung with a thunder eagle’s tendon. It hums before a storm.', equip: { slot: 'weapon', weaponType: 'gong', realmReq: 3, attackSpeedSec: 2.5, modifiers: [{ key: 'attackFlat', value: 150 }, { key: 'accuracyFlat', value: 260 }, { key: 'critChancePct', value: 11 }] } },
  // The puppeteer (roadmap stage 41): spirit threads that work its puppets, made at Puppetry.
  { id: 'hemp_puppet_threads', name: 'Hemp Puppet Threads', category: 'weapon', icon: '🧵', sellPrice: 22, description: 'Waxed hemp on a wooden cross-bar. Enough to make a puppet stand up.', equip: { slot: 'weapon', weaponType: 'xian', realmReq: 0, attackSpeedSec: 2.2, modifiers: [{ key: 'attackFlat', value: 6 }, { key: 'physiqueFlat', value: 8 }] } },
  { id: 'silk_spirit_threads', name: 'Silk Spirit Threads', category: 'weapon', icon: '🧵', sellPrice: 185, description: 'Spirit silk, fine enough to carry qi down to a puppet’s hands.', equip: { slot: 'weapon', weaponType: 'xian', realmReq: 1, attackSpeedSec: 2.2, modifiers: [{ key: 'attackFlat', value: 20 }, { key: 'physiqueFlat', value: 30 }, { key: 'accuracyFlat', value: 20 }] } },
  { id: 'jade_bead_threads', name: 'Jade-Bead Threads', category: 'weapon', icon: '📿', sellPrice: 920, description: 'A jade bead at every knot, each one a puppet’s heartbeat.', equip: { slot: 'weapon', weaponType: 'xian', realmReq: 2, attackSpeedSec: 2.1, modifiers: [{ key: 'attackFlat', value: 52 }, { key: 'physiqueFlat', value: 80 }, { key: 'accuracyFlat', value: 60 }] } },
  { id: 'star_iron_threads', name: 'Star Iron Threads', category: 'weapon', icon: '🌠', sellPrice: 4300, description: 'Drawn from star iron, and they do not break, whatever is on the other end.', equip: { slot: 'weapon', weaponType: 'xian', realmReq: 3, attackSpeedSec: 2.1, modifiers: [{ key: 'attackFlat', value: 138 }, { key: 'physiqueFlat', value: 200 }, { key: 'accuracyFlat', value: 140 }] } },
  // The painter (roadmap stage 41): painting brushes, made at Talisman Crafting.
  { id: 'goat_hair_painting_brush', name: 'Goat-Hair Painting Brush', category: 'weapon', icon: '🖌️', sellPrice: 22, description: 'Soft goat hair on bamboo. It paints a sparrow that can peck.', equip: { slot: 'weapon', weaponType: 'huabi', realmReq: 0, attackSpeedSec: 2.0, modifiers: [{ key: 'attackFlat', value: 6 }, { key: 'accuracyFlat', value: 8 }] } },
  { id: 'weasel_hair_painting_brush', name: 'Weasel-Hair Painting Brush', category: 'weapon', icon: '🖌️', sellPrice: 185, description: 'Springy enough for a tiger’s stripes, every one in a single stroke.', equip: { slot: 'weapon', weaponType: 'huabi', realmReq: 1, attackSpeedSec: 2.0, modifiers: [{ key: 'attackFlat', value: 20 }, { key: 'accuracyFlat', value: 25 }, { key: 'evasionFlat', value: 20 }] } },
  { id: 'jade_handled_painting_brush', name: 'Jade-Handled Painting Brush', category: 'weapon', icon: '🟢', sellPrice: 920, description: 'The jade keeps the hand cool, and what it paints keeps its shape longer.', equip: { slot: 'weapon', weaponType: 'huabi', realmReq: 2, attackSpeedSec: 1.9, modifiers: [{ key: 'attackFlat', value: 52 }, { key: 'accuracyFlat', value: 70 }, { key: 'evasionFlat', value: 60 }] } },
  { id: 'phoenix_plume_painting_brush', name: 'Phoenix-Plume Painting Brush', category: 'weapon', icon: '🪶', sellPrice: 4300, description: 'A tail feather of the parasol phoenix. What it paints is a little warm to the touch.', equip: { slot: 'weapon', weaponType: 'huabi', realmReq: 3, attackSpeedSec: 1.9, modifiers: [{ key: 'attackFlat', value: 138 }, { key: 'accuracyFlat', value: 170 }, { key: 'evasionFlat', value: 140 }] } },
  // The calligrapher (roadmap stage 41): writing brushes, made at Talisman Crafting.
  { id: 'bamboo_writing_brush', name: 'Bamboo Writing Brush', category: 'weapon', icon: '✒️', sellPrice: 22, description: 'A schoolroom brush. Every great hand began with one, and most of them broke it.', equip: { slot: 'weapon', weaponType: 'maobi', realmReq: 0, attackSpeedSec: 2.0, modifiers: [{ key: 'attackFlat', value: 7 }, { key: 'accuracyFlat', value: 6 }] } },
  { id: 'rabbit_hair_writing_brush', name: 'Purple Rabbit-Hair Brush', category: 'weapon', icon: '✒️', sellPrice: 185, description: 'The hair of mountain rabbits, stiff enough to cut a stroke as clean as a blade.', equip: { slot: 'weapon', weaponType: 'maobi', realmReq: 1, attackSpeedSec: 2.0, modifiers: [{ key: 'attackFlat', value: 22 }, { key: 'accuracyFlat', value: 22 }, { key: 'critChancePct', value: 1 }] } },
  { id: 'ivory_writing_brush', name: 'Spirit Ivory Writing Brush', category: 'weapon', icon: '🦴', sellPrice: 920, description: 'An ivory shaft carved with the characters it has written, a few more each year.', equip: { slot: 'weapon', weaponType: 'maobi', realmReq: 2, attackSpeedSec: 1.9, modifiers: [{ key: 'attackFlat', value: 56 }, { key: 'accuracyFlat', value: 60 }, { key: 'critChancePct', value: 2 }] } },
  { id: 'dragon_whisker_writing_brush', name: 'Dragon-Whisker Writing Brush', category: 'weapon', icon: '🐉', sellPrice: 4300, description: 'A single dragon whisker for the tip. The words it writes are hard to argue with.', equip: { slot: 'weapon', weaponType: 'maobi', realmReq: 3, attackSpeedSec: 1.9, modifiers: [{ key: 'attackFlat', value: 146 }, { key: 'accuracyFlat', value: 150 }, { key: 'critChancePct', value: 3 }] } },
  { id: 'paper_war_fan', name: 'Paper War Fan', category: 'weapon', icon: '🪭', sellPrice: 23, description: 'Paper over bamboo. The ribs are sharpened, which is the joke.', equip: { slot: 'weapon', weaponType: 'shan', realmReq: 0, attackSpeedSec: 1.9, modifiers: [{ key: 'attackFlat', value: 6 }, { key: 'evasionFlat', value: 12 }] } },
  { id: 'iron_ribbed_fan', name: 'Iron-Ribbed Fan', category: 'weapon', icon: '🌬️', sellPrice: 182, description: 'A sword you are allowed to carry into a banquet.', equip: { slot: 'weapon', weaponType: 'shan', realmReq: 1, attackSpeedSec: 1.9, modifiers: [{ key: 'attackFlat', value: 18 }, { key: 'evasionFlat', value: 45 }, { key: 'maxQiFlat', value: 60 }] } },
  { id: 'cinder_feather_fan', name: 'Cinder Feather Fan', category: 'weapon', icon: '🪶', sellPrice: 910, description: 'Fanned once, and the fire goes where you were pointing.', equip: { slot: 'weapon', weaponType: 'shan', realmReq: 2, attackSpeedSec: 1.8, modifiers: [{ key: 'attackFlat', value: 49 }, { key: 'evasionFlat', value: 110 }, { key: 'maxQiFlat', value: 220 }, { key: 'qiRegenFlat', value: 4 }] } },
  { id: 'frost_cloud_fan', name: 'Frost Cloud Fan', category: 'weapon', icon: '❄️', sellPrice: 4180, description: 'Closed, it is a rod of frost jade. Opened, the weather changes.', equip: { slot: 'weapon', weaponType: 'shan', realmReq: 3, attackSpeedSec: 1.8, modifiers: [{ key: 'attackFlat', value: 133 }, { key: 'evasionFlat', value: 260 }, { key: 'maxQiFlat', value: 700 }, { key: 'qiRegenFlat', value: 12 }] } },
  { id: 'sea_sovereign_pearl', name: 'Sea Sovereign Pearl', category: 'treasure', icon: '🦪', sellPrice: 5000, description: 'Grown for a thousand years in the throat of a sea sovereign. The tide comes and goes in it.', equip: { slot: 'treasure', realmReq: 3, modifiers: [{ key: 'maxHpPct', value: 8 }, { key: 'cultivationPct', value: 12 }, { key: 'luckFlat', value: 6 }] } },
  { id: 'leviathan_scale_robe', name: 'Leviathan Scale Robe', category: 'robe', icon: '🛡️', sellPrice: 5200, description: 'Stitched from the scales of a sea sovereign.', equip: { slot: 'robe', realmReq: 3, modifiers: [{ key: 'physiqueFlat', value: 140 }, { key: 'qiShieldFlat', value: 120 }, { key: 'maxHpFlat', value: 1500 }] } },

  // ── Manuals ──────────────────────────────────────────────
  { id: 'manual_nine_suns', name: 'Scroll: Nine Suns Scripture', category: 'manual', icon: '📙', sellPrice: 1500, description: 'A Spiritual-grade fire cultivation manual.', teaches: { kind: 'manual', id: 'nineSunsScripture' } },
  { id: 'manual_frozen_heart', name: 'Scroll: Frozen Heart Sutra', category: 'manual', icon: '📙', sellPrice: 1500, description: 'A Spiritual-grade water cultivation manual.', teaches: { kind: 'manual', id: 'frozenHeartSutra' } },
  { id: 'manual_evergreen_pine', name: 'Scroll: Evergreen Pine Canon', category: 'manual', icon: '📗', sellPrice: 6000, description: 'An Earth-grade wood cultivation manual.', teaches: { kind: 'manual', id: 'evergreenPineCanon' } },
  { id: 'manual_furnace_heart', name: 'Scroll: Furnace Heart Scripture', category: 'manual', icon: '📗', sellPrice: 6000, description: 'An Earth-grade fire cultivation manual.', teaches: { kind: 'manual', id: 'furnaceHeartScripture' } },
  { id: 'manual_rooted_mountain', name: 'Scroll: Rooted Mountain Sutra', category: 'manual', icon: '📗', sellPrice: 6000, description: 'An Earth-grade earth cultivation manual.', teaches: { kind: 'manual', id: 'rootedMountainSutra' } },
  { id: 'manual_moon_tide', name: 'Scroll: Moon-Tide Classic', category: 'manual', icon: '📗', sellPrice: 6000, description: 'An Earth-grade water cultivation manual.', teaches: { kind: 'manual', id: 'moonTideClassic' } },
  { id: 'manual_thousand_edge', name: 'Scroll: Thousand-Edge Canon', category: 'manual', icon: '📗', sellPrice: 6000, description: 'An Earth-grade metal cultivation manual.', teaches: { kind: 'manual', id: 'thousandEdgeCanon' } },
  { id: 'manual_kiln_fire', name: 'Scroll: Kiln Fire Sutra', category: 'manual', icon: '📗', sellPrice: 9000, description: 'An Earth-grade fire and earth cultivation manual. Both elements, held at once.', teaches: { kind: 'manual', id: 'kilnFireSutra' } },
  { id: 'manual_water_fire', name: 'Scroll: Water and Fire Dual Canon', category: 'manual', icon: '📙', sellPrice: 2500, description: 'A Spiritual-grade manual for a water and fire root, held at once.', teaches: { kind: 'manual', id: 'waterFireDualCanon' } },
  { id: 'manual_metal_wood', name: 'Scroll: Metal and Wood Shearing Art', category: 'manual', icon: '📙', sellPrice: 2500, description: 'A Spiritual-grade manual for a metal and wood root, held at once.', teaches: { kind: 'manual', id: 'metalWoodShearArt' } },
  { id: 'manual_three_talent', name: 'Scroll: Three Talent Scripture', category: 'manual', icon: '📗', sellPrice: 9000, description: 'An Earth-grade manual for earth, water and wood, all three at once.', teaches: { kind: 'manual', id: 'threeTalentScripture' } },
  { id: 'manual_five_elements', name: 'Jade Slip: Five Elements Primordial Sutra', category: 'manual', icon: '📜', sellPrice: 40000, description: 'An Earth-grade manual for all five elements. Only a root that holds every one can read it.', teaches: { kind: 'manual', id: 'fiveElementsPrimordialSutra' } },
  { id: 'manual_mountain_sea', name: 'Scroll: Mountain and Sea Canon', category: 'manual', icon: '📙', sellPrice: 1500, description: 'A Spiritual-grade earth cultivation manual.', teaches: { kind: 'manual', id: 'mountainSeaCanon' } },
  { id: 'manual_azure_wood', name: 'Scroll: Azure Wood Scripture', category: 'manual', icon: '📜', sellPrice: 50, description: 'A Mortal-grade wood cultivation manual.', teaches: { kind: 'manual', id: 'azureWoodScripture' } },
  { id: 'manual_blazing_sun', name: 'Scroll: Blazing Sun Art', category: 'manual', icon: '📜', sellPrice: 50, description: 'A Mortal-grade fire cultivation manual.', teaches: { kind: 'manual', id: 'blazingSunArt' } },
  { id: 'manual_iron_mountain', name: 'Scroll: Iron Mountain Canon', category: 'manual', icon: '📜', sellPrice: 50, description: 'A Mortal-grade earth cultivation manual.', teaches: { kind: 'manual', id: 'ironMountainCanon' } },
  { id: 'manual_flowing_river', name: 'Scroll: Flowing River Sutra', category: 'manual', icon: '📜', sellPrice: 50, description: 'A Mortal-grade water cultivation manual.', teaches: { kind: 'manual', id: 'flowingRiverSutra' } },
  { id: 'manual_golden_edge', name: 'Scroll: Golden Edge Classic', category: 'manual', icon: '📜', sellPrice: 50, description: 'A Mortal-grade metal cultivation manual.', teaches: { kind: 'manual', id: 'goldenEdgeClassic' } },
  { id: 'tech_sword_crescent', name: 'Martial Scroll: Sword Qi Crescent', category: 'manual', icon: '📘', sellPrice: 80, description: 'Teaches a Mortal-grade sword technique.', teaches: { kind: 'technique', id: 'swordQiCrescent' } },
  { id: 'tech_flowing_water', name: 'Martial Scroll: Flowing Water Sword', category: 'manual', icon: '📘', sellPrice: 80, description: 'Teaches a Mortal-grade sword technique.', teaches: { kind: 'technique', id: 'flowingWaterSword' } },
  { id: 'tech_ten_thousand', name: 'Martial Scroll: Ten Thousand Swords Return to One', category: 'manual', icon: '📕', sellPrice: 400, description: 'Teaches a Spiritual-grade sword technique.', teaches: { kind: 'technique', id: 'tenThousandSwords' } },
  { id: 'tech_bronze_skin', name: 'Martial Scroll: Bronze Skin Tempering', category: 'manual', icon: '📘', sellPrice: 80, description: 'Teaches a Mortal-grade body technique.', teaches: { kind: 'technique', id: 'bronzeSkin' } },
  { id: 'tech_blood_surge', name: 'Martial Scroll: Blood Qi Surge', category: 'manual', icon: '📘', sellPrice: 80, description: 'Teaches a Mortal-grade body technique.', teaches: { kind: 'technique', id: 'bloodQiSurge' } },
  { id: 'tech_vajra', name: 'Martial Scroll: Unbreakable Vajra Body', category: 'manual', icon: '📕', sellPrice: 400, description: 'Teaches a Spiritual-grade body technique.', teaches: { kind: 'technique', id: 'vajraUnbreakable' } },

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
    // A scroll, as every other manual is: a plain yellow square read as a missing picture (AaruOP).
    icon: '📜',
    sellPrice: 30000,
    // Earth-grade, as the Techniques page shows them (Zero-Cold, 2026-11-29: the slip said Heaven).
    description: 'An Earth-grade cultivation manual left behind by an ancient inheritance.',
    teaches: { kind: 'manual', id: manual },
  })),

  // ── M3: combat materials, pills & technique scrolls ──────
  { id: 'soul_essence', name: 'Soul Essence', category: 'material', icon: '🫧', sellPrice: 20, description: 'The residue of a shattered ghost. Nourishes the soul.' },
  { id: 'gu_venom', name: 'Gu Venom', category: 'material', icon: '🧪', sellPrice: 35, description: 'Venom milked from gu creatures.' },
  {
    id: 'soul_nourishing_pill', name: 'Soul Nourishing Pill', category: 'pill', icon: '🔮', sellPrice: 180,
    description: 'Thickens the soul against attack. (+40 soul defence, +40 max qi for 20 min) Steadying the soul with one on the Soul page restores 25 Clarity instead.',
    pill: { toxicity: 6, buff: { id: 'soulNourishing', name: 'Nourished Soul', modifiers: [{ key: 'soulDefenseFlat', value: 40 }, { key: 'maxQiFlat', value: 40 }], durationSec: 1200 } },
  },
  {
    id: 'venom_essence_pill', name: 'Venom Essence Pill', category: 'pill', icon: '💚', sellPrice: 260,
    description: 'Controlled poison that sharpens every strike. (+12% attack, +3% crit for 15 min)',
    pill: { toxicity: 8, buff: { id: 'venomEssence', name: 'Venom Essence', modifiers: [{ key: 'attackPct', value: 12 }, { key: 'critChancePct', value: 3 }], durationSec: 900 } },
  },
  ...(
    [
      ['tech_soul_needle', 'soulNeedle', 'Soul Needle', 80, 'soul technique'],
      ['tech_mind_shatter', 'mindShatter', 'Mind Shatter', 250, 'soul technique'],
      ['tech_soul_ward', 'soulWard', 'Soul Ward', 300, 'soul technique'],
      ['tech_soul_execution', 'soulExecution', 'Heavenly Soul Execution', 1200, 'soul technique'],
      ['tech_fire_bolt', 'fireBolt', 'Fire Bolt', 60, 'fire spell'],
      ['tech_earth_spike', 'earthSpike', 'Earth Spike', 90, 'earth spell'],
      ['tech_metal_blades', 'metalBlades', 'Golden Blade Storm', 300, 'metal spell'],
      ['tech_tidal_wave', 'tidalWave', 'Tidal Wave', 350, 'water spell'],
      ['tech_verdant_storm', 'verdantStorm', 'Verdant Storm', 400, 'wood spell'],
      ['tech_cataclysm', 'fiveElementsCataclysm', 'Five Elements Cataclysm', 2000, 'spell of all five elements'],
      ['tech_venom_palm', 'venomPalm', 'Venom Palm', 80, 'poison technique'],
      ['tech_miasma_cloud', 'miasmaCloud', 'Miasma Cloud', 300, 'poison technique'],
      ['tech_corrosive_gu', 'corrosiveGu', 'Corrosive Gu', 350, 'Gu technique'],
      ['tech_venom_burst', 'myriadVenomBurst', 'Myriad Venom Burst', 1500, 'poison technique'],
      ['tech_trapping_array', 'trappingArray', 'Trapping Array', 120, 'formation technique'],
      ['tech_sword_qi_array', 'swordQiArray', 'Sword Qi Array', 500, 'formation technique'],
      ['tech_heaven_locking', 'heavenLockingArray', 'Heaven-Locking Array', 900, 'formation technique'],
      ['tech_myriad_killing', 'myriadKillingArray', 'Myriad Killing Array', 3000, 'formation technique'],
    ] as const
  ).map(([id, technique, name, sellPrice, teaches]): ItemDef => ({
    id,
    name: `Martial Scroll: ${name}`,
    category: 'manual',
    icon: sellPrice >= 1000 ? '📕' : '📘',
    sellPrice,
    description: `Teaches ${an(teaches)}.`,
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
  // The other crafts' tools (Stage 15). A brush, a compass and a knife have no flame beside them, so
  // each counts for a furnace and a flame together; a wok is a furnace's equal and takes a flame.
  { id: 'wolf_hair_brush', name: 'Wolf-Hair Talisman Brush', category: 'tool', icon: '🖌️', sellPrice: 60, description: 'Stiff enough to carry ink and qi together. (+18 talisman quality)', tool: { kind: 'brush', quality: 18 } },
  { id: 'jade_brush', name: 'Spirit Jade Brush', category: 'tool', icon: '🟢', sellPrice: 600, description: 'Its jade handle stills the wrist. (+33 talisman quality)', tool: { kind: 'brush', quality: 33 } },
  { id: 'parasol_brush', name: 'Phoenix-Parasol Brush', category: 'tool', icon: '🪶', sellPrice: 3000, description: 'Phoenix-parasol wood, which never cracks in a strong stroke. (+46 talisman quality)', tool: { kind: 'brush', quality: 46 } },
  { id: 'star_brush', name: 'Star-Marrow Brush', category: 'tool', icon: '🌠', sellPrice: 12000, description: 'Its lines glow a moment before they dry. (+64 talisman quality)', tool: { kind: 'brush', quality: 64 } },
  { id: 'bronze_compass', name: 'Bronze Array Compass', category: 'tool', icon: '🧭', sellPrice: 60, description: 'A geomancer’s plate, for setting flags true. (+18 formation quality)', tool: { kind: 'compass', quality: 18 } },
  { id: 'jade_compass', name: 'Jade Array Compass', category: 'tool', icon: '🟩', sellPrice: 600, description: 'Its needle feels the veins under the ground. (+33 formation quality)', tool: { kind: 'compass', quality: 33 } },
  { id: 'thunder_compass', name: 'Thunder-Iron Array Compass', category: 'tool', icon: '⚡', sellPrice: 3000, description: 'It hums where qi gathers. (+46 formation quality)', tool: { kind: 'compass', quality: 46 } },
  { id: 'heaven_compass', name: 'Heaven-Reading Compass', category: 'tool', icon: '🌌', sellPrice: 12000, description: 'Its rings turn with the stars. (+64 formation quality)', tool: { kind: 'compass', quality: 64 } },
  { id: 'iron_wok', name: 'Iron Spirit Wok', category: 'tool', icon: '🍳', sellPrice: 50, description: 'A cook’s first wok, seasoned with spirit oil. (+8 cuisine quality)', tool: { kind: 'wok', quality: 8 } },
  { id: 'jade_wok', name: 'Jade-Glazed Wok', category: 'tool', icon: '🥘', sellPrice: 550, description: 'Heats evenly to the rim. (+15 cuisine quality)', tool: { kind: 'wok', quality: 15 } },
  { id: 'scorch_wok', name: 'Scorch Iron Wok', category: 'tool', icon: '🔥', sellPrice: 2800, description: 'It never cools while there is qi in the hand. (+24 cuisine quality)', tool: { kind: 'wok', quality: 24 } },
  { id: 'star_wok', name: 'Star Iron Wok', category: 'tool', icon: '⭐', sellPrice: 11000, description: 'Meteoric iron, beaten thin as paper. (+32 cuisine quality)', tool: { kind: 'wok', quality: 32 } },
  { id: 'iron_knife', name: 'Iron Carving Knife', category: 'tool', icon: '🔪', sellPrice: 50, description: 'For cutting joints true. (+18 puppetry quality)', tool: { kind: 'knife', quality: 18 } },
  { id: 'jade_knife', name: 'Spirit Jade Carving Knife', category: 'tool', icon: '🗡️', sellPrice: 550, description: 'It leaves no splinter. (+33 puppetry quality)', tool: { kind: 'knife', quality: 33 } },
  { id: 'scorch_knife', name: 'Scorch Iron Carving Knife', category: 'tool', icon: '🛠️', sellPrice: 2800, description: 'Hot enough to seal the wood it cuts. (+46 puppetry quality)', tool: { kind: 'knife', quality: 46 } },
  { id: 'star_knife', name: 'Star-Falling Carving Knife', category: 'tool', icon: '☄️', sellPrice: 11000, description: 'It cuts the qi channels and the wood in one stroke. (+64 puppetry quality)', tool: { kind: 'knife', quality: 64 } },
  { id: 'earth_fire_seed', name: 'Earth Fire Seed', category: 'tool', icon: '🔥', sellPrice: 800, description: 'A captured spark of earth-fire. (+10 quality to Alchemy, Forging and Cuisine)', tool: { kind: 'flame', quality: 10 } },
  { id: 'salamander_flame', name: 'Salamander Flame', category: 'tool', icon: '🦎', sellPrice: 3500, description: 'The living flame of a beast king. (+18 quality)', tool: { kind: 'flame', quality: 18 } },
  { id: 'cold_soul_flame', name: 'Cold Soul Flame', category: 'tool', icon: '💙', sellPrice: 6000, description: 'A blue flame that burns without heat. (+22 quality)', tool: { kind: 'flame', quality: 22 } },
  { id: 'nine_nether_flame', name: 'Nine Nether Flame', category: 'tool', icon: '🖤', sellPrice: 25000, description: 'A flame from beneath the ninth hell. (+32 quality)', tool: { kind: 'flame', quality: 32 } },

  // ── M2: talismans ────────────────────────────────────────
  { id: 'marsh_venom_talisman', name: 'Marsh Venom Needle Talisman', category: 'talisman', icon: '🐸', sellPrice: 14, description: 'Belt talisman: a needle of numbing marsh venom for 600% attack as qi damage (16 s cooldown).', talisman: { combat: { kind: 'attack', mult: 6, damageType: 'qi', cooldownSec: 16 } } },
  { id: 'fireball_talisman', name: 'Fireball Talisman', category: 'talisman', icon: '🔥', sellPrice: 8, description: 'Belt talisman: hurls a fireball for 400% attack as qi damage (12 s cooldown).', talisman: { combat: { kind: 'attack', mult: 4, damageType: 'qi', cooldownSec: 12 } } },
  { id: 'golden_shield_talisman', name: 'Golden Shield Talisman', category: 'talisman', icon: '🛡️', sellPrice: 12, description: 'Belt talisman: below 60% vitality, a golden shield grants +60 physique and +60 qi shield for 8 s (25 s cooldown).', talisman: { combat: { kind: 'shield', realm: 3, modifiers: [{ key: 'physiqueFlat', value: 60 }, { key: 'qiShieldFlat', value: 60 }], durationSec: 8, hpBelowPct: 60, cooldownSec: 25 } } },
  { id: 'escape_talisman', name: 'Escape Talisman', category: 'talisman', icon: '💨', sellPrice: 40, description: 'Belt talisman: burns itself to pull you out of a lethal blow. You flee at 25% vitality with no defeat.', talisman: { combat: { kind: 'escape' } } },
  { id: 'qi_gathering_talisman', name: 'Qi Gathering Talisman', category: 'talisman', icon: '🌀', sellPrice: 20, description: 'Use: +15% cultivation for 15 minutes.', talisman: { buff: { id: 'qiGatheringTalisman', name: 'Qi Gathering Talisman', modifiers: [{ key: 'cultivationPct', value: 15 }], durationSec: 900 } } },
  { id: 'thunder_talisman', name: 'Thunder Talisman', category: 'talisman', icon: '⚡', sellPrice: 90, description: 'Belt talisman: calls lightning for 800% attack as qi damage (20 s cooldown).', talisman: { combat: { kind: 'attack', mult: 8, damageType: 'qi', cooldownSec: 20 } } },
  { id: 'flame_dragon_talisman', name: 'Flame Dragon Talisman', category: 'talisman', icon: '🐉', sellPrice: 400, description: 'Belt talisman: a dragon of flame deals 1400% attack as qi damage (30 s cooldown).', talisman: { combat: { kind: 'attack', mult: 14, damageType: 'qi', cooldownSec: 30 } } },

  // ── M2: formation discs ──────────────────────────────────
  ...(
    [
      ['lesserGathering', 'Lesser Spirit Gathering Array', 40],
      ['herbNurturing', 'Herb Nurturing Array', 80],
      ['stabilizing', 'Base Stabilizing Array', 150],
      ['mindClearing', 'Mind Clearing Array', 600],
      ['spiritGathering', 'Spirit Gathering Array', 700],
      ['bodyCleansing', 'Body Cleansing Array', 800],
      ['killing', 'Five Elements Killing Array', 900],
      ['tribulationWarding', 'Tribulation Warding Array', 3000],
      ['greaterGathering', 'Greater Spirit Gathering Array', 4000],
      ['heavensFavour', 'Heaven’s Favour Array', 20000],
      ['ironFurnace', 'Iron Furnace Array', 900],
      ['soulStilling', 'Soul Stilling Array', 1500],
      ['fiveElementsHarvest', 'Five Elements Harvest Array', 30000],
      ['ninePalaces', 'Nine Palaces Refining Array', 45000],
      ['heavenEarthGathering', 'Heaven and Earth Great Gathering Array', 80000],
      ['heartGuarding', 'Heart-Guarding Array', 150000],
      ['longevity', 'Longevity Array', 250000],
      ['zhouTianStar', 'Zhou Tian Star Array', 500000],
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
  { id: 'longevity_pill', name: 'Longevity Pill', category: 'pill', icon: '🍑', sellPrice: 600, description: 'Adds 10 years of lifespan at Qi Refining, and the same share of a longer life in every realm after. Each further Longevity Pill works half as well.', pill: { lifespan: 10, toxicity: 6 } },
  { id: 'tortoise_longevity_pill', name: 'Black Tortoise Longevity Pill', category: 'pill', icon: '🐢', sellPrice: 8000, description: 'Adds 30 years of lifespan at Qi Refining, and the same share of a longer life in every realm after. Each further one works half as well.', pill: { lifespan: 30, toxicity: 12 } },

  // ── M6: beast taming ─────────────────────────────────────
  ...BEAST_SPECIES.map((b): ItemDef => ({
    id: b.eggItem,
    name: `${b.name} Egg`,
    category: 'egg',
    icon: '🥚',
    sellPrice: b.eggPrice,
    description: `Hatches into ${an(b.name)} in the incubator of a Beast Pen (Cave Abode). Needs Beast Taming ${b.tamingLevel}.`,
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
  // ── The upper levels of every profession ────────────────
  // Levels 61 to 99 had one recipe or none in most professions. See docs/SPEC.md, "Every profession
  // to 99". Prices and heals follow the curves of the existing items; the materials are read off the
  // same tables the recipes are, so every one of them has something to become.
  { id: 'starlight_essence', name: 'Starlight Essence', category: 'material', icon: '🫙', sellPrice: 900, description: 'Starlight caught in a jar during a long reading. Talisman masters and array masters want it.' },
  { id: 'star_marrow', name: 'Star Marrow', category: 'material', icon: '⚜️', sellPrice: 6000, description: 'The thick light at the heart of a star, read out of the sky and made solid.' },
  // Herbs
  { id: 'moonshadow_grass', name: 'Moonshadow Grass', category: 'herb', icon: '🌘', sellPrice: 143, description: 'Opens only under the moon, and closes if a shadow falls across it.' },
  { id: 'purple_lingzhi', name: 'Purple Cloud Lingzhi', category: 'herb', icon: '🍄', sellPrice: 496, description: 'A lingzhi that has drunk a hundred years of mist. The cap is violet at the rim.' },
  { id: 'nine_leaf_clover', name: 'Nine-Leaf Spirit Clover', category: 'herb', icon: '☘️', sellPrice: 638, description: 'Nine leaves, and a little luck in each. Nobody has ever found ten.' },
  { id: 'sunfire_chrysanthemum', name: 'Sunfire Chrysanthemum', category: 'herb', icon: '🌼', sellPrice: 821, description: 'Turns to follow the sun, even through rock.' },
  { id: 'coiling_dragon_root', name: 'Coiling Dragon Root', category: 'herb', icon: '🪢', sellPrice: 1060, description: 'Grows in a spiral around buried bones. Pulling one up is a fight.' },
  { id: 'bodhi_leaf', name: 'Bodhi Enlightenment Leaf', category: 'herb', icon: '🍃', sellPrice: 1400, description: 'Fell from a tree someone once sat under for a very long time.' },
  { id: 'starlight_dew_grass', name: 'Starlight Dew Grass', category: 'herb', icon: '🌠', sellPrice: 1790, description: 'The dew on it fell from the stars, and it tastes of cold iron.' },
  { id: 'blood_jade_ginseng', name: 'Blood Jade Ginseng', category: 'herb', icon: '🫀', sellPrice: 2360, description: 'Ten thousand years old, and it has a pulse. Those who find one say it tried to walk away.' },
  { id: 'tribulation_lotus', name: 'Heavenly Tribulation Lotus', category: 'herb', icon: '⚡', sellPrice: 3020, description: 'Grows only where heaven’s lightning has killed someone. The petals still spark.' },
  { id: 'immortal_peach_blossom', name: 'Immortal Peach Blossom', category: 'herb', icon: '🌸', sellPrice: 3960, description: 'From the one peach tree on the peak above the sect, where nobody climbs twice.' },
  // Ores
  { id: 'cinnabar', name: 'Spirit Cinnabar', category: 'ore', icon: '🔴', sellPrice: 24, description: 'Blood-red ore that talisman masters grind into ink.' },
  { id: 'violet_gold_ore', name: 'Violet Gold Ore', category: 'ore', icon: '🟪', sellPrice: 77, description: 'Gold that took on the colour of the poison it grew beside.' },
  { id: 'starsilver_ore', name: 'Starsilver Ore', category: 'ore', icon: '⚪', sellPrice: 263, description: 'Silver that glints at night even with no light to catch.' },
  { id: 'nether_iron', name: 'Nether Iron', category: 'ore', icon: '🔩', sellPrice: 423, description: 'Dug from under old battlefields. It is cold, and it is heavier than it should be.' },
  { id: 'dragonvein_jade', name: 'Dragonvein Jade', category: 'ore', icon: '🐲', sellPrice: 545, description: 'Jade from where the earth’s qi runs like a dragon under the coast.' },
  { id: 'moonsilver', name: 'Moonsilver', category: 'ore', icon: '🥈', sellPrice: 701, description: 'Mined by moonlight or not at all: by day the vein looks like plain rock.' },
  { id: 'primordial_crystal', name: 'Primordial Earth Crystal', category: 'ore', icon: '🧱', sellPrice: 900, description: 'Earth qi from before there were mountains, set hard.' },
  { id: 'sun_gold', name: 'Divine Sun Gold', category: 'ore', icon: '☀️', sellPrice: 1150, description: 'Gold that fell from the sun, they say, and has not cooled since.' },
  { id: 'starfall_iron', name: 'Starfall Core Iron', category: 'ore', icon: '☄️', sellPrice: 1530, description: 'The iron heart of a falling star, found at the bottom of its crater.' },
  { id: 'eternal_frost_iron', name: 'Eternal Frost Iron', category: 'ore', icon: '❄️', sellPrice: 1960, description: 'Iron that has never once been warm.' },
  { id: 'chaos_crystal', name: 'Chaos Crystal', category: 'ore', icon: '🌀', sellPrice: 2570, description: 'All five elements at once, and none of them will settle.' },
  { id: 'sky_mending_stone', name: 'Sky-Mending Stone', category: 'ore', icon: '🌈', sellPrice: 3380, description: 'Five colours in one stone: one of the stones left over when the sky was mended.' },
  // Woods
  { id: 'peach_wood', name: 'Peachwood', category: 'wood', icon: '🍑', sellPrice: 2, description: 'Wards off evil. Every talisman master starts with a peachwood brush.' },
  { id: 'purple_bamboo', name: 'Purple Bamboo', category: 'wood', icon: '🎍', sellPrice: 8, description: 'Hollow, light, and strong enough to hold an array flag in a gale.' },
  { id: 'blood_maple', name: 'Blood Maple', category: 'wood', icon: '🍁', sellPrice: 20, description: 'Red all year round. The sap is thick and dark.' },
  { id: 'lightning_jujube', name: 'Lightning-Struck Jujube', category: 'wood', icon: '🌩️', sellPrice: 28, description: 'Jujube wood struck by lightning. Talismans cut from it frighten ghosts.' },
  { id: 'ghost_willow', name: 'Ghost Willow', category: 'wood', icon: '🌿', sellPrice: 64, description: 'The branches move when there is no wind.' },
  { id: 'phoenix_parasol', name: 'Phoenix Parasol Wood', category: 'wood', icon: '🦚', sellPrice: 107, description: 'The only tree a phoenix will perch on. The grain holds heat.' },
  { id: 'soul_nurturing_wood', name: 'Soul-Nurturing Wood', category: 'wood', icon: '🕯️', sellPrice: 210, description: 'A soul housed in it does not fade.' },
  { id: 'golden_silk_nanmu', name: 'Golden-Silk Nanmu', category: 'wood', icon: '🪙', sellPrice: 288, description: 'Golden threads run through the grain. It never rots.' },
  { id: 'iron_blood_cypress', name: 'Iron-Blood Cypress', category: 'wood', icon: '🌴', sellPrice: 392, description: 'Grew on a battlefield, and the rings are rust-red.' },
  { id: 'heaven_reaching_pine', name: 'Heaven-Reaching Pine', category: 'wood', icon: '🗻', sellPrice: 553, description: 'The top is above the clouds, and nobody has seen it.' },
  { id: 'dragon_blood_tree', name: 'Dragon’s Blood Tree', category: 'wood', icon: '🍷', sellPrice: 750, description: 'Cut the bark and it bleeds red resin.' },
  { id: 'jianmu_branch', name: 'Jianmu Branch', category: 'wood', icon: '🪜', sellPrice: 1050, description: 'A branch of the tree gods once climbed between heaven and earth.' },
  { id: 'fusang_wood', name: 'Fusang Wood', category: 'wood', icon: '🌅', sellPrice: 1420, description: 'From the tree in the east where the sun rests before it rises.' },
  { id: 'moon_laurel', name: 'Moon Laurel', category: 'wood', icon: '🌛', sellPrice: 2030, description: 'Cut it and it grows back by the next night.' },
  { id: 'world_tree_heartwood', name: 'World Tree Heartwood', category: 'wood', icon: '🌲', sellPrice: 2810, description: 'Heartwood of a tree that holds up a world. It hums.' },
  // Talismans and their paper and ink
  { id: 'cinnabar_ink', name: 'Cinnabar Spirit Ink', category: 'material', icon: '🖌️', sellPrice: 19, description: 'Spirit cinnabar ground into ink. It holds an inscription twice as long as plain ink.' },
  { id: 'peachwood_ward_talisman', name: 'Peachwood Warding Talisman', category: 'talisman', icon: '🍑', sellPrice: 17, description: 'Belt talisman: below 50% vitality, a peachwood ward grants +120 soul defence and +80 qi shield for 8 s (25 s cooldown).', talisman: { combat: { kind: 'shield', realm: 3, modifiers: [{ key: 'soulDefenseFlat', value: 120 }, { key: 'qiShieldFlat', value: 80 }], durationSec: 8, hpBelowPct: 50, cooldownSec: 25 } } },
  { id: 'ghost_binding_talisman', name: 'Ghost-Willow Binding Talisman', category: 'talisman', icon: '🌿', sellPrice: 71, description: 'Belt talisman: binds the soul for 700% attack as soul damage (16 s cooldown).', talisman: { combat: { kind: 'attack', mult: 7, damageType: 'soul', cooldownSec: 16 } } },
  { id: 'parasol_paper', name: 'Parasol Talisman Paper', category: 'material', icon: '📑', sellPrice: 89, description: 'Paper from phoenix parasol wood. It does not burn when the talisman does.' },
  { id: 'nine_heavens_thunder_talisman', name: 'Nine Heavens Thunder Talisman', category: 'talisman', icon: '🌩️', sellPrice: 319, description: 'Belt talisman: calls down the ninth heaven’s thunder for 1700% attack as qi damage (34 s cooldown).', talisman: { combat: { kind: 'attack', mult: 17, damageType: 'qi', cooldownSec: 34 } } },
  { id: 'nanmu_paper', name: 'Nanmu Talisman Paper', category: 'material', icon: '📒', sellPrice: 240, description: 'Golden-silk nanmu shaved thin. An inscription on it outlasts the one who wrote it.' },
  { id: 'tortoise_shield_talisman', name: 'Tortoise-Shell Shield Talisman', category: 'talisman', icon: '🐢', sellPrice: 526, description: 'Belt talisman: below 60% vitality, a shell of qi grants +600 physique, +600 qi shield and +300 soul defence for 10 s (30 s cooldown).', talisman: { combat: { kind: 'shield', realm: 4, modifiers: [{ key: 'physiqueFlat', value: 600 }, { key: 'qiShieldFlat', value: 600 }, { key: 'soulDefenseFlat', value: 300 }], durationSec: 10, hpBelowPct: 60, cooldownSec: 30 } } },
  { id: 'heaven_sheltering_talisman', name: 'Heaven-Sheltering Talisman', category: 'talisman', icon: '⛱️', sellPrice: 1720, description: 'Use: +20% tribulation resistance for 60 minutes. Burn it before the clouds gather.', talisman: { buff: { id: 'heavenSheltering', name: 'Heaven-Sheltering', modifiers: [{ key: 'tribulationResistPct', value: 20 }], durationSec: 3600 } } },
  { id: 'heart_mirror_talisman', name: 'Heart-Mirror Talisman', category: 'talisman', icon: '🪞', sellPrice: 1910, description: 'Use: +20 heart demon resistance and +10% insight for 30 minutes.', talisman: { buff: { id: 'heartMirror', name: 'Heart Mirror', modifiers: [{ key: 'heartDemonResist', value: 20 }, { key: 'insightPct', value: 10 }], durationSec: 1800 } } },
  { id: 'soul_severing_talisman', name: 'Soul-Severing Talisman', category: 'talisman', icon: '🗡️', sellPrice: 1170, description: 'Belt talisman: cuts at the soul for 2200% attack as soul damage (38 s cooldown).', talisman: { combat: { kind: 'attack', mult: 22, damageType: 'soul', cooldownSec: 38 } } },
  { id: 'jianmu_paper', name: 'Jianmu Talisman Paper', category: 'material', icon: '🧾', sellPrice: 875, description: 'Paper from a branch of the tree between heaven and earth. Heaven reads what is written on it.' },
  { id: 'sun_devouring_talisman', name: 'Sun-Devouring Talisman', category: 'talisman', icon: '🌞', sellPrice: 2760, description: 'Belt talisman: a sun swallowed and spat back for 3000% attack as qi damage (42 s cooldown).', talisman: { combat: { kind: 'attack', mult: 30, damageType: 'qi', cooldownSec: 42 } } },
  { id: 'heavens_mandate_talisman', name: 'Heaven’s Mandate Talisman', category: 'talisman', icon: '📯', sellPrice: 10900, description: 'Use: +30% cultivation, +15% insight and +5 luck for 30 minutes.', talisman: { buff: { id: 'heavensMandate', name: 'Heaven’s Mandate', modifiers: [{ key: 'cultivationPct', value: 30 }, { key: 'insightPct', value: 15 }, { key: 'luckFlat', value: 5 }], durationSec: 1800 } } },
  // Array flags (the discs are in the formation list below)
  { id: 'starsilver_array_flag', name: 'Starsilver Array Flag', category: 'material', icon: '🏳️', sellPrice: 344, description: 'A flag on a nanmu pole with a starsilver core. It carries an array’s qi without loss.' },
  { id: 'jianmu_array_flag', name: 'Jianmu Array Flag', category: 'material', icon: '🏴', sellPrice: 1380, description: 'A flag on a jianmu pole. The array it anchors reaches a little way into heaven.' },
  // Food
  { id: 'lotus_root_congee', name: 'Lotus Root Congee', category: 'food', icon: '🥣', sellPrice: 13, description: 'Slow-cooked until the rice gives up.', food: { heal: 140 } },
  { id: 'serpent_soup', name: 'Green Serpent Soup', category: 'food', icon: '🍜', sellPrice: 23, description: 'Bitter, and good for you, which is what everyone says about bitter things.', food: { heal: 400, buff: { name: 'Serpent’s Vigour', modifiers: [{ key: 'maxHpPct', value: 4 }], durationSec: 600 } } },
  { id: 'frost_dumplings', name: 'Frost Orchid Dumplings', category: 'food', icon: '🥟', sellPrice: 48, description: 'Cold inside, and they stay cold.', food: { heal: 900, buff: { name: 'Clear Meridians', modifiers: [{ key: 'qiRegenFlat', value: 3 }], durationSec: 900 } } },
  { id: 'ember_hotpot', name: 'Ember Ginseng Hotpot', category: 'food', icon: '🍲', sellPrice: 133, description: 'The pot is never allowed to stop boiling.', food: { heal: 2400, buff: { name: 'Fire in the Belly', modifiers: [{ key: 'attackPct', value: 10 }], durationSec: 900 } } },
  { id: 'moonshadow_wine', name: 'Moonshadow Rice Wine', category: 'food', icon: '🍶', sellPrice: 191, description: 'Brewed at night and drunk at night. It makes the thoughts go quiet.', food: { heal: 3000, buff: { name: 'Moonlit Mind', modifiers: [{ key: 'insightPct', value: 6 }], durationSec: 900 } } },
  { id: 'snow_lotus_soup', name: 'Snow Lotus Sweet Soup', category: 'food', icon: '🍧', sellPrice: 285, description: 'A dessert for elders who have stopped caring what anything costs.', food: { heal: 6000, buff: { name: 'Snow Lotus Calm', modifiers: [{ key: 'maxHpPct', value: 10 }], durationSec: 900 } } },
  { id: 'lingzhi_braise', name: 'Lingzhi-Braised Beast', category: 'food', icon: '🥘', sellPrice: 643, description: 'Braised a day and a night with a whole lingzhi.', food: { heal: 18000, buff: { name: 'Lingzhi Strength', modifiers: [{ key: 'maxHpPct', value: 12 }], durationSec: 1200 } } },
  { id: 'clover_salad', name: 'Nine-Leaf Clover Salad', category: 'food', icon: '🥗', sellPrice: 828, description: 'Nine leaves on every plate, and the cook swears to it.', food: { heal: 22000, buff: { name: 'Lucky Plate', modifiers: [{ key: 'luckFlat', value: 4 }], durationSec: 1200 } } },
  { id: 'chrysanthemum_tea', name: 'Sunfire Chrysanthemum Tea', category: 'food', icon: '🫖', sellPrice: 1030, description: 'The flower opens again in the cup.', food: { heal: 30000, buff: { name: 'Sunfire', modifiers: [{ key: 'attackPct', value: 14 }, { key: 'critChancePct', value: 3 }], durationSec: 1200 } } },
  { id: 'bodhi_tea', name: 'Bodhi Leaf Tea', category: 'food', icon: '🍵', sellPrice: 2230, description: 'One leaf to a pot, and the pot is shared.', food: { heal: 70000, buff: { name: 'Bodhi Stillness', modifiers: [{ key: 'insightPct', value: 12 }], durationSec: 1200 } } },
  { id: 'dragon_root_feast', name: 'Coiling Dragon Feast', category: 'food', icon: '🍖', sellPrice: 2110, description: 'The root is served whole, still coiled.', food: { heal: 110000, buff: { name: 'Coiled Might', modifiers: [{ key: 'attackPct', value: 18 }, { key: 'maxHpPct', value: 14 }], durationSec: 1200 } } },
  { id: 'starlight_banquet', name: 'Starlight Dew Banquet', category: 'food', icon: '🍱', sellPrice: 4530, description: 'Laid out under the open sky, and eaten before dawn.', food: { heal: 250000, buff: { name: 'Starlit Feast', modifiers: [{ key: 'attackPct', value: 16 }, { key: 'maxHpPct', value: 16 }], durationSec: 1200 } } },
  { id: 'peach_banquet', name: 'Immortal Peach Banquet', category: 'food', icon: '🍑', sellPrice: 7950, description: 'Once a thousand years the immortals hold this feast. You held it early.', food: { heal: 450000, buff: { name: 'Peach Banquet', modifiers: [{ key: 'attackPct', value: 20 }, { key: 'maxHpPct', value: 20 }, { key: 'cultivationPct', value: 10 }], durationSec: 1200 } } },
  // Beast feed (what each is worth is in FEED_XP, data/beasts.ts)
  { id: 'lotus_seed_cake', name: 'Lotus Seed Cake', category: 'material', icon: '🥮', sellPrice: 13, description: 'Sweet, and small enough to hide in a paw. (+70 beast xp)' },
  { id: 'bloodvine_jerky', name: 'Bloodvine Jerky', category: 'material', icon: '🥓', sellPrice: 15, description: 'Dried meat cured in bloodvine sap. (+110 beast xp)' },
  { id: 'serpent_gall_broth', name: 'Serpent Gall Broth', category: 'material', icon: '🫕', sellPrice: 23, description: 'Beasts drink it and go very still, then very busy. (+300 beast xp)' },
  { id: 'ember_kibble', name: 'Ember Scale Kibble', category: 'material', icon: '🍘', sellPrice: 90, description: 'Crunchy, and warm for an hour after. (+550 beast xp)' },
  { id: 'ember_ginseng_gruel', name: 'Ember Ginseng Gruel', category: 'material', icon: '🥣', sellPrice: 118, description: 'Heavy, warm food for a beast that is still growing. (+1,100 beast xp)' },
  { id: 'moonshadow_rice_balls', name: 'Moonshadow Rice Balls', category: 'material', icon: '🍙', sellPrice: 189, description: 'Fed at night, when beasts grow. (+1,500 beast xp)' },
  { id: 'dragon_blood_paste', name: 'Dragon Blood Paste', category: 'material', icon: '🫙', sellPrice: 565, description: 'Beasts with any dragon in them go mad for it. (+2,200 beast xp)' },
  { id: 'lingzhi_spirit_cake', name: 'Lingzhi Spirit Cake', category: 'material', icon: '🍰', sellPrice: 630, description: 'A cake with a lingzhi baked into the middle. (+3,000 beast xp)' },
  { id: 'core_marrow_broth', name: 'Core Marrow Broth', category: 'material', icon: '🍵', sellPrice: 1570, description: 'A beast core boiled down until the broth glows. (+4,200 beast xp)' },
  { id: 'sunfire_honey', name: 'Sunfire Honey', category: 'material', icon: '🍯', sellPrice: 2270, description: 'Honey the colour of noon. (+5,200 beast xp)' },
  { id: 'qilin_grass_bundle', name: 'Qilin Grass Bundle', category: 'material', icon: '💐', sellPrice: 2920, description: 'What a qilin is said to graze on, and nobody has asked one. (+6,500 beast xp)' },
  { id: 'bodhi_leaf_mash', name: 'Bodhi Leaf Mash', category: 'material', icon: '🥬', sellPrice: 1770, description: 'Beasts that eat it grow calm, and then grow. (+8,000 beast xp)' },
  { id: 'starlight_nectar', name: 'Starlight Dew Nectar', category: 'material', icon: '🧃', sellPrice: 5030, description: 'Dew gathered from starlight, sweetened. (+10,000 beast xp)' },
  { id: 'immortal_peach_nectar', name: 'Immortal Peach Nectar', category: 'material', icon: '🍹', sellPrice: 7900, description: 'What heavenly beasts are raised on. (+14,000 beast xp)' },
  // Puppet parts
  { id: 'maple_joint', name: 'Maple-Lacquer Joints', category: 'material', icon: '🔧', sellPrice: 31, description: 'Joints lacquered in blood maple sap. They never squeak and never loosen.' },
  { id: 'starsilver_thread', name: 'Starsilver Thread', category: 'material', icon: '🧶', sellPrice: 176, description: 'Spirit thread drawn through starsilver. Qi runs down it like water.' },
  { id: 'soul_nurturing_core', name: 'Soul-Nurturing Core', category: 'material', icon: '♦️', sellPrice: 700, description: 'A puppet heart that holds a sliver of soul, so the puppet can decide small things.' },
  { id: 'nanmu_frame', name: 'Nanmu Puppet Frame', category: 'material', icon: '🪟', sellPrice: 1310, description: 'A frame of golden-silk nanmu that will outlast whoever built it.' },
  { id: 'starfall_core', name: 'Starfall Puppet Core', category: 'material', icon: '🌐', sellPrice: 9080, description: 'A core of star iron around a nurtured soul. Puppets built on it do not need telling twice.' },
  // Pills
  { id: 'moonshadow_calming_pill', name: 'Moonshadow Calming Pill', category: 'pill', icon: '🌘', sellPrice: 408, description: 'Qi goes still, the way a pond does at night. (−100 turbulence, +25 stability)', pill: { toxicity: 5, turbulence: -100, stability: 25 } },
  { id: 'lingzhi_longevity_pill', name: 'Lingzhi Longevity Pill', category: 'pill', icon: '🍄', sellPrice: 2090, description: 'Adds 20 years of lifespan at Qi Refining, and the same share of a longer life in every realm after. Each further one works half as well.', pill: { toxicity: 10, lifespan: 20 } },
  { id: 'nine_leaf_fortune_pill', name: 'Nine-Leaf Fortune Pill', category: 'pill', icon: '☘️', sellPrice: 1640, description: 'Luck leans your way for a while. (+8 luck, +15% opportunity chance for 30 min)', pill: { toxicity: 8, buff: { id: 'nineLeafFortune', name: 'Nine-Leaf Fortune', modifiers: [{ key: 'luckFlat', value: 8 }, { key: 'opportunityChancePct', value: 15 }], durationSec: 1800 } } },
  { id: 'spirit_severing_pill', name: 'Spirit Severing Pill', category: 'pill', icon: '✂️', sellPrice: 8550, description: 'Loosens what binds the soul to the world, a little. (+15% breakthrough chance into Spirit Severing)', pill: { toxicity: 32, breakthroughBonus: 0.15, breakthroughRealm: 5 } },
  { id: 'dragon_root_marrow_pill', name: 'Dragon Root Marrow Pill', category: 'pill', icon: '🪢', sellPrice: 4710, description: 'The body coils like the root. (+25% vitality, +15% attack for 20 min)', pill: { toxicity: 12, buff: { id: 'dragonRootMarrow', name: 'Dragon Marrow', modifiers: [{ key: 'maxHpPct', value: 25 }, { key: 'attackPct', value: 15 }], durationSec: 1200 } } },
  { id: 'hourglass_borrowed_years', name: 'Hourglass of Borrowed Years', category: 'tool', icon: '⏳', sellPrice: 5000, description: 'Its sand runs upward when you turn it, and every grain is a year of your own. Turn it by hand (Character page, Burn lifespan) for a long boost to cultivation that grows with each turn. It will never take your last years. Found once, in the Tomb of the Fallen God. Lost with the life.' },
  { id: 'craft_treatise', name: 'Treatise on the Crafts', category: 'pill', icon: '📜', sellPrice: 500, description: 'Somebody wrote down what took them a lifetime. (Double experience in every profession for 30 min. Now and then in the chest of a dungeon at your own level.)', pill: { toxicity: 0, book: true, buff: { id: 'craftTreatise', name: 'Treatise on the Crafts', modifiers: [{ key: 'skillXpPct', value: 100 }], durationSec: 1800 } } },
  { id: 'bodhi_insight_pill', name: 'Bodhi Insight Pill', category: 'pill', icon: '🍃', sellPrice: 4450, description: 'Every thought arrives finished. (+30% insight for 30 min)', pill: { toxicity: 10, buff: { id: 'bodhiInsight', name: 'Bodhi Insight', modifiers: [{ key: 'insightPct', value: 30 }], durationSec: 1800 } } },
  { id: 'void_crossing_pill', name: 'Void Crossing Pill', category: 'pill', icon: '🌫️', sellPrice: 20600, description: 'A step taken halfway into nothing, and back. (+12% breakthrough chance into Void Refinement)', pill: { toxicity: 35, breakthroughBonus: 0.12, breakthroughRealm: 6 } },
  { id: 'blood_jade_rebirth_pill', name: 'Blood Jade Rebirth Pill', category: 'pill', icon: '🫀', sellPrice: 3780, description: 'Restores 600,000 vitality and cures Meridian Injury, Torn Meridians, Cracked Meridians, Qi Deviation and Heart Demon.', pill: { toxicity: 10, heal: 600000, cleanse: ['meridianInjury', 'tornMeridians', 'crackedMeridians', 'qiDeviation', 'heartDemon'] } },
  { id: 'tribulation_lotus_pill', name: 'Tribulation Lotus Pill', category: 'pill', icon: '⚡', sellPrice: 8380, description: 'Lightning recognises its own. (+35% tribulation resistance for 60 min)', pill: { toxicity: 16, buff: { id: 'tribulationLotus', name: 'Lotus of Lightning', modifiers: [{ key: 'tribulationResistPct', value: 35 }], durationSec: 3600 } } },
  { id: 'immortal_peach_pill', name: 'Immortal Peach Pill', category: 'pill', icon: '🌸', sellPrice: 16600, description: 'Adds 20 Qi Purity, and 50 years of lifespan at Qi Refining, or the same share of a longer life in every realm after. Each further one adds half the years.', pill: { toxicity: 20, lifespan: 50, purity: 20 } },
];

// ── Grade variants ─────────────────────────────────────────
const round3 = (n: number) => Math.round(n * 1000) / 1000;
const NO_VARIANTS = new Set(['spirit_spring_water', ...STEAM_GOODS.map((i) => i.id)]);

/** Whether a pill's description gives a number that its grade changes. */
function writesStrength(base: ItemDef): boolean {
  const p = base.pill!;
  return /\d/.test(base.description) && !!(p.heal || p.cultivation || p.breakthroughBonus || p.breachBonus || p.purity || p.stability || p.turbulence || p.lifespan || p.buff);
}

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
    // As in craftVariant: the numbers written in a description are the Mid-Grade pill's.
    description: writesStrength(base) ? `${base.description} ${grade.name}: ${Math.abs(Math.round((m - 1) * 100))}% ${m < 1 ? 'weaker' : 'stronger'} than Mid-Grade.` : base.description,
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

/**
 * Whether a talisman, dish, array disc or puppet comes in grades (Stage 15). An escape talisman does
 * one thing whatever its grade, so it has none.
 */
function craftGradable(base: ItemDef): boolean {
  if (base.talisman) return base.talisman.combat?.kind !== 'escape';
  return !!(base.food || base.formation || base.category === 'puppet');
}

/**
 * A talisman or dish at a better grade: what it does, stronger by the grade's share. An array disc
 * and a puppet keep their numbers in their own tables and are scaled where they are used (gradeMult).
 */
function craftVariant(base: ItemDef, grade: GradeDef): ItemDef {
  const m = grade.mult;
  const scale = (mods: Modifier[]) => mods.map((x) => ({ key: x.key, value: round3(x.value * m) }));
  const t = base.talisman;
  const c = t?.combat;
  const f = base.food;
  return {
    ...base,
    id: base.id + grade.suffix,
    name: `${grade.name} ${base.name}`,
    sellPrice: Math.max(1, Math.round(base.sellPrice * grade.sellMult)),
    baseId: base.id,
    grade: grade.id,
    // The numbers written in a description are the plain one's; say by how much this one beats them.
    description: `${base.description} ${grade.name}: ${Math.round((m - 1) * 100)}% stronger than plain.`,
    talisman: t && {
      ...t,
      combat: c && (c.kind === 'attack' ? { ...c, mult: round3(c.mult * m) } : c.kind === 'shield' ? { ...c, modifiers: scale(c.modifiers) } : c.kind === 'coat' ? { ...c, blows: Math.round(c.blows * m) } : c),
      buff: t.buff && { ...t.buff, modifiers: scale(t.buff.modifiers) },
    },
    food: f && { ...f, heal: Math.round(f.heal * m), buff: f.buff && { ...f.buff, modifiers: scale(f.buff.modifiers) } },
  };
}

// Equipment for the immortal ranks, derived from the realm curve rather than hand-written, and
// graded by the same rules as everything else a forge turns out.
list.push(...highGear());
// What the bow and the puppeteer spend (roadmap stage 41, data/ammo.ts).
list.push(...ammoItems());
// Furniture for the cave abode's rooms (abodeRooms.ts).
list.push(...decorItems());
list.push(...festivalItems());
list.push(...belowItems());
// The buried caches' currency (data/caches.ts), taken only at the Tally Exchange.
list.push({ id: 'jade_tally', name: 'Jade Tally', category: 'currency', icon: '🀄', sellPrice: 0, description: 'A tally of carved jade, buried by somebody who meant to come back for it. The Tally Exchange takes them; nobody else will.' });
// Scrolls for the owner's catalogue of arts and methods (data/catalogueArts.ts).
list.push(...catalogueScrolls());
// The temple's two wheel sutras, each teaching the next Six Paths art of its ring (data/sixPaths.ts).
list.push(...WHEEL_SUTRA_ITEMS);
list.push(...highRealmParts());
// Every profession past 99 (data/pastNinetyNine.ts): the immortal world's materials and what they make.
list.push(...PAST_99_ITEMS);
list.push(...GLYPH_ITEMS);
list.push(...GATHER_TOOL_ITEMS);
// A seal for each secret realm on the clock (data/secretRealms.ts): not sold, and kept for good.
list.push(
  ...SECRET_REALMS.map((r): ItemDef => ({
    id: sealItemId(r.id),
    name: `Seal of the ${r.name.replace(/^The /, '')}`,
    category: 'currency',
    icon: '🔏',
    sellPrice: 0,
    description: `Opens the ${r.name} once a day, whenever you choose and however far you have climbed past it. Found in a dungeon’s chest.`,
  })),
);
// Each sect's own gear (data/sectGear.ts), made to one standard and never graded by a forge.
list.push(...sectGear());
// Rare finds that open new roads (roadmap stage 46, data/roads.ts).
list.push(...ROAD_ITEMS);
// The routes' manuals and the paths' own methods (roadmap stage 64, data/pathManuals.ts).
list.push(...pathManualItems());
// The Body Road's baths and the rare materials its trials take (roadmap stage 49, data/bodyRoad.ts).
list.push(...BODY_ROAD_ITEMS);
list.push(...LIFE_PILL_ITEMS);
list.push(...SOUL_ROAD_ITEMS);
// Refined materials and blade poisons (roadmap stage 58, data/refined.ts).
list.push(...REFINED_ITEMS, ...BLADE_POISON_ITEMS, ...HIDDEN_ITEMS, ...GARDEN_ITEMS, ...FISHING_ITEMS);
// Storm-Touched Bark and what it makes (the Thunderwood Root, data/namedRoots.ts).
list.push(...NAMED_ROOT_ITEMS);
// The small goods of the Steam world (data/steamGoods.ts): nothing on the website gives or sells them.
list.push(...STEAM_GOODS);

const variants: ItemDef[] = [];
for (const base of list) {
  if (NO_VARIANTS.has(base.id) || SECT_GEAR_IDS.has(base.id)) continue;
  if (base.pill) for (const g of PILL_GRADES) if (g.suffix) variants.push(pillVariant(base, g));
  if (base.equip) for (const g of EQUIP_GRADES) if (g.suffix) variants.push(equipVariant(base, g));
  if (craftGradable(base)) for (const g of CRAFT_GRADES) if (g.suffix) variants.push(craftVariant(base, g));
  // A masterpiece of it (roadmap stage 58), a grade above the top that only a master's hand reaches.
  if (base.pill) variants.push(pillVariant(base, MASTERPIECE_GRADES.pill));
  else if (base.equip) variants.push(equipVariant(base, MASTERPIECE_GRADES.equip));
  else if (craftGradable(base)) variants.push(craftVariant(base, MASTERPIECE_GRADES.craft));
}
for (const base of list) {
  if (craftGradable(base) && !NO_VARIANTS.has(base.id)) base.grade = 'plain';
  if (base.pill && !NO_VARIANTS.has(base.id)) base.grade = 'mid';
  if (base.equip) base.grade = SECT_GEAR_IDS.has(base.id) ? 'superior' : 'common';
}

const all = [...list, ...variants, ...LINE_CORE_ITEMS];

// ── Doses (roadmap stage 63): a Moon Hare Spirit splits a healing pill into smaller ones ──────────
//
// Built when first asked for, like a forged piece, and kept out of ITEM_LIST: a dose is not a grade,
// so the Codex, the markets and every cost "in any grade" never see it.

export const DOSE_SUFFIX = '~dose';

/** Whether a pill can be split into doses: one that heals, and does nothing a smaller share would spoil. */
export function splittable(def: ItemDef | undefined): boolean {
  const p = def?.pill;
  return !!p && !!p.heal && !def!.doseOf && !p.book && !p.breakthroughBonus && !p.breachBonus && !p.cultivation && !p.rootPurity && !p.lifespan && !p.stability && !p.purity;
}

export function doseItemId(pillId: string): string {
  return pillId + DOSE_SUFFIX;
}

function buildDose(whole: ItemDef | undefined): ItemDef | undefined {
  if (!whole || !splittable(whole)) return undefined;
  const p = whole.pill!;
  const m = RACE_NUMBERS.hareDoseStrength;
  return {
    ...whole,
    id: doseItemId(whole.id),
    name: `${whole.name}, one dose`,
    description: `A third of ${an(whole.name)}, pounded apart in a jade mortar. ${Math.round(m * 100)}% as strong as the whole pill.`,
    sellPrice: Math.floor(whole.sellPrice / RACE_NUMBERS.hareDoses),
    baseId: undefined,
    grade: undefined,
    doseOf: whole.id,
    pill: {
      ...p,
      heal: round3(p.heal! * m),
      toxicity: round3(p.toxicity * RACE_NUMBERS.hareDoseToxicity),
      turbulence: p.turbulence && round3(p.turbulence * m),
      buff: p.buff && { ...p.buff, modifiers: p.buff.modifiers.map((x) => ({ key: x.key, value: round3(x.value * m) })) },
    },
  };
}

const ITEM_TABLE: Record<string, ItemDef> = Object.fromEntries(all.map((i) => [i.id, i]));
/**
 * Every item by id. A forged or merged piece of gear (`iron_sword@edge3r2+m1`, data/gearAffixes.ts) is
 * built from the piece it was made from the first time it is asked for, so a save needs only its
 * name and nothing has to know them in advance. Plain ids are a plain lookup.
 */
// Kept apart from the table, so a list of every item (Object.values) never takes in forged pieces.
const FORGED = new Map<string, ItemDef | undefined>();
export const ITEMS: Record<string, ItemDef> = new Proxy(ITEM_TABLE, {
  get(t, k) {
    const v = t[k as string];
    if (v !== undefined || typeof k !== 'string') return v;
    // A jade slip carrying an art and its maker's name (roadmap stage 61, data/jadeSlips.ts).
    if (k.startsWith(SLIP_PREFIX)) {
      if (!FORGED.has(k)) FORGED.set(k, buildSlip(k, (id) => TECHNIQUES[id]));
      return FORGED.get(k);
    }
    // One dose of a healing pill, split by a Moon Hare Spirit (roadmap stage 63).
    if (k.endsWith(DOSE_SUFFIX)) {
      if (!FORGED.has(k)) FORGED.set(k, buildDose(t[k.slice(0, -DOSE_SUFFIX.length)]));
      return FORGED.get(k);
    }
    if (!k.includes('@')) return v;
    // An invented elixir (roadmap stage 58, data/refined.ts) or a forged piece.
    if (!FORGED.has(k)) FORGED.set(k, buildElixir(k) ?? buildForgedItem(k, (id) => t[id]));
    return FORGED.get(k);
  },
  has(t, k) {
    if (k in t) return true;
    if (typeof k === 'string' && k.startsWith(SLIP_PREFIX)) return !!buildSlip(k, (id) => TECHNIQUES[id]);
    if (typeof k === 'string' && k.endsWith(DOSE_SUFFIX)) return !!buildDose(t[k.slice(0, -DOSE_SUFFIX.length)]);
    return typeof k === 'string' && k.includes('@') && !!(buildElixir(k) ?? buildForgedItem(k, (id) => t[id]));
  },
});
export const ITEM_LIST = all;

/** The item id produced at a given quality tier (0..3). */
export function gradedItemId(baseId: string, tier: number): string {
  const base = ITEMS[baseId];
  if (!base || NO_VARIANTS.has(baseId)) return baseId;
  // The grade above the top: a masterpiece's (roadmap stage 58).
  if (tier >= PILL_GRADES.length && (base.pill || base.equip || craftGradable(base))) return baseId + MASTERPIECE_GRADES.pill.suffix;
  if (base.pill) return baseId + PILL_GRADES[tier].suffix;
  if (base.equip) return baseId + EQUIP_GRADES[tier].suffix;
  if (craftGradable(base)) return baseId + CRAFT_GRADES[tier].suffix;
  return baseId;
}

export function isGraded(baseId: string): boolean {
  const base = ITEMS[baseId];
  return !!base && !NO_VARIANTS.has(baseId) && !!(base.pill || base.equip || craftGradable(base));
}

/** The grades an item comes in: a pill's, gear's, or the other crafts'. */
export function gradesOf(itemId: string): GradeDef[] {
  const def = ITEMS[itemId];
  return def?.pill ? PILL_GRADES : def?.equip ? EQUIP_GRADES : CRAFT_GRADES;
}

/** Every grade an item can carry: its ladder, then a masterpiece's above the top (roadmap stage 58). */
export function allGradesOf(itemId: string): GradeDef[] {
  const def = ITEMS[itemId];
  return [...gradesOf(itemId), def?.pill ? MASTERPIECE_GRADES.pill : def?.equip ? MASTERPIECE_GRADES.equip : MASTERPIECE_GRADES.craft];
}

/** The name of this item's grade ('Fine', 'Peak-Grade'), or '' for one without grades. */
export function gradeNameOf(itemId: string): string {
  const def = ITEMS[itemId];
  return (def?.grade && allGradesOf(itemId).find((g) => g.id === def.grade)?.name) || '';
}

/** How much stronger this item is for its grade: 1 for a plain one, or anything without grades. */
export function gradeMult(itemId: string): number {
  const def = ITEMS[itemId];
  return (def?.grade && allGradesOf(itemId).find((g) => g.id === def.grade)?.mult) || 1;
}

export function item(id: string): ItemDef {
  const def = ITEMS[id];
  if (!def) throw new Error(`Unknown item: ${id}`);
  return def;
}
