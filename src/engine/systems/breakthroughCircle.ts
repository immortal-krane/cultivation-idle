import { COMPANION_BY_ID, COMPANIONS } from '../../data/companions';
import { ASK_AFFINITY, ASK_BOND } from '../../data/companionAsks';
import { CLOSENESS_BREAKTHROUGH } from '../../data/discipleStories';
import { fillPronouns } from '../../data/pronouns';
import { REALMS } from '../../data/realms';
import { DAY_REAL_SEC } from '../../data/time';
import { spendStones, type GameContext, type GameState, type PersonalDiscipleState } from '../state';
import { changeAffinity, gainBond } from './companions';
import { friendTier } from './friendship';
import { currentMaster, gainCloseness } from './lineage';
import { stonesPerKill } from './map';
import { atFullPeak } from './peak';
import { inSeclusion } from './seclusion';

// Others at your breakthroughs, and you at theirs (roadmap stage 59, release 4; the owner's choices,
// 2026-11-30): your master prepares yours once a life; you prepare a disciple's; and a friend at
// their threshold asks you to stand guard, and stands guard over your next in return.

const dayOf = (state: GameState) => Math.floor(state.time.worldSec / DAY_REAL_SEC);

// ── Your master prepares your breakthrough ──

/** What your master's preparation adds to the chance. */
export const MASTER_PREPARE_CHANCE = 0.08;

export function masterPrepareBlocker(state: GameState): string | null {
  if (!currentMaster(state)) return 'You have no master this life.';
  if (state.player.masterPrepareUsed) return 'Your master has prepared a breakthrough of yours once this life.';
  if (!atFullPeak(state)) return 'Your master prepares a breakthrough once your base is full at the peak.';
  return null;
}

export function askMasterToPrepare(g: GameContext): boolean {
  const s = g.state;
  if (masterPrepareBlocker(s)) return false;
  const master = currentMaster(s)!;
  s.player.masterPrepareUsed = true;
  s.player.masterPrepared = { realm: s.player.realm + 1 };
  g.log(`${master.name} sits with you through the night before, and sets the hour. Your breakthrough into ${REALMS[s.player.realm + 1].name} is prepared.`, 'realm');
  g.invalidate();
  return true;
}

/** Whether your master's preparation stands for the coming try. */
export function masterPrepared(state: GameState): boolean {
  return state.player.masterPrepared?.realm === state.player.realm + 1;
}

// ── You prepare a disciple's breakthrough ──

/** A disciple's progress from which their breakthrough can be prepared. */
export const PREPARE_FROM = 0.5;
/** What each prepared breakthrough adds to how fast a disciple grows. */
export const FINE_GROWTH = 0.1;
export const FINE_MAX = 5;

export function prepareCost(d: PersonalDiscipleState): number {
  return Math.round(stonesPerKill(d.realm + 1) * 40);
}

export function prepareBlocker(state: GameState, uid: number): string | null {
  const d = state.lineage.disciples.find((x) => x.uid === uid);
  if (!d) return 'Gone.';
  if (d.prepared) return 'Their breakthrough is already prepared.';
  if (d.realm >= state.player.realm) return 'They stand at your own realm; you cannot prepare what you have not passed.';
  if (d.progress < PREPARE_FROM) return `They are not near enough yet (${Math.round(d.progress * 100)} of ${Math.round(PREPARE_FROM * 100)}%).`;
  if (state.spiritStones < prepareCost(d)) return 'Not enough spirit stones.';
  return null;
}

export function prepareDisciple(g: GameContext, uid: number): boolean {
  const s = g.state;
  if (prepareBlocker(s, uid)) return false;
  const d = s.lineage.disciples.find((x) => x.uid === uid)!;
  spendStones(s, prepareCost(d), 'Disciples');
  d.prepared = true;
  g.log(`You prepare ${d.name}'s breakthrough: the herbs, the hour and the words for it.`, 'info');
  g.invalidate();
  return true;
}

/** How much faster a disciple grows for the breakthroughs of theirs you prepared. */
export function fineGrowth(d: PersonalDiscipleState): number {
  return 1 + FINE_GROWTH * Math.min(FINE_MAX, d.fine ?? 0);
}

/** A disciple breaks through: a prepared one lands finer, closer to you and quicker to grow after. */
export function discipleBreaksThrough(g: GameContext, d: PersonalDiscipleState): void {
  d.progress = 0;
  d.realm++;
  gainCloseness(g, d, CLOSENESS_BREAKTHROUGH);
  if (!d.prepared) return;
  d.prepared = false;
  d.fine = Math.min(FINE_MAX, (d.fine ?? 0) + 1);
  gainCloseness(g, d, CLOSENESS_BREAKTHROUGH);
  g.log(`🎓 ${d.name}'s prepared breakthrough lands clean: they will grow ${Math.round((fineGrowth(d) - 1) * 100)}% faster for it.`, 'success');
}

