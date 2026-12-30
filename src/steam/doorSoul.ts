// The player's soul in the Steam world: the third road, beside qi and the body. How they sit with it, its trials, the manual held,
// what its later realms let it do, spiritual sense, and mending. The website's Soul Cultivation page (ui/pages/SoulPage.tsx), as
// pages. The first says where they stand and the one next step; all the rest is a press deeper. Every cost, chance and refusal is the
// engine's (engine/systems/soul.ts, sense.ts), and every press is that page's button.
//
// A press that spends names what it was offered for ("answer:5:1" answers the trial into the fifth realm, "steady:3" takes a pill
// when three were held), so one pressed a second time, on a page already old, does nothing.
import { TECHNIQUES } from '../data/combat';
import { ALL_DAO_ORDER, DAOS, type DaoId } from '../data/daos';
import { compareItems, itemName } from '../data/itemNames';
import { realmTitle, SOUL_STRENGTHS } from '../data/realms';
import { ambushAwareness, opportunityBonusPct, SENSE_PER_TREASURE_SLOT, SENSE_TIERS, senseTier, soulDefenceFromSense } from '../data/sense';
import {
  AWAKENED_RANK, CLARITY_FOR_TRIAL, CLARITY_MAX, IMPRINT_RANK, IMPRINTS_PER_SOUL_RANK, INCENSE_ID, KEEP_ART_RANK, MARGIN_SEE_BLOW, MARGIN_SEE_DOOR, PALACE_RANK, palaceArtMult, PERSONAL_CLARITY, PILL_CLARITY,
  SCOUT_RANK, SOUL_ANCHORS, SOUL_FOCUS, SOUL_KEEPS_CAP, SOUL_KEEPS_PCT, SOUL_LAMP_RANK, SOUL_METHOD_BY, SOUL_METHODS, SOUL_PILL, SOUL_RANK_BY, SOUL_RANKS, SOUL_STAGES, SOUL_TRIAL_TO, soulDamageBonusPct, soulKeepsPct,
  soulSense, stageForce, STILL_PACE, WORLD_SOUL_RANK,
} from '../data/soul';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount, an } from '../engine/numText';
import type { GameState } from '../engine/state';
import { AUTO_BUFFS_MAX, autoBuffOf, autoBuffStatus, autoBuffWhen, keptUp } from '../engine/systems/autoBuffs';
import { usableSources } from '../engine/systems/codex';
import { soulTrialStakes } from '../engine/systems/foundationsBodySoulBeast';
import { haveForCost, itemCount } from '../engine/systems/inventory';
import { soulOutlook } from '../engine/systems/roadOutlook';
import { awareness, senseBreakdown, senseMargin, senseTreasureSlots, spiritualSense } from '../engine/systems/sense';
import {
  atPeak, deepBlocker, deepHoursFunded, knownSoulMethods, mendBlocker, mendingCost, methodName, needsAnchor, nurtureBlocker, rankNeeds, scoutBlocker, sittingCompare, sittingDeep, sittingRate, soulClosedReason, soulFuel,
  soulGuardHeld, soulModifiers, soulOpen, soulRankName, soulStageName, soulTalent, soulTrialBlocker, spendableEssence, trialChance, trialCheckLine, trialChoices, worldBlocker,
} from '../engine/systems/soul';
import { isUnlocked } from '../engine/systems/tutorial';
import { about, describeModifier, duration, fmt } from '../ui/format';
import { methodSource } from '../ui/MethodSource';
import { chancePct } from '../ui/oddsText';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

/** Pages of long words, a few at a time. */
const FEW = 4;

const back = (id: string): Button => button(id, 'Back');
const times = (n: number, one: string): string => `${amount(n)} ${one}${n === 1 ? '' : 's'}`;
const strengthName = (s: GameState): string => SOUL_STRENGTHS.find((x) => x.id === soulTalent(s).strength)?.name ?? 'Stable Nascent Soul';
const nurturing = (s: GameState): boolean => s.action?.type === 'nurtureSoul';
/** The website's page is shut to them, or their body keeps the soul shut: why, or empty. */
function closed(s: GameState): string {
  if (!isUnlocked(s, 'soul')) return `${UNLOCK_BY_KEY.soul.requirement} before the soul is yours to sit with.`;
  return soulOpen(s) ? '' : soulClosedReason(s);
}
/** The trial at the peak of their rank, whether or not it can be answered yet. */
const trialAhead = (s: GameState) => (s.soul.rank >= AWAKENED_RANK && atPeak(s) ? (SOUL_TRIAL_TO[s.soul.rank + 1] ?? null) : null);
/** The soul stands as high as its strength lets it, and mending it is still to be had. */
const mendDue = (s: GameState): boolean => !!mendingCost(s) && s.soul.rank >= soulTalent(s).ceiling;

