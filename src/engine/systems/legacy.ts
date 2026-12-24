import { passiveRebirth } from './legacyPassive';
import { impActiveOf } from './imprints';
import { noteFinishedBodies, raiseKeptBody } from './imprintExtras';
import { holdForRetreat } from './imprintLife';
import { ABODE_LOCATIONS } from '../../data/abode';
import { DECOR } from '../../data/abodeRooms';
import { longevityScale } from '../../data/lifespan';
import { ITEMS } from '../../data/items';
import { keepRacesFound } from './races';
import { birthLuckCap, disciplineModifiers, holds } from './disciplines';
import { SEASON_BARRED_PERKS, SEASON_CLOSED_CARRY, SEASON_CLOSED_PERKS, SEASON_REBIRTH_REALM } from '../../data/rankedStart';
import { STORY_BEAT_BY_ID } from '../../data/story';
import { roadLegacy } from './bodyRoad';
import { soulImprints } from '../../data/soul';
import { soulRankName } from './soul';
import { TRIAL_IMPRINTS } from '../../data/trials';
import { abilityFromBirth, atUnity } from './daoAbilities';
import { MAX_DAO_LEVEL } from '../../data/daos';
import { ageless } from './beyondPath';
import { clanTierIndex } from './clan';
import { knownAfterRebirth } from './known';
import { BURN_FLOOR_YEARS, ESSENCE_DRAW, ESSENCE_ITEM, ESSENCE_PER_DRAW, HOURGLASS_DURATION_SEC, HOURGLASS_ITEM, HOURGLASS_MAX_LEVEL, HOURGLASS_SAFE_SHARE, LIFE_BURN_BY_ID, burnYears, hourglassPct, hourglassYears } from '../../data/lifespan';
import { addItem, itemCount } from './inventory';
import { PURITY_KEPT } from '../../data/bodyRoad';
import {
  LONGEVITY_DIMINISH,
  DEATH_AGE_MULT,
  OLD_AGE_IMPRINT_MULT,
  PERK_BY_ID,
  PERKS,
  perkCost,
  REALM_IMPRINTS,
  TREE,
  TREE_BY_PERK,
  type TreeNode,
  VOLUNTARY_REALM_REQ,
  WISDOM_CAP,
  WISDOM_CAP_AGELESS,
  WISDOM_DAYS_PER_PCT,
  ECHO_BY_ID,
  ECHO_FROM_LIFE,
  TURNING_CAP,
  TURNING_MIN_REALM,
  TURNING_PCT,
  VOW_BY_ID,
  VOW_FROM_LIFE,
  huntedLife,
} from '../../data/legacy';
import { CORE_GRADES, FOUNDATION_GRADES, REALMS, realmStageName, realmTitle, SOUL_STRENGTHS } from '../../data/realms';
import { UNIVERSES, type UniverseKey } from '../../data/universe';
import { epochHours } from './universe';
import { COMPANION_BY_ID, ETERNAL_VOW_AFFINITY, ETERNAL_VOW_LEVEL, RIVAL_COURT_RELATION } from '../../data/companions';
import { pronouns } from '../../data/pronouns';
import { bondLevel } from './companions';
import type { BonusLayer, Modifier, SkillId } from '../../data/types';
import { SKILLS } from '../../data/skills';
import { BEAST_WAITS_PERK, beastName, carryKeptBeast, keptBeast } from './beasts';
import { applyHandsKept, awakenDaos, handsKeptLevel, keepHands, rememberLife } from './memory';
import { nextCarry } from './carry';
import { lifeRecord } from './lifeMarks';
import { echoesOfLife, keepEchoes } from './lifeEchoes';
import { handDown, inheritance } from './finds';
import { SECT_REMEMBERED_SHARE, SECT_REMEMBERS_RANK } from '../../data/finds';
import { SECT_BY_ID } from '../../data/sects';
import { addStat, createInitialState, type GameContext, type GameState, type LifeStory, type LifetimeRecord, type ModifierTotals, type PastLife } from '../state';
import { amount } from '../numText';
import { wallClock } from '../clock';
import { worldAfterRebirth } from './world/state';

// Lifespan, death and reincarnation. See docs/SPEC.md (M7) §1–2.

export function perkRank(state: GameState, id: string): number {
  return state.legacy.perks[id] ?? 0;
}

/** The least share of its years a life keeps, however many cuts stack (a Vow among them). */
export const LIFESPAN_SHARE_FLOOR = 0.25;

/**
 * The share of its years a life has: more with Ageless, less under the Vow of Few Years. The cut used
 * to be clamped away, so the Vow paid its imprints for a hardship that was never felt (review F29).
 */
export function lifespanShare(state: GameState, mods: ModifierTotals): number {
  const pct = state.player.lifespanCutWaived ? Math.max(0, mods.lifespanPct) : mods.lifespanPct;
  return Math.max(LIFESPAN_SHARE_FLOOR, 1 + pct / 100);
}

/**
 * What the longevity pills taken this life are worth beyond the plain years banked when each was
 * swallowed (player.lifespanBonus): the same share of this realm's longer life. A pill gave 10 years
 * whatever the realm while a burn's price doubled with each one, so by Nascent Soul a pill no longer
 * paid for the cheapest burn (Shinobi, allhailgingging and Legion, 2026-12-05). Worked out from the
 * count of each pill taken, so it grows with every realm and nothing is gained by hoarding them.
 */
export function longevityPillYears(state: GameState): number {
  const more = longevityScale(state.player.realm) - 1;
  if (more <= 0) return 0;
  let years = 0;
  // Read in place: every step's cultivation asks how old you may grow.
  const taken = state.player.longevityPills ?? {};
  for (const id in taken) {
    const used = taken[id];
    const first = ITEMS[id]?.pill?.lifespan ?? 0;
    // Each further pill of a kind works LONGEVITY_DIMINISH as well: the sum of what `used` of them gave.
    years += (first * (1 - Math.pow(LONGEVITY_DIMINISH, used))) / (1 - LONGEVITY_DIMINISH);
  }
  return years * more;
}

/** The lifespan before anything was burned from it. */
export function wholeLifespan(state: GameState, mods: ModifierTotals): number {
  // A share (Ageless) grows with the realm; a flat number of years stops mattering a few realms on.
  return (REALMS[state.player.realm].lifespan + state.player.lifespanBonus + longevityPillYears(state) + mods.lifespanFlat) * lifespanShare(state, mods);
}

export function effectiveLifespan(state: GameState, mods: ModifierTotals): number {
  // What was burned is a share of the whole, so a breakthrough doubles what is left and not what is gone.
  return wholeLifespan(state, mods) * (1 - Math.max(0, Math.min(1, state.player.lifeBurned ?? 0)));
}

/**
 * Wisdom of Age (data/legacy.ts): for each rank, a share of cultivation and skill XP that grows with
 * the real days this life has lasted, to a ceiling Ageless raises. mrityunjay's ask: years of life
 * that do something, where Long Life's +15 years stopped mattering a realm or two in.
 */
export function wisdomOfAge(state: GameState): { days: number; pctPerRank: number; capPerRank: number; pct: number } {
  const rank = perkRank(state, 'longLife');
  const days = (state.player.livedSec ?? 0) / 86_400;
  const capPerRank = perkRank(state, 'ageless') ? WISDOM_CAP_AGELESS : WISDOM_CAP;
  const pctPerRank = Math.min(capPerRank, days / WISDOM_DAYS_PER_PCT);
  return { days, pctPerRank, capPerRank, pct: Math.round(pctPerRank * rank * 10) / 10 };
}

