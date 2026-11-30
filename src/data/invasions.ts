import { MONSTERS, REGIONS } from './combat';

/**
 * Invasions: a beast tide or a demon incursion at a town's gates, now and then (the owner's choice,
 * 2026-10-18; players asked for monster and demon invasions). Fought on the Combat page as a line
 * of the region's own creatures, one after another with no rest between, ending in the one leading
 * them. Hold the town and it pays; leave it and it falls, and its stalls and its hall stay shut
 * until the town is retaken.
 *
 * Real hours, as the secret realms are, so an invasion is something that happens while you are
 * playing or comes to you when you return, not a calendar of in-game days that rushes by unseen.
 */

/** The first comes an hour or three after it can, then one every eight to fourteen hours. */
export const INVASION_FIRST_H: [number, number] = [1, 3];
export const INVASION_EVERY_H: [number, number] = [8, 14];
/** Seen gathering in a land a road away this long before it reaches the gates (roadmap stage 57). */
export const INVASION_GATHERS_H = 2;
/** How long the invaders stay at the gates before the town falls. */
export const INVASION_LASTS_H = 3;
/** How long a fallen town stays shut before it is retaken. */
export const FALLEN_H = 12;
/** Vitality you need to step out and meet them, as for a dungeon. */
export const INVASION_MIN_HP = 0.5;
/** What holding the town pays, in what the whole line of invaders would have dropped as kills. */
export const INVASION_PURSE = 3;
/** The invaders stand this many deep before their leader. */
export const INVASION_WAVES = 6;

export type InvasionKind = 'beasts' | 'demons';

export const INVASION_KINDS: Record<InvasionKind, { name: string; icon: string; arrive: string; held: string; fell: string }> = {
  beasts: {
    name: 'A beast tide',
    icon: '🐺',
    arrive: 'The beasts of {region} have come down on {town} in a tide.',
    held: 'The tide breaks on you and runs back into {region}. {town} is held.',
    fell: 'Nobody met the tide. {town} has fallen to the beasts of {region}.',
  },
  demons: {
    name: 'A demon incursion',
    icon: '👹',
    arrive: 'Demonic cultivators and what they have raised are at the gates of {town}.',
    held: 'The incursion is broken at the gate. {town} is held.',
    fell: 'Nobody stood at the gate. {town} has fallen to the incursion.',
  },
};

/**
 * The line that marches on a region's town: the strongest of its ordinary creatures, weakest first,
 * and whatever leads them (its boss, or else its strongest) last.
 */
export function invasionForce(regionId: string): string[] {
  const region = REGIONS.find((r) => r.id === regionId);
  if (!region) return [];
  const mons = region.monsters.map((id) => MONSTERS[id]).filter(Boolean);
  const rank = (m: (typeof mons)[number]) => m.realm * 100 + m.stage;
  const ordinary = mons.filter((m) => !m.boss).sort((a, b) => rank(a) - rank(b));
  const boss = mons.filter((m) => m.boss).sort((a, b) => rank(b) - rank(a))[0] ?? ordinary[ordinary.length - 1];
  if (!boss) return [];
  const line = ordinary.filter((m) => m.id !== boss.id).slice(-INVASION_WAVES);
  // A region with few kinds of creature sends its strongest again until the line is full.
  const kinds = [...line];
  for (let i = 0; line.length < INVASION_WAVES && kinds.length; i++) line.push(kinds[kinds.length - 1 - (i % kinds.length)]);
  return [...line.map((m) => m.id), boss.id];
}

/** What holding the town pays in spirit stones. */
export function invasionPurse(force: string[]): number {
  const worth = force.reduce((sum, id) => {
    const m = MONSTERS[id];
    return sum + (m ? (m.spiritStones[0] + m.spiritStones[1]) / 2 : 0);
  }, 0);
  return Math.round(worth * INVASION_PURSE);
}
