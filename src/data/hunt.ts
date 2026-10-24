/**
 * Hunting by hand (docs/SPEC.md (M19), M19.6): where each region's monsters roam, and how the fight
 * goes when you walk up to one. What a kill pays is the idle kill's (engine/systems/hunt.ts).
 *
 * Each region has two grounds, away from its town: a near one, where its lesser creatures roam,
 * and a far one, where the stronger do and where its king keeps its lair. Every monster of the
 * region is in one or the other, so everything you can hunt idle there you can hunt on foot.
 */

export interface HuntingGroundDef {
  id: string;
  regionId: string;
  name: string;
  /** What roams it, weakest first; the first are the commonest. */
  monsters: string[];
  /** The one that keeps its lair at the heart of the far ground, alone. */
  king?: string;
  /**
   * Roughly where: a compass bearing from the town (0 south, PI north) and a distance. The layout
   * finds open ground near it (world3d/wilds.ts).
   */
  bearing: number;
  dist: number;
}

const N = Math.PI;
const E = Math.PI / 2;
const W = -Math.PI / 2;

export const HUNTING_GROUNDS: HuntingGroundDef[] = [
  { id: 'lowerTerraces', regionId: 'azureFoothills', name: 'The Lower Terraces', monsters: ['spiritRabbit', 'greyWolf', 'greenSerpent'], bearing: E - 0.9, dist: 62 },
  { id: 'moonshadowRidge', regionId: 'azureFoothills', name: 'Moonshadow Ridge', monsters: ['ironbackBoar', 'rogueCultivator'], king: 'moonshadowWolfKing', bearing: W + 0.9, dist: 92 },
  { id: 'toadShallows', regionId: 'blackwindMarsh', name: 'The Toad Shallows', monsters: ['marshToad', 'blackwindPython'], bearing: W - 0.5, dist: 64 },
  { id: 'blackWater', regionId: 'blackwindMarsh', name: 'The Black Water', monsters: ['corpseSpider', 'bloodMoonDisciple'], king: 'blackwaterCrocKing', bearing: E + 0.9, dist: 92 },
  { id: 'scorpionFlats', regionId: 'emberWastes', name: 'The Scorpion Flats', monsters: ['emberScorpion', 'flameWisp'], bearing: 0.9, dist: 62 },
  { id: 'salamanderVents', regionId: 'emberWastes', name: 'The Salamander Vents', monsters: ['scorchGolem', 'ashenCultivator'], king: 'salamanderKing', bearing: -0.8, dist: 94 },
  { id: 'wolfPass', regionId: 'frostpeak', name: 'The Wolf Pass', monsters: ['frostWolf', 'thunderEagle'], bearing: -0.7, dist: 62 },
  { id: 'wyrmShelf', regionId: 'frostpeak', name: 'The Wyrm’s Shelf', monsters: ['iceWraith', 'yetiElder'], king: 'frostWyrm', bearing: N - 1.1, dist: 94 },
  { id: 'tideFlats', regionId: 'leviathanCoast', name: 'The Tide Flats', monsters: ['tideSerpent'], bearing: 1.9, dist: 64 },
  { id: 'drowningReach', regionId: 'leviathanCoast', name: 'The Drowning Reach', monsters: ['demonicElder'], king: 'abyssalLeviathan', bearing: N + 0.3, dist: 92 },
  { id: 'weepingHollow', regionId: 'soulValley', name: 'The Weeping Hollow', monsters: ['wailingGhost', 'soulMoth'], bearing: -0.9, dist: 60 },
  { id: 'emptyArmoury', regionId: 'soulValley', name: 'The Hall of Empty Armour', monsters: ['hollowArmor'], king: 'ghostKing', bearing: E + 1.1, dist: 94 },
  { id: 'frogPools', regionId: 'venomJungle', name: 'The Frog Pools', monsters: ['venomFrog', 'guCentipede'], bearing: 0.9, dist: 62 },
  { id: 'mothersNest', regionId: 'venomJungle', name: 'The Mother’s Nest', monsters: ['jungleShaman'], king: 'venomMother', bearing: W - 1.1, dist: 94 },
  { id: 'revenantLines', regionId: 'fallenBattlefield', name: 'The Revenant Lines', monsters: ['revenantSoldier', 'godbloodWraith'], bearing: -0.6, dist: 62 },
  { id: 'generalsMound', regionId: 'fallenBattlefield', name: 'The General’s Mound', monsters: ['fallenGeneral'], king: 'godCorpse', bearing: E - 0.5, dist: 96 },
  // The eight lands painted onto the big map (2026-10-23).
  { id: 'floodedPaddies', regionId: 'willowmere', name: 'The Flooded Paddies', monsters: ['paddyCrab', 'willowGoose', 'waterBuffalo'], bearing: E - 0.7, dist: 62 },
  { id: 'willowWeir', regionId: 'willowmere', name: 'The Willow Weir', monsters: ['walkingScarecrow'], king: 'goldenCarpKing', bearing: W + 0.8, dist: 92 },
  { id: 'caravanRoad', regionId: 'redDust', name: 'The Caravan Road', monsters: ['dustJackal', 'roadBandit', 'sandViper'], bearing: 0.5, dist: 64 },
  { id: 'tollFort', regionId: 'redDust', name: 'The Toll Fort', monsters: ['counterfeitImmortal', 'banditCaptain'], king: 'tollKing', bearing: W - 0.9, dist: 96 },
  { id: 'ramPastures', regionId: 'kunlun', name: 'The Ram Pastures', monsters: ['stonehornRam', 'ruinSentinel'], bearing: E + 0.6, dist: 62 },
  { id: 'brokenHalls', regionId: 'kunlun', name: 'The Broken Halls', monsters: ['highlandVulture', 'unquietDisciple'], king: 'brokenSwordPatriarch', bearing: N - 0.7, dist: 94 },
  { id: 'glassDunes', regionId: 'mirageSands', name: 'The Glass Dunes', monsters: ['glassScorpion', 'mirageFox'], bearing: -0.6, dist: 62 },
  { id: 'buriedCourt', regionId: 'mirageSands', name: 'The Buried Court', monsters: ['duneWurm', 'tombGuardian'], king: 'sandQueen', bearing: E + 0.9, dist: 96 },
  { id: 'coralShallows', regionId: 'thousandIsles', name: 'The Coral Shallows', monsters: ['coralCrab', 'reefShark'], bearing: W + 0.4, dist: 62 },
  { id: 'pirateCove', regionId: 'thousandIsles', name: 'The Pirate Cove', monsters: ['pearlDiver', 'islePirate'], king: 'isleTurtle', bearing: 1.2, dist: 92 },
  { id: 'drownedShrines', regionId: 'ghostlightFens', name: 'The Drowned Shrines', monsters: ['fenLight', 'mireLeech', 'bogCorpse'], bearing: E - 0.4, dist: 64 },
  { id: 'bridesCauseway', regionId: 'ghostlightFens', name: 'The Bride’s Causeway', monsters: ['paleBride'], king: 'lanternKeeper', bearing: W - 0.6, dist: 94 },
  { id: 'cloudLedges', regionId: 'cloudpiercer', name: 'The Cloud-Sea Ledges', monsters: ['cloudCrane', 'snowLeopard'], bearing: W + 0.6, dist: 62 },
  { id: 'longStair', regionId: 'cloudpiercer', name: 'The Long Stair', monsters: ['failedAscendant', 'cliffApe'], king: 'stairGatekeeper', bearing: E + 1.0, dist: 96 },
  { id: 'huntersTrails', regionId: 'southernWilds', name: 'The Hunters’ Trails', monsters: ['ancientTusker', 'canopyWeaver', 'shadowTiger'], bearing: -0.8, dist: 64 },
  { id: 'giantsHollow', regionId: 'southernWilds', name: 'The Giants’ Hollow', monsters: ['walkingElder'], king: 'whiteStag', bearing: N + 0.6, dist: 96 },
];

