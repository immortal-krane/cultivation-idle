/**
 * My Sect, said plainly (the Foundations audit, 8 Dec 2026): the founder's first concrete order, the
 * roster summed up by duty, by who is home and by what needs you, and what a dispatch leaves at the
 * gate. Read-only: every figure comes from the engine's own rules (systems/ownSect.ts, sectLife.ts),
 * nothing here changes the state.
 */
import { DUTIES, HALLS, RAID_SWING, raidPower, recruitIntervalDays, discipleCap, type Duty } from '../../data/ownSect';
import { ERRANDS, type ErrandKind } from '../../data/sectLife';
import { DAY_REAL_SEC } from '../../data/time';
import type { DiscipleState, GameState } from '../state';
import { hallLevel, raidLeft, raidEvery, sectDefence } from './ownSect';
import { dutyWorth, guardWorth, present } from './sectLife';

/** Reputation at which the old sects start to raid (the gate outlook on the page uses the same). */
export const RAIDS_FROM_REPUTATION = 150;

/** Duties that bring something into the sect's stores. */
const STORE_DUTIES: Duty[] = ['gathering', 'alchemy', 'tending', 'herding', 'smithing'];

/** The hall a duty works, if it needs one. */
function dutyHall(duty: Duty) {
  return HALLS.find((h) => h.duty === duty) ?? null;
}

/** A duty that brings in stores today: its hall stands, or it needs none. */
function bringsIn(state: GameState, duty: Duty): boolean {
  if (!STORE_DUTIES.includes(duty)) return false;
  const hall = dutyHall(duty);
  return !hall || hallLevel(state, hall.id) > 0;
}

export interface SectFirstStep {
  /** The one line the founder reads. */
  text: string;
  /** Who to set, and to what; null when there is nobody to set yet. */
  uid: number | null;
  duty: Duty | null;
}

/**
 * The founder's next concrete order, or null once the sect is under way. First, someone gathering
 * (a new disciple comes in cultivating, which brings nothing in). Then, once the old sects start to
 * raid, someone on the gate.
 */
export function sectFirstStep(state: GameState): SectFirstStep | null {
  const sect = state.ownSect;
  if (!sect.founded) return null;
  const home = sect.disciples.filter(present);
  const working = sect.disciples.some((d) => bringsIn(state, d.duty));
  if (!working) {
    if (!home.length) {
      if (sect.disciples.length) return null; // everyone is away; their cards say when they are back
      const cap = discipleCap(hallLevel(state, 'discipleHall'), sect.grounds ?? 0);
      if (sect.gateOpen === false || cap <= 0) {
        return { text: 'First: open the gate to newcomers. Your sect has nobody and no stores yet.', uid: null, duty: null };
      }
      const days = Math.max(0, recruitIntervalDays(hallLevel(state, 'discipleHall'), sect.reputation) - sect.recruitDays);
      return {
        text: `First: your first disciple comes up the mountain in ${days} ${days === 1 ? 'day' : 'days'}. Set them to gathering when they do: your sect has no stores yet.`,
        uid: null,
        duty: null,
      };
    }
    const best = [...home].sort((a, b) => dutyWorth(b, 'gathering') - dutyWorth(a, 'gathering') || a.uid - b.uid)[0];
    return {
      text: `First: set ${best.name} to gathering herbs and ore. Your sect has no stores coming in yet.`,
      uid: best.uid,
      duty: 'gathering',
    };
  }
  const guards = sect.disciples.some((d) => d.duty === 'guarding');
  if (!guards && sect.reputation >= RAIDS_FROM_REPUTATION && home.length >= 2) {
    // The one doing least for the stores goes to the walls, so the stores keep coming.
    const spare = [...home].sort((a, b) => Number(bringsIn(state, a.duty)) - Number(bringsIn(state, b.duty)) || dutyWorth(b, 'guarding') - dutyWorth(a, 'guarding') || a.uid - b.uid)[0];
    return {
      text: `Next: set ${spare.name} to guarding. The old sects raid you now, and nobody stands the walls.`,
      uid: spare.uid,
      duty: 'guarding',
    };
  }
  return null;
}

export interface RosterGroup {
  /** What the group is, in a word or two. */
  label: string;
  /** One line of who is in it. */
  line: string;
  /** A group that wants something of you. */
  warn?: boolean;
}

/** Loyalty under which a disciple shows as a problem (the card marks it in red from here too). */
export const LOW_LOYALTY = 25;

/**
 * The roster summed up: who is at which duty, who is away and when they are back, and who needs
 * you (low loyalty, a duty whose hall is not built, a request waiting). One line a group.
 */
export function rosterGroups(state: GameState): RosterGroup[] {
  const sect = state.ownSect;
  const all = sect.disciples;
  if (!all.length) return [];
  const day = Math.floor(state.time.worldSec / DAY_REAL_SEC);
  const out: RosterGroup[] = [];

  const home = all.filter(present);
  const atDuty = DUTIES.map((duty) => ({ duty, n: home.filter((d) => d.duty === duty.id).length })).filter((x) => x.n > 0);
  if (atDuty.length) {
    out.push({ label: 'At home', line: atDuty.map((x) => `${x.n} ${x.duty.name.toLowerCase()}`).join(', ') + '.' });
  }

  const errands = all.filter((d) => d.away && d.away.kind !== 'leave');
  const leave = all.filter((d) => d.away?.kind === 'leave');
  if (errands.length || leave.length) {
    const soonest = Math.min(...[...errands, ...leave].map((d) => d.away!.untilDay));
    const back = Math.max(0, soonest - day);
    const parts: string[] = [];
    if (errands.length) parts.push(`${errands.length} on errands`);
    if (leave.length) parts.push(`${leave.length} gone home`);
    out.push({ label: 'Away', line: `${parts.join(', ')}. The first is back in ${back} ${back === 1 ? 'day' : 'days'}; their duties wait till then.` });
  }

  const problems: string[] = [];
  for (const d of all) {
    const why = problemOf(state, d);
    if (why) problems.push(`${d.name} (${why})`);
  }
  if (problems.length) out.push({ label: 'Needs you', line: problems.join('; ') + '.', warn: true });
  return out;
}

