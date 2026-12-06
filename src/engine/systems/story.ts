import { birthLuckCap, holds } from './disciplines';
import { LANDMARKS } from '../../data/explore';
import { finishedThisLife } from './routes';
import type { RouteId } from '../../data/routes';
import { ITEMS } from '../../data/items';
import { REGIONS } from '../../data/combat';
import { REALMS, realmStageName } from '../../data/realms';
import { SKILLS } from '../../data/skills';
import { ORIGINS, STORY_BEAT_BY_ID, STORY_BEATS, STORY_ORDER, type OriginId, type StoryBeat, type StoryChoice, type StoryEffect, type StoryTrigger } from '../../data/story';
import { SECT_BY_ID } from '../../data/sects';
import { COMPANION_BY_ID } from '../../data/companions';
import { randInt } from '../rng';
import { earnStones, spendStones, type GameContext, type GameState } from '../state';
import { isAtBottleneck } from './cultivation';
import { itemCount, removeItem } from './inventory';
import { addKarma } from './karma';
import { isUnlocked } from './tutorial';
import { tickTravellers } from './travellers';
import { amount } from '../numText';
import { witness } from './natures';

// The story (data/story.ts): watching for each beat's moment, queueing it, and remembering it.

/** One of the six origins, drawn when a cultivator is made. */
export function rollOrigin(state: GameState): OriginId {
  return ORIGINS[randInt(state.rng, 0, ORIGINS.length - 1)].id;
}

export function triggered(state: GameState, t: StoryTrigger): boolean {
  const s = state;
  switch (t.kind) {
    case 'start':
      return s.created;
    case 'realm':
      return s.player.realm >= t.min;
    case 'stage':
      return s.player.realm > t.realm || (s.player.realm === t.realm && s.player.stage >= t.stage);
    case 'cycles':
      return (s.stats.cycles ?? 0) >= t.min;
    case 'unlocked':
      return isUnlocked(s, t.page);
    case 'sect':
      return s.sect.id !== null;
    case 'bottleneck':
      return isAtBottleneck(s);
    case 'duelWon':
      // A rival's record is kept from your side: `wins` are duels you won.
      return Object.values(s.rivals).some((r) => r.wins > 0);
    case 'secretRealm':
      return (s.stats.secretRealmRuns ?? 0) > 0;
    case 'visited':
      return s.map.visited.includes(t.region);
    case 'landmark':
      return s.walk.landmarks.some((id) => LANDMARK_REGION[id] === t.region);
    case 'auctionWon':
      return s.auction.lotsWon > 0;
    case 'opportunity':
      return (s.stats.opportunitiesResolved ?? 0) > 0;
    case 'skill':
      return (s.skills[t.skill as keyof GameState['skills']]?.xp ?? 0) > 0;
    case 'heartDemon':
      return s.heartDemon.trials > 0;
    case 'partner':
      return !!s.companions.partner;
  }
}

const LANDMARK_REGION: Record<string, string> = Object.fromEntries(LANDMARKS.map((l) => [l.id, l.regionId]));

/**
 * The choice made at a choice beat, once it has been told: the one picked, or for a cultivator who
 * was never asked (they had climbed past it before it was written), the road the story first had.
 */
export function choiceMade(state: GameState, beatId: string): string | null {
  const st = state.story;
  if (!st.seen.includes(beatId)) return null;
  return st.choices[beatId] ?? STORY_BEAT_BY_ID[beatId]?.default ?? null;
}

/** Whether a beat lies on the road this cultivator's choices have taken. */
export function onRoad(state: GameState, b: StoryBeat): boolean {
  const holds = (c: { beat: string; choice: string[] }) => {
    const made = choiceMade(state, c.beat);
    return made !== null && c.choice.includes(made);
  };
  return (b.if ?? []).every(holds) && (!b.ifAny?.length || b.ifAny.some(holds));
}

