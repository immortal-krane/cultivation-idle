import type { MonsterDef } from './types';

/**
 * A named terror in each mortal land (roadmap stage 57, Release 2; docs/STAGE-57-WORLD-PLAN.md).
 * Heard of in the land's town, tracked over your hunts there to its lair, studied for its weakness,
 * and fought once a life. Each is grown from the land's own lord, older and worse, so its habit
 * (data/bossHabits.ts) is that lord's, and what answers it is already in the game.
 */

export interface TerrorDef {
  /** The land it haunts (data/map.ts id), and its monster id is `terror_<land>`. */
  regionId: string;
  name: string;
  /** The land lord it grew out of (data/combat.ts). */
  from: string;
  /** What the town says of it. */
  tale: string;
  /** Where it lies up, said once its lair is found. */
  lair: string;
}

/** Kills in its land, each a track. Its trail at the first, its lair at the second, studied at the third. */
export const TERROR_TRAIL = 15;
export const TERROR_LAIR = 40;
export const TERROR_STUDIED = 60;
/** Studied, you know where it is weak: it meets you with this share of its vitality. */
export const TERROR_STUDIED_HP = 0.8;
/** You must have this share of your vitality to go into its lair. */
export const TERROR_MIN_HP = 0.5;
/** Grown from its lord: this much more of each. */
export const TERROR_HP_MULT = 4;
export const TERROR_ATTACK_MULT = 1.5;
export const TERROR_DEFENSE_MULT = 1.3;
export const TERROR_STONES_MULT = 8;
export const TERROR_XP_MULT = 4;
/** The town's bounty, in kills of the terror's realm (systems/map.ts, stonesPerKill). */
export const TERROR_BOUNTY_KILLS = 40;
/** With it dead, the roads into its land are this much quieter for the rest of the life. */
export const TERROR_SLAIN_AMBUSH_MULT = 0.5;

export const TERRORS: TerrorDef[] = [
  { regionId: 'azureFoothills', from: 'moonshadowWolfKing', name: 'Greymane, the Wolf Who Waits', tale: 'An old grey wolf that takes one traveller each new moon and leaves the rest to walk home and tell it.', lair: 'a den behind the spray of Twin Falls' },
  { regionId: 'willowmere', from: 'goldenCarpKing', name: 'Mud-Jaw, Eater of Ferries', tale: 'A carp gone black with age that has learned ferries carry more than fishing boats.', lair: 'a sunken ferry at the deepest bend of the river' },
  { regionId: 'blackwindMarsh', from: 'blackwaterCrocKing', name: 'Old Sunken-Eye', tale: 'A crocodile with one eye put out by a sword three generations ago. It has not forgotten swords.', lair: 'a drowned shrine in the tallest reeds' },
  { regionId: 'redDust', from: 'tollKing', name: 'Red Ledger, the Bandit Lord', tale: 'He keeps a book of every caravan that would not pay. The book is long, and he means to settle it.', lair: 'a gutted watchtower on the old salt road' },
  { regionId: 'emberWastes', from: 'salamanderKing', name: 'The Cinder Widow', tale: 'A salamander that outlived three mates and burned each one. The ash plain is her widow’s veil.', lair: 'a crater where the earth-fire breaks the surface' },
  { regionId: 'frostpeak', from: 'frostWyrm', name: 'Whitefang of the High Pass', tale: 'A wyrm that sleeps under the pass all winter and wakes hungry the day the snow first thaws.', lair: 'an ice cave above the last cairn' },
  { regionId: 'kunlun', from: 'brokenSwordPatriarch', name: 'The Hollow Swordsman', tale: 'An empty robe that still fights. Whoever wore it died; the sword intent never noticed.', lair: 'the broken hall where the sword sect fell' },
  { regionId: 'mirageSands', from: 'sandQueen', name: 'The Thirst That Walks', tale: 'Caravans find their water skins dry each morning, and footprints round the camp that are not theirs.', lair: 'a tomb mouth that only shows at noon' },
  { regionId: 'leviathanCoast', from: 'abyssalLeviathan', name: 'The Tide That Remembers', tale: 'The fishing villages say the sea took a god once, and the god is still down there, angry and patient.', lair: 'a trench a stone’s throw off the black sand' },
  { regionId: 'soulValley', from: 'ghostKing', name: 'The Weeping Magistrate', tale: 'A judge who sentenced the innocent in life and in death holds court for anyone who walks the valley.', lair: 'a ruined yamen where the qi runs backwards' },
  { regionId: 'venomJungle', from: 'venomMother', name: 'Nine-Sting Grandmother', tale: 'The jungle’s poisons all trace back to one mother, and she has a great many grandchildren.', lair: 'a hollow tree large enough to hold a village' },
  { regionId: 'thousandIsles', from: 'isleTurtle', name: 'Grandfather Reef', tale: 'One island in the chain moves. Boats that land on it are not seen again.', lair: 'the island that was not on last year’s chart' },
  { regionId: 'ghostlightFens', from: 'lanternKeeper', name: 'The Bride of the Lanterns', tale: 'She waits in red at the edge of the mire for a groom who drowned. She asks every traveller if they are him.', lair: 'a sunken bridal shrine among the lights' },
  { regionId: 'fallenBattlefield', from: 'fallenGeneral', name: 'The General Who Would Not Lie Down', tale: 'He lost the last battle and has been refighting it every night since, with whoever is standing there.', lair: 'the hill where his banner still stands' },
  { regionId: 'cloudpiercer', from: 'stairGatekeeper', name: 'The Stair-Breaker', tale: 'Something on the long stair has been throwing climbers off for a hundred years, one step from the top.', lair: 'the last landing below the summit' },
  { regionId: 'southernWilds', from: 'whiteStag', name: 'Antler-Crown, the Old Wood’s Anger', tale: 'When the loggers took the eastern grove the forest grew a reply. It has antlers like a burning crown.', lair: 'the stump of the eldest tree' },
];

export const TERROR_BY_REGION: Record<string, TerrorDef> = Object.fromEntries(TERRORS.map((t) => [t.regionId, t]));

export function terrorId(regionId: string): string {
  return `terror_${regionId}`;
}

export function isTerror(monsterId: string): boolean {
  return monsterId.startsWith('terror_');
}

/** The terrors as monsters, grown from their lords (data/combat.ts adds them, as it does the vaults' guardians). */
export function terrorMonsters(monsters: Record<string, MonsterDef>): MonsterDef[] {
  return TERRORS.flatMap((t) => {
    const base = monsters[t.from];
    if (!base) return [];
    return [{
      ...base,
      id: terrorId(t.regionId),
      name: t.name,
      description: t.tale,
      hp: Math.round(base.hp * TERROR_HP_MULT),
      attack: Math.round(base.attack * TERROR_ATTACK_MULT),
      defense: Math.round(base.defense * TERROR_DEFENSE_MULT),
      pathXp: Math.round(base.pathXp * TERROR_XP_MULT),
      spiritStones: [base.spiritStones[0] * TERROR_STONES_MULT, base.spiritStones[1] * TERROR_STONES_MULT] as [number, number],
      loot: base.loot.map((l) => ({ ...l })),
      boss: true,
      // Not a lord of any realm, and not hung in the hall: it is a land's, once a life.
      guardian: true,
    }];
  });
}
