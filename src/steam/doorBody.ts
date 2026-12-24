// The player's own body in the Steam world: the Body Road, the body's rank, the bodies forged beside it, how it is tempered, its
// stances and inheritances, and its blood. The website's Physiques page (ui/pages/PhysiquePage.tsx, BodyRoad.tsx, TemperFood.tsx),
// as pages. The first says where they stand and the one next step; all the rest is a press deeper. Every cost, chance and refusal is
// the engine's (engine/systems/bodyRoad.ts, physique.ts, ascent.ts), and every press is that page's button.
//
// A press that spends or cannot be undone names what it was offered for ("face:3:1" is the trial into the third realm, once tried;
// "treat:<pill>:4" a pill taken when four were held), so one pressed a second time, on a page already old, does nothing.
import { BODY_METHOD_BY, PATH_METHOD_OFF_PATH, PATH_METHODS } from '../data/bodyMethods';
import {
  BLEND_MAX, BLEND_SHARE, BLOODLINE_BY_ID, BLOODLINE_FAMILIES, BLOODLINE_REALM, BLOODLINES, BODY_REALMS, BODY_STAGE_NAMES, BODY_STAGES, bodyRealmDef, FOUND_COST, FOUND_PURITY, FOUND_REALM, INHERITANCES,
  inheritanceSlots, MASTERY_NAMES, MASTERY_XP, MIGHT_REALM, PURITY_GAIN, PURITY_MAX, PURITY_STEP_NAMES, PURITY_STEPS, STANCE_BY_ID, STANCE_REALM, STANCES, TRIAL_PILL_SHARE, TRIAL_PILLS_MAX, type TrialKind,
} from '../data/bodyRoad';
import { MONSTERS, PATHS } from '../data/combat';
import { ITEMS } from '../data/items';
import { compareItems, itemName } from '../data/itemNames';
import { HEAVEN_RANK, isHeavenJealous, PHYSIQUE_RANKS, RANKED_BY_ID, rankDef, TOP_RANK } from '../data/physiqueRanks';
import {
  ACQUIRED_BY_ID, ALL_PHYSIQUES, awakeningChance, FUSE_GRADE, FUSED_BODIES, FUSED_BY_ID, gradeRealm, LAID_DOWN_START, PHYSIQUE_STAGE_NAMES, PHYSIQUE_TOP, ROOT_AWAKENINGS, SPEC_MAX, SPEC_STEP,
  STAGE_BONUS_FRACTION, TEMPER_MIN_HP_PCT, TEMPER_SESSION_SEC,
} from '../data/physiques';
import { realmTitle } from '../data/realms';
import { SECRET_BODIES, SECRET_BODY_BY_ID } from '../data/secretBodies';
import { SKILL_ACTIONS } from '../data/skills';
import type { Modifier } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount, theName } from '../engine/numText';
import type { GameState } from '../engine/state';
import { playerStats } from '../engine/stats';
import { ascentPreview, ascentTarget, catchingUp, CORE_BODY, currentBody, fitsYou, nextRankChoices, OUTGROWN_KEEPS, outgrownModifierSource, requirementText } from '../engine/systems/ascent';
import { AUTO_BUFFS_MAX, autoBuffOf, autoBuffStatus, autoBuffWhen, keptUp } from '../engine/systems/autoBuffs';
import {
  awakenBlocker, awakenCost, bathBlocker, blendBlocker, blendChoices, bloodlineChoices, bloodlineDef, bloodlineFound, bloodPurity, findProgress, forecastOf, foundBlocker, foundedName, foundingStance, healRate, masteryXp,
  nextRoadRealm, practisedInheritances, purityStep, rareStatus, retraining, ROAD_BODY, roadOpen, roadRealmDef, roadSessionCost, roadSessionsCovered, roadStageTarget, spendable, stanceBlocker, stanceLevel, stanceModifiers,
  stancesOpen, stanceStrength, traitBloodline, trialBlocker, trialPillChoices, trialSetup, trialStones,
} from '../engine/systems/bodyRoad';
import { usableSources } from '../engine/systems/codex';
import { atUnity } from '../engine/systems/daoAbilities';
import { bloodlineHeirs, bloodlineOrigin, stanceSwitchLine } from '../engine/systems/foundationsBodySoulBeast';
import { haveForCost, itemCount } from '../engine/systems/inventory';
import { effectiveLuck } from '../engine/systems/luck';
import {
  affinity, affinityNote, beginBlocker, bodyOf, canTemper, expectedTries, fuseBlocker, fuseChanges, fusedGradeOf, fusedModifierSource, fusePreview, isFusedFocus, knowsMethod, NEXT_IN_ORDER, progressOf, progressPerSession,
  progressTarget, sessionCost, sessionsCovered, slotCount, slotsUsed, specPreview, trialPreview,
} from '../engine/systems/physique';
import { bodyOutlook } from '../engine/systems/roadOutlook';
import { deedProgress, earnedSecretBodies, isFallen } from '../engine/systems/secretBodies';
import { skillLevel } from '../engine/systems/skills';
import { bodyMethodModifiersFor, knownBodyMethods, methodName } from '../engine/systems/soul';
import { isUnlocked } from '../engine/systems/tutorial';
import { about, describeModifier, duration, pct } from '../ui/format';
import { methodSource, modifierChange } from '../ui/MethodSource';
import { chancePct } from '../ui/oddsText';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

/** Pages of long words, a few at a time. */
const FEW = 4;
const KIND_WORDS: Record<TrialKind, string> = { crushing: 'a few crushing blows', hail: 'a hail of lighter blows', grind: 'a long grind' };

const back = (id: string): Button => button(id, 'Back');
const stop = (t: string): string => (/[.!?]$/.test(t) ? t : `${t}.`);
const gives = (mods: Modifier[]): string => mods.map((m) => describeModifier(m.key, m.value)).join(', ');
const times = (n: number, one: string, many = `${one}s`): string => `${amount(n)} ${n === 1 ? one : many}`;
const cost = (s: GameState, all: { itemId: string; qty: number }[]): string => all.map((c) => `${amount(c.qty)} ${itemName(c.itemId)} (you have ${amount(haveForCost(s, c.itemId))})`).join(', ');
const closed = (s: GameState): string => (isUnlocked(s, 'physique') ? '' : `${UNLOCK_BY_KEY.physique.requirement} before your body is yours to temper.`);
const tempering = (s: GameState, id: string): boolean => s.action?.type === 'temper' && s.physique.focus === id;
const resting = (s: GameState): boolean => s.action?.type === 'temper' && !!s.action.resting;
const bloodShown = (s: GameState): boolean => roadOpen(s) && (s.bodyRoad.realm >= 4 || !!traitBloodline(s) || !!s.legacy.bodyRoad?.bloodline);
const stancesShown = (s: GameState): boolean => roadOpen(s) && s.bodyRoad.realm >= STANCE_REALM - 1;
const heirsShown = (s: GameState): boolean => roadOpen(s) && (s.bodyRoad.realm >= 1 || !!s.legacy.bodyRoad?.inheritances.length);
const secretsShown = (s: GameState): boolean => s.legacy.lives > 0 || earnedSecretBodies(s).length > 0;
const carries = (s: GameState, id: string): boolean => !!bodyOf(s, id) || isFusedFocus(s, id);
const bodyName = (id: string): string => (id === CORE_BODY ? 'your own body' : id === ROAD_BODY ? 'the Body Road' : `the ${(ACQUIRED_BY_ID[id] ?? FUSED_BY_ID[id])?.name ?? 'body'}`);
/** What a failed trial of rank or grade leaves behind, in the website's words. */
const backlash = (s: GameState): string => (atUnity(s, 'strength') ? 'The Unbroken Vessel: it leaves no injury.' : 'It leaves Tempering Backlash for 30 minutes.');

/** The part of a long list on this page, and the way to the next. */
function part<T>(all: T[], n: number, id: string, long = LONG): { shown: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / long) - 1);
  const page = Math.min(Math.max(0, Math.floor(n) || 0), last);
  return { shown: all.slice(page * long, (page + 1) * long), more: last ? [button(`${id}:${page === last ? 0 : page + 1}`, page === last ? 'Back to the first' : `More (${page + 1} of ${last + 1})`)] : [] };
}

/** Temper it, or stop, and why it cannot be tempered now. */
function temperButton(g: Game, id: string, label: string): Button {
  if (tempering(g.state, id)) return button(`stop:${id}`, 'Stop tempering', resting(g.state) ? 'Resting to recover, then it goes on by itself.' : '');
  const check = canTemper(g, id);
  return button(`temper:${id}`, label, check.ok ? '' : stop(check.reason ?? ''), check.ok);
}

/** Where the nearest one of a thing they are short of is, if it can be reached at all. */
function nearest(s: GameState, itemId: string): string {
  const src = usableSources(s, itemId).find((x) => x.ok && x.page);
  return src ? `Nearest ${itemName(itemId)}: ${src.text}${src.chance ? ' (not certain)' : ''}.` : '';
}

// ── The first page: where they stand, and the one next step ─────────────────────────────────────

interface Step { say: string; press: Button | null }

/** The next step on the road, or null when the road has nothing to ask of them yet. `open`: it can be done now. */
function roadStep(g: Game): (Step & { open: boolean }) | null {
  const s = g.state;
  const r = s.bodyRoad;
  const next = roadOpen(s) ? nextRoadRealm(s) : null;
  if (!next?.open || s.player.realm < next.qiRealm) return null;
  if (r.stage >= BODY_STAGES) {
    const why = trialBlocker(s);
    return { say: why ? `The trial into ${next.name} waits. ${stop(why)}` : `Your body is ready for the trial into ${next.name}.`, press: button('trial', `The trial into ${next.name}`), open: !why };
  }
  const at = `${next.name}, ${BODY_STAGE_NAMES[r.stage].toLowerCase()}`;
  if (next.bath && !r.bath) {
    const why = bathBlocker(s);
    return { say: `${at}: it starts in a medicinal bath.${why ? ` ${stop(why)}` : ''}`, press: why ? button('supplies', 'What the road asks for') : bathButton(s), open: !why };
  }
  const check = canTemper(g, ROAD_BODY);
  if (!check.ok) return { say: `${at}. ${stop(check.reason ?? '')}`, press: button('supplies', 'What the road asks for'), open: false };
  return { say: `Next: ${at}.`, press: temperButton(g, ROAD_BODY, `Temper your ${next.part}`), open: true };
}

