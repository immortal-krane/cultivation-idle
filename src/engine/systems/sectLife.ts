import { MONSTERS, REGIONS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { discipleOutput, DISCIPLE_MAX_REALM, discipleRealmCap, guardStrength, type Duty } from '../../data/ownSect';
import { fillPronouns } from '../../data/pronouns';
import { REALMS } from '../../data/realms';
import {
  ANSWER_LOYALTY,
  BOND_CHANCE,
  BOTTLENECK_AT,
  BOTTLENECK_PILL,
  coreFor,
  CORE_REASONS,
  CORES_PROGRESS,
  DUTY_MOMENT_CHANCE,
  DUTY_MOMENTS,
  ERRANDS,
  errandSlots,
  ESCORT_PAY_PER_WORTH,
  huntKills,
  LEAVE_DAYS,
  MOMENTS,
  QUARRELS,
  REQUEST_CHANCE,
  REQUEST_DAYS,
  SICK_RELATIVES,
  STORY_FRESH_DAYS,
  STORY_KEEP,
  TRAIT_BY_ID,
  TRAITS,
  type ErrandKind,
  type MomentDef,
  type TraitDef,
} from '../../data/sectLife';
import { SETTLEMENT_BY_REGION } from '../../data/settlements';
import { SECT_BY_ID } from '../../data/sects';
import { DAY_REAL_SEC } from '../../data/time';
import { chance, randInt, weightedPick, type RngState } from '../rng';
import { addStat, type DiscipleState, type GameContext, type GameState, type SectRequest } from '../state';
import { haveForCost, payCost } from './inventory';
import { regionName } from './place';
import { envoyReceived, relationOf } from './diplomacy';
import { REGION_MAP_BY_ID } from '../../data/map';
import { sectLog } from './sectChronicle';
import { amount } from '../numText';

export { sectLog };

/**
 * Your sect's disciples as people (Roadmap stage 3; the words are data/sectLife.ts). Each has a
 * nature that tilts what they are good at; a short record of what has happened to them, which they
 * tell you about when you walk up to them; now and then something to ask of you, which you answer
 * on the sect's page; and errands you can send them on, which take them off their duty for a few
 * days and bring something back.
 *
 * None of it is a better rate of anything. What an errand brings is about what the same disciple
 * would have brought at their duty, in a different shape, and a request costs what it gives back.
 * It is there so a sect of thirty is thirty people rather than a number.
 */

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}


export function traitOf(d: Pick<DiscipleState, 'trait'>): TraitDef {
  return TRAIT_BY_ID[d.trait] ?? TRAITS[0];
}

/** At the sect, and so at their duty: not away on an errand or at home. */
export function present(d: Pick<DiscipleState, 'away'>): boolean {
  return !d.away;
}

/** What they are worth at their duty, their nature counted. Nothing while they are away. */
export function dutyWorth(d: DiscipleState, duty: Duty = d.duty): number {
  if (!present(d)) return 0;
  const t = traitOf(d).duty;
  return discipleOutput(d.realm, d.grade) * (t && t.duty === duty ? t.mult : 1);
}

/** What they add to the gate on guarding duty, their nature counted. */
export function guardWorth(d: DiscipleState): number {
  if (!present(d) || d.duty !== 'guarding') return 0;
  const t = traitOf(d).duty;
  return guardStrength(d.realm, d.grade) * (t && t.duty === 'guarding' ? t.mult : 1);
}

function fill(text: string, d: Pick<DiscipleState, 'name' | 'gender'>, more: Record<string, string> = {}): string {
  let out = text.replaceAll('{name}', d.name);
  for (const [k, v] of Object.entries(more)) out = out.replaceAll(`{${k}}`, v);
  return fillPronouns(out, 'd', d.gender);
}

/** Something happened to them: into their record, the oldest falling off the end. */
export function noteMoment(d: DiscipleState, day: number, m: MomentDef, more: Record<string, string> = {}): void {
  d.story.push({ day, text: fill(m.text, d, more), say: fill(m.say, d, more) });
  if (d.story.length > STORY_KEEP) d.story.splice(0, d.story.length - STORY_KEEP);
}

