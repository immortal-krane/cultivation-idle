import { an } from '../numText';
import { ARRAY_HOLD_PER_LEVEL, companionSlotsFor, HOLD_CEILING, ROOM_BY_ID, workerSlotsFor, type RoomId } from '../../data/abode';
import { BEAST_SPECIES, SPECIES_BY_EGG } from '../../data/beasts';
import { ITEMS } from '../../data/items';
import { PUPPET_BY_ITEM } from '../../data/puppets';
import { DAY_REAL_SEC } from '../../data/time';
import type { GameState } from '../state';
import { holdChance, roomLevel } from './abode';
import { calendar } from './time';
import { secUntilSeasonTurns } from './seasonNow';

// What a room's next level opens, said against what the player has waiting for it (the Foundations
// audit, 8 Dec 2026): "Next level: a second incubator. Your Jade Moon Rabbit egg is waiting." The
// rooms' bonuses are already listed level by level on the card; this is the line that ties the next
// level to something the player holds or meets.

export interface RoomNext {
  /** What the next level opens: "a second incubator". */
  opens: string;
  /** Why it matters to you now, when something waits on it. */
  why?: string;
}

const ORDINAL = ['a first', 'a second', 'a third', 'a fourth', 'a fifth', 'a sixth'];
const ordinal = (n: number) => ORDINAL[n - 1] ?? an(`${n}th`);

function heldEggs(state: GameState): string[] {
  return Object.keys(state.bank).filter((id) => (state.bank[id] ?? 0) > 0 && SPECIES_BY_EGG[id]);
}

function heldOf(state: GameState, kind: 'worker' | 'combat'): string[] {
  return Object.keys(state.bank).filter((id) => (state.bank[id] ?? 0) > 0 && PUPPET_BY_ITEM[id]?.kind === kind);
}

function beastPenNext(state: GameState, level: number): RoomNext {
  const next = level + 1;
  const opens: string[] = [];
  if (next <= state.beasts.incubators.length) opens.push(`${ordinal(next)} incubator`);
  const companionsNow = companionSlotsFor(level);
  const companionsNext = companionSlotsFor(next);
  if (companionsNext > companionsNow) opens.push(`${ordinal(companionsNext)} companion place`);
  const out: RoomNext = { opens: opens.join(' and ') || 'room to spare' };
  // A beast from the last life comes home as soon as there is a pen at all.
  const waiting = state.legacy.waitingBeast;
  const waitingSpecies = waiting ? BEAST_SPECIES.find((b) => b.id === waiting.species) : undefined;
  if (level === 0 && waitingSpecies) {
    out.why = `${waiting!.nick ?? `Your ${waitingSpecies.name}`} from your last life comes home once it stands.`;
    return out;
  }
  const busy = state.beasts.incubators.slice(0, level).every((slot) => slot !== null);
  const eggs = heldEggs(state);
  if (busy && eggs.length) {
    const name = ITEMS[eggs[0]]?.name ?? SPECIES_BY_EGG[eggs[0]].name;
    const n = eggs.reduce((sum, id) => sum + (state.bank[id] ?? 0), 0);
    out.why = n === 1 ? `your ${name} is waiting.` : `${n} eggs are waiting, your ${name} among them.`;
    return out;
  }
  if (companionsNext > companionsNow) {
    const placed = new Set(state.beasts.companions.filter((u): u is number => u !== null));
    const idle = state.beasts.owned.filter((b) => !placed.has(b.uid));
    if (idle.length && placed.size >= companionsNow) out.why = `${idle.length === 1 ? 'one beast waits' : `${idle.length} beasts wait`} in the pen for a place at your side.`;
  }
  return out;
}

function workshopNext(state: GameState, level: number): RoomNext {
  const next = level + 1;
  const opens = ROOM_BY_ID.puppetWorkshop.unlocks?.[level] ?? 'more room to build';
  const out: RoomNext = { opens: opens.charAt(0).toLowerCase() + opens.slice(1) };
  if (workerSlotsFor(next) > workerSlotsFor(level)) {
    const workers = heldOf(state, 'worker');
    if (workers.length) out.why = `your ${PUPPET_BY_ITEM[workers[0]].name} is waiting for a post.`;
  } else if (next === 2) {
    const fighters = heldOf(state, 'combat');
    if (fighters.length && state.player.activePath !== 'kuilei') out.why = `your ${PUPPET_BY_ITEM[fighters[0]].name} could fight beside you.`;
  }
  return out;
}

function formationNext(state: GameState): RoomNext {
  const out: RoomNext = { opens: 'one more formation laid at once' };
  const held = Object.keys(state.bank).filter((id) => (state.bank[id] ?? 0) > 0 && ITEMS[id]?.formation);
  const full = state.formations.slots.every((slot) => slot !== null);
  if (held.length && full) out.why = `you hold ${held.length === 1 ? 'a formation disc' : `${held.length} kinds of formation disc`} with nowhere to lay ${held.length === 1 ? 'it' : 'them'}.`;
  return out;
}

function gardenNext(state: GameState, level: number): RoomNext | null {
  if (level > 0) return null;
  const out: RoomNext = { opens: 'shelter for your fields, so they keep growing through winter' };
  const season = calendar(state).season;
  if (season === 'winter') out.why = 'it is winter now, and your fields stand still.';
  else if (season === 'autumn') out.why = `winter comes in ${Math.floor(secUntilSeasonTurns(state.time.worldSec) / DAY_REAL_SEC)} world days.`;
  return out;
}

function arrayNext(state: GameState): RoomNext {
  const now = holdChance(state);
  const next = Math.min(HOLD_CEILING, now + ARRAY_HOLD_PER_LEVEL);
  return { opens: `the door holds about ${Math.round(next * 100)}% of raids without you (now ${Math.round(now * 100)}%)` };
}

/** What this room's next level opens, and what waits on it. Null at the top, or with nothing to say beyond its bonuses. */
export function roomNext(state: GameState, id: RoomId): RoomNext | null {
  const room = ROOM_BY_ID[id];
  const level = roomLevel(state, id);
  if (!room || level >= room.maxLevel) return null;
  switch (id) {
    case 'beastPen':
      return beastPenNext(state, level);
    case 'puppetWorkshop':
      return workshopNext(state, level);
    case 'formationCore':
      return formationNext(state);
    case 'herbGarden':
      return gardenNext(state, level);
    case 'guardianArray':
      return arrayNext(state);
    default:
      return null;
  }
}
