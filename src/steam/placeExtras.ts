// What a place of the Steam world offers beside recipes (places.ts): the readings and the star mansions at the
// Heaven-Worship Altar, the eggs and the beasts at the beast yard. Each is a button the website's page has, its price,
// its rule and its refusal the engine's; nothing is decided here.
import { BEAST_BY_ID, SPECIES_BY_EGG } from '../data/beasts';
import { MANSIONS, MANSION_BY_ID, READING_BY_ID, READINGS } from '../data/divination';
import { HIDDEN_RECIPES } from '../data/hiddenRecipes';
import { ITEMS } from '../data/items';
import type { SkillId } from '../data/types';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import {
  beastLevel,
  beastLevelCap,
  beastName,
  companionSlotCount,
  eggCheck,
  eggRequirements,
  feedEach,
  feelingOf,
  feedValue,
  findBeast,
  incubatorCount,
  likesDish,
} from '../engine/systems/beasts';
import { attuneCheck, mansionCap, mansionRank, readingBlocker, readingCost } from '../engine/systems/divination';
import { blanksFor, experimentBlocker } from '../engine/systems/hiddenRecipes';
import { skillLevel } from '../engine/systems/skills';
import { describeModifier, duration } from '../ui/format';

export interface Extra {
  id: string;
  name: string;
  /** The second line on its button. */
  line: string;
  open: boolean;
}
export interface ExtraPage {
  title: string;
  about: string;
  makes: string;
  needs: { text: string; met: boolean }[];
  use: { id: string; label: string; text: string; can: boolean }[];
}

/** The lists a craft's place has after its recipes. */
export const EXTRA_KINDS: Partial<Record<SkillId, string[]>> = { divination: ['Readings', 'Star mansions'], beastTaming: ['Eggs', 'Your beasts'], alchemy: ['Experiment'], cuisine: ['Experiment'] };

/** What may be tried at the cauldron and the wok, as on the website's page (SkillPage.tsx, ExperimentPanel). */
const TRIED = ['herb', 'ore', 'wood', 'material'];
/** What both pages say of the recipes still to find: how many there are, and what each wants once their level is near enough to say so. */
function blanksSaid(g: Game, skill: SkillId): string {
  const blanks = blanksFor(g.state, skill);
  const all = HIDDEN_RECIPES.filter((h) => h.action.skill === skill).length;
  const close = blanks.filter((b) => b.close).map((b) => `It wants ${b.h.hint}.`);
  return [`${all - blanks.length} of ${all} found. Each is opened by one unusual ingredient put in the ${skill === 'alchemy' ? 'cauldron' : 'wok'}, and kept for every life.`, ...close].join(' ');
}

/** An opportunity is answered on a page the Steam game has not got: the stars are not asked for one, so nothing is paid for it. */
const NOT_YET = 'fatedMeeting';
const NOT_YET_WHY = 'The Steam game has no way to answer it yet';

/** What the last button here had to say, until another page is opened. */
let word: { page: string; text: string } | null = null;
export const extraWord = (page: string): string => (word?.page === page ? word.text : '');
export function forgetWord(): void {
  word = null;
}

const name = (id: string): string => ITEMS[id]?.name ?? id;
const held = (g: Game, id: string): number => g.state.bank[id] ?? 0;
const dot = (t: string): string => (/[.!?]$/.test(t) ? t : `${t}.`);
/** Opened first, the furthest along at the head; then what comes next. */
const inOrder = <T extends { level: number }>(all: T[], level: number): T[] => [...all.filter((x) => x.level <= level).reverse(), ...all.filter((x) => x.level > level)].sort((a, b) => Number(a.level > level) - Number(b.level > level));

function price(c: { threads: number; fragments: number; years?: number }): string {
  const parts = [`${amount(c.threads)} Fate ${c.threads === 1 ? 'Thread' : 'Threads'}`];
  if (c.fragments) parts.push(`${c.fragments} Star ${c.fragments === 1 ? 'Fragment' : 'Fragments'}`);
  if (c.years) parts.push(`${amount(c.years)} years of life`);
  return parts.join(' and ');
}

