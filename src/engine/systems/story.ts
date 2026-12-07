import { birthLuckCap, holds } from './disciplines';
import { LANDMARKS } from '../../data/explore';
import { finishedThisLife } from './routes';
import type { RouteId } from '../../data/routes';
import { ITEMS } from '../../data/items';
import { REGIONS } from '../../data/combat';
import { REALMS, realmStageName } from '../../data/realms';
import { SKILLS } from '../../data/skills';
import { ORIGINS, STORY_BEAT_BY_ID, STORY_BEATS, STORY_ORDER, type OriginId, type StoryBeat, type StoryChoice, type StoryCond, type StoryEffect, type StoryLine, type StoryTrigger } from '../../data/story';
import { SECT_BY_ID } from '../../data/sects';
import { COMPANION_BY_ID } from '../../data/companions';
import { randInt } from '../rng';
import { earnStones, spendStones, type GameContext, type GameState, type PastLife } from '../state';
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
    case 'any':
      return t.of.some((x) => triggered(s, x));
  }
}

const LANDMARK_REGION: Record<string, string> = Object.fromEntries(LANDMARKS.map((l) => [l.id, l.regionId]));

/**
 * The choice made at a choice beat, once it has been told: the one picked, or for a cultivator who
 * was never asked (they had climbed past it before it was written), the road the story first had.
 */
export function choiceMade(state: GameState, beatId: string): string | null {
  return madeIn(liveView(state), beatId);
}

/** Whether a beat lies on the road this cultivator's choices have taken. */
export function onRoad(state: GameState, b: StoryBeat): boolean {
  return condHolds(liveView(state), { if: b.if, ifAny: b.ifAny });
}

// ── What a scene is read against (the story rework, 2026-12-07) ─────

/**
 * Everything a scene's words depend on: who the cultivator was, whom they served, and what they had
 * chosen. Live for the scene on screen; kept per scene once told (StoryState.at), and per life once
 * it ends (LifeStory), so a replay reads as it happened and never as the cultivator is now.
 */
export interface StoryView {
  name: string;
  /** The sect they belonged to, by id. */
  sect: string | null;
  /** Their Dao companion, by id. */
  partner: string | null;
  origin: OriginId | null;
  seen: readonly string[];
  choices: Readonly<Record<string, string>>;
  earned?: Readonly<Record<string, RouteId>>;
  /** Scenes climbed past unread: an older save's road runs through them, but nothing recalls them. */
  passed?: readonly string[];
}

/** What a scene is read against right now. */
export function liveView(state: GameState): StoryView {
  const st = state.story;
  return { name: state.player.name, sect: state.sect.id, partner: state.companions.partner, origin: st.origin, seen: st.seen, choices: st.choices, earned: st.earned, passed: st.passed };
}

/** A scene already told, read as it was then: its name, sect and companion kept when it was told. */
export function beatView(state: GameState, beatId: string): StoryView {
  const live = liveView(state);
  const at = state.story.at?.[beatId];
  return at ? { ...live, name: at.name || live.name, sect: at.sect, partner: at.partner } : live;
}

/**
 * A past life's scene, read as it was: that life's name, origin and answers, and the sect and
 * companion kept when the scene was told. A life kept before this was recorded reads with what it has:
 * its answers, and its name.
 */
export function pastView(life: PastLife, beatId: string): StoryView {
  const st = life.story;
  const at = st?.at?.[beatId];
  return {
    name: at?.name || life.name,
    sect: at?.sect ?? null,
    partner: at?.partner ?? null,
    origin: st?.origin ?? null,
    seen: st?.seen ?? Object.keys(st?.choices ?? {}),
    choices: st?.choices ?? {},
    earned: st?.earned,
    passed: st?.passedIds,
  };
}

/** Whom a cultivator served: nobody, the Blood Moon Palace, or another sect. */
export function affiliation(sect: string | null): 'none' | 'sect' | 'palace' {
  return !sect ? 'none' : sect === 'bloodMoon' ? 'palace' : 'sect';
}

function madeIn(view: StoryView, beatId: string): string | null {
  if (!view.seen.includes(beatId)) return null;
  return view.choices[beatId] ?? STORY_BEAT_BY_ID[beatId]?.default ?? null;
}

/**
 * Whether a condition holds for this cultivator (data/story.ts, StoryCond). No condition holds.
 * `told`: for what is said (a line, an answer's words, a journal note), where a scene the cultivator
 * climbed past unread, or a decision taken there for them, is never recalled as if they had lived it.
 * The road itself (which scenes come) still follows it, so an older save's story keeps its shape.
 */
