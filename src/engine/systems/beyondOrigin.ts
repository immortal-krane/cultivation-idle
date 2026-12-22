import { an } from '../numText';
import { DISCIPLE_BACKGROUNDS } from '../../data/discipleStories';
import { monsterFor, type Blueprint } from '../../data/highRealms';
import { PRINCIPLE_BY_ID, PRINCIPLE_SLOTS } from '../../data/principles';
import { UNIVERSES } from '../../data/universe';
import { ITEMS } from '../../data/items';
import { DISCIPLE_CANDIDATE_POOL } from '../../data/lineage';
import { DISCIPLE_GIVEN, DISCIPLE_SURNAMES } from '../../data/ownSect';
import { REALMS, realmTitle } from '../../data/realms';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import type { MonsterDef, SkillId } from '../../data/types';
import { chance, randInt } from '../rng';
import { addStat, type GameContext, type GameState, type PersonalDiscipleState, earnStones } from '../state';
import { CHAOS_TEMPER_MAX, PRIMORDIAL, WELL_FILL_SEC, WELL_REALM } from './beyond';
import { addItem } from './inventory';
import { fightOdds, monsterDuelStats, simulateFight } from './quickFight';
import { playerDuelStats } from './rivals';
import { skillLevel } from './skills';
import { localDateKey } from './time';

// What the last realms of chaos and the first of origin have of their own (the owner's plan,
// 2026-10-30), after systems/beyond.ts:
//
//   Chaos Emperor: life in your universe. Its peoples raise sects, and once a day send you what you ask.
//   Chaos Supreme: the Chaos Tribulation, a storm that comes as something to fight, once a day.
//   Origin Lord: the Origin Well, which fills as time passes and gives a little of every resource.
//   Origin Sovereign: rewriting principles. Two of the world's rules bent your way, at a price.
//   Boundless Transcendent: across universes. Once a day, into a friend's universe, and back with one
//   of its shapes for a day.
//
// (Origin Emperor's second universe, and Genesis Supreme's unmaking and remaking, are the universe's
// own: systems/universe.ts.)

const LAW = 'law_shard';
const THREAD = 'severed_thread';

// ── Life in your universe (Chaos Emperor) ────────────────
//
// Your universe has peoples now, and they have raised sects, and the sects remember who made the
// world. Once a day they send what you ask of them: offerings of primordial qi, relics, or a child
// of theirs born with a heavenly root, to stand at your door as a disciple. The more of the universe
// you have forged, the more they have to send.

export const TRIBUTE_REALM = 27;
export const TRIBUTES = {
  qi: { name: 'Offerings of primordial qi', says: 'Their altars gather what was here before heaven, and send it up to you.' },
  relics: { name: 'Relics of their sects', says: 'Shards of the laws you set in their world, and threads of fate cut in it.' },
  disciple: { name: 'A disciple of their own', says: 'A child of your universe with a heavenly root comes to your door, asking to be taught.' },
} as const;
export type Tribute = keyof typeof TRIBUTES;
/** How many may stand at your door at once, the universe's children among them. */
const DOOR_LIMIT = DISCIPLE_CANDIDATE_POOL + 2;

/** The epochs of your universe forged: how much world its peoples have. */
const epochs = (state: GameState) => state.legacy.universe.epoch;

/** What a tribute of this kind holds now, for the page and the giving. */
export function tributeOf(state: GameState, kind: Tribute): { items: { itemId: string; qty: number }[]; stones: number } {
  const e = Math.max(1, epochs(state));
  const stones = Math.round(REALMS[state.player.realm].stats.maxQi * 20 * e);
  if (kind === 'qi') return { items: [{ itemId: PRIMORDIAL, qty: 2 + e }], stones };
  if (kind === 'relics') return { items: [{ itemId: LAW, qty: 1 + Math.floor(e / 3) }, { itemId: THREAD, qty: e }], stones };
  return { items: [], stones };
}

