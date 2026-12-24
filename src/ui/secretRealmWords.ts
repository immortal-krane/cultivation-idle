// What the floors of a secret realm are, and what its lists can give, in words: shared by the website's Secret Realms
// (pages/WorldEventsPage.tsx) and the Steam world's page of them (steam/doorDelve.ts).
import { ITEMS } from '../data/items';
import type { FloorType } from '../data/secretRealms';

/** The names of what a list can give, each once, the first few. */
export function finds(list: { itemId: string }[], most = 5): string {
  const names = [...new Set(list.map((x) => ITEMS[x.itemId]?.name).filter(Boolean))] as string[];
  return names.length > most ? `${names.slice(0, most).join(', ')} and ${names.length - most} more` : names.join(', ');
}

/** Each kind of floor: its name, and what stands there. */
export const FLOOR_INFO: Record<FloorType, { icon: string; title: string; text: string }> = {
  beast: { icon: '🐾', title: 'Beast Lair', text: 'Something prowls this chamber, guarding bones and treasure.' },
  herbs: { icon: '🌿', title: 'Herb Garden', text: 'Spirit herbs grow thick between the stones, among the thorns.' },
  treasure: { icon: '💰', title: 'Treasure Chamber', text: 'An ancient vault. The dust has not been disturbed in centuries. Nor have the traps.' },
  spring: { icon: '⛲', title: 'Spirit Spring', text: 'A pool of pure qi, untouched by the realm’s dangers.' },
  stele: { icon: '🪨', title: 'Inheritance Stele', text: 'A stele pulses with the will of whoever sealed this realm. It will test you.' },
  rival: { icon: '⚔️', title: 'A Rival Within', text: 'Another cultivator has come this far, with a heavy bag.' },
  trap: { icon: '🗡️', title: 'A Trapped Passage', text: 'Something in this passage is waiting to kill whoever walks it.' },
  fork: { icon: '🔀', title: 'A Fork', text: 'The way splits in two. Each passage leads to a floor of its own, and you cannot see down either.' },
  guardian: { icon: '👑', title: 'The Guardian', text: 'The realm’s final guardian rises before its treasure.' },
};
