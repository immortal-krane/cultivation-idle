// What a life carries forward (data/carry.ts): the choices made for the next life, what rebirth hands
// over, and how each stands, for the panel on the Legacy page and at the wheel.
//
// systems/legacy.ts imports this for rebirth, so it must not reach back there, or to the page unlocks.

import { BOSSES_REMEMBERED, DISCIPLE_TASK, KIND_DEEDS, VERSE_CAP, VERSE_SHARE, WALL_REFUND_SHARE, MARGIN_EXTRA, type CarryPerk, type DiscipleTask } from '../../data/carry';
import { HABITS, habitOf } from '../../data/bossHabits';
import { MONSTERS } from '../../data/combat';
import { ALL_DAO_ORDER, DAOS, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { DISCIPLE_BACKGROUNDS } from '../../data/discipleStories';
import { ITEMS } from '../../data/items';
import { PERK_BY_ID } from '../../data/legacy';
import { realmTitle } from '../../data/realms';
import { LOST_RECIPES } from '../../data/roads';
import { TRAITS } from '../../data/sectLife';
import { amount } from '../numText';
import type { CarriedDisciple, CarryState, GameContext, GameState, KindDeed } from '../state';
import { carries, carryOf } from './carryRecords';

const life = (state: GameState) => state.legacy.carry?.life ?? {};
const picks = (state: GameState) => state.legacy.carry?.picks ?? {};

// ── What there is to choose from, latest or most first ──────────────────────────────────────────

export function verseOptions(state: GameState): { id: DaoId; points: number }[] {
  return Object.entries(life(state).daoEarned ?? {})
    .map(([id, earned]) => ({ id: id as DaoId, points: Math.round(Math.min(VERSE_CAP, (earned ?? 0) * VERSE_SHARE) * 10) / 10 }))
    .filter((o) => o.points > 0 && (state.daos[o.id]?.level ?? MAX_DAO_LEVEL) < MAX_DAO_LEVEL)
    .sort((a, b) => (life(state).daoEarned?.[b.id] ?? 0) - (life(state).daoEarned?.[a.id] ?? 0));
}

export function familiarOptions(state: GameState): string[] {
  return [...(life(state).bosses ?? [])].reverse().filter((id) => MONSTERS[id] && habitOf(MONSTERS[id])).slice(0, BOSSES_REMEMBERED);
}

export function marginOptions(state: GameState): string[] {
  return [...(life(state).recipes ?? [])].reverse();
}

export function kindnessOptions(state: GameState): KindDeed[] {
  return [...(life(state).deeds ?? [])].reverse();
}

export interface DiscipleOption {
  uid: number;
  origin: 'abode' | 'sect';
  name: string;
}

export function discipleOptions(state: GameState): DiscipleOption[] {
  return [
    ...state.lineage.disciples.map((d) => ({ uid: d.uid, origin: 'abode' as const, name: d.name })),
    ...(state.ownSect.founded ? state.ownSect.disciples.map((d) => ({ uid: d.uid, origin: 'sect' as const, name: d.name })) : []),
  ];
}

/** The Dao a disciple would keep your teaching of: the one you worked hardest at, else the furthest into its level. */
function teachingDao(state: GameState): DaoId | undefined {
  const worked = Object.entries(life(state).daoEarned ?? {}).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0)).map(([id]) => id as DaoId);
  const begun = [...ALL_DAO_ORDER].filter((id) => (state.daos[id]?.percent ?? 0) > 0).sort((a, b) => state.daos[b].percent - state.daos[a].percent);
  return [...worked, ...begun].find((id) => (state.daos[id]?.level ?? MAX_DAO_LEVEL) < MAX_DAO_LEVEL);
}

/** Why this task cannot be given now, or null. */
export function taskBlocker(state: GameState, task: DiscipleTask): string | null {
  if (task !== 'garden' && !teachingDao(state)) return 'You have begun no Dao for them to keep.';
  return null;
}

// ── What is chosen: your pick while it still holds, else the latest ─────────────────────────────

export function chosenVerse(state: GameState) {
  const all = verseOptions(state);
  return all.find((o) => o.id === picks(state).verse) ?? all[0] ?? null;
}

export function chosenFamiliar(state: GameState): string | null {
  const all = familiarOptions(state);
  const pick = picks(state).familiar;
  return pick && all.includes(pick) ? pick : (all[0] ?? null);
}

export function chosenMargin(state: GameState): string | null {
  const all = marginOptions(state);
  const pick = picks(state).margin;
  return pick && all.includes(pick) ? pick : (all[0] ?? null);
}

export function chosenKindness(state: GameState): KindDeed | null {
  const all = kindnessOptions(state);
  return all.find((d) => d.key === picks(state).kindness) ?? all[0] ?? null;
}

/** The disciple and task chosen, while the disciple is still yours. Never chosen for you. */
export function chosenDisciple(state: GameState) {
  const pick = picks(state).disciple;
  if (!pick) return null;
  const who = discipleOptions(state).find((d) => d.uid === pick.uid && d.origin === pick.origin);
  return who ? { ...pick, name: who.name } : null;
}

