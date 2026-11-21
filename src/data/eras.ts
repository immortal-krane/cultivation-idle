import type { SkillId } from './types';

// Eras (players, 2026-11-21): the long weather of the world, over years rather than months. The world
// had seasons (a year is 24 real hours) and, apart from them, the universe's epochs (data/universe.ts,
// shaped by your own hand at Dao Ancestor); nothing between. An era lasts ERA_YEARS years of the
// world's calendar and the four turn in order, the same for everyone with the same world clock. Each
// leans on qi and on what the land gives up, and each is read from the world clock at the moment of
// the gain, so time away crosses an era's end exactly as time here does.

export type EraId = 'risingQi' | 'ironVeins' | 'withering' | 'thunder';

export interface EraDef {
  id: EraId;
  name: string;
  icon: string;
  /** Added to cultivation's bonuses while it lasts. */
  cultivationPct: number;
  /** Added to the chance of a double haul, by gathering skill. */
  gather: Partial<Record<SkillId, number>>;
  says: string;
}

export const ERA_YEARS = 3;

export const ERAS: EraDef[] = [
  { id: 'risingQi', name: 'Era of Rising Qi', icon: '🌅', cultivationPct: 8, gather: { herbGathering: 10 }, says: 'Heaven and earth breathe out. Qi comes easier, and herbs grow thick.' },
  { id: 'ironVeins', name: 'Era of Iron Veins', icon: '⛏️', cultivationPct: 0, gather: { mining: 20 }, says: 'The mountains open their veins: ore comes up doubled more often.' },
  { id: 'withering', name: 'Era of Withering', icon: '🍂', cultivationPct: -5, gather: { herbGathering: -10, woodcutting: 15 }, says: 'Qi thins and herbs wither; the dead forests are easy to cut.' },
  { id: 'thunder', name: 'Era of Thunder', icon: '⛈️', cultivationPct: 5, gather: { woodcutting: 5, mining: 5 }, says: 'Storms walk the sky. Qi stirs a little faster, and the struck ground gives a little more.' },
];

export const ERA_BY_ID = Object.fromEntries(ERAS.map((e) => [e.id, e])) as Record<EraId, EraDef>;