/** The next step of the body's own climb through the ranks. */
function rankStep(g: Game): (Step & { open: boolean }) | null {
  const s = g.state;
  const rank = currentBody(s).rank;
  if (rank >= TOP_RANK) return null;
  const next = rankDef(rank + 1);
  if (!ascentTarget(s)) return { say: `Your own body can rise to the ${next.name} rank. Choose what it is to become.`, press: button('choices', 'Choose what your body becomes'), open: true };
  if (s.physique.ascent.progress < progressTarget(s, CORE_BODY)) return { say: `Your own body is on its way to the ${next.name} rank.`, press: temperButton(g, CORE_BODY, 'Temper your own body'), open: true };
  const p = ascentPreview(g);
  return { say: `Your own body is ready for the ${next.name} rank.${p.reason ? ` ${stop(p.reason)}` : ''}`, press: button('rising', `The trial into the ${next.name} rank`), open: p.ready };
}

function nextStep(g: Game): Step {
  const s = g.state;
  const r = s.bodyRoad;
  if (r.trial) return { say: 'A trial of the Body Road is under way.', press: runButton(s) };
  const now = s.action?.type === 'temper' ? s.physique.focus : null;
  if (now) {
    const how = resting(s) ? 'You are resting, then the tempering goes on.' : `You are tempering ${bodyName(now)}.`;
    return { say: `${how}${now === ROAD_BODY ? ` ${outlook(g)}` : ''}`, press: temperButton(g, now, '') };
  }
  const road = roadStep(g);
  const rank = rankStep(g);
  if (r.injurySec > 0 && r.stage >= BODY_STAGES && !rank?.open) return { say: 'The next trial waits until you have healed.', press: button('injury', 'Your injury') };
  if (road?.open) return road;
  if (rank?.open) return rank;
  return road ?? rank ?? { say: 'There is nothing your body waits for.', press: null };
}

/** What the road's sessions lead to and what stops them first, as the website's own line says it. */
function outlook(g: Game): string {
  const o = bodyOutlook(g);
  if (!o) return '';
  const next = o.next.sec === null ? '' : o.next.sec > 0 ? `Next: ${o.next.what} in ${about(o.next.sec)}. ` : '';
  return `${next}${o.stop ? `Stops first: ${o.stop}.` : 'Nothing runs out before then.'}`;
}

function injuryNote(s: GameState): string[] {
  if (s.bodyRoad.injurySec <= 0) return [];
  return [`Injured by the trial: it heals in about ${duration(s.bodyRoad.injurySec / healRate(s))}${s.action ? ', faster resting with nothing under way' : ', resting'}.`];
}

export function bodyHome(g: Game): Page {
  const s = g.state;
  const why = closed(s);
  if (why) return { title: 'Your body', sub: '', text: [], notes: [why], buttons: [] };
  const body = currentBody(s);
  const road = roadOpen(s);
  const here = roadRealmDef(s);
  const step = nextStep(g);
  const doors = [
    ...(road ? [button('road', 'The Body Road', nextRoadRealm(s)?.open ? bodyOutlook(g)?.training ?? '' : '')] : []),
    button('rank', 'Your own body', `${rankDef(body.rank).name} rank`),
    button('forged:0', 'Bodies you forge', `${slotsUsed(s)} of ${times(slotCount(s), 'slot')} used`),
    button('ways', 'How you temper'),
    ...(stancesShown(s) || heirsShown(s) ? [button('arts', stancesShown(s) ? 'Stances and inheritances' : 'Inheritances')] : []),
    ...(bloodShown(s) ? [button('blood', 'Your bloodline')] : []),
  ];
  return {
    title: 'Your body', sub: road ? (here ? here.name : 'The Body Road is not yet begun') : `Rank ${body.rank} of ${TOP_RANK}`,
    text: [`Your body is the ${body.name}, of the ${rankDef(body.rank).name} rank.`],
    notes: [step.say, ...injuryNote(s)].map(plain).filter(Boolean),
    buttons: [...(step.press ? [step.press] : []), ...doors.filter((d) => d.id !== step.press?.id)],
  };
}

// ── The Body Road ───────────────────────────────────────────────────────────────────────────────

const runButton = (s: GameState): Button => button(`run:${s.bodyRoad.trial?.realm ?? 0}:${s.bodyRoad.trial?.index ?? 0}`, 'Let the trial run', 'An automatic guard stands the rest of it.');
function bathButton(s: GameState): Button {
  const bath = nextRoadRealm(s)?.bath ?? '';
  const why = bathBlocker(s);
  return button(`bath:${s.bodyRoad.realm + 1}:${s.bodyRoad.stage}`, `Take the ${itemName(bath)}`, why ? stop(why) : `You have ${amount(haveForCost(s, bath))}. It lasts the whole stage.`, !why);
}

function roadPage(g: Game): Page {
  const s = g.state;
  const r = s.bodyRoad;
  const here = roadRealmDef(s);
  const next = nextRoadRealm(s);
  const deeper = [...(here ? [button('has:0', 'What your body has')] : []), ...(r.last && !r.trial ? [button('last', 'Your last trial')] : []), ...(r.injurySec > 0 ? [button('injury', 'Your injury')] : []), back('home')];
  const page = { title: 'The Body Road', sub: here ? here.name : 'Not yet begun' };
  if (!next) return { ...page, text: ['Your body has walked the whole road.'], notes: [], buttons: deeper };
  if (!next.open) return { ...page, text: [], notes: [`Next is ${next.name}, from ${realmTitle(next.qiRealm)}. It opens in a later update.`], buttons: deeper };
  const short = s.player.realm < next.qiRealm;
  const atTrial = r.stage >= BODY_STAGES;
  return {
    ...page,
    text: [`Toward ${next.name}: ${next.effect}`],
    notes: [
      ...(short ? [`Your ${next.part} cannot take this tempering until ${realmTitle(next.qiRealm)}.`] : []),
      ...(!short && !atTrial ? [`${BODY_STAGE_NAMES[r.stage]} of ${BODY_STAGES}: ${r.progress.toFixed(1)} of ${amount(roadStageTarget(s))}. ${outlook(g)}`] : []),
      ...(atTrial ? [`All ${BODY_STAGES} stages are tempered. The trial waits.`] : []),
      ...(!short && !atTrial && next.bath && r.bath ? [`The ${itemName(next.bath)} is soaking in for this stage.`] : []),
      ...(retraining(s) ? ['A past life reached this realm: its stages retrain on half the tempering.'] : []),
      ...rareNote(s),
      ...injuryNote(s),
    ].map(plain),
    buttons: [
      ...(r.trial ? [runButton(s)] : atTrial ? [button('trial', `The trial into ${next.name}`)] : []),
      ...(!short && !atTrial ? [...(next.bath && !r.bath ? [bathButton(s)] : []), temperButton(g, ROAD_BODY, `Temper your ${next.part}`), button('supplies', 'What the road asks for')] : []),
      ...deeper,
    ],
  };
}

function rareNote(s: GameState): string[] {
  const rare = rareStatus(s);
  if (!rare) return [];
  const name = theName(itemName(rare.itemId));
  if (rare.absorbed) return [`${plain(name).replace(/^the /, 'The ')} is in your body for this life.`];
  if (rare.have) return [`You hold ${name}. It is absorbed when you face the trial.`];
  return [`The trial needs ${name}, won from ${theName(MONSTERS[rare.holder]?.name ?? 'king that holds it')}. Never sold: it leaves it once a life.`];
}

/** How a bath is brewed. */
function bathNote(s: GameState, bath: string): string[] {
  const recipe = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.outputs.some((o) => o.itemId === bath));
  if (!recipe) return [];
  return [`The ${itemName(bath)} is brewed at alchemy level ${recipe.level} (yours is ${skillLevel(s, 'alchemy')})${recipe.realmReq ? `, from ${realmTitle(recipe.realmReq)}` : ''}: ${cost(s, recipe.inputs)}.`];
}

function suppliesPage(g: Game): Page {
  const s = g.state;
  const r = s.bodyRoad;
  const next = nextRoadRealm(s);
  if (!next?.open || r.stage >= BODY_STAGES) return roadPage(g);
  const spends = roadSessionCost(s);
  const sessions = Math.ceil(Math.max(0, roadStageTarget(s) - r.progress) / progressPerSession(g));
  const covered = roadSessionsCovered(s);
  const first = [...spends].sort((a, b) => Math.floor(spendable(s, a.itemId) / a.qty) - Math.floor(spendable(s, b.itemId) / b.qty))[0];
  // The bath the next realm asks for is said in a realm's last stage, before it is needed.
  const after = r.stage >= BODY_STAGES - 1 ? bodyRealmDef(next.realm + 1) : null;
  return {
    title: 'What the road asks for', sub: `${next.name}, ${BODY_STAGE_NAMES[r.stage].toLowerCase()}`, text: [],
    notes: [
      `Each session of ${TEMPER_SESSION_SEC} seconds spends ${cost(s, spends)}.`,
      covered < sessions ? `You have enough for ${amount(covered)} of the ${times(sessions, 'session')} left in this stage.` : `You have enough for all ${times(sessions, 'session')} left in this stage.`,
      ...(covered < sessions && first ? [nearest(s, first.itemId)] : []),
      ...(next.bath ? (r.bath ? [`The ${itemName(next.bath)} is soaking in for this stage.`] : bathNote(s, next.bath)) : ['Skin Tempering needs no bath. From Flesh Tempering on, every stage does.']),
      ...(after?.open && after.bath && haveForCost(s, after.bath) < BODY_STAGES ? [`Ahead: each stage of ${after.name} needs a ${itemName(after.bath)}.`] : []),
      'A session never spends what you keep back.',
    ].map(plain).filter(Boolean),
    buttons: [...spends.map((m) => button(`reserve:${m.itemId}`, `Keep back ${itemName(m.itemId)}`, r.keep[m.itemId] ? `Keeping ${amount(r.keep[m.itemId])}` : 'Keeping none')), back('road')],
  };
}