export function deathAge(state: GameState, mods: ModifierTotals): number {
  return effectiveLifespan(state, mods) * DEATH_AGE_MULT;
}

/** Warn at 90% of lifespan and at exhaustion; end the life at lifespan × DEATH_AGE_MULT. */
export function checkLifespan(g: GameContext): void {
  const s = g.state;
  if (!s.created || s.legacy.ending) return;
  // True Eternity: the years have stopped counting you.
  if (ageless(s)) return;
  const p = s.player;
  const lifespan = effectiveLifespan(s, g.mods());
  const level = p.ageYears >= lifespan ? 2 : p.ageYears >= lifespan * 0.9 ? 1 : 0;
  // A breakthrough or longevity pill can push the threshold back; allow warnings to fire again later.
  if (level < p.lifespanWarning) p.lifespanWarning = level;
  if (level === 1 && p.lifespanWarning < 1) {
    p.lifespanWarning = 1;
    g.log(`Grey hairs appear. You have lived ${Math.floor(p.ageYears)} of your ${Math.floor(lifespan)} years, break through or seek longevity.${hourglassHeld(s) ? ` The Hourglass of Borrowed Years costs ${hourglassYears(s.player.realm)} years a turn: it will not turn once too few remain.` : ''}`, 'warning');
  }
  if (level === 2 && p.lifespanWarning < 2) {
    p.lifespanWarning = 2;
    g.log('Your lifespan is exhausted. Your qi withers and cultivation slows by half. Death draws near.', 'danger');
  }
  // Ageless (Imprint Tree): once a life, a final retreat may hold old age off (systems/imprintLife.ts).
  if (p.ageYears >= lifespan * DEATH_AGE_MULT && !holdForRetreat(g)) endLife(g, 'oldAge');
}

/** Share of the imprints for a climb an earlier life already made. */
export const REPEAT_CLIMB_SHARE = 0.25;

/** Imprints for having climbed to this realm and stage. */
export function climbImprints(realm: number, stage: number): number {
  const base = REALM_IMPRINTS[realm] ?? REALM_IMPRINTS[REALM_IMPRINTS.length - 1];
  const next = REALM_IMPRINTS[realm + 1];
  const stages = REALMS[realm]?.stageNames.length ?? 1;
  return base + (next === undefined ? 0 : ((stage + 1) / stages) * (next - base) * 0.5);
}

export function lifeImprintBreakdown(state: GameState): { label: string; value: number }[] {
  const p = state.player;
  const parts: { label: string; value: number }[] = [];
  // How far this life climbed, paid in full only beyond the furthest any earlier life climbed; the
  // ground walked before pays a quarter. Without this, many short lives to Grade 3 out-earned one
  // long one, and rebirth became a farm rather than a last resort.
  const here = climbImprints(p.realm, p.stage);
  const before = state.legacy.lifetime.bestClimb;
  const fresh = Math.max(0, here - before);
  const again = Math.min(here, before) * REPEAT_CLIMB_SHARE;
  if (fresh > 0) parts.push({ label: `Reached ${realmStageName(p.realm, p.stage)}`, value: fresh });
  if (again > 0) parts.push({ label: 'Ground an earlier life walked (a quarter)', value: again });
  const foundation = FOUNDATION_GRADES.find((f) => f.id === p.foundationGrade);
  if (foundation) parts.push({ label: foundation.name, value: foundation.score / 5 });
  const core = CORE_GRADES.findIndex((c) => c.id === p.coreGrade);
  if (core >= 0) parts.push({ label: CORE_GRADES[core].name, value: (CORE_GRADES.length - 1 - core) * 1.5 });
  const soul = SOUL_STRENGTHS.findIndex((x) => x.id === p.soulStrength);
  if (soul >= 0) parts.push({ label: SOUL_STRENGTHS[soul].name, value: (SOUL_STRENGTHS.length - 1 - soul) * 2 });
  parts.push({ label: `Heavenly Gates (${state.gates.opened.length})`, value: state.gates.opened.length * 3 });
  // The soul is the cultivation that reaches across lives (data/soul.ts).
  if (soulImprints(state.soul?.rank ?? 0) > 0) parts.push({ label: `Soul cultivation (${soulRankName(state.soul.rank)})`, value: soulImprints(state.soul.rank) });
  // A Dao is kept from life to life, so only the levels this life added pay in full.
  const most: Partial<Record<string, number>> = state.legacy.remembered?.daos ?? {};
  let freshDao = 0;
  let keptDao = 0;
  for (const [id, d] of Object.entries(state.daos)) {
    const known = Math.min(d.level, most[id] ?? 0);
    keptDao += known;
    freshDao += d.level - known;
  }
  if (freshDao > 0) parts.push({ label: `New Dao levels (${freshDao})`, value: freshDao * 0.5 });
  if (keptDao > 0) parts.push({ label: `Dao levels kept from past lives (${keptDao}, a quarter)`, value: keptDao * 0.5 * REPEAT_CLIMB_SHARE });
  parts.push({ label: `Lightning Refinement (${p.lightningRefinement})`, value: p.lightningRefinement * 0.2 });
  const minor = state.circulation.opened.filter((id) => id !== 'qihai').length;
  parts.push({ label: `Minor acupoints (${minor})`, value: minor * 0.1 });
  if (state.trials.done.length) parts.push({ label: `Realm trials (${state.trials.done.length})`, value: state.trials.done.length * TRIAL_IMPRINTS });
  const vow = VOW_BY_ID[state.legacy.vow ?? ''];
  if (vow && vowKept(state)) parts.push({ label: `${vow.name}, kept (+${vow.imprintPct}%)`, value: (parts.reduce((sum, x) => sum + x.value, 0) * vow.imprintPct) / 100 });
  return parts.filter((x) => x.value > 0);
}

/** A vow pays only when the life it was sworn for got back to the furthest realm of any before it. */
export function vowKept(state: GameState): boolean {
  return state.player.realm >= state.legacy.highestRealm;
}

/** How many past lives have turned the wheel, up to the cap. */
export function wheelTurnings(state: GameState): number {
  // Counted as each life ends (recordLife), not from `pastLives`, which keeps only the last 50 (review F31).
  return Math.min(state.legacy.lifetime.turned, TURNING_CAP);
}

/** The lifetime records after a life that reached `realm` and `stage` has ended. */
export function recordLife(record: LifetimeRecord, realm: number, stage: number): LifetimeRecord {
  return {
    turned: record.turned + (lifeTurns(realm, record.furthest) ? 1 : 0),
    furthest: Math.max(record.furthest, realm),
    bestClimb: Math.max(record.bestClimb, climbImprints(realm, stage)),
  };
}

/** Whether a life that reached `realm` turns the wheel, with `furthest` the most any life before it reached. */
function lifeTurns(realm: number, furthest: number): boolean {
  return realm >= TURNING_MIN_REALM && realm >= furthest - 1;
}

/** The number the next life will be, while this one is lived or has just ended. */
export const nextLifeNumber = (state: GameState) => state.legacy.lives + 2;

export const echoOpen = (state: GameState) => nextLifeNumber(state) >= ECHO_FROM_LIFE;
export const vowOpen = (state: GameState) => nextLifeNumber(state) >= VOW_FROM_LIFE;

