import type { DaoId } from './daos';
import type { LandmarkKind } from './explore';

/**
 * Hidden places (roadmap stage 46, release 3): one out-of-the-way place in every land you can walk,
 * not on any road and not shown until an old map fragment marks it (data/roads.ts). Reaching it in
 * the walk, once a life, teaches a quarter of a level of its Dao and leaves a line in the record of
 * places found. Drawn like a landmark (world3d/architecture.ts), out near the edge of the land.
 */
export interface HiddenPlaceDef {
  id: string;
  regionId: string;
  name: string;
  kind: LandmarkKind;
  /** Roughly where, as a landmark's: a bearing from the town and a distance. */
  bearing: number;
  dist: number;
  dao: DaoId;
  /** What the map fragment says about it. */
  hint: string;
  /** What you find there. */
  lore: string;
}

/** The share of a level of its Dao that reaching a hidden place teaches. */
export const HIDDEN_PLACE_INSIGHT = 0.25;

const N = Math.PI;
const E = Math.PI / 2;
const W = -Math.PI / 2;

export const HIDDEN_PLACES: HiddenPlaceDef[] = [
  { id: 'hpHermitsCave', regionId: 'azureFoothills', name: 'The Hermit’s Empty Cave', kind: 'ruin', bearing: N + 0.7, dist: 104, dao: 'cloud',
    hint: 'Behind the sect, west of the plateau, where the cloud sits lowest.',
    lore: 'A bowl, a mat, a cup still half full of tea that has not gone cold. Whoever sat here left a moment ago, three hundred years ago.' },
  { id: 'hpReedShrine', regionId: 'blackwindMarsh', name: 'The Shrine in the Reeds', kind: 'statue', bearing: W - 0.8, dist: 100, dao: 'water',
    hint: 'Far into the reeds, west, where the frogs go quiet.',
    lore: 'A statue of nobody in particular, up to its waist in black water. Someone has hung a lantern on its hand, and keeps it lit.' },
  { id: 'hpGlassField', regionId: 'emberWastes', name: 'The Glass Field', kind: 'crater', bearing: E + 0.8, dist: 106, dao: 'fire',
    hint: 'East and far, where the sand was melted into a mirror.',
    lore: 'Two fire cultivators duelled here until the sand ran. The glass still shows the last thing they saw, if you stand where they stood.' },
  { id: 'hpFrozenBell', regionId: 'frostpeak', name: 'The Bell Under the Ice', kind: 'tideBell', bearing: W + 0.4, dist: 102, dao: 'wind',
    hint: 'Up on the western shoulder, where the wind rings.',
    lore: 'A temple bell frozen into the glacier. When the wind is right it rings once, and the snow stops falling for exactly as long as the note lasts.' },
  { id: 'hpDrownedGate', regionId: 'leviathanCoast', name: 'The Drowned Gate', kind: 'ruin', bearing: E - 0.5, dist: 98, dao: 'water',
    hint: 'Along the shore, east, at the lowest tide.',
    lore: 'A city gate standing in the surf, with no city. The fishermen leave it alone. The barnacles grow in the shape of the characters that were carved there.' },
  { id: 'hpLastWord', regionId: 'soulValley', name: 'The Stone of the Last Word', kind: 'stele', bearing: N - 0.6, dist: 104, dao: 'yin',
    hint: 'North-east, on the slope the mourners do not climb.',
    lore: 'Everyone who dies in the valley leaves their last word on this stone. It is entirely covered, and still has room.' },
  { id: 'hpHangedGarden', regionId: 'venomJungle', name: 'The Hanging Garden', kind: 'oldTree', bearing: W + 0.9, dist: 100, dao: 'wood',
    hint: 'West, under the tallest canopy, look up.',
    lore: 'A garden grown entirely in the branches of one tree, by a cultivator who would not set foot on the poisoned ground. The tree has kept it for her.' },
  { id: 'hpBrokenBanner', regionId: 'fallenBattlefield', name: 'The Banner That Will Not Fall', kind: 'banner', bearing: E + 0.3, dist: 108, dao: 'strength',
    hint: 'East, past the last of the swords, one banner standing.',
    lore: 'Its army lost, its pole is cracked, its cloth is rags. It has been standing for a thousand years because nobody told it to lie down.' },
  { id: 'hpMillersWheel', regionId: 'willowmere', name: 'The Miller’s Silent Wheel', kind: 'stones', bearing: W - 0.4, dist: 96, dao: 'water',
    hint: 'Up the western brook, past where the willows end.',
    lore: 'A mill whose wheel goes round on some nights, and nobody has opened a gate for it. The miller is long dead. The flour it grinds is very fine, and nobody knows where it comes from.' },
  { id: 'hpDebtorsWell', regionId: 'redDust', name: 'The Debtors’ Well', kind: 'pool', bearing: E + 0.6, dist: 100, dao: 'karma',
    hint: 'East of the walls, where the city throws what it does not want.',
    lore: 'Coins thrown in to pay a debt that cannot be paid. The well is full to the brim with them, and none of the debts are settled.' },
  { id: 'hpFirstStep', regionId: 'kunlun', name: 'The First Step', kind: 'splitStone', bearing: N - 0.15, dist: 106, dao: 'heaven',
    hint: 'North, the highest ledge of the ruins, toward the sky.',
    lore: 'A footprint in the rock, facing up. Whoever made it took the next step somewhere else entirely.' },
  { id: 'hpBuriedCaravan', regionId: 'mirageSands', name: 'The Caravan That Arrived', kind: 'ruin', bearing: W + 0.3, dist: 104, dao: 'sand',
    hint: 'West, under the dune that never moves.',
    lore: 'Twelve camels and their drivers, buried standing, every face turned to the oasis. They arrived. The sand did not let them go in.' },
  { id: 'hpTurtleIsle', regionId: 'thousandIsles', name: 'The Island That Breathes', kind: 'stones', bearing: E - 0.9, dist: 102, dao: 'water',
    hint: 'East, the smallest island, which is not always there.',
    lore: 'A small island that rises and falls, very slowly, with the tide and against it. The old fishermen bow to it.' },
  { id: 'hpLanternBridge', regionId: 'ghostlightFens', name: 'The Bridge of Lanterns', kind: 'ruin', bearing: W + 0.7, dist: 100, dao: 'illusion',
    hint: 'West, across the black water, following the lights.',
    lore: 'A bridge that ends in the middle of the fen. The lanterns on it are lit by nobody, and point the way to somewhere further than the bridge.' },
  { id: 'hpSkyWell', regionId: 'cloudpiercer', name: 'The Well Into the Sky', kind: 'pool', bearing: N + 0.3, dist: 108, dao: 'lightning',
    hint: 'North, on the saddle, where the clouds are below you.',
    lore: 'A well cut straight down through the peak. Look in, and there is sky at the bottom.' },
  { id: 'hpWatchersPlatform', regionId: 'southernWilds', name: 'The Watcher’s Platform', kind: 'oldTree', bearing: E + 0.5, dist: 104, dao: 'beastTaming',
    hint: 'East, the oldest tree the hunters will not cut.',
    lore: 'A platform high in a tree, with a stool, a bow and a book of every beast that passed below, in one hand, over sixty years.' },
];

export const HIDDEN_PLACE_BY_ID: Record<string, HiddenPlaceDef> = Object.fromEntries(HIDDEN_PLACES.map((p) => [p.id, p]));