export const HUNTING_GROUND_BY_ID: Record<string, HuntingGroundDef> = Object.fromEntries(HUNTING_GROUNDS.map((g) => [g.id, g]));

/** How wide a ground is: its creatures roam inside this. */
export const GROUND_RADIUS = 20;
/** How many roam a ground at once. */
export const GROUND_HERD = 4;
/** Seconds before something new wanders into a ground after a kill, and before a king returns. */
export const HERD_RETURN_SEC = 25;
export const KING_RETURN_SEC = 300;

/** Creatures that run from you rather than at you, until you hit them. */
export const SKITTISH = new Set(['spiritRabbit', 'marshToad', 'soulMoth', 'venomFrog']);

/**
 * The fight, by hand. A strike is as strong, over a minute, as the idle fight's: faster, and
 * lighter each, in proportion. A burst of qi is a heavy blow on a short wait, paid for in qi.
 */
export const STRIKE_SEC = 0.6;
export const BURST = { mult: 2.5, cooldownSec: 5, qiPct: 15 } as const;
/** How near a monster must be to hit or be hit, in metres. */
export const STRIKE_REACH = 2.8;
export const FOE_REACH = 2.3;
/** How long a monster winds up before its blow lands: step out of reach in time and it misses. */
export const FOE_WINDUP_SEC = 0.55;
/** How near before a monster that is not skittish comes for you. */
export const AGGRO_RADIUS = 10;