/** Why your peoples cannot send this now, or null. */
export function tributeBlocker(state: GameState, kind: Tribute, now: number): string | null {
  if (state.player.realm < TRIBUTE_REALM) return `The peoples of your universe kneel to ${an(realmTitle(TRIBUTE_REALM))}.`;
  if (state.beyond.tributeDay === localDateKey(now)) return 'They have sent their tribute today. Tomorrow.';
  if (kind === 'disciple' && state.lineage.candidates.length >= DOOR_LIMIT) return 'Enough are already waiting at your door to be taught.';
  return null;
}

function childOfYourUniverse(ctx: GameContext): PersonalDiscipleState {
  const s = ctx.state;
  return {
    uid: s.lineage.nextUid++,
    name: `${DISCIPLE_SURNAMES[randInt(s.rng, 0, DISCIPLE_SURNAMES.length - 1)]} ${DISCIPLE_GIVEN[randInt(s.rng, 0, DISCIPLE_GIVEN.length - 1)]}`,
    gender: chance(s.rng, 0.5) ? 'male' : 'female',
    grade: 'heavenly',
    realm: 0,
    progress: 0,
    taughtCount: 0,
    takenAt: 0,
    background: DISCIPLE_BACKGROUNDS[randInt(s.rng, 0, DISCIPLE_BACKGROUNDS.length - 1)].id,
    closeness: 0,
    read: 0,
    choice: null,
    timeDate: null,
  };
}

export function receiveTribute(ctx: GameContext, kind: Tribute, now: number): boolean {
  const s = ctx.state;
  if (!TRIBUTES[kind] || tributeBlocker(s, kind, now)) return false;
  s.beyond.tributeDay = localDateKey(now);
  const t = tributeOf(s, kind);
  for (const i of t.items) addItem(s, i.itemId, i.qty);
  earnStones(s, t.stones, 'Your universe');
  addStat(s, 'tributesReceived');
  if (kind === 'disciple') {
    const child = childOfYourUniverse(ctx);
    s.lineage.candidates.push(child);
    ctx.log(`🙇 The sects of your universe send ${child.name}, born under a sky you hung, with a heavenly root. They wait at your door to be taught.`, 'realm');
  } else {
    ctx.log(`🙇 The peoples of your universe send their tribute: ${t.items.map((i) => `${i.qty}× ${ITEMS[i.itemId].name}`).join(', ')}, and spirit stones.`, 'success');
  }
  ctx.invalidate();
  return true;
}

// ── The Chaos Tribulation (Chaos Supreme) ────────────────
//
// Heaven's storms stopped being a match for a Chaos Supreme long ago, so chaos sends its own, and it
// does not come as lightning: it comes as something with a shape, to be fought. Once a day you can
// call it down. Beaten, it tempers you (systems/beyond.ts, CHAOS_TEMPER), harder each time, nine
// times a life; and each time it comes back stronger.

export const CHAOS_STORM_REALM = 28;
/** How much stronger the storm comes for each time it has been beaten. */
export const STORM_GROWTH = 0.12;
const STORM_FIGHT_SEC = 1800;
const STORM: Blueprint = {
  name: 'The Chaos Tribulation',
  icon: '🌪️',
  element: null,
  damageType: 'qi',
  boss: true,
  bulk: 1.2,
  description: 'Not lightning: chaos, given a shape and sent to see whether you can stand against the thing everything came out of.',
};

/** The storm as it comes to you now: a boss of your own realm, stronger for each time it has fallen. */
export function chaosStorm(state: GameState): MonsterDef {
  const m = monsterFor(STORM, state.player.realm, 6);
  const grow = 1 + STORM_GROWTH * state.beyond.chaosTempered;
  return { ...m, id: 'chaosTribulation', hp: m.hp * grow, attack: m.attack * grow, loot: [] };
}

export function stormBlocker(state: GameState, now: number): string | null {
  if (state.player.realm < CHAOS_STORM_REALM) return `Chaos sends its storm to ${an(realmTitle(CHAOS_STORM_REALM))}.`;
  if (state.beyond.stormDay === localDateKey(now)) return 'You have faced it today. It will come again tomorrow.';
  return null;
}

/** Your chance against the storm as you stand now. */
export function stormOdds(ctx: GameContext): number {
  const enemy = monsterDuelStats(chaosStorm(ctx.state));
  return fightOdds(playerDuelStats(ctx), ctx.state.player.hp, enemy, STORM_FIGHT_SEC, 40);
}

