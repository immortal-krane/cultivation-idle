import { CAVE_HEAVEN_DENSITY, CAVE_HEAVEN_LEVELS } from '../../data/abode';
import { abilityValue, atUnity } from './daoAbilities';
import { inSeclusion } from './seclusion';
import { DAOS, daoInsightBar, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { RIVAL_BY_ID } from '../../data/rivals';
import type { Modifier } from '../../data/types';
import { monsterFor, type Blueprint } from '../../data/highRealms';
import { ITEMS, gradedItemId, isGraded } from '../../data/items';
import { REGION_MAP } from '../../data/map';
import { DISCIPLE_GIVEN, DISCIPLE_SURNAMES } from '../../data/ownSect';
import { UPPER_MAP } from '../../data/upperMap';
import { REALMS } from '../../data/realms';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import { chance, randInt } from '../rng';
import { addStat, type GameContext, type GameState, earnStones, spendStones } from '../state';
import { computeTotals } from '../modifiers';
import { playerStats } from '../stats';
import { feedDaos, masteredDaos } from './dao';
import { itemCount, removeItem } from './inventory';
import { addItem } from './inventory';
import { effectiveLuck, luckChanceMult } from './luck';
import { currentRegionId, regionName } from './place';
import { monsterDuelStats, simulateFight } from './quickFight';
import { changeRelation, livingRivals, playerDuelStats } from './rivals';
import { canPerform, effectiveInterval, gainSkillXp, skillLevel } from './skills';
import { localDateKey } from './time';
import { amount } from '../numText';

// What the immortal realms have of their own (the owner's plan of 2026-10-30), from Void Refinement
// to Immortal Venerate: something for each, as the realms past Dao Ancestor have (systems/beyond.ts).
//
//   Void Refinement: Void Rifts. Two open somewhere in the mortal world each day; step in and hunt.
//   Body Integration: an avatar. A second self works a gathering profession while you do anything.
//   Great Ascension: Dao lectures. Once a day, teach a Dao you know well to whoever comes to hear.
//   Earth Immortal: a cave heaven. Your abode grows into a small world, its qi thicker each level.
//   Heaven Immortal: karmic threads. Strengthen or cut the thread to a rival, once a day.
//   True Immortal: Laws. Two mastered Daos fused into one, giving more than both.
//   Golden Immortal: an undying golden body. Once a day, a killing blow leaves you standing.
//   Immortal Lord: a territory. A region of the Upper Lands, its tribute, and its defence.
//   Immortal King: a retinue. Immortal guards who fight beside you or go out on campaign.
//   Immortal Emperor: edicts. Once a day, a rule of your world changed for a day.
//   Immortal Venerate: an art of your own, written from three mastered Daos.

// ── Void Rifts (Void Refinement) ─────────────────────────
//
// A cultivator who has refined the void sees where it has worn thin. Each day two rifts open in
// regions of the mortal world, and one standing in such a region can step in, once, and fight the
// void beasts inside one after another, carrying their wounds from one fight to the next. What they
// leave is void iron, which nothing else this side of Heaven Immortal yields, and the rare
// materials of your own realm.

export const RIFT_REALM = 6;
export const RIFTS_A_DAY = 2;
export const RIFT_BEASTS = 5;
const RIFT_FIGHT_SEC = 900;
const VOID_IRON = 'void_iron';

const VOID_BEASTS: Blueprint[] = [
  { name: 'Rift Stalker', icon: '🕳️', element: null, damageType: 'qi', description: 'It hunts along the edges of the rift, where the world is thinnest.' },
  { name: 'Void Moth', icon: '🦋', element: 'wood', damageType: 'soul', bulk: 0.8, bite: 1.2, description: 'Drawn to anything solid, which in a rift is mostly you.' },
  { name: 'Hollow Hound', icon: '🐺', element: 'metal', damageType: 'physical', description: 'A hound with nothing inside it but hunger.' },
  { name: 'Unmade Serpent', icon: '🐍', element: 'water', damageType: 'qi', bulk: 1.2, description: 'Half of it is still in the void, and that half bites too.' },
  { name: 'The Rift’s Warden', icon: '🌀', element: null, damageType: 'soul', boss: true, bulk: 1.3, description: 'Whatever holds the rift open, and would rather you did not close it.' },
];

/** The rare material of your realm's band (data/highRealms.ts, lootFor), the rifts' second gift. */
const bandRare = (realm: number) => (realm >= 11 ? VOID_IRON : realm >= 9 ? 'immortal_jade' : realm >= 7 ? 'ascendant_marrow' : 'spirit_shard');

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Where the rifts are open today: the same for the whole day, and different the next. */
export function riftRegions(state: GameState, now: number): string[] {
  const day = localDateKey(now);
  const open = REGION_MAP.filter((r) => r.realmReq <= state.player.realm).map((r) => r.id);
  const out: string[] = [];
  for (let i = 0; out.length < Math.min(RIFTS_A_DAY + abilityValue(state, 'void'), open.length) && i < 50; i++) {
    const id = open[hash(`${day}:${state.legacy.lives}:${i}`) % open.length];
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

/** The beasts a rift holds for you: your own realm's, growing through it, the warden last. */
export function riftBeasts(state: GameState) {
  const realm = Math.min(state.player.realm, REALMS.length - 1);
  return VOID_BEASTS.map((b, i) => monsterFor(b, realm, b.boss ? 3 : i));
}

export function riftBlocker(state: GameState, now: number): string | null {
  if (state.player.realm < RIFT_REALM) return `Only one who has refined the void sees where it has worn thin: from ${REALMS[RIFT_REALM].name}.`;
  const here = currentRegionId(state);
  const today = localDateKey(now);
  if (!riftRegions(state, now).includes(here)) return 'No rift is open where you stand today.';
  if (state.immortal.riftDay === today && state.immortal.riftsDone.includes(here)) return 'You have been through this rift today.';
  if (state.action && state.action.type !== 'meditate') return 'Finish what you are doing first.';
  if (!atUnity(state, 'void') && state.player.hp < playerStats(state, computeTotals(state)).maxHp * 0.5) return 'You are too hurt to step into the void.';
  return null;
}

/** Step into the rift here: its beasts one after another, and what they leave. */
export function enterRift(ctx: GameContext, now: number): { beaten: number; items: { itemId: string; qty: number }[] } | null {
  const s = ctx.state;
  if (riftBlocker(s, now)) return null;
  const today = localDateKey(now);
  const here = currentRegionId(s);
  if (s.immortal.riftDay !== today) s.immortal = { ...s.immortal, riftDay: today, riftsDone: [] };
  s.immortal.riftsDone.push(here);
  const me = playerDuelStats(ctx);
  const got = new Map<string, number>();
  let beaten = 0;
  let stones = 0;
  for (const beast of riftBeasts(s)) {
    const foe = monsterDuelStats(beast);
    const r = simulateFight(s.rng, me, s.player.hp, foe, foe.maxHp, RIFT_FIGHT_SEC);
    s.player.hp = Math.max(1, r.playerHp);
    if (!r.won) break;
    beaten++;
    stones += Math.round((beast.spiritStones[0] + beast.spiritStones[1]) / 2);
    if (chance(s.rng, beast.boss ? 1 : 0.4)) got.set(VOID_IRON, (got.get(VOID_IRON) ?? 0) + randInt(s.rng, 1, beast.boss ? 3 : 1));
    if (chance(s.rng, beast.boss ? 1 : 0.35)) {
      const rare = bandRare(s.player.realm);
      got.set(rare, (got.get(rare) ?? 0) + 1);
    }
  }
  const items = [...got].map(([itemId, qty]) => ({ itemId, qty }));
  for (const i of items) addItem(s, i.itemId, i.qty);
  earnStones(s, stones, 'Immortal powers');
  if (beaten === RIFT_BEASTS) addStat(s, 'riftsCleared');
  const haul = items.length ? `: ${items.map((i) => `${i.qty}× ${ITEMS[i.itemId].name}`).join(', ')}` : '';
  ctx.log(
    beaten === RIFT_BEASTS
      ? `🕳️ You fight through the rift to its warden and close it behind you${haul}.`
      : `🕳️ The void throws you out after ${beaten} of its ${RIFT_BEASTS} beasts${haul}.`,
    beaten === RIFT_BEASTS ? 'success' : 'warning',
  );
  ctx.invalidate();
  return { beaten, items };
}

// ── An avatar (Body Integration) ─────────────────────────
//
// Body and soul made one can be made two again, for a while: a second self that works one
// gathering profession at half your pace while you cultivate, fight or travel. What it gathers is
// plain, as a puppet's is, and what it learns is yours.

export const AVATAR_REALM = 7;
export const AVATAR_SPEED = 0.5;
/**
 * Before Body Integration, a shadow of you (ElOP's ask): sealed in seclusion, a cultivator can leave a
 * thinner self outside the door to gather, at half an avatar's pace, and only while the door is shut.
 */
export const SHADOW_SPEED = 0.25;

/** How fast your second self works now: an avatar's pace, a shadow's while sealed in, or not at all. */
export function avatarSpeed(state: GameState): number {
  if (state.player.realm >= AVATAR_REALM) return AVATAR_SPEED;
  return inSeclusion(state) ? SHADOW_SPEED : 0;
}

/** A shadow rather than a true avatar: before Body Integration. */
export function isShadow(state: GameState): boolean {
  return state.player.realm < AVATAR_REALM;
}

/** Why your avatar cannot take up this work, or null. */
export function avatarBlocker(state: GameState, actionId: string): string | null {
  if (state.player.realm < AVATAR_REALM && !inSeclusion(state)) {
    return `An avatar comes at ${REALMS[AVATAR_REALM].name}. Before then a shadow of you can gather, but only while you are sealed in seclusion.`;
  }
  const def = SKILL_ACTIONS[actionId];
  if (!def || SKILLS[def.skill].kind !== 'gathering' || def.inputs.length) return 'Your avatar only gathers.';
  const check = canPerform(state, def);
  return check.ok ? null : (check.reason ?? 'Not yet.');
}

export function setAvatar(ctx: GameContext, actionId: string | null): boolean {
  const s = ctx.state;
  if (actionId !== null && avatarBlocker(s, actionId)) return false;
  s.immortal.avatar = { actionId, progressSec: 0 };
  ctx.log(actionId ? `👤 Your avatar steps out of you and goes to ${SKILL_ACTIONS[actionId].name.toLowerCase()}.` : '👤 Your avatar steps back into you.', 'info');
  ctx.invalidate();
  return true;
}

/** Your avatar at its work. */
export function tickAvatar(g: GameContext, dt: number): void {
  const s = g.state;
  const a = s.immortal.avatar;
  const speed = avatarSpeed(s);
  if (!a.actionId || speed <= 0) return;
  const def = SKILL_ACTIONS[a.actionId];
  if (!def || !canPerform(s, def).ok) return;
  a.progressSec += dt * speed;
  const interval = effectiveInterval(g, def);
  while (a.progressSec >= interval) {
    a.progressSec -= interval;
    const luckMult = luckChanceMult(effectiveLuck(s, g.mods()));
    for (const out of def.outputs) {
      if (out.chance !== undefined && !chance(s.rng, out.chance * luckMult)) continue;
      addItem(s, out.chance === undefined && isGraded(out.itemId) ? gradedItemId(out.itemId, 0) : out.itemId, out.qty);
    }
    addStat(s, 'avatarActions');
    gainSkillXp(g, def.skill, def.xp * (1 + g.mods().skillXpPct / 100));
    // And the knack of the work itself, as your own hands earn it (Blackshard, 2026-12-05).
    const learnt = s.skills[def.skill].comprehension;
    learnt[def.id] = (learnt[def.id] ?? 0) + def.intervalSec;
  }
}

// ── Dao lectures (Great Ascension) ───────────────────────
//
// Once a day a Great Ascension cultivator can lecture on a Dao they know well. The better they know
// it, and the more Daos they have mastered, the bigger the crowd: and the crowd pays, in donations,
// in renown for the sect they lead (systems/ownSect.ts, computeReputation), and in the insight that
// comes of saying a thing aloud to people who will argue.

export const LECTURE_REALM = 8;
export const LECTURE_MIN_LEVEL = 3;
/** The share of a level of the Dao that a lecture's insight is. */
export const LECTURE_INSIGHT = 0.1;

/** How many come to hear you lecture on this Dao. */
export function lectureCrowd(state: GameState, dao: DaoId): number {
  const level = state.daos[dao]?.level ?? 0;
  return Math.round(30 + 25 * level * level + 40 * masteredDaos(state) + (state.ownSect.founded ? state.ownSect.reputation / 10 : 0));
}

export function lectureBlocker(state: GameState, dao: DaoId, now: number): string | null {
  if (state.player.realm < LECTURE_REALM) return `Cultivators come to hear one of ${REALMS[LECTURE_REALM].name}, and no one less.`;
  if (!DAOS[dao]) return 'Choose a Dao.';
  if ((state.daos[dao]?.level ?? 0) < LECTURE_MIN_LEVEL) return `You need the ${DAOS[dao].name} at level ${LECTURE_MIN_LEVEL} or more to lecture on it.`;
  if (state.immortal.lectureDay === localDateKey(now)) return 'You have lectured today. Tomorrow.';
  return null;
}

export function giveLecture(ctx: GameContext, dao: DaoId, now: number): boolean {
  const s = ctx.state;
  if (lectureBlocker(s, dao, now)) return false;
  s.immortal.lectureDay = localDateKey(now);
  const crowd = lectureCrowd(s, dao);
  const level = s.daos[dao].level;
  // The insight is drawn as a share of the level you stand at, so a lecture means as much at any.
  const bar = daoInsightBar(dao, level);
  feedDaos(ctx, [dao], bar * LECTURE_INSIGHT);
  const stones = Math.round(REALMS[s.player.realm].stats.maxQi * 0.005 * crowd);
  earnStones(s, stones, 'Immortal powers');
  if (s.ownSect.founded) s.ownSect.lectures = (s.ownSect.lectures ?? 0) + 1;
  addStat(s, 'lecturesGiven');
  ctx.log(`📜 You lecture on the ${DAOS[dao].name} to ${amount(crowd)} cultivators. They argue, and you understand it better for it; they leave donations behind.`, 'success');
  ctx.invalidate();
  return true;
}

/** The levels each gathering profession's avatar work can take, for the page. */
export function avatarChoices(state: GameState) {
  return Object.values(SKILL_ACTIONS)
    .filter((a) => SKILLS[a.skill].kind === 'gathering' && !a.inputs.length && skillLevel(state, a.skill) >= a.level && (a.realmReq ?? 0) <= state.player.realm)
    .sort((a, b) => a.skill.localeCompare(b.skill) || b.level - a.level);
}

// ── A cave heaven (Earth Immortal) ───────────────────────
//
// An Earth Immortal's abode can become a small world of its own, a cave heaven, grown a level at a
// time with Immortal Jade and spirit stones, once a day. Each level thickens its qi
// (systems/abode.ts, qiDensity), and everything cultivated at home cultivates on that qi.

export const CAVE_HEAVEN_REALM = 9;
const JADE = 'immortal_jade';
export const caveHeavenCost = (level: number) => ({ jade: 3 + 2 * level, stones: 20_000_000 * (level + 1) });

export function caveHeavenBlocker(state: GameState, now: number): string | null {
  if (state.player.realm < CAVE_HEAVEN_REALM) return `An abode becomes a world of its own from ${REALMS[CAVE_HEAVEN_REALM].name}.`;
  const level = state.immortal.caveHeaven;
  if (level >= CAVE_HEAVEN_LEVELS) return 'Your cave heaven is as large a world as an abode can hold.';
  if (state.immortal.caveDay === localDateKey(now)) return 'It is still settling from today’s growth. Tomorrow.';
  const cost = caveHeavenCost(level);
  if (itemCount(state, JADE) < cost.jade) return `Needs ${cost.jade} ${ITEMS[JADE].name}; you have ${itemCount(state, JADE)}.`;
  if (state.spiritStones < cost.stones) return `Needs ${amount(cost.stones)} spirit stones.`;
  return null;
}

export function growCaveHeaven(ctx: GameContext, now: number): boolean {
  const s = ctx.state;
  if (caveHeavenBlocker(s, now)) return false;
  const cost = caveHeavenCost(s.immortal.caveHeaven);
  removeItem(s, JADE, cost.jade);
  spendStones(s, cost.stones, 'Immortal powers');
  s.immortal.caveHeaven++;
  s.immortal.caveDay = localDateKey(now);
  if (s.immortal.caveHeaven >= CAVE_HEAVEN_LEVELS) addStat(s, 'caveHeavenWhole');
  ctx.log(`🏞️ Your abode grows into a larger world: cave heaven ${s.immortal.caveHeaven} of ${CAVE_HEAVEN_LEVELS}, its qi ${Math.round(CAVE_HEAVEN_DENSITY * 100)}% thicker again.`, 'success');
  ctx.invalidate();
  return true;
}

// ── Karmic threads (Heaven Immortal) ─────────────────────
//
// A Heaven Immortal sees the threads that bind them to other people: gold to a rival who has become
// a friend, red to one who has become an enemy. Once a day one thread can be strengthened, for a
// day's gift of what it is, or cut, which ends it either way and leaves something behind.

export const THREAD_REALM = 10;
/** How strong a feeling has to be before it shows as a thread. */
export const THREAD_SHOWS = 10;
export const THREAD_PULL = 15;
const THREAD_BUFF = 'karmicThread';
export const THREAD_GIFTS: Record<'gold' | 'red', { name: string; modifiers: Modifier[] }> = {
  gold: { name: 'A golden thread drawn tight', modifiers: [{ key: 'luckFlat', value: 6 }, { key: 'insightPct', value: 6 }] },
  red: { name: 'A red thread drawn tight', modifiers: [{ key: 'attackPct', value: 8 }, { key: 'critChancePct', value: 3 }] },
};

/** The threads you can see: every rival you feel strongly about, the strongest first. */
export function karmicThreads(state: GameState): { id: string; name: string; relation: number; kind: 'gold' | 'red' }[] {
  return livingRivals(state).map((r) => ({ id: r.id, name: r.name, relation: state.rivals[r.id]?.relation ?? 0 }))
    .filter((t) => Math.abs(t.relation) >= THREAD_SHOWS)
    .sort((a, b) => Math.abs(b.relation) - Math.abs(a.relation))
    .map((t) => ({ ...t, kind: t.relation > 0 ? ('gold' as const) : ('red' as const) }));
}

export function threadBlocker(state: GameState, rivalId: string, now: number): string | null {
  if (state.player.realm < THREAD_REALM) return `The threads of karma show themselves from ${REALMS[THREAD_REALM].name}.`;
  if (!karmicThreads(state).some((t) => t.id === rivalId)) return 'No thread runs between you strongly enough to take hold of.';
  if (state.immortal.threadDay === localDateKey(now)) return 'You have pulled on a thread today. Tomorrow.';
  return null;
}

/** Draw a thread tighter: the feeling deepens, and for a day you carry what it is. */
export function strengthenThread(ctx: GameContext, rivalId: string, now: number): boolean {
  const s = ctx.state;
  if (threadBlocker(s, rivalId, now)) return false;
  const kind = s.rivals[rivalId].relation > 0 ? 'gold' : 'red';
  changeRelation(ctx, rivalId, kind === 'gold' ? THREAD_PULL : -THREAD_PULL);
  s.immortal.threadDay = localDateKey(now);
  const gift = THREAD_GIFTS[kind];
  s.buffs = s.buffs.filter((b) => b.id !== THREAD_BUFF);
  s.buffs.push({ id: THREAD_BUFF, name: gift.name, kind: 'pill', modifiers: gift.modifiers.map((m) => ({ ...m })), remainingSec: 86_400 });
  addStat(s, 'threadsPulled');
  const who = RIVAL_BY_ID[rivalId].name;
  ctx.log(kind === 'gold' ? `🧶 You draw the golden thread to ${who} tighter. Fortune runs along it.` : `🧶 You draw the red thread to ${who} tighter, and your grudge takes an edge.`, 'success');
  ctx.invalidate();
  return true;
}

/** Cut a thread: the feeling ends. A friendship cut teaches; an enmity cut is a weight put down. */
export function cutThread(ctx: GameContext, rivalId: string, now: number): boolean {
  const s = ctx.state;
  if (threadBlocker(s, rivalId, now)) return false;
  const rec = s.rivals[rivalId];
  const gold = rec.relation > 0;
  rec.relation = 0;
  s.immortal.threadDay = localDateKey(now);
  const who = RIVAL_BY_ID[rivalId].name;
  if (gold) {
    feedDaos(ctx, ['karma'], daoInsightBar('karma', s.daos.karma?.level ?? 0) * 0.15);
    s.player.daoHeart = Math.max(0, s.player.daoHeart - 4);
    ctx.log(`✂️ You cut the golden thread to ${who}. It hurts, and you understand karma a little better for it.`, 'realm');
  } else {
    s.player.daoHeart = Math.min(100, s.player.daoHeart + 8);
    ctx.log(`✂️ You cut the red thread to ${who}. What you carried against them is gone, and your heart is lighter.`, 'realm');
  }
  addStat(s, 'threadsCut');
  ctx.invalidate();
  return true;
}

// ── Laws (True Immortal) ─────────────────────────────────
//
// Two Daos mastered to the last level can be fused into a Law: a tier above the Daos, giving what
// both give again as if each had three more levels. One Law at True Immortal, a second at Immortal
// Lord, a third at Immortal Emperor. A Dao can be in one Law; a Law can be dissolved to free it.

export const LAW_REALM = 11;
export const LAW_LEVELS = 3;
export const LAW_COST = 6;
const LAW_ITEM = 'void_iron';

export function lawSlots(state: GameState): number {
  const r = state.player.realm;
  return r < LAW_REALM ? 0 : r >= 15 ? 3 : r >= 13 ? 2 : 1;
}

const shortName = (id: DaoId) => DAOS[id].name.replace(/^Dao of (the )?/, '').replace(/ Dao$/, '');

/** A Law's name: the two Daos it was fused from. */
export const lawName = (pair: [DaoId, DaoId]) => `Law of ${shortName(pair[0])} and ${shortName(pair[1])}`;

export function lawBlocker(state: GameState, a: DaoId, b: DaoId): string | null {
  if (state.player.realm < LAW_REALM) return `Daos are fused into Laws from ${REALMS[LAW_REALM].name}.`;
  if (!DAOS[a] || !DAOS[b] || a === b) return 'Choose two different Daos.';
  const laws = state.immortal.laws;
  if (laws.length >= lawSlots(state)) return `You hold as many Laws as your realm can: ${lawSlots(state)}.`;
  if ((state.daos[a]?.level ?? 0) < MAX_DAO_LEVEL || (state.daos[b]?.level ?? 0) < MAX_DAO_LEVEL) return 'Both Daos must be mastered, to the last level.';
  if (laws.some((l) => l.includes(a) || l.includes(b))) return 'A Dao can be part of one Law.';
  if (itemCount(state, LAW_ITEM) < LAW_COST) return `Needs ${LAW_COST} ${ITEMS[LAW_ITEM].name}; you have ${itemCount(state, LAW_ITEM)}.`;
  return null;
}

export function fuseLaw(ctx: GameContext, a: DaoId, b: DaoId): boolean {
  const s = ctx.state;
  if (lawBlocker(s, a, b)) return false;
  removeItem(s, LAW_ITEM, LAW_COST);
  s.immortal.laws.push([a, b]);
  addStat(s, 'lawsFused');
  ctx.log(`⚖️ The ${DAOS[a].name} and the ${DAOS[b].name} become one thing: the ${lawName([a, b])}.`, 'realm');
  ctx.invalidate();
  return true;
}

export function dissolveLaw(ctx: GameContext, index: number): boolean {
  const s = ctx.state;
  const law = s.immortal.laws[index];
  if (!law) return false;
  s.immortal.laws.splice(index, 1);
  ctx.log(`⚖️ You let the ${lawName(law)} come apart into its two Daos again.`, 'info');
  ctx.invalidate();
  return true;
}

// ── An undying golden body (Golden Immortal) ─────────────
//
// Once a day, a blow in a fight that would have killed a Golden Immortal leaves them standing with
// a share of their vitality instead (systems/combat.ts calls goldenBodyHolds).

export const GOLDEN_REALM = 12;
export const GOLDEN_HEAL = 0.3;

export function goldenBodyReady(state: GameState, now: number): boolean {
  return state.player.realm >= GOLDEN_REALM && state.immortal.goldenDay !== localDateKey(now);
}

/** A killing blow, turned aside once a day. Returns whether it held. */
export function goldenBodyHolds(ctx: GameContext, maxHp: number, now: number): boolean {
  const s = ctx.state;
  if (!goldenBodyReady(s, now)) return false;
  s.immortal.goldenDay = localDateKey(now);
  s.player.hp = maxHp * GOLDEN_HEAL;
  addStat(s, 'goldenBodySaves');
  ctx.log('🛡️ A blow that should have killed you breaks on your golden body. You are still standing.', 'warning');
  return true;
}

// ── A territory (Immortal Lord) ──────────────────────────
//
// An Immortal Lord can rule a region of the Upper Lands: standing in it, they claim it. Once a day it
// sends tribute, a share of what grows there and spirit stones. Every few days other immortals come
// to take it; until someone meets them the tribute waits, and if they win it is plundered for two
// days.

export const TERRITORY_REALM = 13;
const TERRITORY_FIGHT_SEC = 1200;
const PLUNDER_DAYS = 2;
const CHALLENGER: Blueprint = {
  name: 'A Rival Immortal Lord',
  icon: '👑',
  element: null,
  damageType: 'qi',
  boss: true,
  description: 'Another immortal who would like your land, and has brought their own sword to say so.',
};

const DAY_MS = 86_400_000;

export function territoryBlocker(state: GameState): string | null {
  if (state.player.realm < TERRITORY_REALM) return `Land in the Upper Lands is held from ${REALMS[TERRITORY_REALM].name}.`;
  const here = currentRegionId(state);
  if (!UPPER_MAP.some((r) => r.id === here)) return 'Stand in the Upper Lands region you mean to rule.';
  if (state.immortal.territory.regionId === here) return 'This land is yours already.';
  return null;
}

export function claimTerritory(ctx: GameContext, now: number): boolean {
  const s = ctx.state;
  if (territoryBlocker(s)) return false;
  const here = currentRegionId(s);
  s.immortal.territory = { regionId: here, tributeDay: localDateKey(now), answeredDay: localDateKey(now), plunderedUntil: '' };
  addStat(s, 'territoriesClaimed');
  ctx.log(`👑 You claim ${regionName(here)} as your territory. Its tribute begins tomorrow.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Whether other immortals have come for your land today and have not yet been met. */
export function territoryChallenged(state: GameState, now: number): boolean {
  const t = state.immortal.territory;
  if (!t.regionId || state.player.realm < TERRITORY_REALM) return false;
  return hash(`${localDateKey(now)}:${t.regionId}`) % 3 === 0 && t.answeredDay !== localDateKey(now);
}

export function tributeOfLand(state: GameState): { items: { itemId: string; qty: number }[]; stones: number } {
  const region = UPPER_MAP.find((r) => r.id === state.immortal.territory.regionId);
  return {
    items: (region?.natives ?? []).map((n) => ({ itemId: n.itemId, qty: n.qty * 10 })),
    stones: Math.round(REALMS[state.player.realm].stats.maxQi * 5),
  };
}

export function landTributeBlocker(state: GameState, now: number): string | null {
  const t = state.immortal.territory;
  if (!t.regionId || state.player.realm < TERRITORY_REALM) return 'You hold no territory.';
  if (territoryChallenged(state, now)) return 'Immortals have come for your land. Meet them before its tribute can come in.';
  if (t.plunderedUntil && localDateKey(now) <= t.plunderedUntil) return `Your land was plundered. Its tribute comes again after ${t.plunderedUntil}.`;
  if (t.tributeDay === localDateKey(now)) return 'Its tribute has come in today. Tomorrow.';
  return null;
}

export function collectLandTribute(ctx: GameContext, now: number): boolean {
  const s = ctx.state;
  if (landTributeBlocker(s, now)) return false;
  const t = tributeOfLand(s);
  for (const i of t.items) addItem(s, i.itemId, i.qty);
  earnStones(s, t.stones, 'Immortal powers');
  s.immortal.territory.tributeDay = localDateKey(now);
  addStat(s, 'landTributes');
  ctx.log(`👑 Your territory sends its tribute${t.items.length ? `: ${t.items.map((i) => `${i.qty}× ${ITEMS[i.itemId].name}`).join(', ')}` : ''}, and spirit stones.`, 'success');
  ctx.invalidate();
  return true;
}

/** Meet the immortals who have come for your land. */
export function defendTerritory(ctx: GameContext, now: number): { won: boolean } | null {
  const s = ctx.state;
  if (!territoryChallenged(s, now)) return null;
  const t = s.immortal.territory;
  t.answeredDay = localDateKey(now);
  const foe = monsterDuelStats(monsterFor(CHALLENGER, Math.min(s.player.realm, REALMS.length - 1), 3));
  const r = simulateFight(s.rng, playerDuelStats(ctx), s.player.hp, foe, foe.maxHp, TERRITORY_FIGHT_SEC);
  s.player.hp = Math.max(1, r.playerHp);
  if (r.won) {
    addStat(s, 'territoryDefended');
    ctx.log('👑 The immortals who came for your land go home without it.', 'success');
  } else {
    const until = new Date(now + PLUNDER_DAYS * DAY_MS);
    t.plunderedUntil = localDateKey(until.getTime());
    ctx.log(`👑 They beat you, and plunder your land on their way out. Its tribute will not come for ${PLUNDER_DAYS} days.`, 'warning');
  }
  ctx.invalidate();
  return { won: r.won };
}

// ── A retinue (Immortal King) ────────────────────────────
//
// An Immortal King raises immortal guards, up to three. Each fights beside them (systems/allies.ts)
// or goes out on an eight-hour campaign and comes back with the band's rare materials and stones.

export const RETINUE_REALM = 14;
export const RETINUE_MAX = 3;
export const GUARD_POWER = 0.3;
export const CAMPAIGN_SEC = 8 * 3600;
const FRAGMENT = 'dao_fragment';
export const guardCost = (n: number) => ({ fragments: 3 + 2 * n, stones: 2e10 * (n + 1) });

export function recruitBlocker(state: GameState): string | null {
  if (state.player.realm < RETINUE_REALM) return `Immortal guards kneel to an Immortal King, from ${REALMS[RETINUE_REALM].name}.`;
  const n = state.immortal.retinue.length;
  if (n >= RETINUE_MAX) return `Your retinue is ${RETINUE_MAX} strong, as many as answer to one king.`;
  const cost = guardCost(n);
  if (itemCount(state, FRAGMENT) < cost.fragments) return `Needs ${cost.fragments} ${ITEMS[FRAGMENT].name}s; you have ${itemCount(state, FRAGMENT)}.`;
  if (state.spiritStones < cost.stones) return `Needs ${amount(cost.stones)} spirit stones.`;
  return null;
}

export function recruitGuard(ctx: GameContext): boolean {
  const s = ctx.state;
  if (recruitBlocker(s)) return false;
  const cost = guardCost(s.immortal.retinue.length);
  removeItem(s, FRAGMENT, cost.fragments);
  spendStones(s, cost.stones, 'Immortal powers');
  const name = `${DISCIPLE_SURNAMES[randInt(s.rng, 0, DISCIPLE_SURNAMES.length - 1)]} ${DISCIPLE_GIVEN[randInt(s.rng, 0, DISCIPLE_GIVEN.length - 1)]}`;
  s.immortal.retinue.push({ name, campaignAt: -1 });
  addStat(s, 'guardsRaised');
  ctx.log(`🛡️ ${name}, an immortal of your court, swears to guard you.`, 'realm');
  ctx.invalidate();
  return true;
}

/** Whether a guard is out on campaign, and how long until they are back (game seconds). */
export function campaignLeft(state: GameState, i: number): number | null {
  const g = state.immortal.retinue[i];
  if (!g || g.campaignAt < 0) return null;
  return Math.max(0, g.campaignAt + CAMPAIGN_SEC - state.time.worldSec);
}

export function sendOnCampaign(ctx: GameContext, i: number): boolean {
  const s = ctx.state;
  const g = s.immortal.retinue[i];
  if (!g || g.campaignAt >= 0 || s.player.realm < RETINUE_REALM) return false;
  g.campaignAt = s.time.worldSec;
  ctx.log(`🛡️ ${g.name} rides out on campaign, and will be back in eight hours.`, 'info');
  ctx.invalidate();
  return true;
}

/** A guard back from campaign: what they brought, and they take their place beside you again. */
export function welcomeBack(ctx: GameContext, i: number): boolean {
  const s = ctx.state;
  const g = s.immortal.retinue[i];
  if (!g || campaignLeft(s, i) !== 0) return false;
  g.campaignAt = -1;
  const fragments = randInt(s.rng, 2, 4);
  addItem(s, FRAGMENT, fragments);
  const stones = Math.round(REALMS[s.player.realm].stats.maxQi * 8);
  earnStones(s, stones, 'Immortal powers');
  addStat(s, 'campaignsWon');
  ctx.log(`🛡️ ${g.name} comes back from campaign with ${fragments}× ${ITEMS[FRAGMENT].name} and spirit stones.`, 'loot');
  ctx.invalidate();
  return true;
}

/** The guards at your side, as allies in a fight. */
export function retinueAllies(state: GameState): { name: string; icon: string; power: number }[] {
  if (state.player.realm < RETINUE_REALM) return [];
  return state.immortal.retinue.filter((g) => g.campaignAt < 0).map((g) => ({ name: g.name, icon: '🛡️', power: GUARD_POWER }));
}

// ── Edicts (Immortal Emperor) ────────────────────────────
//
// Once a day an Immortal Emperor can decree one rule of their world changed, for a day.

export const EDICT_REALM = 15;
const EDICT_BUFF = 'edict';
export const EDICTS = {
  plenty: { name: 'Let the earth give twice', modifiers: [{ key: 'gatherYieldPct', value: 40 }, { key: 'farmingYieldPct', value: 40 }] as Modifier[] },
  war: { name: 'Let every blade cut deeper', modifiers: [{ key: 'attackPct', value: 20 }, { key: 'critChancePct', value: 5 }] as Modifier[] },
  qi: { name: 'Let qi run to me', modifiers: [{ key: 'cultivationPct', value: 25 }] as Modifier[] },
  craft: { name: 'Let every hand be quick', modifiers: [{ key: 'skillSpeedPct', value: 25 }, { key: 'craftQualityFlat', value: 5 }] as Modifier[] },
  fortune: { name: 'Let fortune favour the throne', modifiers: [{ key: 'luckFlat', value: 10 }, { key: 'lootChancePct', value: 20 }] as Modifier[] },
  insight: { name: 'Let the Dao speak plainly', modifiers: [{ key: 'insightPct', value: 30 }] as Modifier[] },
} as const;
export type Edict = keyof typeof EDICTS;

export function edictBlocker(state: GameState, now: number): string | null {
  if (state.player.realm < EDICT_REALM) return `Only an Immortal Emperor issues edicts, from ${REALMS[EDICT_REALM].name}.`;
  if (state.immortal.edictDay === localDateKey(now)) return 'You have issued today’s edict. Tomorrow.';
  return null;
}

export function issueEdict(ctx: GameContext, kind: Edict, now: number): boolean {
  const s = ctx.state;
  const def = EDICTS[kind];
  if (!def || edictBlocker(s, now)) return false;
  s.immortal.edictDay = localDateKey(now);
  s.buffs = s.buffs.filter((b) => b.id !== EDICT_BUFF);
  s.buffs.push({ id: EDICT_BUFF, name: `Edict: ${def.name.toLowerCase()}`, kind: 'pill', modifiers: def.modifiers.map((m) => ({ ...m })), remainingSec: 86_400 });
  addStat(s, 'edictsIssued');
  ctx.log(`📯 You issue an edict: ${def.name.toLowerCase()}. For a day, your world obeys.`, 'realm');
  ctx.invalidate();
  return true;
}

// ── An art of your own (Immortal Venerate) ───────────────
//
// An Immortal Venerate can write an art of their own: named by them, built from three Daos they
// have mastered, giving what each gives again as if it had ART_LEVELS more levels. Written for Dao
// Fragments, and rewritten at most once a week.

export const ART_REALM = 16;
export const ART_DAOS = 3;
export const ART_LEVELS = 2;
export const ART_COST = 5;
export const ART_NAME_MAX = 32;
const WEEK_MS = 7 * DAY_MS;

export function artBlocker(state: GameState, name: string, daos: DaoId[], now: number): string | null {
  if (state.player.realm < ART_REALM) return `An art of your own is written from ${REALMS[ART_REALM].name}.`;
  const n = name.trim();
  if (!n) return 'Name your art.';
  if (n.length > ART_NAME_MAX) return `A name of ${ART_NAME_MAX} letters at most.`;
  if (daos.length !== ART_DAOS || new Set(daos).size !== ART_DAOS) return `Build it from ${ART_DAOS} different Daos.`;
  if (daos.some((id) => !DAOS[id] || (state.daos[id]?.level ?? 0) < MAX_DAO_LEVEL)) return 'Only from Daos you have mastered.';
  if (state.immortal.artAt >= 0 && now - state.immortal.artAt < WEEK_MS) return 'An art takes a week to settle before it can be written again.';
  if (itemCount(state, FRAGMENT) < ART_COST) return `Needs ${ART_COST} ${ITEMS[FRAGMENT].name}s; you have ${itemCount(state, FRAGMENT)}.`;
  return null;
}

export function writeArt(ctx: GameContext, name: string, daos: DaoId[], now: number): boolean {
  const s = ctx.state;
  if (artBlocker(s, name, daos, now)) return false;
  removeItem(s, FRAGMENT, ART_COST);
  s.immortal.art = { name: name.trim(), daos: [...daos] };
  s.immortal.artAt = now;
  addStat(s, 'artsWritten');
  ctx.log(`✒️ You write an art of your own, the ${name.trim()}, out of the ${daos.map((id) => DAOS[id].name).join(', the ')}.`, 'realm');
  ctx.invalidate();
  return true;
}

// ── What they give ───────────────────────────────────────

/**
 * What a Law of these two Daos gives, the same bonus from both added together (roadmap stage 40,
 * Aaru: see what fusing two Daos grants before fusing them). Read by the Law itself and its preview.
 */
export function lawModifiers(pair: [DaoId, DaoId]): Modifier[] {
  const sum = new Map<Modifier['key'], number>();
  for (const id of pair) for (const m of DAOS[id]?.perLevel ?? []) sum.set(m.key, (sum.get(m.key) ?? 0) + m.value * LAW_LEVELS);
  return [...sum].map(([key, value]) => ({ key, value: Math.round(value * 100) / 100 }));
}

/** Your Laws, as bonus sources: both Daos' gifts again, as if each had LAW_LEVELS more levels. */
export function immortalSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  if (state.player.realm < LAW_REALM) return [];
  const out = state.immortal.laws
    .filter(([a, b]) => DAOS[a] && DAOS[b])
    .map((pair) => ({
      source: lawName(pair),
      modifiers: lawModifiers(pair),
    }));
  const art = state.immortal.art;
  if (art && state.player.realm >= ART_REALM) {
    out.push({
      source: `Your art, the ${art.name}`,
      modifiers: art.daos.filter((id) => DAOS[id]).flatMap((id) => DAOS[id].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * ART_LEVELS * 100) / 100 }))),
    });
  }
  return out;
}
