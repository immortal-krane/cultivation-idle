import type { DungeonDef } from './dungeons';
import type { OpportunityDef } from './opportunities';
import type { ItemDef, MonsterDef, SkillActionDef } from './types';

/**
 * Rare finds that open new roads (roadmap stage 46, release 3): not bigger numbers, but somewhere
 * new to go. Each is read or used from the Storage Ring (systems/roads.ts):
 * - an **old map fragment** marks a hidden place in a region's walk (data/hiddenPlaces.ts);
 * - a **torn recipe page** teaches a lost recipe sold nowhere, which makes the roads themselves;
 * - a **sealed key** opens a sealed vault, a dungeon with a guardian of its own;
 * - a **hermit's token** brings a wandering master who teaches an art early or a Dao lesson.
 *
 * Mostly they glint in the walk, one in a region now and then, picked up by hand; now and then a
 * boss drops one, and the vaults hold them.
 */

export type RoadKind = 'map' | 'recipe' | 'key' | 'token' | 'echo' | 'glint';

export const ROAD_ITEMS: ItemDef[] = [
  {
    id: 'old_map_fragment', name: 'Old Map Fragment', category: 'currency', icon: '🗺️', sellPrice: 40, road: 'map',
    description: 'A corner of a map drawn by someone who walked further than the roads. Read it to mark a hidden place in one of the lands you can walk.',
  },
  {
    id: 'torn_recipe_page', name: 'Torn Recipe Page', category: 'currency', icon: '📃', sellPrice: 60, road: 'recipe',
    description: 'Half a page from a craftsman’s private book. Read it to learn a lost recipe that no master sells.',
  },
  {
    id: 'sealed_key', name: 'Sealed Key', category: 'currency', icon: '🗝️', sellPrice: 80, road: 'key',
    description: 'A key with no door anyone knows of. It opens a sealed vault of your realm or below, once: on the Combat page, among the dungeons.',
  },
  {
    id: 'hermit_token', name: 'Hermit’s Token', category: 'currency', icon: '🪶', sellPrice: 60, road: 'token',
    description: 'A carved feather left where you would find it. Read it, and within the hour a wandering master comes looking for you.',
  },
  {
    id: 'recall_array_disc', name: 'Array of Recall', category: 'currency', icon: '🔮', sellPrice: 80, road: 'echo',
    description: 'A disc laid to call back what an earlier life left in the world. Set it, and one of those things comes to you at once.',
  },
  {
    id: 'wayfarers_rice', name: 'Wayfarer’s Rice', category: 'currency', icon: '🍙', sellPrice: 20, road: 'glint',
    description: 'Rice cooked the way old wanderers did it. Eat it, and today the land where you stand shows you something glinting in its wilds.',
  },
];

/** The four roads a find may be, by weight (a glint, a boss, a vault). */
export const ROAD_FIND_WEIGHTS: { itemId: string; weight: number }[] = [
  { itemId: 'old_map_fragment', weight: 35 },
  { itemId: 'torn_recipe_page', weight: 25 },
  { itemId: 'sealed_key', weight: 20 },
  { itemId: 'hermit_token', weight: 20 },
];

/** The share of days a land has something glinting in its wilds. */
export const GLINT_CHANCE = 0.3;
/** The chance a boss leaves a road behind when it falls, from Foundation Establishment up. */
export const ROAD_BOSS_CHANCE = 0.01;
export const ROAD_BOSS_FROM_REALM = 2;
/** Real hours before a hermit called by a token arrives. */
export const HERMIT_HOURS = 1;