/** The part of a long list on this page, and the way to the next. */
function part<T>(all: T[], n: number, id: string, long = LONG): { shown: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / long) - 1);
  const page = Math.min(Math.max(0, Math.floor(n) || 0), last);
  return { shown: all.slice(page * long, (page + 1) * long), more: last ? [button(`${id}:${page === last ? 0 : page + 1}`, page === last ? 'Back to the first' : `More (${page + 1} of ${last + 1})`)] : [] };
}

// ── The first page: where they stand, and the one next step ─────────────────────────────────────

/** Sit with the soul, or stop. The first page says why it cannot be sat with. */
function nurtureButton(s: GameState): Button {
  if (nurturing(s)) return button('stop', 'Stop, and meditate');
  const why = nurtureBlocker(s);
  return button('nurture', s.soul.rank === 0 ? 'Sit with the soul' : 'Nurture the soul', why ?? 'It takes the place of meditation.', !why);
}

function nextStep(s: GameState): { say: string; press: Button | null } {
  if (needsAnchor(s)) return { say: 'Behind your eyes, a sea, dark and very still. Place one memory in it, to stand on.', press: button('anchor', 'Place a memory in the sea') };
  const trial = trialAhead(s);
  if (trial) {
    const why = soulTrialBlocker(s);
    if (why && mendDue(s)) return { say: why, press: button('mend', 'Mend the soul') };
    return { say: why ? `The trial of ${soulRankName(trial.toRank)} waits. ${why}` : `Your soul is ready for the trial of ${soulRankName(trial.toRank)}.`, press: button('trial', `The trial of ${soulRankName(trial.toRank)}`) };
  }
  if (nurturing(s)) return { say: 'You are nurturing the soul.', press: nurtureButton(s) };
  const why = nurtureBlocker(s);
  return { say: why ?? (s.soul.rank === 0 ? 'Your soul has not yet been sensed. Sit with it.' : 'Sit with your soul, and it grows.'), press: why ? null : nurtureButton(s) };
}

function outlook(g: Game): string {
  const o = soulOutlook(g);
  if (!o || o.next.sec === 0 || nurtureBlocker(g.state)) return '';
  const next = o.next.sec === null ? '' : `Next: ${o.next.what} in ${about(o.next.sec)}. `;
  return `${next}${o.stop ? `Stops first: ${o.stop}.` : ''}`.trim();
}

export function soulHome(g: Game): Page {
  const s = g.state;
  const why = closed(s);
  if (why) return { title: 'Your soul', sub: '', text: [], notes: [plain(why)], buttons: [] };
  const { soul } = s;
  const step = nextStep(s);
  const doors = [
    button('sit', 'How you sit', sittingDeep(s) ? 'Deep, with Soul Essence' : 'Still, and free'),
    button('methods:0', 'Your Soul Manual', soul.method ? methodName(soul.method) : 'None held'),
    ...(soul.rank > 0 || s.legacy.soulMemory?.earned ? [button('powers', 'What your soul gives you')] : []),
    button('sense', 'Your spiritual sense', senseTier(spiritualSense(s)).name),
    ...(mendingCost(s) ? [button('mend', 'Mend the soul')] : []),
    button(`realms:${Math.floor(Math.max(0, soul.rank - 1) / FEW)}`, 'The realms of the soul'),
  ];
  return {
    title: 'Your soul', sub: soulStageName(s), text: soul.rank > 0 ? [SOUL_RANK_BY[soul.rank].trait] : ['The third road, beside qi and the body.'],
    notes: [
      step.say,
      ...(soul.rank > 0 ? [`Soul force ${amount(soul.force)} of ${amount(stageForce(soul.rank))}. Clarity ${Math.floor(soul.clarity)} of ${CLARITY_MAX}. ${outlook(g)}`] : []),
    ].map(plain),
    buttons: [...(step.press ? [step.press] : []), ...doors.filter((d) => d.id !== step.press?.id)],
  };
}

// ── Sitting with it ─────────────────────────────────────────────────────────────────────────────

/** What helps while nurturing the soul and can be kept up: those kept first, then those held. */
const helps = (s: GameState): string[] => {
  const fits = (id: string): boolean => !!autoBuffOf(id) && autoBuffWhen(id) === 'nurtureSoul';
  const kept = s.autoBuffs.filter(fits);
  return [...kept, ...Object.keys(s.bank).filter((id) => s.bank[id] > 0 && fits(id) && !kept.includes(id)).sort(compareItems)];
};

