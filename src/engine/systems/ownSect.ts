import { ITEMS } from '../../data/items';
import {
  DISCIPLE_GIVEN,
  DISCIPLE_SURNAMES,
  discipleCap,
  discipleOutput,
  DISCIPLE_MAX_REALM,
  FOUND_COST,
  FOUND_REALM_REQ,
  gateStrength,
  GRADUATE_LOYALTY,
  GRADUATE_MIN_REALM,
  HALLS,
  HALL_BY_ID,
  hallUpgradeCost,
  hallUpgradeInputs,
  MAX_HALL_LEVEL,
  RAID_HELD_IN_PERSON_LOYALTY,
  RAID_HELD_LOYALTY,
  raidIntervalDays,
  raidParty,
  raidPower,
  RAID_SWING,
  RAID_WARNING_DAYS,
  RECRUIT_GRADE_WEIGHTS,
  recruitIntervalDays,
  reputationTier,
  SPECIALTY_BY_ID,
  type Duty,
} from '../../data/ownSect';
import { MOMENTS } from '../../data/sectLife';
import { ELDER_BY_ID } from '../../data/sectElders';
import { anElderOf } from './elders';
import { allyHelp, diplomacyDay, enemies, raidingSect } from './diplomacy';
import { WAR_RAID_INTERVAL } from '../../data/diplomacy';
import type { Alignment } from '../../data/sects';
import type { Modifier, RootGrade } from '../../data/types';
import { DAY_REAL_SEC } from '../../data/time';
import { chance, nextFloat, randInt, weightedPick } from '../rng';
import { addStat, type DiscipleState, type GameContext, type GameState, type IncomingRaid } from '../state';
import { addItem, haveForCost, payCost } from './inventory';
import { inSeclusion, noteMissed } from './seclusion';
import { breakThrough, dutyWorth, forget, guardWorth, lifeDay, newLife, noteMoment, sectLog, traitOf } from './sectLife';

// Founding your own sect. See docs/SPEC.md (M9) §2.

/** Whole in-game days since the world began. */
function dayIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

/** Never simulate more than this many days in one catch-up, however long the player was away. */
const MAX_CATCHUP_DAYS = 120;

export function hallLevel(state: GameState, id: string): number {
  return state.ownSect.halls[id] ?? 0;
}

/** Why you cannot found a sect yet, or null when you can. */
export function foundBlocker(state: GameState): string | null {
  if (state.ownSect.founded) return 'You already lead a sect.';
  if (state.player.realm < FOUND_REALM_REQ) {
    return 'Only a Nascent Soul cultivator can raise a sect that anyone will take seriously.';
  }
  if (state.sect.id) return 'Leave your current sect first. You cannot serve and lead.';
  if (state.spiritStones < FOUND_COST) return `You need ${FOUND_COST.toLocaleString()} spirit stones.`;
  return null;
}

export function foundSect(
  ctx: GameContext,
  name: string,
  alignment: Alignment,
  specialty: string,
  now: number,
): boolean {
  const s = ctx.state;
  if (foundBlocker(s)) return false;
  const trimmed = name.trim().slice(0, 28);
  if (!trimmed) return false;
  if (!SPECIALTY_BY_ID[specialty]) return false;

  s.spiritStones -= FOUND_COST;
  s.ownSect.founded = true;
  s.ownSect.name = trimmed;
  s.ownSect.alignment = alignment;
  s.ownSect.specialty = specialty;
  s.ownSect.foundedAt = now;
  s.ownSect.halls = { discipleHall: 1 };
  s.ownSect.incomeDay = dayIndex(s);
  s.ownSect.log = [{ at: now, text: `${trimmed} is founded. The mountain has a name.` }];
  ctx.log(`🏯 You found ${trimmed}. The first stone is laid.`, 'realm');
  ctx.invalidate();
  return true;
}

export function hallUpgradeBlocker(state: GameState, id: string): string | null {
  const def = HALL_BY_ID[id];
  if (!def) return 'Unknown hall.';
  if (!state.ownSect.founded) return 'Found a sect first.';
  const level = hallLevel(state, id);
  if (level >= MAX_HALL_LEVEL) return 'Already at its full height.';
  if (state.spiritStones < hallUpgradeCost(def, level)) return 'Not enough spirit stones.';
  for (const input of hallUpgradeInputs(def, level)) {
    if (haveForCost(state, input.itemId) < input.qty) {
      return `Needs ${input.qty} ${ITEMS[input.itemId]?.name ?? input.itemId}.`;
    }
  }
  return null;
}

