// The Foundations audit, 8 Dec 2026: "Regional terrors, requests, town growth and thrones" and
// "World boss, Heaven's Calamity and invasions". Pure readers, no state is written here.
//
// 1. placeDeeds: on a town's sheet, what you did that changed this place (a terror slain, a throne
//    held, a siege left, the name you carry here), each deed with what it changed.
// 2. worldBossLabels / calamityLabels / invasionLabels: for each world event, four plain rows: who
//    or what is being fought, your own attempts, the shared progress, and the claim rule.
//
// Durations come in through `dur` (the UI passes ui/format.ts duration()), so the engine keeps no
// formatting of its own.

import { DAY_REAL_SEC } from '../../data/time';
import { SETTLEMENT_BY_ID, SETTLEMENT_BY_REGION } from '../../data/settlements';
import { MONSTERS } from '../../data/combat';
import { PRETENDER_EVERY_DAYS } from '../../data/arcs';
import { TERROR_SLAIN_AMBUSH_MULT } from '../../data/terrors';
import { FALLEN_H, INVASION_KINDS, invasionPurse } from '../../data/invasions';
import { CALAMITY_POINTS_COUNTED, CALAMITY_STRIKES_A_DAY, calamityReward } from '../../data/heavenBoss';
import { WORLD_BOSS_ATTEMPTS_PER_DAY, WORLD_BOSS_RESPAWN_HOURS, WORLD_BOSS_TIERS, WORLD_DAMAGE_PCT_PER_HOUR } from '../../data/worldBosses';
import { realmTitle } from '../../data/realms';
import { amount, an } from '../numText';
import type { GameState } from '../state';
import { kingdomOf, throneHeld, throneTaxPerDay } from './arcs';
import { regionName } from './place';
import { renownWords } from './renown';
import { boardWeek, terrorOf } from './wilds';
import { attemptsLeft, currentWorldBoss, playerShare, rewardTier } from './worldBoss';
import { townWarden, WARDEN_PURSE } from './invasion';

type Dur = (sec: number) => string;

const pctText = (share: number) => `${Math.floor(share * 1000) / 10}%`;
const gameDay = (s: GameState) => Math.floor(s.time.worldSec / DAY_REAL_SEC);

// ── 1. Deeds that changed a place ───────────────────────────────────────────────

export interface PlaceDeed {
  /** The deed, in the past tense: "You slew Greymane, the Wolf Who Waits". */
  deed: string;
  /** What it changed here, and what it still asks of you. */
  changed: string;
  /** A cost or a threat still running (a pretender, a shut town): drawn as a warning. */
  warning?: boolean;
}

/**
 * What you have done that changed this land or its town, as far as the save remembers it. A town
 * keeps no growth of its own (only the town below your Cave Abode grows), so growth is not claimed here.
 */
