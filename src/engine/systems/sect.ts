import { sectGearShelf } from '../../data/sectGear';
import { MONSTERS, REGIONS } from '../../data/combat';
import { DUNGEONS } from '../../data/dungeons';
import { ITEMS } from '../../data/items';
import {
  PAVILION_FLOORS,
  pavilionRankRequired,
  pavilionStock,
  pavilionUpgradeCost,
  type ScriptureEntry,
} from '../../data/pavilion';
import { RIVAL_BY_ID } from '../../data/rivals';
import { REALMS, realmTitle, stageRequirement } from '../../data/realms';
import { UPPER_OPENS } from '../../data/upperMap';
import {
  COMMON_TREASURY,
  entranceRank,
  isUpperSect,
  LEAVE_SECT_KARMA,
  MISSION_REPOST_MS,
  MISSION_REROLL_COST,
  MISSION_SLOTS,
  SECT_BY_ID,
  SECT_JOIN_REALM,
  SECT_RANKS,
  STIPEND_BASE,
  TOURNAMENT_BY_ID,
  TOURNAMENTS,
  UPPER_ENTRANCE_RANK,
  type SectDef,
  type TournamentTier,
  type ShopEntry,
} from '../../data/sects';
import { actionsForSkill, SKILLS } from '../../data/skills';
import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../../data/time';
import type { Modifier, SkillId } from '../../data/types';
import { randInt, weightedPick } from '../rng';
import { addStat, type GameContext, type GameState, type MissionState, type MissionType, earnStones } from '../state';
import { addItem, itemCount, removeItem } from './inventory';
import { addKarma } from './karma';
import { changeRelation, duelRival, rivalsNearPlayer } from './rivals';
import { anElderOf, duelElder } from './elders';
import { ELDER_BY_ID } from '../../data/sectElders';
import { weekIndex } from '../../data/sectWar';
import { canPerform, skillLevel } from './skills';
import { localDateKey } from './time';

// Sects. See docs/SPEC.md (M4) §2.

export function currentSect(state: GameState): SectDef | null {
  return state.sect.id ? (SECT_BY_ID[state.sect.id] ?? null) : null;
}

export function joinRequirements(state: GameState, sect: SectDef): { label: string; met: boolean }[] {
  const karma = state.player.karma;
  // A sect of the Upper Lands asks its own realm; the old six, the first one a sect takes.
  const realm = sect.realmReq
    ? { label: `Come up to the Upper Lands: ${REALMS[sect.realmReq].name}`, met: state.player.realm >= sect.realmReq }
    : { label: `Realm: ${realmTitle(SECT_JOIN_REALM)}`, met: state.player.realm >= SECT_JOIN_REALM };
  const reqs = [
    realm,
    { label: 'Not a member of another sect', met: !state.sect.id },
    { label: 'Not leading a sect of your own', met: !state.ownSect.founded },
    { label: 'Has not betrayed this sect', met: !state.sect.left.includes(sect.id) },
  ];
  if (sect.karmaMin !== undefined) reqs.push({ label: `Karma ${sect.karmaMin} or higher`, met: karma >= sect.karmaMin });
  if (sect.karmaMax !== undefined) reqs.push({ label: `Karma ${sect.karmaMax} or lower`, met: karma <= sect.karmaMax });
  return reqs;
}

export function joinSect(g: GameContext, sectId: string): boolean {
  const s = g.state;
  const sect = SECT_BY_ID[sectId];
  if (!sect || !joinRequirements(s, sect).every((r) => r.met)) return false;
  // An Upper Lands sect takes in a cultivator who climbed the stair as no servant, whatever their root.
  const rank = Math.max(entranceRank(s.player.root.grade), isUpperSect(sect) ? UPPER_ENTRANCE_RANK : 0);
  s.sect = { ...s.sect, id: sectId, rank, contribution: 0, totalContribution: 0, missions: [], stipendMonth: monthIndex(s) };
  fillMissions(g);
  g.log(`You pass the entrance exam of the ${sect.name} and are accepted as ${article(SECT_RANKS[rank].name)} ${SECT_RANKS[rank].name}.`, 'realm');
  g.invalidate();
  return true;
}

