import { refusedBy } from './disciplines';
import { sectRankMult, sectStipendMult } from './imprintLife';
import { tideContributionMult } from './heavensWill';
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
  MISSION_CONTRIBUTION_MULT,
  missionRealmScale,
  MISSION_SLOTS,
  CULTIVATE_MISSION_SEC,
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
import { chance, randInt, weightedPick } from '../rng';
import { sourcePageOf } from './skills';
import { isUnlocked } from './tutorial';
import { addStat, type GameContext, type GameState, type MissionState, type MissionType, earnStones } from '../state';
import { addItem, itemCount, removeItem } from './inventory';
import { cultivationTotal } from './cultivation';
import { addKarma } from './karma';
import { changeRelation, duelRival, rivalsNearPlayer } from './rivals';
import { anElderOf, duelElder } from './elders';
import { ELDER_BY_ID, eldersOf, type ElderDef } from '../../data/sectElders';
import { weekIndex } from '../../data/sectWar';
import { ESSENCE_ITEM } from '../../data/lifespan';
import { canPerform, skillLevel } from './skills';
import { localDateKey } from './time';
import { sectRemembers } from './finds';
import { gateWaiting } from './carryRecords';
import { amount, an } from '../numText';
import { witness } from './natures';
import { libraryCost, treasuryRank } from './natures';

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
  // Name on the Gate (Imprint Tree): a sect a life before died an Elder of lets you in another way, once.
  const named = gateWaiting(state, sect.id);
  if (sect.karmaMin !== undefined) reqs.push({ label: `Karma ${sect.karmaMin} or higher${named && karma < sect.karmaMin ? `: ${gateWay(sect).label}` : ''}`, met: karma >= sect.karmaMin || named });
  if (sect.karmaMax !== undefined) reqs.push({ label: `Karma ${sect.karmaMax} or lower${named && karma > sect.karmaMax ? `: ${gateWay(sect).label}` : ''}`, met: karma <= sect.karmaMax || named });
  return reqs;
}

/** How a sect that remembers your name lets you in when your karma would not: by its own nature. */
function gateWay(sect: SectDef): { label: string; log: string } {
  if (sect.karmaMin !== undefined) return { label: 'a letter in your old hand opens it', log: `A letter waits at the gate of the ${sect.name}, in a hand you know as your own from a life before. The gatekeeper reads it, and steps aside.` };
  if (sect.karmaMax !== undefined) return { label: 'your old name is a duel they will grant', log: `You speak a name the ${sect.name} has not forgotten. They give you a duel at the gate instead of a question, and you walk through.` };
  return { label: 'a service trial in your old name', log: `The ${sect.name} remembers the name you give. They set you a day of service instead of the usual exam, and you serve it.` };
}

export function joinSect(g: GameContext, sectId: string): boolean {
  const s = g.state;
  const sect = SECT_BY_ID[sectId];
  if (!sect || !joinRequirements(s, sect).every((r) => r.met)) return false;
  // An Upper Lands sect takes in a cultivator who climbed the stair as no servant, whatever their root.
  const rank = Math.max(entranceRank(s.player.root.grade), isUpperSect(sect) ? UPPER_ENTRANCE_RANK : 0);
  const karma = s.player.karma;
  const byName = gateWaiting(s, sectId) && ((sect.karmaMin !== undefined && karma < sect.karmaMin) || (sect.karmaMax !== undefined && karma > sect.karmaMax));
  if (gateWaiting(s, sectId)) s.legacy.carry!.active.gate!.used = true;
  if (byName) g.log(gateWay(sect).log, 'realm');
  s.sect = { ...s.sect, id: sectId, rank, contribution: 0, totalContribution: 0, missions: [], stipendMonth: monthIndex(s) };
  fillMissions(g);
  g.log(`You pass the entrance exam of the ${sect.name} and are accepted as ${an(SECT_RANKS[rank].name)}.`, 'realm');
  // A sect an earlier life rose in remembers you (roadmap stage 57, systems/finds.ts).
  sectRemembers(g, sectId);
  g.invalidate();
  return true;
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
    addKarma(g, LEAVE_SECT_KARMA, `Left the ${sect.name}`);
    witness(g, 'betray', `Left the ${sect.name}`);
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
  return { source: `${sect.name} (${rank.name})`, modifiers: sect.modifiers.map((m) => ({ key: m.key, value: m.value * sectRankMult(state) })) };
}

