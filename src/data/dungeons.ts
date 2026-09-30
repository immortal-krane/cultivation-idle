import type { ItemQty, LootEntry } from './types';

// Dungeons: fixed gauntlets ending in a boss. See docs/SPEC.md (M3) §5.

export interface DungeonDef {
  id: string;
  name: string;
  icon: string;
  realmBand: string;
  description: string;
  monsters: string[];
  entryStones: number;
  chest: { stones: [number, number]; loot: LootEntry[] };
  firstClear: ItemQty[];
}

export const DUNGEONS: DungeonDef[] = [
  {
    id: 'wolfDen', name: 'Wolf King’s Den', icon: '🐺', realmBand: 'Qi Refining',
    description: 'Fight through the Moonshadow pack to the Wolf King’s lair.',
    monsters: ['greyWolf', 'greyWolf', 'greenSerpent', 'greenSerpent', 'moonshadowWolfKing'],
    entryStones: 50,
    chest: { stones: [150, 300], loot: [{ itemId: 'beast_core_1', min: 2, max: 3, chance: 1 }, { itemId: 'wolf_fang_charm', min: 1, max: 1, chance: 0.12 }, { itemId: 'tech_flowing_water', min: 1, max: 1, chance: 0.1 }, { itemId: 'dao_enlightenment_tea', min: 1, max: 1, chance: 0.3 }] },
    firstClear: [{ itemId: 'koi_scale_amulet', qty: 1 }],
  },
  {
    id: 'bloodMoonOutpost', name: 'Blood Moon Outpost', icon: '🌑', realmBand: 'Qi Refining – Foundation',
    description: 'A demonic sect outpost hidden in Blackwind Marsh, guarded by its crocodile king.',
    monsters: ['marshToad', 'bloodMoonDisciple', 'bloodMoonDisciple', 'blackwindPython', 'blackwaterCrocKing'],
    entryStones: 400,
    chest: { stones: [1000, 2000], loot: [{ itemId: 'beast_core_2', min: 1, max: 2, chance: 1 }, { itemId: 'tech_ten_thousand', min: 1, max: 1, chance: 0.08 }, { itemId: 'tech_vajra', min: 1, max: 1, chance: 0.08 }, { itemId: 'azure_steel_sword', min: 1, max: 1, chance: 0.1 }] },
    firstClear: [{ itemId: 'stele_rubbing', qty: 1 }],
  },
  {
    id: 'ghostKingTomb', name: 'Tomb of the Ghost King', icon: '💀', realmBand: 'Foundation',
    description: 'Descend beneath the Valley of Wailing Souls. Bring soul defense.',
    monsters: ['wailingGhost', 'wailingGhost', 'soulMoth', 'soulMoth', 'hollowArmor', 'ghostKing'],
    entryStones: 600,
    chest: { stones: [1200, 2400], loot: [{ itemId: 'soul_essence', min: 5, max: 8, chance: 1 }, { itemId: 'tech_soul_execution', min: 1, max: 1, chance: 0.12 }, { itemId: 'heart_calming_pill', min: 1, max: 1, chance: 0.3 }] },
    firstClear: [{ itemId: 'dao_seed_water', qty: 1 }],
  },
  {
    id: 'salamanderTomb', name: 'Salamander’s Ember Tomb', icon: '🦎', realmBand: 'Foundation – Core Formation',
    description: 'A sect ruin swallowed by magma, now the Blazing Salamander King’s nest.',
    monsters: ['emberScorpion', 'emberScorpion', 'scorchGolem', 'scorchGolem', 'ashenCultivator', 'salamanderKing'],
    entryStones: 2500,
    chest: { stones: [4000, 7000], loot: [{ itemId: 'beast_core_3', min: 1, max: 1, chance: 1 }, { itemId: 'salamander_flame', min: 1, max: 1, chance: 0.2 }, { itemId: 'manual_nine_suns', min: 1, max: 1, chance: 0.12 }] },
    firstClear: [{ itemId: 'earth_fire_seed', qty: 1 }],
  },
  {
    id: 'venomMotherNest', name: 'Nest of the Venom Mother', icon: '🕷️', realmBand: 'Foundation – Core Formation',
    description: 'The heart of the Myriad Venom Jungle.',
    monsters: ['venomFrog', 'venomFrog', 'guCentipede', 'guCentipede', 'jungleShaman', 'venomMother'],
    entryStones: 3000,
    chest: { stones: [5000, 8000], loot: [{ itemId: 'beast_core_3', min: 1, max: 2, chance: 1 }, { itemId: 'tech_venom_burst', min: 1, max: 1, chance: 0.12 }, { itemId: 'forging_golden_blood', min: 1, max: 1, chance: 0.03 }] },
    firstClear: [{ itemId: 'dao_seed_wood', qty: 1 }],
  },
  {
    id: 'fallenGodTomb', name: 'Tomb of the Fallen God', icon: '🗿', realmBand: 'Nascent Soul',
    description: 'March through a god’s undying legion to the corpse at its heart.',
    monsters: ['revenantSoldier', 'revenantSoldier', 'godbloodWraith', 'godbloodWraith', 'fallenGeneral', 'godCorpse'],
    entryStones: 60000,
    chest: { stones: [80000, 140000], loot: [{ itemId: 'beast_core_4', min: 2, max: 4, chance: 1 }, { itemId: 'nine_nether_flame', min: 1, max: 1, chance: 0.1 }, { itemId: 'manual_mountain_sea', min: 1, max: 1, chance: 0.2 }] },
    firstClear: [{ itemId: 'heavens_fortune_pendant', qty: 1 }],
  },
];

export const DUNGEON_BY_ID: Record<string, DungeonDef> = Object.fromEntries(DUNGEONS.map((d) => [d.id, d]));
export const DUNGEON_NEXT_ENEMY_SEC = 1;