export type CarryChoice =
  | { perk: 'unfinishedVerse'; value: DaoId }
  | { perk: 'familiarOpponent' | 'mastersMargin' | 'unpaidKindness'; value: string }
  | { perk: 'discipleRemembers'; value: { uid: number; origin: 'abode' | 'sect'; task: DiscipleTask } | null };

/** Choose what the next life is to carry: at any time in this one, or at the wheel. */
export function carryChoose(g: GameContext, choice: CarryChoice): boolean {
  const s = g.state;
  if (!s.created || !carries(s, choice.perk)) return false;
  const p = carryOf(s).picks;
  switch (choice.perk) {
    case 'unfinishedVerse':
      if (!verseOptions(s).some((o) => o.id === choice.value)) return false;
      p.verse = choice.value;
      break;
    case 'familiarOpponent':
      if (!familiarOptions(s).includes(choice.value)) return false;
      p.familiar = choice.value;
      break;
    case 'mastersMargin':
      if (!marginOptions(s).includes(choice.value)) return false;
      p.margin = choice.value;
      break;
    case 'unpaidKindness':
      if (!kindnessOptions(s).some((d) => d.key === choice.value)) return false;
      p.kindness = choice.value;
      break;
    case 'discipleRemembers': {
      const v = choice.value;
      if (!v) {
        delete p.disciple;
        break;
      }
      if (!discipleOptions(s).some((d) => d.uid === v.uid && d.origin === v.origin) || taskBlocker(s, v.task)) return false;
      const was = p.disciple;
      // The same task for the same disciple keeps the time they have had at it.
      const same = was && was.uid === v.uid && was.origin === v.origin && was.task === v.task;
      p.disciple = { ...v, startedSec: same ? was.startedSec : s.time.worldSec };
      break;
    }
  }
  g.invalidate();
  return true;
}

function carriedDisciple(state: GameState): CarriedDisciple | null {
  const pick = chosenDisciple(state);
  if (!pick) return null;
  const dao = teachingDao(state);
  // A teaching or a letter with no Dao left to be of becomes the garden.
  const task: DiscipleTask = dao || pick.task === 'garden' ? pick.task : 'garden';
  const lesson = dao ? { dao, daoPercent: Math.floor(state.daos[dao].percent) } : {};
  if (pick.origin === 'abode') {
    const d = state.lineage.disciples.find((x) => x.uid === pick.uid)!;
    const nature = DISCIPLE_BACKGROUNDS.find((b) => b.id === d.background)?.title ?? 'Your disciple';
    return { name: d.name, gender: d.gender, grade: d.grade, nature, closeness: d.closeness, task, origin: 'abode', startedSec: pick.startedSec, ...lesson };
  }
  const d = state.ownSect.disciples.find((x) => x.uid === pick.uid)!;
  const nature = TRAITS.find((t) => t.id === d.trait)?.name ?? 'Of your sect';
  return { name: d.name, gender: d.gender, grade: d.grade, nature, closeness: d.loyalty, task, origin: 'sect', sectName: state.ownSect.name, startedSec: pick.startedSec, ...lesson };
}

/**
 * What the next life is born carrying, worked out from the life that ended and the perks held as the
 * wheel is entered. The records of the old life and its choices end with it, and so does whatever the
 * life before delivered into it and it never used.
 */
export function nextCarry(old: GameState): CarryState | undefined {
  const active: CarryState['active'] = {};
  const verse = carries(old, 'unfinishedVerse') ? chosenVerse(old) : null;
  if (verse) active.verse = { dao: verse.id, points: verse.points };
  const boss = carries(old, 'familiarOpponent') ? chosenFamiliar(old) : null;
  if (boss) active.familiar = { monsterId: boss };
  const recipe = carries(old, 'mastersMargin') ? chosenMargin(old) : null;
  if (recipe) active.margin = { recipe };
  const deed = carries(old, 'unpaidKindness') ? chosenKindness(old) : null;
  if (deed) active.kindness = { deed, status: 'waiting' };
  const who = carries(old, 'discipleRemembers') ? carriedDisciple(old) : null;
  if (who) active.disciple = { who };
  return old.legacy.carry || Object.keys(active).length ? { life: {}, picks: {}, active } : undefined;
}

// ── How each stands, said to the player ─────────────────────────────────────────────────────────

export const deedLine = (d: KindDeed) => `You ${KIND_DEEDS[d.deed].deed(d.place)}.`;
export const bossName = (id: string) => MONSTERS[id]?.name ?? id;
export const recipeName = (id: string) => LOST_RECIPES.find((r) => r.id === id)?.name ?? id;
export const taskName = (id: DiscipleTask) => DISCIPLE_TASK[id].name;