/** The way they sit now, and what it costs and gives. */
function sittingLine(s: GameState): string {
  const still = Math.round(STILL_PACE * 100);
  if (atPeak(s) && s.soul.clarity < CLARITY_MAX) return 'Your soul force is full. To nurture it now is a free Still sitting that restores Clarity.';
  if (sittingDeep(s)) return `Deep: the full pace, paid with Soul Essence, and it clouds Clarity. What you hold above your reserve pays for about ${duration(deepHoursFunded(s) * 3600)}.`;
  if (s.soul.deep) return `You hold no Soul Essence above your reserve, so you sit Still, at ${still}% of the pace, until you do.`;
  return `Still: free, at ${still}% of the full pace, and it restores Clarity. It works behind a sealed door too.`;
}

function sitPage(g: Game): Page {
  const s = g.state;
  const { soul } = s;
  const fuel = soulFuel(s);
  const cmp = sittingCompare(s);
  const deepWhy = deepBlocker(s);
  const held = haveForCost(s, INCENSE_ID);
  const pills = haveForCost(s, SOUL_PILL);
  const src = soul.rank > 0 && spendableEssence(s) < 1 ? usableSources(s, fuel).find((x) => x.ok && x.page) : undefined;
  return {
    title: 'How you sit', sub: soulStageName(s), text: [sittingLine(s)],
    notes: [
      `${fmt(sittingRate(s), 2)} soul force a second as you sit now. Clarity ${Math.floor(soul.clarity)} of ${CLARITY_MAX}.`,
      ...(cmp ? [`This stage: Still in ${duration(cmp.stillSec)}, or Deep in ${duration(cmp.deepSec)} for about ${amount(cmp.deepEssence)} ${itemName(fuel)}. ${cmp.fundedSec <= 0 ? 'You hold none above your reserve.' : cmp.fundedSec >= cmp.deepSec ? 'What you hold covers it.' : `What you hold pays for ${duration(cmp.fundedSec)}, then you sit Still.`}`] : []),
      ...(src ? [`Nearest ${itemName(fuel)}: ${src.text}${src.chance ? ' (not certain)' : ''}.`] : []),
      ...(soul.incense ? ['Incense burns through this stage: Deep no longer clouds the sea, and the soul goes a fifth faster.'] : []),
    ].map(plain),
    buttons: [
      nurtureButton(s),
      soul.deep ? button('still', 'Sit Still', 'Free, and it restores Clarity.') : button('deep', 'Sit Deep', deepWhy ?? 'The full pace, paid with Soul Essence.', !deepWhy),
      ...(soul.rank > 0 && !soul.incense ? [button(`incense:${soul.rank}:${soul.stage}`, `Light ${itemName(INCENSE_ID)}`, held < 1 ? 'You have none. It is brewed at alchemy.' : `It burns through this stage. You have ${amount(held)}.`, held >= 1)] : []),
      ...(soul.rank > 0 && soul.clarity < PERSONAL_CLARITY ? [steadyButton(pills)] : []),
      button('reserve', 'Keep back Soul Essence', soul.reserve ? `Keeping ${amount(soul.reserve)}` : 'Keeping none'),
      ...(helps(s).length ? [button('helps:0', 'What helps while nurturing', `${s.autoBuffs.length} of ${AUTO_BUFFS_MAX} kept up`)] : []),
      back('home'),
    ],
  };
}

const steadyButton = (held: number): Button => button(`steady:${held}`, 'Steady the soul', held < 1 ? `It takes a ${itemName(SOUL_PILL)}, and you have none.` : `One ${itemName(SOUL_PILL)} restores ${PILL_CLARITY} Clarity. You have ${amount(held)}.`, held >= 1);

function reservePage(g: Game): Page {
  const s = g.state;
  const fuel = soulFuel(s);
  const held = haveForCost(s, fuel);
  const now = s.soul.reserve;
  const choices = [...new Set([0, Math.floor(held / 4), Math.floor(held / 2), held])].filter((n) => n !== now);
  return {
    title: `Keep back ${itemName(fuel)}`, sub: now ? `Keeping ${amount(now)}` : 'Keeping none', text: ['Sittings, seclusion and the Astral Dao never spend below what you keep.'], notes: [`You have ${amount(held)}.`],
    buttons: [...choices.map((n) => button(`keep:${n}`, n === 0 ? 'Keep none' : n === held ? `Keep all ${amount(n)}` : `Keep ${amount(n)}`)), back('sit')],
  };
}

