import type { RegionMapDef } from './map';
import { ELEMENT_COLOR, RANK, VALENCE } from './palette';
import type { MapPoint } from './worldMap';

/**
 * The Upper Lands: the fourteen regions above Nascent Soul, on a map of their own (the owner's
 * choice, 2026-10-18). They were hunting grounds on the Combat page and nowhere at all on the
 * world, so the world ended at Nascent Soul while the game went on to Dao Ancestor. Now the road
 * goes on: one road up the long stair of the Cloudpiercer Peaks (the Fallen Battlefield's, until the
 * peaks were painted), winding upward realm by realm to the last place.
 *
 * The same regions (data/highRealms.ts) hold the monsters; this is where they stand. The map is
 * drawn in code until it is painted. Nobody walks here in 3D yet: the walk is the mortal world's.
 *
 * What a region yields while you gather there is one of its band's herbs or ores, never the band's
 * rare drop: a native turns up about once a minute of gathering, and a Dao Fragment a minute would
 * make every hunt for one pointless.
 */

/** The realm the road up opens at: Spirit Severing. */
export const UPPER_OPENS = 5;

/** The one road between the two maps: the Fallen Battlefield below, the Sundered Monastery above. */
export const UPPER_GATE = { mortal: 'cloudpiercer', upper: 'sunderedMonastery' } as const;

function region(
  id: string,
  realmReq: number,
  danger: number,
  terrain: string,
  weather: string,
  natives: RegionMapDef['natives'],
  atmosphere: string,
  neighbours: string[],
): RegionMapDef {
  return { id, neighbours, terrain, danger, realmReq, travelDays: 8, heldBy: null, weather, natives, atmosphere };
}

export const UPPER_MAP: RegionMapDef[] = [
  region('sunderedMonastery', UPPER_OPENS, 4, 'A split mountain and its cloisters', 'Bells on the hour, from no tower', [{ itemId: 'purple_lingzhi', qty: 2 }], 'Half a monastery on either side of a crack you could lose a city in.', ['severedSky', 'ashenMeridian']),
  region('severedSky', 5, 4, 'Broken heights under an open wound in the sky', 'Things falling upward', [{ itemId: 'dragonvein_jade', qty: 2 }], 'You keep looking up. Everyone does, and everyone wishes they had not.', ['sunderedMonastery', 'voidMargin', 'cloudPrefecture', 'goldenWastes']),
  region('voidMargin', 6, 4, 'The blank edge of the world', 'None, which is worse', [{ itemId: 'starfall_iron', qty: 1 }], 'Your shadow takes a moment longer than it should to follow you.', ['severedSky', 'nineCauldronVault', 'cloudPrefecture']),
  region('nineCauldronVault', 7, 4, 'A sealed vault of furnaces still burning', 'Heat, and the smell of a pill that never finished', [{ itemId: 'bodhi_leaf', qty: 1 }], 'Nine fires and no one feeding them, and yet they have never gone out.', ['voidMargin', 'ascensionGate', 'cloudPrefecture', 'jadeCourt', 'mortalShore']),
  region('ascensionGate', 8, 5, 'The last crossing out of the mortal world', 'Lightning that has not decided whom it is for', [{ itemId: 'tribulation_lotus', qty: 1 }], 'The gate is open. The ones who failed to pass are still standing around it.', ['nineCauldronVault', 'mortalShore']),
  region('mortalShore', 9, 5, 'A shore of cloud where the ascended wash up', 'A tide of qi, in and out', [{ itemId: 'starlight_dew_grass', qty: 1 }], 'Everyone here arrived recently, and everyone pretends they did not.', ['ascensionGate', 'jadeCourt', 'nineCauldronVault', 'origin']),
  region('jadeCourt', 10, 5, 'Jade halls and the roads between offices', 'Fair, by decree', [{ itemId: 'immortal_peach_blossom', qty: 1 }], 'Every door has a seal on it, and every seal has a smaller official guarding it.', ['mortalShore', 'cloudPrefecture', 'origin', 'kingsHunt', 'nineCauldronVault']),
  region('cloudPrefecture', 11, 5, 'Nine counties of farmed cloud', 'Rain on schedule, and taxed', [{ itemId: 'purple_lingzhi', qty: 3 }], 'The fields are tended by things that were never mortal and do not look up.', ['jadeCourt', 'goldenWastes', 'nineCauldronVault', 'voidMargin', 'severedSky', 'kingsHunt']),
  region('goldenWastes', 12, 5, 'Gold glass to the horizon', 'Glare', [{ itemId: 'sky_mending_stone', qty: 1 }], 'The ground remembers every duel fought on it and shows you some of them.', ['cloudPrefecture', 'ashenMeridian', 'kingsHunt', 'throneOfAges', 'severedSky']),
  region('ashenMeridian', 13, 5, 'The scorched channel of a dead dragon vein', 'Ash that falls the wrong way', [{ itemId: 'starfall_iron', qty: 2 }], 'The qi still runs here, the way a river runs after it has forgotten the sea.', ['goldenWastes', 'throneOfAges', 'sunderedMonastery']),
  region('throneOfAges', 14, 5, 'Domains of Immortal Kings, a sky apiece', 'Whatever the king of it prefers', [{ itemId: 'star_marrow', qty: 1 }], 'You cross from one sky into the next and the law changes under your feet.', ['ashenMeridian', 'kingsHunt', 'goldenWastes', 'origin']),
  region('kingsHunt', 15, 5, 'A sky set aside for sport', 'Clear, so the quarry can be seen', [{ itemId: 'tribulation_lotus', qty: 2 }], 'You are being watched by the hunt, and you have not decided whether you are a guest.', ['throneOfAges', 'origin', 'cloudPrefecture', 'goldenWastes', 'jadeCourt']),
  region('origin', 16, 5, 'Where the Dao is thin enough to see through', 'Very little, very clearly', [{ itemId: 'star_marrow', qty: 2 }], 'There is nothing above this, and you can see that there is nothing above this.', ['kingsHunt', 'unspokenName', 'jadeCourt', 'throneOfAges', 'mortalShore']),
  region('unspokenName', 17, 5, 'The last place', 'It declines to have any', [{ itemId: 'sky_mending_stone', qty: 2 }], 'You could describe it, if anyone you told had stood here too.', ['origin']),
];