export function faceChaosStorm(ctx: GameContext, now: number): { won: boolean } | null {
  const s = ctx.state;
  if (stormBlocker(s, now)) return null;
  s.beyond.stormDay = localDateKey(now);
  const enemy = monsterDuelStats(chaosStorm(s));
  const r = simulateFight(s.rng, playerDuelStats(ctx), s.player.hp, enemy, enemy.maxHp, STORM_FIGHT_SEC);
  s.player.hp = Math.max(1, r.playerHp);
  if (!r.won) {
    ctx.log('🌪️ The Chaos Tribulation passes over you, and you are still standing, just. It will come again tomorrow.', 'warning');
    ctx.invalidate();
    return { won: false };
  }
  addStat(s, 'chaosTribulationsBeaten');
  addItem(s, PRIMORDIAL, 3);
  if (s.beyond.chaosTempered < CHAOS_TEMPER_MAX) {
    s.beyond.chaosTempered++;
    ctx.log(`🌪️ You beat the Chaos Tribulation down, and what it was made of stays in you: tempered by chaos ${s.beyond.chaosTempered} of ${CHAOS_TEMPER_MAX}.`, 'success');
  } else {
    ctx.log('🌪️ You beat the Chaos Tribulation down again. It has nothing left to teach your body, and leaves primordial qi behind.', 'success');
  }
  ctx.invalidate();
  return { won: true };
}

// ── The Origin Well (Origin Lord) ────────────────────────
//
// An Origin Lord finds the spring everything begins at, and a little of it wells up wherever they
// are. It fills as time passes, online and away (systems/beyond.ts, fillWell), and each draw gives a
// little of every resource: the best that every gathering profession of yours can bring in, as if it
// had worked a while, with primordial qi and a shard of chaos law besides.

/** How many turns of each gathering profession's best work a draw holds. */
export const WELL_ACTIONS = 25;

/** The work each gathering profession would do for you: its best that needs nothing put in. */
function bestGathering(state: GameState, skill: SkillId) {
  const acts = Object.values(SKILL_ACTIONS)
    .filter((a) => a.skill === skill && a.inputs.length === 0 && a.outputs.length > 0 && (a.realmReq ?? 0) <= state.player.realm)
    .sort((a, b) => a.level - b.level);
  const level = skillLevel(state, skill);
  return acts.filter((a) => a.level <= level).pop() ?? acts[0] ?? null;
}

/** What one draw from the well holds now. */
export function wellDraw(state: GameState): { itemId: string; qty: number }[] {
  const out = new Map<string, number>();
  for (const skill of Object.values(SKILLS)) {
    if (skill.kind !== 'gathering') continue;
    const act = bestGathering(state, skill.id);
    if (!act) continue;
    for (const o of act.outputs) out.set(o.itemId, (out.get(o.itemId) ?? 0) + Math.max(1, Math.round(o.qty * (o.chance ?? 1) * WELL_ACTIONS)));
  }
  out.set(PRIMORDIAL, (out.get(PRIMORDIAL) ?? 0) + 2);
  out.set(LAW, (out.get(LAW) ?? 0) + 1);
  return [...out].map(([itemId, qty]) => ({ itemId, qty }));
}

/** How many draws are waiting in the well. */
export function wellReady(state: GameState): number {
  return Math.floor(state.beyond.wellSec / WELL_FILL_SEC);
}

export function drawFromWell(ctx: GameContext): boolean {
  const s = ctx.state;
  if (s.player.realm < WELL_REALM || wellReady(s) < 1) return false;
  s.beyond.wellSec -= WELL_FILL_SEC;
  const drawn = wellDraw(s);
  for (const d of drawn) addItem(s, d.itemId, d.qty);
  addStat(s, 'wellDraws');
  ctx.log(`⛲ You draw from the Origin Well: ${drawn.map((d) => `${d.qty}× ${ITEMS[d.itemId].name}`).join(', ')}.`, 'loot');
  ctx.invalidate();
  return true;
}

// ── Rewriting principles (Origin Sovereign) ──────────────
//
// The first principles of the world are an Origin Sovereign's to rewrite, for themselves: two at a
// time, each a trade (data/principles.ts), rewritten once a day. What they give is counted in
// systems/beyond.ts, beyondSources.

