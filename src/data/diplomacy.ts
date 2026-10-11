import type { Alignment } from './sects';

/**
 * Your sect and the six old sects: regard, alliances and declared wars (Roadmap stage 3, a
 * player's suggestion; docs/SPEC.md, "Alliances and wars"). Each old sect holds a regard for your
 * sect, from -100 to 100, that drifts toward where its nature and yours put it and is moved by
 * what you do: gifts, envoys, raids, war.
 *
 * An ally does not raid you and stands at your gate when somebody else does. An alliance across
 * alignments drifts apart unless it is tended. War brings more raids from the enemy, and lets you
 * strike back at them for their treasures; win enough and they sue for peace.
 */

/** Where an old sect's regard settles of itself: its alignment against yours, and your karma. */
export function baseRegard(theirs: Alignment, yours: Alignment, karma: number): number {
  let r = 0;
  if (theirs === yours) r += 20;
  else if ((theirs === 'righteous' && yours === 'demonic') || (theirs === 'demonic' && yours === 'righteous')) r -= 30;
  const k = Math.max(-20, Math.min(20, karma / 10));
  if (theirs === 'righteous') r += k;
  else if (theirs === 'demonic') r -= k;
  return Math.round(r);
}

/** How far regard moves back toward where it settles, each day. */
export const REGARD_DRIFT = 0.5;

export const REGARD_LABELS: { min: number; name: string }[] = [
  { min: -100, name: 'Sworn enemies' },
  { min: -60, name: 'Hostile' },
  { min: -20, name: 'Wary' },
  { min: 20, name: 'Cordial' },
  { min: 60, name: 'Friendly' },
];
export function regardLabel(regard: number): string {
  let name = REGARD_LABELS[0].name;
  for (const l of REGARD_LABELS) if (regard >= l.min) name = l.name;
  return name;
}

/** A gift: once a day to each sect, its price rising with your sect's standing. */
export function giftCost(tierIndex: number): number {
  return 3000 * (1 + tierIndex) * (1 + tierIndex);
}
export const GIFT_REGARD = 6;

/** An envoy (a disciple's errand to the sect's own region): what it is worth when they come back. */
export const ENVOY_DAYS = 3;
export const ENVOY_REGARD = 10;

/** Regard an alliance needs, the regard it lapses below, and how many you can hold. */
export const ALLY_AT = 60;
export const ALLY_LAPSE = 30;
export const MAX_ALLIES = 2;
/** What each ally adds to your gate when somebody else raids it, as a share of the raid's power. */
export const ALLY_HELP = 0.15;

/** Declaring war: their regard falls at least this far. */
export const WAR_REGARD = -40;
/** At war, raids come this much more often, and are this likely to be the enemy's. */
export const WAR_RAID_INTERVAL = 0.75;
export const WAR_RAID_SHARE = 0.6;
/** Days between strikes at an enemy, and the wins that make them sue for peace. */
export const STRIKE_DAYS = 3;
export const WINS_FOR_PEACE = 3;
/** What an old sect fields against a strike: a fortified sect is worth a great vein. */
export const SECT_DEFENCE_GRADE = 4;
/** What making peace yourself costs, by your sect's standing; and where it leaves their regard. */
export function reparations(tierIndex: number): number {
  return 20000 * (1 + tierIndex);
}
export const PEACE_REGARD = -30;
/** Where a beaten enemy's regard is left when they sue for peace, and what they pay. */
export const SUED_REGARD = -20;
export const TRIBUTE_PER_RAID_POWER = 30;
