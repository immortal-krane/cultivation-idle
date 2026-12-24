import { MONSTERS } from '../data/combat';
import { DUNGEON_BY_ID } from '../data/dungeons';
import { ITEMS } from '../data/items';
import type { MissionState } from '../engine/state';
import { fmt } from './format';

/** What a sect mission asks, in one line: the Sects page's, and the Steam world's mission page (steam/doorSect.ts). */
export function missionLabel(m: MissionState): string {
  switch (m.type) {
    case 'hunt':
      return `Slay ${m.qty} ${MONSTERS[m.target]?.name}`;
    case 'gather':
      return `Gather ${m.qty} ${ITEMS[m.target]?.name}`;
    case 'deliver':
      return `Deliver ${m.qty} ${ITEMS[m.target]?.name} (any grade)`;
    case 'cultivate':
      return `Cultivate ${fmt(m.qty)} qi`;
    case 'dungeon':
      return `Clear the ${DUNGEON_BY_ID[m.target]?.name}`;
  }
}