function helpsPage(g: Game, n: number): Page {
  const s = g.state;
  const all = helps(s);
  if (!all.length) return sitPage(g);
  const full = s.autoBuffs.length >= AUTO_BUFFS_MAX;
  const { shown, more } = part(all, n, 'helps');
  return {
    title: 'What helps while nurturing', sub: `${s.autoBuffs.length} of ${AUTO_BUFFS_MAX} kept up`, text: ['Kept up, each is taken again as its bonus runs out while you nurture the soul, never past your toxicity limit.'], notes: [],
    buttons: [
      ...shown.map((id) => {
        if (keptUp(s, id)) return button(`down:${id}`, `Stop keeping up the ${itemName(id)}`, `${autoBuffStatus(g, id).label}.`);
        return button(`up:${id}`, `Keep up the ${itemName(id)}`, full ? `You keep ${AUTO_BUFFS_MAX} up already.` : `You have ${amount(itemCount(s, id))}.`, !full);
      }),
      ...more, back('sit'),
    ],
  };
}

// ── The memory in the sea, and the trials ───────────────────────────────────────────────────────

function anchorPage(g: Game): Page {
  if (!needsAnchor(g.state)) return soulHome(g);
  return {
    title: 'The Sea of Consciousness', sub: '', text: ['Behind your eyes, a sea, dark and very still. Place one memory in it, to stand on. The trials ahead will answer from it.'], notes: [],
    buttons: [...SOUL_ANCHORS.map((a) => button(`memory:${a.id}`, a.name, a.line)), back('home')],
  };
}

/** Asked before it is placed: there is no taking it back. */
function memoryPage(g: Game, id: string): Page {
  const a = needsAnchor(g.state) ? SOUL_ANCHORS.find((x) => x.id === id) : undefined;
  if (!a) return anchorPage(g);
  return { title: `Place ${a.name.charAt(0).toLowerCase()}${a.name.slice(1)}?`, sub: '', text: [a.line], notes: ['One memory is placed, once. It cannot be changed for the rest of this life.'], buttons: [button(`place:${id}`, 'Place this memory'), back('anchor')] };
}

function trialPage(g: Game): Page {
  const s = g.state;
  const trial = trialAhead(s);
  if (!trial) return soulHome(g);
  const why = soulTrialBlocker(s);
  const stakes = soulTrialStakes(s, duration);
  const said = (i: number): string => {
    const line = trialCheckLine(g, trialChoices(s, trial.toRank)[i]);
    if (s.legacy.soulMemory?.toRank === trial.toRank && s.legacy.soulMemory.choice === i) return 'Remembered from another life: it passes';
    return `${line.text}${line.met === false ? ', not met' : line.met ? ', met' : `: ${an(chancePct(trialChance(g, trial.toRank, i)))} chance`}`;
  };
  return {
    title: trial.title, sub: `The trial of ${soulRankName(trial.toRank)}`, text: [plain(trial.text)],
    notes: [
      ...(why ? [why] : []),
      ...(stakes ? [stakes.which, stakes.fail, stakes.clue ?? '', stakes.remnant ?? ''] : []),
      ...(s.soul.shaken ? [`Last time: ${s.soul.shaken}`] : []),
    ].map(plain).filter(Boolean),
    buttons: [
      ...trialChoices(s, trial.toRank).map((c, i) => button(`answer:${trial.toRank}:${i}`, c.label, `${said(i)}.${s.soul.rank >= SOUL_LAMP_RANK ? ` By the lamp’s light: ${c.pass}` : ''}`, !why && trialChance(g, trial.toRank, i) > 0)),
      ...(s.soul.clarity < CLARITY_FOR_TRIAL ? [nurtureButton(s), steadyButton(haveForCost(s, SOUL_PILL))] : []),
      ...(why && mendDue(s) ? [button('mend', 'Mend the soul')] : []),
      back('home'),
    ],
  };
}

// ── The manual ──────────────────────────────────────────────────────────────────────────────────

/** The manuals they have, then those with a scroll of their own still to be found. */
function methodsPage(g: Game, n: number): Page {
  const s = g.state;
  const known = [...new Set(knownSoulMethods(s))];
  const rest = SOUL_METHODS.filter((m) => m.own && !known.includes(m.techniqueId)).map((m) => m.techniqueId);
  const { shown, more } = part([...known, ...rest], n, 'methods');
  return {
    title: 'Your Soul Manual', sub: s.soul.method ? methodName(s.soul.method) : 'None held', text: ['The way your soul is nurtured: a pace, and what it gives as the soul climbs.'],
    notes: known.length ? [] : ['None yet. Everyone is given Still Pond Meditation at Spirit Gathering. The others are found as scrolls on the bosses of their realm.'],
    buttons: [
      ...shown.map((id) => button(`method:${id}`, methodName(id), `${SOUL_FOCUS[SOUL_METHOD_BY[id].focus].name}, pace ×${SOUL_METHOD_BY[id].pace}${id === s.soul.method ? '. Held' : known.includes(id) ? '' : '. Not found yet'}`)),
      ...more, ...(s.soul.method ? [button('hold:none', 'Hold none')] : []), back('home'),
    ],
  };
}