/** Choose the Echo for the coming life, on the end-of-life screen; null for none. */
/** Keep a craft in hand for the next life, or let it go (memory.ts). */
export function chooseHandsKept(g: GameContext, skill: SkillId, on: boolean): boolean {
  if (!keepHands(g.state, skill, on)) return false;
  g.invalidate();
  return true;
}

export function chooseEcho(g: GameContext, id: string | null): boolean {
  const s = g.state;
  if (!s.legacy.ending || !echoOpen(s) || (id !== null && !ECHO_BY_ID[id])) return false;
  s.legacy.echo = id;
  g.invalidate();
  return true;
}

/** Swear a Vow for the coming life, on the end-of-life screen; null for none. */
export function chooseVow(g: GameContext, id: string | null): boolean {
  const s = g.state;
  if (!s.legacy.ending || !vowOpen(s) || (id !== null && !VOW_BY_ID[id])) return false;
  s.legacy.vow = id;
  g.invalidate();
  return true;
}

/** The abode as rebirth sees it: what Soul-Bound Abode carries (rebirthState), and the furniture in the ring it does not. */
export function abodeCarried(state: GameState): { where: string; rooms: number; expansions: number; standing: number; layouts: number; stored: number } {
  const a = state.abode;
  return {
    where: ABODE_LOCATIONS.find((l) => l.id === a.location)?.name ?? a.location,
    rooms: Object.values(a.rooms).filter((n) => (n ?? 0) > 0).length,
    expansions: a.expansions,
    standing: Object.values(a.placed ?? {}).reduce((n, room) => n + (room ?? []).filter((p) => p.own).length, 0),
    layouts: Object.values(a.layouts ?? {}).reduce((n, list) => n + (list ?? []).length, 0),
    stored: DECOR.reduce((n, d) => n + (state.bank[d.itemId] ?? 0), 0),
  };
}

export interface RebirthLedger {
  /** Kept as it is, there from the first day. */
  keep: string[];
  /** Kept, but asleep: it wakes again once the next life reaches it (a realm, a pen, a sect joined). */
  asleep: string[];
  /** Goes on in real time through the rebirth, and is further along when you look again. */
  running: string[];
  lose: string[];
  gain: string[];
}

/** What going through the wheel means for this cultivator, now: read from what rebirthState does. */
export function rebirthLedger(state: GameState): RebirthLedger {
  const p = state.player;
  const has = (id: string) => perkRank(state, id) > 0;
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const keep = ['Dao Imprints and everything engraved in the tree', 'Achievements and titles', 'The codex and every page you have opened'];
  const lose = [`Your realm: ${realmStageName(p.realm, p.stage)}`, 'All spirit stones, items and gear', 'Sect standing', 'Skill levels', 'Beasts, disciples and companions you have met'];
  // Kept but asleep, and kept running, said apart from what is simply kept (the Foundations audit,
  // 8 Dec 2026): a Dao that wakes with your realm is not there on the first day, and an epoch
  // underway is further along when you look.
  const asleep: string[] = [];
  const running: string[] = [];
  const daos = Object.values(state.daos).filter((d) => d.level > 0).length;
  if (daos) asleep.push(`${plural(daos, 'Dao')}, waking again as your realm can hold them`);
  if (state.clan.founded) keep.push(`${state.clan.name}: your clan's name and seat`);
  // A sect you rose in remembers you (finds.ts, handDown and sectRemembers), as the ledger never said.
  const risen = state.sect.id && state.sect.rank >= SECT_REMEMBERS_RANK ? { id: state.sect.id, total: state.sect.totalContribution } : null;
  const older = inheritance(state).sectLine;
  const line = risen ?? older;
  const gift = line ? Math.floor(line.total * SECT_REMEMBERED_SHARE) : 0;
  if (line && gift > 0) asleep.push(`The ${SECT_BY_ID[line.id]?.name ?? 'sect'} remembers you: join it again and it gives back ${amount(gift)} contribution`);
  // Your own sect does not follow you, and the list never said so (lan0306, 2026-11-12).
  if (state.ownSect.founded) lose.push(`${state.ownSect.name}, the sect you founded: its halls, disciples and every sect that submitted to it`);
  if (state.legacy.universe.epoch + state.legacy.universe2.epoch > 0) keep.push('Your universe, and the bonus of every epoch formed');
  // An epoch underway is paid for: it goes on taking shape in the next life (systems/universe.ts).
  for (const which of Object.keys(UNIVERSES) as UniverseKey[]) {
    const u = which === 'first' ? state.legacy.universe : state.legacy.universe2;
    const epoch = UNIVERSES[which].epochs[u.epoch];
    if (!u.begun || !epoch) continue;
    const hours = epochHours(state, epoch);
    const left = Math.max(0, hours - u.hours);
    (left > 0 ? running : keep).push(
      left > 0
        ? `The ${epoch.name}, underway: its ${Math.round(u.hours)} of ${hours} hours, and it goes on taking shape from your first day (the next epoch still waits for ${realmTitle(UNIVERSES[which].realm)})`
        : `The ${epoch.name}, whole: its shape can be chosen in the next life`,
    );
  }
  // rebirthState hands `divination` and `daily` over whole and drops `gu`: say each, from the same fields.
  const mansions = Object.values(state.divination.mansions).filter((n) => n > 0).length;
  if (mansions) keep.push(`${plural(mansions, 'star mansion')} and their ranks`);
  keep.push(`Today's fortune and daily tasks (${state.daily.streak}-day streak), as they stand`);
  if (state.gu.held.length) lose.push(`${state.gu.held.length} Gu you raise`);
  (has('rememberedManuals') ? keep : lose).push(plural(p.learnedManuals.length, 'cultivation manual'));
  (has('rememberedTechniques') ? keep : lose).push(plural(p.learnedTechniques.length, 'combat technique'));
  if (state.physique.learned.length) (has('rememberedTechniques') ? keep : lose).push(plural(state.physique.learned.length, 'forging method') + ' for forged bodies');
  // Said in full, from what rebirthState keeps (2026-12-06: the line said "its rooms", and a player
  // could not tell their furniture and layouts went with it, or that furniture in the ring did not).
  const abode = abodeCarried(state);
  if (has('soulBoundAbode')) {
    keep.push(`Your cave abode: ${abode.where}${abode.rooms ? `, ${plural(abode.rooms, 'room')}` : ''}${abode.expansions ? `, ${plural(abode.expansions, 'expansion')}` : ''}${abode.standing ? `, ${plural(abode.standing, 'piece')} of your own furniture where it stands` : ''}${abode.layouts ? ` and ${plural(abode.layouts, 'saved layout')}` : ''}${state.arcs?.town ? ', and the town below it' : ''}`);
    if (abode.stored) lose.push(`${plural(abode.stored, 'piece')} of furniture in your Storage Ring: only what stands in the abode is kept. Set it out before you go`);
  } else {
    lose.push(`Your cave abode${abode.rooms ? `, its ${plural(abode.rooms, 'room')}` : ''}${abode.standing ? `, ${plural(abode.standing, 'piece')} of your own furniture in it` : ''}${abode.layouts ? `, ${plural(abode.layouts, 'saved layout')}` : ''}${state.arcs?.town ? ' and the town below it' : ''}: the next life starts in ${ABODE_LOCATIONS[0].name}`);
  }
  if (state.arcs && Object.values(state.arcs.inner).some((n) => n > 0)) (has('soulBoundAbode') ? keep : lose).push('The world inside you');
  if ((state.soul?.rank ?? 0) > 0) lose.push('Soul cultivation (its worth is in the imprints)');
  if (state.trials.done.length) lose.push(`${plural(state.trials.done.length, 'realm trial')} and the cultivation they gave`);
  keep.push('Your junk and locked marks, standing answers, queue routines, restock rules, goals and auto-buffs (not gear sets: their gear is gone)');
  const partner = state.companions.partner;
  if (partner && bondLevel(state) >= ETERNAL_VOW_LEVEL) keep.push(`${COMPANION_BY_ID[partner]?.name ?? 'Your partner'}, who seeks you out again`);
  else if (partner) lose.push(`${COMPANION_BY_ID[partner]?.name ?? 'Your partner'}`);

  const gain: string[] = [];
  const memory = perkRank(state, 'skillRetention');
  if (memory) gain.push(`Skills learn ${1 + 2 * memory}× faster until they are back where they were`);
  if (has(BEAST_WAITS_PERK)) {
    const beast = keptBeast(state);
    if (beast) asleep.push(`${beastName(beast)}, already hatched: its kind, its name${beast.gift ? ', its gift' : ''}${beast.cross ? ', its cross' : ''}, not its level, form or blood. It comes home once you have a Beast Pen`);
    else if (state.beasts.owned.length) lose.push('No beast is chosen to wait for you (The Beast That Waits)');
  }
  for (const id of state.legacy.handsKept ?? []) gain.push(`${SKILLS[id]?.name ?? id} kept in hand: it begins at level ${handsKeptLevel(state, id)}`);
  gain.unshift(`${amount(state.legacy.ending ? state.legacy.ending.imprints : lifeImprints(state, 'voluntary'))} Dao Imprints from this life`);
  const turned = wheelTurnings(state);
  const furthest = state.legacy.lifetime.furthest;
  if (turned >= TURNING_CAP) gain.push(`The wheel has turned its full ${TURNING_CAP} times: +${TURNING_PCT * TURNING_CAP}% cultivation and skill XP`);
  else if (lifeTurns(p.realm, furthest)) gain.push(`The wheel turns: +${TURNING_PCT * (turned + 1)}% cultivation and skill XP in every life after (now +${TURNING_PCT * turned}%)`);
  else gain.push(`The wheel will not turn for this life. It needs ${realmTitle(Math.max(TURNING_MIN_REALM, furthest - 1))}`);
  // What this life leaves in the world, to turn up in a later one (systems/lifeEchoes.ts).
  const left = echoesOfLife(state, { life: state.legacy.lives + 1, name: p.name });
  if (left.length) {
    const named = left.filter((e) => e.kind === 'heirloom').map((e) => e.weapon!.deeds.name);
    const lines = left.filter((e) => e.kind === 'line').map((e) => `${e.disciple!.name}'s family`);
    const art = left.filter((e) => e.kind === 'art').map(() => 'the art you knew best');
    gain.push(`Left in the world, to be met in a later life: ${[...named, ...lines, ...art].join(', ')}`);
  }
  const next = nextLifeNumber(state);
  // A season's lives are all born to its one fate: no echoes or vows (data/rankedStart.ts).
  if (state.legacy.seasonal) {
    gain.push("The next life at once, born to the season's fate, with your name and martial path");
    return { keep, asleep, running, lose, gain };
  }
  if (next < ECHO_FROM_LIFE) gain.push(`Echoes open at your ${ordinal(ECHO_FROM_LIFE)} life: a gift chosen at each birth`);
  else if (next === ECHO_FROM_LIFE) gain.push('Echoes open: choose a gift for the next life');
  if (next >= ECHO_FROM_LIFE && next < VOW_FROM_LIFE) gain.push(`Vows open at your ${ordinal(VOW_FROM_LIFE)} life: a hardship sworn for more imprints`);
  else if (next === VOW_FROM_LIFE) gain.push('Vows open: swear a hardship for more imprints');
  return { keep, asleep, running, lose, gain };
}