/** The Upper Lands' sects, each at its seat (data/sects.ts, UPPER_SECTS). */
const UPPER_SEATS: Record<string, string> = { severedSky: 'severedSky', voidMargin: 'marginShadow', nineCauldronVault: 'nineCauldron' };
for (const r of UPPER_MAP) r.heldBy = UPPER_SEATS[r.id] ?? null;

/**
 * Where each sits on the upper map, the same 1000 × 667 canvas as the mortal one. The road winds
 * back and forth up the scroll, so the higher the realm the higher on the page, and no road crosses
 * another. Measured on the owner's painting (art/world/upper-map.png, repainted 2026-10-31): each marker on
 * its own painted land, the kingdoms on their floating islands at the top, the gate city at the
 * foot of the Ascension Gate's stair.
 */
export const UPPER_POS: Record<string, MapPoint> = {
  sunderedMonastery: { x: 165, y: 478 },
  severedSky: { x: 345, y: 490 },
  voidMargin: { x: 490, y: 575 },
  nineCauldronVault: { x: 640, y: 520 },
  ascensionGate: { x: 855, y: 520 },
  mortalShore: { x: 895, y: 350 },
  jadeCourt: { x: 655, y: 255 },
  cloudPrefecture: { x: 485, y: 325 },
  goldenWastes: { x: 320, y: 240 },
  ashenMeridian: { x: 120, y: 330 },
  throneOfAges: { x: 158, y: 72 },
  kingsHunt: { x: 450, y: 140 },
  origin: { x: 657, y: 98 },
  unspokenName: { x: 865, y: 93 },
};

export const UPPER_LOOK: Record<string, { tint: string; land: string }> = {
  sunderedMonastery: { tint: RANK[2], land: 'Monastery' },
  severedSky: { tint: ELEMENT_COLOR.metal, land: 'Severed Sky' },
  voidMargin: { tint: VALENCE.neutral, land: 'Margin' },
  nineCauldronVault: { tint: ELEMENT_COLOR.fire, land: 'Vault' },
  ascensionGate: { tint: RANK[4], land: 'Gate' },
  mortalShore: { tint: ELEMENT_COLOR.water, land: 'Shore' },
  jadeCourt: { tint: ELEMENT_COLOR.wood, land: 'Court' },
  cloudPrefecture: { tint: ELEMENT_COLOR.ice, land: 'Prefecture' },
  goldenWastes: { tint: RANK[5], land: 'Wastes' },
  ashenMeridian: { tint: RANK[1], land: 'Meridian' },
  throneOfAges: { tint: RANK[5], land: 'Thrones' },
  kingsHunt: { tint: ELEMENT_COLOR.earth, land: 'Hunt' },
  origin: { tint: RANK[3], land: 'Origin' },
  unspokenName: { tint: VALENCE.neutral, land: 'Unspoken' },
};
