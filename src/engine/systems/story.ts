import { LANDMARKS } from '../../data/explore';
import { ITEMS } from '../../data/items';
import { ORIGINS, STORY_BEAT_BY_ID, STORY_BEATS, STORY_ORDER, type OriginId, type StoryBeat, type StoryEffect, type StoryTrigger } from '../../data/story';
import { SECT_BY_ID } from '../../data/sects';
import { COMPANION_BY_ID } from '../../data/companions';
import { randInt } from '../rng';
import { earnStones, spendStones, type GameContext, type GameState } from '../state';
import { isAtBottleneck } from './cultivation';
import { itemCount, removeItem } from './inventory';
import { addKarma } from './karma';
import { isUnlocked } from './tutorial';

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
  if (effect?.stones && effect.stones < 0 && state.spiritStones < -effect.stones) return `You have ${Math.floor(state.spiritStones).toLocaleString()} spirit stones.`;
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

export function chooseBeat(g: GameContext, choiceId: string): boolean {
  const s = g.state;
  const b = currentBeat(s);
  const c = b?.choices?.find((x) => x.id === choiceId);
  if (!b || !c || s.story.choices[b.id] || choiceBlocker(s, c.effect)) return false;
  applyEffect(g, c.effect);
  // Stays on screen so its result can be read; dismissBeat moves on.
  s.story.choices[b.id] = c.id;
  g.log(`📜 ${b.title}: ${c.label}.`, 'realm');
  g.invalidate();
  return true;
}

function applyEffect(g: GameContext, e: StoryEffect | undefined): void {
  if (!e) return;
  const s = g.state;
  const p = s.player;
  if (e.karma) addKarma(g, e.karma);
  if (e.luck) p.luck = Math.max(0, Math.min(100, p.luck + e.luck));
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
  const story: GameState['story'] = { origin: rollOrigin(state), seen: [], queue: [], choices: {}, world: null, aside: false };
  const probe = { ...state, story };
  for (const id of STORY_ORDER) {
    const b = STORY_BEAT_BY_ID[id];
    if (b.origin && b.origin !== story.origin) continue;
    // Behind them: the opening, anything else that has already happened, and the moments of realms
    // they have climbed past. The realm they stand in now still gets its chapter. A choice passed
    // this way is not assumed either way; it is simply not asked.
    const passed = b.when.kind === 'start' || (triggered(probe, b.when) && !(b.when.kind === 'realm' && b.when.min >= state.player.realm));
    if (passed) story.seen.push(id);
  }
  return story;
}