/** The lost recipes, sold nowhere and taught only by a torn page. They make the roads themselves. */
export const LOST_RECIPES: SkillActionDef[] = [
  {
    id: 'lost_seeking_talisman', skill: 'talismans', name: 'Seeking Talisman', icon: '🗺️', level: 30, intervalSec: 90, xp: 120, realmReq: 2, lost: true,
    inputs: [{ itemId: 'talisman_paper', qty: 4 }, { itemId: 'spirit_ink', qty: 4 }, { itemId: 'cloud_pine', qty: 2 }],
    outputs: [{ itemId: 'old_map_fragment', qty: 1 }],
    description: 'A lost recipe. A talisman that draws the way to a hidden place, as a map fragment does.',
  },
  {
    id: 'lost_key_from_rubbing', skill: 'forging', name: 'Key from a Rubbing', icon: '🗝️', level: 35, intervalSec: 120, xp: 160, realmReq: 2, lost: true,
    inputs: [{ itemId: 'iron_ore', qty: 20 }, { itemId: 'spirit_jade', qty: 6 }, { itemId: 'beast_core_2', qty: 2 }],
    outputs: [{ itemId: 'sealed_key', qty: 1 }],
    description: 'A lost recipe. A key cut from a rubbing of a sealed door.',
  },
  {
    id: 'lost_dream_guide_incense', skill: 'alchemy', name: 'Dream-Guide Incense', icon: '🪶', level: 40, intervalSec: 90, xp: 150, realmReq: 2, lost: true,
    inputs: [{ itemId: 'jade_ginseng', qty: 6 }, { itemId: 'dew_lotus', qty: 10 }, { itemId: 'spirit_stone_shard', qty: 4 }],
    outputs: [{ itemId: 'hermit_token', qty: 1 }],
    description: 'A lost recipe. Its smoke reaches the dreams of wandering masters, as a hermit’s token does.',
  },
  {
    id: 'lost_array_of_recall', skill: 'formations', name: 'Array of Recall', icon: '🔮', level: 45, intervalSec: 120, xp: 180, realmReq: 3, lost: true,
    inputs: [{ itemId: 'array_flag', qty: 4 }, { itemId: 'spirit_jade', qty: 8 }, { itemId: 'frost_orchid', qty: 4 }],
    outputs: [{ itemId: 'recall_array_disc', qty: 1 }],
    description: 'A lost recipe. An array that calls back what an earlier life left in the world.',
  },
  {
    id: 'lost_wayfarers_rice', skill: 'cuisine', name: 'Wayfarer’s Rice', icon: '🍙', level: 30, intervalSec: 60, xp: 90, realmReq: 2, lost: true,
    inputs: [{ itemId: 'spirit_rice', qty: 6 }, { itemId: 'bloodvine', qty: 4 }, { itemId: 'dew_lotus', qty: 4 }],
    outputs: [{ itemId: 'wayfarers_rice', qty: 1 }],
    description: 'A lost recipe. Eaten, it shows you something glinting in the wilds of the land you stand in, today.',
  },
];

/** A sealed vault: a dungeon opened only by a sealed key, a key for each run, with a guardian of its own. */
export interface VaultDef {
  id: string;
  name: string;
  realm: number;
  realmBand: string;
  description: string;
  /** The vault's plain beasts, from the lands of its realm. */
  monsters: string[];
  /** The boss its guardian is made from, stronger, under a name of its own. */
  guardianFrom: string;
  guardian: { id: string; name: string; description: string };
}

export const VAULTS: VaultDef[] = [
  {
    id: 'vaultOssuary', name: 'The Sealed Ossuary', realm: 2, realmBand: 'Foundation', monsters: ['unquietDisciple', 'ashenCultivator', 'tombGuardian'], guardianFrom: 'ghostKing',
    description: 'A charnel house walled up by the sect that filled it, so that nobody would count the bones.',
    guardian: { id: 'vaultBoneAbbot', name: 'The Bone Abbot', description: 'He kept the ossuary for three hundred years, and kept on keeping it after the door was walled up.' },
  },
  {
    id: 'vaultReliquary', name: 'The Sealed Reliquary', realm: 4, realmBand: 'Nascent Soul', monsters: ['gateLionOfStone', 'yellowMudGolem', 'failedAscendant'], guardianFrom: 'godCorpse',
    description: 'Where a dead god’s last relic was hidden from the ones who killed it.',
    guardian: { id: 'vaultRelicKeeper', name: 'Keeper of the Last Relic', description: 'Made from the god’s own shadow to keep its last relic, and never told the god was dead.' },
  },
  {
    id: 'vaultFerry', name: 'The Sealed Ferry', realm: 6, realmBand: 'Void Refinement', monsters: ['unwrittenBeast', 'cloudDrownedCorpse', 'bridgeTollDemon'], guardianFrom: 'mengPoWhoServesTheSoup',
    description: 'A landing on a river that was taken off every map, with a boat still tied up at it.',
    guardian: { id: 'vaultFerryman', name: 'The Ferryman Who Does Not Row', description: 'He takes the fare and stands in the boat, and the boat goes where he is looking.' },
  },
  {
    id: 'vaultObservatory', name: 'The Sealed Observatory', realm: 9, realmBand: 'Earth Immortal', monsters: ['wreckOfAFlyingPalace', 'thresholdHound', 'marrowVulture'], guardianFrom: 'theThingThatWaitsAbove',
    description: 'An observatory locked shut on the night its astronomers saw something looking back.',
    guardian: { id: 'vaultLockedStar', name: 'The Star That Was Locked Away', description: 'They did not lock themselves in with it. They locked it in with them.' },
  },
  {
    id: 'vaultArchive', name: 'The Sealed Archive', realm: 12, realmBand: 'Golden Immortal', monsters: ['taxCollectorSShade', 'gildedRevenant', 'wanderingDaoFragment'], guardianFrom: 'thePrefect',
    description: 'Heaven’s own record of what it struck out, kept where nobody could read it.',
    guardian: { id: 'vaultCensor', name: 'The Censor of Heaven', description: 'It struck out every line it disliked in the archive, and then the archivists.' },
  },
  {
    id: 'vaultOrigin', name: 'The Sealed Origin', realm: 17, realmBand: 'Dao Ancestor', monsters: ['hollowOfAGod', 'firstBeast', 'ninthHeavenSFloor'], guardianFrom: 'theUnspoken',
    description: 'A door older than the Dao, sealed from the inside.',
    guardian: { id: 'vaultFirstName', name: 'The Name Before Names', description: 'It was here before anything was called anything, and it does not like being called.' },
  },
];