export function condHolds(view: StoryView, c: StoryCond | undefined, told = false): boolean {
  if (!c) return true;
  const unlived = (id: string) => told && !view.choices[id] && !!view.passed?.includes(id);
  const holds = (x: { beat: string; choice: string[] }) => {
    if (unlived(x.beat)) return false;
    // A choice on screen, answered but not yet dismissed, already counts for its own result.
    const made = madeIn(view, x.beat) ?? view.choices[x.beat] ?? null;
    return made !== null && x.choice.includes(made);
  };
  const was = (id: string) => view.seen.includes(id) && !unlived(id);
  if (c.origin && !(view.origin && c.origin.includes(view.origin))) return false;
  if (c.sect && !c.sect.includes(affiliation(view.sect))) return false;
  if (c.if && !c.if.every(holds)) return false;
  if (c.ifAny?.length && !c.ifAny.some(holds)) return false;
  if (c.seen && !c.seen.every(was)) return false;
  if (c.seenAny?.length && !c.seenAny.some(was)) return false;
  if (c.notSeen && c.notSeen.some((id) => view.seen.includes(id))) return false;
  return true;
}

/** The lines this cultivator is told: those whose condition holds. */
export function beatLines(view: StoryView, b: StoryBeat): StoryLine[] {
  return b.lines.filter((l) => condHolds(view, l.when, true));
}

/** The choices offered here, each in its words for this cultivator. */
export function beatChoices(view: StoryView, b: StoryBeat): { choice: StoryChoice; label: string }[] {
  return (b.choices ?? []).filter((c) => condHolds(view, c.needs, true)).map((c) => ({ choice: c, label: choiceLabel(view, c) }));
}

/** A choice's words for this cultivator: its first way that holds, or its own. */
export function choiceLabel(view: StoryView, c: StoryChoice): string {
  return c.ways?.find((w) => w.label && condHolds(view, w.when, true))?.label ?? c.label;
}

/** What the journal has learned from the scenes told so far about a decision (StoryBeat.learned). */
export function learnedOf(view: StoryView, beatId: string): string[] {
  const out: string[] = [];
  for (const id of STORY_ORDER) {
    const b = STORY_BEAT_BY_ID[id];
    if (!b.learned || !view.seen.includes(id)) continue;
    for (const l of b.learned) {
      const about = [...(l.when.if ?? []), ...(l.when.ifAny ?? [])].some((x) => x.beat === beatId);
      if (about && condHolds(view, l.when, true)) out.push(l.note);
    }
  }
  return out;
}

// ── Decisions the player keeps (the story rework, 2026-12-07) ───────

/** The scenes that set up a pivotal decision: its own `after`, told even when climbed past. */
const SETUP = new Set(STORY_BEATS.filter((b) => b.pivotal).flatMap((b) => [...(b.after ?? []), ...(b.afterAny ?? [])]));

/**
 * Whether a scene is held for the player rather than passed by when they have climbed past it: a
 * pivotal decision, a scene that sets one up, or a scene that hangs on one the player answered. An
 * answer the story inferred for an older save holds nothing back: what it led to was passed long ago.
 */
function held(state: GameState, b: StoryBeat): boolean {
  // A decision written into a stretch an older save had already gone on past (a later decision of the
  // story already told) is left behind like any other scene: asking it now would come out of order.
  if (LATER_DECISIONS[b.id]?.some((id) => state.story.seen.includes(id))) return false;
  if (b.pivotal || b.hold || SETUP.has(b.id)) return true;
  return [...(b.if ?? []), ...(b.ifAny ?? [])].some((c) => STORY_BEAT_BY_ID[c.beat]?.pivotal && !!state.story.choices[c.beat]);
}

/** For each beat, the pivotal decisions that come after it in the story's order. */
const LATER_DECISIONS: Record<string, string[]> = (() => {
  const out: Record<string, string[]> = {};
  const pivotal = STORY_ORDER.filter((id) => STORY_BEAT_BY_ID[id].pivotal);
  STORY_ORDER.forEach((id, i) => {
    out[id] = pivotal.filter((p) => STORY_ORDER.indexOf(p) > i);
  });
  return out;
})();

/** Where a decision stands: answered, taken for an older save, waiting on screen, or not reached. */
export function decisionState(state: GameState, beatId: string): 'chosen' | 'inferred' | 'pending' | 'unreached' {
  const st = state.story;
  if (st.seen.includes(beatId)) return st.choices[beatId] ? 'chosen' : 'inferred';
  if (st.queue.includes(beatId)) return 'pending';
  return 'unreached';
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
  if (b.unless?.some((id) => st.seen.includes(id) || st.queue.includes(id))) return false;
  return onRoad(state, b);
}

/** Whether a beat belongs to this cultivator and its moment, and what comes before it, has come. */
function due(state: GameState, b: StoryBeat): boolean {
  if (!waiting(state, b)) return false;
  // While the opening tour runs, only the chapters a life begins with are told: one that waited on play
  // (the first qi cycle, which the tour itself asks for) would cut into the tour, since the story always
  // comes first (App.tsx). It is told the moment the tour is done or skipped.
  if (b.when.kind !== 'start' && !state.tutorial.opened) return false;
  if (b.before !== undefined && state.player.realm >= b.before && !held(state, b)) return false;
  return triggered(state, b.when);
}