/** A new disciple's nature and first line of their record. */
export function newLife(rng: RngState, day: number, d: Pick<DiscipleState, 'name' | 'gender'>, how: 'joined' | 'graduated'): Pick<DiscipleState, 'trait' | 'story' | 'away' | 'bond'> {
  const trait = TRAITS[randInt(rng, 0, TRAITS.length - 1)].id;
  const m = MOMENTS[how];
  return { trait, story: [{ day, text: fill(m.text, d), say: fill(m.say, d) }], away: null, bond: null };
}

/**
 * What they say when you walk up to them: what they most want to tell you (something they asked
 * you, or what happened lately), if anything; and otherwise a few things about themselves.
 */
export function discipleSays(state: GameState, d: DiscipleState): { first: string | null; rest: string[] } {
  const now = today(state);
  const fresh = [...(d.story ?? [])].reverse().find((m) => now - m.day <= STORY_FRESH_DAYS);
  const asked = state.ownSect.request?.uid === d.uid || state.ownSect.request?.other === d.uid;
  const first = asked ? 'I came to you about something, Sect Master. It’s on the sect’s page, when you have a moment.' : (fresh?.say ?? null);
  const rest: string[] = [];
  const bond = d.bond && state.ownSect.disciples.find((x) => x.uid === d.bond!.uid);
  if (bond) {
    rest.push(
      d.bond!.kind === 'sworn'
        ? `${bond.name} is my sworn ${bond.gender === 'female' ? 'sister' : 'brother'}. We look out for each other.`
        : `${bond.name} and I are rivals. One of us will reach the next realm first. It will be me.`,
    );
  }
  rest.push(traitOf(d).say);
  return { first, rest };
}

// ── A day of sect life ───────────────────────────────────────────────

/** Moves a disciple along their realm, breaking through as they go. */
export function advanceDisciple(ctx: GameContext, d: DiscipleState, amount: number, day: number): void {
  d.progress += amount;
  const ceiling = discipleRealmCap(ctx.state.ownSect.grounds ?? 0, ctx.state.player.realm);
  while (d.progress >= 1 && d.realm < ceiling) {
    d.progress -= 1;
    breakThrough(ctx, d, day);
  }
  if (d.realm >= ceiling) d.progress = Math.min(d.progress, 0.999);
}

/** A disciple reaches the next realm: their record and the sect's chronicle both say so. */
export function breakThrough(ctx: GameContext, d: DiscipleState, day: number): void {
  d.realm++;
  const realm = REALMS[d.realm]?.name ?? `realm ${d.realm + 1}`;
  noteMoment(d, day, MOMENTS.breakthrough, { realm });
  sectLog(ctx, `${d.name} breaks through to ${realm}.`);
}

export function changeDiscipleLoyalty(d: DiscipleState, base: number): number {
  const by = Math.round(base * (traitOf(d).feeling ?? 1));
  d.loyalty = Math.max(0, Math.min(100, d.loyalty + by));
  return by;
}

/**
 * The sect's disciples live a day (called from ownSect.ts for every day the sect lives): those away
 * come home, things happen at their duties, two of them may become sworn siblings or rivals, and
 * somebody may come to you with something to ask. `day` is the day being lived.
 */
export function lifeDay(ctx: GameContext, day: number): void {
  const s = ctx.state;
  const sect = s.ownSect;

  for (const d of sect.disciples) {
    if (d.away && day >= d.away.untilDay) {
      const was = d.away.kind;
      comeBack(ctx, d, day);
      if (was !== 'leave') setOutAgain(ctx, d);
    }
  }

  for (const d of sect.disciples) {
    if (!present(d) || !chance(s.rng, DUTY_MOMENT_CHANCE)) continue;
    const pool = DUTY_MOMENTS[d.duty];
    noteMoment(d, day, pool[randInt(s.rng, 0, pool.length - 1)]);
  }

  const free = sect.disciples.filter((d) => !d.bond);
  if (free.length >= 2 && chance(s.rng, BOND_CHANCE)) {
    const a = free[randInt(s.rng, 0, free.length - 1)];
    const others = free.filter((x) => x.uid !== a.uid);
    const b = others[randInt(s.rng, 0, others.length - 1)];
    bond(ctx, a, b, chance(s.rng, 0.5) ? 'sworn' : 'rival', day);
  }

  const r = sect.request;
  if (r && (day >= r.expiresDay || !sect.disciples.some((d) => d.uid === r.uid) || (r.other !== null && !sect.disciples.some((d) => d.uid === r.other)))) {
    const asker = sect.disciples.find((d) => d.uid === r.uid);
    if (asker && day >= r.expiresDay) {
      changeDiscipleLoyalty(asker, ANSWER_LOYALTY.ignored);
      noteMoment(asker, day, MOMENTS.ignored);
    }
    sect.request = null;
  }
  if (!sect.request && chance(s.rng, REQUEST_CHANCE)) ask(ctx, day);
}