function article(word: string): string {
  return /^[AEIOU]/.test(word) ? 'an' : 'a';
}

export function leaveSect(g: GameContext): void {
  const s = g.state;
  const sect = currentSect(s);
  if (!sect) return;
  const blessed = leavesWithBlessing(s);
  s.sect = { ...s.sect, id: null, rank: 0, contribution: 0, totalContribution: 0, missions: [], left: [...s.sect.left, sect.id] };
  if (blessed) {
    g.log(`The ${sect.name} sends you up the long stair with its blessing. Its gates stay shut behind you, as they do for every disciple who ascends.`, 'realm');
  } else {
    addKarma(g, LEAVE_SECT_KARMA);
    g.log(`You leave the ${sect.name}. Its gates will never open to you again.`, 'warning');
  }
  g.invalidate();
}

/**
 * Whether leaving now is an ascent, not a betrayal: a member of one of the old sects who has come
 * up to the Upper Lands leaves it with its blessing, no karma lost, to join a sect up there.
 */
export function leavesWithBlessing(state: GameState): boolean {
  const sect = currentSect(state);
  return !!sect && !isUpperSect(sect) && state.player.realm >= UPPER_OPENS;
}

export function sectModifierSource(state: GameState): { source: string; modifiers: Modifier[] } | null {
  const sect = currentSect(state);
  if (!sect) return null;
  const rank = SECT_RANKS[state.sect.rank];
  return { source: `${sect.name} (${rank.name})`, modifiers: sect.modifiers.map((m) => ({ key: m.key, value: m.value * rank.mult })) };
}

export function promotionRequirements(state: GameState): { label: string; met: boolean }[] | null {
  const next = SECT_RANKS[state.sect.rank + 1];
  if (!state.sect.id || !next) return null;
  const reqs = [{ label: `${next.contribution.toLocaleString()} total contribution`, met: state.sect.totalContribution >= next.contribution }];
  if (next.realm > 0) reqs.push({ label: `Realm: ${realmTitle(next.realm)}`, met: state.player.realm >= next.realm });
  return reqs;
}

export function promote(g: GameContext): boolean {
  const s = g.state;
  const reqs = promotionRequirements(s);
  if (!reqs || !reqs.every((r) => r.met)) return false;
  s.sect.rank++;
  g.log(`You are promoted to ${SECT_RANKS[s.sect.rank].name} of the ${currentSect(s)!.name}!`, 'realm');
  g.invalidate();
  return true;
}

export function addContribution(s: GameState, amount: number): void {
  s.sect.contribution += amount;
  s.sect.totalContribution += amount;
}

// ── Stipend ──────────────────────────────────────────────

export function monthIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / (DAY_REAL_SEC * DAYS_PER_MONTH));
}

export function stipendAmount(state: GameState): number {
  return Math.round(STIPEND_BASE * Math.pow(4, state.player.realm) * SECT_RANKS[state.sect.rank].stipend);
}

export function tickSect(g: GameContext): void {
  const s = g.state;
  if (!s.sect.id) return;
  const month = monthIndex(s);
  if (month > s.sect.stipendMonth) {
    const months = Math.min(12, month - s.sect.stipendMonth);
    const stones = stipendAmount(s) * months;
    earnStones(s, stones, 'Sect');
    s.sect.stipendMonth = month;
    g.log(`The sect pays your stipend: ${stones.toLocaleString()} spirit stones.`, 'loot');
  }
  // A place left empty by an abandoned mission is posted again once its hour is up.
  if (s.sect.missions.length < MISSION_SLOTS && s.lastUpdate >= s.sect.nextPostAt) fillMissions(g);
}

// ── Missions ─────────────────────────────────────────────