/** How many to keep back: none, or a share of what they hold. */
function reservePage(g: Game, itemId: string): Page {
  const s = g.state;
  if (!roadSessionCost(s).some((m) => m.itemId === itemId)) return suppliesPage(g);
  const held = haveForCost(s, itemId);
  const now = s.bodyRoad.keep[itemId] ?? 0;
  const choices = [...new Set([0, Math.floor(held / 4), Math.floor(held / 2), held])].filter((n) => n !== now);
  return {
    title: `Keep back ${itemName(itemId)}`, sub: now ? `Keeping ${amount(now)}` : 'Keeping none', text: ['A session never spends what you keep, so it stays for other uses.'], notes: [`You have ${amount(held)}.`],
    buttons: [...choices.map((n) => button(`keep:${n}:${itemId}`, n === 0 ? 'Keep none' : n === held ? `Keep all ${amount(n)}` : `Keep ${amount(n)}`)), back('supplies')],
  };
}

function hasPage(g: Game, n: number): Page {
  const s = g.state;
  const { shown, more } = part(BODY_REALMS.filter((d) => d.realm <= s.bodyRoad.realm).reverse(), n, 'has', FEW);
  const might = playerStats(s, g.mods()).might;
  return {
    title: 'What your body has', sub: roadRealmDef(s)?.name ?? '', text: [],
    notes: [
      ...shown.map((d) => `${d.name}: ${d.effect}`),
      ...(s.bodyRoad.realm >= MIGHT_REALM && might ? [`Body Might ${amount(might)}, added to your Attack once${s.player.activePath === 'quan' ? ', doubled on the fist path' : ''}.`] : []),
    ].map(plain),
    buttons: [...more, back('road')],
  };
}

function trialPage(g: Game): Page {
  const s = g.state;
  const r = s.bodyRoad;
  const next = nextRoadRealm(s);
  const setup = next?.open && r.stage >= BODY_STAGES ? trialSetup(g) : null;
  if (!next?.trial || !setup) return roadPage(g);
  if (r.trial) return { title: next.trial.name, sub: `Into ${next.name}`, text: [next.trial.line], notes: ['A trial is under way.'], buttons: [runButton(s), back('road')] };
  const why = trialBlocker(s);
  const suited = STANCES.find((x) => x.suits === next.trial?.kind);
  const bring = r.trialPill && r.trialPills ? `You bring ${times(r.trialPills, itemName(r.trialPill))}.` : 'You bring no pills.';
  return {
    title: next.trial.name, sub: `Into ${next.name}: ${chancePct(forecastOf(setup))}`, text: [next.trial.line],
    notes: [
      `${setup.base.length} impacts, ${KIND_WORDS[next.trial.kind]}, rising in force. An automatic guard stands it for you, and the chance is how often it survives with what you bring.`,
      `Each attempt spends ${amount(trialStones(next.realm))} spirit stones, kept or not. Only the pills you take are spent.${next.rare && !r.absorbed ? ` ${rareNote(s)[0] ?? ''}` : ''}`,
      `Failure keeps every stage, the bath and the rare material. It leaves an injury of about ${next.injuryMin} minutes, and that has to heal first.`,
      ...(stancesOpen(s) && suited ? [`${suited.name} suits this trial. ${r.stance ? `You stand in ${STANCE_BY_ID[r.stance].name}.` : 'You hold no stance.'}`] : []),
      ...(setup.turns.length ? [`Turning every impact: ${setup.turns.map((t) => `${t.label} ${Math.round(t.share * 100)}%`).join(', ')}.`] : []),
      ...(setup.giftSources.length ? [`Helping you: ${setup.giftSources.join('; ')}.`] : []),
      ...injuryNote(s),
    ].map(plain),
    buttons: [
      button(`face:${next.realm}:${r.attempts}`, 'Face the trial', why ? stop(why) : '', !why),
      button('pills', 'What you bring', bring),
      ...(r.injurySec > 0 ? [button('injury', 'Your injury')] : []),
      ...(stancesOpen(s) ? [button('arts', 'Your stances')] : []),
      back('road'),
    ],
  };
}

function pillsPage(g: Game): Page {
  const s = g.state;
  const r = s.bodyRoad;
  const all = trialPillChoices(s);
  return {
    title: 'What you bring', sub: r.trialPill && r.trialPills ? times(r.trialPills, itemName(r.trialPill)) : 'No pills', text: ['A healing pill gives back a share of your vitality in the middle of the trial.'],
    notes: all.length ? [] : ['You hold no healing pills.'],
    buttons: [
      ...all.flatMap((id) => Array.from({ length: TRIAL_PILLS_MAX }, (_, i) => i + 1).filter((n) => r.trialPill !== id || r.trialPills !== n).map((n) => button(`bring:${n}:${id}`, `Bring ${times(n, itemName(id))}`, `${Math.round(TRIAL_PILL_SHARE[id] * 100)}% vitality each. You have ${amount(haveForCost(s, id))}.`))).slice(0, LONG),
      ...(r.trialPill ? [button('bring:0', 'Bring none')] : []),
      back('trial'),
    ],
  };
}

function lastPage(g: Game): Page {
  const last = g.state.bodyRoad.last;
  if (!last) return roadPage(g);
  return { title: last.won ? 'The trial: passed' : 'The trial: broken', sub: bodyRealmDef(last.realm)?.name ?? '', text: last.lines.slice(0, 1).map(plain), notes: last.lines.slice(1).map(plain), buttons: [...(last.won || g.state.bodyRoad.injurySec <= 0 ? [] : [button('injury', 'Your injury')]), back('road')] };
}

function injuryPage(g: Game): Page {
  const s = g.state;
  if (s.bodyRoad.injurySec <= 0) return bodyHome(g);
  return {
    title: 'Your injury', sub: '', text: injuryNote(s), notes: ['Until then your Max vitality is lower, tempering is slower, and the trial waits.'],
    buttons: [...trialPillChoices(s).map((id) => button(`treat:${haveForCost(s, id)}:${id}`, `Treat it with a ${itemName(id)}`, `You have ${amount(haveForCost(s, id))}.`)), back('home')],
  };
}

// ── Your own body and its rank ──────────────────────────────────────────────────────────────────

function rankPage(g: Game): Page {
  const s = g.state;
  const body = currentBody(s);
  const target = ascentTarget(s);
  const next = body.rank < TOP_RANK ? rankDef(body.rank + 1) : null;
  const goal = progressTarget(s, CORE_BODY);
  const done = s.physique.ascent.progress;
  const fallen = isFallen(s) && Object.hasOwn(SECRET_BODY_BY_ID, body.id) ? SECRET_BODY_BY_ID[body.id].fallen : undefined;
  return {
    title: body.name, sub: `Rank ${body.rank} of ${TOP_RANK}: ${rankDef(body.rank).name}`, text: [plain(body.description)],
    notes: [
      body.modifiers.length ? `${gives(body.modifiers)}.` : 'No bonus at all: a body as heaven makes most of them.',
      ...(body.price ? [`The price: ${body.price} It goes with this body when you climb past the Heaven rank.`] : []),
      ...(fallen ? [`Fallen: ${fallen.description}`] : []),
      ...(next ? [target ? `On its way to the ${target.name}: ${done.toFixed(1)} of ${amount(goal)} tempered.${leftNote(g, CORE_BODY)}` : `It can rise to the ${next.name} rank. Choose what it is to become.`] : ['Your body has reached the last rank there is.']),
      ...(next && catchingUp(s) ? ['Your realm is already past this rank, so your body only catches up: a quarter of the tempering, no materials, and a trial that cannot fail.'] : []),
    ].map(plain),
    buttons: [
      ...(next && target ? [done >= goal ? button('rising', `The trial into the ${next.name} rank`) : temperButton(g, CORE_BODY, 'Temper your own body')] : []),
      ...(next ? [button('choices', target ? 'Choose another path for it' : 'Choose what it becomes')] : []),
      button('more', 'More about your body'),
      ...(secretsShown(s) ? [button('secret:0', 'Bodies nobody is born with', `${earnedSecretBodies(s).length} of ${SECRET_BODIES.length} earned`)] : []),
      back('home'),
    ],
  };
}

/** How long tempering still has to run before the trial, and whether the materials cover it. */
function leftNote(g: Game, id: string): string {
  const s = g.state;
  const sessions = Math.ceil(Math.max(0, progressTarget(s, id) - progressOf(s, id)) / progressPerSession(g));
  if (sessions <= 0) return '';
  const covered = sessionsCovered(s, id);
  const time = ` About ${duration(sessions * TEMPER_SESSION_SEC)} of tempering to the trial`;
  return Number.isFinite(covered) ? `${time}, with materials for ${covered < sessions ? `${times(covered, 'session')} of ${amount(sessions)}` : 'all of it'}.` : `${time}.`;
}

function morePage(g: Game): Page {
  const s = g.state;
  const body = currentBody(s);
  const kept = outgrownModifierSource(s);
  const roots = new Set<string>(s.player.root.elements.map((e) => e.element));
  const luck = effectiveLuck(s, g.mods());
  const wakes = body.rank < HEAVEN_RANK ? ROOT_AWAKENINGS.filter((a) => a.requires.every((el) => roots.has(el))) : [];
  return {
    title: 'More about your body', sub: body.name, text: [plain(rankDef(body.rank).trait)],
    notes: [
      ...(isHeavenJealous(body) ? ['Heaven-jealous: one step of the heavens’ disfavour at every tribulation.'] : []),
      ...(kept ? [`Each body you climbed past this life still gives ${Math.round(OUTGROWN_KEEPS * 100)}% of its gift: ${gives(kept.modifiers)}.`] : []),
      ...(s.player.sleepingBody ? ['Something sleeps in your blood. It may wake at death’s door, in a tribulation or at a great breakthrough.'] : []),
      ...(wakes.length ? [`Heaven may yet wake a body in you. Each bolt of a tribulation you survive is a chance of ${wakes.map((a) => `the ${RANKED_BY_ID[a.physiqueId]?.name ?? 'body'} (${pct(awakeningChance(a.chance, luck))})`).join(', or of ')}, straight to the Heaven rank.`] : []),
      'Your own body spends nothing to temper, only time and vitality. The trial asks for its materials.',
      `The ranks: ${PHYSIQUE_RANKS.map((r) => r.name).join(', ')}.`,
    ].map(plain),
    buttons: [back('rank')],
  };
}