/** What the next life would carry for this perk, or how to come by something to carry (null: nothing to say). */
export function nextLifeLine(state: GameState, perk: CarryPerk): { ready: boolean; text: string } {
  const none = (text: string) => ({ ready: false, text });
  const will = (text: string) => ({ ready: true, text });
  switch (perk) {
    case 'wallRemembers':
      return state.legacy.highestRealm > 0 || state.player.realm > 0
        ? will(`A failed breakthrough into any realm up to ${realmTitle(Math.max(state.legacy.highestRealm, state.player.realm))} gives back half the Qi it took, once a realm.`)
        : none('Break into a realm past the first.');
    case 'unfinishedVerse': {
      const v = chosenVerse(state);
      return v ? will(`The verse of the ${DAOS[v.id].name}: +${v.points} comprehension on your first gain once it wakes.`) : none('Earn comprehension in a Dao you have not mastered.');
    }
    case 'familiarOpponent': {
      const id = chosenFamiliar(state);
      return id ? will(`${bossName(id)}: the first time its ${HABITS[habitOf(MONSTERS[id])!].name.toLowerCase()} would show, it does not.`) : none('Defeat a boss.');
    }
    case 'mastersMargin': {
      const id = chosenMargin(state);
      const recipe = LOST_RECIPES.find((r) => r.id === id);
      return recipe ? will(`${recipe.name}: your first batch makes ${MARGIN_EXTRA} more ${ITEMS[recipe.outputs[0].itemId].name}.`) : none('Make a batch of a lost recipe.');
    }
    case 'unpaidKindness': {
      const d = chosenKindness(state);
      return d ? will(`${deedLine(d)} ${d.who[0].toUpperCase()}${d.who.slice(1)} will repay it.`) : none('Give pills to the plague village, defend the beset caravan, or heal the dying senior.');
    }
    case 'discipleRemembers': {
      const d = chosenDisciple(state);
      return d
        ? will(`${d.name}: ${taskName(d.task)}. Return to ${d.origin === 'abode' ? 'your cave abode' : 'your old sect’s gate, on the Sects page'}.`)
        : none(discipleOptions(state).length ? 'Choose a disciple and a task.' : 'Take a disciple, or gather disciples to a sect of your own.');
    }
  }
}

/** What the life before delivered into this one for this perk, and whether it is spent. Null: nothing. */
export function thisLifeLine(state: GameState, perk: CarryPerk): { used: boolean; text: string } | null {
  const a = state.legacy.carry?.active ?? {};
  switch (perk) {
    case 'wallRemembers': {
      const realms = a.wall?.realms ?? [];
      if (state.legacy.highestRealm <= 0) return null;
      return {
        used: false,
        text: `Half the Qi of a failed breakthrough comes back (${Math.round(WALL_REFUND_SHARE * 100)}%), once for each realm up to ${realmTitle(state.legacy.highestRealm)}.${
          realms.length ? ` Used for ${realms.map(realmTitle).join(', ')}: ${amount(a.wall!.refunded)} Qi back.` : ''
        }`,
      };
    }
    case 'unfinishedVerse':
      return a.verse ? { used: !!a.verse.used, text: a.verse.used ? `The verse of the ${DAOS[a.verse.dao].name} gave ${a.verse.points} comprehension.` : `+${a.verse.points} comprehension on your first gain in the ${DAOS[a.verse.dao].name}, once it wakes.` } : null;
    case 'familiarOpponent':
      return a.familiar ? { used: !!a.familiar.used, text: a.familiar.used ? `You undid the first showing of ${bossName(a.familiar.monsterId)}’s habit.` : `${bossName(a.familiar.monsterId)}: its habit will fail the first time it would show.` } : null;
    case 'mastersMargin':
      return a.margin ? { used: !!a.margin.used, text: a.margin.used ? `Your first batch of ${recipeName(a.margin.recipe)} made more.` : `${recipeName(a.margin.recipe)}: your first batch makes more.` } : null;
    case 'unpaidKindness': {
      const k = a.kindness;
      if (!k) return null;
      const text =
        k.status === 'used'
          ? k.discount
            ? `${deedLine(k.deed)} Their introduction takes 15% off your next purchase from a wandering merchant.`
            : `${deedLine(k.deed)} It has been repaid.`
          : k.status === 'offered'
            ? `${deedLine(k.deed)} Their messenger waits on the Opportunities page.`
            : `${deedLine(k.deed)} Someone will find you.`;
      return { used: k.status === 'used' && !k.discount, text };
    }
    case 'discipleRemembers': {
      const d = a.disciple;
      if (!d) return null;
      return { used: !!d.used, text: d.used ? (d.outcome ?? 'Collected.') : `${d.who.name}: ${taskName(d.who.task)}. Waiting at ${d.who.origin === 'abode' ? 'your cave abode' : `the gate of ${d.who.sectName}, on the Sects page`}.` };
    }
  }
}

export const CARRY_PERKS: CarryPerk[] = ['wallRemembers', 'unfinishedVerse', 'familiarOpponent', 'mastersMargin', 'unpaidKindness', 'discipleRemembers'];

/** The carry perks engraved, in the order the panel shows them. */
export const ownedCarryPerks = (state: GameState) => CARRY_PERKS.filter((id) => carries(state, id) && PERK_BY_ID[id]);
