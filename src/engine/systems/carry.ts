// What a life carries forward (data/carry.ts): the choices made for the next life, what rebirth hands
// over, and how each stands, for the panel on the Legacy page and at the wheel.
//
// systems/legacy.ts imports this for rebirth, so it must not reach back there, or to the page unlocks.

import { MARGIN_BATCHES } from '../../data/imprints';
import { marginIngredient } from './imprintCraft';
import { INCENSE_PLACES, ALMANAC_EVERY, ALMANAC_KINDS, MOUNTAIN_SEC, BONES_FORGIVE, BONES_QUICK, BONES_QUICK_UNTIL, type BonesWay, BOSSES_REMEMBERED, TRUTH_POINTS, TRUTHS_PER_LIFE, OFF_HAND_MULT, OFF_HAND_SHARE, DISCIPLE_TASK, KIND_DEEDS, VERSE_CAP, VERSE_SHARE, type CarryPerk, type DiscipleTask } from '../../data/carry';
import { HABITS, habitOf } from '../../data/bossHabits';
import { MONSTERS, PATHS } from '../../data/combat';
import { REALMS } from '../../data/realms';
import type { PathId } from '../../data/types';
import { levelFromXp } from '../xp';
import { ALL_DAO_ORDER, DAOS, daoCategory, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { DISCIPLE_BACKGROUNDS } from '../../data/discipleStories';
import { ITEMS } from '../../data/items';
import { PERK_BY_ID } from '../../data/legacy';
import { realmTitle } from '../../data/realms';
import { LOST_RECIPES } from '../../data/roads';
import { OPPORTUNITY_BY_ID } from '../../data/opportunities';
import { SECT_BY_ID, SECT_RANKS } from '../../data/sects';
import { TREASURE_BY_ID } from '../../data/treasures';
import { ACQUIRED_BY_ID, PHYSIQUE_STAGE_NAMES, PHYSIQUE_TOP } from '../../data/physiques';
import { BEAST_BY_ID } from '../../data/beasts';
import { TRAITS } from '../../data/sectLife';
import { amount } from '../numText';
import type { CarriedDisciple, CarryState, GameContext, GameState, KindDeed } from '../state';
import { carries, carryOf, spentThisLife } from './carryRecords';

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

/** Off Hand: the second paths of this life, latest first, with the level each reached (at least 2, so half is something). */
export function offHandOptions(state: GameState): { path: PathId; level: number }[] {
  const cap = REALMS[state.player.realm]?.skillCap;
  return [...(life(state).seconds ?? [])]
    .reverse()
    .map((path) => ({ path, level: levelFromXp(state.paths[path]?.xp ?? 0, cap) }))
    .filter((o) => o.level >= 2);
}

export function chosenOffHand(state: GameState) {
  const all = offHandOptions(state);
  return all.find((o) => o.path === picks(state).offHand) ?? all[0] ?? null;
}

/** The Road Not Taken: ordinary encounters let pass this life, latest first. */
export function roadOptions(state: GameState): string[] {
  return [...(life(state).declined ?? [])].reverse().filter((id) => OPPORTUNITY_BY_ID[id]);
}

export function chosenRoad(state: GameState): string | null {
  const all = roadOptions(state);
  const pick = picks(state).road;
  return pick && all.includes(pick) ? pick : (all[0] ?? null);
}

/** Bloodline Ledger: pairings that laid an egg this life, latest first. */
export function ledgerOptions(state: GameState): string[] {
  return [...(life(state).pairings ?? [])].reverse();
}

export function chosenLedger(state: GameState): string | null {
  const all = ledgerOptions(state);
  const pick = picks(state).ledger;
  return pick && all.includes(pick) ? pick : (all[0] ?? null);
}

export const pairingName = (key: string) => {
  const [a, b] = key.split('+');
  return a === b ? `Two ${BEAST_BY_ID[a]?.name ?? a}` : `${BEAST_BY_ID[a]?.name ?? a} and ${BEAST_BY_ID[b]?.name ?? b}`;
};

/** Name on the Gate: the sect you are an Elder or higher of now, still a member. */
export function gateSect(state: GameState): string | null {
  const elder = SECT_RANKS.findIndex((r) => r.name === 'Elder');
  return state.sect.id && SECT_BY_ID[state.sect.id] && state.sect.rank >= elder ? state.sect.id : null;
}

/** The Empty Chair: the treasure leads being followed now, for a letter to be about. */
export function chairOptions(state: GameState): string[] {
  return state.treasures.leads.map((l) => l.defId).filter((id) => TREASURE_BY_ID[id]);
}

export function chosenChair(state: GameState): string | null {
  const all = chairOptions(state);
  const pick = picks(state).chair;
  return pick && all.includes(pick) ? pick : (all[0] ?? null);
}

/** Twin Reflections: the Daos mastered this life, two of which can be carried as twins. */
export function twinOptions(state: GameState): DaoId[] {
  return ALL_DAO_ORDER.filter((id) => (state.daos[id]?.level ?? 0) >= MAX_DAO_LEVEL);
}

export function chosenTwins(state: GameState): [DaoId, DaoId] | null {
  const all = twinOptions(state);
  const pick = picks(state).twins;
  if (pick && all.includes(pick[0]) && all.includes(pick[1])) return pick;
  return all.length >= 2 ? [all[0], all[1]] : null;
}

/** Smith's Own Bones: the bodies finished this life. */
export function bonesOptions(state: GameState): string[] {
  return state.physique.bodies.filter((b) => b.stage >= PHYSIQUE_TOP && ACQUIRED_BY_ID[b.id]).map((b) => b.id);
}

export function chosenBones(state: GameState): { body: string; way: BonesWay } | null {
  const all = bonesOptions(state);
  const pick = picks(state).bones;
  if (pick && all.includes(pick.body)) return pick;
  return all.length ? { body: all[0], way: 'quick' } : null;
}

export const bonesWayText = (way: BonesWay) =>
  way === 'quick' ? `tempered ${Math.round(BONES_QUICK * 100)}% faster until ${PHYSIQUE_STAGE_NAMES[BONES_QUICK_UNTIL]}` : `its first ${BONES_FORGIVE} failed trials forgiven`;

/** Traveling Almanac: the materials you have found, dearest first (the scarce ones are worth writing down). */
export function almanacOptions(state: GameState): string[] {
  return Object.keys(state.codex.items)
    .filter((id) => ITEMS[id] && !ITEMS[id].baseId && (ALMANAC_KINDS as readonly string[]).includes(ITEMS[id].category))
    .sort((a, b) => ITEMS[b].sellPrice - ITEMS[a].sellPrice || a.localeCompare(b))
    .slice(0, 30);
}

export function chosenAlmanac(state: GameState): string | null {
  const all = almanacOptions(state);
  const pick = picks(state).almanac;
  return pick && all.includes(pick) ? pick : (all[0] ?? null);
}

/** Incense Across Lifetimes: the villages and caravans met this life, latest first. */
export function incenseOptions(state: GameState) {
  return [...(life(state).places ?? [])].reverse();
}

export function chosenIncense(state: GameState) {
  const all = incenseOptions(state);
  return all.find((p) => p.key === picks(state).incense) ?? all[0] ?? null;
}

export const incenseLine = (p: { id: string; helped: boolean; place: string }) =>
  `${INCENSE_PLACES[p.id] === 'village' ? 'The plague village' : 'The beset caravan'} near ${p.place}, which you ${p.helped ? 'helped' : 'turned away from'}`;

export const roadName = (id: string) => OPPORTUNITY_BY_ID[id]?.title ?? id;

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
  | { perk: 'offHand'; value: PathId }
  | { perk: 'twinReflections'; value: [DaoId, DaoId] }
  | { perk: 'smithsOwnBones'; value: { body: string; way: BonesWay } }
  | { perk: 'roadNotTaken' | 'bloodlineLedger' | 'emptyChair' | 'travelingAlmanac' | 'incenseAcrossLifetimes'; value: string }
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
    case 'smithsOwnBones':
      if (!bonesOptions(s).includes(choice.value.body) || (choice.value.way !== 'quick' && choice.value.way !== 'forgive')) return false;
      p.bones = { body: choice.value.body, way: choice.value.way };
      break;
    case 'twinReflections': {
      const [x, y] = choice.value;
      const all = twinOptions(s);
      if (x === y || !all.includes(x) || !all.includes(y)) return false;
      p.twins = [x, y];
      break;
    }
    case 'incenseAcrossLifetimes':
      if (!incenseOptions(s).some((x) => x.key === choice.value)) return false;
      p.incense = choice.value;
      break;
    case 'travelingAlmanac':
      if (!almanacOptions(s).includes(choice.value)) return false;
      p.almanac = choice.value;
      break;
    case 'emptyChair':
      if (!chairOptions(s).includes(choice.value)) return false;
      p.chair = choice.value;
      break;
    case 'bloodlineLedger':
      if (!ledgerOptions(s).includes(choice.value)) return false;
      p.ledger = choice.value;
      break;
    case 'roadNotTaken':
      if (!roadOptions(s).includes(choice.value)) return false;
      p.road = choice.value;
      break;
    case 'offHand':
      if (!offHandOptions(s).some((o) => o.path === choice.value)) return false;
      p.offHand = choice.value;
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
  const off = carries(old, 'offHand') ? chosenOffHand(old) : null;
  if (off) active.offHand = off;
  const road = carries(old, 'roadNotTaken') ? chosenRoad(old) : null;
  if (road) active.road = { id: road };
  const ledger = carries(old, 'bloodlineLedger') ? chosenLedger(old) : null;
  if (ledger) active.ledger = { key: ledger };
  const incense = carries(old, 'incenseAcrossLifetimes') ? chosenIncense(old) : null;
  if (incense) active.incense = { id: incense.id, helped: incense.helped, place: incense.place };
  const almanac = carries(old, 'travelingAlmanac') ? chosenAlmanac(old) : null;
  if (almanac) active.almanac = { itemId: almanac };
  const bones = carries(old, 'smithsOwnBones') ? chosenBones(old) : null;
  if (bones) active.bones = { ...bones };
  const twins = carries(old, 'twinReflections') ? chosenTwins(old) : null;
  if (twins) active.twins = { daos: twins };
  const chair = carries(old, 'emptyChair') ? chosenChair(old) : null;
  if (chair) {
    // The trail's steps already taken are kept, and where it led (The Empty Chair, rework).
    const lead = old.treasures.leads.find((l) => l.defId === chair);
    active.chair = { defId: chair, ...(lead ? { progress: lead.progress, regionId: lead.regionId } : {}) };
  }
  const gate = carries(old, 'nameOnGate') ? gateSect(old) : null;
  if (gate) active.gate = { sectId: gate };
  const seed = carries(old, 'lastGoodSeed') ? picks(old).seed : undefined;
  if (seed) active.seed = { itemId: seed };
  // The rework's choices for the next life (systems/imprintLife.ts): taken up as it begins.
  const ip = picks(old).imp;
  if (ip?.manual && (old.legacy.perks.rememberedManuals ?? 0) > 0 && old.player.learnedManuals.includes(ip.manual)) (active.imp ??= {}).manual = ip.manual;
  if (ip?.layout && (old.legacy.perks.soulBoundAbode ?? 0) > 0) (active.imp ??= {}).layout = ip.layout;
  // The Heirloom Chest: the piece sealed leaves this life's ring and waits for the next.
  if (ip?.heirloom && (old.legacy.perks.heirloomChest ?? 0) > 0) (active.imp ??= {}).heirloom = { item: ip.heirloom };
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
        ? will(`A failed breakthrough into any realm up to ${realmTitle(Math.max(state.legacy.highestRealm, state.player.realm))} gives back all the Qi it took, the first failure at each realm.`)
        : none('Break into a realm past the first.');
    case 'unfinishedVerse': {
      const v = chosenVerse(state);
      return v ? will(`The verse of the ${DAOS[v.id].name}: +${v.points} comprehension, a third at each of your first three genuine insights once it wakes.`) : none('Earn comprehension in a Dao you have not mastered.');
    }
    case 'familiarOpponent': {
      const id = chosenFamiliar(state);
      return id ? will(`${bossName(id)}: the first time its ${HABITS[habitOf(MONSTERS[id])!].name.toLowerCase()} would show, it does not.`) : none('Defeat a boss.');
    }
    case 'mastersMargin': {
      const id = chosenMargin(state);
      const recipe = LOST_RECIPES.find((r) => r.id === id);
      const back = recipe ? marginIngredient(recipe) : null;
      return recipe
        ? will(`${recipe.name}: your first ${MARGIN_BATCHES} batches each give back ${back ? `${back.qty}× ${ITEMS[back.itemId].name}` : 'their dearest ingredient'}.`)
        : none('Make a batch of a lost recipe.');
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
    case 'sealedBreath':
      return will('Hold a seclusion term where it stopped and take it up later, one term at a time.');
    case 'mirrorAnswers':
      return will('Answer each heart demon once: own it for resolve at its next trial, or change your answer for an hour of doubled cultivation.');
    case 'scarsIntoScripture':
      return will('Once, poison, cold qi or a soul scar you have healed from before comes back for half as long.');
    case 'incenseAcrossLifetimes': {
      const p = chosenIncense(state);
      return p ? will(`${incenseLine(p)}: you may go back once, and they will remember.`) : none('Help or turn away the plague village or a beset caravan.');
    }
    case 'travelingAlmanac': {
      const id = chosenAlmanac(state);
      return id ? will(`${ITEMS[id].name}: every third gathering of it gives it twice. Once a realm you may write another.`) : none('Find a herb, ore, wood or material.');
    }
    case 'firstMountain':
      return state.legacy.lifetime.bestClimb > 0 || state.player.realm > 0 || state.player.stage > 0
        ? will(`The first ${MOUNTAIN_SEC / 60} minutes of meditation go twice as fast, up to the furthest stage you have reached.`)
        : none('Climb a stage, for the next life to climb faster.');
    case 'smithsOwnBones': {
      const b = chosenBones(state);
      return b ? will(`${ACQUIRED_BY_ID[b.body].name}, forged again: ${bonesWayText(b.way)}.`) : none(`Temper a body to ${PHYSIQUE_STAGE_NAMES[PHYSIQUE_TOP]}.`);
    }
    case 'twinReflections': {
      const t = chosenTwins(state);
      if (!t) return none('Master two Daos in one life.');
      // What the pairing brings forward: each would wake on its own at its category's realm.
      const opens = (id: DaoId) => `${DAOS[id].name} wakes at ${realmTitle(daoCategory(id).opensAt)}`;
      return will(`The ${DAOS[t[0]].name} and the ${DAOS[t[1]].name}: whichever wakes first brings the other up beside it. On their own, the ${opens(t[0])} and the ${opens(t[1])}.`);
    }
    case 'emptyChair': {
      const id = chosenChair(state);
      return id ? will(`A letter in your abode about ${TREASURE_BY_ID[id].name}: reading it in the next life takes up the trail again.`) : none('Follow a treasure lead, for a letter to be about.');
    }
    case 'nameOnGate': {
      const id = gateSect(state);
      return id ? will(`The ${SECT_BY_ID[id].name} will remember your name: once, its gate opens to you even if your karma would not.`) : none('Rise to Elder of a sect (25,000 contribution) and die still its member.');
    }
    case 'lastGoodSeed': {
      const seed = picks(state).seed;
      return seed ? will(`${ITEMS[seed].name}, in the vault: once you can grow it, a seed for every field you have.`) : none('Harvest a crop, then register it in the vault.');
    }
    case 'bloodlineLedger': {
      const key = chosenLedger(state);
      return key ? will(`${pairingName(key)}: paired again, the first egg comes at once, and a cross's quickens.`) : none('Pair two beasts in the pen until they lay an egg.');
    }
    case 'roadNotTaken': {
      const id = chosenRoad(state);
      return id ? will(`${roadName(id)}: let pass in this life, it comes once more in the next.`) : none('Let an ordinary encounter pass on the Opportunities page.');
    }
    case 'offHand': {
      const o = chosenOffHand(state);
      return o ? will(`${PATHS[o.path].name}, level ${o.level}: as your second path, it learns ${OFF_HAND_MULT}× as fast until level ${Math.floor(o.level * OFF_HAND_SHARE)}.`) : none('Take up a second path and train it past level 2.');
    }
    case 'oneMoreBid':
      return will('Once, a lot you bid on and lose has a second seller, at its opening price.');
    case 'oneBreathTwoTruths':
      return will(`At a realm’s gate, a Dao trial for a Dao: +${TRUTH_POINTS} comprehension, ${TRUTHS_PER_LIFE} a life.`);
    case 'ashesOfStorm':
      return will('Once, a tribulation you fail gives back one warding talisman it burned.');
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
        text: `The first failed breakthrough at each realm up to ${realmTitle(state.legacy.highestRealm)} gives back all the Qi it took; pills, time and injuries still count.${
          realms.length ? ` Used for ${realms.map(realmTitle).join(', ')}: ${amount(a.wall!.refunded)} Qi back.` : ''
        }`,
      };
    }
    case 'unfinishedVerse':
      return a.verse
        ? {
            used: !!a.verse.used,
            text: a.verse.used
              ? `The verse of the ${DAOS[a.verse.dao].name} gave ${a.verse.points} comprehension.`
              : `+${a.verse.points} comprehension in the ${DAOS[a.verse.dao].name}, a third at each genuine insight once it wakes (${a.verse.left ?? 3} of 3 to come).`,
          }
        : null;
    case 'familiarOpponent':
      return a.familiar ? { used: !!a.familiar.used, text: a.familiar.used ? `You undid the first showing of ${bossName(a.familiar.monsterId)}’s habit.` : `${bossName(a.familiar.monsterId)}: its habit will fail the first time it would show.` } : null;
    case 'mastersMargin':
      return a.margin
        ? {
            used: !!a.margin.used,
            text: a.margin.used
              ? `Your first ${MARGIN_BATCHES} batches of ${recipeName(a.margin.recipe)} gave back their dearest ingredient.`
              : `${recipeName(a.margin.recipe)}: ${MARGIN_BATCHES - (state.legacy.carry?.life.imp?.margin ?? 0)} more batches give back their dearest ingredient.`,
          }
        : null;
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
    case 'sealedBreath': {
      const held = a.breath;
      return { used: false, text: held ? `A term is held at day ${Math.floor(held.servedDays)}. Take it up on the Seclusion page.` : 'Hold a seclusion term where it stopped, one at a time: on the Seclusion page, behind the door.' };
    }
    case 'mirrorAnswers': {
      const m = Object.values(state.legacy.carry?.life.mirror ?? {});
      return { used: false, text: m.length ? `You have answered ${m.length} ${m.length === 1 ? 'demon' : 'demons'} this life; ${m.filter((x) => !x.used).length} wait for their next trial.` : 'After a heart demon trial, answer what each demon said, on the Cultivation page.' };
    }
    case 'scarsIntoScripture': {
      const used = spentThisLife(state, perk);
      return { used, text: used ? 'A wound you knew passed in half the time.' : 'Once this life, poison, cold qi or a soul scar you have healed from before comes back for half as long.' };
    }
    case 'incenseAcrossLifetimes':
      return a.incense ? { used: !!a.incense.answer, text: a.incense.answer ? `You went back to ${a.incense.place}.` : `${incenseLine(a.incense)} in a life before. Go back once, from here.` } : null;
    case 'travelingAlmanac': {
      const al = a.almanac;
      if (!al) return null;
      const left = ALMANAC_EVERY - ((al.count ?? 0) % ALMANAC_EVERY);
      const again = al.retargeted === state.player.realm ? 'Written over once in this realm.' : 'Once in this realm you may write another material.';
      return { used: false, text: `${ITEMS[al.itemId].name}: ${left === 1 ? 'the next gathering of it gives' : `${left} more gatherings, and the last gives`} it twice. ${again}` };
    }
    case 'firstMountain': {
      const used = state.legacy.carry?.life.mountainSec ?? 0;
      const left = Math.max(0, Math.ceil((MOUNTAIN_SEC - used) / 60));
      if (state.legacy.lifetime.bestClimb <= 0) return null;
      return { used: left === 0, text: left === 0 ? 'This life’s doubled half hour is spent.' : `${left} ${left === 1 ? 'minute' : 'minutes'} of doubled meditation left, below the furthest stage a life before reached.` };
    }
    case 'smithsOwnBones': {
      const b = a.bones;
      if (!b) return null;
      return { used: b.way === 'forgive' && (b.forgiven ?? 0) >= BONES_FORGIVE, text: `${ACQUIRED_BY_ID[b.body].name}, forged again: ${bonesWayText(b.way)}${b.way === 'forgive' ? ` (${b.forgiven ?? 0} used)` : ''}.` };
    }
    case 'twinReflections': {
      const t = a.twins;
      if (!t) return null;
      const other = t.woke === t.daos[0] ? t.daos[1] : t.daos[0];
      return { used: !!t.used, text: t.used && t.woke ? `The ${DAOS[t.woke].name} woke, and the ${DAOS[other].name} woke beside it.` : `The ${DAOS[t.daos[0]].name} and the ${DAOS[t.daos[1]].name}: whichever wakes first brings the other up beside it.` };
    }
    case 'emptyChair':
      return a.chair ? { used: !!a.chair.read, text: a.chair.read ? (a.chair.outcome ?? 'You read the letter.') : `A letter waits in your abode, in your own hand, about ${TREASURE_BY_ID[a.chair.defId].name}.` } : null;
    case 'nameOnGate':
      return a.gate ? { used: !!a.gate.used, text: a.gate.used ? `The ${SECT_BY_ID[a.gate.sectId].name} remembered your name.` : `The ${SECT_BY_ID[a.gate.sectId].name} remembers your name: once, its gate opens to you even if your karma would not.` } : null;
    case 'lastGoodSeed': {
      const v = a.seed;
      if (!v) return null;
      return { used: !!v.given, text: v.given ? `The vault of a life before gave ${ITEMS[v.itemId].name}, a seed for every field.` : `${ITEMS[v.itemId].name} from the vault of a life before: a seed for every field you have, once you can grow it.` };
    }
    case 'bloodlineLedger':
      return a.ledger ? { used: !!a.ledger.used, text: a.ledger.used ? `${pairingName(a.ledger.key)}: the ledger has been read.` : `${pairingName(a.ledger.key)}: paired in the pen, the first egg comes at once, and a cross's quickens.` } : null;
    case 'roadNotTaken':
      return a.road ? { used: !!a.road.used, text: a.road.used ? `${roadName(a.road.id)} came once more.` : `${roadName(a.road.id)} will come once more, from its realm.` } : null;
    case 'offHand': {
      const o = a.offHand;
      if (!o) return null;
      const now = levelFromXp(state.paths[o.path]?.xp ?? 0, REALMS[state.player.realm]?.skillCap);
      const goal = Math.floor(o.level * OFF_HAND_SHARE);
      return { used: now >= goal, text: now >= goal ? `${PATHS[o.path].name} is back to level ${goal}.` : `${PATHS[o.path].name} learns ${OFF_HAND_MULT}× as fast as your second path, until level ${goal}.` };
    }
    case 'oneMoreBid': {
      const used = spentThisLife(state, perk);
      return { used, text: used ? 'A second seller came after a lot you lost.' : 'Once this life, a lot you bid on and lose has a second seller, at its opening price.' };
    }
    case 'oneBreathTwoTruths': {
      const n = state.legacy.carry?.life.truths?.length ?? 0;
      return { used: n >= TRUTHS_PER_LIFE, text: `${n} of ${TRUTHS_PER_LIFE} gates fought this life. At your realm’s last stage, on the Combat page’s Dao Trials.` };
    }
    case 'ashesOfStorm': {
      const used = spentThisLife(state, perk);
      return { used, text: used ? 'A storm you failed gave back a warding talisman.' : 'Once this life, a tribulation you fail gives back one warding talisman it burned.' };
    }
  }
}

export const CARRY_PERKS: CarryPerk[] = ['firstMountain', 'wallRemembers', 'unfinishedVerse', 'familiarOpponent', 'mastersMargin', 'unpaidKindness', 'discipleRemembers', 'sealedBreath', 'ashesOfStorm', 'mirrorAnswers', 'scarsIntoScripture', 'offHand', 'roadNotTaken', 'oneMoreBid', 'bloodlineLedger', 'lastGoodSeed', 'nameOnGate', 'emptyChair', 'twinReflections', 'oneBreathTwoTruths', 'smithsOwnBones', 'travelingAlmanac', 'incenseAcrossLifetimes'];

/** The carry perks engraved, in the order the panel shows them. */
export const ownedCarryPerks = (state: GameState) => CARRY_PERKS.filter((id) => carries(state, id) && PERK_BY_ID[id]);