function choicesPage(g: Game, n: number): Page {
  const s = g.state;
  const target = ascentTarget(s);
  const all = nextRankChoices(s);
  if (!all.length) return rankPage(g);
  const { shown, more } = part(all, n, 'choices');
  return {
    title: 'What your body becomes', sub: `The ${rankDef(all[0].rank).name} rank`, text: [plain(rankDef(all[0].rank).trait)], notes: target ? [`Chosen: the ${target.name}. What is tempered carries over if you choose another.`] : [],
    buttons: [...shown.map((d) => button(`choice:${d.id}`, d.name, fitsYou(s, d) ? (target?.id === d.id ? 'Chosen' : gives(d.modifiers)) : `Needs ${d.requires.map(requirementText).join(', or ')}.`)), ...more, back('rank')],
  };
}

function choicePage(g: Game, id: string): Page {
  const s = g.state;
  const d = nextRankChoices(s).find((x) => x.id === id);
  if (!d) return choicesPage(g, 0);
  const fits = fitsYou(s, d);
  const chosen = ascentTarget(s)?.id === id;
  return {
    title: d.name, sub: chosen ? 'Chosen' : '', text: [plain(d.description)],
    notes: [`${gives(d.modifiers)}.`, ...(isHeavenJealous(d) ? ['Heaven-jealous: one step of the heavens’ disfavour at every tribulation.'] : []), ...(fits ? [] : [`Needs ${d.requires.map(requirementText).join(', or ')}.`])].map(plain),
    buttons: [...(chosen ? [] : [button(`into:${id}`, 'Rise into this', fits ? '' : 'It does not fit you yet.', fits)]), back('choices')],
  };
}

function risingPage(g: Game): Page {
  const s = g.state;
  const target = ascentTarget(s);
  if (!target || s.physique.ascent.progress < progressTarget(s, CORE_BODY)) return rankPage(g);
  const p = ascentPreview(g);
  return {
    title: `The trial of the ${target.name}`, sub: `Into the ${rankDef(target.rank).name} rank: ${chancePct(p.chance)}`, text: [],
    notes: [
      ...(p.cost.length ? [`It spends, kept or not: ${cost(s, p.cost)}.`] : []),
      `It wants ${realmTitle(p.realmReq)}. Luck and Dao Heart shift the odds.`,
      ...(p.chance < 1 ? [`Failure unravels half the tempering. ${backlash(s)}`] : []),
    ],
    buttons: [button(`rise:${target.rank}:${target.id}`, 'Face the trial', p.reason ? stop(p.reason) : '', p.ready), back('rank')],
  };
}

function secretPage(g: Game, n: number): Page {
  const s = g.state;
  if (!secretsShown(s)) return rankPage(g);
  const earned = earnedSecretBodies(s);
  const { shown, more } = part(SECRET_BODIES, n, 'secret', FEW);
  return {
    title: 'Bodies nobody is born with', sub: `${earned.length} of ${SECRET_BODIES.length} earned`, text: ['Each is earned once, by a deed counted across all your lives. From then on, any new life may be born with it.'],
    notes: shown.map((b) => {
      const d = deedProgress(s, b.id);
      return plain(`${b.name}: ${earned.includes(b.id) ? 'earned' : `${b.deed} ${amount(Math.min(d.have, d.need))} of ${amount(d.need)}.${d.also ? ` Still needs ${d.also}.` : ''}`} ${b.description}${b.fallen ? ` It must be kept: ${b.fallen.when} it falls.` : ''}`);
    }),
    buttons: [...more, back('rank')],
  };
}

// ── Bodies forged beside it ─────────────────────────────────────────────────────────────────────

/** Fusions with at least one half ready, those within reach first. After one is taken, the rest are for a later life. */
function fusions(s: GameState) {
  if (!s.physique.fused && !FUSED_BODIES.some((f) => f.parents.some((p) => (bodyOf(s, p)?.stage ?? 0) >= FUSE_GRADE))) return [];
  return FUSED_BODIES.filter((f) => (s.physique.fused ? f.id !== s.physique.fused : f.parents.some((p) => (bodyOf(s, p)?.stage ?? 0) >= FUSE_GRADE))).sort((a, b) => Number(!!fuseBlocker(s, a.id)) - Number(!!fuseBlocker(s, b.id)));
}

function forgedPage(g: Game, n: number): Page {
  const s = g.state;
  const all = [...(s.physique.fused && Object.hasOwn(FUSED_BY_ID, s.physique.fused) ? [s.physique.fused] : []), ...s.physique.bodies.map((b) => b.id).filter((id) => Object.hasOwn(ACQUIRED_BY_ID, id))];
  const { shown, more } = part(all, n, 'forged');
  const free = slotCount(s) - slotsUsed(s);
  return {
    title: 'Bodies you forge', sub: `${slotsUsed(s)} of ${times(slotCount(s), 'slot')} used`, text: ['More bodies, carried beside your own. You temper one at a time, and each keeps its own progress.'],
    notes: [
      ...(all.length ? [] : ['You carry none yet.']),
      ...(free > 0 && s.physique.laidDown ? [`The next body you begin starts at ${PHYSIQUE_STAGE_NAMES[s.physique.laidDown]}: the one you laid down taught yours the way.`] : []),
    ],
    buttons: [
      ...shown.map((id) => button(`body:${id}`, (ACQUIRED_BY_ID[id] ?? FUSED_BY_ID[id]).name, `${gradeName(s, id)}${tempering(s, id) ? ', tempering now' : ''}`)),
      ...more,
      button('methods:0', 'Forge a body', free > 0 ? `${times(free, 'slot')} free` : 'Every slot is taken.'),
      ...(fusions(s).length ? [button('fusions:0', s.physique.fused ? 'The other fusions' : 'Fuse two bodies')] : []),
      back('home'),
    ],
  };
}

const gradeOf = (s: GameState, id: string): number => (isFusedFocus(s, id) ? fusedGradeOf(s) : (bodyOf(s, id)?.stage ?? 0));
const gradeName = (s: GameState, id: string): string => PHYSIQUE_STAGE_NAMES[gradeOf(s, id)];

function bodyPage(g: Game, id: string): Page {
  const s = g.state;
  if (!carries(s, id)) return forgedPage(g, 0);
  const fused = isFusedFocus(s, id) ? FUSED_BY_ID[id] : null;
  const def = fused ? null : ACQUIRED_BY_ID[id];
  if (!fused && !def) return forgedPage(g, 0);
  const grade = gradeOf(s, id);
  const top = grade >= PHYSIQUE_TOP;
  const aff = def ? affinity(s, def) : 1;
  const now = fused ? (fusedModifierSource(s)?.modifiers ?? []) : grade > 0 ? def!.fullModifiers.map((m) => ({ key: m.key, value: m.value * STAGE_BONUS_FRACTION[grade] * aff })) : [];
  const ready = !top && progressOf(s, id) >= progressTarget(s, id);
  return {
    title: (fused ?? def!).name, sub: gradeName(s, id), text: [plain((fused ?? def!).description)],
    notes: [
      ...(now.length ? [`It gives ${gives(now)}.`] : ['It gives nothing until its first grade.']),
      ...(def && aff < 1 ? [affinityNote(s, def) ?? ''] : []),
      ...(top ? ['Wholly reforged: there is no higher grade.'] : [`${progressOf(s, id).toFixed(1)} of ${amount(progressTarget(s, id))} tempered.${leftNote(g, id)}`]),
      ...(top || ready ? [] : [`Each session of ${TEMPER_SESSION_SEC} seconds spends ${cost(s, sessionCost(s, id))}.`]),
      ...(fused ? [`Fused from the ${ACQUIRED_BY_ID[fused.parents[0]].name} and the ${ACQUIRED_BY_ID[fused.parents[1]].name}, and yours for this life.`] : []),
    ].map(plain).filter(Boolean),
    buttons: [
      ...(top ? [] : ready ? [button(`grades:${id}`, `The trial into ${PHYSIQUE_STAGE_NAMES[grade + 1]}`)] : [temperButton(g, id, 'Temper this body')]),
      ...(top && def ? [button(`specs:${id}`, 'Specialise it'), button(`lay:${id}`, 'Lay it down', `The next body starts at ${PHYSIQUE_STAGE_NAMES[LAID_DOWN_START]}.`)] : []),
      ...(def ? [button(`abandon:${id}`, 'Abandon it')] : []),
      back('forged:0'),
    ],
  };
}

function gradePage(g: Game, id: string): Page {
  const s = g.state;
  if (!carries(s, id) || gradeOf(s, id) >= PHYSIQUE_TOP || progressOf(s, id) < progressTarget(s, id)) return bodyPage(g, id);
  const grade = gradeOf(s, id);
  const p = trialPreview(g, id);
  const fused = isFusedFocus(s, id);
  const aff = fused ? Math.min(...FUSED_BY_ID[id].parents.map((x) => affinity(s, ACQUIRED_BY_ID[x]))) : affinity(s, ACQUIRED_BY_ID[id]);
  const fails = (fused ? s.physique.fusedFails : bodyOf(s, id)?.fails) ?? 0;
  return {
    title: `The trial into ${PHYSIQUE_STAGE_NAMES[grade + 1]}`, sub: `${(FUSED_BY_ID[id] ?? ACQUIRED_BY_ID[id]).name}: ${chancePct(p.chance)}`, text: [],
    notes: [
      ...(p.cost.length ? [`It spends, kept or not: ${cost(s, p.cost)}.`] : []),
      `It wants ${realmTitle(p.realmReq)}. About ${expectedTries(p.chance, grade).toFixed(1)} tries${grade >= 3 ? ', each failure steadying the next' : ''}.${fails > 0 ? ` ${times(fails, 'try has', 'tries have')} failed so far at this grade.` : ''}`,
      `If it holds, it gives ${Math.round(STAGE_BONUS_FRACTION[grade + 1] * aff * 100)}% of its full bonuses, from ${Math.round(STAGE_BONUS_FRACTION[grade] * aff * 100)}%.`,
      `Failure unravels ${grade >= 3 ? 'a quarter' : 'half'} of the tempering. ${backlash(s)}`,
    ],
    buttons: [button(`grade:${grade + 1}:${s.stats.temperingTrials ?? 0}:${id}`, 'Face the trial', p.reason ? stop(p.reason) : '', p.ready), back(`body:${id}`)],
  };
}