/**
 * What the next rank gives, said beside what it asks (the idle audit, Phase 3 row 6): the monthly
 * stipend at your realm now, and the sect's own bonuses, which every rank multiplies.
 */
export function promotionGains(state: GameState): string[] | null {
  const next = SECT_RANKS[state.sect.rank + 1];
  const now = SECT_RANKS[state.sect.rank];
  if (!state.sect.id || !next || !now) return null;
  const month = STIPEND_BASE * Math.pow(4, state.player.realm);
  return [
    `Stipend: ${amount(Math.round(month * now.stipend))} to ${amount(Math.round(month * next.stipend))} spirit stones a month`,
    `The sect's bonuses: ×${now.mult} to ×${next.mult}`,
  ];
}

export function promotionRequirements(state: GameState): { label: string; met: boolean }[] | null {
  const next = SECT_RANKS[state.sect.rank + 1];
  if (!state.sect.id || !next) return null;
  const reqs = [{ label: `${amount(next.contribution)} total contribution`, met: state.sect.totalContribution >= next.contribution }];
  if (next.realm > 0) reqs.push({ label: `Realm: ${realmTitle(next.realm)}`, met: state.player.realm >= next.realm });
  return reqs;
}

// ── Rising by strength (O_foR_LiL_olD) ─────────────────────
//
// A cultivator strong enough for the next rank used to grind its contribution all the same. Now,
// with the realm the rank asks and half its contribution, they may stand a trial: a duel against one
// of the sect's elders, or its head for the high ranks. Win and the rank is theirs; lose and they try
// again tomorrow. Contribution still carries everyone else, and the rest of the way for them too.

/** The share of a rank's contribution a trial of rank asks. */
export const RANK_TRIAL_SHARE = 0.5;
/** From this rank up (Grand Elder) the sect's head stands the trial, not an elder. */
export const RANK_TRIAL_HEAD_FROM = 5;

const dayOf = (state: GameState) => Math.floor(state.time.worldSec / DAY_REAL_SEC);

/** Why a trial of rank cannot be stood now, or null. */
export function rankTrialBlocker(state: GameState): string | null {
  const next = SECT_RANKS[state.sect.rank + 1];
  if (!state.sect.id || !next) return 'There is no rank above yours.';
  if (state.player.realm < next.realm) return `The rank asks for ${realmTitle(next.realm)}.`;
  if (state.sect.totalContribution >= next.contribution) return 'Your contribution already earns it: ask for it.';
  const need = Math.ceil(next.contribution * RANK_TRIAL_SHARE);
  if (state.sect.totalContribution < need) return `A trial asks for half the rank's contribution: ${amount(need)}.`;
  if (state.sect.trialDay === dayOf(state)) return 'You stood a trial today. Tomorrow.';
  return null;
}

/** Who stands the trial for the next rank: an elder, or the head from Grand Elder up. */
export function rankTrialJudge(state: GameState): ElderDef | null {
  const sectId = state.sect.id;
  if (!sectId) return null;
  const people = eldersOf(sectId);
  if (state.sect.rank + 1 >= RANK_TRIAL_HEAD_FROM) return people.find((e) => e.role === 'head') ?? null;
  return people.find((e) => e.role === 'elder') ?? null;
}

/** Stand a trial of rank: beat the judge and rise a rank, whatever contribution is still owed. */
export function rankTrial(g: GameContext): { won: boolean; text: string } | null {
  const s = g.state;
  const judge = rankTrialJudge(s);
  if (rankTrialBlocker(s) || !judge) return null;
  s.sect.trialDay = dayOf(s);
  const result = duelElder(g, judge.id);
  const title = judge.role === 'head' ? judge.name : `Elder ${judge.name}`;
  if (!result.won) {
    g.log(`⚔️ ${title} turns you back. The rank waits for another day.`, 'warning');
    g.invalidate();
    return { won: false, text: `${title} turns you back, on ${Math.round(result.rivalHpPct * 100)}% of their vitality. Try again tomorrow.` };
  }
  s.sect.rank++;
  addStat(s, 'rankTrials');
  g.log(`⚔️ You best ${title} before the hall, and are raised to ${SECT_RANKS[s.sect.rank].name} of the ${currentSect(s)!.name}.`, 'realm');
  g.invalidate();
  return { won: true, text: `You best ${title}, and the sect raises you to ${SECT_RANKS[s.sect.rank].name}.` };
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

/** Contribution earned, after any tide of Heaven's Will on the sects. Returns what was given. */
export function addContribution(s: GameState, amount: number): number {
  if (amount > 0) amount = Math.round(amount * tideContributionMult(s));
  s.sect.contribution += amount;
  s.sect.totalContribution += amount;
  return amount;
}

// ── Stipend ──────────────────────────────────────────────

export function monthIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / (DAY_REAL_SEC * DAYS_PER_MONTH));
}

