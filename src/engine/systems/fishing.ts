import { BAIT_BY_ID, FISH_BY_ID, LIKED_MULT, POND_BREED_SEC, POND_FISHING_HALF, POND_MAX, POND_PER_SPRING, SPIRIT_CHANCE, WATER_BY_ID } from '../../data/fishing';
import { skillLevel } from './skills';
import { ITEMS } from '../../data/items';
import { BLESSED_FISH_MULT } from '../../data/steamCrafts';
import type { SkillActionDef } from '../../data/types';
import { chance } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { roomLevel } from './abode';
import { holdsBlessing } from './blessing';
import { addItem, itemCount, removeItem } from './inventory';

/**
 * Fishing (roadmap stage 58, Release 4, data/fishing.ts): a cast is one water with one bait. The
 * water's spirit fish bites now and then, four times as often on the bait it likes; otherwise its
 * common fish, two at a time on its own bait. What each water and bait has given is kept in the fish
 * book, which is how the cards say what bites there. The pond in the Spirit Spring room breeds a pair.
 */

export function fishingState(state: GameState) {
  return (state.fishing ??= { book: {}, pond: null });
}

/** The chance of a spirit fish on a cast at this water with this bait. */
export function spiritChance(water: string, bait: string): number {
  const w = WATER_BY_ID[water];
  if (!w) return 0;
  return Math.min(0.5, SPIRIT_CHANCE * (w.fish[1].likes === bait ? LIKED_MULT : 1));
}

/** The catch of one cast, into the bag and the fish book. `double` is the craft's own double haul. */
export function catchFish(g: GameContext, def: SkillActionDef, double: boolean): string | null {
  const s = g.state;
  const cast = def.fishing;
  const w = cast ? WATER_BY_ID[cast.water] : undefined;
  if (!cast || !w) return null;
  const spirit = chance(s.rng, spiritChance(cast.water, cast.bait) * (holdsBlessing(s, 'fishing') ? BLESSED_FISH_MULT : 1));
  const fish = spirit ? w.fish[1] : w.fish[0];
  const qty = (spirit ? 1 : fish.likes === cast.bait ? 2 : 1) * (double ? 2 : 1) * (BAIT_BY_ID[cast.bait]?.haul ?? 1);
  addItem(s, fish.id, qty);
  addStat(s, spirit ? 'spiritFishCaught' : 'fishCaught', qty);
  addStat(s, `caught_${fish.id}`, qty);
  const book = fishingState(s).book;
  const seen = (book[def.id] ??= []);
  if (!seen.includes(fish.id)) {
    seen.push(fish.id);
    g.log(spirit ? `🎣 A spirit fish takes the ${ITEMS[cast.bait].name} at ${w.name}: ${fish.name}!` : `🎣 A ${fish.name} takes the ${ITEMS[cast.bait].name} at ${w.name}.`, spirit ? 'find' : 'info');
  } else if (spirit) {
    g.log(`🎣 ${fish.name}!`, 'find');
  }
  return fish.id;
}

/** What the fish book says has bitten at this water with this bait. */
export const caughtHere = (state: GameState, actionId: string): string[] => state.fishing?.book[actionId] ?? [];

// ── The pond ──

export const pondOpen = (state: GameState) => roomLevel(state, 'spiritSpring') > 0;

/** Why a pair of this fish cannot go into the pond now, or null. */
export function pondBlocker(state: GameState, fishId: string): string | null {
  if (!pondOpen(state)) return 'The pond is in the Spirit Spring room. Build it first.';
  if (fishingState(state).pond) return 'The pond holds one kind at a time.';
  if (!FISH_BY_ID[fishId]?.spirit) return 'Only spirit fish breed in the pond.';
  if (itemCount(state, fishId) < 2) return 'It takes a pair.';
  return null;
}

export function stockPond(g: GameContext, fishId: string): boolean {
  const s = g.state;
  if (pondBlocker(s, fishId)) return false;
  removeItem(s, fishId, 2);
  fishingState(s).pond = { fishId, count: 2, lastSec: s.time.worldSec };
  g.log(`You let two ${FISH_BY_ID[fishId].name} into the pond.`, 'info');
  g.invalidate();
  return true;
}

/** How many fish the pond holds: wider with each Spirit Spring level. */
export function pondMax(state: GameState): number {
  return POND_MAX + POND_PER_SPRING * Math.max(0, roomLevel(state, 'spiritSpring') - 1);
}

/** How long a brood takes: shorter for a skilled angler. */
export function pondBreedSec(state: GameState): number {
  return POND_BREED_SEC / (1 + skillLevel(state, 'fishing') / POND_FISHING_HALF);
}

/** The young the next brood brings: one for every pair in the pond. */
export function pondBrood(count: number): number {
  return Math.max(1, Math.floor(count / 2));
}

/** Every pair breeds one more each brood, up to the pond's fill. */
export function tickPond(g: GameContext): void {
  const s = g.state;
  const pond = s.fishing?.pond;
  if (!pond) return;
  const every = pondBreedSec(s);
  const max = pondMax(s);
  const n = Math.floor((s.time.worldSec - pond.lastSec) / every);
  if (n <= 0) return;
  pond.lastSec += n * every;
  // A long time away fills it whole; the loop is short because each brood grows the pond by half.
  for (let i = 0; i < n && pond.count < max; i++) pond.count = Math.min(max, pond.count + pondBrood(pond.count));
}

/** Takes every fish out of the pond (all but a pair, to keep it breeding, when `keepPair`). */
export function emptyPond(g: GameContext, keepPair: boolean): number {
  const s = g.state;
  const pond = s.fishing?.pond;
  if (!pond) return 0;
  const take = keepPair ? Math.max(0, pond.count - 2) : pond.count;
  if (take <= 0) return 0;
  addItem(s, pond.fishId, take);
  if (keepPair) pond.count -= take;
  else fishingState(s).pond = null;
  g.invalidate();
  return take;
}
