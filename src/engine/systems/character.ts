import { birthLuckCap, holds } from './disciplines';
import { ancestralOptions, creditFor, deepBonus, deepenRoot, noteBody } from './imprintFortune';
import { impOf } from './imprints';
import { raceFound } from './races';

import { RACE_BY_ID, isRaceId, type RaceId } from '../../data/races';
import { rollBirthBody, rollSleepingBody } from './ascent';
import { MANUALS } from '../../data/manuals';
import { ORDINARY_BODY } from '../../data/physiqueRanks';
import { PATHS, TECHNIQUE_LIST } from '../../data/combat';
import type { MartialPathId } from '../../data/types';
import { REALMS } from '../../data/realms';
import { BASE_ELEMENTS, BREADTH_INSIGHT_PER_ROOT_PCT, DEPTH_PER_ROOT_PCT, giftShare, PURITY_FLOOR, ROOT_COUNT, ROOT_GIFTS, ROOT_GRADES, rootPace, VARIANT_BASE } from '../../data/roots';
import type { BaseElement, Element, Modifier, RootGrade } from '../../data/types';
import { chance, randInt, weightedPick, type RngState } from '../rng';
import { HEAVEN_ROOT_CHANCE } from '../../data/legacy';
import type { GameContext, GameState, SpiritRoot } from '../state';
import type { Gender } from '../../data/pronouns';
import { STARTING_AGE } from '../../data/time';
import { familyName } from './clan';
import { addItem } from './inventory';
import { birthPerks } from './legacy';


/** Salts the sleeping body's own stream (stage 54), apart from the life's shared one. */
const SLEEPING_SEED_SALT = 0x51ee9;

export function rollSpiritRoot(rng: RngState, purityBonus = 0): SpiritRoot {
  const grades = Object.keys(ROOT_GRADES) as RootGrade[];
  const grade = weightedPick(rng, grades, (g) => ROOT_GRADES[g].weight);

  let elements: Element[];
  if (grade === 'variant') {
    const variants: Element[] = ['lightning', 'ice', 'wind'];
    elements = [variants[randInt(rng, 0, variants.length - 1)]];
  } else {
    const pool = [...BASE_ELEMENTS];
    elements = [];
    for (let i = 0; i < ROOT_COUNT[grade]; i++) {
      elements.push(pool.splice(randInt(rng, 0, pool.length - 1), 1)[0]);
    }
  }

  const purityFloor = PURITY_FLOOR[grade];
  return {
    grade,
    elements: elements.map((element) => ({ element, purity: Math.min(100, randInt(rng, purityFloor, 100) + purityBonus) })),
  };
}

/** Child of Heaven (Imprint Tree): the root and element named at birth. */
export interface HeavenRoot {
  grade: RootGrade;
  element: Element;
}

const VARIANT_ELEMENTS: Element[] = ['lightning', 'ice', 'wind'];

/** The elements a root of this grade can be named with: a Variant Root's own three, else the five. */
export function heavenElements(grade: RootGrade): Element[] {
  return grade === 'variant' ? VARIANT_ELEMENTS : [...BASE_ELEMENTS];
}

export function heavenRootValid(choice: HeavenRoot | null | undefined): choice is HeavenRoot {
  return !!choice && choice.grade in ROOT_GRADES && heavenElements(choice.grade).includes(choice.element);
}

/**
 * One test of the spirit root. With Child of Heaven's root named, an even chance gives that grade with
 * the named element among its roots (the others and every purity rolled as ever); else heaven's roll.
 */
export function rollBirthRoot(rng: RngState, purityBonus = 0, choice: HeavenRoot | null = null): SpiritRoot {
  if (!heavenRootValid(choice) || !chance(rng, HEAVEN_ROOT_CHANCE)) return rollSpiritRoot(rng, purityBonus);
  const elements: Element[] = [choice.element];
  if (choice.grade !== 'variant') {
    const pool = BASE_ELEMENTS.filter((e) => e !== choice.element);
    for (let i = 1; i < ROOT_COUNT[choice.grade]; i++) elements.push(pool.splice(randInt(rng, 0, pool.length - 1), 1)[0]);
  }
  const floor = PURITY_FLOOR[choice.grade];
  return { grade: choice.grade, elements: elements.map((element) => ({ element, purity: Math.min(100, randInt(rng, floor, 100) + purityBonus) })) };
}

/** The body a new life is born with (systems/ascent.ts): heaven's now and then, else Mortal or Tempered. */
export function rollPhysique(rng: RngState, chanceBonus = 0): string {
  return rollBirthBody(rng, chanceBonus);
}