function methodPage(g: Game, id: string): Page {
  const s = g.state;
  if (!Object.hasOwn(SOUL_METHOD_BY, id)) return methodsPage(g, 0);
  const m = SOUL_METHOD_BY[id];
  const known = knownSoulMethods(s).includes(id);
  if (!known && !m.own) return methodsPage(g, 0);
  const held = s.soul.method === id;
  const yours = s.soul.method && Object.hasOwn(SOUL_METHOD_BY, s.soul.method) ? SOUL_METHOD_BY[s.soul.method] : null;
  return {
    title: methodName(id), sub: held ? 'Held' : known ? '' : 'Not found yet', text: [SOUL_FOCUS[m.focus].line],
    notes: [
      `${SOUL_FOCUS[m.focus].name}, pace ×${m.pace}.`,
      ...(m.own ? [m.own.gives, m.own.drawback] : []),
      ...(known ? [] : [methodSource(id) ?? '']),
      ...(known && !held && yours ? [`Against yours: pace ×${m.pace} for ×${yours.pace}, ${SOUL_FOCUS[m.focus].name} for ${SOUL_FOCUS[yours.focus].name}.`] : []),
    ].map(plain).filter(Boolean),
    buttons: [...(known && !held ? [button(`hold:${id}`, 'Hold this manual')] : []), back('methods:0')],
  };
}

// ── What the soul gives, and what it can do ─────────────────────────────────────────────────────

type Choice = 'centre' | 'mark' | 'carry';
/** The three things a later realm lets them set: what may be chosen, what is chosen, and the realm it opens at. */
const CHOICES: Record<Choice, { rank: number; title: string; text: (s: GameState) => string; all: (s: GameState) => { id: string; name: string }[]; now: (s: GameState) => string | null; set: (g: Game, id: string | null) => void }> = {
  centre: {
    rank: PALACE_RANK, title: 'The art at the palace’s centre', text: (s) => `The soul art placed there strikes at ×${fmt(palaceArtMult(s.soul.rank), 2)}.`,
    all: (s) => s.player.learnedTechniques.filter((id) => TECHNIQUES[id]?.path === 'soul').map((id) => ({ id, name: TECHNIQUES[id].name })), now: (s) => s.soul.palaceArt, set: (g, id) => g.setSoulPalaceArt(id),
  },
  mark: {
    rank: IMPRINT_RANK, title: 'The Dao on your avatar', text: () => SOUL_RANK_BY[IMPRINT_RANK].gives ?? '',
    all: (s) => ALL_DAO_ORDER.filter((id) => (s.daos[id]?.level ?? 0) > 0 || (s.daos[id]?.percent ?? 0) > 0).map((id) => ({ id, name: daoName(id) })), now: (s) => s.soul.imprint, set: (g, id) => g.setSoulImprint(id),
  },
  carry: {
    rank: KEEP_ART_RANK, title: 'The art carried through rebirth', text: () => SOUL_RANK_BY[KEEP_ART_RANK].gives ?? '',
    all: (s) => s.player.learnedTechniques.filter((id) => TECHNIQUES[id] && !TECHNIQUES[id].innate).map((id) => ({ id, name: TECHNIQUES[id].name })), now: (s) => s.legacy.soulKept ?? null, set: (g, id) => g.setSoulKeptArt(id),
  },
};
const daoName = (id: string): string => DAOS[id as DaoId]?.name ?? 'A Dao of your own';
const nameOf = (id: Choice, held: string | null): string => (held === null ? 'None' : id === 'mark' ? daoName(held) : (TECHNIQUES[held]?.name ?? 'None'));