const MISSION_WEIGHTS: [MissionType, number][] = [
  ['hunt', 3],
  ['gather', 2],
  ['deliver', 2],
  ['cultivate', 1],
  ['dungeon', 1],
];

function tryGenerate(g: GameContext, type: MissionType): Omit<MissionState, 'uid'> | null {
  const s = g.state;
  const realm = s.player.realm;
  const stones = (n: number) => Math.round(n * Math.pow(4, realm));
  switch (type) {
    case 'hunt': {
      const pool = REGIONS.flatMap((r) => r.monsters)
        .map((id) => MONSTERS[id])
        .filter((m) => !m.boss && m.realm <= realm && m.realm >= realm - 1);
      if (!pool.length) return null;
      const m = pool[randInt(s.rng, 0, pool.length - 1)];
      const qty = randInt(s.rng, 8, 20);
      const stat = `kill_${m.id}`;
      return { type, target: m.id, qty, stat, base: s.stats[stat] ?? 0, contribution: 20 * (1 + realm) + qty, stones: stones(10) };
    }
    case 'gather': {
      const gatherSkills: SkillId[] = ['herbGathering', 'mining', 'woodcutting'];
      const pool = gatherSkills.flatMap((sk) => actionsForSkill(sk)).filter((a) => canPerform(s, a).ok);
      if (!pool.length) return null;
      const a = pool[randInt(s.rng, 0, pool.length - 1)];
      const itemId = a.outputs[0].itemId;
      const qty = randInt(s.rng, 20, 60);
      const stat = `made_${itemId}`;
      return { type, target: itemId, qty, stat, base: s.stats[stat] ?? 0, contribution: 15 * (1 + realm) + Math.round(qty / 2), stones: stones(8) };
    }
    case 'deliver': {
      const craftSkills: SkillId[] = ['alchemy', 'talismans', 'cuisine'];
      const pool = craftSkills
        .flatMap((sk) => actionsForSkill(sk))
        .filter((a) => SKILLS[a.skill] && a.level <= skillLevel(s, a.skill) && (a.realmReq ?? 0) <= realm)
        .filter((a) => !ITEMS[a.outputs[0].itemId]?.teaches);
      if (!pool.length) return null;
      const a = pool[randInt(s.rng, 0, pool.length - 1)];
      const qty = randInt(s.rng, 3, 10);
      return { type, target: a.outputs[0].itemId, qty, stat: null, base: 0, contribution: 40 * (1 + realm) + qty * 5, stones: stones(20) };
    }
    case 'cultivate': {
      const qty = Math.round(stageRequirement(realm, 4) * 2);
      return { type, target: '', qty, stat: 'qiCultivated', base: s.stats.qiCultivated ?? 0, contribution: 30 * (1 + realm), stones: stones(15) };
    }
    case 'dungeon': {
      const pool = DUNGEONS.filter((d) => MONSTERS[d.monsters[d.monsters.length - 1]].realm <= realm);
      if (!pool.length) return null;
      const d = pool[randInt(s.rng, 0, pool.length - 1)];
      const stat = `dungeon_${d.id}`;
      return { type, target: d.id, qty: 1, stat, base: s.stats[stat] ?? 0, contribution: 150 * (1 + realm), stones: d.entryStones * 2 };
    }
  }
}

export function generateMission(g: GameContext): MissionState {
  const s = g.state;
  for (let attempt = 0; attempt < 10; attempt++) {
    const type = weightedPick(s.rng, MISSION_WEIGHTS, ([, w]) => w)[0];
    const m = tryGenerate(g, type);
    if (m) return { ...m, uid: s.sect.nextMissionUid++ };
  }
  return { ...tryGenerate(g, 'cultivate')!, uid: s.sect.nextMissionUid++ };
}

function fillMissions(g: GameContext): void {
  const s = g.state;
  while (s.sect.missions.length < MISSION_SLOTS) s.sect.missions.push(generateMission(g));
  s.sect.nextPostAt = 0;
}

