// The books of the Steam world (docs/world-plan/interactions.md, "Books"): the first ten titles, and how each page is drawn.
//
// No page is written here. An entry is about records of the game (`of`), its words are theirs (`quote`), and what stands
// under it is said from their numbers at the moment it is read, so a book can never be wrong about the game. Nothing is told
// that the website keeps from them: a craft whose page is shut, a recipe not found, what goes into one above their level, a
// fish not caught, a beast's rare leavings, a land not travelled to.
import { LORE_TIERS } from '../data/beastLore';
import { MONSTERS, REGIONS } from '../data/combat';
import { FIRE_MODES, FIRE_SKILLS, gradesForSkill, PACE_NAMES, QUALITY_SKILLS, type FireMode } from '../data/crafting';
import { GATHER_BY_REGION } from '../data/explore';
import { CROPS, type CropDef } from '../data/farming';
import { BAITS, FISH, WATERS, type FishDef, type WaterDef } from '../data/fishing';
import { GLOSSARY } from '../data/glossary';
import { HUNTING_GROUNDS } from '../data/hunt';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { realmStageName, realmTitle } from '../data/realms';
import { OVERCOMES } from '../data/roots';
import { actionsForSkill, SKILL_ACTIONS, SKILLS } from '../data/skills';
import { SEASON_ORDER, SEASONS } from '../data/time';
import type { BaseElement, MonsterDef, SkillActionDef, SkillId } from '../data/types';
import type { Game } from '../engine/game';
import { amount, andList, sentence, theName } from '../engine/numText';
import type { GameState } from '../engine/state';
import { beastLore, elementMultiplier } from '../engine/systems/combat';
import { growthTarget } from '../engine/systems/farming';
import { caughtHere } from '../engine/systems/fishing';
import { currentRegionId, regionName } from '../engine/systems/map';
import { effectiveInterval } from '../engine/systems/skills';
import { isUnlocked } from '../engine/systems/tutorial';
import { duration } from '../ui/format';
import { itemStatLines } from '../ui/itemStats';
import { byUnlockLevel } from '../ui/recipeFind';
import { recipeFound, recipeKnown, recipeOpen } from '../ui/recipeFound';

/** What a page is about, by the table the record stands in. */
export type Source = 'skill' | 'action' | 'item' | 'crop' | 'season' | 'water' | 'fish' | 'monster' | 'glossary' | 'fire';
export interface Entry {
  id: string;
  name: string;
  /** What it asks, or its rank, on the contents. */
  under: string;
  /** The record's own words, or empty while they are kept from the reader. */
  quote: string;
  /** What a reader can use. */
  facts: string[];
  of: { from: Source; id: string }[];
}
export interface Book {
  id: string;
  title: string;
  kind: string;
  /** The kind of place where it will stand on a shelf. For later: nothing reads it yet. */
  kept: string;
  holds: string;
  /** The website's page about the same things: the book is shut while that is. */
  page: string;
  entries: (g: Game) => Entry[];
  /** What is left out of it for now, or empty. */
  missing: (g: Game) => string;
}

const LAND = 'azureFoothills';
/** How far over their own realm a book runs. */
const AHEAD = 1;

const inReach = (s: GameState, x: { realmReq?: number }): boolean => (x.realmReq ?? 0) <= s.player.realm + AHEAD;
const been = (s: GameState, land: string): boolean => currentRegionId(s) === land || s.map.visited.includes(land);
/** Written up in the codex: they have held one. */
const recorded = (s: GameState, item: string): boolean => !!s.codex.items[item];
const the = (name: string): string => theName(name).replace(/^The /, 'the ');
const level = (skill: SkillId, x: { level: number; realmReq?: number }): string => `${SKILLS[skill].name} level ${x.level}${x.realmReq ? ` and ${realmTitle(x.realmReq)}` : ''}`;
/** A few names, and how many more there are. */
const some = (names: string[], most: number): string => (names.length > most ? `${names.slice(0, most).join(', ')} and ${names.length - most} more` : andList(names));
const things = (list: { itemId: string; qty: number }[]): string => andList(list.map((i) => `${amount(i.qty)} ${itemName(i.itemId)}`));
const further = (all: { realmReq?: number }[], s: GameState): string => (all.every((x) => inReach(s, x)) ? '' : 'What waits further on is written here as your realm rises.');