export function averagePurity(root: SpiritRoot): number {
  if (!root.elements.length) return 50;
  return root.elements.reduce((s, e) => s + e.purity, 0) / root.elements.length;
}

/** How many elements a root holds. */
export function rootCount(root: SpiritRoot): number {
  return Math.max(1, root.elements.length);
}

/**
 * Cultivation speed from the spirit root: a single root sets the pace, every extra root slows it
 * (data/roots.ts, rootPace), and purity moves it either way.
 */
export function rootMultiplier(root: SpiritRoot, count = rootCount(root)): number {
  return rootPace(count) * (0.5 + averagePurity(root) / 100);
}

/** A root's quality by grade, as talent: what the Heavenly Gates weigh (gates.ts). 1.2 is a Human Root. */
export function rootTalent(root: SpiritRoot): number {
  return ROOT_GRADES[root.grade].mult * (0.5 + averagePurity(root) / 100);
}

export function elementBase(e: Element): BaseElement {
  return e === 'lightning' || e === 'ice' || e === 'wind' ? VARIANT_BASE[e] : e;
}

/** The base elements a root holds, which its mastery covers (a variant counts as its base). */
export function masteredElements(root: SpiritRoot): BaseElement[] {
  return [...new Set(root.elements.map((e) => elementBase(e.element)))];
}

/** One gift from every element held, each spread thinner the more roots share it, and the deeper foundation. */
export function rootModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  return rootGiftSources(state.player.root);
}

/** The gifts of a root, before it is yours (character creation shows them). */
export function rootGiftSources(root: SpiritRoot): { source: string; modifiers: Modifier[] }[] {
  const n = rootCount(root);
  const share = giftShare(n);
  const out = root.elements.map((e) => ({
    source: `${ROOT_GIFTS[e.element].name}${n > 1 ? ` (×${share.toFixed(2)})` : ''}`,
    modifiers: ROOT_GIFTS[e.element].modifiers.map((m) => ({ key: m.key, value: Math.max(1, Math.round(m.value * share)) })),
  }));
  if (n > 1) {
    const pct = DEPTH_PER_ROOT_PCT * (n - 1);
    // A multiplier of its own, apart from every other bonus and from Blood Burning's: added in with
    // the rest, +8% a root was lost among hundreds of percent while a single root's speed multiplied
    // everything (allhailgingging and Chaim, 2026-12-05).
    out.push({ source: `Deeper foundation (${n} roots)`, modifiers: [{ key: 'foundationPct', value: pct }, { key: 'insightPct', value: BREADTH_INSIGHT_PER_ROOT_PCT * (n - 1) }] });
  }
  return out;
}

export const ROOT_REROLLS = 3;

export interface CharacterOptions {
  name: string;
  gender?: Gender | null;
  root: SpiritRoot;
  physique: string | null;
  luck: number;
  manual: string;
  /**
   * The martial path, which is also the weapon style. Chosen once at creation and fixed for the
   * life: a cultivator does not put down the sword at Nascent Soul and take up a spear.
   */
  path: MartialPathId;
  /** Your own two traits (data/natures.ts, roadmap stage 60), if chosen at creation. */
  nature?: string[];
  /** What this life is born as (data/races.ts); human when unsaid. */
  race?: RaceId;
  /** Roots Run Deep (Imprint Tree): the element given the rank's purity once more. */
  deep?: string | null;
  /** Ancestral Physique: a body of a life before, asleep in the blood in place of heaven's roll. */
  ancestral?: string | null;
  /** Hidden Inheritance: take its worth twice over as credit toward the cave, in place of stones. */
  credit?: boolean;
}