function powersPage(g: Game): Page {
  const s = g.state;
  const { soul } = s;
  const memory = s.legacy.soulMemory;
  if (soul.rank < 1 && !memory?.earned) return soulHome(g);
  const strike = soulDamageBonusPct(soul.rank, soul.stage);
  const keeps = soulKeepsPct(soul.rank, soul.stage);
  const mods = soulModifiers(s);
  const scout = scoutBlocker(s);
  const world = worldBlocker(s);
  return {
    title: 'What your soul gives you', sub: soulStageName(s), text: soul.rank > 0 && SOUL_RANK_BY[soul.rank].gives ? [plain(SOUL_RANK_BY[soul.rank].gives ?? '')] : [],
    notes: [
      ...(mods.length ? [`${mods.map((m) => describeModifier(m.key, m.value)).join(', ')}.`] : []),
      ...(strike > 0 ? [`Your soul blows strike ${strike}% harder.${soulGuardHeld(s) ? ' Soul Guard catches the first soul blow of every fight.' : ''}`] : []),
      keeps > 0
        ? `A steady soul: a failed breakthrough or a lost storm takes ${keeps}% less of your cultivation, and this grows to ${SOUL_KEEPS_CAP}%.`
        : `From Awakened Soul, a failed breakthrough or a lost storm takes ${SOUL_KEEPS_PCT}% less of your cultivation for each soul realm, to ${SOUL_KEEPS_CAP}%.`,
      `Each realm from Awakened Soul on adds ${IMPRINTS_PER_SOUL_RANK} Dao Imprints to what this life pays when it ends.`,
    ].map(plain),
    buttons: [
      ...(soul.rank >= SCOUT_RANK ? [button('scout', 'Walk out of the body and scout', scout ?? 'Once a day.', !scout)] : []),
      ...(soul.rank >= WORLD_SOUL_RANK ? [button('reach', 'Reach out into the world', world ?? 'Once a day.', !world)] : []),
      ...(Object.keys(CHOICES) as Choice[]).filter((k) => soul.rank >= CHOICES[k].rank).map((k) => button(`${k}s:0`, CHOICES[k].title, nameOf(k, CHOICES[k].now(s)))),
      ...(memory?.earned ? [button('eternal:0', 'Eternal Memory', carried(s) ? 'You carry an answer.' : 'Choose an answer to carry.')] : []),
      back('home'),
    ],
  };
}

function choicePage(g: Game, kind: Choice, n: number): Page {
  const s = g.state;
  const c = CHOICES[kind];
  if (s.soul.rank < c.rank) return powersPage(g);
  const now = c.now(s);
  const all = c.all(s).filter((x) => x.id !== now);
  const { shown, more } = part(all, n, `${kind}s`);
  return {
    title: c.title, sub: nameOf(kind, now), text: [plain(c.text(s))], notes: all.length || now ? [] : ['You have nothing yet to choose from.'],
    buttons: [...shown.map((x) => button(`${kind}:${x.id}`, x.name)), ...more, ...(now ? [button(`${kind}:none`, 'Choose none')] : []), back('powers')],
  };
}

/** The answer Eternal Memory carries, in words, or empty. */
function carried(s: GameState): string {
  const m = s.legacy.soulMemory;
  const t = m?.earned && m.toRank != null ? SOUL_TRIAL_TO[m.toRank] : undefined;
  return t && m?.choice != null && t.choices[m.choice] ? `You carry “${t.choices[m.choice].label}” from ${t.title} into every life: that trial passes on that answer.` : '';
}

function eternalPage(g: Game, n: number): Page {
  const s = g.state;
  if (!s.legacy.soulMemory?.earned) return powersPage(g);
  const { shown, more } = part(Object.values(SOUL_TRIAL_TO), n, 'eternal');
  return {
    title: 'Eternal Memory', sub: '', text: [plain(carried(s) || 'The Eternal Soul is whole. Choose one answer to carry into every life after: that trial will pass on it.')], notes: [],
    buttons: [...shown.map((t) => button(`answers:${t.toRank}`, t.title, `The trial of ${soulRankName(t.toRank)}`)), ...more, back('powers')],
  };
}

function answersPage(g: Game, toRank: number): Page {
  const s = g.state;
  const t = s.legacy.soulMemory?.earned && Object.hasOwn(SOUL_TRIAL_TO, toRank) ? SOUL_TRIAL_TO[toRank] : null;
  if (!t) return eternalPage(g, 0);
  const m = s.legacy.soulMemory;
  return {
    title: t.title, sub: `The trial of ${soulRankName(toRank)}`, text: [plain(t.text)], notes: ['One answer is carried at a time.'],
    buttons: [...t.choices.map((c, i) => (m?.toRank === toRank && m.choice === i ? button('eternal:0', c.label, 'You carry this one.') : button(`remember:${toRank}:${i}`, c.label))), back('eternal:0')],
  };
}

// ── Sense, mending, and the realms ──────────────────────────────────────────────────────────────