/** Items that count for a delivery: the base item and any of its grades. */
function deliverableIds(state: GameState, baseId: string): string[] {
  return Object.keys(state.bank).filter((id) => id === baseId || ITEMS[id]?.baseId === baseId);
}

export function missionProgress(state: GameState, m: MissionState): { value: number; done: boolean } {
  const value =
    m.type === 'deliver'
      ? deliverableIds(state, m.target).reduce((sum, id) => sum + itemCount(state, id), 0)
      : Math.max(0, (state.stats[m.stat!] ?? 0) - m.base);
  return { value: Math.min(value, m.qty), done: value >= m.qty };
}

export function claimMission(g: GameContext, uid: number): boolean {
  const s = g.state;
  const sect = currentSect(s);
  const m = s.sect.missions.find((x) => x.uid === uid);
  if (!sect || !m || !missionProgress(s, m).done) return false;
  if (m.type === 'deliver') {
    let remaining = m.qty;
    for (const id of deliverableIds(s, m.target)) {
      const take = Math.min(remaining, itemCount(s, id));
      removeItem(s, id, take);
      remaining -= take;
      if (remaining <= 0) break;
    }
  }
  addContribution(s, m.contribution);
  earnStones(s, m.stones, 'Sect');
  addKarma(g, sect.missionKarma);
  addStat(s, 'sectMissions');
  s.sect.missions = s.sect.missions.map((x) => (x.uid === uid ? generateMission(g) : x));
  g.log(`Mission complete: +${m.contribution} contribution, +${m.stones.toLocaleString()} spirit stones.`, 'success');
  return true;
}

/** Give a mission up. Free, but its place stays empty until a new one is posted (MISSION_REPOST_MS). */
export function abandonMission(g: GameContext, uid: number): void {
  const s = g.state;
  if (!s.sect.id || !s.sect.missions.some((x) => x.uid === uid)) return;
  s.sect.missions = s.sect.missions.filter((x) => x.uid !== uid);
  // Abandoning another while one is waiting does not push the first one back.
  if (!s.sect.nextPostAt) s.sect.nextPostAt = s.lastUpdate + MISSION_REPOST_MS;
}

export function rerollMissions(g: GameContext): boolean {
  const s = g.state;
  if (!s.sect.id || s.sect.contribution < MISSION_REROLL_COST) return false;
  s.sect.contribution -= MISSION_REROLL_COST;
  s.sect.missions = [];
  fillMissions(g);
  return true;
}

// ── Treasury & library ───────────────────────────────────

export function treasuryEntries(sect: SectDef): ShopEntry[] {
  // The sect's own gear last, by rank (data/sectGear.ts): sold here and nowhere else.
  return [...COMMON_TREASURY, ...sect.treasury, ...sectGearShelf(sect.id)];
}

/** Exchange contribution for `times` of a shelf's entry at once, or nothing if you cannot afford them all. */
export function buySectItem(g: GameContext, shop: 'treasury' | 'library', itemId: string, times = 1): boolean {
  const s = g.state;
  const sect = currentSect(s);
  if (!sect) return false;
  const n = Math.max(1, Math.floor(times));
  const entry = (shop === 'treasury' ? treasuryEntries(sect) : sect.library).find((e) => e.itemId === itemId);
  if (!entry || s.sect.rank < entry.rank || s.sect.contribution < entry.cost * n) return false;
  s.sect.contribution -= entry.cost * n;
  addItem(s, itemId, (entry.qty ?? 1) * n);
  g.log(`You exchange ${entry.cost * n} contribution for ${(entry.qty ?? 1) * n}× ${ITEMS[itemId].name}.`, 'info');
  return true;
}

// ── Scripture Pavilion ───────────────────────────────────

/**
 * Open the next floor of the pavilion.
 *
 * Two prices, and both are deliberate. Contribution is the one you can grind; sect rank is the one
 * you cannot, because a pavilion that opened its ninth floor to anyone with enough missions behind
 * them would be a shop rather than a library.
 */