export function createCharacter(
  state: GameState,
  opts: CharacterOptions,
): void {
  const p = state.player;
  p.name = opts.name.trim() || 'Nameless Cultivator';
  p.gender = opts.gender ?? null;
  p.root = deepenRoot(opts.root, opts.deep, deepBonus(state));
  const ancestral = opts.ancestral && ancestralOptions(state).includes(opts.ancestral) ? opts.ancestral : null;
  // Ancestral Physique trades heaven's roll for the chosen body, asleep until the first breakthrough.
  p.physique = ancestral ? ORDINARY_BODY : opts.physique;
  // About one life in sixteen carries a body asleep in its blood (roadmap stage 54). Rolled from a
  // stream of its own, so the life's other rolls come out as they would have without it.
  p.sleepingBody = rollSleepingBody({ seed: (state.rng.seed ^ SLEEPING_SEED_SALT) | 0 }, p.physique);
  if (ancestral) {
    p.sleepingBody = ancestral;
    impOf(state).ancestral = ancestral;
  }
  noteBody(state, p.physique);
  // A race found in the world only once it is found (systems/races.ts); anything else is born human.
  p.race = isRaceId(opts.race) && raceFound(state, opts.race) ? opts.race : 'human';
  // A demon is born with heaven's suspicion, and the divine with its favour.
  p.karma = RACE_BY_ID[p.race].karma;
  // The body's history begins with the one it was born with (systems/ascent.ts).
  state.physique.ascent = { target: null, progress: 0, history: p.physique ? [p.physique] : [] };
  // No Star is born with none; a kept No Star lets birth luck reach higher (data/disciplines.ts).
  p.luck = holds(state, 'noStar') ? 0 : Math.max(1, Math.min(birthLuckCap(state), Math.round(opts.luck)));
  if (MANUALS[opts.manual]) {
    p.manual = opts.manual;
    if (!p.learnedManuals.includes(opts.manual)) p.learnedManuals.push(opts.manual);
  }
  // Remembered Arts carries techniques over from a past life.
  p.activePath = opts.path;
  // The starter technique is the one your own path opens with, so every cultivator begins able to
  // do something, and what they can do differs by the choice they just made.
  const opener = TECHNIQUE_LIST.filter((t) => t.path === opts.path && !t.sixPath).sort((a, b) => a.pathLevel - b.pathLevel)[0];
  // Only your own path's opener. Learning a sword form and a fist form regardless of what you
  // chose made the choice mean less than it should.
  p.learnedTechniques = [...new Set([...p.learnedTechniques, ...(opener ? [opener.id] : [])])];
  p.loadout = [opener?.id ?? null, null, null, null];
  p.loadouts[opts.path] = [...p.loadout];
  p.hp = REALMS[0].stats.hp;
  p.bornWorldSec = state.time.worldSec;
  p.livedSec = 0;
  p.ageYears = STARTING_AGE;

  state.bank = {};

  addItem(state, 'minor_healing_pill', 5);
  addItem(state, 'qi_gathering_pill', 2);
  // The weapon your path actually uses. Handing everyone a sword left six of the seven paths
  // starting at MISMATCH_POTENCY with their own techniques refusing to fire.
  const weapon = PATHS[opts.path].starterWeapon ?? 'wooden_sword';
  state.equipment = { weapon, robe: 'hemp_robe', treasure: null };
  // Bare Hands: the starting weapon and robe go in the ring, for a later life's use.
  if (holds(state, 'bareHands')) {
    state.equipment = { weapon: null, robe: null, treasure: null };
    addItem(state, weapon, 1);
    addItem(state, 'hemp_robe', 1);
  }
  // A bow is handed with a quiver, so its first art has something to loose (roadmap stage 41).
  if (opts.path === 'gong') addItem(state, 'bamboo_arrow', STARTER_ARROWS);
  // A puppeteer with a puppet already at its side, and spare parts for its arts.
  // A painter with a stack of paper to paint on.
  if (opts.path === 'hua') addItem(state, 'xuan_sheet', STARTER_ARROWS);
  // A calligrapher with ink to write in.
  if (opts.path === 'shu') addItem(state, 'pine_soot_inkstick', STARTER_ARROWS);
  if (opts.path === 'kuilei') {
    state.puppets.combat = 'puppet_bronzeGuardian';
    addItem(state, 'wooden_parts', STARTER_ARROWS);
  }
  for (const id of [weapon, 'hemp_robe']) state.codex.items[id] = (state.codex.items[id] ?? 0) + 1;
  state.autoHeal = { itemId: 'minor_healing_pill', thresholdPct: 40, heldDay: -1 };
  const inherited = birthPerks(state).stones;
  state.spiritStones = 20 + (opts.credit && inherited ? 0 : inherited);
  if (opts.credit && inherited) impOf(state).credit = creditFor(inherited);
  state.created = true;
}

/** The bamboo arrows a new archer is handed. */
export const STARTER_ARROWS = 60;

export const CHARACTER_NAME_MAX = 24;

/**
 * A new name for your cultivator. Everything that reads the name follows it; children who carry the
 * family name it gave them take the new one too (Inirlan).
 */
export function renameCharacter(g: GameContext, name: string): boolean {
  const s = g.state;
  const clean = name.replace(/\s+/g, ' ').trim().slice(0, CHARACTER_NAME_MAX);
  if (!clean || clean === s.player.name) return false;
  const was = familyName(s);
  s.player.name = clean;
  const now = familyName(s);
  if (was !== now) for (const c of s.clan.children) if (c.name.startsWith(`${was} `)) c.name = `${now} ${c.name.slice(was.length + 1)}`;
  g.log(`You take a new name: ${clean}.`, 'info');
  g.invalidate();
  return true;
}