function sensePage(g: Game): Page {
  const s = g.state;
  const { soul } = s;
  const sense = spiritualSense(s);
  const tier = senseTier(sense);
  const last = soul.stage === SOUL_STAGES.length - 1;
  const gain = soul.rank === 0 ? soulSense(1, 0) : last ? soulSense(soul.rank + 1, 0) - soulSense(soul.rank, soul.stage) : soulSense(soul.rank, soul.stage + 1) - soulSense(soul.rank, soul.stage);
  const realmNext = last || soul.rank === 0;
  const more = gain > 0 && !!SOUL_RANK_BY[soul.rank + (realmNext ? 1 : 0)];
  const next = SENSE_TIERS.find((t) => t.min > sense);
  const slots = next ? Math.floor(next.min / SENSE_PER_TREASURE_SLOT) : 0;
  const margin = senseMargin(s, s.player.realm);
  return {
    title: 'Your spiritual sense', sub: `${amount(sense)}: ${tier.name}`, text: [plain(tier.description)],
    notes: [
      `Opportunities +${opportunityBonusPct(sense)}%, soul defence +${amount(soulDefenceFromSense(sense))}, ${times(senseTreasureSlots(s), 'extra treasure slot')}. You notice ${Math.round(awareness(s) * 100)}% of ambushes.`,
      `Your margin over a foe of your realm is ${amount(margin)}. At ${MARGIN_SEE_BLOW} you see a boss’s blow coming, and it takes 10% less. At ${MARGIN_SEE_DOOR} you see behind both doors of a secret realm’s fork.`,
      ...(more ? [`The next ${realmNext ? 'realm' : 'stage'} of the soul adds ${gain}.`] : []),
      ...(next ? [`Then ${next.name}, at ${amount(next.min)}: opportunities +${opportunityBonusPct(next.min)}%, ${Math.round(ambushAwareness(next.min) * 100)}% of ambushes noticed, soul defence +${amount(soulDefenceFromSense(next.min))}${slots > senseTreasureSlots(s) ? `, ${times(slots, 'extra treasure slot')}` : ''}.`] : []),
      `It comes from ${senseBreakdown(s).map((b) => `${b.label} +${amount(b.value)}`).join(', ')}.`,
    ].map(plain),
    buttons: [back('home')],
  };
}

function mendPage(g: Game): Page {
  const s = g.state;
  const cost = mendingCost(s);
  const talent = soulTalent(s);
  if (!cost) return soulHome(g);
  const why = mendBlocker(s);
  return {
    title: 'Mend the soul', sub: strengthName(s), text: [`Yours goes no higher than ${soulRankName(talent.ceiling)}. Mended, it becomes ${SOUL_STRENGTHS.find((x) => x.id === cost.to)?.name ?? cost.to}: a faster pace, and a higher realm it may reach.`],
    notes: [`It asks for ${realmTitle(cost.realmReq)}, and spends ${cost.items.map((i) => `${amount(i.qty)} ${itemName(i.itemId)} (you have ${amount(haveForCost(s, i.itemId))})`).join(', ')}.`],
    buttons: [button(`mended:${cost.to}`, 'Mend it', why ?? '', !why), back('home')],
  };
}

function realmsPage(g: Game, n: number): Page {
  const s = g.state;
  const { ceiling } = soulTalent(s);
  const { shown, more } = part(SOUL_RANKS, n, 'realms', FEW);
  return {
    title: 'The realms of the soul', sub: s.soul.rank > 0 ? `You stand in ${soulRankName(s.soul.rank)}, realm ${s.soul.rank} of ${SOUL_RANKS.length}` : soulRankName(0), text: [],
    notes: shown.map((r) => plain(`${r.rank}. ${r.name}, ${s.soul.rank >= r.rank ? 'reached' : `from ${rankNeeds(r.rank)}${r.rank > ceiling ? ', and it needs a mended soul' : ''}`}. ${r.gives ?? ''}`)),
    buttons: [...more, back('home')],
  };
}

// ── The presses ─────────────────────────────────────────────────────────────────────────────────