export function upgradePavilion(g: GameContext): boolean {
  const s = g.state;
  if (!currentSect(s)) return false;
  const floor = s.sect.pavilionFloor;
  if (floor >= PAVILION_FLOORS) return false;

  const cost = pavilionUpgradeCost(floor);
  const rankNeeded = pavilionRankRequired(floor + 1);
  if (s.sect.rank < rankNeeded || s.sect.contribution < cost) return false;

  s.sect.contribution -= cost;
  s.sect.pavilionFloor = floor + 1;
  g.log(`The ${SECT_BY_ID[s.sect.id!]?.name ?? 'sect'} unseals the ${ordinal(floor + 1)} floor of its Scripture Pavilion.`, 'success');
  return true;
}

const ORDINALS = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'];
const ordinal = (n: number) => ORDINALS[n] ?? `${n}th`;

/** What is on the shelves you are allowed to reach, and whether you already know it. */
export function availableScriptures(s: GameState): ScriptureEntry[] {
  return pavilionStock().filter((e) => e.floor <= s.sect.pavilionFloor);
}

export function knowsScripture(s: GameState, e: ScriptureEntry): boolean {
  return e.kind === 'manual' ? s.player.learnedManuals.includes(e.id) : s.player.learnedTechniques.includes(e.id);
}

/**
 * Study a scripture: pay in contribution, and keep what you read.
 *
 * It teaches directly rather than handing over a scroll. Forty-five entries would otherwise be
 * forty-five item definitions that exist only to be consumed the moment they are bought.
 */
export function studyScripture(g: GameContext, key: string): boolean {
  const s = g.state;
  const entry = availableScriptures(s).find((e) => e.key === key);
  if (!entry || knowsScripture(s, entry)) return false;
  if (s.sect.contribution < entry.cost) return false;

  s.sect.contribution -= entry.cost;
  if (entry.kind === 'manual') s.player.learnedManuals.push(entry.id);
  else s.player.learnedTechniques.push(entry.id);
  g.log(`You study ${entry.name} in the Scripture Pavilion.`, 'realm');
  g.invalidate();
  return true;
}

// ── Tournaments ──────────────────────────────────────────

export interface TournamentReport {
  tier: TournamentTier;
  /** A bout against a rival (rivalId) or, the Elder Tournament's last, against an elder (elderId). */
  rounds: { rivalId?: string; elderId?: string; won: boolean; playerHpPct: number; rivalHpPct: number; seconds: number }[];
  contribution: number;
  stones: number;
  champion: string | null;
}

/** Real weeks and months, for the Inner and Elder tournaments (the Outer goes by the local date). */
function monthKey(now: number): number {
  const d = new Date(now);
  return d.getFullYear() * 12 + d.getMonth();
}

/** Why you cannot enter this tournament now, or null when you can. */
export function tournamentBlocker(state: GameState, now: number, tier: TournamentTier = 'outer'): string | null {
  const def = TOURNAMENT_BY_ID[tier];
  if (!state.sect.id) return 'Only for a sect’s own disciples.';
  if (state.sect.rank < def.rank) return `Opens to ${SECT_RANKS[def.rank].name.toLowerCase()}s.`;
  if (tier === 'outer' && state.sect.tournamentDate === localDateKey(now)) return 'Fought today. The next opens tomorrow.';
  if (tier === 'inner' && state.sect.innerWeek === weekIndex(now)) return 'Fought this week. The next opens on Monday.';
  if (tier === 'elder' && state.sect.elderMonth === monthKey(now)) return 'Fought this month. The next opens on the first.';
  return null;
}

export function tournamentAvailable(state: GameState, now: number, tier: TournamentTier = 'outer'): boolean {
  return tournamentBlocker(state, now, tier) === null;
}