/** The one bonus deepened of a body at its last grade, a step at a time. */
function specsPage(g: Game, id: string): Page {
  const s = g.state;
  const b = bodyOf(s, id);
  if (!b || b.stage < PHYSIQUE_TOP || !Object.hasOwn(ACQUIRED_BY_ID, id)) return bodyPage(g, id);
  const keys = b.spec ? [b.spec.key] : ACQUIRED_BY_ID[id].fullModifiers.map((m) => m.key);
  const all = keys.map((k) => specPreview(s, id, k)).filter((p) => p !== null);
  return {
    title: 'Specialise it', sub: b.spec ? `${b.spec.steps} of ${SPEC_MAX} steps` : ACQUIRED_BY_ID[id].name,
    text: [`Deepen one of its bonuses: each step adds ${Math.round(SPEC_STEP * 100)}% of that bonus. One bonus a body, and it cannot be changed after.`],
    notes: ['A failed step spends its materials and nothing else.', ...(all[0]?.cost.length && all[0].step <= SPEC_MAX ? [`A step spends ${cost(s, all[0].cost)}.`] : [])],
    buttons: [
      ...all.slice(0, LONG).map((p) => button(`spec:${p.step}:${p.cost[0]?.have ?? 0}:${p.key}:${id}`, `${describeModifier(p.key, p.now)} to ${describeModifier(p.key, p.next)}`, p.blocked ? stop(p.blocked) : `Step ${p.step}: ${chancePct(p.chance)}`, !p.blocked)),
      back(`body:${id}`),
    ],
  };
}

function givingUp(g: Game, id: string, lay: boolean): Page {
  const s = g.state;
  const b = bodyOf(s, id);
  if (!b || !Object.hasOwn(ACQUIRED_BY_ID, id) || (lay && b.stage < PHYSIQUE_TOP)) return bodyPage(g, id);
  const { name } = ACQUIRED_BY_ID[id];
  return {
    title: lay ? `Lay down the ${name}?` : `Abandon the ${name}?`, sub: '',
    text: [lay ? `Its bonuses${b.spec ? ' and its specialisation' : ''} go and its slot is free. The next body you begin starts at ${PHYSIQUE_STAGE_NAMES[LAID_DOWN_START]}.` : 'Everything tempered into it fades, and its slot is free.'],
    notes: [`It stands at ${gradeName(s, id)}. This cannot be undone.`],
    buttons: [button(`${lay ? 'laid' : 'gone'}:${id}`, lay ? 'Lay it down' : 'Abandon it'), button(`body:${id}`, 'Keep it')],
  };
}

function methodsPage(g: Game, n: number): Page {
  const s = g.state;
  const known = ALL_PHYSIQUES.filter((d) => knowsMethod(s, d) && !bodyOf(s, d.id)).sort((a, b) => Number(!!b.element) - Number(!!a.element));
  const unknown = ALL_PHYSIQUES.filter((d) => !d.element && !knowsMethod(s, d)).length;
  const { shown, more } = part(known, n, 'methods');
  return {
    title: 'Forge a body', sub: '', text: ['The element bodies come with your spirit root. The others are methods found in the world.'],
    notes: [...(known.length ? [] : ['You know no method you have not begun.']), ...(unknown ? [`${times(unknown, 'method is', 'methods are')} still unknown to you. Seek them in ruins, inheritances and heaven-struck places.`] : [])],
    buttons: [...shown.map((d) => button(`method:${d.id}`, d.name, gives(d.fullModifiers))), ...more, back('forged:0')],
  };
}

function methodPage(g: Game, id: string): Page {
  const s = g.state;
  const def = ALL_PHYSIQUES.find((d) => d.id === id);
  if (!def || !knowsMethod(s, def)) return methodsPage(g, 0);
  if (bodyOf(s, id)) return bodyPage(g, id);
  const why = beginBlocker(s, id);
  return {
    title: def.name, sub: def.methodName, text: [plain(def.description)],
    notes: [
      `At Grade 3 it gives ${gives(def.fullModifiers)}.`,
      ...(def.element ? [affinityNote(s, def) ?? ''] : []),
      `Tempered with ${def.materials.map((m) => itemName(m.itemId)).join(', ')}.`,
      `Its trials want ${Array.from({ length: PHYSIQUE_TOP }, (_, i) => realmTitle(gradeRealm(def, i))).join(', ')}.`,
    ].map(plain).filter(Boolean),
    buttons: [button(`begin:${id}`, 'Begin this body', why ? stop(why) : 'It takes a slot.', !why), back('methods:0')],
  };
}

function fusionsPage(g: Game, n: number): Page {
  const s = g.state;
  const all = fusions(s);
  if (!all.length) return forgedPage(g, 0);
  const { shown, more } = part(all, n, 'fusions');
  return {
    title: s.physique.fused ? 'The other fusions' : 'Fuse two bodies', sub: '',
    text: [s.physique.fused ? 'You have fused your one body for this life. These are for a later one.' : `Two element bodies at ${PHYSIQUE_STAGE_NAMES[FUSE_GRADE]} or above fuse into one rare body, one a life. It keeps growing after, so fusing early loses nothing.`],
    notes: [], buttons: [...shown.map((f) => button(`fusion:${f.id}`, f.name, f.parents.map((p) => ACQUIRED_BY_ID[p].name).join(' and '))), ...more, back('forged:0')],
  };
}

function fusionPage(g: Game, id: string): Page {
  const s = g.state;
  const f = fusions(s).find((x) => x.id === id);
  if (!f) return s.physique.fused === id ? bodyPage(g, id) : fusionsPage(g, 0);
  const why = fuseBlocker(s, id);
  const { grade, lost } = fusePreview(s, id);
  const c = fuseChanges(s, id);
  return {
    title: f.name, sub: f.parents.map((p) => ACQUIRED_BY_ID[p].name).join(' and '), text: [plain(f.description)],
    notes: [
      `At Grade 3 it gives ${gives(f.modifiers)}.`,
      ...(why ? [why] : [
        `It begins at ${PHYSIQUE_STAGE_NAMES[grade]}, with ${c.startsPct}% of that. Slots: ${c.slotsBefore} of ${c.slots} used, then ${c.slotsAfter}.`,
        `It ends ${c.ends.map((e) => `the ${e.name} (${e.pct}% of its full bonuses)`).join(' and ')}.${lost.length ? ` You lose ${lost.join(' and ')}.` : ''}`,
        'The two bodies are gone, and no other body can be fused until you are reborn.',
      ]),
    ].map(plain),
    buttons: [...(why ? [] : [button(`fuse:${id}`, 'Fuse them')]), back('fusions:0')],
  };
}

// ── How they temper: the body method, food, what follows, and what is kept up ───────────────────

const after = (s: GameState): { id: string; label: string }[] => [
  { id: 'stop', label: 'Stop and wait for you' },
  { id: NEXT_IN_ORDER, label: 'Temper the next in order' },
  { id: CORE_BODY, label: 'Temper your own body' },
  ...(s.physique.fused && Object.hasOwn(FUSED_BY_ID, s.physique.fused) && fusedGradeOf(s) < PHYSIQUE_TOP ? [{ id: s.physique.fused, label: `Temper the ${FUSED_BY_ID[s.physique.fused].name}` }] : []),
  ...s.physique.bodies.filter((b) => b.stage < PHYSIQUE_TOP && Object.hasOwn(ACQUIRED_BY_ID, b.id)).map((b) => ({ id: b.id, label: `Temper the ${ACQUIRED_BY_ID[b.id].name}` })),
];
const foods = (s: GameState): string[] => Object.keys(s.bank).filter((id) => ITEMS[id]?.food && s.bank[id] > 0).sort(compareItems);
/** What helps while tempering and can be kept up: those kept first, then those held. */
const helps = (s: GameState): string[] => {
  const fits = (id: string): boolean => !!autoBuffOf(id) && autoBuffWhen(id) === 'temper';
  const kept = s.autoBuffs.filter(fits);
  return [...kept, ...Object.keys(s.bank).filter((id) => s.bank[id] > 0 && fits(id) && !kept.includes(id)).sort(compareItems)];
};

function waysPage(g: Game): Page {
  const s = g.state;
  const eat = s.physique.autoEat;
  return {
    title: 'How you temper', sub: '', text: [], notes: [`Tempering drains your vitality. Below ${TEMPER_MIN_HP_PCT}% you rest, then it goes on by itself.`],
    buttons: [
      button('styles:0', 'Your body method', s.bodyMethod ? methodName(s.bodyMethod) : 'None held'),
      ...(foods(s).length || eat.itemId ? [button('food:0', 'Eat while tempering', eat.itemId ? `${itemName(eat.itemId)}, below ${eat.thresholdPct}% vitality` : 'Nothing: you rest instead')] : []),
      button('after:0', 'When a body is ready', after(s).find((o) => o.id === (s.physique.next ?? 'stop'))?.label ?? ''),
      ...(helps(s).length ? [button('helps:0', 'What helps while tempering', `${s.autoBuffs.length} of ${AUTO_BUFFS_MAX} kept up`)] : []),
      back('home'),
    ],
  };
}