/** Whether a beat could come to this cultivator at all, its moment aside. */
function waiting(state: GameState, b: StoryBeat): boolean {
  const st = state.story;
  if (st.seen.includes(b.id) || st.queue.includes(b.id)) return false;
  if (b.origin && b.origin !== st.origin) return false;
  if (b.notOrigin && b.notOrigin === st.origin) return false;
  // The sealed world's story, or the world after it: never both in one life.
  if ((b.world ?? null) !== (st.world ?? null)) return false;
  if (b.after && !b.after.every((id) => st.seen.includes(id))) return false;
  if (b.afterAny && !b.afterAny.some((id) => st.seen.includes(id))) return false;
  // Either telling of the origin's beat: its first road (`_5`) or its other one (`_5b`).
  if (b.afterOrigin && !st.seen.some((id) => id === `${st.origin}_${b.afterOrigin}` || id === `${st.origin}_${b.afterOrigin}b`)) return false;
  return onRoad(state, b);
}

/** Whether a beat belongs to this cultivator and its moment, and what comes before it, has come. */
function due(state: GameState, b: StoryBeat): boolean {
  if (!waiting(state, b)) return false;
  // While the opening tour runs, only the chapters a life begins with are told: one that waited on play
  // (the first qi cycle, which the tour itself asks for) would cut into the tour, since the story always
  // comes first (App.tsx). It is told the moment the tour is done or skipped.
  if (b.when.kind !== 'start' && !state.tutorial.opened) return false;
  if (b.before !== undefined && state.player.realm >= b.before) return false;
  return triggered(state, b.when);
}

/** A beat this cultivator has climbed past: counted as seen without being shown (StoryBeat.before). */
function outgrown(state: GameState, b: StoryBeat): boolean {
  return b.before !== undefined && state.player.realm >= b.before && waiting(state, b);
}

/**
 * Queue whatever has come due. Chronicle lines are not shown in a window, only written into the
 * log, so they are seen the moment they happen. Cheap enough to run every tick: a few dozen checks.
 */
export function tickStory(g: GameContext): void {
  const s = g.state;
  if (!s.created || !s.story.origin) return;
  for (const id of STORY_ORDER) {
    const b = STORY_BEAT_BY_ID[id];
    if (outgrown(s, b)) {
      s.story.seen.push(b.id);
      if (b.mark !== 'chronicle') s.story.passed.push(b.id);
      continue;
    }
    if (!due(s, b)) continue;
    if (b.mark === 'chronicle') {
      for (const line of b.lines) g.log(`📜 ${fill(s, line.text)}`, 'realm');
      s.story.seen.push(b.id);
    } else {
      s.story.queue.push(b.id);
    }
  }
  tickTravellers(g);
}

/** The beat waiting to be shown, if any. */
export function currentBeat(state: GameState): StoryBeat | null {
  const id = state.story.queue[0];
  return id ? (STORY_BEAT_BY_ID[id] ?? null) : null;
}

/** Text with the cultivator's name, sect and Dao companion put in. */
export function fill(state: GameState, text: string): string {
  const sect = state.sect.id ? (SECT_BY_ID[state.sect.id]?.name ?? 'your sect') : 'your sect';
  const partner = (state.companions.partner && COMPANION_BY_ID[state.companions.partner]?.name) || 'your Dao companion';
  return text.replaceAll('{name}', state.player.name || 'you').replaceAll('{sect}', sect).replaceAll('{partner}', partner);
}

/** Why a choice cannot be made, or null. Only the spending ones can be refused. */
export function choiceBlocker(state: GameState, effect: StoryEffect | undefined): string | null {
  if (effect?.stones && effect.stones < 0 && state.spiritStones < -effect.stones) return `You have ${amount(Math.floor(state.spiritStones))} spirit stones.`;
  return null;
}

/** Read a beat and move on. A choice has to be made first (`chooseBeat`); its result is read here. */
export function dismissBeat(g: GameContext): void {
  const s = g.state;
  const b = currentBeat(s);
  if (!b || (b.choices?.length && !s.story.choices[b.id])) return;
  s.story.queue.shift();
  s.story.seen.push(b.id);
  g.invalidate();
}

/**
 * The ways a finished route opens of taking a beat's choices (roadmap stage 64): each is one of the
 * choices, worded and answered its own way, for a route finished in this life.
 */