export function upgradeHall(ctx: GameContext, id: string): boolean {
  const s = ctx.state;
  if (hallUpgradeBlocker(s, id)) return false;
  const def = HALL_BY_ID[id];
  const level = hallLevel(s, id);
  s.spiritStones -= hallUpgradeCost(def, level);
  for (const input of hallUpgradeInputs(def, level)) payCost(s, input.itemId, input.qty);
  s.ownSect.halls[id] = level + 1;
  ctx.log(`${def.icon} ${def.name} rises to level ${level + 1}.`, 'success');
  ctx.invalidate();
  return true;
}

/** Reputation is what the sect is, not a currency: it is recomputed from what you have built. */
export function computeReputation(state: GameState): number {
  const halls = HALLS.reduce((sum, h) => sum + hallLevel(state, h.id) * 60, 0);
  const disciples = state.ownSect.disciples.reduce(
    (sum, d) => sum + 20 + d.realm * 35 + discipleOutput(d.realm, d.grade) * 6,
    0,
  );
  const raids = state.ownSect.raidsWon * 40;
  return Math.round(halls + disciples + raids);
}

/** What leading a sect gives you personally: your specialty, plus the spirit vein under it. */
export function ownSectModifiers(state: GameState): Modifier[] {
  if (!state.ownSect.founded) return [];
  const out: Modifier[] = [];
  const spec = SPECIALTY_BY_ID[state.ownSect.specialty];
  if (spec) {
    // The sect's own standing sharpens what it is known for.
    const tier = reputationTier(state.ownSect.reputation).index;
    const scale = 1 + tier * 0.25;
    for (const m of spec.modifiers) out.push({ key: m.key, value: Math.round(m.value * scale * 10) / 10 });
  }
  const vein = hallLevel(state, 'spiritVein');
  if (vein > 0) out.push({ key: 'cultivationPct', value: vein * 6 });
  return out;
}

function newDisciple(ctx: GameContext, now: number): DiscipleState {
  const s = ctx.state;
  const grade = weightedPick(s.rng, RECRUIT_GRADE_WEIGHTS, (e) => e.weight).grade as RootGrade;
  const surname = DISCIPLE_SURNAMES[randInt(s.rng, 0, DISCIPLE_SURNAMES.length - 1)];
  const given = DISCIPLE_GIVEN[randInt(s.rng, 0, DISCIPLE_GIVEN.length - 1)];
  const who = { name: `${surname} ${given}`, gender: (chance(s.rng, 0.5) ? 'male' : 'female') as DiscipleState['gender'] };
  return {
    uid: s.ownSect.nextDiscipleUid++,
    ...who,
    ...newLife(s.rng, dayIndex(s), who, 'joined'),
    grade,
    // A better root tends to arrive already further along.
    realm: grade === 'heavenly' || grade === 'variant' ? 1 : 0,
    progress: 0,
    loyalty: 55 + randInt(s.rng, 0, 20),
    duty: 'cultivating',
    joinedAt: now,
  };
}

/**
 * Why a disciple of your own lineage cannot join your sect yet, or null when they can. A player
 * asked what disciples were for once they had caught up; this is the answer: teach them, then send
 * them to the sect you built, where they work for it, and take on someone new.
 */
export function graduateBlocker(state: GameState, uid: number): string | null {
  const d = state.lineage.disciples.find((x) => x.uid === uid);
  if (!d) return 'Gone.';
  if (!state.ownSect.founded) return 'Found a sect of your own, and they can join it.';
  if (d.realm < GRADUATE_MIN_REALM) return 'Teach them through their first breakthrough before you send them anywhere.';
  if (state.ownSect.disciples.length >= discipleCap(hallLevel(state, 'discipleHall'))) {
    return 'Your sect has no room. Raise its Disciple Hall.';
  }
  return null;
}