const nests = (g: Game): { free: number; all: number } => {
  const all = incubatorCount(g.state);
  return { all, free: g.state.beasts.incubators.slice(0, all).filter((x) => !x).length };
};

export function extras(g: Game, kind: string, skill?: SkillId): Extra[] {
  const s = g.state;
  if (kind === 'Experiment' && skill) {
    // The one just tried stays while its page says what came of it, were it the last of them.
    const told = word?.page.startsWith(`try:${skill}:`) ? word.page.slice(`try:${skill}:`.length) : '';
    const more = blanksFor(s, skill).length > 0;
    return [...new Set([...Object.keys(s.bank), ...(told ? [told] : [])])]
      .filter((id) => (id === told || (more && held(g, id) > 0)) && TRIED.includes(ITEMS[id]?.category ?? '') && !ITEMS[id]?.baseId)
      .sort((a, b) => name(a).localeCompare(name(b)))
      .map((id) => ({ id: `try:${skill}:${id}`, name: name(id), line: `You hold ${amount(held(g, id))}`, open: true }));
  }
  if (kind === 'Readings') {
    return inOrder(READINGS, skillLevel(s, 'divination')).map((r) => {
      const why = r.id === NOT_YET ? NOT_YET_WHY : readingBlocker(s, r.id, Date.now(), g.mods());
      const open = skillLevel(s, 'divination') >= r.level;
      return { id: `reading:${r.id}`, name: r.name, line: !open ? `Needs Divination level ${r.level}` : (why ?? `Costs ${price(readingCost(s, r.id))}`), open };
    });
  }
  if (kind === 'Star mansions') {
    return inOrder([...MANSIONS].sort((a, b) => a.level - b.level), skillLevel(s, 'divination')).map((m) => {
      const check = attuneCheck(s, m.id);
      const open = skillLevel(s, 'divination') >= m.level;
      const cap = mansionCap(s);
      const rank = mansionRank(s, m.id);
      return { id: `mansion:${m.id}`, name: `${m.name} (${m.constellation.name})`, line: !open ? `Needs Divination level ${m.level}` : rank >= cap ? 'Fully attuned' : `Rank ${rank} of ${cap}. ${check.ok ? 'Ready to attune' : check.reason}`, open };
    });
  }
  if (kind === 'Eggs') {
    const all = incubatorCount(s);
    const warm = s.beasts.incubators.slice(0, all).flatMap((x, i) => {
      const species = x ? SPECIES_BY_EGG[x.eggItem] : undefined;
      return x && species ? [{ id: `nest:${i}`, name: name(x.eggItem), line: `In a warm nest: ${Math.min(99, Math.floor((x.progressSec / species.hatchSec) * 100))}%`, open: true }] : [];
    });
    const ring = Object.keys(s.bank)
      .filter((id) => held(g, id) > 0 && SPECIES_BY_EGG[id])
      .map((id) => {
        const check = eggCheck(s, id);
        return { id: `egg:${id}`, name: name(id), line: check.ok ? `You hold ${amount(held(g, id))}` : (check.reason ?? ''), open: check.ok };
      });
    return [...warm, ...ring];
  }
  if (kind === 'Your beasts') {
    return s.beasts.owned.map((b) => ({ id: `beast:${b.uid}`, name: beastName(b), line: `Level ${beastLevel(s, b)} of ${beastLevelCap(s)}${s.beasts.companions.includes(b.uid) ? ', at your side' : ''}`, open: true }));
  }
  return [];
}

/** What to say where a list is empty. */
export function extrasEmpty(g: Game, kind: string, skill?: SkillId): string {
  if (kind === 'Experiment' && skill) return blanksSaid(g, skill);
  if (kind === 'Eggs') return nests(g).all ? 'You hold no eggs. Beasts in the wild leave them now and then.' : 'You hold no eggs, and your abode has no Beast Pen for a nest yet.';
  return kind === 'Your beasts' ? 'No beast is bound to you yet. One hatches from an egg.' : '';
}