export function earnedChoices(state: GameState, b: StoryBeat): { choice: StoryChoice; route: RouteId; label: string }[] {
  const out: { choice: StoryChoice; route: RouteId; label: string }[] = [];
  for (const c of b.choices ?? []) for (const e of c.earned ?? []) if (finishedThisLife(state, e.route)) out.push({ choice: c, route: e.route, label: e.label });
  return out;
}

/** What came of a choice, as it was taken: its own words, or a route's way of taking it. */
export function choiceResult(state: GameState, b: StoryBeat, c: StoryChoice): string[] {
  const route = state.story.earned?.[b.id];
  return (route && c.earned?.find((e) => e.route === route)?.result) || c.result;
}

export function chooseBeat(g: GameContext, choiceId: string, route?: RouteId): boolean {
  const s = g.state;
  const b = currentBeat(s);
  const c = b?.choices?.find((x) => x.id === choiceId);
  if (!b || !c || s.story.choices[b.id] || choiceBlocker(s, c.effect)) return false;
  const way = route ? c.earned?.find((e) => e.route === route) : undefined;
  if (route && (!way || !finishedThisLife(s, route))) return false;
  applyEffect(g, c.effect);
  // Stays on screen so its result can be read; dismissBeat moves on.
  s.story.choices[b.id] = c.id;
  if (way) (s.story.earned ??= {})[b.id] = way.route;
  g.log(`📜 ${b.title}: ${way ? way.label : c.label}.`, 'realm');
  g.invalidate();
  return true;
}

function applyEffect(g: GameContext, e: StoryEffect | undefined): void {
  if (!e) return;
  const s = g.state;
  const p = s.player;
  if (e.karma) {
    addKarma(g, e.karma, 'A choice in your story');
    witness(g, e.karma > 0 ? 'kind' : 'cruel', 'A choice in your story');
  }
  if (e.luck && !holds(s, 'noStar')) p.luck = Math.max(0, Math.min(birthLuckCap(s), p.luck + e.luck));
  if (e.daoHeart) p.daoHeart = Math.max(0, Math.min(100, p.daoHeart + e.daoHeart));
  const stones = e.stones ?? 0;
  if (stones > 0) earnStones(s, stones, 'The story');
  else if (stones < 0) spendStones(s, Math.min(s.spiritStones, -stones), 'The story');
  // Kept in the legacy, so every life after this one is born into the world this one made.
  if (e.seal) s.legacy.seal = e.seal;
  if (e.rootPurity) for (const el of p.root.elements) el.purity = Math.max(1, Math.min(100, el.purity + e.rootPurity));
  if (e.healingPills) {
    let left = e.healingPills;
    const pills = Object.keys(s.bank)
      .filter((id) => ITEMS[id]?.pill?.heal && itemCount(s, id) > 0)
      .sort((a, b) => ITEMS[a].sellPrice - ITEMS[b].sellPrice);
    for (const id of pills) {
      const n = Math.min(left, itemCount(s, id));
      removeItem(s, id, n);
      left -= n;
      if (left <= 0) break;
    }
  }
}

/** Every beat this cultivator has seen, in the order of the story, for reading again. */
export function seenBeats(state: GameState): StoryBeat[] {
  return STORY_BEATS.filter((b) => state.story.seen.includes(b.id) && b.mark !== 'chronicle').sort(
    (a, b) => STORY_ORDER.indexOf(a.id) - STORY_ORDER.indexOf(b.id),
  );
}

/**
 * For a save from before the story existed: an origin, and every beat whose moment has already
 * passed counted as seen (so a player in the middle of the climb is not handed a pile of old
 * chapters at once). They can still be read in the Codex.
 */
export function storyForExistingSave(state: GameState): GameState['story'] {
  const story: GameState['story'] = { origin: rollOrigin(state), seen: [], queue: [], choices: {}, world: null, aside: false, passed: [], company: [], parted: [], talks: 0, talkDay: 0, played: {} };
  const probe = { ...state, story };
  for (const id of STORY_ORDER) {
    const b = STORY_BEAT_BY_ID[id];
    if (b.origin && b.origin !== story.origin) continue;
    // Behind them: the opening, anything else that has already happened, and the moments of realms
    // they have climbed past. The realm they stand in now still gets its chapter. A choice passed
    // this way is not assumed either way; it is simply not asked.
    const passed = b.when.kind === 'start' || (triggered(probe, b.when) && !(b.when.kind === 'realm' && b.when.min >= state.player.realm));
    if (passed) {
      story.seen.push(id);
      if (b.when.kind !== 'start' && b.mark !== 'chronicle') story.passed.push(id);
    }
  }
  return story;
}

