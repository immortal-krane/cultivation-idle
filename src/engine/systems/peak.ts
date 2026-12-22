import { MONSTERS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { SEASON_HAND } from '../../data/rankedStart';
import { REALMS, stageRequirement } from '../../data/realms';
import { SECLUSION_REALM_REQ } from '../../data/seclusion';
import { SKILL_ACTIONS } from '../../data/skills';
import { SCENE_BEATS, sceneTheme } from '../../data/breakthroughScenes';
import { addStat, type GameContext, type GameState } from '../state';
import { isLastStage } from './circulation';
import { masterPrepared } from './breakthroughCircle';
import { ALL_MAP_REGIONS, neighboursOf } from '../../data/map';
import { roadsBetween } from './map';
import { regionName } from './place';

// The peak and the grade (roadmap stage 59, release 1; the owner's choices, 2026-11-30). At the Peak
// of every realm from Qi Refining on, one deed is asked: done, it steadies the breakthrough and makes
// it finer. Never required. And every breakthrough without a grade of its own (past Nascent Soul)
// comes out Ordinary, Fine, Perfect or Heavenly, by a short list the panel shows: no luck in it.

export type PeakDeedId = 'deathsDoor' | 'equal' | 'farLand' | 'ownPill' | 'seclusion';

export interface PeakDeedDef {
  id: PeakDeedId;
  name: string;
  /** What to do, said as an ask. */
  ask: string;
  /** Where it is done: a page key (ui/focus.ts). */
  go: string;
}

export const PEAK_DEEDS: Record<PeakDeedId, PeakDeedDef> = {
  deathsDoor: { id: 'deathsDoor', name: "Stand at death's door", ask: 'Win a fight with less than a tenth of your vitality left.', go: 'combat' },
  equal: { id: 'equal', name: 'Defeat an equal', ask: 'Defeat a boss of your own realm.', go: 'combat' },
  farLand: { id: 'farLand', name: 'Travel to a far land', ask: 'Arrive somewhere at least three roads from where you stood when the deed was asked.', go: 'map' },
  ownPill: { id: 'ownPill', name: 'Brew your own breakthrough pill', ask: "Brew this breakthrough's own pill yourself.", go: 'alchemy' },
  seclusion: { id: 'seclusion', name: 'Close your doors once more', ask: 'Serve a seclusion term to its end.', go: 'seclusion' },
};

/** What a deed done adds to the breakthrough's chance. */
export const PEAK_DEED_CHANCE = 0.05;
/** How far away a far land is, in roads. */
export const FAR_LAND_ROADS = 3;
/**
 * How far a far land is for this peak: three roads, or fewer when the map open to your realm
 * reaches no farther from where the deed was asked (a deed never asks what cannot be done).
 */
export function farLandRoads(realm: number, from: string | undefined): number {
  if (!from) return FAR_LAND_ROADS;
  const open = new Set(ALL_MAP_REGIONS.filter((r) => r.realmReq <= realm).map((r) => r.id));
  const seen = new Set([from]);
  let frontier = [from];
  let far = 0;
  for (let n = 1; frontier.length && n <= FAR_LAND_ROADS; n++) {
    const next: string[] = [];
    for (const id of frontier) {
      for (const nb of neighboursOf(id)) {
        if (seen.has(nb) || !open.has(nb)) continue;
        seen.add(nb);
        next.push(nb);
      }
    }
    if (next.length) far = n;
    frontier = next;
  }
  return Math.max(1, far);
}

/** Below this share of vitality, a fight won is won at death's door (the same line as systems/ascent.ts). */
export const PEAK_DEATHS_DOOR = 0.1;

/** The counter in `stats` a deed is measured by, against the count when it was asked. */
function deedStat(id: PeakDeedId, target: number): string | null {
  switch (id) {
    case 'deathsDoor': return 'deathsDoorWins';
    case 'equal': return 'equalsDefeated';
    case 'ownPill': return `brewedBreakthrough_${target}`;
    case 'seclusion': return 'seclusionsServed';
    case 'farLand': return null;
  }
}

function hasBossOf(realm: number): boolean {
  return Object.values(MONSTERS).some((m) => m.boss && m.realm === realm);
}

function hasPillFor(target: number): boolean {
  return Object.values(SKILL_ACTIONS).some((a) => a.outputs.some((o) => ITEMS[o.itemId]?.pill?.breakthroughRealm === target));
}

/** The deeds a realm's peak can ask, in a fixed order. */
export function deedsFor(realm: number): PeakDeedId[] {
  const out: PeakDeedId[] = ['deathsDoor'];
  if (hasBossOf(realm)) out.push('equal');
  out.push('farLand');
  if (hasPillFor(realm + 1)) out.push('ownPill');
  if (realm >= SECLUSION_REALM_REQ) out.push('seclusion');
  return out;
}

/** The deed this life's peak of a realm asks: fixed by the realm and the life, so a reload asks the same. */
export function deedFor(realm: number, lives: number): PeakDeedId {
  const list = deedsFor(realm);
  return list[Math.abs(realm * 31 + lives * 7) % list.length];
}

/** Whether this breakthrough asks a deed at all: from the peak of Qi Refining, while a realm lies above. */
export function asksDeed(state: GameState): boolean {
  const next = REALMS[state.player.realm + 1];
  return state.player.realm >= 1 && !!next && !next.locked;
}

/** The deed asked at the peak you stand at, or null when none is asked yet. */
export function currentDeed(state: GameState): (PeakDeedDef & { done: boolean; from?: string }) | null {
  const d = state.player.peakDeed;
  if (!d || d.realm !== state.player.realm) return null;
  const def = PEAK_DEEDS[d.id];
  if (d.id === 'farLand') {
    const roads = farLandRoads(d.realm, d.from);
    return { ...def, ask: `Arrive somewhere at least ${roads === 1 ? 'one road' : `${roads} roads`} from where you stood when the deed was asked.`, done: d.done, from: d.from };
  }
  return { ...def, done: d.done, from: d.from };
}

export function peakDeedDone(state: GameState): boolean {
  return currentDeed(state)?.done ?? false;
}

/** Names the deed once you reach a realm's Peak, and marks it done when its counter moves. */
export function tickPeak(g: GameContext): void {
  const s = g.state;
  const p = s.player;
  if (!asksDeed(s) || !isLastStage(s)) return;
  const d = p.peakDeed;
  if (!d || d.realm !== p.realm) {
    const id = deedFor(p.realm, s.legacy.lives);
    const stat = deedStat(id, p.realm + 1);
    p.peakDeed = { realm: p.realm, id, base: stat ? (s.stats[stat] ?? 0) : 0, from: s.map.regionId, done: false };
    g.log(`At the peak of ${REALMS[p.realm].name}, a deed is asked of you: ${PEAK_DEEDS[id].name}. ${PEAK_DEEDS[id].ask} It is never required, but it steadies the breakthrough and makes it finer.`, 'realm');
    return;
  }
  if (d.done) return;
  const stat = deedStat(d.id, p.realm + 1);
  if (stat && (s.stats[stat] ?? 0) > d.base) markDone(g);
}

function markDone(g: GameContext): void {
  const d = g.state.player.peakDeed;
  if (!d || d.done) return;
  d.done = true;
  g.log(`The deed is done: ${PEAK_DEEDS[d.id].name}. Your breakthrough will be steadier and finer for it.`, 'success');
  g.invalidate();
}

/** An arrival, by road or array: a far land if it lies far enough from where the deed was asked. */
export function notePeakArrival(g: GameContext, toId: string): void {
  const s = g.state;
  const d = s.player.peakDeed;
  if (!d || d.done || d.id !== 'farLand' || d.realm !== s.player.realm || !d.from) return;
  if (roadsBetween(d.from, toId) >= farLandRoads(d.realm, d.from)) markDone(g);
}

/** Where the deed was asked, for the panel's line on a far land. */
export function deedFromName(state: GameState): string | null {
  const d = state.player.peakDeed;
  return d?.from ? regionName(d.from) : null;
}

// ── The grade of a breakthrough ─────────────────────────

export type BreakthroughGradeId = 'ordinary' | 'fine' | 'perfect' | 'heavenly';

export const BREAKTHROUGH_GRADES: { id: BreakthroughGradeId; name: string; statPct: number }[] = [
  { id: 'ordinary', name: 'Ordinary', statPct: 0 },
  { id: 'fine', name: 'Fine', statPct: 1 },
  { id: 'perfect', name: 'Perfect', statPct: 3 },
  { id: 'heavenly', name: 'Heavenly', statPct: 5 },
];

export const GRADE_PURITY = 80;
export const GRADE_DAO_HEART = 70;
/** From this realm on, a breakthrough takes this grade (Foundation, Golden Core and Nascent Soul keep their own). */
export const FIRST_PLAIN_GRADED = 5;

/** Whether the breakthrough into this realm is graded Ordinary to Heavenly. */
export function plainGraded(target: number): boolean {
  return target >= FIRST_PLAIN_GRADED;
}

/** The list a breakthrough's grade is read from: each met is a step up, all four is Heavenly. */
export function gradeChecks(state: GameState): { label: string; met: boolean; go?: string }[] {
  const c = state.circulation;
  const deed = currentDeed(state);
  return [
    { label: deed ? `The deed at the peak: ${deed.name}` : 'The deed asked at the peak', met: !!deed?.done, go: deed?.go },
    { label: c.flaws ? `No flaws in your base (${c.flaws} now)` : 'No flaws in your base', met: c.flaws === 0 },
    { label: `Qi purity ${GRADE_PURITY} or more (${Math.round(c.purity)} now)`, met: c.purity >= GRADE_PURITY, go: 'cultivation' },
    { label: `Dao Heart ${GRADE_DAO_HEART} or more (${Math.round(state.player.daoHeart)} now)`, met: state.player.daoHeart >= GRADE_DAO_HEART },
  ];
}

/** `steps`: checks made up for, by a clean scene (release 2) and by Great Perfection (release 3); never past Heavenly. */
export function gradeFromChecks(checks: { met: boolean }[], steps = 0): BreakthroughGradeId {
  const met = checks.filter((x) => x.met).length;
  const n = Math.min(checks.length, met + steps);
  return n >= 4 ? 'heavenly' : n === 3 ? 'perfect' : n === 2 ? 'fine' : 'ordinary';
}

// ── Courting the heavens (player reports 2026-12-04) ────
//
// Blackshard, Chaim, Xie Yang: breaking through at all should stay easy enough, doing it perfectly should
// ask for real preparation. Before a breakthrough with a tribulation you may call down a fiercer storm.
// Each step makes up one check of the grade list, never past Heavenly, so a prepared cultivator can reach
// a finer breakthrough by standing in worse lightning. The storm is still the storm: fall in it and the
// breakthrough fails as any other would. The choice is spent by the storm, whatever came of it.

export interface CourtStep {
  name: string;
  /** Every bolt is this much stronger. */
  power: number;
  /** This share more bolts. */
  bolts: number;
}
export const COURT_STEPS: CourtStep[] = [
  { name: 'Let heaven decide', power: 1, bolts: 0 },
  { name: 'Court the heavens', power: 1.6, bolts: 0.25 },
  { name: 'Provoke the heavens', power: 2.5, bolts: 0.5 },
  { name: 'Court death', power: 4, bolts: 1 },
];

/** The step of the storm you have asked for, if the realm above has a storm to ask it of. */
export function courtStep(state: GameState): number {
  const next = REALMS[state.player.realm + 1];
  if (!next?.tribulation || !plainGraded(next.index)) return 0;
  return Math.max(0, Math.min(COURT_STEPS.length - 1, Math.floor(state.player.courting ?? 0)));
}

/** Why the heavens cannot be courted now, or null. */
export function courtBlocker(state: GameState): string | null {
  const next = REALMS[state.player.realm + 1];
  if (!next || next.locked) return 'There is no realm above to break into.';
  if (!next.tribulation) return `The breakthrough into ${next.name} brings no storm to court.`;
  if (!plainGraded(next.index)) return `${next.name} keeps its own grades; there is nothing to court for.`;
  if (state.storm) return 'The storm is already overhead.';
  return null;
}

/** Ask for a fiercer storm at the next breakthrough (0 is heaven's own choice). */
export function setCourting(g: GameContext, step: number): boolean {
  if (courtBlocker(g.state)) return false;
  g.state.player.courting = Math.max(0, Math.min(COURT_STEPS.length - 1, Math.floor(step)));
  g.invalidate();
  return true;
}

/** The grade the breakthrough would have now: the list, and a clean scene making up for one check. */
export function gradeNow(state: GameState): BreakthroughGradeId {
  return gradeFromChecks(gradeChecks(state), (sceneScore(state) >= SCENE_CLEAN ? 1 : 0) + (perfectionReached(state) ? 1 : 0) + courtStep(state));
}

export function gradeName(id: string | null | undefined): string | null {
  return BREAKTHROUGH_GRADES.find((x) => x.id === id)?.name ?? null;
}

/** What the grade of the breakthrough into the realm you stand in adds to its base stats, in percent. */
export function realmGradePct(state: GameState): number {
  return BREAKTHROUGH_GRADES.find((x) => x.id === state.player.realmGrade)?.statPct ?? 0;
}

// ── The scene (release 2) ───────────────────────────────

/** What a whole scene adds to the chance; a scene adds its share of it. */
export const SCENE_CHANCE = 0.05;
/** A scene this good or better is clean: it makes up for one missed check of the grade. */
export const SCENE_CLEAN = 0.8;

/** Whether a scene can be played now: at the bottleneck, a realm above, and none played yet for this try. */
export function sceneBlocker(state: GameState): string | null {
  const next = REALMS[state.player.realm + 1];
  if (!next || next.locked) return 'There is no realm above to break into.';
  const c = state.circulation;
  if (!(isLastStage(state) && c.phase === 'stabilize' && c.stability >= 100)) return 'The scene opens once your base is fully stabilized at the peak.';
  if (state.player.scene?.realm === state.player.realm + 1) return 'You have played this try’s scene. It stands until you attempt.';
  return null;
}

/** The share of the scene met (0 to 1) for the coming try, or 0 when none was played. */
export function sceneScore(state: GameState): number {
  const sc = state.player.scene;
  return sc && sc.realm === state.player.realm + 1 ? sc.score : 0;
}

/** Record a scene played: so many of its beats met in time. */
export function playScene(g: GameContext, hits: number): boolean {
  const s = g.state;
  if (sceneBlocker(s)) return false;
  // In a season every hand is a good one, whatever the page says of it (data/rankedStart.ts).
  const n = Math.max(0, Math.min(SCENE_BEATS, Math.round(s.legacy.seasonal ? SCENE_BEATS * SEASON_HAND : hits)));
  const theme = sceneTheme(s.player.realm + 1);
  s.player.scene = { realm: s.player.realm + 1, score: n / SCENE_BEATS };
  g.log(`${theme.title}: ${n} of ${SCENE_BEATS} in time. ${n / SCENE_BEATS >= SCENE_CLEAN ? theme.clean : theme.rough}`, n / SCENE_BEATS >= SCENE_CLEAN ? 'success' : 'info');
  g.invalidate();
  return true;
}

/** What the deed and the scene together add to the three graded breakthroughs, in deeds (a whole scene counts as one). */
export function fineness(state: GameState): number {
  return (peakDeedDone(state) ? 1 : 0) + sceneScore(state) + (perfectionReached(state) ? 1 : 0) + (masterPrepared(state) ? 1 : 0);
}

// ── Pushing past the goal (release 2) ───────────────────

/**
 * The stability past a full base each push asks, the first, the second, the third: each longer than
 * the last. A full base is 100, so all three are eighteen times the last stabilizing: about half an
 * hour at Qi Refining's peak, an hour at Spirit Severing's, two and a half at Dao Ancestor's (measured
 * 2026-11-30 at base speed). Long enough to be a choice, never a wall: the breakthrough is open throughout.
 */
export const PUSH_STEPS = [300, 600, 900];
/** What each push adds to the next realm's base stats, in percent. */
export const PUSH_PCT = 1;

/** Pushes reached with so much stability past the goal. */
export function pushLevel(stability: number): number {
  let need = 0;
  let level = 0;
  for (const step of PUSH_STEPS) {
    need += step;
    if (stability >= need) level++;
  }
  return level;
}

/** The push under way at this peak: its stability, its level, and what the next asks. */
export function pushNow(state: GameState): { stability: number; level: number; into: number; need: number } {
  const p = state.player.push;
  const stability = p && p.realm === state.player.realm ? p.stability : 0;
  const level = pushLevel(stability);
  const before = PUSH_STEPS.slice(0, level).reduce((a, b) => a + b, 0);
  return { stability, level, into: stability - before, need: PUSH_STEPS[level] ?? 0 };
}

/** Stability gathered at a full peak goes into the push, to its last step. */
export function addPush(g: GameContext, amount: number): void {
  const s = g.state;
  const next = REALMS[s.player.realm + 1];
  // From Qi Refining's peak, as the deed is: the first ten minutes stay as calm as they were made.
  if (!next || next.locked || amount <= 0 || s.player.realm < 1) return;
  const was = pushNow(s);
  if (was.level >= PUSH_STEPS.length) return;
  const total = PUSH_STEPS.reduce((a, b) => a + b, 0);
  s.player.push = { realm: s.player.realm, stability: Math.min(total, was.stability + amount) };
  const now = pushNow(s);
  if (now.level > was.level) {
    g.log(`You press on past the goal: ${next.name} will be ${now.level * PUSH_PCT}% stronger in its base stats for it. ${now.level < PUSH_STEPS.length ? 'The next step takes longer. Stop whenever you like.' : 'You can press no further.'}`, 'success');
    g.invalidate();
  }
}

/** What pushing past the goal of the last realm adds to the base stats of the one you stand in, in percent. */
export function realmPushPct(state: GameState): number {
  return (state.player.realmPush ?? 0) * PUSH_PCT;
}

// ── Past the peak (release 3) ───────────────────────────

/**
 * Past a full peak, the qi you go on gathering builds toward one more step instead of being lost: the
 * hidden tenth level of a nine-level realm, found only once you have pressed past the goal there, or
 * the Great Perfection of a four-stage realm. It asks half the qi the peak did and fills at half the
 * pace, so about as long again as the peak took (twice that was measured at 114 hours for a Spirit
 * Severing cultivator, 2026-11-30: too much for what it gives). Never needed: the breakthrough stays
 * open throughout.
 */
export const PERFECTION_RATE = 0.5;
/** The share of the peak's qi it asks. */
export const PERFECTION_SHARE = 0.5;
/** What reaching it adds to the next realm's base stats, in percent. */
export const PERFECTION_PCT = 5;

export type PerfectionKind = 'tenth' | 'great';

/** Which step lies past this realm's peak: a tenth level after nine, a Great Perfection after four stages. */
export function perfectionKind(realm: number): PerfectionKind {
  return REALMS[realm].stageNames.length >= 9 ? 'tenth' : 'great';
}

export function perfectionName(realm: number): string {
  return perfectionKind(realm) === 'tenth' ? `the tenth level of ${REALMS[realm].name}` : `the Great Perfection of ${REALMS[realm].name}`;
}

/** At a full peak with a realm above, from Qi Refining on: where the push and the step past the peak are. */
export function atFullPeak(state: GameState): boolean {
  const next = REALMS[state.player.realm + 1];
  const c = state.circulation;
  return state.player.realm >= 1 && !!next && !next.locked && isLastStage(state) && c.phase === 'stabilize' && c.stability >= 100;
}

/** The qi the step past this peak asks: half of what the peak itself asked. */
export function perfectionNeed(state: GameState): number {
  const realm = state.player.realm;
  return stageRequirement(realm, REALMS[realm].stageNames.length - 1) * PERFECTION_SHARE;
}

/** The qi gathered toward it at this peak. */
export function perfectionQi(state: GameState): number {
  const pf = state.player.perfection;
  return pf && pf.realm === state.player.realm ? pf.qi : 0;
}

export function perfectionReached(state: GameState): boolean {
  return perfectionQi(state) >= perfectionNeed(state);
}

/** Whether the step past the peak shows: always for a Great Perfection, for a tenth level once found by pressing past the goal. */
export function perfectionFound(state: GameState): boolean {
  if (perfectionKind(state.player.realm) === 'great') return true;
  return perfectionQi(state) > 0 || pushNow(state).level >= 1;
}

/** Qi gathered at a full peak: toward the step past it, at half pace, once it is found. */
export function addPerfection(g: GameContext, qi: number): void {
  const s = g.state;
  if (qi <= 0 || !atFullPeak(s) || !perfectionFound(s) || perfectionReached(s)) return;
  const need = perfectionNeed(s);
  const had = perfectionQi(s);
  const first = had <= 0;
  s.player.perfection = { realm: s.player.realm, qi: Math.min(need, had + qi * PERFECTION_RATE) };
  const realm = s.player.realm;
  if (first && perfectionKind(realm) === 'tenth') {
    addStat(s, 'tenthLayersFound');
    g.log(`Past the ninth level, a tenth opens that the manuals never named. Your qi goes on gathering toward it, slowly. Break through whenever you like.`, 'realm');
    g.invalidate();
  }
  if (perfectionReached(s)) {
    g.log(`You reach ${perfectionName(realm)}. ${REALMS[realm + 1].name} will be ${PERFECTION_PCT}% stronger in its base stats for it, and the breakthrough finer.`, 'realm');
    g.invalidate();
  }
}

/** What reaching the step past the last peak adds to the base stats of the realm you stand in, in percent. */
export function realmPerfectPct(state: GameState): number {
  return state.player.realmPerfect ? PERFECTION_PCT : 0;
}