function bond(ctx: GameContext, a: DiscipleState, b: DiscipleState, kind: 'sworn' | 'rival', day: number): void {
  a.bond = { uid: b.uid, kind };
  b.bond = { uid: a.uid, kind };
  noteMoment(a, day, MOMENTS[kind], { other: b.name });
  noteMoment(b, day, MOMENTS[kind], { other: a.name });
  sectLog(ctx, kind === 'sworn' ? `${a.name} and ${b.name} swear themselves siblings.` : `${a.name} and ${b.name} are rivals now.`);
}

function comeBack(ctx: GameContext, d: DiscipleState, day: number): void {
  const s = ctx.state;
  const away = d.away!;
  d.away = null;
  if (away.kind !== 'leave') addStat(s, 'errandsDone');
  if (away.kind === 'leave') {
    changeDiscipleLoyalty(d, ANSWER_LOYALTY.leave);
    s.ownSect.pending.stones += 200 * (d.realm + 1);
    noteMoment(d, day, MOMENTS.home);
    sectLog(ctx, `${d.name} is back from home, with ${amount(200 * (d.realm + 1))} spirit stones' worth of thanks.`);
    return;
  }
  const region = away.regionId ? regionName(away.regionId) : 'the wilds';
  const more = traitOf(d).errands ?? 1;
  const heldBy = away.regionId ? REGION_MAP_BY_ID[away.regionId]?.heldBy : null;
  if (away.kind === 'envoy' && heldBy) {
    const got = envoyReceived(ctx, heldBy, more);
    noteMoment(d, day, MOMENTS.envoy, got);
    sectLog(ctx, `${d.name} is back from the ${got.sect}, received by ${got.elder}. They think better of your sect for it.`);
    ctx.log(`📜 ${d.name} carried your word to the ${got.sect}, and was received by ${got.elder}.`, 'info');
    return;
  }
  if (away.kind === 'escort') {
    const pay = Math.round(discipleOutput(d.realm, d.grade) * ESCORT_PAY_PER_WORTH * more);
    s.ownSect.pending.stones += pay;
    const what = `${amount(pay)} spirit stones`;
    noteMoment(d, day, MOMENTS.escorted, { region, what });
    sectLog(ctx, `${d.name} is back from escorting a caravan through ${region}: ${what}.`);
    ctx.log(`🐎 ${d.name} is back from ${region} with ${what} for the sect.`, 'loot');
    return;
  }
  const got = hunt(s, d, away.regionId ?? '', more);
  const what = got.summary || 'nothing worth the walk';
  noteMoment(d, day, MOMENTS.hunted, { region, what });
  sectLog(ctx, `${d.name} is back from hunting in ${region}: ${what}.`);
  ctx.log(`🏹 ${d.name} is back from ${region} with ${what} for the sect.`, 'loot');
}

/** What lives in a region that a disciple of this realm can face (no kings). */
export function huntableBy(regionId: string, realm: number): string[] {
  const region = REGIONS.find((r) => r.id === regionId);
  return (region?.monsters ?? []).filter((id) => MONSTERS[id] && !MONSTERS[id].boss && MONSTERS[id].realm <= realm);
}

/** A hunting errand's spoils, into what the sect has waiting for you. */
function hunt(s: GameState, d: DiscipleState, regionId: string, more: number): { summary: string } {
  const prey = huntableBy(regionId, d.realm);
  if (!prey.length) return { summary: '' };
  const kills = Math.round(huntKills(discipleOutput(d.realm, d.grade)) * more);
  let stones = 0;
  const items: Record<string, number> = {};
  for (let k = 0; k < kills; k++) {
    const m = MONSTERS[prey[randInt(s.rng, 0, prey.length - 1)]];
    stones += randInt(s.rng, m.spiritStones[0], m.spiritStones[1]);
    for (const l of m.loot) if (chance(s.rng, l.chance)) items[l.itemId] = (items[l.itemId] ?? 0) + randInt(s.rng, l.min, l.max);
  }
  s.ownSect.pending.stones += stones;
  for (const [id, qty] of Object.entries(items)) s.ownSect.pending.items[id] = (s.ownSect.pending.items[id] ?? 0) + qty;
  const top = Object.entries(items)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([id, qty]) => `${qty} ${ITEMS[id]?.name ?? id}`);
  const rest = Object.keys(items).length - top.length;
  return { summary: [`${amount(stones)} spirit stones`, ...top, ...(rest > 0 ? [`${rest} other things`] : [])].join(', ') };
}

