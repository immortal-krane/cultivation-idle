import type { Modifier } from './types';

// Cave abode formations. See docs/SPEC.md (M2) §5.

export interface FormationDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  modifiers: Modifier[];
  upkeepPerHour: number;
}

const list: FormationDef[] = [
    { id: 'lesserGathering', name: 'Lesser Spirit Gathering Array', icon: '🔹', description: 'Draws a thin stream of heaven and earth qi into the abode.', modifiers: [{ key: 'cultivationPct', value: 6 }], upkeepPerHour: 20 },
    { id: 'herbNurturing', name: 'Herb Nurturing Array', icon: '🌱', description: 'Wood qi pools over the herb garden.', modifiers: [{ key: 'farmingSpeedPct', value: 25 }], upkeepPerHour: 40 },
    { id: 'stabilizing', name: 'Base Stabilizing Array', icon: '🪨', description: 'Earth qi presses loose qi into a firm base.', modifiers: [{ key: 'stabilityPct', value: 10 }, { key: 'turbulenceDecayPct', value: 15 }], upkeepPerHour: 60 },
    { id: 'mindClearing', name: 'Mind Clearing Array', icon: '🌫️', description: 'Silence so deep that thoughts of the Dao ring out clearly.', modifiers: [{ key: 'insightPct', value: 12 }], upkeepPerHour: 250 },
    { id: 'spiritGathering', name: 'Spirit Gathering Array', icon: '🔷', description: 'A true gathering array. Qi mist hangs in the air.', modifiers: [{ key: 'cultivationPct', value: 12 }], upkeepPerHour: 200 },
    // XjoeCZ: toxicity over the limit took too long to fall, and Marrow Purge is rare. It takes a slot
    // a gathering array would have, so clearing faster is paid for in cultivation.
    { id: 'bodyCleansing', name: 'Body Cleansing Array', icon: '💧', description: 'Spring water and frost orchid on the array lines. What the pills left in you leaves twice as fast.', modifiers: [{ key: 'toxicityDecayPct', value: 100 }], upkeepPerHour: 300 },
    { id: 'killing', name: 'Five Elements Killing Array', icon: '⚔️', description: 'Sharpens killing intent in all who train within it.', modifiers: [{ key: 'attackPct', value: 10 }, { key: 'critChancePct', value: 3 }], upkeepPerHour: 400 },
    // A specialist's lasting help (players, 2026-11-21): it holds a slot, and its upkeep, for as long as
    // the body or soul is your work. A pill is the half-hour push instead.
    { id: 'ironFurnace', name: 'Iron Furnace Array', icon: '🔥', description: 'Heat drawn up through the floor into whoever is tempering on it.', modifiers: [{ key: 'temperingPct', value: 20 }], upkeepPerHour: 90 },
    { id: 'soulStilling', name: 'Soul Stilling Array', icon: '🪷', description: 'Lotus lines that hush the world around a sitting soul.', modifiers: [{ key: 'soulPacePct', value: 20 }], upkeepPerHour: 150 },
    { id: 'tribulationWarding', name: 'Tribulation Warding Array', icon: '🌩️', description: 'A lightning rod the size of a mountain.', modifiers: [{ key: 'tribulationResistPct', value: 15 }], upkeepPerHour: 1200 },
    { id: 'greaterGathering', name: 'Greater Spirit Gathering Array', icon: '💠', description: 'Qi so dense it condenses into dew on the walls.', modifiers: [{ key: 'cultivationPct', value: 20 }], upkeepPerHour: 1500 },
    { id: 'heavensFavour', name: 'Heaven’s Favour Array', icon: '🌟', description: 'Bends fate itself a hair toward its master.', modifiers: [{ key: 'luckFlat', value: 8 }, { key: 'opportunityChancePct', value: 20 }], upkeepPerHour: 8000 },
    // The upper levels (docs/SPEC.md, "Every profession to 99"). Upkeep stays a small share of what a
    // cultivator of the rank earns in an hour of hunting.
    { id: 'fiveElementsHarvest', name: 'Five Elements Harvest Array', icon: '🌾', description: 'The five qi of the land lean toward whatever you are gathering.', modifiers: [{ key: 'gatherYieldPct', value: 15 }], upkeepPerHour: 10000 },
    { id: 'ninePalaces', name: 'Nine Palaces Refining Array', icon: '🔲', description: 'Nine squares of heat and stillness around the furnace. Less is wasted, more comes out right.', modifiers: [{ key: 'craftQualityFlat', value: 6 }, { key: 'preserveChancePct', value: 5 }], upkeepPerHour: 14000 },
    { id: 'heavenEarthGathering', name: 'Heaven and Earth Great Gathering Array', icon: '🌐', description: 'Draws qi from the sky and the ground at once. The abode is never quite dry of it.', modifiers: [{ key: 'cultivationPct', value: 30 }], upkeepPerHour: 24000 },
    { id: 'heartGuarding', name: 'Heart-Guarding Array', icon: '💮', description: 'A ring of bodhi leaves and star iron that demons do not like to cross.', modifiers: [{ key: 'heartDemonResist', value: 20 }, { key: 'stabilityPct', value: 15 }], upkeepPerHour: 40000 },
    { id: 'longevity', name: 'Longevity Array', icon: '⏳', description: 'Time moves a little slower for whoever sits at its centre.', modifiers: [{ key: 'lifespanFlat', value: 25 }], upkeepPerHour: 60000 },
    // Past 99 (data/pastNinetyNine.ts): the immortal world's arrays, written with the Heavenly Secret.
    { id: 'cloudseaGathering', name: 'Cloudsea Gathering Array', icon: '☁️', description: 'A sea of cloud drawn down around the abode, and all the qi it carries.', modifiers: [{ key: 'cultivationPct', value: 50 }, { key: 'insightPct', value: 20 }], upkeepPerHour: 400_000 },
    { id: 'myriadDao', name: 'Myriad Dao Array', icon: '🌀', description: 'Every Dao you know traced on the floor at once, each lending the others a little sense.', modifiers: [{ key: 'insightPct', value: 40 }, { key: 'breakthroughChance', value: 5 }], upkeepPerHour: 900_000 },
    { id: 'primordialWell', name: 'Primordial Well Array', icon: '⛲', description: 'A well to the qi the world was made from. Whatever you do beside it, you do better.', modifiers: [{ key: 'cultivationPct', value: 60 }, { key: 'skillXpPct', value: 25 }], upkeepPerHour: 2_000_000 },
    { id: 'zhouTianStar', name: 'Zhou Tian Star Array', icon: '✴️', description: 'The whole sky turned into an array, with you at its pole.', modifiers: [{ key: 'cultivationPct', value: 40 }, { key: 'insightPct', value: 15 }], upkeepPerHour: 120000 },
];

export const FORMATIONS: Record<string, FormationDef> = Object.fromEntries(list.map((f) => [f.id, f]));

/** Formations level needed for each cave abode slot. */
export const FORMATION_SLOT_LEVELS = [1, 20, 40, 60];
/** Skill slots plus up to three from the cave abode's Formation Core. */
export const FORMATION_SLOTS_MAX = FORMATION_SLOT_LEVELS.length + 3;