/** A disciple of your lineage joins your sect: as far along as you taught them, and loyal. */
export function graduateDisciple(ctx: GameContext, uid: number): boolean {
  const s = ctx.state;
  if (graduateBlocker(s, uid)) return false;
  const d = s.lineage.disciples.find((x) => x.uid === uid)!;
  s.lineage.disciples = s.lineage.disciples.filter((x) => x.uid !== uid);
  s.ownSect.disciples.push({
    uid: s.ownSect.nextDiscipleUid++,
    name: d.name,
    gender: d.gender,
    grade: d.grade,
    // As far as you taught them: the sect's own limit (DISCIPLE_MAX_REALM) is how far a disciple
    // climbs on their own, not a ceiling to cut your teaching down to (a player's disciples were
    // dropped to Spirit Severing on joining, with nothing said).
    realm: d.realm,
    progress: 0,
    loyalty: GRADUATE_LOYALTY,
    duty: 'cultivating',
    joinedAt: s.lastUpdate,
    ...newLife(s.rng, dayIndex(s), d, 'graduated'),
  });
  addStat(s, 'disciplesGraduated');
  sectLog(ctx, `${d.name}, your own disciple, joins the sect.`);
  ctx.log(`🎓 ${d.name} leaves your side for ${s.ownSect.name}, and takes your teaching with them.`, 'realm');
  ctx.invalidate();
  return true;
}

export function setDuty(ctx: GameContext, uid: number, duty: Duty): void {
  const d = ctx.state.ownSect.disciples.find((x) => x.uid === uid);
  if (!d) return;
  d.duty = duty;
  ctx.invalidate();
}

export function expelDisciple(ctx: GameContext, uid: number): void {
  const s = ctx.state;
  const d = s.ownSect.disciples.find((x) => x.uid === uid);
  if (!d) return;
  s.ownSect.disciples = s.ownSect.disciples.filter((x) => x.uid !== uid);
  forget(s, uid);
  // Expelling is noticed. The rest wonder who is next.
  for (const other of s.ownSect.disciples) other.loyalty = Math.max(0, other.loyalty - 4);
  sectLog(ctx, `${d.name} is struck from the register.`);
  ctx.invalidate();
}

export function collectPending(ctx: GameContext): { stones: number; items: Record<string, number> } | null {
  const s = ctx.state;
  const p = s.ownSect.pending;
  if (p.stones <= 0 && !Object.keys(p.items).length) return null;
  const taken = { stones: p.stones, items: { ...p.items } };
  s.spiritStones += p.stones;
  for (const [id, qty] of Object.entries(p.items)) addItem(s, id, qty);
  s.ownSect.pending = { stones: 0, items: {} };
  ctx.invalidate();
  return taken;
}


function addPending(state: GameState, itemId: string, qty: number): void {
  if (qty <= 0) return;
  state.ownSect.pending.items[itemId] = (state.ownSect.pending.items[itemId] ?? 0) + qty;
}

/**
 * One in-game day of sect life: disciples grow, duties pay, recruits arrive, raids land. `today` is
 * true for the day it is now, rather than a day being caught up on: only a raid that comes today
 * can be seen on the road and met.
 */
