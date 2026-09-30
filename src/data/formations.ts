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
    { id: 'killing', name: 'Five Elements Killing Array', icon: '⚔️', description: 'Sharpens killing intent in all who train within it.', modifiers: [{ key: 'attackPct', value: 10 }, { key: 'critChancePct', value: 3 }], upkeepPerHour: 400 },
    { id: 'tribulationWarding', name: 'Tribulation Warding Array', icon: '🌩️', description: 'A lightning rod the size of a mountain.', modifiers: [{ key: 'tribulationResistPct', value: 15 }], upkeepPerHour: 1200 },
    { id: 'greaterGathering', name: 'Greater Spirit Gathering Array', icon: '💠', description: 'Qi so dense it condenses into dew on the walls.', modifiers: [{ key: 'cultivationPct', value: 20 }], upkeepPerHour: 1500 },
    { id: 'heavensFavour', name: 'Heaven’s Favour Array', icon: '🌟', description: 'Bends fate itself a hair toward its master.', modifiers: [{ key: 'luckFlat', value: 8 }, { key: 'opportunityChancePct', value: 20 }], upkeepPerHour: 8000 },
];

export const FORMATIONS: Record<string, FormationDef> = Object.fromEntries(list.map((f) => [f.id, f]));

/** Formations level needed for each cave abode slot. */
export const FORMATION_SLOT_LEVELS = [1, 20, 40, 60];
/** Skill slots plus up to three from the cave abode's Formation Core. */
export const FORMATION_SLOTS_MAX = FORMATION_SLOT_LEVELS.length + 3;
