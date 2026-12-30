import type { BaseElement } from './types';
import { daoFruitFor } from './daos';
import { hallRewardUnit } from './sectHalls';

/**
 * Heaven's Calamity (roadmap stage 44, release 3): one great foe a week that every signed-in player
 * fights together, with one shared vitality. Unlike the world boss, whose other cultivators are the
 * game's own, the others here are real players. Web only.
 *
 * Players of every realm strike the same foe, so a strike is measured against its form at the
 * striker's own realm: a strike counts the share of that form's vitality it takes, in hundredths
 * (points), as the world boss's assault does. The numbers the server decides are in
 * supabase/migrations/021_heaven_calamity.sql: change both together.
 *
 * It stays the whole week (040_calamity_lasts_the_week.sql, 2026-12-06): emptying its vitality wins
 * the week, and everyone may go on striking for their own share until Monday. Its vitality is what
 * every player dealt last week and a quarter more (a tenth more after a week it stood), so it falls
 * only when the world does better than its last week, however many players there are.
 */

export type CalamityForm = 'stormSerpent' | 'jadeColossus' | 'blackSunCrow' | 'hungeringAbyss' | 'thousandArms' | 'sealedEmpress';

export interface CalamityFormDef {
  id: CalamityForm;
  name: string;
  icon: string;
  element: BaseElement;
  habit: 'venomTide' | 'stoneShell' | 'lastStand';
  says: string;
}

/** The six forms, in the order the weeks bring them (the ISO week number, mod 6). */
export const CALAMITY_FORMS: CalamityFormDef[] = [
  { id: 'stormSerpent', name: 'The Nine-Coil Storm Serpent', icon: '🐍', element: 'water', habit: 'venomTide', says: 'It coils through the clouds over every realm at once, and its venom falls as rain.' },
  { id: 'jadeColossus', name: 'The Jade Colossus of the Fallen Gate', icon: '🗿', element: 'earth', habit: 'stoneShell', says: 'A gate-guardian whose gate is long gone. It still stands where heaven meets the world.' },
  { id: 'blackSunCrow', name: 'The Crow of the Black Sun', icon: '🌑', element: 'fire', habit: 'lastStand', says: 'It carries a dead sun in its beak. Wounded, it burns brightest.' },
  { id: 'hungeringAbyss', name: 'The Abyss That Hungers', icon: '🕳️', element: 'water', habit: 'venomTide', says: 'A mouth where the sky should be. What it swallows comes back as poison.' },
  { id: 'thousandArms', name: 'The Thousand-Armed Asura', icon: '👹', element: 'metal', habit: 'lastStand', says: 'Every arm was a cultivator who fell to it. It fights hardest at the end.' },
  { id: 'sealedEmpress', name: 'The Empress Who Was Sealed', icon: '❄️', element: 'wood', habit: 'stoneShell', says: 'Sealed in ice by the first sects. The ice is cracking, and she wears it as armour.' },
];
export const CALAMITY_BY_ID = Object.fromEntries(CALAMITY_FORMS.map((f) => [f.id, f])) as Record<CalamityForm, CalamityFormDef>;

/** Strikes a day for each player. */
export const CALAMITY_STRIKES_A_DAY = 3;
/** How long a strike lasts, at most, as the world boss's assault does. */
export const CALAMITY_STRIKE_SEC = 60;
/** The most one strike can count, in points: five times what a geared cultivator of the realm takes. */
export const CALAMITY_STRIKE_MAX = 10;
/** The most a week's points count toward a share. */
export const CALAMITY_POINTS_COUNTED = 30;

/**
 * A striker's share of a week, by their own realm: five hall gifts' price for turning up and one more
 * for every point (up to 30), all of it twice over and a Dao Fruit when the Calamity fell.
 */
export function calamityReward(realm: number, points: number, fell: boolean): { stones: number; itemId: string | null } {
  const counted = Math.max(0, Math.min(CALAMITY_POINTS_COUNTED, points));
  return { stones: Math.round(hallRewardUnit(realm) * (5 + counted) * (fell ? 2 : 1)), itemId: fell ? daoFruitFor(realm) : null };
}