export function placeDeeds(s: GameState, regionId: string, now: number, dur: Dur): PlaceDeed[] {
  const out: PlaceDeed[] = [];
  const town = SETTLEMENT_BY_REGION[regionId];
  const land = regionName(regionId);

  // The land's terror.
  const terror = terrorOf(s, regionId);
  if (terror?.stage === 'slain') {
    out.push({
      deed: `You slew ${terror.def.name}`,
      changed: `${town ? `${town.name} paid its bounty, and the` : 'The'} roads into ${land} meet ${Math.round((1 - TERROR_SLAIN_AMBUSH_MULT) * 100)}% fewer ambushes for the rest of this life.`,
    });
  }

  // The kingdom, if this land is in the one you rule: its tribute, and what keeping it costs.
  const k = kingdomOf(regionId);
  const held = throneHeld(s);
  if (k && held?.id === k.id && s.arcs) {
    const a = s.arcs;
    const tax = `${k.name} pays you ${amount(throneTaxPerDay(s, k))} spirit stones a day.`;
    if (a.pretender) {
      const left = Math.max(0, a.pretender.untilDay - gameDay(s));
      out.push({ deed: `You took the throne from ${k.ruler}`, changed: `${tax} A pretender contests it: answer them within ${left} ${left === 1 ? 'day' : 'days'}, or it is theirs.`, warning: true });
    } else {
      const next = a.nextPretenderDay >= 0 ? Math.max(0, a.nextPretenderDay - gameDay(s)) : null;
      out.push({
        deed: `You took the throne from ${k.ruler}`,
        changed: `${tax} The cost of keeping it: a pretender rises every ${PRETENDER_EVERY_DAYS[0]} to ${PRETENDER_EVERY_DAYS[1]} days${next !== null ? `, the next in about ${next} ${next === 1 ? 'day' : 'days'}` : ''}, and must be beaten.`,
      });
    }
  }

  // The town's gate: a siege now, or a fall nobody stopped.
  if (town && s.invasion) {
    const a = s.invasion.active;
    const fallenUntil = s.invasion.fallen[town.id] ?? 0;
    if (a && a.townId === town.id) {
      out.push({ deed: `${INVASION_KINDS[a.kind].name} is at its gate`, changed: `Hold it within ${dur(Math.max(0, (a.endsAt - now) / 1000))} or its stalls and hall shut for ${FALLEN_H} hours.`, warning: true });
    } else if (fallenUntil > now) {
      out.push({ deed: 'Nobody held its gate', changed: `It fell to a siege: its stalls and hall are shut for ${dur((fallenUntil - now) / 1000)} more.`, warning: true });
    }
  }

  // The requests you took from its board this week.
  if (town && s.wilds) {
    const week = boardWeek(s);
    const taken = s.wilds.boardDone.filter((id) => id.startsWith(`${town.id}:`) && Number(id.split(':')[1]) === week).length;
    const carried = s.wilds.requests.filter((r) => r.townId === town.id).length;
    if (taken > 0) {
      out.push({
        deed: `You took ${taken} of its ${taken === 1 ? 'request' : 'requests'} this week`,
        changed: carried > 0 ? `You still carry ${carried}: finish ${carried === 1 ? 'it' : 'them'} for its pay.` : 'Each one done paid you, and its board has that much less to ask.',
      });
    }
  }

  // The name your deeds have earned you here.
  const words = renownWords(s, regionId);
  if (words.fame || words.infamy) {
    const said = [words.fame, words.infamy].filter(Boolean).join(' and ');
    out.push({ deed: `Your deeds here made you ${said}`, changed: words.infamy ? 'Its people price and bar you by that name.' : 'Its people price and greet you by that name.' });
  }
  return out;
}

// ── 2. World event labels ────────────────────────────────────────────────────────

export interface EventLabels {
  /** Who or what is attacking, or being fought, and who fights beside you. */
  actor: string;
  /** Your own attempts: used and left. */
  attempts: string;
  /** Everyone's progress, or a plain note that it is yours alone. */
  shared: string;
  /** What you get and when you get it. */
  claim: string;
}

/** The world boss (systems/worldBoss.ts). Null before one has appeared. */
export function worldBossLabels(s: GameState, now: number, dur: Dur): EventLabels | null {
  const def = currentWorldBoss(s);
  const wb = s.worldBoss;
  if (!def || s.player.realm < 1) return null;
  const left = attemptsLeft(s, now);
  const used = WORLD_BOSS_ATTEMPTS_PER_DAY - left;
  const share = playerShare(wb);
  const tier = rewardTier(share);
  const gone = wb.maxHp > 0 ? 1 - Math.max(0, wb.hp) / wb.maxHp : 0;
  const slain = wb.slainAt !== null;
  const respawnIn = slain ? Math.max(0, (wb.slainAt! + WORLD_BOSS_RESPAWN_HOURS * 3_600_000 - now) / 1000) : 0;
  const tiers = [...WORLD_BOSS_TIERS].reverse().map((t) => `${t.name} at ${pctText(t.share)}`).join(', ');
  return {
    actor: `The ${def.name}, ${an(realmTitle(def.realm))} beast. The world’s other cultivators (the game’s, not players) fight it beside you.`,
    attempts: slain ? `It has fallen: no assaults needed. You used ${used} of ${WORLD_BOSS_ATTEMPTS_PER_DAY} today.` : `${used} of ${WORLD_BOSS_ATTEMPTS_PER_DAY} assaults used today, ${left} left. A failed assault still counts its damage.`,
    shared: slain ? `Everyone together brought it down. Your part: ${pctText(share)} of its vitality.` : `Everyone together: ${pctText(gone)} of its vitality gone, ${WORLD_DAMAGE_PCT_PER_HOUR}% more each hour. Your part: ${pctText(share)}.`,
    claim: slain
      ? wb.claimed
        ? `Claimed. The next one comes in ${dur(respawnIn)}.`
        : `Claim your ${tier ? tier.name : 'share (none: under ' + pctText(WORLD_BOSS_TIERS[WORLD_BOSS_TIERS.length - 1].share) + ')'} now. Left unclaimed, it is paid when the next one comes in ${dur(respawnIn)}.`
      : `Your reward depends on your share of the damage (${tiers}). You claim it once it falls.`,
  };
}