/**
 * A beat this cultivator has climbed past: counted as seen without being shown (StoryBeat.before).
 * Never a decision that belongs to the player, nor what hangs on one they made: those wait.
 */
function outgrown(state: GameState, b: StoryBeat): boolean {
  return b.before !== undefined && state.player.realm >= b.before && waiting(state, b) && !held(state, b);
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
  return fillView(liveView(state), text);
}

/** Text filled as a scene was told (beatView), or for a past life (pastView). */
export function fillView(view: StoryView, text: string): string {
  const sect = view.sect ? (SECT_BY_ID[view.sect]?.name ?? 'your sect') : 'your sect';
  const partner = (view.partner && COMPANION_BY_ID[view.partner]?.name) || 'your Dao companion';
  return text.replaceAll('{name}', view.name || 'you').replaceAll('{sect}', sect).replaceAll('{partner}', partner);
}

/** The healing pills a story choice can give: the ones the bank holds, cheapest first (applyEffect spends these). */
function healingPills(state: GameState): string[] {
  return Object.keys(state.bank)
    .filter((id) => ITEMS[id]?.pill?.heal && itemCount(state, id) > 0)
    .sort((a, b) => ITEMS[a].sellPrice - ITEMS[b].sellPrice);
}

/** How many healing pills the bank holds, counted as a story choice spends them. */
export function healingPillCount(state: GameState): number {
  return healingPills(state).reduce((n, id) => n + itemCount(state, id), 0);
}

/** Why a choice cannot be made, or null. Only the spending ones can be refused. */
export function choiceBlocker(state: GameState, effect: StoryEffect | undefined): string | null {
  if (effect?.stones && effect.stones < 0 && state.spiritStones < -effect.stones) return `You have ${amount(Math.floor(state.spiritStones))} spirit stones.`;
  if (effect?.healingPills) {
    const have = healingPillCount(state);
    if (have < effect.healingPills) return `You have ${have} of the ${effect.healingPills} healing pills it takes.`;
  }
  return null;
}

/** Keep who the cultivator was when a scene is told, so reading it again reads it as it was. */
function keepAt(state: GameState, beatId: string): void {
  const at = (state.story.at ??= {});
  at[beatId] ??= { name: state.player.name, sect: state.sect.id, partner: state.companions.partner };
}

/** Read a beat and move on. A choice has to be made first (`chooseBeat`); its result is read here. */
export function dismissBeat(g: GameContext): void {
  const s = g.state;
  const b = currentBeat(s);
  if (!b || (b.choices?.length && !s.story.choices[b.id])) return;
  keepAt(s, b.id);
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

/** What came of a choice, as it was taken: its own words, a route's way of taking it, or this cultivator's way. */
export function choiceResult(state: GameState, b: StoryBeat, c: StoryChoice): string[] {
  return resultIn(beatView(state, b.id), b, c);
}

/** A choice's result read against a view (a past life's, or this one's). */
export function resultIn(view: StoryView, b: StoryBeat, c: StoryChoice): string[] {
  const route = view.earned?.[b.id];
  return (route && c.earned?.find((e) => e.route === route)?.result) || c.ways?.find((w) => w.result && condHolds(view, w.when, true))?.result || c.result;
}

export function chooseBeat(g: GameContext, choiceId: string, route?: RouteId): boolean {
  const s = g.state;
  const b = currentBeat(s);
  const c = b?.choices?.find((x) => x.id === choiceId);
  if (!b || !c || s.story.choices[b.id] || choiceBlocker(s, c.effect)) return false;
  // Only a choice this cultivator is offered: an origin's own answer, evidence in hand.
  if (!condHolds(liveView(s), c.needs, true)) return false;
  const way = route ? c.earned?.find((e) => e.route === route) : undefined;
  if (route && (!way || !finishedThisLife(s, route))) return false;
  keepAt(s, b.id);
  applyEffect(g, c.effect);
  // Stays on screen so its result can be read; dismissBeat moves on.
  s.story.choices[b.id] = c.id;
  if (way) (s.story.earned ??= {})[b.id] = way.route;
  g.log(`📜 ${b.title}: ${fill(s, way ? way.label : choiceLabel(beatView(s, b.id), c))}.`, 'realm');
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
    // Exactly what the choice asked for: choiceBlocker has already counted them.
    let left = e.healingPills;
    for (const id of healingPills(s)) {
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
  const story: GameState['story'] = { origin: rollOrigin(state), seen: [], queue: [], choices: {}, world: null, aside: false, passed: [], company: [], parted: [], talks: 0, talkDay: 0, played: {}, at: {} };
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
    case 'any':
      return t.of.map(triggerText).join(', or ');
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
