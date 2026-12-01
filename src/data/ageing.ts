import type { RoomId } from './abode';

// Leave it and it changes (roadmap stage 58, Release 3, engine/systems/ageing.ts): three places in
// the cave abode where something is left to become something else. Where you leave it decides what
// it becomes, and how long decides how far. Each needs its room built, except the blade, which only
// needs the moon: only the night hours count for it, half of every day.

export const AGEING_SLOTS = 3;

export interface AgeingStage {
  /** Hours left (night hours for the blade) before it reaches this stage. */
  hours: number;
  /** What it gives when taken out at this stage, said on the slot. */
  words: string;
  /** Items given (an ore and herb ageing), a grade raised to (the wine), or a band forged (the blade). */
  gives?: [string, number][];
  tier?: number;
  band?: number;
}

export interface AgeingDef {
  id: string;
  name: string;
  icon: string;
  /** The room it is left in, or none (the blade, under the open sky). */
  room: RoomId | null;
  /** What goes in: a set item and number, or any one weapon not yet forged. */
  input: { itemId: string; qty: number } | { weapon: true };
  /** Only the night hours count: half of the time it is left. */
  nightOnly?: boolean;
  stages: AgeingStage[];
  description: string;
}

export const AGEINGS: AgeingDef[] = [
  {
    id: 'springOre',
    name: 'Ore in the spirit spring',
    icon: '⛲',
    room: 'spiritSpring',
    input: { itemId: 'iron_ore', qty: 6 },
    stages: [
      { hours: 1, words: '2 Cold Iron Ingots', gives: [['iron_ingot', 2]] },
      { hours: 6, words: '3 Cold Iron Ingots and a Black Meteoric Iron', gives: [['iron_ingot', 3], ['black_iron', 1]] },
    ],
    description: 'Six Cold Iron Ore left in the spring water. The slag washes out of it by itself.',
  },
  {
    id: 'sunHerbs',
    name: 'Ginseng drying in the sun',
    icon: '🌞',
    room: 'herbGarden',
    input: { itemId: 'jade_ginseng', qty: 4 },
    stages: [
      { hours: 2, words: 'a Jade Ginseng Extract', gives: [['ginseng_extract', 1]] },
      { hours: 12, words: '2 Jade Ginseng Extracts and a Hundred-Year Jade Ginseng', gives: [['ginseng_extract', 2], ['hundred_year_ginseng', 1]] },
    ],
    description: 'Four Jade Ginseng laid out on the garden wall. What the sun leaves is stronger.',
  },
  {
    id: 'cellarWine',
    name: 'Wine in the cool cellar',
    icon: '🍶',
    room: 'scriptureHall',
    input: { itemId: 'moonshadow_wine', qty: 3 },
    stages: [
      { hours: 4, words: '3 Fine Moonshadow Rice Wine', tier: 1 },
      { hours: 24, words: '3 Exquisite Moonshadow Rice Wine', tier: 2 },
    ],
    description: 'Three jars of plain Moonshadow Rice Wine sealed under the Scripture Hall. A day there and it is another wine.',
  },
  {
    id: 'moonBlade',
    name: 'A blade under the moon',
    icon: '🌙',
    room: null,
    input: { weapon: true },
    nightOnly: true,
    stages: [
      { hours: 8, words: 'Piercing I', band: 0 },
      { hours: 16, words: 'Piercing III', band: 2 },
      { hours: 32, words: 'Piercing V', band: 4 },
    ],
    description: 'A weapon not yet forged with a stat, laid out on the terrace. Moonlight sharpens its point; only the nights count.',
  },
];

export const AGEING_BY_ID: Record<string, AgeingDef> = Object.fromEntries(AGEINGS.map((a) => [a.id, a]));