/** What is made with a thing, as far as they may know: what they can make, and once they have held it what comes later. */
function uses(s: GameState, item: string): string[] {
  const made = byUnlockLevel(Object.values(SKILL_ACTIONS).filter((a) => a.inputs.some((i) => i.itemId === item) && isUnlocked(s, `skill:${a.skill}`) && (recipeFound(s, a) || (recorded(s, item) && recipeKnown(s, a) && inReach(s, a)))));
  return made.length ? [`Goes into ${some(made.map((a) => `${a.name} (${SKILLS[a.skill].name} ${a.level})`), 4)}.`] : [];
}

// ---- What is gathered

function gathered(g: Game, a: SkillActionDef): Entry {
  const s = g.state;
  const main = a.outputs[0].itemId;
  const told = recipeOpen(s, a) || recorded(s, main);
  const lands = Object.keys(GATHER_BY_REGION).filter((r) => GATHER_BY_REGION[r].includes(a.id));
  const known = lands.filter((r) => been(s, r));
  const best = [...SEASON_ORDER.filter((x) => (a.seasonBonusPct?.[x] ?? 0) > 0).map((x) => `in ${SEASONS[x].name.toLowerCase()}`), ...(a.nightBonusPct ? ['at night'] : [])];
  const rare = a.outputs.filter((o) => o.chance !== undefined).map((o) => itemName(o.itemId));
  const crop = CROPS.find((c) => c.seed === main);
  const where = a.skill === 'mining' ? 'Found in' : 'Grows in';
  return {
    id: a.id, name: a.name, under: level(a.skill, a), quote: told ? ITEMS[main].description : '',
    facts: [
      `Asks for ${level(a.skill, a)}.`,
      known.length ? `${where} ${andList(known.map((r) => the(regionName(r))))}.${known.length < lands.length ? ' There is more in lands you have not been to.' : ''}` : `${where} lands you have not been to.`,
      ...(told && best.length ? [`More of it comes ${andList(best)}.`] : []),
      ...(recipeOpen(s, a) ? [`One takes you ${effectiveInterval(g, a).toFixed(1)} s.`, ...(rare.length ? [`Now and then there is ${andList(rare)} with it.`] : [])] : []),
      ...(told ? uses(s, main) : []),
      ...(told && crop && isUnlocked(s, 'skill:farming') ? [`It can be sown too, at ${level('farming', crop)}.`] : []),
      ...(told ? [] : ['What it is good for is written here once you can gather it.']),
    ],
    of: [{ from: 'action', id: a.id }, { from: 'item', id: main }],
  };
}

const herbs = GATHER_BY_REGION[LAND].map((id) => SKILL_ACTIONS[id]).filter((a) => a.skill === 'herbGathering');

// ---- What is made

function recipe(g: Game, a: SkillActionDef): Entry {
  const s = g.state;
  const out = a.outputs[0];
  const open = recipeOpen(s, a);
  const told = open || recorded(s, out.itemId);
  return {
    id: a.id, name: a.name, under: level(a.skill, a), quote: told ? ITEMS[out.itemId].description : '',
    facts: [
      `Asks for ${level(a.skill, a)}.`,
      ...(open ? [`Takes ${things(a.inputs)}.`, `Makes ${things([out])} in ${effectiveInterval(g, a).toFixed(1)} s.`] : ['What goes into it is written here once you can make it.']),
      ...(told ? itemStatLines(out.itemId).map((x) => `${sentence(x).replace(/\.$/, '')}.`) : []),
    ],
    of: [{ from: 'action', id: a.id }, { from: 'item', id: out.itemId }],
  };
}

/** What a craft's page says of the craft itself: its tool and grades, the heat of the fire or the pace of the work, and practice. */
function craftPages(skill: SkillId): Entry[] {
  const grades = gradesForSkill(skill).map((x) => x.name);
  const fire = FIRE_SKILLS.has(skill);
  const modes = Object.keys(FIRE_MODES) as FireMode[];
  const know = GLOSSARY.comprehension;
  return [
    {
      id: 'craft', name: SKILLS[skill].name, under: 'The craft itself', quote: SKILLS[skill].description,
      facts: [`Its tool is the ${QUALITY_SKILLS[skill]}. A better one makes better work${fire ? ', and so does a spirit flame' : ''}.`, `The work comes out in grades: ${andList(grades)}.`],
      of: [{ from: 'skill', id: skill }],
    },
    {
      id: 'fire', name: fire ? 'The heat of the fire' : 'The pace of the work', under: andList(modes.map((m) => (fire ? FIRE_MODES : PACE_NAMES)[m].name)), quote: '',
      facts: modes.map((m) => `${(fire ? FIRE_MODES : PACE_NAMES)[m].name}: ${(fire ? FIRE_MODES : PACE_NAMES)[m].description}`),
      of: modes.map((id) => ({ from: 'fire', id })),
    },
    { id: 'practice', name: know.term, under: 'What practice is worth', quote: know.text, facts: [], of: [{ from: 'glossary', id: 'comprehension' }] },
  ];
}