export const PRINCIPLE_REALM = 30;

/** Why the principles cannot be rewritten to these now, or null. */
export function principleBlocker(state: GameState, ids: string[], now: number): string | null {
  if (state.player.realm < PRINCIPLE_REALM) return `The world’s principles are an ${realmTitle(PRINCIPLE_REALM)}’s to rewrite.`;
  if (ids.length > PRINCIPLE_SLOTS) return `${PRINCIPLE_SLOTS} at a time.`;
  if (new Set(ids).size !== ids.length || ids.some((id) => !PRINCIPLE_BY_ID[id])) return 'Each principle once.';
  if ([...ids].sort().join() === [...state.beyond.principles].sort().join()) return 'The world already runs that way.';
  if (state.beyond.principleDay === localDateKey(now)) return 'You rewrote the principles today. Tomorrow.';
  return null;
}

export function rewritePrinciples(ctx: GameContext, ids: string[], now: number): boolean {
  const s = ctx.state;
  if (principleBlocker(s, ids, now)) return false;
  s.beyond.principles = [...ids];
  s.beyond.principleDay = localDateKey(now);
  addStat(s, 'principlesRewritten');
  ctx.log(
    ids.length ? `📝 You rewrite the world’s principles for yourself: ${ids.map((id) => PRINCIPLE_BY_ID[id].name.toLowerCase()).join('; ')}.` : '📝 You let the world run on its own principles again.',
    'realm',
  );
  ctx.invalidate();
  return true;
}

// ── Across universes (Boundless Transcendent) ────────────
//
// Space and the walls between universes are rooms a Boundless Transcendent has walked out of. Once a
// day they can step into a friend's universe (online: platform/friends.ts, friendUniverse) and
// carry one of the shapes it took back with them, its bonus theirs for a day. What the friend's
// universe holds comes from the server, so only a shape the game itself knows is ever taken.

export const ACROSS_REALM = 33;
export const ACROSS_SEC = 86_400;
const ACROSS_BUFF = 'acrossUniverses';

/** Every shape any universe can take, by id. */
const ANY_SHAPE = Object.fromEntries(
  Object.values(UNIVERSES).flatMap((u) => u.epochs.flatMap((e) => e.shapes.map((sh) => [sh.id, { shape: sh, epoch: e }] as const))),
);

/** The shapes of a friend's universe the game knows, from what the server sent. */
export function knownShapes(ids: unknown): { id: string; name: string; epoch: string }[] {
  if (!Array.isArray(ids)) return [];
  return ids.filter((id): id is string => typeof id === 'string' && !!ANY_SHAPE[id]).map((id) => ({ id, name: ANY_SHAPE[id].shape.name, epoch: ANY_SHAPE[id].epoch.name }));
}

export function acrossBlocker(state: GameState, now: number): string | null {
  if (state.player.realm < ACROSS_REALM) return `Only ${an(realmTitle(ACROSS_REALM))} walks between universes.`;
  if (state.beyond.acrossDay === localDateKey(now)) return 'You have crossed into another universe today. Tomorrow.';
  return null;
}

/** Bring one shape of a friend's universe back for a day. */
export function borrowShape(ctx: GameContext, friend: string, shapeId: string, now: number): boolean {
  const s = ctx.state;
  const found = ANY_SHAPE[shapeId];
  if (!found || acrossBlocker(s, now)) return false;
  const who = friend.trim().slice(0, 24) || 'a friend';
  s.beyond.acrossDay = localDateKey(now);
  s.buffs = s.buffs.filter((b) => b.id !== ACROSS_BUFF);
  s.buffs.push({ id: ACROSS_BUFF, name: `${found.shape.name}, from ${who}’s universe`, kind: 'pill', modifiers: found.shape.modifiers.map((m) => ({ ...m })), remainingSec: ACROSS_SEC });
  addStat(s, 'universesVisited');
  ctx.log(`🌐 You walk into ${who}’s universe, through the ${found.epoch.name}, and come back with ${found.shape.name.toLowerCase()} about you for a day.`, 'success');
  ctx.invalidate();
  return true;
}