/** The fields of Heaven's Calamity's standing these labels read (platform/calamity.ts, CalamityStanding). */
export interface CalamityView {
  pool: number;
  dealt: number;
  fallen_at: string | null;
  ends_at: string;
  strikers: number;
  my_points: number;
  my_strikes: number;
  today: number;
  my_claimed?: boolean;
  to_claim: boolean;
}

/** Heaven's Calamity: the week's foe every signed-in player strikes together. */
export function calamityLabels(s: GameState, t: CalamityView, formName: string, now: number, dur: Dur): EventLabels {
  const left = Math.max(0, CALAMITY_STRIKES_A_DAY - t.today);
  const gone = t.pool > 0 ? Math.min(1, t.dealt / t.pool) : 0;
  const fallen = !!t.fallen_at;
  const ends = dur(Math.max(0, (Date.parse(t.ends_at) - now) / 1000));
  const r = calamityReward(s.player.realm, t.my_points, fallen);
  return {
    actor: `${formName}, Heaven’s Calamity for this week. Every signed-in player fights it: ${t.strikers === 1 ? 'one real cultivator has' : `${t.strikers} real cultivators have`} struck it.`,
    attempts: `${Math.min(CALAMITY_STRIKES_A_DAY, t.today)} of ${CALAMITY_STRIKES_A_DAY} strikes used today, ${left} left. ${t.my_strikes} this week.`,
    shared: `Everyone together: ${pctText(gone)} of its vitality gone${fallen ? ', and it has fallen' : ''}. Your part: ${Math.round(t.my_points * 100) / 100} points.`,
    claim: t.my_claimed
      ? 'Your share of this week is claimed.'
      : t.to_claim
        ? 'The week is over: claim your share now.'
        : `Your reward depends on your points this week (up to ${CALAMITY_POINTS_COUNTED} count): ${amount(r.stones)} spirit stones now${fallen ? ' and a Dao Fruit' : ', twice that and a Dao Fruit if it falls'}. Claimed when the week ends, in ${ends}.`,
  };
}

/** A town besieged (systems/invasion.ts). Null when no town is. */
export function invasionLabels(s: GameState, now: number, dur: Dur, puppetName: (id: string) => string): EventLabels | null {
  const a = s.invasion?.active;
  if (!a) return null;
  const kind = INVASION_KINDS[a.kind];
  const town = SETTLEMENT_BY_ID[a.townId]?.name ?? 'a town';
  const leader = MONSTERS[a.force[a.force.length - 1]]?.name ?? 'their leader';
  const left = dur(Math.max(0, (a.endsAt - now) / 1000));
  const warden = townWarden(s);
  const purse = invasionPurse(a.force);
  return {
    actor: `${kind.name} out of ${regionName(a.regionId)}, at the gate of ${town}: ${a.force.length - 1} waves, then ${leader}.`,
    attempts: `No limit: go out as often as you like in the ${left} it has. Fall, and the next try starts from the first wave.`,
    shared: warden ? `Yours alone, with your gate warden, the ${puppetName(warden)}, if nobody goes out.` : 'Yours alone: nobody else holds this gate.',
    claim: `Beat ${leader} and the town pays ${amount(purse)} spirit stones and the leader’s spoils at once. If the time runs out, ${
      warden ? `your warden fights for ${Math.round(WARDEN_PURSE * 100)}% of the purse and no spoils` : `the town falls and shuts for ${FALLEN_H} hours`
    }.`,
  };
}