const known = (g: Game, skill: SkillId): SkillActionDef[] => byUnlockLevel(actionsForSkill(skill).filter((a) => recipeKnown(g.state, a)), (a) => recipeOpen(g.state, a));

/** A craft's first book: the craft, and the recipes that ask for no realm. */
const primer = (id: string, title: string, skill: SkillId, kept: string, holds: string): Book => ({
  id, title, kind: 'Craft primer', kept, holds, page: `skill:${skill}`,
  entries: (g) => [...craftPages(skill), ...known(g, skill).filter((a) => !a.realmReq).map((a) => recipe(g, a))],
  missing: () => '',
});

// ---- Waters and fish

/** The baits a fish has taken, by water: the fish book's own record. */
const taken = (s: GameState, w: WaterDef, f: FishDef): string[] => BAITS.filter((b) => caughtHere(s, `fish_${w.id}_${b.id}`).includes(f.id)).map((b) => b.name);
const landed = (s: GameState, w: WaterDef, f: FishDef): boolean => recorded(s, f.id) || taken(s, w, f).length > 0;

function water(s: GameState, w: WaterDef): Entry {
  const had = w.fish.filter((f) => landed(s, w, f));
  return {
    id: w.id, name: w.name, under: level('fishing', w), quote: '',
    facts: [`Asks for ${level('fishing', w)}.`, had.length ? `You know ${andList(had.map((f) => f.name))} from here.` : 'What bites here is still for you to find.', ...(had.length < w.fish.length ? ['Which bait takes which fish is learned by trying.'] : [])],
    of: [{ from: 'water', id: w.id }],
  };
}

function fishPage(s: GameState, w: WaterDef, f: FishDef): Entry {
  const baits = taken(s, w, f);
  return {
    id: f.id, name: f.name, under: w.name, quote: ITEMS[f.id].description,
    facts: [`Lives in ${the(w.name)}.`, ...(baits.length ? [`It has taken your ${andList(baits)}.`] : []), ...uses(s, f.id)],
    of: [{ from: 'fish', id: f.id }, { from: 'item', id: f.id }],
  };
}

// ---- Crops and seasons

function cropPage(s: GameState, c: CropDef): Entry {
  return {
    id: c.id, name: c.name, under: level('farming', c), quote: ITEMS[c.harvest].description,
    facts: [
      `Asks for ${level('farming', c)}.`,
      `Sown from ${itemName(c.seed)}, and ripe in ${duration(growthTarget(c))} at a plain pace.`,
      `A field bears ${c.yield[0]} to ${c.yield[1]}.${c.bonus ? ` Now and then it hides ${itemName(c.bonus.itemId)}.` : ''}`,
      ...uses(s, c.harvest),
    ],
    of: [{ from: 'crop', id: c.id }, { from: 'item', id: c.harvest }],
  };
}

const seasons = (): Entry[] => SEASON_ORDER.map((id) => ({
  id, name: SEASONS[id].name, under: 'A season', quote: SEASONS[id].description,
  facts: id === 'winter' ? ['The fields stand still until spring, unless a Herb Garden in your abode shelters them.'] : [],
  of: [{ from: 'season', id }],
}));

// ---- Beasts

const BLOWS = { physical: 'Its blows fall on the body.', qi: 'Its blows are of qi.', soul: 'Its blows fall on the soul.' };

function beast(s: GameState, m: MonsterDef): Entry {
  const lore = beastLore(s, m.id);
  const slain = s.stats[`kill_${m.id}`] ?? 0;
  const ground = HUNTING_GROUNDS.find((h) => h.regionId === LAND && (h.king === m.id || h.monsters.includes(m.id)));
  const over = (Object.keys(OVERCOMES) as BaseElement[]).filter((e) => elementMultiplier(e, m.element) > 1);
  // What the hunt tells before the first has fallen: what it often leaves (the combat page's rule).
  const shown = m.loot.filter((l) => slain > 0 || l.chance > 0.1);
  const leaves = [...new Set(shown.map((l) => itemName(l.itemId)))];
  return {
    id: m.id, name: m.name, under: realmStageName(m.realm, m.stage), quote: m.description,
    facts: [
      `It stands at ${realmStageName(m.realm, m.stage)}.`,
      ...(ground ? [`${ground.king === m.id ? 'Keeps its lair on' : 'Roams'} ${ground.name.replace(/^The /, 'the ')}.`] : []),
      `${BLOWS[m.damageType]}${m.element ? ` Its element is ${m.element}${over.length ? `, and ${andList(over)} ${over.length === 1 ? 'overcomes' : 'overcome'} it` : ''}.` : ''}`,
      ...(leaves.length ? [`Leaves ${some(leaves, 4)}.${shown.length < m.loot.length ? ' What else it carries is written here once one has fallen to you.' : ''}`] : []),
      `${slain ? `You have brought down ${amount(slain)}. ` : ''}${lore.tier ? `Your lore of it is “${lore.tier.name}”: its guard is ${lore.tier.guardPct}% lower against you, its evasion ${lore.tier.evasionPct}%.` : `Bring down ${LORE_TIERS[0].kills} and you begin to wear down its guard.`}`,
    ],
    of: [{ from: 'monster', id: m.id }],
  };
}