/** How much stronger a vault's guardian is than the boss it is made from. */
export const GUARDIAN_MULT = 1.6;

/** The guardians, made from their bosses (data/combat.ts adds them to the bestiary). */
export function vaultGuardians(monsters: MonsterDef[]): MonsterDef[] {
  return VAULTS.flatMap((v) => {
    const base = monsters.find((m) => m.id === v.guardianFrom);
    if (!base) return [];
    return [{
      ...base,
      id: v.guardian.id,
      name: v.guardian.name,
      description: v.guardian.description,
      hp: Math.round(base.hp * GUARDIAN_MULT),
      attack: Math.round(base.attack * GUARDIAN_MULT),
      defense: Math.round(base.defense * GUARDIAN_MULT),
      pathXp: Math.round(base.pathXp * 2),
      spiritStones: [base.spiritStones[0] * 3, base.spiritStones[1] * 3] as [number, number],
      // Not its boss's body parts or beast core: it is not that creature. What it guards instead.
      loot: [
        ...base.loot.filter((l) => !l.itemId.startsWith('part_') && !l.itemId.startsWith('beast_core_')),
        { itemId: 'old_map_fragment', min: 1, max: 1, chance: 0.5 },
        { itemId: 'hermit_token', min: 1, max: 1, chance: 0.35 },
      ],
      boss: true,
      guardian: true,
    }];
  });
}

/** The vaults as dungeons (data/dungeons.ts adds them), each opened by a sealed key. */
export function vaultDungeons(monsters: Record<string, MonsterDef>): DungeonDef[] {
  return VAULTS.filter((v) => monsters[v.guardian.id]).map((v) => {
    const g = monsters[v.guardian.id];
    return {
      id: v.id,
      name: v.name,
      icon: '🔒',
      realmBand: v.realmBand,
      description: v.description,
      monsters: [...v.monsters, v.guardian.id],
      entryStones: 0,
      key: 'sealed_key',
      chest: {
        stones: [g.spiritStones[0] * 10, g.spiritStones[1] * 10],
        loot: [{ itemId: 'torn_recipe_page', min: 1, max: 1, chance: 0.4 }, { itemId: 'sealed_key', min: 1, max: 1, chance: 0.15 }],
      },
      firstClear: [{ itemId: 'old_map_fragment', qty: 1 }],
    };
  });
}

/** The wandering masters a token calls, each met as an opportunity that comes back to find you. */
export const HERMITS: OpportunityDef[] = [
  {
    id: 'hermitColdSpring', title: 'The Hermit of the Cold Spring', icon: '🪶', sources: [], minRealm: 0, weight: 0, followUpOnly: true,
    text: 'An old man in a wet robe is waiting by your door, holding the feather you read. “You called,” he says, though you did not. “I have one thing to give. Choose.”',
    choices: [
      { id: 'art', label: 'Learn the art your path keeps for later', success: { text: 'He shows you a form your path would not have taught you for years, slowly, twice, and is gone before you can thank him.', hermit: 'art' } },
      { id: 'dao', label: 'Ask about the Dao', success: { text: 'He talks for an hour about water, and none of it is about water.', epiphany: 'highest', insight: { dao: 'highest', amount: 200 } } },
    ],
  },
  {
    id: 'hermitSweeper', title: 'The Woman Who Sweeps the Peak', icon: '🧹', sources: [], minRealm: 0, weight: 0, followUpOnly: true,
    text: 'A woman with a broom has swept a path to where you sit. She has your feather tucked behind her ear. “I sweep,” she says, “and sometimes I teach. Not often.”',
    choices: [
      { id: 'art', label: 'Learn the art your path keeps for later', success: { text: 'She sweeps the form into the dust in front of you. When the wind takes it, you still have it.', hermit: 'art' } },
      { id: 'dao', label: 'Ask about the Dao', success: { text: 'She hands you the broom. By the time the path is clean, so is something in you.', epiphany: 'highest', insight: { dao: 'highest', amount: 200 } } },
    ],
  },
  {
    id: 'hermitBlindFerryman', title: 'The Blind Ferryman', icon: '🛶', sources: [], minRealm: 0, weight: 0, followUpOnly: true,
    text: 'A blind man has rowed up a river that is not there and moored at your feet. “The feather was mine,” he says. “I lend it out. It always comes back with someone attached.”',
    choices: [
      { id: 'art', label: 'Learn the art your path keeps for later', success: { text: 'He has you strike at him until you stop missing. It takes all night. The form is yours.', hermit: 'art' } },
      { id: 'dao', label: 'Ask about the Dao', success: { text: 'He tells you what he sees, which is more than you do.', epiphany: 'highest', insight: { dao: 'highest', amount: 200 } } },
    ],
  },
];