/** The methods they have, then each path's own still to be found. */
function stylesPage(g: Game, n: number): Page {
  const s = g.state;
  const known = [...new Set(knownBodyMethods(s))];
  const rest = PATH_METHODS.map((m) => m.techniqueId).filter((id) => !known.includes(id));
  const { shown, more } = part([...known, ...rest], n, 'styles');
  return {
    title: 'Your body method', sub: s.bodyMethod ? methodName(s.bodyMethod) : 'None held', text: ['A body refinement art held as the way your body is tempered, on any path. It grows with your body’s rank, and with the art’s grade.'],
    notes: known.length ? [] : ['You have learned none. They are found as scrolls on the bosses of their realm.'],
    buttons: [...shown.map((id) => button(`style:${id}`, methodName(id), id === s.bodyMethod ? 'Held' : known.includes(id) ? gives(bodyMethodModifiersFor(s, id)) : 'Not found yet')), ...more, ...(s.bodyMethod ? [button('hold:none', 'Hold none')] : []), back('ways')],
  };
}

function stylePage(g: Game, id: string): Page {
  const s = g.state;
  if (!Object.hasOwn(BODY_METHOD_BY, id)) return stylesPage(g, 0);
  const def = BODY_METHOD_BY[id];
  const known = knownBodyMethods(s).includes(id);
  if (!known && !def.own) return stylesPage(g, 0);
  const mods = bodyMethodModifiersFor(s, id);
  const held = s.bodyMethod === id;
  return {
    title: methodName(id), sub: held ? 'Held' : known ? '' : 'Not found yet', text: [def.line],
    notes: [
      ...(def.own ? [`${PATHS[def.own.path].name}’s own method. On any other path, its bonuses and its cost are both ${PATH_METHOD_OFF_PATH * 100}%.`] : []),
      ...(known ? [`It gives ${gives(mods.filter((m) => m.value > 0))}.`, ...(mods.some((m) => m.value < 0) ? [`It costs ${gives(mods.filter((m) => m.value < 0))}.`] : [])] : [methodSource(id) ?? '']),
      ...(known && !held && s.bodyMethod ? [`Against yours: ${modifierChange(mods, bodyMethodModifiersFor(s, s.bodyMethod))}.`] : []),
    ].map(plain).filter(Boolean),
    buttons: [...(known && !held ? [button(`hold:${id}`, 'Hold this method')] : []), back('styles:0')],
  };
}

function foodPage(g: Game, n: number): Page {
  const s = g.state;
  const eat = s.physique.autoEat;
  const { shown, more } = part(foods(s).filter((id) => id !== eat.itemId), n, 'food', LONG - 2);
  const share = [eat.thresholdPct + 10, eat.thresholdPct - 10].map((x) => Math.max(10, Math.min(95, x))).filter((x) => x !== eat.thresholdPct);
  return {
    title: 'Eat while tempering', sub: eat.itemId ? `${itemName(eat.itemId)}, below ${eat.thresholdPct}%` : 'Nothing: you rest instead', text: ['One at the start of a session, at most, when your vitality is below the share you choose. Food adds no toxicity.'],
    notes: eat.itemId ? [`You have ${amount(itemCount(s, eat.itemId))}.`] : [],
    buttons: [
      ...shown.map((id) => button(`eat:${id}`, itemName(id), `You have ${amount(s.bank[id])}.`)), ...more,
      ...(eat.itemId ? [...share.map((x) => button(`below:${x}`, `Eat below ${x}%`)), button('eat:none', 'Eat nothing', 'You rest instead.')] : []),
      back('ways'),
    ],
  };
}

function afterPage(g: Game, n: number): Page {
  const s = g.state;
  const now = s.physique.next ?? 'stop';
  const { shown, more } = part(after(s).filter((o) => o.id !== now), n, 'after');
  return {
    title: 'When a body is ready', sub: after(s).find((o) => o.id === now)?.label ?? '', text: ['What follows when the body you temper is ready for its trial, or runs out of materials.'], notes: [],
    buttons: [...shown.map((o) => button(`then:${o.id}`, o.label)), ...more, back('ways')],
  };
}

function helpsPage(g: Game, n: number): Page {
  const s = g.state;
  const all = helps(s);
  if (!all.length) return waysPage(g);
  const full = s.autoBuffs.length >= AUTO_BUFFS_MAX;
  const { shown, more } = part(all, n, 'helps');
  return {
    title: 'What helps while tempering', sub: `${s.autoBuffs.length} of ${AUTO_BUFFS_MAX} kept up`, text: ['Kept up, each is taken again as its bonus runs out while you temper, never past your toxicity limit.'], notes: [],
    buttons: [
      ...shown.map((id) => {
        if (keptUp(s, id)) return button(`down:${id}`, `Stop keeping up the ${itemName(id)}`, `${autoBuffStatus(g, id).label}.`);
        return button(`up:${id}`, `Keep up the ${itemName(id)}`, full ? `You keep ${AUTO_BUFFS_MAX} up already.` : `You have ${amount(itemCount(s, id))}.`, !full);
      }),
      ...more, back('ways'),
    ],
  };
}

// ── Stances and inheritances ────────────────────────────────────────────────────────────────────

function artsPage(g: Game): Page {
  const s = g.state;
  if (!stancesShown(s)) return heirsShown(s) ? heirsPage(g, 0) : bodyHome(g);
  const open = stancesOpen(s);
  return {
    title: 'Stances and inheritances', sub: s.bodyRoad.stance && open ? `You stand in ${STANCE_BY_ID[s.bodyRoad.stance].name}` : 'You hold no stance',
    text: ['Each stance changes how you fight, and how you stand through a trial. It grows with use, and its mastery stays with you from life to life.'],
    notes: open ? [] : [`They open at ${bodyRealmDef(STANCE_REALM)?.name ?? 'the third realm'}.`],
    buttons: [
      ...STANCES.map((st) => button(`stance:${st.id}`, st.name, `${st.weight}. ${s.bodyRoad.stance === st.id && open ? 'You stand in it.' : st.line}`)),
      ...(heirsShown(s) ? [button('heirs:0', 'Inheritances', `${practisedInheritances(s).length} of ${inheritanceSlots(s.bodyRoad.realm)} practised`)] : []),
      back('home'),
    ],
  };
}

function stancePage(g: Game, id: string): Page {
  const s = g.state;
  const st = STANCES.find((x) => x.id === id);
  if (!st || !stancesShown(s)) return artsPage(g);
  const open = stancesOpen(s);
  const worn = open && s.bodyRoad.stance === st.id;
  const level = stanceLevel(s, st.id);
  const nextAt: number | undefined = MASTERY_XP[level + 1];
  const why = stanceBlocker(s);
  return {
    title: st.name, sub: worn ? 'You stand in it' : st.weight, text: [st.line],
    notes: [
      `It gives ${gives(stanceModifiers(st.id, stanceStrength(s, st.id)))}.${st.stagger ? ` ${chancePct(st.stagger.chance)} of plain strikes stagger the foe.` : ''}`,
      `In a trial: ${st.trialLine}`,
      nextAt === undefined ? `${MASTERY_NAMES[level]}: it can teach you nothing more.` : `${MASTERY_NAMES[level]}: ${amount(masteryXp(s, st.id))} of ${amount(nextAt)} toward ${MASTERY_NAMES[level + 1]}.`,
      ...(open ? [stanceSwitchLine(s, worn ? null : st.id) ?? ''] : []),
    ].map(plain).filter(Boolean),
    buttons: [button(worn ? 'stand:none' : `stand:${st.id}`, worn ? 'Stand down' : 'Take this stance', why ? stop(why) : '', !why), back('arts')],
  };
}

function heirsPage(g: Game, n: number): Page {
  const s = g.state;
  if (!heirsShown(s)) return bodyHome(g);
  const learned = s.legacy.bodyRoad?.inheritances ?? [];
  const on = practisedInheritances(s).map((d) => d.id);
  const { shown, more } = part(INHERITANCES.filter((d) => learned.includes(d.id)), n, 'heirs');
  // The next one worth looking for: what their body could understand now, or soonest.
  const next = INHERITANCES.filter((d) => !learned.includes(d.id)).sort((a, b) => a.realm - b.realm)[0];
  return {
    title: 'Inheritances', sub: `${on.length} of ${inheritanceSlots(s.bodyRoad.realm)} practised`, text: ['Body arts left where the strong fell. Found once, they are yours in every life. A second can be practised from Golden Body, a third from the Saint Body.'],
    notes: [
      `You have found ${learned.length} of ${INHERITANCES.length}.`,
      ...(next ? [`Still to be found: ${next.hint} ${s.bodyRoad.realm >= next.realm ? 'Your body could understand it now.' : `Your body could understand it from ${bodyRealmDef(next.realm)?.name ?? 'a later realm'}.`}`] : []),
    ].map(plain),
    buttons: [...shown.map((d) => button(`heir:${d.id}`, d.name, on.includes(d.id) ? 'Practised' : gives(d.modifiers))), ...more, back(stancesShown(s) ? 'arts' : 'home')],
  };
}

function heirPage(g: Game, id: string): Page {
  const s = g.state;
  const d = (s.legacy.bodyRoad?.inheritances ?? []).includes(id) ? INHERITANCES.find((x) => x.id === id) : undefined;
  if (!d) return heirsPage(g, 0);
  const on = practisedInheritances(s);
  const has = on.some((x) => x.id === id);
  const full = on.length >= inheritanceSlots(s.bodyRoad.realm);
  return {
    title: d.name, sub: has ? 'Practised' : '', text: [d.art], notes: [`It gives ${gives(d.modifiers)}.`, `In a trial: ${d.skill}`].map(plain),
    buttons: [has ? button(`leave:${id}`, 'Set it down') : button(`practise:${id}`, 'Practise it', full ? 'Every slot is taken. Set another down first.' : '', !full), back('heirs:0')],
  };
}

// ── Their blood ─────────────────────────────────────────────────────────────────────────────────

const mayChoose = (s: GameState): boolean => !s.bodyRoad.bloodline && s.bodyRoad.realm >= BLOODLINE_REALM;

