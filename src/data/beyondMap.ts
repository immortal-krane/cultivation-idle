import { MONSTERS, REGIONS } from './combat';
import { MAP_HEIGHT, MAP_WIDTH, type MapPoint } from './worldMap';

/**
 * The realms past Dao Ancestor on a chart of their own (roadmap stage 47, the owner's choice of
 * 2026-11-17: the owner paints it). Every hunting ground from Dao Sovereign to True Eternity was on
 * no map at all, only in the Combat list. The prompt (scripts/art-prompts.test.ts) asks for each
 * place at the spot below; the painting ships only once these spots have been measured onto it
 * (src/data/beyondMapChart.json, scripts/build-art.mjs), and until then the hunting grounds stay
 * in Combat, as the world below's did before its map was painted.
 */

/** The first realm the chart covers: the hunting grounds past Dao Ancestor. */
export const BEYOND_FROM = 18;

/** The lowest realm a hunting ground's beasts belong to. */
const floorOf = (regionId: string) => Math.min(...REGIONS.find((r) => r.id === regionId)!.monsters.map((m) => MONSTERS[m]?.realm ?? Infinity));

/** Every hunting ground past Dao Ancestor, in the order the climb reaches them. */
export const BEYOND_REGIONS: string[] = REGIONS.filter((r) => floorOf(r.id) >= BEYOND_FROM)
  .map((r) => r.id)
  .sort((a, b) => floorOf(a) - floorOf(b));

/**
 * Where each sits: a road that climbs from the bottom left, winding back and forth across the
 * chart, to the top, where the last of them stand nearest the edge of everything. Six to a row,
 * on the same 1000 × 667 canvas as the other maps.
 */
const COLUMNS = 6;
const ROWS = Math.ceil(BEYOND_REGIONS.length / COLUMNS);
export const BEYOND_POS: Record<string, MapPoint> = Object.fromEntries(
  BEYOND_REGIONS.map((id, i) => {
    const row = Math.floor(i / COLUMNS);
    const col = i % COLUMNS;
    const across = row % 2 === 0 ? col : COLUMNS - 1 - col;
    const x = Math.round(MAP_WIDTH * (0.1 + (0.8 * across) / (COLUMNS - 1)));
    const y = Math.round(MAP_HEIGHT * (0.88 - (0.76 * row) / Math.max(1, ROWS - 1)));
    return [id, { x, y }];
  }),
);