/** One of them on a page of its own, or null when there is none. */
export function extraPage(g: Game, id: string): ExtraPage | null {
  const s = g.state;
  const cut = id.indexOf(':');
  const [what, key] = [id.slice(0, cut), id.slice(cut + 1)];
  if (what === 'try') {
    const [skill, item] = key.split(':') as [SkillId, string];
    if (!ITEMS[item] || !EXTRA_KINDS[skill]?.includes('Experiment')) return null;
    const why = experimentBlocker(s, skill, item);
    return {
      title: name(item),
      about: 'Recipes no master teaches',
      makes: blanksSaid(g, skill),
      needs: [{ text: `1 ${name(item)}   (you hold ${amount(held(g, item))})`, met: held(g, item) > 0 }],
      use: [{ id, label: 'Experiment', text: why ? dot(why) : `1× ${name(item)} goes in at once and is spent, whatever comes of it.`, can: !why }],
    };
  }
  if (what === 'reading') {
    const r = READING_BY_ID[key];
    if (!r) return null;
    const cost = readingCost(s, key);
    const why = key === NOT_YET ? NOT_YET_WHY : readingBlocker(s, key, Date.now(), g.mods());
    return {
      title: r.name,
      about: r.text,
      makes: r.buff ? `${r.buff.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}. Once a day.` : 'Once a day.',
      needs: [
        { text: `${amount(cost.threads)} Fate Threads   (you hold ${amount(held(g, 'fate_thread'))})`, met: held(g, 'fate_thread') >= cost.threads },
        ...(cost.fragments ? [{ text: `${cost.fragments} Star ${cost.fragments === 1 ? 'Fragment' : 'Fragments'}   (you hold ${amount(held(g, 'star_fragment'))})`, met: held(g, 'star_fragment') >= cost.fragments }] : []),
        ...(cost.years ? [{ text: `${amount(cost.years)} years of your life`, met: true }] : []),
      ],
      use: [{ id, label: 'Ask the stars', text: why ? dot(why) : '', can: !why }],
    };
  }
  if (what === 'mansion') {
    const m = MANSION_BY_ID[key];
    if (!m) return null;
    const rank = mansionRank(s, key);
    const check = attuneCheck(s, key);
    const gives = (n: number) => m.perRank.map((x) => describeModifier(x.key, x.value * n)).join(', ');
    return {
      title: `${m.name}, of the ${m.constellation.name}`,
      about: m.constellation.description,
      makes: `${rank ? `Rank ${rank} of ${mansionCap(s)}: ${gives(rank)}.` : 'Not attuned yet.'}${rank < mansionCap(s) ? ` Rank ${rank + 1} gives ${gives(rank + 1)}.` : ''}`,
      needs: check.cost
        ? [
            { text: `${amount(check.cost.threads)} Fate Threads   (you hold ${amount(held(g, 'fate_thread'))})`, met: held(g, 'fate_thread') >= check.cost.threads },
            ...(check.cost.fragments ? [{ text: `${check.cost.fragments} Star ${check.cost.fragments === 1 ? 'Fragment' : 'Fragments'}   (you hold ${amount(held(g, 'star_fragment'))})`, met: held(g, 'star_fragment') >= check.cost.fragments }] : []),
          ]
        : [],
      use: [{ id, label: 'Attune', text: check.ok ? '' : dot(check.reason ?? ''), can: check.ok }],
    };
  }
  if (what === 'nest') {
    const x = s.beasts.incubators[Number(key)];
    const species = x ? SPECIES_BY_EGG[x.eggItem] : undefined;
    if (!x || !species) return null;
    return { title: name(x.eggItem), about: species.description, makes: `Kept warm: ${Math.min(99, Math.floor((x.progressSec / species.hatchSec) * 100))}% of the way. It hatches wherever you are.`, needs: [], use: [] };
  }
  if (what === 'egg') {
    const species = SPECIES_BY_EGG[key];
    if (!species || held(g, key) <= 0) return null;
    const { free, all } = nests(g);
    const check = eggCheck(s, key);
    return {
      title: name(key),
      about: ITEMS[key].description,
      makes: `It hatches in about ${duration(species.hatchSec)}, wherever you are.`,
      needs: eggRequirements(s, key).map((r) => ({ text: `${r.label}${r.note && r.status !== 'met' ? ` (${r.note})` : ''}`, met: r.status !== 'outstanding' })),
      use: [{ id, label: 'Settle it in a nest', text: !all ? 'Your abode has no Beast Pen for a nest yet.' : !free ? 'Every nest holds an egg already.' : `${free} of ${all} ${all === 1 ? 'nest is' : 'nests are'} free.`, can: check.ok && free > 0 }],
    };
  }
  if (what === 'beast') {
    const b = findBeast(s, Number(key));
    if (!b) return null;
    const slots = companionSlotCount(s);
    const beside = s.beasts.companions.indexOf(b.uid);
    const free = s.beasts.companions.slice(0, slots).findIndex((x) => x === null);
    // Food it likes first, then the plainest, so nothing dear is what is offered first.
    const food = Object.keys(s.bank)
      .filter((i) => held(g, i) > 0 && feedValue(i) > 0)
      .sort((x, y) => Number(likesDish(b.species, y)) - Number(likesDish(b.species, x)) || feedValue(x) - feedValue(y))
      .slice(0, 3);
    return {
      title: beastName(b),
      about: BEAST_BY_ID[b.species].description,
      makes: `Level ${beastLevel(s, b)}, and it can reach ${beastLevelCap(s)} at your Beast Taming. It feels ${feelingOf(b).name.toLowerCase()}.${food.length ? '' : ' You hold nothing it would eat: mix some feed.'}`,
      needs: [],
      use: [
        ...food.map((i) => ({ id: `feed:${b.uid}:${i}`, label: `Feed it ${name(i)}`, text: `${likesDish(b.species, i) ? 'Its favourite. ' : ''}${amount(Math.round(feedEach(s, i, b.species)))} experience to it. You hold ${amount(held(g, i))}.`, can: true })),
        beside >= 0
          ? { id: `home:${b.uid}`, label: 'Let it rest', text: 'It is at your side.', can: true }
          : { id: `beside:${b.uid}`, label: 'Take it with you', text: !slots ? 'Your abode has no Beast Pen yet, so none can come along.' : free < 0 ? 'Others are at your side already. Let one rest first.' : 'It fights beside you.', can: free >= 0 },
      ],
    };
  }
  return null;
}

