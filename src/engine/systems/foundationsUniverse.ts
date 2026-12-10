// Your universe on both sides of rebirth, and the three Dao counters told apart (the Foundations
// audit, 8 Dec 2026). Words only: nothing here changes what an epoch costs, how a work hurries it,
// or what any counter counts. Read from systems/universe.ts and systems/worlds.ts so it stays true.
import { DAO_LEVEL_NAMES, DAOS, MAX_DAO_LEVEL } from '../../data/daos';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import { MYRIAD_BONUS_EVERY, MYRIAD_BONUS_PCT, MYRIAD_PER_EPOCH, MYRIAD_PER_REALM, UNIVERSE_REALM, UNIVERSES, type UniverseKey } from '../../data/universe';
import { WORLD_LIT_LEVEL } from '../../data/worlds';
import type { GameState } from '../state';
import { currentEpoch, epochHours, epochLevels, epochOffering, epochProject, epochReady, REMAKE_REALM, shapingSpeed } from './universe';

/** "a Dao Ancestor", "an Origin Emperor". */
function aRealm(realm: number): string {
  const name = realmTitle(realm);
  return `${/^[AEIOU]/i.test(name) ? 'an' : 'a'} ${name}`;
}

export interface EpochNow {
  which: UniverseKey;
  universe: string;
  /** 'waiting': not begun; 'shaping': under way; 'whole': waits for its shape; 'done': every epoch shaped. */
  status: 'waiting' | 'shaping' | 'whole' | 'done';
  /** "Epoch 3 of 9: the Age of Rivers", or the universe whole. */
  title: string;
  /** Real seconds until it is whole at its own pace (works not counted), when shaping. */
  secondsLeft: number | null;
  /** What this life can do with it now. */
  now: string;
  /** What carries into the next life, and what asks for the realm again there. */
  nextLife: string[];
}

/** Whether a universe is shown at all: reached its realm in some life, or already begun. */
export function universeShown(state: GameState, which: UniverseKey): boolean {
  const u = which === 'first' ? state.legacy.universe : state.legacy.universe2;
  const realm = UNIVERSES[which].realm;
  return Math.max(state.player.realm, state.legacy.highestRealm) >= realm || u.epoch > 0 || u.begun;
}

/** The epoch of one universe as it stands, and what the wheel does to it. */
export function epochNow(state: GameState, which: UniverseKey = 'first'): EpochNow {
  const def = UNIVERSES[which];
  const u = which === 'first' ? state.legacy.universe : state.legacy.universe2;
  const epoch = currentEpoch(state, which);
  const realm = def.realm;
  const nextLife: string[] = [];
  if (u.shapes.length) nextLife.push(`Kept: ${u.shapes.length} ${u.shapes.length === 1 ? 'shape' : 'shapes'} chosen, each bonus yours from birth.`);
  if (state.legacy.highestRealm >= REMAKE_REALM || state.player.realm >= REMAKE_REALM) nextLife.push(`Unmaking and remaking an epoch needs ${aRealm(REMAKE_REALM)} again.`);
  if (!epoch) {
    return { which, universe: def.name, status: 'done', title: `All ${def.epochs.length} epochs shaped`, secondsLeft: null, now: `${def.name} is whole.`, nextLife };
  }
  const title = `Epoch ${u.epoch + 1} of ${def.epochs.length}: the ${epoch.name}`;
  const offering = `${epochOffering(state, epoch)} ${ITEMS[def.offering].name}s`;
  if (epochReady(state, which)) {
    nextLife.unshift(`If you go before choosing, its shape can still be chosen from your first day, at any realm. Beginning the epoch after it needs ${aRealm(realm)} again.`);
    return { which, universe: def.name, status: 'whole', title, secondsLeft: null, now: 'It is whole. Choose how it formed on the Universe page.', nextLife };
  }
  if (u.begun) {
    const secondsLeft = (Math.max(0, epochHours(state, epoch) - u.hours) * 3600) / shapingSpeed(state);
    const project = epochProject(state, which);
    const worksLeft = project ? project.works.filter((w) => !w.given).length : 0;
    nextLife.unshift(`It goes on taking shape through rebirth, from your first day. Its shape can be chosen at any realm; beginning the epoch after it needs ${aRealm(realm)} again.`);
    if (worksLeft > 0) nextLife.push(`The works stay optional. They ask for stones and goods of ${aRealm(realm)}'s hunts and crafts, and your ring does not cross the wheel.`);
    return { which, universe: def.name, status: 'shaping', title, secondsLeft, now: worksLeft > 0 ? `Taking shape at its own pace. ${worksLeft} of 3 works can still hurry it.` : 'Taking shape at its own pace.', nextLife };
  }
  const here = state.player.realm >= realm;
  nextLife.unshift(`Not begun, so nothing of it carries. Beginning it needs ${aRealm(realm)} again, ${epoch.levels} levels across its Daos and ${offering}.`);
  return {
    which,
    universe: def.name,
    status: 'waiting',
    title,
    secondsLeft: null,
    now: here ? `Not begun. It asks ${epoch.levels} levels across its Daos (you have ${epochLevels(state, epoch)}) and ${offering}.` : `Not begun. Only ${aRealm(realm)} can begin it.`,
    nextLife,
  };
}

/** Every universe to show, in order. */
export function epochsNow(state: GameState): EpochNow[] {
  return (Object.keys(UNIVERSES) as UniverseKey[]).filter((w) => universeShown(state, w)).map((w) => epochNow(state, w));
}

export interface DaoCounter {
  /** Where it is seen. */
  where: string;
  /** What moves it, in the worked example. */
  moves: string;
  /** What the wheel does to it. */
  rebirth: string;
}

/**
 * One worked example, the Dao of Fire, through the three places a Dao is counted: the Dao page, the
 * Three Thousand (systems/worlds.ts) and the Universe's Three Thousand Daos (universe.ts, myriadDaos).
 */
export function threeCountersExample(): DaoCounter[] {
  const fire = DAOS.fire;
  const seed = DAO_LEVEL_NAMES[WORLD_LIT_LEVEL];
  const unity = DAO_LEVEL_NAMES[MAX_DAO_LEVEL];
  return [
    {
      where: 'The Dao page',
      moves: `${fire.passiveSource} gives insight into the ${fire.name}, and insight raises its level, one at a time.`,
      rebirth: 'The level sleeps at rebirth and wakes again as your new realm can hold it. Your best level is remembered.',
    },
    {
      where: 'The Three Thousand',
      moves: `When the ${fire.name} first reaches ${seed}, its world lights in the galaxy. Tending a lit world gives insight back to the Dao page.`,
      rebirth: 'Lit stays lit, and grown worlds stay grown, in every life.',
    },
    {
      where: 'Universe, the Three Thousand Daos',
      moves: `When the ${fire.name} reaches ${unity}, it takes its place here, and its share of small Daos follows. Each epoch formed brings ${MYRIAD_PER_EPOCH} small Daos, and each realm past ${realmTitle(UNIVERSE_REALM)} ${MYRIAD_PER_REALM}. Nothing counts until your universe's first epoch has formed. Every ${MYRIAD_BONUS_EVERY} add ${MYRIAD_BONUS_PCT}% to attack, vitality and cultivation.`,
      rebirth: 'Never falls: it counts epochs formed, your furthest realm and Daos at Unity in any life.',
    },
  ];
}