const ordinal = (n: number) => `${n}${n === 3 ? 'rd' : 'th'}`;

export function lifeImprints(state: GameState, cause: PastLife['cause']): number {
  const total = lifeImprintBreakdown(state).reduce((sum, x) => sum + x.value, 0);
  return Math.max(1, Math.floor(total * (cause === 'oldAge' ? OLD_AGE_IMPRINT_MULT : 1) * (atUnity(state, 'samsara') ? 1.1 : 1)));
}

export function voluntaryCheck(state: GameState): { ok: boolean; reason?: string } {
  if (!state.created || state.legacy.ending) return { ok: false, reason: 'This life has already ended' };
  if (state.player.realm < VOLUNTARY_REALM_REQ) return { ok: false, reason: `Requires ${realmTitle(VOLUNTARY_REALM_REQ)}` };
  // A season's wheel (data/rankedStart.ts): from Nascent Soul, and each life deeper than any before it.
  if (state.legacy.seasonal) {
    if (state.player.realm < SEASON_REBIRTH_REALM) return { ok: false, reason: `In a season, requires ${realmTitle(SEASON_REBIRTH_REALM)}` };
    const deepest = Math.max(-1, ...state.legacy.pastLives.map((l) => l.realm));
    if (state.player.realm <= deepest) return { ok: false, reason: `In a season, go deeper than ${realmTitle(deepest)}, where an earlier life ended` };
  }
  return { ok: true };
}

export function endLife(g: GameContext, cause: PastLife['cause']): PastLife {
  const s = g.state;
  if (s.legacy.ending) return s.legacy.ending;
  const p = s.player;
  const life: PastLife = {
    life: s.legacy.lives + 1,
    name: p.name,
    realm: p.realm,
    stage: p.stage,
    cause,
    imprints: lifeImprints(s, cause),
    ageYears: p.ageYears,
    endedAt: wallClock(),
    breakdown: lifeImprintBreakdown(s),
    story: lifeStory(s),
    marks: lifeRecord(s),
  };
  s.legacy.ending = life;
  // Credited now, not at rebirth: the perks that carry a life's abode, skills, manuals and arts into
  // the next one only work if they are owned when the old life is handed over, so they have to be
  // affordable from the end-of-life screen with what this life earned. A first life had nothing to
  // spend there, and its abode and skills were always lost whatever the player bought afterwards.
  s.legacy.imprints += life.imprints;
  s.legacy.totalImprints += life.imprints;
  // The Vow of the Hunted Life kept to the end (achievement Harder by Choice).
  if (huntedLife(s) && vowKept(s)) addStat(s, 'huntedVowsKept');
  // A vow is for the life it was sworn for; the next is chosen on the end-of-life screen.
  s.legacy.vow = null;
  // So is a discipline: one not kept by now is set down with the life (data/disciplines.ts).
  s.legacy.discipline = null;
  s.action = null;
  s.combat = null;
  s.secretRealms.run = null;
  g.log(
    cause === 'oldAge'
      ? `${p.name} passes away at ${Math.floor(p.ageYears)}, ${pronouns(p.gender).their} lifespan spent. The soul drifts toward the wheel of reincarnation.`
      : `${p.name} scatters ${pronouns(p.gender).their} cultivation and walks willingly into the wheel of reincarnation.`,
    'realm',
  );
  g.invalidate();
  return life;
}

/**
 * What reaches the next life, for the tags the divination and legacy pages show ("This life" or
 * "Carries on"). Written beside rebirthState, which hands these over (or does not); a test turns a
 * life and checks every entry against it, so a change there cannot leave a wrong tag behind.
 */