function runDay(ctx: GameContext, now: number, day: number, today = false): void {
  const s = ctx.state;
  const sect = s.ownSect;

  // ── Disciples cultivate ──────────────────────────────────────────
  const pavilion = hallLevel(s, 'scripturePavilion');
  for (const d of sect.disciples) {
    const talent = discipleOutput(0, d.grade);
    const dutySpeed = d.duty === 'cultivating' && !d.away ? 2 : 1;
    d.progress += 0.012 * talent * dutySpeed * (1 + pavilion * 0.2) * (traitOf(d).cultivation ?? 1);
    while (d.progress >= 1 && d.realm < DISCIPLE_MAX_REALM) {
      d.progress -= 1;
      breakThrough(ctx, d, day);
    }
    if (d.realm >= DISCIPLE_MAX_REALM) d.progress = Math.min(d.progress, 0.999);

    // Loyalty drifts toward how well the sect is doing, and your own karma.
    const standing = reputationTier(sect.reputation).index * 3 + (s.player.karma ?? 0) / 40;
    d.loyalty = Math.max(0, Math.min(100, d.loyalty + (standing > 0 ? 0.6 * (traitOf(d).warmth ?? 1) : -0.4)));
  }

  // A disciple with nothing left to be loyal to walks down the mountain.
  const leaving = sect.disciples.filter((d) => d.loyalty <= 0);
  if (leaving.length) {
    sect.disciples = sect.disciples.filter((d) => d.loyalty > 0);
    for (const d of leaving) {
      forget(s, d.uid);
      sectLog(ctx, `${d.name} has left the sect without a word.`);
    }
  }

  // ── Duties pay out ───────────────────────────────────────────────
  let gathering = 0;
  let alchemy = 0;
  for (const d of sect.disciples) {
    const out = dutyWorth(d);
    if (d.duty === 'gathering') gathering += out;
    else if (d.duty === 'alchemy') alchemy += out;
  }

  const vault = hallLevel(s, 'treasureVault');
  if (vault > 0) sect.pending.stones += Math.round(vault * 260 * (1 + sect.disciples.length * 0.08));

  if (gathering > 0) {
    addPending(s, 'spirit_grass', Math.floor(gathering * 1.6));
    addPending(s, 'spirit_jade', Math.floor(gathering * 0.35));
    if (gathering >= 8) addPending(s, 'earth_marrow_crystal', Math.floor(gathering * 0.08));
  }

  const alchemyHall = hallLevel(s, 'alchemyHall');
  if (alchemyHall > 0 && alchemy > 0) {
    addPending(s, 'qi_gathering_pill', Math.floor((alchemy * alchemyHall) / 6));
  }

  // ── Recruiting ───────────────────────────────────────────────────
  const cap = discipleCap(hallLevel(s, 'discipleHall'));
  if (sect.disciples.length < cap) {
    sect.recruitDays++;
    const need = recruitIntervalDays(hallLevel(s, 'discipleHall'), sect.reputation);
    if (sect.recruitDays >= need) {
      sect.recruitDays = 0;
      const d = newDisciple(ctx, now);
      sect.disciples.push(d);
      sectLog(ctx, `${d.name} asks to be taken in, and is.`);
    }
  }

  // ── Raids ────────────────────────────────────────────────────────
  if (sect.reputation >= 150) {
    sect.raidDays++;
    if (sect.raidDays >= raidEvery(s)) {
      sect.raidDays = 0;
      // One still on the road meets the gate before the next sets out.
      if (sect.raid) settleRaid(ctx, now);
      const raid = rollRaid(s);
      // Sealed in, you cannot go and meet it; on a day already past, it has come and gone.
      if (today && !inSeclusion(s)) {
        sect.raid = raid;
        const leader = raid.leader ? ELDER_BY_ID[raid.leader] : null;
        ctx.log(`⚔️ Raiders from the ${raid.from}${leader ? `, led by Elder ${leader.name},` : ''} are on the road to ${sect.name}.`, 'warning');
      } else resolveRaid(ctx, now, raid);
    }
  }

  // ── Their own lives: errands, moments, bonds, requests (sectLife.ts) ─
  lifeDay(ctx, day);
  // ── The old sects: regard drifts, untended alliances lapse (diplomacy.ts) ─
  diplomacyDay(ctx);

  sect.reputation = computeReputation(s);
}

/** Days between raids: a bigger name is hit more often, and a sect at war oftener still. */
export function raidEvery(state: GameState): number {
  return Math.max(4, Math.round(raidIntervalDays(state.ownSect.reputation) * (enemies(state).length ? WAR_RAID_INTERVAL : 1)));
}

/** How strong the gate is today: the Guardian Formation and every disciple on guarding duty. */
export function sectDefence(state: GameState): number {
  const guards = state.ownSect.disciples.reduce((sum, d) => sum + guardWorth(d), 0);
  // Allies stand at your gate when somebody else comes for it (diplomacy.ts).
  return gateStrength(hallLevel(state, 'guardianFormation'), guards) + allyHelp(state);
}

/** A raid sets out: who sent it, how hard it will hit, and how many come. */
function rollRaid(s: GameState): IncomingRaid {
  const sect = s.ownSect;
  const attack = raidPower(sect.reputation) * (1 - RAID_SWING + nextFloat(s.rng) * RAID_SWING * 2);
  const from = raidingSect(s, s.rng);
  return {
    from: from.name,
    leader: anElderOf(s.rng, from.id)?.id ?? null,
    attack,
    party: raidParty(sect.reputation),
    realm: s.player.realm,
    dueAt: s.time.worldSec + RAID_WARNING_DAYS * DAY_REAL_SEC,
    endsAt: null,
    cut: [],
  };
}

/** What is left of a raid to break the gate: a share off it for every raider cut down. */
export function raidLeft(raid: IncomingRaid): number {
  return raid.attack * Math.max(0, 1 - raid.cut.length / raid.party);
}

/** The raid on the road meets the gate now, with you or without you, and is over. */
export function settleRaid(ctx: GameContext, now: number): void {
  const raid = ctx.state.ownSect.raid;
  if (!raid) return;
  ctx.state.ownSect.raid = null;
  resolveRaid(ctx, now, raid);
  ctx.invalidate();
}