// ---- The shelf

export const BOOKS: Book[] = [
  {
    id: 'herbs', title: 'Herbs of the Azure Foothills', kind: 'Herbal', kept: 'herb shop', holds: 'What grows on the home slopes, and what it is for', page: 'skill:herbGathering',
    entries: (g) => byUnlockLevel(herbs.filter((a) => inReach(g.state, a))).map((a) => gathered(g, a)),
    missing: (g) => further(herbs, g.state),
  },
  {
    id: 'beasts', title: 'Beasts of the Foothills', kind: 'Bestiary', kept: 'beast hall', holds: 'What roams there, how strong it is and what it leaves', page: 'combat',
    entries: (g) => REGIONS.find((r) => r.id === LAND)!.monsters.map((id) => beast(g.state, MONSTERS[id])),
    missing: () => '',
  },
  {
    id: 'ores', title: 'Ores and Where They Sleep', kind: 'Handbook', kept: 'smithy', holds: 'Each ore, the lands it lies in and what is made of it', page: 'skill:mining',
    entries: (g) => known(g, 'mining').filter((a) => inReach(g.state, a)).map((a) => gathered(g, a)),
    missing: (g) => further(actionsForSkill('mining'), g.state),
  },
  {
    id: 'fish', title: 'The Angler’s Ten', kind: 'Handbook', kept: 'fishing hut', holds: 'The waters, the baits and the fish you have met', page: 'skill:fishing',
    entries: (g) => {
      const s = g.state;
      return [
        ...WATERS.filter((w) => inReach(s, w)).map((w) => water(s, w)),
        ...WATERS.flatMap((w) => w.fish.filter((f) => landed(s, w, f)).map((f) => fishPage(s, w, f))),
        ...known(g, 'fishing').filter((a) => !a.fishing && inReach(s, a)).map((a) => recipe(g, a)),
      ];
    },
    missing: (g) => {
      const left = WATERS.flatMap((w) => w.fish.filter((f) => !landed(g.state, w, f))).length;
      return left ? `${FISH.length - left} of its ${FISH.length} fish ${FISH.length - left === 1 ? 'is' : 'are'} written up. Each comes in when you have caught one.` : '';
    },
  },
  {
    id: 'crops', title: 'Seed and Season', kind: 'Handbook', kept: 'farm', holds: 'The four seasons, and each crop: its level, its time and its harvest', page: 'skill:farming',
    entries: (g) => [...seasons(), ...CROPS.filter((c) => inReach(g.state, c)).sort((a, b) => a.level - b.level).map((c) => cropPage(g.state, c))],
    missing: (g) => further(CROPS, g.state),
  },
  {
    id: 'dishes', title: 'The Village Pot', kind: 'Cookery', kept: 'inn', holds: 'Each dish, what goes into it and what it does for you', page: 'skill:cuisine',
    entries: (g) => known(g, 'cuisine').filter((a) => inReach(g.state, a)).map((a) => recipe(g, a)),
    missing: (g) => further(known(g, 'cuisine'), g.state),
  },
  primer('pills', 'The First Pill', 'alchemy', 'alchemy hall', 'How a furnace is kept, and the pills a beginner refines'),
  primer('forge', 'Hammer Before Sword', 'forging', 'artifact hall', 'How a forge is worked, and what a beginner makes at it'),
  primer('talismans', 'A Clear Hand: Talismans', 'talismans', 'talisman hall', 'How a talisman is written, and the first of them'),
  primer('arrays', 'Lines and Eyes of an Array', 'formations', 'study hall', 'How an array is laid, and the first of them'),
];
export const BOOK_BY_ID: Record<string, Book> = Object.fromEntries(BOOKS.map((b) => [b.id, b]));