// ── The story remembered (roadmap stage 45, release 1) ────────────

/** Whether a beat was passed by unshown and has not been read since. */
export function wasPassed(state: GameState, beatId: string): boolean {
  return state.story.passed.includes(beatId);
}

/** A passed-by beat read from the Codex: it counts as read from now on. */
export function markRead(state: GameState, beatId: string): boolean {
  const i = state.story.passed.indexOf(beatId);
  if (i < 0) return false;
  state.story.passed.splice(i, 1);
  return true;
}

/** Who speaks first in a beat, if anyone: the person a lead points to. */
function firstSpeaker(state: GameState, b: StoryBeat): string | null {
  const who = b.lines.find((l) => l.who)?.who;
  return who ? fill(state, who) : null;
}

const STAGE_WORDS = ['Early', 'Middle', 'Late', 'Peak'];

/** When a trigger comes, in the player's words: "when you reach Core Formation". */
export function triggerText(t: StoryTrigger): string {
  const land = (id: string) => REGIONS.find((r) => r.id === id)?.name ?? 'a new land';
  switch (t.kind) {
    case 'start':
      return 'now';
    case 'realm':
      return `when you reach ${REALMS[t.min]?.name ?? 'a higher realm'}`;
    case 'stage':
      return `when you reach ${STAGE_WORDS[t.stage] ?? 'Early'} ${REALMS[t.realm]?.name ?? 'a higher realm'}`;
    case 'cycles':
      return 'after more cycles of cultivation';
    case 'unlocked':
      return 'when a new part of your path opens';
    case 'sect':
      return 'once you join a sect';
    case 'bottleneck':
      return 'at your next bottleneck';
    case 'duelWon':
      return 'after you win a duel on the Martial Stage';
    case 'secretRealm':
      return 'after you enter a secret realm';
    case 'visited':
      return `when you travel to ${land(t.region)}`;
    case 'landmark':
      return `when you find a landmark in ${land(t.region)}`;
    case 'auctionWon':
      return 'when you win a lot at auction';
    case 'opportunity':
      return 'after you settle an opportunity';
    case 'skill':
      return `once you take up ${SKILLS[t.skill as keyof typeof SKILLS]?.name ?? 'a new craft'}`;
    case 'heartDemon':
      return 'after you face your heart demon';
    case 'partner':
      return 'once a Dao companion stands beside you';
  }
}

export interface StoryLead {
  beatId: string;
  /** Who it concerns, when the beat names a speaker. */
  who: string | null;
  /** When it comes: "when you reach Core Formation". */
  when: string;
  act: StoryBeat['act'];
}

/**
 * The journal's leads: the next scenes on this cultivator's road, whose earlier scenes are all told
 * and whose moment has not come yet. Says who and when, never what, so nothing is spoiled.
 */
export function storyLeads(state: GameState, max = 4): StoryLead[] {
  const out: StoryLead[] = [];
  for (const id of STORY_ORDER) {
    const b = STORY_BEAT_BY_ID[id];
    if (b.mark === 'chronicle' || !waiting(state, b)) continue;
    if (b.before !== undefined && state.player.realm >= b.before) continue;
    out.push({ beatId: b.id, who: firstSpeaker(state, b), when: triggerText(b.when), act: b.act });
    if (out.length >= max) break;
  }
  return out;
}

/** Whether a beat could still come to this life, in any order: on its road, of its origin and world. */
function ahead(state: GameState, b: StoryBeat): boolean {
  const st = state.story;
  if (st.seen.includes(b.id)) return false;
  if (b.origin && b.origin !== st.origin) return false;
  if (b.notOrigin && b.notOrigin === st.origin) return false;
  if ((b.world ?? null) !== (st.world ?? null)) return false;
  if (b.before !== undefined && state.player.realm >= b.before) return false;
  return onRoad(state, b);
}