export function soulPress(g: Game, id: string): Came {
  const s = g.state;
  const { soul } = s;
  const [verb, ...rest] = id.split(':');
  const tail = rest.join(':');
  const n = /^\d{1,4}$/.test(tail) ? Number(tail) : 0;
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  if (closed(s) || verb === 'home') return show(soulHome(g));
  switch (verb) {
    case 'nurture': return nurturing(s) || nurtureBlocker(s) ? show(soulHome(g)) : pressed(() => g.nurtureSoul(), () => soulHome(g));
    case 'stop': return nurturing(s) ? pressed(() => g.meditate(), () => soulHome(g)) : show(soulHome(g));

    case 'sit': return show(sitPage(g));
    case 'reserve': return show(reservePage(g));
    case 'helps': return show(helpsPage(g, n));
    case 'deep': return soul.deep || deepBlocker(s) ? show(sitPage(g)) : pressed(() => g.setSoulDeep(true), () => sitPage(g));
    case 'still': return soul.deep ? pressed(() => g.setSoulDeep(false), () => sitPage(g)) : show(sitPage(g));
    case 'incense':
      return soul.rank < 1 || soul.incense || tail !== `${soul.rank}:${soul.stage}` || haveForCost(s, INCENSE_ID) < 1 ? show(sitPage(g)) : pressed(() => g.lightIncense(), () => sitPage(g));
    case 'steady': {
      const held = haveForCost(s, SOUL_PILL);
      return soul.rank < 1 || soul.clarity >= PERSONAL_CLARITY || held < 1 || tail !== String(held) ? show(sitPage(g)) : pressed(() => g.steadySoul(), () => sitPage(g));
    }
    case 'keep': return /^\d{1,12}$/.test(tail) ? pressed(() => g.setSoulReserve(Number(tail)), () => sitPage(g)) : show(reservePage(g));
    case 'up': return helps(s).includes(tail) && !keptUp(s, tail) ? pressed(() => g.toggleAutoBuff(tail), () => helpsPage(g, 0)) : show(helpsPage(g, 0));
    case 'down': return helps(s).includes(tail) && keptUp(s, tail) ? pressed(() => g.toggleAutoBuff(tail), () => helpsPage(g, 0)) : show(helpsPage(g, 0));

    case 'anchor': return show(anchorPage(g));
    case 'memory': return show(memoryPage(g, tail));
    case 'place': return needsAnchor(s) && SOUL_ANCHORS.some((a) => a.id === tail) ? pressed(() => g.chooseSoulAnchor(tail), () => soulHome(g)) : show(anchorPage(g));
    case 'trial': return show(trialPage(g));
    case 'answer': {
      const trial = trialAhead(s);
      const i = /^\d$/.test(rest[1] ?? '') ? Number(rest[1]) : -1;
      if (!trial || rest[0] !== String(trial.toRank) || soulTrialBlocker(s) || !trialChoices(s, trial.toRank)[i] || trialChance(g, trial.toRank, i) <= 0) return show(trialPage(g));
      let said = { ok: false, text: '' };
      const toast = chronicled(g, () => (said = g.attemptSoulTrial(i)));
      return show({ title: trial.title, sub: said.ok ? 'You passed' : 'You did not pass', text: [plain(said.text)], notes: [], buttons: [...(said.ok ? [] : [button('trial', 'The trial again')]), back('home')] }, toast);
    }

    case 'methods': return show(methodsPage(g, n));
    case 'method': return show(methodPage(g, tail));
    case 'hold':
      if (tail !== 'none' && !knownSoulMethods(s).includes(tail)) return show(methodPage(g, tail));
      return soul.method === (tail === 'none' ? null : tail) ? show(methodsPage(g, 0)) : pressed(() => g.setSoulMethod(tail === 'none' ? null : tail), () => methodsPage(g, 0));

    case 'powers': return show(powersPage(g));
    case 'scout': return scoutBlocker(s) ? show(powersPage(g)) : pressed(() => g.scoutWithSoul(), () => powersPage(g));
    case 'reach': return worldBlocker(s) ? show(powersPage(g)) : reach(g);
    case 'centres': return show(choicePage(g, 'centre', n));
    case 'marks': return show(choicePage(g, 'mark', n));
    case 'carrys': return show(choicePage(g, 'carry', n));
    case 'centre':
    case 'mark':
    case 'carry': {
      const c = CHOICES[verb];
      const to = tail === 'none' ? null : tail;
      if (soul.rank < c.rank || c.now(s) === to || (to !== null && !c.all(s).some((x) => x.id === to))) return show(choicePage(g, verb, 0));
      return pressed(() => c.set(g, to), () => powersPage(g));
    }
    case 'eternal': return show(eternalPage(g, n));
    case 'answers': return show(answersPage(g, n));
    case 'remember': {
      const [to, i] = /^\d{1,3}:\d$/.test(tail) ? tail.split(':').map(Number) : [-1, -1];
      const m = s.legacy.soulMemory;
      if (!m?.earned || !SOUL_TRIAL_TO[to]?.choices[i] || (m.toRank === to && m.choice === i)) return show(eternalPage(g, 0));
      return pressed(() => g.chooseSoulMemory(to, i), () => eternalPage(g, 0));
    }

    case 'sense': return show(sensePage(g));
    case 'mend': return show(mendPage(g));
    case 'mended': return mendingCost(s)?.to !== tail || mendBlocker(s) ? show(mendPage(g)) : pressed(() => g.mendSoul(), () => soulHome(g));
    case 'realms': return show(realmsPage(g, n));
    default: return show(soulHome(g));
  }
}

/** Reaching out can find nobody to answer, and the day is not spent then. */
function reach(g: Game): Came {
  let ok = false;
  const toast = chronicled(g, () => (ok = g.reachWithSoul()));
  return came({ toast: toast || (ok ? '' : 'Nothing answers just now.'), page: powersPage(g) });
}