/** What is wrong with a disciple right now, in a few words, or null. */
export function problemOf(state: GameState, d: DiscipleState): string | null {
  const r = state.ownSect.request;
  if (r && (r.uid === d.uid || r.other === d.uid)) return 'waiting on your answer';
  if (d.loyalty < LOW_LOYALTY) return `loyalty ${Math.round(d.loyalty)}, may leave`;
  const hall = dutyHall(d.duty);
  if (hall && hallLevel(state, hall.id) === 0) return `the ${hall.name} is not built, so ${d.duty} brings nothing`;
  return null;
}

export interface DispatchOutlook {
  sent: number;
  /** Guards among those sent. */
  guardsSent: number;
  /** Guards still on the walls once they go. */
  guardsLeft: number;
  /** The gate today, and with them gone. */
  gateNow: number;
  gateAfter: number;
  /** Days they are away, so their duties pause. */
  days: number;
  /** The raid on the road (what is left of it), or the range a raid comes at; null before any raid. */
  raidOnRoad: { from: string; attack: number } | null;
  raidRange: { low: number; high: number } | null;
  /** Days until the next raid sets out, when none is on the road. */
  raidInDays: number | null;
}

/** What sending these disciples on this errand leaves at the gate. */
export function dispatchOutlook(state: GameState, uids: number[], kind: ErrandKind): DispatchOutlook {
  const sect = state.ownSect;
  const going = sect.disciples.filter((d) => uids.includes(d.uid) && present(d));
  const goingIds = new Set(going.map((d) => d.uid));
  const days = ERRANDS[kind].days;
  const after: GameState = {
    ...state,
    ownSect: {
      ...sect,
      disciples: sect.disciples.map((d) => (goingIds.has(d.uid) ? { ...d, away: { kind, regionId: null, untilDay: 0 } } : d)),
    },
  };
  const isGuard = (d: DiscipleState) => guardWorth(d) > 0;
  const raid = sect.raid;
  const raids = sect.reputation >= RAIDS_FROM_REPUTATION || !!raid;
  const power = raidPower(sect.reputation);
  return {
    sent: going.length,
    guardsSent: going.filter(isGuard).length,
    guardsLeft: after.ownSect.disciples.filter(isGuard).length,
    gateNow: Math.round(sectDefence(state)),
    gateAfter: Math.round(sectDefence(after)),
    days,
    raidOnRoad: raid ? { from: raid.from, attack: Math.round(raidLeft(raid)) } : null,
    raidRange: raids ? { low: Math.round(power * (1 - RAID_SWING)), high: Math.round(power * (1 + RAID_SWING)) } : null,
    raidInDays: raid || !raids ? null : Math.max(0, raidEvery(state) - sect.raidDays),
  };
}

const n = (x: number) => x.toLocaleString();

/** The outlook in plain words, for under a Send button. */
export function dispatchLine(o: DispatchOutlook): string {
  if (!o.sent) return '';
  const who = `Sends ${o.sent} ${o.sent === 1 ? 'disciple' : 'disciples'} for ${o.days} days`;
  const guards =
    o.guardsSent > 0
      ? `, ${o.guardsSent} of them off the gate. ${o.guardsLeft} ${o.guardsLeft === 1 ? 'guard stays' : 'guards stay'}; the gate falls from ${n(o.gateNow)} to ${n(o.gateAfter)}.`
      : `, none from the gate. It stays at ${n(o.gateNow)}.`;
  let enemy = '';
  if (o.raidOnRoad) enemy = ` A raid from the ${o.raidOnRoad.from} is on the road now, at about ${n(o.raidOnRoad.attack)}.`;
  else if (o.raidRange) enemy = ` Raids come at ${n(o.raidRange.low)} to ${n(o.raidRange.high)}${o.raidInDays !== null ? `; the next in ${o.raidInDays} ${o.raidInDays === 1 ? 'day' : 'days'}` : ''}.`;
  else enemy = ' No raids yet.';
  return `${who}${guards}${enemy}`;
}

/**
 * For a strike, an assault or a campaign: who takes the field, and that they are back the same day,
 * so the gate is not left short. An assault that fails may cost one of the guards (systems/veins.ts).
 */
export function fieldLine(state: GameState, kind: 'strike' | 'assault' | 'campaign'): string {
  const guards = state.ownSect.disciples.filter((d) => d.duty === 'guarding' && present(d)).length;
  const gate = n(Math.round(sectDefence(state)));
  const fielded = guards ? `Fields your ${guards} ${guards === 1 ? 'guard' : 'guards'}, the formation and you` : 'Fields the formation and you: no guards are home';
  const risk =
    kind === 'assault' && guards
      ? ' If it fails, one guard may not come back.'
      : kind === 'campaign'
        ? ' Your outer disciples march too; any who fall are lost to the gate as well.'
        : '';
  return `${fielded}. They are back the same day, so the gate stays at ${gate}.${risk}`;
}