/** Tournaments open to you right now, for the dot on the Martial Stage. */
export function tournamentsOpen(state: GameState, now: number): number {
  return TOURNAMENTS.filter((t) => tournamentAvailable(state, now, t.id)).length;
}

export function runTournament(g: GameContext, now: number, tier: TournamentTier = 'outer'): TournamentReport | null {
  const s = g.state;
  const sect = currentSect(s);
  if (!sect || !tournamentAvailable(s, now, tier)) return null;
  const def = TOURNAMENT_BY_ID[tier];
  if (tier === 'outer') s.sect.tournamentDate = localDateKey(now);
  else if (tier === 'inner') s.sect.innerWeek = weekIndex(now);
  else s.sect.elderMonth = monthKey(now);
  const realm = s.player.realm;
  const report: TournamentReport = { tier, rounds: [], contribution: 0, stones: 0, champion: null };
  const pay = () => {
    report.contribution += 50 * (1 + realm) * def.mult;
    report.stones += Math.round(25 * Math.pow(4, realm) * def.mult);
  };

  for (const rival of rivalsNearPlayer(s).slice(0, def.rivals)) {
    const result = duelRival(g, rival.id);
    report.rounds.push({ rivalId: rival.id, ...result });
    if (result.won) {
      pay();
      changeRelation(g, rival.id, -5);
    } else {
      changeRelation(g, rival.id, 2);
    }
  }
  // The Elder Tournament's finalists are tested by one of the sect's own elders.
  const elder = def.elder ? anElderOf(s.rng, sect.id) : null;
  if (elder) {
    const result = duelElder(g, elder.id);
    report.rounds.push({ elderId: elder.id, ...result });
    if (result.won) pay();
  }

  if (report.rounds.every((r) => r.won)) {
    report.contribution *= 3;
    report.champion = championPrize(s, sect, tier);
    if (report.champion) addItem(s, report.champion, 1);
    addStat(s, 'tournamentsWon');
    if (tier !== 'outer') addStat(s, `${tier}TournamentsWon`);
  }
  addContribution(s, report.contribution);
  earnStones(s, report.stones, 'Sect');
  addStat(s, 'tournaments');
  const wins = report.rounds.filter((r) => r.won).length;
  const beaten = report.rounds
    .filter((r) => r.won)
    .map((r) => (r.rivalId ? RIVAL_BY_ID[r.rivalId].name : `Elder ${ELDER_BY_ID[r.elderId!].name}`))
    .join(', ');
  g.log(
    `${def.name}: ${wins}/${report.rounds.length} victories${report.champion ? `. Champion! Prize: ${ITEMS[report.champion].name}` : ''}. Defeated: ${beaten || 'none'}.`,
    wins === report.rounds.length ? 'loot' : 'info',
  );
  return report;
}

/**
 * What a champion is given: from the treasury at your rank for the Outer; up to a rank above yours
 * for the Inner; and for the Elder, something from the library you do not have yet, up to a rank
 * above (the treasury if there is nothing left to learn).
 */
function championPrize(s: GameState, sect: SectDef, tier: TournamentTier): string | null {
  const reach = s.sect.rank + (tier === 'outer' ? 0 : 1);
  if (tier === 'elder') {
    const unread = sect.library.filter((e) => e.rank <= reach && itemCount(s, e.itemId) === 0 && !knowsItem(s, e.itemId));
    if (unread.length) return unread[randInt(s.rng, 0, unread.length - 1)].itemId;
  }
  const prizes = treasuryEntries(sect).filter((e) => e.rank <= reach);
  return prizes.length ? prizes[randInt(s.rng, 0, prizes.length - 1)].itemId : null;
}

/** Whether a manual or technique scroll is already learned. */
function knowsItem(s: GameState, itemId: string): boolean {
  const teaches = ITEMS[itemId]?.teaches;
  if (!teaches) return false;
  return teaches.kind === 'manual' ? s.player.learnedManuals.includes(teaches.id) : s.player.learnedTechniques.includes(teaches.id);
}