export type CarryThing = 'mansions' | 'fortune' | 'readingEffect' | 'engraved' | 'wheel' | 'echo' | 'vow' | 'discipline' | 'disciplineKept';
const CARRIES_ON: Record<CarryThing, boolean> = {
  mansions: true,
  fortune: true,
  readingEffect: false,
  engraved: true,
  wheel: true,
  echo: true,
  vow: false,
  // A discipline held is for its life; one kept holds in every life after (data/disciplines.ts).
  discipline: false,
  disciplineKept: true,
};
export function carriesOn(thing: CarryThing): boolean {
  return CARRIES_ON[thing];
}
/** The words for a tag. */
export const carryWords = (thing: CarryThing): 'Carries on' | 'This life' => (carriesOn(thing) ? 'Carries on' : 'This life');

/** Build the state for the next life. Returns null if the current life has not ended. */
export function rebirthState(old: GameState): GameState | null {
  const ending = old.legacy.ending;
  if (!ending) return null;
  // The races this life found, before the map and the weapons that found them are left behind.
  keepRacesFound(old);
  const fresh = createInitialState(old.rng.seed, old.lastUpdate);
  const next: GameState = {
    ...fresh,
    rng: old.rng,
    createdAt: old.createdAt,
    lastUpdate: old.lastUpdate,
    playSec: old.playSec,
    time: old.time,
    daily: old.daily,
    // The world's day and week go on through a rebirth, and so does what was taken from them: a cache
    // dug or a shelf item bought today is not there again for the next life (fair-play audit F7).
    caches: old.caches,
    exchange: old.exchange,
    // Books read and places looked into are not new to them again. The people of this life knew somebody else.
    known: knownAfterRebirth(old),
    // What was left to ripen goes on ripening, and a house and a boat stand where they stood.
    kept: { ...structuredClone(old.kept), world: worldAfterRebirth(old.kept.world) },
    stats: old.stats,
    // A second life must not re-earn the map. See the note in src/data/unlocks.ts.
    // Nor read every page's introduction again: beginTutorial keeps the list for a later life.
    tutorial: old.tutorial,
    // Your place in a hall of other players belongs to the account, not to this life.
    hallLevel: old.hallLevel,
    // How much late play a season still takes is a matter of the clock, not of this life.
    ...(old.seasonLate && { seasonLate: old.seasonLate }),
    // So is what the server has already paid this cultivator: a reward handed back after rebirth is not paid twice.
    // Your place on the Heavenly Ranking stays yours too, until you leave it.
    online: { ...fresh.online, ranked: old.online.ranked, receipts: old.online.receipts, ...(old.online.weekRealm ? { weekRealm: { ...old.online.weekRealm } } : {}) },
    log: old.log,
    divination: old.divination,
    worldBoss: old.worldBoss,
    secretRealms: { ...fresh.secretRealms, entered: old.secretRealms.entered, bestFloor: old.secretRealms.bestFloor, clears: old.secretRealms.clears },
    codex: {
      ...old.codex,
      techniques: { ...old.codex.techniques, ...Object.fromEntries(old.player.learnedTechniques.map((t) => [t, 1])) },
    },
    legacy: {
      ...old.legacy,
      lives: old.legacy.lives + 1,
      // Already credited when the life ended (endLife).
      imprints: old.legacy.imprints,
      totalImprints: old.legacy.totalImprints,
      pastLives: [...old.legacy.pastLives, ending].slice(-50),
      // What this life leaves in the world, to be met in a later one (systems/lifeEchoes.ts).
      ...keepEchoes(old.legacy, echoesOfLife(old, ending)),
      ending: null,
      highestRealm: Math.max(old.legacy.highestRealm, ending.realm),
      lifetime: recordLife(old.legacy.lifetime, ending.realm, ending.stage),
      // How far every skill and Dao got: Muscle Memory brings a skill back to it, and a Dao wakes to it.
      remembered: rememberLife(old),
      // A clan founded this life is the one the next is born into; one founded in none, the last.
      clanLine: old.clan.founded && old.clan.seat ? { name: old.clan.name, seat: old.clan.seat, tier: clanTierIndex(old) } : (old.legacy.clanLine ?? null),
      // The Body Road starts again with the body; the highest realm, and the materials won, are kept.
      bodyRoad: roadLegacy(old),
      // A grave where this life ended, the lost recipes found, and a sect that remembers (roadmap stage 57).
      inheritance: handDown(old, ending.life, ending.name, ending.realm),
    },
  };
  // What this life carries into the next: choices and perks, read from the life that ended (systems/carry.ts).
  const carry = nextCarry(old);
  if (carry) next.legacy.carry = carry;
  else delete next.legacy.carry;
  // The lost recipes of every earlier life are known again from birth.
  // Today's glints picked and travellers met stay taken, as the caches do (fair-play audit F7).
  next.roads = { ...next.roads, recipes: [...next.legacy.inheritance.recipes], glints: [...old.roads.glints], wanderers: [...old.roads.wanderers] };
  // Born into the clan: its name and seat stand, founded already. The children, towns and caravans
  // were the last life's, and stay with it.
  if (next.legacy.clanLine) {
    next.clan = { ...next.clan, founded: true, name: next.legacy.clanLine.name, seat: next.legacy.clanLine.seat, foundedDay: -1 };
  }

  // Blood carried from birth starts at half the purest an earlier life took it (stage 54).
  const born = next.legacy.bodyRoad.bornTrait;
  if (born) next.bodyRoad.purity = Math.floor((next.legacy.bodyRoad.purity?.[born] ?? 0) * PURITY_KEPT);

  // A title is earned by an achievement, and achievements outlive a life: so does the title worn.
  next.player.title = old.player.title;
  // What you wrote about yourself and the line on your profile are yours to change, not the wheel's.
  next.player.bio = old.player.bio;
  next.player.profileStatus = old.player.profileStatus;
  // Favourite items, recipes and Daos are kept (Legion, 2026-11-29: starring the town's materials again
  // every life); a favourite beast, companion or the like belonged to the life that ended.
  next.favourites = (old.favourites ?? []).filter((k) => /^(item|recipe|dao):/.test(k));
  // How you like to play is kept too (owner's call, 2026-12-06, idle audit Phase 4): junk and locked
  // marks, standing answers, queue routines, restock rules, goals and auto-buffs. A routine or goal whose
  // page is not open yet waits for it. Gear sets go: the gear in them went with the life.
  const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
  next.junk = [...(old.junk ?? [])];
  next.locked = [...(old.locked ?? [])];
  next.standing = { ...(old.standing ?? {}) };
  next.routines = copy(old.routines ?? []);
  next.restock = copy(old.restock ?? []);
  next.goals = copy(old.goals ?? []);
  next.autoBuffs = [...(old.autoBuffs ?? [])];
  // Reactions and combos found are knowledge of the fight, kept for every later life (roadmap stage 61).
  // The art cast most at bosses this life is remembered by the bosses of the next (stage 61, Release 3).
  next.fights = { reactions: [...(old.fights?.reactions ?? [])], combos: [...(old.fights?.combos ?? [])], bossCasts: {}, favourite: mostCast(old.fights?.bossCasts) ?? old.fights?.favourite ?? null };
  // Holding back is how you like to fight, kept for the next life (roadmap stage 61, Release 2).
  next.holdBack = !!old.holdBack;

  if (perkRank(old, 'rememberedManuals')) {
    next.player.learnedManuals = [...new Set([...next.player.learnedManuals, ...old.player.learnedManuals])];
  }
  if (perkRank(old, 'rememberedTechniques')) {
    next.player.learnedTechniques = [...old.player.learnedTechniques];
    // The belts too, each art put back in its slot as it becomes usable (systems/combat.ts, restoreBelts).
    const belts = { ...old.player.loadouts, [old.player.activePath]: [...old.player.loadout] };
    impActiveOf(next).belts = belts;
    // The forging methods for forged bodies are body arts too: they were lost with both perks held (Agralian, 2026-11-29).
    next.physique.learned = [...new Set([...next.physique.learned, ...old.physique.learned])];
  }
  // Off Hand: the remembered second path keeps its belt (systems/combat.ts, restoreBelts).
  const off = next.legacy.carry?.active.offHand;
  if (off && old.player.secondPath === off.path && old.player.secondBelt.some(Boolean)) impActiveOf(next).offBelt = { path: off.path, belt: [...old.player.secondBelt] };
  // Crafts kept in hand begin at half their best level (memory.ts).
  applyHandsKept(old, next);
  // The Body Remembers Its Shape: the bodies this life finished, remembered by every life after.
  noteFinishedBodies(old, next);
  // The passive perks of the Imprint Tree (systems/legacyPassive.ts).
  passiveRebirth(old, next);
  // The Beast That Waits: the one chosen comes back hatched, its kind, name, gift and cross kept (beasts.ts).
  carryKeptBeast(old, next);
  // The art the Eternal Soul carries through rebirth (the Soul Road).
  const kept = old.legacy.soulKept;
  if (kept && !next.player.learnedTechniques.includes(kept)) next.player.learnedTechniques = [...next.player.learnedTechniques, kept];
  // The place, its rooms and its grounds carry over; not raiders at the door, nor a disciple of the old life on guard.
  // A puppet set to answer raids goes the way of the life's other puppets; answering yourself carries.
  if (perkRank(old, 'soulBoundAbode')) {
    next.abode = { ...old.abode, guard: null, answer: old.abode.answer === 'self' ? 'self' : null, raid: null, nextRaidAt: -1 };
    // The town below the cave and the world inside you are the abode's too, though they are kept in
    // `arcs`: both were lost with the perk held (hentaiko, 2026-12-04). A throne is a mortal kingdom's, not the abode's.
    if (old.arcs) next.arcs = { ...next.arcs, town: old.arcs.town ? { ...old.arcs.town } : null, inner: { ...old.arcs.inner } };
  }
  // Eternal Vow: a partner of bond level 10 seeks you out again in the next life.
  const partner = old.companions.partner;
  if (partner && bondLevel(old) >= ETERNAL_VOW_LEVEL) {
    // Only the partner, as the rebirth screen says (owner's call, 2026-12-06): friends are met again.
    next.companions = { ...next.companions, met: [partner], affinity: { [partner]: ETERNAL_VOW_AFFINITY } };
    // A rival you were vowed to comes back warm too. Their rivalry began the new life cold, below
    // what courting a rival asks, so gifts and time together were shut to them whatever the
    // affinity said (Fish, with Lin Tian).
    if (COMPANION_BY_ID[partner]?.kind === 'rival' && next.rivals[partner]) {
      next.rivals[partner] = { ...next.rivals[partner], relation: Math.max(next.rivals[partner].relation, RIVAL_COURT_RELATION) };
    }
  }

  awakenDaos(next);
  raiseKeptBody(next);
  next.log = [...old.log];
  return next;
}

