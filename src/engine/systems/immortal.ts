import { DAOS, daoInsightBar, type DaoId } from '../../data/daos';
import { monsterFor, type Blueprint } from '../../data/highRealms';
import { ITEMS, gradedItemId, isGraded } from '../../data/items';
import { REGION_MAP } from '../../data/map';
import { REALMS } from '../../data/realms';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import { chance, randInt } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { computeTotals } from '../modifiers';
import { playerStats } from '../stats';
import { feedDaos, masteredDaos } from './dao';
import { addItem } from './inventory';
import { effectiveLuck, luckChanceMult } from './luck';
import { currentRegionId } from './place';
import { monsterDuelStats, simulateFight } from './quickFight';
import { playerDuelStats } from './rivals';
import { canPerform, effectiveInterval, gainSkillXp, skillLevel } from './skills';
import { localDateKey } from './time';

// What the immortal realms have of their own (the owner's plan of 2026-10-30), from Void Refinement
// to Immortal Venerate: something for each, as the realms past Dao Ancestor have (systems/beyond.ts).
//
//   Void Refinement: Void Rifts. Two open somewhere in the mortal world each day; step in and hunt.
//   Body Integration: an avatar. A second self works a gathering profession while you do anything.
//   Great Ascension: Dao lectures. Once a day, teach a Dao you know well to whoever comes to hear.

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
  for (let i = 0; out.length < Math.min(RIFTS_A_DAY, open.length) && i < 50; i++) {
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
  if (state.player.hp < playerStats(state, computeTotals(state)).maxHp * 0.5) return 'You are too hurt to step into the void.';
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
  s.spiritStones += stones;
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

/** Why your avatar cannot take up this work, or null. */
export function avatarBlocker(state: GameState, actionId: string): string | null {
  if (state.player.realm < AVATAR_REALM) return `An avatar comes at ${REALMS[AVATAR_REALM].name}.`;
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
  if (!a.actionId || s.player.realm < AVATAR_REALM) return;
  const def = SKILL_ACTIONS[a.actionId];
  if (!def || !canPerform(s, def).ok) return;
  a.progressSec += dt * AVATAR_SPEED;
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
  s.spiritStones += stones;
  if (s.ownSect.founded) s.ownSect.lectures = (s.ownSect.lectures ?? 0) + 1;
  addStat(s, 'lecturesGiven');
  ctx.log(`📜 You lecture on the ${DAOS[dao].name} to ${crowd.toLocaleString()} cultivators. They argue, and you understand it better for it; they leave donations behind.`, 'success');
  ctx.invalidate();
  return true;
}

/** The levels each gathering profession's avatar work can take, for the page. */
export function avatarChoices(state: GameState) {
  return Object.values(SKILL_ACTIONS)
    .filter((a) => SKILLS[a.skill].kind === 'gathering' && !a.inputs.length && skillLevel(state, a.skill) >= a.level && (a.realmReq ?? 0) <= state.player.realm)
    .sort((a, b) => a.skill.localeCompare(b.skill) || b.level - a.level);
}