/** Whether a beat hangs on this choice at this beat. */
function hangsOn(b: StoryBeat, beatId: string, choiceId: string): boolean {
  return [...(b.if ?? []), ...(b.ifAny ?? [])].some((c) => c.beat === beatId && c.choice.includes(choiceId));
}

export interface ChoiceRecord {
  beat: StoryBeat;
  choice: StoryChoice;
  /** False when the cultivator had climbed past it and the story's first road was taken for them. */
  asked: boolean;
  /** Scenes already told that came of it, in story order. */
  cameOf: StoryBeat[];
  /** Whether more is still to come of it in this life. */
  open: boolean;
}

const storyIndex = (id: string) => STORY_ORDER.indexOf(id);

/** Every choice made in this life, with what came of it so far and whether more is still to come. */
export function choiceRecords(state: GameState): ChoiceRecord[] {
  const out: ChoiceRecord[] = [];
  for (const id of STORY_ORDER) {
    const b = STORY_BEAT_BY_ID[id];
    if (!b.choices?.length) continue;
    const made = choiceMade(state, id);
    const choice = made ? b.choices.find((c) => c.id === made) : undefined;
    if (!choice) continue;
    const later = STORY_BEATS.filter((x) => hangsOn(x, id, choice.id));
    out.push({
      beat: b,
      choice,
      asked: !!state.story.choices[id],
      cameOf: later.filter((x) => state.story.seen.includes(x.id)).sort((a, c) => storyIndex(a.id) - storyIndex(c.id)),
      open: later.some((x) => ahead(state, x)),
    });
  }
  return out;
}



/**
 * What the world says of the life before this one, at the start of a new life and in the Codex: how
 * that life ended, and the world the story's end left behind (roadmap stage 45).
 */
export function worldRemembers(state: GameState): string[] {
  const last = state.legacy.pastLives.at(-1);
  if (!last) return [];
  const where = realmStageName(last.realm, last.stage);
  const lines = [
    last.cause === 'oldAge'
      ? `In the teahouses they still tell of ${last.name}, who reached ${where} and died of old age at ${Math.floor(last.ageYears)}.`
      : `In the teahouses they still tell of ${last.name}, who reached ${where} and walked into the wheel by choice.`,
  ];
  const ended = last.story?.choices.a4_ending;
  if (ended === 'open') lines.push(`They say it was ${last.name} who left heaven open. The sky has had no lid since.`);
  else if (ended === 'throne') lines.push(`They say ${last.name} took heaven's throne, and the seal is theirs to keep now.`);
  else if (state.story.world === 'open') lines.push('Heaven stands open, as it has since the seal was broken.');
  else if (state.story.world === 'throne') lines.push('Heaven still has its throne, and the one who took it is remembered.');
  return lines;
}

/**
 * The other road from a choice (roadmap stage 45, release 3): the scenes that hang on picking this
 * choice there, of this cultivator's origin and world, in story order. Read as a memory only.
 */
export function roadFrom(state: GameState, beatId: string, choiceId: string, max = 3): StoryBeat[] {
  const st = state.story;
  return STORY_ORDER.map((id) => STORY_BEAT_BY_ID[id])
    .filter((b) => hangsOn(b, beatId, choiceId) && (!b.origin || b.origin === st.origin) && (!b.notOrigin || b.notOrigin !== st.origin) && (b.world ?? null) === (st.world ?? null))
    .slice(0, max);
}

/** The realm a beat's moment belongs to, when it has one. */
function beatRealm(b: StoryBeat): number | null {
  if (b.when.kind === 'realm') return b.when.min;
  if (b.when.kind === 'stage') return b.when.realm;
  return b.before !== undefined ? b.before - 1 : null;
}

/** A chapter's other road opens once you have climbed past the realm it was decided in. */
export function otherRoadOpen(state: GameState, b: StoryBeat): boolean {
  if (!state.story.seen.includes(b.id) || !b.choices?.length) return false;
  const r = beatRealm(b);
  return r === null || state.player.realm > r;
}