export interface BirthPerks {
  rerolls: number;
  purityBonus: number;
  luckBonus: number;
  physiqueChanceBonus: number;
  stones: number;
  /** Birth luck's ceiling: 100, or more once No Star is kept (data/disciplines.ts). */
  luckCap: number;
  /** This life is held to No Star: born with no luck at all. */
  noStar: boolean;
}

export function birthPerks(state: GameState): BirthPerks {
  return {
    // First Breath: its slot and its Unity are kept from the life before.
    rerolls: perkRank(state, 'rootRerolls') + ((state.legacy.remembered?.daos.origin ?? 0) >= MAX_DAO_LEVEL && abilityFromBirth(state, 'origin') > 0 ? 1 : 0),
    purityBonus: perkRank(state, 'rootPurity') * 5,
    luckBonus: perkRank(state, 'innateLuck') * 3,
    physiqueChanceBonus: perkRank(state, 'physiqueChance') * 0.05,
    stones: perkRank(state, 'inheritedWealth') * 500,
    luckCap: birthLuckCap(state),
    noStar: holds(state, 'noStar'),
  };
}

/** Dao Imprints engraved in all: what every rank held has cost. */
export function imprintsInvested(state: GameState): number {
  let sum = 0;
  for (const perk of PERKS) for (let r = 0; r < perkRank(state, perk.id); r++) sum += perkCost(perk, r);
  return sum;
}

/** Whether a node shows on the board: one held always does; a hidden one once enough is engraved. */
export function nodeRevealed(state: GameState, node: TreeNode): boolean {
  return !node.hiddenUntil || perkRank(state, node.perk) > 0 || imprintsInvested(state) >= node.hiddenUntil;
}

/** The nodes on the board now. */
export function visibleTree(state: GameState): TreeNode[] {
  return TREE.filter((n) => nodeRevealed(state, n));
}

export function perkBuyCheck(state: GameState, id: string): { ok: boolean; reason?: string; cost: number | null } {
  const perk = Object.hasOwn(PERK_BY_ID, id) ? PERK_BY_ID[id] : undefined;
  if (!perk) return { ok: false, reason: 'Unknown perk', cost: null };
  const rank = perkRank(state, id);
  if (rank >= perk.maxRank) return { ok: false, reason: 'Mastered', cost: null };
  if (state.legacy.seasonal && SEASON_BARRED_PERKS.includes(id)) return { ok: false, reason: 'Closed in a season: every season cultivator is born with the same fate', cost: null };
  if (state.legacy.seasonal && (SEASON_CLOSED_CARRY as string[]).includes(id)) return { ok: false, reason: 'Closed in a season: what it carries is chosen in ways the season cannot check', cost: null };
  if (state.legacy.seasonal && SEASON_CLOSED_PERKS.includes(id)) return { ok: false, reason: 'Not in a season', cost: null };
  // The imprint tree: a node grows from one nearer the soul, which must have a rank first. A rank
  // already held stands, so a perk bought before the tree existed can still be raised.
  const node = TREE_BY_PERK[id];
  if (node && !nodeRevealed(state, node)) return { ok: false, reason: `Something stirs once ${amount(node.hiddenUntil ?? 0)} imprints are engraved`, cost: null };
  if (node && rank === 0 && node.from.length) {
    const held = (p: string) => perkRank(state, p) > 0;
    // A keystone wants every node it grows from; any other node, one of them.
    const open = node.needs === 'all' ? node.from.every(held) : node.from.some(held);
    if (!open) {
      const missing = node.needs === 'all' ? node.from.filter((p) => !held(p)) : node.from;
      return { ok: false, reason: `Engrave ${missing.map((p) => PERK_BY_ID[p]?.name ?? p).join(node.needs === 'all' ? ' and ' : ' or ')} first`, cost: null };
    }
  }
  const cost = perkCost(perk, rank);
  if (state.legacy.imprints < cost) return { ok: false, reason: 'Not enough Dao Imprints', cost };
  return { ok: true, cost };
}