function bloodPage(g: Game): Page {
  const s = g.state;
  if (!bloodShown(s)) return bodyHome(g);
  const r = s.bodyRoad;
  const chosen = bloodlineDef(s, r.bloodline);
  const born = bloodlineDef(s, s.legacy.bodyRoad?.bornTrait);
  const past = bloodlineDef(s, s.legacy.bodyRoad?.bloodline);
  const carried = chosen ?? born;
  const founded = s.legacy.bodyRoad?.founded;
  return {
    title: 'Your bloodline', sub: chosen ? `${chosen.name}${r.awakened ? ', awakened' : ', not yet awakened'}` : born ? `Born with ${born.trait.name}` : 'None yet',
    text: carried ? [`${carried.trait.name}: ${carried.trait.text}`] : ['A bloodline’s trait is yours as soon as you choose it. Awakening it gives the rest.'],
    notes: [
      ...(chosen && r.awakened ? [chosen.awakened] : []),
      ...(!chosen && r.realm < BLOODLINE_REALM ? [`You choose at Blood Refining. Your body stands at ${roadRealmDef(s)?.name ?? 'the start of the road'}.`] : []),
      ...(mayChoose(s) ? ['Your body is ready to carry one. The choice is for this whole life.'] : []),
      ...(past && !r.awakened ? [`A past life awakened the ${past.name}. Choose it again and it awakens for nothing.`] : []),
    ].map(plain),
    buttons: [
      ...(chosen && !r.awakened ? [button('waking', `Awaken the ${chosen.name}`)] : []),
      button('lines:0', mayChoose(s) ? 'Choose a bloodline' : 'The bloodlines there are'),
      ...(carried ? [button('purity', 'How pure it runs', `${amount(bloodPurity(s))} of ${PURITY_MAX}`), button('heritage', 'Who can carry it on')] : []),
      ...(founded ? [button('blends', `The ${founded.name}`, 'Founded by you')] : r.realm >= BLOODLINE_REALM ? [button('founding', 'A bloodline of your own')] : []),
      back('home'),
    ],
  };
}

function wakingPage(g: Game): Page {
  const s = g.state;
  const chosen = bloodlineDef(s, s.bodyRoad.bloodline);
  if (!chosen || s.bodyRoad.awakened) return bloodPage(g);
  const why = awakenBlocker(s);
  const spends = awakenCost(s);
  return {
    title: `Awaken the ${chosen.name}?`, sub: '', text: [plain(chosen.awakened)], notes: [spends.length ? `It spends ${cost(s, spends)}.` : 'A past life awakened it: it costs nothing.', `Its purity rises by ${PURITY_GAIN.awaken}.`],
    buttons: [button(`wake:${chosen.id}`, 'Awaken it', why ? stop(why) : '', !why), back('blood')],
  };
}

function purityPage(g: Game): Page {
  const s = g.state;
  const b = bloodlineDef(s, traitBloodline(s));
  if (!b) return bloodPage(g);
  const at = bloodPurity(s);
  return {
    title: 'How pure it runs', sub: `${amount(at)} of ${PURITY_MAX}`, text: [],
    notes: [
      ...PURITY_STEPS.map((x, i) => `${PURITY_STEP_NAMES[i]}, at ${x}${i < purityStep(at) ? ', awake' : ''}: ${gives(b.purityGifts[i])}.`),
      `It grows purer by ${PURITY_GAIN.awaken} when awakened, ${PURITY_GAIN.bathStage} for each stage of the road tempered in its bath, and ${PURITY_GAIN.trial} for each body trial won.`,
      'Your next life starts at half the purest you reach, and a child carries half of yours.',
    ].map(plain),
    buttons: [back('blood')],
  };
}

function heritagePage(g: Game): Page {
  const s = g.state;
  if (!traitBloodline(s)) return bloodPage(g);
  const kin = s.clan.children.filter((c) => c.trait);
  return {
    title: 'Who can carry it on', sub: '', text: [plain(bloodlineOrigin(s) ?? '')].filter(Boolean),
    notes: [
      ...bloodlineHeirs(s),
      ...(kin.length ? [`Your children who carry your blood: ${kin.slice(0, LONG).map((c) => `${c.name}${c.traitPurity ? ` (purity ${c.traitPurity})` : ''}`).join(', ')}${kin.length > LONG ? `, and ${kin.length - LONG} more` : ''}.`] : []),
    ].map(plain),
    buttons: [back('blood')],
  };
}

function linesPage(g: Game, n: number): Page {
  const s = g.state;
  const { shown, more } = part(bloodlineChoices(s), n, 'lines');
  const hidden = BLOODLINES.filter((b) => !bloodlineFound(s, b)).length;
  return {
    title: mayChoose(s) ? 'Choose a bloodline' : 'The bloodlines there are', sub: '', text: [], notes: mayChoose(s) ? ['It cannot be changed until your next life.'] : [],
    buttons: [...shown.map((b) => button(`line:${b.id}`, b.name, BLOODLINE_FAMILIES[b.family])), ...more, ...(hidden ? [button('unfound:0', 'Still to be found', `${hidden} of ${BLOODLINES.length}`)] : []), back('blood')],
  };
}

function linePage(g: Game, id: string): Page {
  const s = g.state;
  const b = bloodlineChoices(s).find((x) => x.id === id);
  if (!b) return linesPage(g, 0);
  return {
    title: b.name, sub: BLOODLINE_FAMILIES[b.family], text: [plain(`${b.trait.name}: ${b.trait.text}`)],
    notes: [`Awakened: ${b.awakened}`, ...(b.traitMods?.length ? [`Its trait gives ${gives(b.traitMods)}.`] : []), `As it runs purer: ${b.purityGifts.map((m) => gives(m)).join('; then ')}.`].map(plain),
    buttons: [...(mayChoose(s) ? [button(`pick:${id}`, 'Choose it')] : []), back('lines:0')],
  };
}

function pickPage(g: Game, id: string): Page {
  const s = g.state;
  const b = bloodlineChoices(s).find((x) => x.id === id);
  if (!b || !mayChoose(s)) return linesPage(g, 0);
  return { title: `Choose the ${b.name}?`, sub: '', text: ['It is your bloodline for this life. It cannot be changed until your next life.'], notes: [], buttons: [button(`take:${id}`, `Choose the ${b.name}`), button(`line:${id}`, 'Not yet')] };
}

function unfoundPage(g: Game, n: number): Page {
  const s = g.state;
  const { shown, more } = part(BLOODLINES.filter((b) => b.find && !bloodlineFound(s, b)), n, 'unfound', FEW);
  return {
    title: 'Still to be found', sub: '', text: [],
    notes: shown.map((b) => plain(`${BLOODLINE_FAMILIES[b.family]}: ${b.find!.hint}${b.find!.count > 1 ? ` ${amount(Math.min(b.find!.count, findProgress(s, b.find!)))} of ${amount(b.find!.count)}.` : ''}`)),
    buttons: [...more, back('lines:0')],
  };
}

function foundingPage(g: Game): Page {
  const s = g.state;
  if (s.legacy.bodyRoad?.founded || s.bodyRoad.realm < BLOODLINE_REALM) return bloodPage(g);
  const why = foundBlocker(s);
  return {
    title: 'A bloodline of your own', sub: `The ${foundedName(s)}`,
    text: [`From ${bodyRealmDef(FOUND_REALM)?.name ?? 'a later realm'}, with an awakened bloodline at purity ${FOUND_PURITY}, you can found your own. Its trait comes from the stance you have mastered furthest, ${STANCE_BY_ID[foundingStance(s)].name}, with a fifth of your body’s bonuses.`],
    notes: ['It takes the place of the bloodline you carry now, for this life and every life that chooses it.', `Founding spends ${cost(s, FOUND_COST)}.`],
    buttons: [button('found:own', 'Found it', why ? stop(why) : '', !why), back('blood')],
  };
}

function blendsPage(g: Game): Page {
  const s = g.state;
  const f = s.legacy.bodyRoad?.founded;
  if (!f) return bloodPage(g);
  const in_ = f.blended ?? [];
  const all = in_.length < BLEND_MAX ? blendChoices(s) : [];
  return {
    title: `The ${f.name}`, sub: `${in_.length} of ${BLEND_MAX} blended in`,
    text: [`Its ${STANCE_BY_ID[f.stance].name} Heritage and a share of the ${RANKED_BY_ID[f.body]?.name ?? 'body'} it began in pass to your children and later lives.`],
    notes: [
      ...(in_.length ? [`Blended in: ${in_.map((id) => BLOODLINE_BY_ID[id]?.name ?? 'another line').join(', ')}.`] : []),
      ...(in_.length < BLEND_MAX ? [`Any bloodline you carried to purity ${FOUND_PURITY} in some life can run into it: ${Math.round(BLEND_SHARE * 100)}% of its trait goes to every carrier.`, ...(all.length ? [] : ['No bloodline you have carried is pure enough yet.'])] : []),
    ].map(plain),
    buttons: [...all.slice(0, LONG).map((b) => button(`blend:${b.id}`, `Blend in the ${b.name}`)), back('blood')],
  };
}

function blendPage(g: Game, id: string): Page {
  const s = g.state;
  const f = s.legacy.bodyRoad?.founded;
  const b = blendChoices(s).find((x) => x.id === id);
  if (!f || !b) return blendsPage(g);
  const why = blendBlocker(s, id);
  return { title: `Blend in the ${b.name}?`, sub: `The ${f.name}`, text: ['It cannot be taken out again.'], notes: [`It spends ${cost(s, FOUND_COST)}.`], buttons: [button(`blended:${id}`, 'Blend it', why ? stop(why) : '', !why), back('blends')] };
}

// ── The presses ─────────────────────────────────────────────────────────────────────────────────