// ── Requests ─────────────────────────────────────────────────────────

/** Somebody comes to you with something, if anybody here has anything to ask. */
function ask(ctx: GameContext, day: number): void {
  const s = ctx.state;
  const here = s.ownSect.disciples.filter(present);
  if (here.length < 2) return;
  const asker = weightedPick(s.rng, here, (d) => traitOf(d).asks ?? 1);
  const kinds: { kind: SectRequest['kind']; weight: number }[] = [
    { kind: 'cores', weight: 2 },
    { kind: 'quarrel', weight: 2 },
    { kind: 'leave', weight: asker.loyalty >= 30 ? 1 : 0 },
    { kind: 'bottleneck', weight: asker.progress >= BOTTLENECK_AT && asker.realm < DISCIPLE_MAX_REALM && BOTTLENECK_PILL[asker.realm + 1] ? 3 : 0 },
  ];
  const kind = weightedPick(s.rng, kinds.filter((k) => k.weight > 0), (k) => k.weight).kind;
  const others = here.filter((d) => d.uid !== asker.uid);
  const r: SectRequest = { kind, uid: asker.uid, other: null, itemId: null, qty: 0, topic: 0, expiresDay: day + REQUEST_DAYS };
  if (kind === 'bottleneck') {
    const pill = BOTTLENECK_PILL[asker.realm + 1];
    r.itemId = pill.itemId;
    r.qty = pill.qty;
  } else if (kind === 'cores') {
    r.itemId = coreFor(asker.realm);
    r.qty = randInt(s.rng, 2, 4);
  } else if (kind === 'quarrel') {
    r.other = others[randInt(s.rng, 0, others.length - 1)].uid;
    r.topic = randInt(s.rng, 0, QUARRELS.length - 1);
  } else r.topic = randInt(s.rng, 0, SICK_RELATIVES.length - 1);
  s.ownSect.request = r;
  ctx.log(`🙇 ${asker.name} has something to ask you. It is on your sect's page.`, 'info');
  ctx.invalidate();
}

export interface RequestView {
  asker: DiscipleState;
  text: string;
  choices: { label: string; blocker: string | null }[];
  daysLeft: number;
}

/** The request waiting on you, as words and the answers you can give. */
export function requestView(state: GameState): RequestView | null {
  const r = state.ownSect.request;
  if (!r) return null;
  const asker = state.ownSect.disciples.find((d) => d.uid === r.uid);
  if (!asker) return null;
  const other = r.other === null ? null : state.ownSect.disciples.find((d) => d.uid === r.other);
  const item = r.itemId ? (ITEMS[r.itemId]?.name ?? r.itemId) : '';
  const have = r.itemId ? haveForCost(state, r.itemId) : 0;
  const lacking = have < r.qty ? `You have ${have} of ${r.qty}.` : null;
  const daysLeft = Math.max(0, r.expiresDay - today(state));
  const f = (text: string) => fill(text, asker, { other: other?.name ?? '', item, qty: String(r.qty) });
  const next = REALMS[asker.realm + 1]?.name ?? 'the next realm';
  switch (r.kind) {
    case 'bottleneck':
      return {
        asker,
        daysLeft,
        text: f(`{name} has stalled at the edge of ${next}, and asks, not easily, for ${r.qty > 1 ? `{qty} ${item}s` : `a ${item}`} to break through.`),
        choices: [
          { label: f(`Give ${r.qty > 1 ? `{qty} ${item}s` : `the ${item}`}`), blocker: lacking },
          { label: f('Tell {d:them} to find the way through alone'), blocker: null },
        ],
      };
    case 'cores':
      return {
        asker,
        daysLeft,
        text: f(`{name} asks for {qty} ${item}s ${CORE_REASONS[asker.duty]}.`),
        choices: [
          { label: f(`Give {qty} ${item}s`), blocker: lacking },
          { label: 'Not now', blocker: null },
        ],
      };
    case 'quarrel':
      return {
        asker,
        daysLeft,
        text: f(`{name} and {other} have quarrelled over ${QUARRELS[r.topic]}, and both of them have come to you.`),
        choices: [
          { label: f('{name} is right'), blocker: null },
          { label: f('{other} is right'), blocker: null },
          { label: 'Settle it in the yard', blocker: null },
        ],
      };
    case 'leave':
      return {
        asker,
        daysLeft,
        text: f(`{name}'s ${SICK_RELATIVES[r.topic]} is ill, and {d:they} asks leave to go home for a few days.`),
        choices: [
          { label: 'Go, and come back', blocker: null },
          { label: 'The sect needs you here', blocker: null },
        ],
      };
  }
}