export function buyPerk(g: GameContext, id: string): boolean {
  const s = g.state;
  const check = perkBuyCheck(s, id);
  if (!check.ok || check.cost === null) return false;
  s.legacy.imprints -= check.cost;
  s.legacy.perks[id] = perkRank(s, id) + 1;
  const perk = PERK_BY_ID[id];
  g.log(`Your soul engraves ${perk.name} (rank ${s.legacy.perks[id]}).`, 'success');
  g.invalidate();
  return true;
}

/**
 * Where a legacy bonus comes from: engraved in the tree (kept for good), the wheel's turnings (from
 * lives already lived), or this life's Echo or Vow. The Imprint Tree's soul shows the first apart from
 * the rest (the 2026-11-14 tree review: it summed them all under "soul perks").
 */
export type LegacyKind = 'engraved' | 'wheel' | 'echo' | 'vow';

export function legacyModifierSources(state: GameState): { source: string; modifiers: Modifier[]; layer: BonusLayer; kind: LegacyKind }[] {
  const out: { source: string; modifiers: Modifier[]; layer: BonusLayer; kind: LegacyKind }[] = [];
  for (const perk of PERKS) {
    const rank = perkRank(state, perk.id);
    if (!rank || !perk.perRank) continue;
    out.push({ source: `${perk.name} ${rank}`, modifiers: perk.perRank.map((m) => ({ key: m.key, value: m.value * rank })), layer: 'pastLives', kind: 'engraved' });
  }
  const turned = wheelTurnings(state);
  if (turned > 0) {
    out.push({ source: `The wheel's turnings (${turned})`, modifiers: [{ key: 'cultivationPct', value: TURNING_PCT * turned }, { key: 'skillXpPct', value: TURNING_PCT * turned }], layer: 'wheel', kind: 'wheel' });
  }
  const echo = ECHO_BY_ID[state.legacy.echo ?? ''];
  if (echo) out.push({ source: echo.name, modifiers: echo.modifiers, layer: 'pastLives', kind: 'echo' });
  const vow = VOW_BY_ID[state.legacy.vow ?? ''];
  if (vow) out.push({ source: vow.name, modifiers: vow.modifiers, layer: 'vow', kind: 'vow' });
  // A discipline kept in an earlier life holds for good, as an engraved perk does.
  for (const d of disciplineModifiers(state)) out.push({ ...d, layer: 'pastLives', kind: 'engraved' });
  const wisdom = wisdomOfAge(state).pct;
  if (wisdom > 0) {
    out.push({ source: `${PERK_BY_ID.longLife.name} ${perkRank(state, 'longLife')}`, modifiers: [{ key: 'cultivationPct', value: wisdom }, { key: 'skillXpPct', value: wisdom }], layer: 'pastLives', kind: 'engraved' });
  }
  return out;
}

// ── Burning lifespan (data/lifespan.ts) ──────────────────────────────────────────────────────────

/** Years of life left before the lifespan runs out, as things stand. */
export function yearsLeft(state: GameState, mods: ModifierTotals): number {
  return effectiveLifespan(state, mods) - state.player.ageYears;
}

/**
 * Where a life stands against its years, in one reading (roadmap stage 39, review topic 30): the
 * Character page, the burn preview and the warnings all say the same thing from this.
 * - healthy: under 90% of the lifespan.
 * - late: the last tenth; grey hairs, nothing lost yet.
 * - exhausted: past the lifespan; cultivation slows by half until death at `deathAge`.
 * - ageless: True Eternity, the years no longer count.
 */
export type LifeStage = 'healthy' | 'late' | 'exhausted' | 'ageless';

export interface LifeStatus {
  stage: LifeStage;
  age: number;
  lifespan: number;
  /** Years until the lifespan runs out (0 once past it). */
  untilExhausted: number;
  /** Years until this life ends of age. */
  untilDeath: number;
  deathAge: number;
}

export function lifeStatus(state: GameState, mods: ModifierTotals): LifeStatus {
  const age = Math.max(0, state.player.ageYears);
  const lifespan = effectiveLifespan(state, mods);
  const death = deathAge(state, mods);
  const stage: LifeStage = ageless(state) ? 'ageless' : age >= lifespan ? 'exhausted' : age >= lifespan * 0.9 ? 'late' : 'healthy';
  return {
    stage,
    age,
    lifespan,
    untilExhausted: Math.max(0, lifespan - age),
    untilDeath: Math.max(0, death - age),
    deathAge: death,
  };
}

/**
 * What a burn would do now: shown before you confirm it, and exactly what burnLife then takes.
 * Every number is of the life as you have it, lifespan bonuses and all.
 */
export interface BurnPreview {
  /** Years it takes from this life. */
  years: number;
  /** Years left before the lifespan runs out, now and afterwards. */
  leftNow: number;
  leftAfter: number;
  /** The share of this life burned, now and afterwards (0 to 1). */
  burnedNow: number;
  burnedAfter: number;
  /** The share pricing the next burn afterwards (burnPriceShare). */
  priceAfter: number;
  /** What the same burn would cost next time, having made this one. */
  yearsNext: number;
  /** What it gives, and for how long (real seconds). */
  modifiers: Modifier[];
  durationSec: number;
}

/** The share that prices the next burn: what has been burned, eased by half at each major realm since. */
export function burnPriceShare(state: GameState): number {
  return Math.max(0, Math.min(1, state.player.burnPrice ?? state.player.lifeBurned ?? 0));
}

/** At a major breakthrough the price of burning eases by half; the years burned stay gone. */
export function easeBurnPrice(state: GameState): void {
  state.player.burnPrice = burnPriceShare(state) / 2;
}

/** The share of the whole life that `years` are, and so what burning them adds to player.lifeBurned. */
function shareOfLife(state: GameState, mods: ModifierTotals, years: number): number {
  const whole = wholeLifespan(state, mods);
  return whole > 0 ? years / whole : 1;
}

export function burnPreview(state: GameState, mods: ModifierTotals, id: string): BurnPreview | null {
  const def = LIFE_BURN_BY_ID[id];
  if (!def) return null;
  const burnedNow = state.player.lifeBurned ?? 0;
  const priceNow = burnPriceShare(state);
  const years = burnYears(def, state.player.realm, priceNow);
  const share = shareOfLife(state, mods, years);
  const burnedAfter = Math.min(1, burnedNow + share);
  const leftNow = yearsLeft(state, mods);
  return { years, leftNow, leftAfter: leftNow - years, burnedNow, burnedAfter, priceAfter: Math.min(1, priceNow + share), yearsNext: burnYears(def, state.player.realm, Math.min(1, priceNow + share)), modifiers: def.buff.modifiers, durationSec: def.buff.durationSec };
}

/** Why this burn cannot be made now, or null. */
export function burnBlocker(state: GameState, mods: ModifierTotals, id: string): string | null {
  const pv = burnPreview(state, mods, id);
  if (!pv) return 'No such burning.';
  if (!state.created || state.legacy.ending) return 'There is no life to burn.';
  if (ageless(state)) return 'Your years have stopped counting. There are none to burn.';
  if (pv.leftAfter < BURN_FLOOR_YEARS) return `It would leave you fewer than ${BURN_FLOOR_YEARS} years.`;
  return null;
}