function resolveRaid(ctx: GameContext, now: number, raid: IncomingRaid): void {
  const s = ctx.state;
  const sect = s.ownSect;
  const defence = sectDefence(s);
  const attack = raidLeft(raid);
  const met = raid.endsAt !== null;
  const cut = raid.cut.length;
  const day = dayIndex(s);
  const from = { from: raid.from };
  const yours = met ? `You meet the ${raid.from}'s raiders at the gate and cut down ${cut === raid.party ? 'every one of them' : `${cut} of ${raid.party}`}. ` : '';

  if (defence >= attack) {
    sect.raidsWon++;
    // Holding the gate together is what a sect is for. It wins back some of what a lost raid costs,
    // and more when they saw their sect master at it.
    const loyalty = met ? RAID_HELD_IN_PERSON_LOYALTY : RAID_HELD_LOYALTY;
    for (const d of sect.disciples) {
      d.loyalty = Math.min(100, d.loyalty + loyalty);
      // Those who were there remember it: everyone who saw you at the gate, or the guards who held it.
      if (d.away) continue;
      if (met) noteMoment(d, day, MOMENTS.sawYou, from);
      else if (d.duty === 'guarding') noteMoment(d, day, MOMENTS.heldGate, from);
    }
    const spoils = Math.round(raid.attack * 6);
    sect.pending.stones += spoils;
    const text = met
      ? `${yours}${cut === raid.party ? '' : 'The guards turn back the rest. '}The sect takes ${spoils.toLocaleString()} spirit stones from what they dropped.`
      : `A raiding party is turned back at the gate. The sect takes ${spoils.toLocaleString()} spirit stones from what they dropped.`;
    sect.lastRaid = { at: now, won: true, text };
    noteMissed(s, `${sect.name} turned back a raid while you were sealed in.`);
    sectLog(ctx, text);
    ctx.log(`🛡️ ${sect.name} repels a raid.`, 'success');
  } else {
    sect.raidsLost++;
    const lostStones = Math.min(sect.pending.stones, Math.round(attack * 8));
    sect.pending.stones -= lostStones;
    // A bad raid can cost you a disciple, and shakes everyone else.
    // Only somebody who was there: not one away on an errand or at home.
    let lostName = '';
    const here = sect.disciples.filter((d) => !d.away);
    if (here.length > 0 && chance(s.rng, 0.45)) {
      const lost = here[randInt(s.rng, 0, here.length - 1)];
      lostName = lost.name;
      sect.disciples = sect.disciples.filter((d) => d !== lost);
      forget(s, lost.uid);
    }
    for (const d of sect.disciples) {
      d.loyalty = Math.max(0, d.loyalty - 8);
      if (!d.away) noteMoment(d, day, MOMENTS.gateBroke, from);
    }
    const text =
      `${met ? `${yours}The rest break through. ` : 'The gate is broken. '}${lostStones.toLocaleString()} spirit stones are carried off` +
      (lostName ? `, and ${lostName} does not survive the night.` : '.');
    sect.lastRaid = { at: now, won: false, text };
    noteMissed(s, `${sect.name} was raided while you were sealed in.`);
    sectLog(ctx, text);
    ctx.log(`⚔️ ${sect.name} is raided.`, 'danger');
  }
}

/** Called from the main tick. Sect life runs on the in-game calendar, so it works offline too. */
export function tickOwnSect(ctx: GameContext, now: number): void {
  const s = ctx.state;
  if (!s.ownSect.founded) return;
  const today = dayIndex(s);
  // A save from before the sect existed starts counting from now, not from the world's first day.
  // Day 0 is a real day, so the sentinel is -1 rather than 0.
  // A raid on the road reaches the gate when it is due; one met in person ends when its time is up.
  const raid = s.ownSect.raid;
  if (raid && s.time.worldSec >= (raid.endsAt ?? raid.dueAt)) settleRaid(ctx, now);
  if (s.ownSect.incomeDay < 0 || s.ownSect.incomeDay > today) {
    s.ownSect.incomeDay = today;
    return;
  }
  let owed = today - s.ownSect.incomeDay;
  if (owed <= 0) return;
  if (owed > MAX_CATCHUP_DAYS) owed = MAX_CATCHUP_DAYS;
  for (let i = 0; i < owed; i++) runDay(ctx, now, today - owed + 1 + i, i === owed - 1);
  s.ownSect.incomeDay = today;
  ctx.invalidate();
}
