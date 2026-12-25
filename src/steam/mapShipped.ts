// Where the places lie that the owner has said yes to: this is all the game's engine knows of where anything new is.
// Written by `node scripts/ship-map.mjs` from shared/world and what ships in spots/shipped.ts. Do not edit it.
import type { PlaceFact } from './mapFacts';

export const SHIPPED_FACTS: Record<string, PlaceFact> = {
  "willowmere:gooseDroverAtNight": {"at":[-2400,-250],"up":8,"reach":12,"kind":"cart","zoom":2,"never":true,"by":["hour","weather"],"out":{"paddyford":[-1045,-1749],"millrace":[-1413,-944],"dykeEnd":[-1988,-215],"goosewater":[-2041,-2070]},"who":{"drover":[-2406,-256],"road":[-2401,-259],"white":[-2406,-252]}},
  "willowmere:tipsyHeron": {"at":[-1520,-400],"up":4,"reach":29,"kind":"shop","zoom":1,"plain":true,"mouth":[-1521,-383],"who":{"ying":[-1525,-394],"xia":[-1526,-395],"qiu":[-1525,-395],"storyteller":[-1529,-391],"plumTree":[-1514,-396]}},
  "willowmere:willowStaffHall": {"at":[-960,-1110],"up":5,"reach":37,"kind":"sect","zoom":1,"plain":true},
};