export function bodyPress(g: Game, id: string): Came {
  const s = g.state;
  const r = s.bodyRoad;
  const [verb, ...rest] = id.split(':');
  const tail = rest.join(':');
  const n = /^\d{1,4}$/.test(tail) ? Number(tail) : 0;
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  if (closed(s) || verb === 'home') return show(bodyHome(g));
  // What belongs to the road is not there before the road is.
  if (!roadOpen(s) && ['road', 'supplies', 'reserve', 'keep', 'has', 'trial', 'pills', 'bring', 'last', 'injury', 'treat', 'bath', 'face', 'run'].includes(verb)) return show(bodyHome(g));
  if (!bloodShown(s) && ['blood', 'waking', 'wake', 'purity', 'heritage', 'lines', 'line', 'pick', 'take', 'unfound', 'founding', 'found', 'blends', 'blend', 'blended'].includes(verb)) return show(bodyHome(g));
  switch (verb) {
    // Tempering: whichever body it is, and the page it is on.
    case 'temper': {
      const page = (): Page => (tail === ROAD_BODY ? roadPage(g) : tail === CORE_BODY ? rankPage(g) : bodyPage(g, tail));
      if ((tail !== ROAD_BODY || !roadOpen(s)) && tail !== CORE_BODY && !carries(s, tail)) return show(bodyHome(g));
      return tempering(s, tail) || !canTemper(g, tail).ok ? show(page()) : pressed(() => g.temper(tail), page);
    }
    case 'stop':
      return tempering(s, tail) ? pressed(() => g.stopAction(), () => bodyHome(g)) : show(bodyHome(g));

    case 'road': return show(roadPage(g));
    case 'supplies': return show(suppliesPage(g));
    case 'reserve': return show(reservePage(g, tail));
    case 'has': return show(hasPage(g, n));
    case 'trial': return show(trialPage(g));
    case 'pills': return show(pillsPage(g));
    case 'last': return show(lastPage(g));
    case 'injury': return show(injuryPage(g));
    case 'bath':
      return tail !== `${r.realm + 1}:${r.stage}` || bathBlocker(s) ? show(roadPage(g)) : pressed(() => g.takeBath(), () => roadPage(g));
    case 'keep': {
      const item = rest.slice(1).join(':');
      if (!/^\d{1,12}$/.test(rest[0]) || !roadSessionCost(s).some((m) => m.itemId === item)) return show(suppliesPage(g));
      return pressed(() => g.setRoadKeep(item, Number(rest[0])), () => suppliesPage(g));
    }
    case 'bring': {
      const item = rest.slice(1).join(':');
      const many = /^\d$/.test(rest[0]) ? Number(rest[0]) : -1;
      if (many === 0) return pressed(() => g.setTrialPills(null, 0), () => trialPage(g));
      return many < 1 || many > TRIAL_PILLS_MAX || !trialPillChoices(s).includes(item) ? show(pillsPage(g)) : pressed(() => g.setTrialPills(item, many), () => trialPage(g));
    }
    case 'treat': {
      const item = rest.slice(1).join(':');
      if (r.injurySec <= 0 || !trialPillChoices(s).includes(item) || rest[0] !== String(haveForCost(s, item))) return show(injuryPage(g));
      return pressed(() => g.treatInjury(item), () => (s.bodyRoad.injurySec > 0 ? injuryPage(g) : roadPage(g)));
    }
    case 'face': {
      if (r.trial || r.stage < BODY_STAGES || tail !== `${r.realm + 1}:${r.attempts}` || trialBlocker(s)) return show(trialPage(g));
      const was = r.last;
      return pressed(() => g.beginBodyTrial(false), () => (s.bodyRoad.last !== was ? lastPage(g) : trialPage(g)));
    }
    case 'run':
      return r.trial && tail === `${r.trial.realm}:${r.trial.index}` ? pressed(() => g.bodyTrialAuto(), () => lastPage(g)) : show(roadPage(g));

    case 'rank': return show(rankPage(g));
    case 'more': return show(morePage(g));
    case 'choices': return show(choicesPage(g, n));
    case 'choice': return show(choicePage(g, tail));
    case 'rising': return show(risingPage(g));
    case 'secret': return show(secretPage(g, n));
    case 'into': {
      const d = nextRankChoices(s).find((x) => x.id === tail);
      return !d || !fitsYou(s, d) || ascentTarget(s)?.id === tail ? show(choicePage(g, tail)) : pressed(() => g.chooseAscent(tail), () => rankPage(g));
    }
    case 'rise': {
      const target = ascentTarget(s);
      return !target || tail !== `${target.rank}:${target.id}` || !ascentPreview(g).ready ? show(risingPage(g)) : pressed(() => g.attemptAscent(), () => rankPage(g));
    }

    case 'forged': return show(forgedPage(g, n));
    case 'body': return show(bodyPage(g, tail));
    case 'grades': return show(gradePage(g, tail));
    case 'specs': return show(specsPage(g, tail));
    case 'lay': return show(givingUp(g, tail, true));
    case 'abandon': return show(givingUp(g, tail, false));
    case 'methods': return show(methodsPage(g, n));
    case 'method': return show(methodPage(g, tail));
    case 'fusions': return show(fusionsPage(g, n));
    case 'fusion': return show(fusionPage(g, tail));
    case 'begin': {
      const def = ALL_PHYSIQUES.find((d) => d.id === tail);
      return !def || bodyOf(s, tail) || beginBlocker(s, tail) ? show(methodPage(g, tail)) : pressed(() => g.beginForging(tail), () => methodPage(g, tail));
    }
    case 'grade': {
      const body = rest.slice(2).join(':');
      if (!carries(s, body) || rest[0] !== String(gradeOf(s, body) + 1) || rest[1] !== String(s.stats.temperingTrials ?? 0) || !trialPreview(g, body).ready) return show(gradePage(g, body));
      return pressed(() => g.attemptTrial(body), () => bodyPage(g, body));
    }
    case 'spec': {
      const [step, held, key] = rest;
      const body = rest.slice(3).join(':');
      const b = bodyOf(s, body);
      // The page offers only the bonus already deepened, once one is (PhysiquePage.tsx, BeyondGradeSix).
      const p = b ? specPreview(s, body, key) : null;
      if (!p || p.blocked || step !== String(p.step) || held !== String(p.cost[0]?.have ?? 0)) return show(specsPage(g, body));
      return pressed(() => g.specialiseBody(body, key), () => specsPage(g, body));
    }
    case 'laid':
      return (bodyOf(s, tail)?.stage ?? 0) < PHYSIQUE_TOP ? show(bodyPage(g, tail)) : pressed(() => g.layDownBody(tail), () => forgedPage(g, 0));
    case 'gone':
      return bodyOf(s, tail) ? pressed(() => g.abandonBody(tail), () => forgedPage(g, 0)) : show(forgedPage(g, 0));
    case 'fuse':
      return !Object.hasOwn(FUSED_BY_ID, tail) || fuseBlocker(s, tail) ? show(fusionPage(g, tail)) : pressed(() => g.fuseBodies(tail), () => bodyPage(g, tail));

    case 'ways': return show(waysPage(g));
    case 'styles': return show(stylesPage(g, n));
    case 'style': return show(stylePage(g, tail));
    case 'food': return show(foodPage(g, n));
    case 'after': return show(afterPage(g, n));
    case 'helps': return show(helpsPage(g, n));
    case 'hold':
      if (tail !== 'none' && !knownBodyMethods(s).includes(tail)) return show(stylePage(g, tail));
      return s.bodyMethod === (tail === 'none' ? null : tail) ? show(stylesPage(g, 0)) : pressed(() => g.setBodyMethod(tail === 'none' ? null : tail), () => stylesPage(g, 0));
    case 'eat':
      // Only the page's own list keeps this to food they hold: the engine takes any id (engine/game.ts, setTemperFood).
      if (tail !== 'none' && !foods(s).includes(tail)) return show(foodPage(g, 0));
      return pressed(() => g.setTemperFood(tail === 'none' ? null : tail, s.physique.autoEat.thresholdPct), () => foodPage(g, 0));
    case 'below':
      return n < 10 || n > 95 || !s.physique.autoEat.itemId ? show(foodPage(g, 0)) : pressed(() => g.setTemperFood(s.physique.autoEat.itemId, n), () => foodPage(g, 0));
    case 'then':
      return after(s).some((o) => o.id === tail) ? pressed(() => g.setNextBody(tail === 'stop' ? null : tail), () => waysPage(g)) : show(afterPage(g, 0));
    case 'up':
      return helps(s).includes(tail) && !keptUp(s, tail) ? pressed(() => g.toggleAutoBuff(tail), () => helpsPage(g, 0)) : show(helpsPage(g, 0));
    case 'down':
      return helps(s).includes(tail) && keptUp(s, tail) ? pressed(() => g.toggleAutoBuff(tail), () => helpsPage(g, 0)) : show(helpsPage(g, 0));

    case 'arts': return show(artsPage(g));
    case 'stance': return show(stancePage(g, tail));
    case 'heirs': return show(heirsPage(g, n));
    case 'heir': return show(heirPage(g, tail));
    case 'stand': {
      const to = tail === 'none' ? null : STANCES.find((x) => x.id === tail)?.id;
      return to === undefined || stanceBlocker(s) || s.bodyRoad.stance === to ? show(artsPage(g)) : pressed(() => g.setStance(to), () => artsPage(g));
    }
    case 'practise':
    case 'leave': {
      const has = practisedInheritances(s).some((d) => d.id === tail);
      return heirsShown(s) && (s.legacy.bodyRoad?.inheritances ?? []).includes(tail) && has === (verb === 'leave') ? pressed(() => g.togglePractise(tail), () => heirPage(g, tail)) : show(heirPage(g, tail));
    }

    case 'blood': return show(bloodPage(g));
    case 'waking': return show(wakingPage(g));
    case 'purity': return show(purityPage(g));
    case 'heritage': return show(heritagePage(g));
    case 'lines': return show(linesPage(g, n));
    case 'line': return show(linePage(g, tail));
    case 'pick': return show(pickPage(g, tail));
    case 'unfound': return show(unfoundPage(g, n));
    case 'founding': return show(foundingPage(g));
    case 'blends': return show(blendsPage(g));
    case 'blend': return show(blendPage(g, tail));
    case 'take':
      return mayChoose(s) && bloodlineChoices(s).some((b) => b.id === tail) ? pressed(() => g.chooseBloodline(tail), () => bloodPage(g)) : show(bloodPage(g));
    case 'wake':
      return s.bodyRoad.bloodline !== tail || awakenBlocker(s) ? show(bloodPage(g)) : pressed(() => g.awakenBloodline(), () => bloodPage(g));
    case 'found':
      return tail !== 'own' || foundBlocker(s) ? show(bloodPage(g)) : pressed(() => g.foundBloodline(), () => bloodPage(g));
    case 'blended':
      return blendBlocker(s, tail) ? show(blendsPage(g)) : pressed(() => g.blendBloodline(tail), () => blendsPage(g));
    default: return show(bodyHome(g));
  }
}
