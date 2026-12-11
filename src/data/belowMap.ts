import type { RegionMapDef } from './map';
import { ELEMENT_COLOR, RANK, VALENCE } from './palette';
import { BELOW_GATE_REGION, BELOW_OPENS } from './worldBelow';
import type { MapLandmark, MapPoint } from './worldMap';

/**
 * The world below on a map of its own (the owner's painting, art/world/below-map.png, 2026-10-31):
 * the eight regions of data/worldBelow.ts as places to go, as the Upper Lands' became when theirs
 * was painted. The road down is the Ghost Gate under the Blackwind Marsh, and it winds from the
 * gate at the top of the painting, where a little grey daylight still comes down, to the abyss at
 * the bottom. The same ids as the hunting grounds hold the creatures; this is where they stand.
 * Nobody walks here in 3D: the walk is the mortal world's.
 */

/** The one road between the mortal world and the world below. */
export const BELOW_GATE = { mortal: BELOW_GATE_REGION, below: 'ghostGateHollow' } as const;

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
  return { id, neighbours, terrain, danger, realmReq, travelDays: 6, heldBy: null, weather, natives, atmosphere };
}

export const BELOW_MAP: RegionMapDef[] = [
  region('ghostGateHollow', BELOW_OPENS, 3, 'A hollow of roots and stone, and the gate at its bottom', 'A drip from the marsh above, forever', [{ itemId: 'moonshadow_grass', qty: 3 }, { itemId: 'nether_essence', qty: 1 }], 'The dead stand in line without a sound. Every so often one of them looks back at the light.', ['yellowSprings', 'boneThroneWastes']),
  region('yellowSprings', 4, 3, 'Still yellow pools under weeping willows', 'Warm, and smelling of old paper', [{ itemId: 'soul_calming_orchid', qty: 2 }, { itemId: 'nether_essence', qty: 1 }], 'Nobody drinks while you are watching. They wait, very patiently, for you to go.', ['ghostGateHollow', 'naiheBridge', 'bloodPool']),
  region('naiheBridge', 5, 4, 'A long stone bridge over a river of blood', 'A wind off the river that is never quite warm', [{ itemId: 'blood_jade_ginseng', qty: 1 }, { itemId: 'nether_essence', qty: 2 }], 'On the far side an old woman ladles soup, and asks nobody whether they want it.', ['yellowSprings', 'lanternForest', 'bloodPool']),
  region('lanternForest', 6, 4, 'Black trees hung with paper lanterns', 'Still air, and the lanterns swaying anyway', [{ itemId: 'purple_lingzhi', qty: 2 }, { itemId: 'nether_essence', qty: 2 }], 'Every lantern was lit for someone. Some of them are still being looked for.', ['naiheBridge', 'bloodPool', 'demonAncestorAbyss']),
  region('bloodPool', 7, 5, 'A steaming crimson pool ringed with rocks', 'Heat, and a red mist that sticks', [{ itemId: 'dragon_blood_grass', qty: 2 }, { itemId: 'nether_essence', qty: 2 }], 'Demons bathe here to grow stronger. They do not like company, and they like a meal.', ['lanternForest', 'boneThroneWastes', 'yellowSprings', 'naiheBridge', 'ninefoldPalace', 'demonAncestorAbyss']),
  region('boneThroneWastes', 8, 5, 'A plain of bones, a throne of them, and a black-and-white pool', 'Dry, and quiet in a way bones are', [{ itemId: 'bodhi_leaf', qty: 1 }, { itemId: 'nether_essence', qty: 3 }], 'The throne is empty. Whatever sat in it left the bones of everything it ate.', ['bloodPool', 'ninefoldPalace', 'ghostGateHollow']),
  region('ninefoldPalace', 9, 5, 'Nine courts of judgement in black and cinnabar', 'Incense, and the scratch of brushes', [{ itemId: 'starlight_dew_grass', qty: 1 }, { itemId: 'nether_essence', qty: 3 }], 'The clerks look up as you pass and find you in their ledgers. They make a note.', ['boneThroneWastes', 'demonAncestorAbyss', 'bloodPool']),
  region('demonAncestorAbyss', 10, 5, 'A chasm under a seal of chains and runes', 'A breath from below, slow and warm', [{ itemId: 'tribulation_lotus', qty: 1 }, { itemId: 'nether_essence', qty: 4 }], 'The seal hums under your feet. Something beneath it is listening to you walk.', ['ninefoldPalace', 'bloodPool', 'lanternForest']),
];

/**
 * Where each sits on the painting, on the same 1000 × 667 canvas as the other two maps: each on
 * its own painted place, the road winding down and back without crossing itself.
 */
export const BELOW_POS: Record<string, MapPoint> = {
  ghostGateHollow: { x: 175, y: 98 }, // before the black gate, where the queue begins
  yellowSprings: { x: 430, y: 145 }, // among the yellow pools
  naiheBridge: { x: 700, y: 112 }, // at the near end of the bridge
  lanternForest: { x: 850, y: 255 }, // under the lanterns
  bloodPool: { x: 570, y: 325 }, // on the rim of the pool
  boneThroneWastes: { x: 215, y: 300 }, // between the throne and the pool
  ninefoldPalace: { x: 330, y: 520 }, // in the court of the scales
  demonAncestorAbyss: { x: 700, y: 560 }, // on the ring of the seal
};

export const BELOW_LOOK: Record<string, { tint: string; land: string }> = {
  ghostGateHollow: { tint: RANK[1], land: 'Gate' },
  yellowSprings: { tint: ELEMENT_COLOR.earth, land: 'Springs' },
  naiheBridge: { tint: ELEMENT_COLOR.fire, land: 'Bridge' },
  lanternForest: { tint: ELEMENT_COLOR.wood, land: 'Forest' },
  bloodPool: { tint: ELEMENT_COLOR.fire, land: 'Pool' },
  boneThroneWastes: { tint: VALENCE.neutral, land: 'Wastes' },
  ninefoldPalace: { tint: RANK[4], land: 'Palace' },
  demonAncestorAbyss: { tint: RANK[5], land: 'Abyss' },
};

/** The world below's own names: the roots always, the rest closer. */
export const BELOW_LANDMARKS: MapLandmark[] = [
  { name: 'The Roots of the World', x: 330, y: 26, kind: 'major' },
  { name: 'The River of Blood', x: 805, y: 175, kind: 'minor' },
  { name: 'The Chains of the Seal', x: 915, y: 440, kind: 'minor' },
];