// ── Standing guard over a friend's breakthrough ──

/** About one day in twelve, a friend at their threshold asks you to stand guard. */
export const GUARD_CHANCE_PER_DAY = 1 / 12;
/**
 * How long they wait for you, in in-game days (240 real seconds each). It was 3 days, 12 minutes, for
 * a watch of 30 minutes, which no one could keep; 12 days is 48 minutes, room for the watch and a break.
 */
export const GUARD_DAYS = 12;
/** How long you stand guard: meditation, in seconds of play. */
export const GUARD_SEC = 1800;
/** What a friend standing guard over your next breakthrough adds to its chance. */
export const GUARD_CHANCE = 0.05;

function hash01(seed: number, n: number): number {
  const x = Math.sin(seed * 39.3468 + n * 11.135) * 24634.6345;
  return x - Math.floor(x);
}

/** Your Dao companion and close friends: who might ask. */
function guardAskers(state: GameState): string[] {
  const out: string[] = [];
  if (state.companions.partner) out.push(state.companions.partner);
  for (const d of COMPANIONS) if (d.id !== state.companions.partner && friendTier(state, d.id) === 'close') out.push(d.id);
  return out;
}

export function guardText(state: GameState): string | null {
  const gd = state.player.guard;
  const def = gd ? COMPANION_BY_ID[gd.id] : null;
  if (!gd || !def) return null;
  return fillPronouns(`${def.name} has reached the threshold of a breakthrough and asks you to stand guard over {c:them} at the door.`, 'c', def.gender);
}

/**
 * Once an in-game day, maybe a friend at their threshold (decided by the seed and the day, never the
 * game's own dice, so nothing else in a life shifts); a watch accepted counts while you meditate; and
 * one not kept lapses at its day.
 */
export function tickGuard(g: GameContext, dt: number): void {
  const s = g.state;
  const p = s.player;
  const today = dayOf(s);
  const gd = p.guard;
  if (gd) {
    // A friend's ask waits while you are sealed in, its days kept for when you come out (LauCaRo).
    if (inSeclusion(s) && today > p.guardDay) gd.untilDay += today - p.guardDay;
    p.guardDay = Math.max(p.guardDay, today);
    // Sealed behind a door you are meditating, but not keeping watch: seclusion takes no other duty.
    if (gd.accepted && s.action?.type === 'meditate' && !inSeclusion(s)) gd.sec = Math.min(gd.needSec, gd.sec + dt);
    if (gd.accepted && gd.sec >= gd.needSec) return keepWatch(g);
    if (today > gd.untilDay) {
      const name = COMPANION_BY_ID[gd.id]?.name ?? 'Your friend';
      p.guard = null;
      g.log(`${name} went through the breakthrough alone.`, 'info');
      g.invalidate();
    }
    return;
  }
  if (today <= p.guardDay) return;
  p.guardDay = today;
  // Nobody asks behind a sealed door.
  if (p.guardOwed || p.realm < 1 || inSeclusion(s)) return;
  const who = guardAskers(s);
  if (!who.length || hash01(s.rng.seed, today) >= GUARD_CHANCE_PER_DAY) return;
  const id = who[Math.floor(hash01(s.rng.seed + 1, today) * who.length) % who.length];
  p.guard = { id, untilDay: today + GUARD_DAYS, needSec: GUARD_SEC, sec: 0, accepted: false };
  g.log(`🛡️ ${guardText(s)}`, 'realm');
  g.invalidate();
}

export function acceptGuard(g: GameContext): boolean {
  const gd = g.state.player.guard;
  if (!gd || gd.accepted) return false;
  if (inSeclusion(g.state)) {
    g.log('The door is sealed. Break seclusion first if you would stand guard.', 'warning');
    return false;
  }
  gd.accepted = true;
  g.log(`You take up the watch. Meditate, and it counts.`, 'info');
  g.invalidate();
  return true;
}

function keepWatch(g: GameContext): void {
  const s = g.state;
  const gd = s.player.guard!;
  const def = COMPANION_BY_ID[gd.id];
  s.player.guard = null;
  if (s.companions.partner === gd.id) gainBond(g, ASK_BOND);
  else changeAffinity(g, gd.id, ASK_AFFINITY);
  s.player.guardOwed = gd.id;
  g.log(
    fillPronouns(`${def?.name ?? 'Your friend'} comes through the breakthrough with you at the door, and says {c:they} will stand at yours.`, 'c', def?.gender),
    'success',
  );
  g.invalidate();
}

/** The friend who will stand guard over your next breakthrough, if any. */
export function guardingYou(state: GameState): string | null {
  const id = state.player.guardOwed;
  return id ? (COMPANION_BY_ID[id]?.name ?? null) : null;
}