/** Burn years of this life for a burst of power. The years are gone for good; the burst refreshes, it does not stack. */
export function burnLife(g: GameContext, id: string): boolean {
  const s = g.state;
  if (burnBlocker(s, g.mods(), id)) return false;
  const def = LIFE_BURN_BY_ID[id];
  const pv = burnPreview(s, g.mods(), id)!;
  const years = pv.years;
  // The years are taken from the life as you have it, as a share of the whole of it (review F37: a
  // lifespan bonus must not make them cost more than was shown).
  s.player.lifeBurned = pv.burnedAfter;
  s.player.burnPrice = pv.priceAfter;
  s.buffs = s.buffs.filter((b) => b.id !== `lifeBurn_${def.id}`);
  s.buffs.push({ id: `lifeBurn_${def.id}`, name: def.buff.name, kind: 'pill', modifiers: def.buff.modifiers, remainingSec: def.buff.durationSec });
  addStat(s, 'yearsBurned', years);
  g.log(`🔥 You burn ${years} years of your life: ${def.buff.name}.`, 'warning');
  g.invalidate();
  return true;
}

// ── Years as a price (docs/LIFESPAN-CURRENCY-PLAN.md) ────────────────────────────────────────────

/** The years a price of `base` scaling years costs now: as a burn's, dearer for every life burned. */
export function yearsPrice(state: GameState, base: number): number {
  return burnYears({ ...ESSENCE_DRAW, years: base }, state.player.realm, burnPriceShare(state));
}

/** Why this many years cannot be paid now, or null. */
export function yearsBlocker(state: GameState, mods: ModifierTotals, years: number): string | null {
  if (!state.created || state.legacy.ending) return 'There is no life to pay with.';
  if (ageless(state)) return 'Your years have stopped counting. There are none to give.';
  if (yearsLeft(state, mods) - years < BURN_FLOOR_YEARS) return `It would leave you fewer than ${BURN_FLOOR_YEARS} years.`;
  return null;
}

/** Pay years from this life: a share of the whole, gone for good, and later burns dearer for it. */
export function spendYears(g: GameContext, years: number): void {
  const s = g.state;
  const share = shareOfLife(s, g.mods(), years);
  s.player.lifeBurned = Math.min(1, (s.player.lifeBurned ?? 0) + share);
  s.player.burnPrice = Math.min(1, burnPriceShare(s) + share);
  addStat(s, 'yearsBurned', years);
  g.invalidate();
}

/** Draw life essence: years for ESSENCE_PER_DRAW Life Essence. */
export function drawEssence(g: GameContext): boolean {
  const s = g.state;
  const years = yearsPrice(s, ESSENCE_DRAW.years);
  if (yearsBlocker(s, g.mods(), years)) return false;
  spendYears(g, years);
  addItem(s, ESSENCE_ITEM, ESSENCE_PER_DRAW);
  g.log(`🩸 You draw ${years} years out of your body and press them into ${ESSENCE_PER_DRAW} Life Essence.`, 'warning');
  return true;
}

// ── The Hourglass of Borrowed Years (data/lifespan.ts) ──────────────────────────────────────────

export const HOURGLASS_BUFF_ID = 'hourglassBorrowed';

/** What turning the hourglass would do now: shown before you turn it, and exactly what the turn pays. */
export interface HourglassPreview {
  /** Years it takes from this life. */
  years: number;
  /** Cultivation more, in percent, for how long (real seconds). */
  pct: number;
  durationSec: number;
  /** The level it reaches with this turn. */
  level: number;
  /** The fewest years it will leave you. */
  floorYears: number;
}

export function hourglassHeld(state: GameState): boolean {
  return itemCount(state, HOURGLASS_ITEM) > 0;
}

export function hourglassPreview(state: GameState): HourglassPreview {
  const level = Math.min(HOURGLASS_MAX_LEVEL, (state.treasures.hourglassLevel ?? 0) + 1);
  return { years: hourglassYears(state.player.realm, state.player.lifeBurned ?? 0), pct: hourglassPct(level), durationSec: HOURGLASS_DURATION_SEC, level, floorYears: 0 };
}

/** The years it will never take you below: a tenth of your lifespan, and never fewer than the burns' floor. */
export function hourglassFloor(state: GameState, mods: ModifierTotals): number {
  return Math.max(BURN_FLOOR_YEARS, Math.ceil(effectiveLifespan(state, mods) * HOURGLASS_SAFE_SHARE));
}

/** Why the hourglass cannot be turned now, or null. `away` is true while time away is being caught up. */
export function hourglassBlocker(state: GameState, mods: ModifierTotals, away = false): string | null {
  if (!hourglassHeld(state)) return 'You do not hold the Hourglass of Borrowed Years.';
  if (away) return 'It is only ever turned by your own hand, never while you are away.';
  if (!state.created || state.legacy.ending) return 'There is no life to borrow from.';
  if (ageless(state)) return 'Your years have stopped counting. There are none to borrow.';
  const floor = hourglassFloor(state, mods);
  const cost = hourglassPreview(state).years;
  if (yearsLeft(state, mods) - cost < floor) return `It will not turn if it leaves you fewer than ${floor} years (a tenth of your lifespan).`;
  return null;
}

/** Turn the hourglass: take its years, grant its boost, and let it grow a level. By hand only. */
export function turnHourglass(g: GameContext): boolean {
  const s = g.state;
  if (hourglassBlocker(s, g.mods(), g.catchingUp?.() ?? false)) return false;
  const pv = hourglassPreview(s);
  s.player.lifeBurned = Math.min(1, (s.player.lifeBurned ?? 0) + shareOfLife(s, g.mods(), pv.years));
  s.treasures.hourglassLevel = pv.level;
  s.buffs = s.buffs.filter((b) => b.id !== HOURGLASS_BUFF_ID);
  s.buffs.push({ id: HOURGLASS_BUFF_ID, name: 'Borrowed Years', kind: 'pill', modifiers: [{ key: 'cultivationMorePct', value: pv.pct }], remainingSec: pv.durationSec });
  addStat(s, 'yearsBurned', pv.years);
  g.log(`⏳ You turn the Hourglass of Borrowed Years and give up ${pv.years} years: +${pv.pct}% cultivation for two hours. It stirs, and grows (level ${pv.level} of ${HOURGLASS_MAX_LEVEL}).`, 'warning');
  g.invalidate();
  return true;
}

/** This life's story, as it is kept when the life ends (PastLife.story). */
// Here, not in systems/story.ts: that one reaches the page unlocks, which reach back to this file.
export function lifeStory(state: GameState): LifeStory {
  const st = state.story;
  const passed = new Set(st.passed);
  return {
    origin: st.origin,
    world: st.world,
    choices: { ...st.choices },
    told: st.seen.filter((id) => STORY_BEAT_BY_ID[id] && STORY_BEAT_BY_ID[id].mark !== 'chronicle' && !passed.has(id)).length,
    passed: st.passed.length,
    // Enough to read that life's scenes again as they were (the story rework, save 165).
    seen: [...st.seen],
    passedIds: [...st.passed],
    at: { ...(st.at ?? {}) },
    earned: { ...(st.earned ?? {}) },
    played: { ...st.played },
  };
}

/** The art cast most often, or null for none. */
function mostCast(casts: Record<string, number> | undefined): string | null {
  let best: string | null = null;
  for (const [id, n] of Object.entries(casts ?? {})) if (!best || n > (casts![best] ?? 0)) best = id;
  return best;
}