export function stipendAmount(state: GameState): number {
  return Math.round(STIPEND_BASE * Math.pow(4, state.player.realm) * sectStipendMult(state));
}

/** `now` is the moment being lived: while time away is replayed, a moment in the past, so a deadline is not judged by the hour you came back. */
export function tickSect(g: GameContext, now = g.state.lastUpdate): void {
  const s = g.state;
  if (!s.sect.id) return;
  const month = monthIndex(s);
  if (month > s.sect.stipendMonth) {
    const months = Math.min(12, month - s.sect.stipendMonth);
    const stones = stipendAmount(s) * months;
    earnStones(s, stones, 'Sect');
    s.sect.stipendMonth = month;
    g.log(`The sect pays your stipend: ${amount(stones)} spirit stones.`, 'loot');
  }
  // A perilous mission not done in time is failed.
  for (const m of s.sect.missions) {
    if (m.perilous && m.deadline && now > m.deadline && !missionProgress(s, m).done) failPerilous(g, m, 'Its time ran out.');
  }
  // A place left empty by an abandoned mission is posted again once its hour is up.
  if (s.sect.missions.length < MISSION_SLOTS && now >= s.sect.nextPostAt) fillMissions(g);
}

// ── Perilous missions (O_foR_LiL_olD) ─────────────────────
//
// Now and then the board posts a mission that pays several times over and punishes failure: a hunt
// of beasts a realm above yours, or a dungeon past your own, to be done within a day. Abandoned or
// left too long, it costs contribution and leaves you hurt.

/** The share of missions posted perilous, from Outer Disciple up. */
export const PERIL_CHANCE = 0.15;
export const PERIL_REWARD_MULT = 3;
export const PERIL_HOURS = 24;
/** What failing one costs: this share of its contribution, and an injury. */
export const PERIL_FAIL_SHARE = 0.5;
export const PERIL_INJURY_SEC = 1800;

function failPerilous(g: GameContext, m: MissionState, why: string): void {
  const s = g.state;
  const lost = Math.min(s.sect.contribution, Math.round(m.contribution * PERIL_FAIL_SHARE));
  s.sect.contribution -= lost;
  s.buffs = s.buffs.filter((b) => b.id !== 'perilFailed');
  s.buffs.push({ id: 'perilFailed', name: 'Wounded on a perilous mission', kind: 'injury', modifiers: [{ key: 'cultivationPct', value: -20 }, { key: 'maxHpPct', value: -15 }], remainingSec: PERIL_INJURY_SEC });
  s.sect.missions = s.sect.missions.filter((x) => x.uid !== m.uid);
  if (!s.sect.nextPostAt) s.sect.nextPostAt = s.lastUpdate + MISSION_REPOST_MS;
  g.log(`☠️ The perilous mission is failed. ${why} You lose ${amount(lost)} contribution and come back hurt.`, 'danger');
  g.invalidate();
}