/** Press one of those buttons. False when the id is none of these. */
export function extraUsed(g: Game, id: string): boolean {
  const s = g.state;
  const [what, key, more] = id.split(':');
  const last = s.log.at(-1)?.id ?? -1;
  let page = id;
  if (what === 'reading') {
    const told = key === NOT_YET ? null : g.castReading(key);
    word = told ? { page, text: told } : null;
    return true;
  }
  if (what === 'try') g.experiment(key as SkillId, more);
  else if (what === 'mansion') g.attuneMansion(key);
  else if (what === 'egg') {
    const slot = s.beasts.incubators.slice(0, incubatorCount(s)).findIndex((x) => !x);
    if (slot >= 0) g.placeEgg(slot, key);
  } else if (what === 'feed') {
    page = `beast:${key}`;
    g.feedBeast(Number(key), more);
  } else if (what === 'beside') {
    page = `beast:${key}`;
    const slot = s.beasts.companions.slice(0, companionSlotCount(s)).findIndex((x) => x === null);
    if (slot >= 0) g.setCompanion(slot, Number(key));
  } else if (what === 'home') {
    page = `beast:${key}`;
    const slot = s.beasts.companions.indexOf(Number(key));
    if (slot >= 0) g.setCompanion(slot, null);
  } else return false;
  // The Chronicle's own words for it.
  const said = s.log.filter((e) => e.id > last).map((e) => e.text);
  word = said.length ? { page, text: said.join(' ') } : null;
  return true;
}