/** Your answer to what was asked: what came of it, or null if that answer cannot be given. */
export function answerRequest(ctx: GameContext, choice: number): string | null {
  const s = ctx.state;
  const r = s.ownSect.request;
  const view = requestView(s);
  if (!r || !view || !view.choices[choice] || view.choices[choice].blocker) return null;
  const d = view.asker;
  const day = today(s);
  let said: string;
  const take = () => payCost(s, r.itemId!, r.qty);
  switch (r.kind) {
    case 'bottleneck':
      if (choice === 0) {
        take();
        d.progress = 0;
        breakThrough(ctx, d, day);
        changeDiscipleLoyalty(d, ANSWER_LOYALTY.gave);
        said = `${d.name} takes it with both hands, and breaks through to ${REALMS[d.realm]?.name}.`;
      } else {
        changeDiscipleLoyalty(d, ANSWER_LOYALTY.refused);
        advanceDisciple(ctx, d, 0.1, day);
        said = `${d.name} bows and goes back to the long way round.`;
      }
      break;
    case 'cores':
      if (choice === 0) {
        take();
        changeDiscipleLoyalty(d, ANSWER_LOYALTY.cores);
        advanceDisciple(ctx, d, CORES_PROGRESS, day);
        said = `${d.name} thanks you, and is better for it.`;
      } else {
        changeDiscipleLoyalty(d, ANSWER_LOYALTY.refused);
        said = `${d.name} says it does not matter. It did, a little.`;
      }
      break;
    case 'quarrel': {
      const o = s.ownSect.disciples.find((x) => x.uid === r.other)!;
      if (choice === 2) {
        changeDiscipleLoyalty(d, ANSWER_LOYALTY.spar);
        changeDiscipleLoyalty(o, ANSWER_LOYALTY.spar);
        advanceDisciple(ctx, d, 0.1, day);
        advanceDisciple(ctx, o, 0.1, day);
        if (!d.bond && !o.bond) bond(ctx, d, o, 'rival', day);
        said = `${d.name} and ${o.name} settle it in the yard, and both of them come out of it better.`;
      } else {
        const [right, wrong] = choice === 0 ? [d, o] : [o, d];
        changeDiscipleLoyalty(right, ANSWER_LOYALTY.sided);
        changeDiscipleLoyalty(wrong, ANSWER_LOYALTY.against);
        said = `${right.name} is pleased. ${wrong.name} is not, and will be thinking about it.`;
      }
      break;
    }
    case 'leave':
      if (choice === 0) {
        d.away = { kind: 'leave', regionId: null, untilDay: day + LEAVE_DAYS };
        said = `${d.name} sets off down the mountain at once. Back in ${LEAVE_DAYS} days.`;
      } else {
        changeDiscipleLoyalty(d, ANSWER_LOYALTY.kept);
        said = `${d.name} stays. ${d.name} is not happy about it.`;
      }
      break;
  }
  s.ownSect.request = null;
  sectLog(ctx, said);
  ctx.log(said, 'info');
  ctx.invalidate();
  return said;
}

// ── Errands ──────────────────────────────────────────────────────────

/** How many are away on errands now (gone home does not count). */
export function onErrands(state: GameState): number {
  return state.ownSect.disciples.filter((d) => d.away && d.away.kind !== 'leave').length;
}