/** A perilous mission: one a step past you, and worth several times as much. */
function tryPerilous(g: GameContext): Omit<MissionState, 'uid'> | null {
  const s = g.state;
  const realm = s.player.realm;
  // No deadline yet: its day starts when you accept it (acceptMission).
  const deadline = undefined;
  const dungeons = DUNGEONS.filter((d) => {
    const boss = MONSTERS[d.monsters[d.monsters.length - 1]].realm;
    return boss > realm && boss <= realm + 1;
  });
  if (dungeons.length && chance(s.rng, 0.4)) {
    const d = dungeons[randInt(s.rng, 0, dungeons.length - 1)];
    const stat = `dungeon_${d.id}`;
    return { type: 'dungeon', target: d.id, qty: 1, stat, base: s.stats[stat] ?? 0, contribution: 150 * (1 + realm) * PERIL_REWARD_MULT, stones: d.entryStones * 2 * PERIL_REWARD_MULT, perilous: true, deadline };
  }
  const pool = REGIONS.flatMap((r) => r.monsters)
    .map((id) => MONSTERS[id])
    .filter((m) => !m.boss && m.realm === realm + 1);
  if (!pool.length) return null;
  const m = pool[randInt(s.rng, 0, pool.length - 1)];
  const qty = randInt(s.rng, 10, 20);
  const stat = `kill_${m.id}`;
  return {
    type: 'hunt', target: m.id, qty, stat, base: s.stats[stat] ?? 0,
    contribution: (20 * (1 + realm) + qty) * PERIL_REWARD_MULT, stones: Math.round(10 * Math.pow(4, realm)) * PERIL_REWARD_MULT, perilous: true, deadline,
  };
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
      const pool = gatherSkills.flatMap((sk) => actionsForSkill(sk)).filter((a) => canPerform(s, a).ok && isUnlocked(s, `skill:${a.skill}`));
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
        .filter((a) => !ITEMS[a.outputs[0].itemId]?.teaches)
        // A profession whose page is still hidden is not asked of you.
        .filter((a) => isUnlocked(s, `skill:${a.skill}`))
        // Nothing brewed with your own life, and nothing you have not found the recipe for.
        .filter((a) => !a.inputs.some((i) => i.itemId === ESSENCE_ITEM) && (!a.hidden || (s.legacy.hiddenFound ?? []).includes(a.id)));
      if (!pool.length) return null;
      const a = pool[randInt(s.rng, 0, pool.length - 1)];
      const qty = randInt(s.rng, 3, 10);
      return { type, target: a.outputs[0].itemId, qty, stat: null, base: 0, contribution: 40 * (1 + realm) + qty * 5, stones: stones(20) };
    }
    case 'cultivate': {
      // About an hour of meditation at your own pace, and never more than the two stages' qi it asked
      // before: late on that was 130 to 300 hours, a slot held for a week (Kit, 2026-12-06).
      const hour = cultivationTotal(s, g.mods()) * CULTIVATE_MISSION_SEC;
      const qty = Math.max(1, Math.round(Math.min(stageRequirement(realm, 4) * 2, hour > 0 ? hour : Infinity)));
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

/**
 * Why a posted mission cannot be worked yet, or null. A board left from before this rule may ask for
 * a gathering or craft whose profession page is still hidden; it stays on the board, greyed out.
 */
export function missionLocked(state: GameState, m: MissionState): string | null {
  if (m.type !== 'gather' && m.type !== 'deliver') return null;
  const page = sourcePageOf(m.target)?.page;
  if (!page || !page.startsWith('skill:') || isUnlocked(state, page)) return null;
  return `Needs ${SKILLS[page.slice(6) as SkillId]?.name ?? 'a profession'}, which you have not opened yet.`;
}

export function generateMission(g: GameContext): MissionState {
  const s = g.state;
  const posted = (m: Omit<MissionState, 'uid'>): MissionState => ({
    ...m,
    uid: s.sect.nextMissionUid++,
    contribution: Math.round(m.contribution * MISSION_CONTRIBUTION_MULT * missionRealmScale(s.player.realm)),
  });
  // One perilous mission on the board at a time.
  if (s.sect.rank >= 1 && !s.sect.missions.some((m) => m.perilous) && chance(s.rng, PERIL_CHANCE)) {
    const m = tryPerilous(g);
    if (m) return posted(m);
  }
  for (let attempt = 0; attempt < 10; attempt++) {
    const type = weightedPick(s.rng, MISSION_WEIGHTS, ([, w]) => w)[0];
    const m = tryGenerate(g, type);
    if (m) return posted(m);
  }
  return posted(tryGenerate(g, 'cultivate')!);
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

/** A perilous mission waiting on the board to be accepted: no clock and no progress until it is. */
export const awaitingAcceptance = (m: MissionState) => !!m.perilous && m.deadline === undefined;

/** Take on a perilous mission: its day starts now, and so does its count. */
export function acceptMission(g: GameContext, uid: number): boolean {
  const s = g.state;
  const m = s.sect.missions.find((x) => x.uid === uid);
  if (!s.sect.id || !m || !awaitingAcceptance(m)) return false;
  m.deadline = s.lastUpdate + PERIL_HOURS * 3600 * 1000;
  if (m.stat) m.base = s.stats[m.stat] ?? 0;
  g.log(`☠️ You take on the perilous mission. You have ${PERIL_HOURS} hours.`, 'warning');
  return true;
}

export function missionProgress(state: GameState, m: MissionState): { value: number; done: boolean } {
  if (awaitingAcceptance(m)) return { value: 0, done: false };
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
  addKarma(g, sect.missionKarma, `A mission for the ${sect.name}`);
  addStat(s, 'sectMissions');
  s.sect.missions = s.sect.missions.map((x) => (x.uid === uid ? generateMission(g) : x));
  g.log(`Mission complete: +${amount(m.contribution)} contribution, +${amount(m.stones)} spirit stones.`, 'success');
  return true;
}

/** Give a mission up. Free, but its place stays empty until a new one is posted (MISSION_REPOST_MS). */
export function abandonMission(g: GameContext, uid: number): void {
  const s = g.state;
  if (!s.sect.id || !s.sect.missions.some((x) => x.uid === uid)) return;
  const m = s.sect.missions.find((x) => x.uid === uid)!;
  // Declining one not yet accepted costs nothing; giving up one accepted fails it.
  if (m.perilous && !awaitingAcceptance(m)) {
    failPerilous(g, m, 'You gave it up.');
    return;
  }
  s.sect.missions = s.sect.missions.filter((x) => x.uid !== uid);
  // Abandoning another while one is waiting does not push the first one back.
  if (!s.sect.nextPostAt) s.sect.nextPostAt = s.lastUpdate + MISSION_REPOST_MS;
}

/** A new board keeps a mission you accepted under peril, and any finished one still waiting to be claimed. */
export function rerollKeeps(state: GameState, m: MissionState): boolean {
  return (!!m.perilous && !awaitingAcceptance(m)) || missionProgress(state, m).done;
}

export function rerollMissions(g: GameContext): boolean {
  const s = g.state;
  if (!s.sect.id || s.sect.contribution < MISSION_REROLL_COST) return false;
  s.sect.contribution -= MISSION_REROLL_COST;
  // A perilous mission you accepted stays yours, and a finished one keeps its reward until claimed.
  s.sect.missions = s.sect.missions.filter((m) => rerollKeeps(s, m));
  fillMissions(g);
  return true;
}

// ── Treasury & library ───────────────────────────────────

export function treasuryEntries(sect: SectDef): ShopEntry[] {
  // The sect's own gear last, by rank (data/sectGear.ts): sold here and nowhere else.
  return [...COMMON_TREASURY, ...sect.treasury, ...sectGearShelf(sect.id)];
}

/**
 * What a shelf's entry costs you in contribution: the library's own teachings at a disciple's price
 * (roadmap stage 60, a player's ask: cheaper for its own disciples than the same book elsewhere).
 */
export function shopCost(shop: 'treasury' | 'library', entry: ShopEntry): number {
  return shop === 'library' ? libraryCost(entry) : entry.cost;
}

/** The sect rank an entry asks of you: the pill your next breakthrough takes comes in reach sooner (stage 60). */
export function shopRank(state: GameState, shop: 'treasury' | 'library', entry: ShopEntry): number {
  return shop === 'treasury' ? treasuryRank(state, entry) : entry.rank;
}

/** Exchange contribution for `times` of a shelf's entry at once, or nothing if you cannot afford them all. */
export function buySectItem(g: GameContext, shop: 'treasury' | 'library', itemId: string, times = 1): boolean {
  const s = g.state;
  const sect = currentSect(s);
  if (!sect) return false;
  const n = Math.max(1, Math.floor(Number(times)) || 1);
  const entry = (shop === 'treasury' ? treasuryEntries(sect) : sect.library).find((e) => e.itemId === itemId);
  if (!entry) return false;
  const cost = shopCost(shop, entry);
  if (s.sect.rank < shopRank(s, shop, entry) || s.sect.contribution < cost * n) return false;
  s.sect.contribution -= cost * n;
  addItem(s, itemId, (entry.qty ?? 1) * n);
  g.log(`You exchange ${amount(cost * n)} contribution for ${(entry.qty ?? 1) * n}× ${ITEMS[itemId].name}.`, 'info');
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
  if (entry.kind !== 'manual' && refusedBy(g, 'selfTaught')) return false;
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
  if (!sect || !Object.hasOwn(TOURNAMENT_BY_ID, tier) || !tournamentAvailable(s, now, tier)) return null;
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
  report.contribution = addContribution(s, report.contribution);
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
  if (teaches.kind === 'method') return s.player.foundMethods?.includes(teaches.id) ?? false;
  return teaches.kind === 'manual' ? s.player.learnedManuals.includes(teaches.id) : s.player.learnedTechniques.includes(teaches.id);
}