/** Why this disciple cannot be sent on this errand to this region, or null when they can. */
export function errandBlocker(state: GameState, uid: number, kind: ErrandKind, regionId: string): string | null {
  const d = state.ownSect.disciples.find((x) => x.uid === uid);
  if (!d) return 'Gone.';
  if (d.away) return d.away.kind === 'leave' ? 'Gone home for a few days.' : 'Already away on an errand.';
  if (onErrands(state) >= errandSlots(state.ownSect.halls.discipleHall ?? 0)) return 'As many are out on errands as the sect can spare. Raise the Disciple Hall to spare more.';
  if (!state.map.visited.includes(regionId)) return 'Only somewhere you have been yourself.';
  if (kind === 'hunt' && !huntableBy(regionId, d.realm).length) return `Nothing in ${regionName(regionId)} that ${d.name} could face.`;
  if (kind === 'escort' && !SETTLEMENT_BY_REGION[regionId]) return `No town in ${regionName(regionId)} for a caravan to leave from.`;
  if (kind === 'envoy') {
    const sect = REGION_MAP_BY_ID[regionId]?.heldBy;
    if (!sect) return `No sect holds ${regionName(regionId)}.`;
    if (relationOf(state, sect).pact === 'war') return 'At war, they would not receive an envoy.';
  }
  return null;
}

/** Where a disciple could be sent: one choice for every region you have been and every errand. */
export function errandChoices(state: GameState, uid: number): { kind: ErrandKind; regionId: string; label: string; blocker: string | null }[] {
  const out: { kind: ErrandKind; regionId: string; label: string; blocker: string | null }[] = [];
  for (const kind of ['hunt', 'escort', 'envoy'] as ErrandKind[]) {
    for (const regionId of state.map.visited) {
      const blocker = errandBlocker(state, uid, kind, regionId);
      // A region they could never go to for this errand is left off the list altogether.
      if (blocker && (blocker.startsWith('Nothing in') || blocker.startsWith('No town') || blocker.startsWith('No sect'))) continue;
      const sect = REGION_MAP_BY_ID[regionId]?.heldBy;
      const label = kind === 'envoy' ? `Carry your word to the ${SECT_BY_ID[sect ?? '']?.name ?? 'sect'}` : `${kind === 'hunt' ? 'Hunt in' : 'Escort through'} ${regionName(regionId)}`;
      out.push({ kind, regionId, label, blocker });
    }
  }
  return out;
}

export function sendOnErrand(ctx: GameContext, uid: number, kind: ErrandKind, regionId: string): boolean {
  const s = ctx.state;
  if (errandBlocker(s, uid, kind, regionId)) return false;
  const d = s.ownSect.disciples.find((x) => x.uid === uid)!;
  d.away = { kind, regionId, untilDay: today(s) + ERRANDS[kind].days };
  d.errand = { kind, regionId, repeat: d.errand?.repeat ?? false };
  sectLog(ctx, `${d.name} sets out to ${kind === 'hunt' ? 'hunt in' : kind === 'escort' ? 'escort a caravan through' : 'carry your word to'} ${regionName(regionId)}.`);
  ctx.invalidate();
  return true;
}

/** Set a disciple's errand to go out again by themselves when they are back, or not (Fordal). */
export function setErrandRepeat(state: GameState, uid: number, repeat: boolean): void {
  const d = state.ownSect.disciples.find((x) => x.uid === uid);
  if (d?.errand) d.errand.repeat = repeat;
}

/**
 * Back from an errand set to repeat: out on it again, as if sent. What it brings is no more than being
 * sent by hand; it only spares the click. Kept home, with the reason in the sect's record, when it
 * cannot be done now (the hall's places taken, the region no longer fit).
 */
function setOutAgain(ctx: GameContext, d: DiscipleState): void {
  const e = d.errand;
  if (!e?.repeat || d.away) return;
  const why = errandBlocker(ctx.state, d.uid, e.kind, e.regionId);
  if (why) sectLog(ctx, `${d.name} stays at the sect rather than set out again: ${why}`);
  else sendOnErrand(ctx, d.uid, e.kind, e.regionId);
}

/** A disciple is gone from the sect (expelled, walked off, lost in a raid): nobody is bound to them. */
export function forget(state: GameState, uid: number): void {
  for (const d of state.ownSect.disciples) if (d.bond?.uid === uid) d.bond = null;
  const r = state.ownSect.request;
  if (r && (r.uid === uid || r.other === uid)) state.ownSect.request = null;
}
