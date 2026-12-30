// The books of the Steam world (docs/world-plan/interactions.md, "Books"): the shelves, the titles, and how each page is drawn.
//
// Only WRITTEN and OPENINGS are words of a book's own: the owner's, approved line by line (docs/world-plan/LORE-TO-READ.md,
// section 3), and not to be changed here. Every other page is drawn. An entry is about records of the game (`of`), its words are theirs (`quote`), and what stands
// under it is said from their numbers at the moment it is read, so a book can never be wrong about the game. Nothing is told
// that the website keeps from them: a craft whose page is shut, a recipe not found, what goes into one above their level, a
// fish not caught, a beast's rare leavings, a land not travelled to, a landmark not found, a terror's lair, a riddle's answer.
//
// Three titles of the plan are left out. The Eight Principles would give away a realm near the end of the road; the Three
// Hermits are met by surprise and the website never lists them; and no manual in the game is about the sword.
import { LORE_TIERS } from '../data/beastLore';
import { BEAST_SPECIES, CORE_PURITY, FEED_PURITY_CAP, FEELING_PER_FEED, FEELING_PER_LIKED, LIKED_DISH, LIKED_FEED_MULT, type BeastSpeciesDef } from '../data/beasts';
import { MONSTERS, REGIONS } from '../data/combat';
import { FIRE_MODES, FIRE_SKILLS, gradesForSkill, PACE_NAMES, PILL_GRADES, QUALITY_SKILLS, QUALITY_THRESHOLDS, type FireMode } from '../data/crafting';
import { PACES, TURBULENCE_WARNING, type PaceId } from '../data/cycles';
import { ALL_DAO_ORDER, DAO_LEVEL_NAMES, daoCategory, daoOpen, DAOS, type DaoId } from '../data/daos';
import { CONSTELLATIONS, READINGS, type ConstellationDef, type ReadingDef } from '../data/divination';
import { GATHER_BY_REGION, LANDMARKS } from '../data/explore';
import { CROPS, type CropDef } from '../data/farming';
import { BAITS, FISH, WATERS, type FishDef, type WaterDef } from '../data/fishing';
import { FESTIVALS, RIDDLES, type FestivalDef } from '../data/festivals';
import { GLOSSARY } from '../data/glossary';
import { HIDDEN_PLACES } from '../data/hiddenPlaces';
import { HUNTING_GROUNDS } from '../data/hunt';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { mapLayerOf, REGION_MAP } from '../data/map';
import { realmStageName, realmTitle } from '../data/realms';
import { OVERCOMES } from '../data/roots';
import { SECLUSION_TERMS, WALL_KARMA_PER_DAY, WALL_TERM, type SeclusionFocus, type SeclusionTermDef } from '../data/seclusion';
import { eldersOf } from '../data/sectElders';
import { ALIGNMENT_INFO, MORTAL_SECTS, SECT_JOIN_REALM, type SectDef } from '../data/sects';
import { SETTLEMENTS, TIERS, type SettlementDef, type VenueKind } from '../data/settlements';
import { actionsForSkill, SKILL_ACTIONS, SKILLS } from '../data/skills';
import { TERRORS } from '../data/terrors';
import { SEASON_ORDER, SEASONS } from '../data/time';
import type { BaseElement, MonsterDef, SkillActionDef, SkillId } from '../data/types';
import { REGION_POS } from '../data/worldMap';
import { wallClock } from '../engine/clock';
import type { Game } from '../engine/game';
import { amount, an, andList, sentence, theName } from '../engine/numText';
import type { GameState } from '../engine/state';
import { beastLevelCap } from '../engine/systems/beasts';
import { beastLore, elementMultiplier } from '../engine/systems/combat';
import { ruinChance } from '../engine/systems/crafting';
import { readingCost } from '../engine/systems/divination';
import { hasFoundLandmark } from '../engine/systems/explore';
import { growthTarget } from '../engine/systems/farming';
import { festivalNow, localDay, upcomingFestivals } from '../engine/systems/festivals';
import { caughtHere } from '../engine/systems/fishing';
import { currentRegionId, regionName } from '../engine/systems/map';
import { hiddenPlaceShown } from '../engine/systems/roads';
import { earlyExit, termRealSeconds } from '../engine/systems/seclusion';
import { effectiveInterval } from '../engine/systems/skills';
import { soulOpen } from '../engine/systems/soul';
import { isUnlocked } from '../engine/systems/tutorial';
import { terrorOf } from '../engine/systems/wilds';
import { handHabitLine } from './terror';
import { about, describeModifier, duration, pct } from '../ui/format';
import { itemStatLines } from '../ui/itemStats';
import { byUnlockLevel } from '../ui/recipeFind';
import { recipeFound, recipeKnown, recipeOpen } from '../ui/recipeFound';
import { FOCUS, heartCost } from '../ui/seclusionWords';

/** What a page is about, by the table the record stands in. */
export type Source = 'skill' | 'action' | 'item' | 'crop' | 'season' | 'water' | 'fish' | 'monster' | 'glossary' | 'fire'
  | 'grade' | 'pace' | 'constellation' | 'reading' | 'species' | 'term' | 'focus' | 'dao' | 'landmark' | 'hidden' | 'terror' | 'town' | 'sect' | 'elder' | 'feast' | 'riddle';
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
export type Kind = 'teaching' | 'crafts' | 'wild' | 'travel' | 'customs';
/** What they press first: a kind of book. No shelf holds more titles than one page does. */
export const SHELVES: { id: Kind; name: string }[] = [
  { id: 'teaching', name: 'Teaching' },
  { id: 'crafts', name: 'The crafts' },
  { id: 'wild', name: 'Herbs and beasts' },
  { id: 'travel', name: 'Travel' },
  { id: 'customs', name: 'Customs' },
];
export interface Book {
  id: string;
  shelf: Kind;
  title: string;
  kind: string;
  /** The kind of place where it will stand on a shelf. For later: nothing reads it yet. */
  kept: string;
  holds: string;
  /** Its own opening words, above the contents. */
  opening?: string;
  /** A book with words of its own and no contents: the one page of it, by paragraph. */
  words?: string[];
  /** The website's page about the same things: the book is shut while that is. */
  page: string;
  entries: (g: Game) => Entry[];
  /** What is left out of it for now, or empty. */
  missing: (g: Game) => string;
}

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

/** The lands of a book they have still to see, by name: the map shows those from the start. */
const notBeen = (s: GameState, lands: string[], what: string): string => `${what} in ${andList(lands.filter((r) => !been(s, r)).map((r) => the(regionName(r))))} is written here once you have been there.`;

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

/** A herbal is of some lands: only what grows where they have been, as the website's page of a land has it. */
const herbal = (id: string, title: string, lands: string[], kept: string, holds: string, opening?: string): Book => {
  const grows = (s: GameState) => [...new Set(lands.filter((r) => been(s, r)).flatMap((r) => GATHER_BY_REGION[r]))].map((x) => SKILL_ACTIONS[x]).filter((a) => a.skill === 'herbGathering');
  return {
    id, shelf: 'wild', title, kind: 'Herbal', kept, holds, opening, page: 'skill:herbGathering',
    entries: (g) => byUnlockLevel(grows(g.state).filter((a) => inReach(g.state, a))).map((a) => gathered(g, a)),
    missing: (g) => lands.every((r) => been(g.state, r)) ? further(grows(g.state), g.state) : notBeen(g.state, lands, 'What grows'),
  };
};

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
  id, shelf: 'crafts', title, kind: 'Craft primer', kept, holds, page: `skill:${skill}`,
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

function beast(s: GameState, land: string, m: MonsterDef): Entry {
  const lore = beastLore(s, m.id);
  const slain = s.stats[`kill_${m.id}`] ?? 0;
  const ground = HUNTING_GROUNDS.find((h) => h.regionId === land && (h.king === m.id || h.monsters.includes(m.id)));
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

/** A bestiary, land by land: those they have been to. */
const bestiary = (id: string, title: string, lands: string[], holds: string): Book => ({
  id, shelf: 'wild', title, kind: 'Bestiary', kept: 'beast hall', holds, page: 'combat',
  entries: (g) => lands.filter((r) => been(g.state, r)).flatMap((r) => REGIONS.find((x) => x.id === r)!.monsters.map((m) => beast(g.state, r, MONSTERS[m]))),
  missing: (g) => (lands.every((r) => been(g.state, r)) ? '' : notBeen(g.state, lands, 'What roams')),
});

function feeding(s: GameState): Entry {
  const cores = Object.values(CORE_PURITY);
  return {
    id: 'feeding', name: SKILLS.beastTaming.name, under: 'What food does', quote: SKILLS.beastTaming.description,
    facts: [
      `The dish a beast likes best grows it ${LIKED_FEED_MULT} times as much as it would any other, and warms it to you ${Math.round(FEELING_PER_LIKED / FEELING_PER_FEED)} times as fast.`,
      `A beast core raises its blood purity too, by ${Math.min(...cores)} to ${Math.max(...cores)} each. Food takes that to ${FEED_PURITY_CAP} and no further.`,
      `However well it is fed, a beast grows no higher than your taming limit, which is level ${beastLevelCap(s)} now.`,
    ],
    of: [{ from: 'skill', id: 'beastTaming' }],
  };
}

function species(b: BeastSpeciesDef): Entry {
  const dish = LIKED_DISH[b.id];
  return { id: b.id, name: b.name, under: dish ? `Likes ${itemName(dish)}` : '', quote: b.description, facts: dish ? [`It likes ${itemName(dish)} best.`] : ['No dish is known to be its favourite.'], of: [{ from: 'species', id: b.id }] };
}

// ---- The fire, and the breath

const share = (mult: number): string => `${Math.round(Math.abs(mult - 1) * 100)}%`;

function heat(s: GameState, id: FireMode): Entry {
  const m = FIRE_MODES[id];
  const ruined = ruinChance({ ...s, crafting: { ...s.crafting, fireMode: id } }, actionsForSkill('alchemy')[0]);
  return {
    id, name: m.name, under: 'A heat of the fire', quote: m.description,
    facts: [
      m.quality ? `It ${m.quality > 0 ? 'adds' : 'takes'} ${Math.abs(m.quality)} ${m.quality > 0 ? 'to' : 'from'} the quality of a batch.` : 'It leaves the quality of a batch as it is.',
      m.timeMult === 1 ? 'A batch takes its usual time.' : `A batch takes ${share(m.timeMult)} ${m.timeMult > 1 ? 'longer' : 'less time'}.`,
      ruined ? `${pct(ruined)} of batches are ruined by it.` : 'It ruins nothing.',
    ],
    of: [{ from: 'fire', id }],
  };
}

const grades = (): Entry => ({
  id: 'grades', name: 'The grades of a pill', under: 'What quality is worth', quote: '',
  facts: PILL_GRADES.map((p, i) => (i ? `${p.name}: from ${QUALITY_THRESHOLDS[i - 1]} quality.` : `${p.name}: anything under ${QUALITY_THRESHOLDS[0]} quality.`)),
  of: PILL_GRADES.map((p) => ({ from: 'grade', id: p.id })),
});

const word = (id: keyof typeof GLOSSARY, facts: string[] = []): Entry => ({ id, name: GLOSSARY[id].term, under: 'A word explained', quote: GLOSSARY[id].text, facts, of: [{ from: 'glossary', id }] });

function breath(s: GameState): Entry[] {
  const calm = SECLUSION_TERMS.map((x) => x.calmPerDay);
  return [
    word('turbulence', [
      `Yours stands at ${Math.floor(s.circulation.turbulence)}. From ${TURBULENCE_WARNING} on it is a danger.`,
      ...(isUnlocked(s, 'seclusion') ? [`Behind a sealed door ${Math.min(...calm)} to ${Math.max(...calm)} of it settles each day, the most on the longest term.`] : []),
    ]),
    ...(Object.keys(PACES) as PaceId[]).map((id): Entry => {
      const p = PACES[id];
      return { id, name: p.name, under: 'A pace to breathe at', quote: p.description, facts: [`Qi ×${p.speed}, stability ×${p.stability}, turbulence ×${p.turbulence}.`], of: [{ from: 'pace', id }] };
    }),
    word('qiPurity'), word('daoHeart'),
  ];
}

// ---- The stars

function stars(c: ConstellationDef): Entry {
  return {
    id: c.id, name: c.name, under: c.direction.replaceAll(' · ', ', '), quote: c.description,
    facts: c.mansions.map((m) => `${m.name}, Divination level ${m.level}: ${m.perRank.map((x) => describeModifier(x.key, x.value)).join(', ')} a rank.`),
    of: [{ from: 'constellation', id: c.id }],
  };
}

function reading(s: GameState, r: ReadingDef): Entry {
  const cost = readingCost(s, r.id);
  const count = (n: number, item: string) => (n ? [`${amount(n)} ${itemName(item)}${n === 1 ? '' : 's'}`] : []);
  const price = [...count(cost.threads, 'fate_thread'), ...count(cost.fragments, 'star_fragment'), ...(cost.years ? [`${amount(cost.years)} years of life`] : [])];
  return {
    id: r.id, name: r.name, under: `Divination level ${r.level}`, quote: r.text,
    facts: [
      `Asks for Divination level ${r.level}.`,
      price.length ? `Costs you ${andList(price)}.` : 'Costs you nothing now.',
      ...(r.buff ? [`For ${duration(r.buff.durationSec)}: ${r.buff.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}.`] : []),
    ],
    of: [{ from: 'reading', id: r.id }],
  };
}

// ---- The sealed door

function term(s: GameState, x: SeclusionTermDef): Entry {
  const exit = earlyExit(s);
  return {
    id: x.id, name: x.name, under: `${amount(x.days)} days`, quote: x.description,
    facts: [
      `It takes ${about(termRealSeconds(s, x))} of real time.`,
      `Cultivation ×${x.cultivationMult} while you seek insight, or ×${x.qiMult} for qi alone.`,
      `${x.calmPerDay} turbulence settles each day.`,
      `Break it early and you keep ${pct(exit.keep)} of the insight for the days served, and ${heartCost(exit.heartLoss)}.`,
    ],
    of: [{ from: 'term', id: x.id }],
  };
}

function sealed(s: GameState): Entry[] {
  const aims = (Object.keys(FOCUS) as SeclusionFocus[]).filter((f) => f !== 'soul' || soulOpen(s));
  return [
    { id: 'aims', name: 'What a term is for', under: 'Chosen before the door is sealed', quote: '', facts: aims.map((f) => `${FOCUS[f].name}: ${FOCUS[f].description}`), of: aims.map((id) => ({ from: 'focus', id })) },
    ...SECLUSION_TERMS.map((x) => term(s, x)),
    { id: WALL_TERM.id, name: WALL_TERM.name, under: 'For a heavy karma', quote: WALL_TERM.description, facts: [`A day clears ${WALL_KARMA_PER_DAY} points of it, whichever way it leans.`], of: [{ from: 'term', id: WALL_TERM.id }] },
  ];
}

// ---- The Daos

function dao(s: GameState, id: DaoId): Entry {
  const d = DAOS[id];
  const at = s.daos[id].level;
  return {
    id, name: d.name, under: `${daoCategory(id).name}${at ? `, level ${at}` : ''}`, quote: d.description,
    facts: [
      `What feeds it: ${d.passiveSource.replaceAll(';', ',')}.`,
      `Each level gives ${d.perLevel.map((m) => describeModifier(m.key, m.value)).join(', ')}.`,
      ...(at ? [`Yours is at level ${at}, ${DAO_LEVEL_NAMES[at]}.`] : []),
    ],
    of: [{ from: 'dao', id }],
  };
}

// ---- The lands

const MORTAL = REGION_MAP.filter((r) => mapLayerOf(r.id) === 'mortal').map((r) => r.id);
const southern = (land: string): boolean => REGION_POS[land].y > REGION_POS.redDust.y;

/** The landmarks of some lands: those they have stood before, and no word of how many are left. */
const landmarks = (id: string, title: string, lands: string[], kept: string, holds: string): Book => {
  const stones = LANDMARKS.filter((l) => lands.includes(l.regionId));
  return {
    id, shelf: 'travel', title, kind: 'Travel', kept, holds, page: 'world',
    entries: (g) => stones.filter((l) => hasFoundLandmark(g.state, l.id)).map((l) => ({
      id: l.id, name: l.name, under: regionName(l.regionId), quote: l.lore, facts: [`It stands in ${the(regionName(l.regionId))}. There you came to know more of the ${DAOS[l.dao].name}.`], of: [{ from: 'landmark', id: l.id }],
    })),
    missing: (g) => (stones.every((l) => hasFoundLandmark(g.state, l.id)) ? '' : 'A place is written up here when you have stood before it.'),
  };
};

function terror(s: GameState, land: string): Entry {
  const t = terrorOf(s, land)!;
  const habit = handHabitLine(s, land);
  const NOW = {
    rumoured: 'All you have is rumours. Hunt in its land and you may cross its trail.', trail: 'You have found its trail, and not yet its lair.',
    lair: `Its lair: ${t.def.lair}.`, studied: `Its lair: ${t.def.lair}. You know where it is weak.`, slain: 'It has fallen to you, and the roads there are quieter for it.',
  };
  return { id: land, name: t.def.name, under: regionName(land), quote: t.def.tale, facts: [`It haunts ${the(regionName(land))}.`, NOW[t.stage], ...(habit ? [`Its habit: ${habit}`] : [])], of: [{ from: 'terror', id: land }] };
}

const SERVES: Record<VenueKind, string> = { market: 'a market', auction: 'an auction house', restaurant: 'a restaurant', teahouse: 'a teahouse' };

function town(s: GameState, t: SettlementDef): Entry {
  return {
    id: t.id, name: t.name, under: regionName(t.regionId), quote: t.description,
    facts: [
      `${sentence(an(TIERS[t.tier].name.toLowerCase()))} in ${the(regionName(t.regionId))}, with ${andList(t.venues.map((v) => SERVES[v]))}.`,
      t.specialtyNote,
      ...(been(s, t.regionId) ? [`Sold here and nowhere else: ${andList(t.specialty.map(itemName))}.`] : ['What its stalls hold is written here once you have been.']),
    ],
    of: [{ from: 'town', id: t.id }],
  };
}

// ---- The sects

const seat = (sect: SectDef): string | undefined => REGION_MAP.find((r) => r.heldBy === sect.id)?.id;
const met = (s: GameState): SectDef[] => MORTAL_SECTS.filter((x) => s.sect.id === x.id || been(s, seat(x) ?? ''));

function sectPage(x: SectDef): Entry {
  const land = seat(x);
  const karma = [...(x.karmaMin !== undefined ? [`karma ${x.karmaMin} or higher`] : []), ...(x.karmaMax !== undefined ? [`karma ${x.karmaMax} or lower`] : [])];
  return {
    id: x.id, name: x.name, under: ALIGNMENT_INFO[x.alignment].name, quote: x.motto,
    facts: [
      x.description,
      `${land ? `Its seat is in ${the(regionName(land))}. ` : ''}It is known for this: ${x.specialty.replace('&', 'and')}.`,
      `It asks a newcomer for ${andList([realmTitle(SECT_JOIN_REALM), ...karma])}, and to belong to no other sect.`,
    ],
    of: [{ from: 'sect', id: x.id }],
  };
}

// ---- The year

function feast(s: GameState, f: FestivalDef): Entry {
  const now = wallClock();
  const next = upcomingFestivals(now).find((t) => t.def.id === f.id);
  const days = next ? next.firstDay - localDay(now) : 0;
  return {
    id: f.id, name: f.name, under: sentence(f.when), quote: f.description,
    facts: [
      `It falls on ${f.when}.${festivalNow(now)?.def.id === f.id ? ' It is on now.' : next ? ` The next begins ${days === 1 ? 'tomorrow' : `in ${days} days`}.` : ''}`,
      `Its rite: ${f.rite.name.charAt(0).toLowerCase()}${f.rite.name.slice(1)}. ${f.rite.description}`,
      ...(recorded(s, f.food.itemId) ? [`Its dish: ${f.food.name}. ${f.food.description}`] : ['It has a dish of its own, written up here when you have had one.']),
    ],
    of: [{ from: 'feast', id: f.id }],
  };
}

const LEAF = 5;
/** Riddles by the leaf, and never an answer. A riddle's own id is its answer, so they go by number here. */
const riddles = (): Entry[] => Array.from({ length: Math.ceil(RIDDLES.length / LEAF) }, (_, i) => {
  const leaf = RIDDLES.slice(i * LEAF, (i + 1) * LEAF);
  return { id: `leaf${i + 1}`, name: `Riddles ${i * LEAF + 1} to ${i * LEAF + leaf.length}`, under: '', quote: '', facts: leaf.map((r) => r.text), of: leaf.map((_r, k) => ({ from: 'riddle', id: String(i * LEAF + k) })) };
});

// ---- Words of their own (the owner's, word for word: see above)

const WRITTEN = {
  breaths: [
    'Sit where nobody will need you. Put your letters and your sword where you cannot see them.',
    'Count your breaths to a hundred. You will lose count. That is not a failure of the exercise. It is the exercise. Go back to one and do not scold yourself, because the scolding takes longer than the breaths.',
    'A beginner runs after qi like a man after a hen, and the hen is faster. Let the yard go quiet and see what walks in.',
    'If your leg goes dead, move it. No sage was ever made by a dead leg. If you fall asleep you were tired, so sleep, and sit tomorrow.',
    'Stop before you are sick of it. Qi that has been pushed is restless, and takes its own time to settle. What is snatched in one greedy night is paid for over several quiet ones.',
    'After some months you will want to tell somebody how well it is going. Tell them. Then sit down the next morning as if you had not.',
  ],
  names: [
    'To a stranger whose strength you cannot judge, say Fellow Daoist. It is polite to an equal, kind to a junior, and a senior will forgive it once.',
    'In a sect, a Senior Brother or Sister is one who came through the gate before you. Age has nothing to do with it. There are Senior Sisters of fourteen, and they notice.',
    'An Elder is an Elder even when wrong. Your own teacher is Master, and nobody else’s teacher is.',
    'A monk is Master too, whatever he is carrying. An innkeeper is Host. A ferryman is whatever he says he is until you are across.',
    'Do not say another person’s realm aloud. If you guess low it is an insult, and if you guess high it is a request.',
    'Farmers, porters and washerwomen have names. Ask for them. More cultivators have been saved by somebody who knew the path than by somebody who knew the sword, and people remember who asked.',
  ],
  gate: [
    'Arrive on foot for the last stretch. A person who lands in the courtyard has already said something, and it was not good morning.',
    'Come by day. Stand where the guard can see both your hands. Give your name, your sect if you have one, and your reason, in that order, and then stop talking.',
    'Bring a gift that is small and useful. Tea is never wrong. A sword is nearly always wrong. Never give medicine to a sect of healers or a joke to a sect of monks.',
    'You will be shown a room. It will not be the best room. Praise the view.',
    'Do not touch the bell, the training posts or the fish. Do not correct anybody’s form. If you are invited to a friendly bout, lose the first exchange and see how they behave, for that is what the bout is for.',
    'When you are asked whether you would care to stay longer, it is time to go. Thank the guard by name.',
  ],
  shrine: [
    'Leave what you would miss a little. A pinch of rice from a full bag is only tidying.',
    'At a road shrine, one coin or one flower. At a well, clean water, poured back. At a shrine for the drowned, something dry. At a grave you do not know, pull a weed and say good day.',
    'Light incense from the lamp and not from another person’s stick, unless they offer it.',
    'Do not eat the offerings. If you are hungry, truly hungry, eat them, say thank you, and bring twice as much when you can. The old stories are clear that this has always been allowed, though the monks would like you to ask first.',
    'Ask for one thing. Those who ask for five are not heard any better, and those behind them in the line can hear perfectly.',
    'If you find the lamp out, light it. You need not know whose shrine it is. Somebody after you will be coming along the road in the dark, and that is whose it is.',
  ],
  broom: [
    'You came to learn the furnace, and you have been handed a broom. Everybody was.',
    'Sweep from the far wall towards the door. Look at what you sweep. Black grit under the furnace means the last fire was too fierce. Pale dust by the mortar means somebody is grinding in a temper. In a month you will know more about the workshop than the man who runs it, and you should keep that to yourself.',
    'Learn where each tool lives, and put it back there even when it was not you who moved it.',
    'When you are first allowed to help, you will be given the dull part. Do it as if it were the whole of the work. Your master is not watching your hands. He is watching whether you look up.',
    'Your first piece will be bad. Keep it. On the day you are proud, take it out and stand the two side by side.',
    'And sweep on that day as well. The floor has not heard that you are proud.',
  ],
  road: [
    'Lay out all you mean to take. Put half of it back in the cupboard. Now lift the bag, walk round the house, and put back something more.',
    'Take food for a day longer than the road. Take a pill for wounds and a second for the person you find on the way. Take a needle and thread, which mend a boot, a sleeve or a waterskin, and weigh nothing.',
    'Your gold will be no use on a mountain. Your spare socks will.',
    'Ask about the road from somebody walking the other way. Ask a second person. If they agree, believe them. If they do not, believe the one with mud on his boots.',
    'Stop while you can still see to gather wood. Every traveller’s tale that begins “we thought we could reach it before dark” is told by somebody else.',
    'Tell one person where you are going, and when you come back, go and tell them so. They will say they were not worried. Bring them something from the road all the same.',
  ],
};

const OPENINGS = {
  marshfen: 'Everything worth picking in wet country grows one step beyond where the ground will hold you. This book was put together by people who tested the ground first, and it says which of these are better picked by night.',
  snow: 'A plant that flowers in snow has thought about it carefully, and will not be hurried by you. Go early, dress badly but warmly, and leave one in every bed for the year after.',
  stars: 'The stars do not say what will happen, and a reader who tells you otherwise is about to name a price. They say which way the slope runs tonight, and it is still you who has to walk.',
  feeding: 'A beast will forgive a poor saddle, a wet stable and a bad temper, but it remembers every meal. Here is what each kind likes, set down by keepers who still have most of their fingers.',
  sealed: 'Before you seal the door, settle what you owe, finish what will spoil, and tell somebody the day you mean to come out. The world goes on without you, which is the first thing seclusion teaches and the last that anybody believes.',
  cauldron: 'Any fool can make a fire hotter, and most of the black stains on this ceiling were made by one. What follows is about the three heats: what each gives, what each costs, and when to leave it alone.',
  turbulence: 'Qi pushed too hard goes round and round in you like water in a bucket that somebody has kicked. This book is about waiting for the bucket, and about knowing when the water is still enough to try the door.',
};

const manual = (id: keyof typeof WRITTEN, shelf: Kind, title: string, kind: string, kept: string, holds: string): Book => ({ id, shelf, title, kind, kept, holds, words: WRITTEN[id], page: 'cultivation', entries: () => [], missing: () => '' });

// ---- The shelves

export const BOOKS: Book[] = [
  // Teaching
  manual('breaths', 'teaching', 'The First Hundred Breaths', 'Teaching', 'meditation hall', 'How to sit, and when to stop'),
  manual('broom', 'teaching', 'The Apprentice’s Broom', 'Teaching', 'craft hall', 'What sweeping a workshop teaches'),
  {
    id: 'terms', shelf: 'teaching', title: 'A Word for Every Term', kind: 'Teaching', kept: 'school', holds: 'The words other cultivators expect you to know', page: 'cultivation',
    entries: (g) => {
      const opens: Partial<Record<keyof typeof GLOSSARY, boolean>> = { contribution: isUnlocked(g.state, 'sect'), bottleneck: isUnlocked(g.state, 'dao'), comprehension: (Object.keys(QUALITY_SKILLS) as SkillId[]).some((k) => isUnlocked(g.state, `skill:${k}`)) };
      return (Object.keys(GLOSSARY) as (keyof typeof GLOSSARY)[]).filter((k) => opens[k] ?? true).map((k) => word(k));
    },
    missing: () => '',
  },
  { id: 'turbulence', shelf: 'teaching', title: 'Of Qi and Turbulence', kind: 'Teaching', kept: 'lecture hall', holds: 'The three paces, and what stirs your qi or settles it', opening: OPENINGS.turbulence, page: 'cultivation', entries: (g) => breath(g.state), missing: () => '' },
  { id: 'sealed', shelf: 'teaching', title: 'Behind the Sealed Door', kind: 'Teaching', kept: 'seclusion hall', holds: 'The terms of seclusion, and what each is for', opening: OPENINGS.sealed, page: 'seclusion', entries: (g) => sealed(g.state), missing: () => '' },
  {
    id: 'daos', shelf: 'teaching', title: 'The Greater Daos', kind: 'Teaching', kept: 'scripture tower', holds: 'Each Dao open to you, what feeds it and what it gives', page: 'dao',
    entries: (g) => ALL_DAO_ORDER.filter((id) => daoOpen(g.state.player.realm, id)).map((id) => dao(g.state, id)),
    missing: (g) => (ALL_DAO_ORDER.every((id) => daoOpen(g.state.player.realm, id)) ? '' : 'What waits further on is written here as your realm rises.'),
  },
  {
    id: 'sayings', shelf: 'teaching', title: 'Sayings of the Elders', kind: 'Record', kept: 'lecture hall', holds: 'What the elders of the great sects tell those who listen', page: 'sect',
    entries: (g) => met(g.state).flatMap((x) => eldersOf(x.id).map((e): Entry => ({ id: e.id, name: e.name, under: x.name, quote: e.lines.map((l) => `“${l}”`).join(' '), facts: [`${e.title}, ${x.name}.`, e.about], of: [{ from: 'elder', id: e.id }] }))),
    missing: (g) => (met(g.state).length < MORTAL_SECTS.length ? 'A sect’s elders are written in once you have been to its land.' : ''),
  },
  // The crafts
  primer('pills', 'The First Pill', 'alchemy', 'alchemy hall', 'How a furnace is kept, and the pills a beginner refines'),
  {
    id: 'cauldron', shelf: 'crafts', title: 'Fire Under the Cauldron', kind: 'Craft', kept: 'alchemy hall', holds: 'The three heats, and the grades they are for', opening: OPENINGS.cauldron, page: 'skill:alchemy',
    entries: (g) => [...(Object.keys(FIRE_MODES) as FireMode[]).map((m) => heat(g.state, m)), grades()], missing: () => '',
  },
  primer('forge', 'Hammer Before Sword', 'forging', 'artifact hall', 'How a forge is worked, and what a beginner makes at it'),
  primer('talismans', 'A Clear Hand: Talismans', 'talismans', 'talisman hall', 'How a talisman is written, and the first of them'),
  primer('arrays', 'Lines and Eyes of an Array', 'formations', 'study hall', 'How an array is laid, and the first of them'),
  {
    id: 'dishes', shelf: 'crafts', title: 'The Village Pot', kind: 'Cookery', kept: 'inn', holds: 'Each dish, what goes into it and what it does for you', page: 'skill:cuisine',
    entries: (g) => known(g, 'cuisine').filter((a) => inReach(g.state, a)).map((a) => recipe(g, a)),
    missing: (g) => further(known(g, 'cuisine'), g.state),
  },
  {
    id: 'stars', shelf: 'crafts', title: 'What the Stars Allow', kind: 'Divination', kept: 'star terrace', holds: 'The four constellations, and what a reading asks and gives', opening: OPENINGS.stars, page: 'skill:divination',
    entries: (g) => [...CONSTELLATIONS.map(stars), ...[...READINGS].sort((a, b) => a.level - b.level).map((r) => reading(g.state, r))], missing: () => '',
  },
  {
    id: 'ores', shelf: 'crafts', title: 'Ores and Where They Sleep', kind: 'Handbook', kept: 'smithy', holds: 'Each ore, the lands it lies in and what is made of it', page: 'skill:mining',
    entries: (g) => known(g, 'mining').filter((a) => inReach(g.state, a)).map((a) => gathered(g, a)),
    missing: (g) => further(actionsForSkill('mining'), g.state),
  },
  // Herbs and beasts
  herbal('herbs', 'Herbs of the Azure Foothills', ['azureFoothills'], 'herb shop', 'What grows on the home slopes, and what it is for'),
  herbal('marshfen', 'Herbs of Marsh and Fen', ['blackwindMarsh', 'ghostlightFens'], 'herb shop', 'What grows in wet country, and what it is for', OPENINGS.marshfen),
  herbal('snow', 'Herbs That Grow in Snow', ['frostpeak', 'cloudpiercer'], 'herb shop', 'What grows on the cold heights, and what it is for', OPENINGS.snow),
  {
    id: 'crops', shelf: 'wild', title: 'Seed and Season', kind: 'Handbook', kept: 'farm', holds: 'The four seasons, and each crop: its level, its time and its harvest', page: 'skill:farming',
    entries: (g) => [...seasons(), ...CROPS.filter((c) => inReach(g.state, c)).sort((a, b) => a.level - b.level).map((c) => cropPage(g.state, c))],
    missing: (g) => further(CROPS, g.state),
  },
  {
    id: 'fish', shelf: 'wild', title: 'The Angler’s Ten', kind: 'Handbook', kept: 'fishing hut', holds: 'The waters, the baits and the fish you have met', page: 'skill:fishing',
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
  bestiary('beasts', 'Beasts of the Foothills', ['azureFoothills'], 'What roams there, how strong it is and what it leaves'),
  bestiary('marshbeasts', 'Beasts of Marsh and Jungle', ['blackwindMarsh', 'venomJungle'], 'What roams the wet lands, how strong it is and what it leaves'),
  {
    id: 'feeding', shelf: 'wild', title: 'On Feeding a Spirit Beast', kind: 'Bestiary', kept: 'beast hall', holds: 'What food does for a beast, and what each kind likes', opening: OPENINGS.feeding, page: 'skill:beastTaming',
    entries: (g) => [feeding(g.state), ...BEAST_SPECIES.filter((b) => g.state.codex.beasts[b.id]).map(species)],
    missing: (g) => (BEAST_SPECIES.every((b) => g.state.codex.beasts[b.id]) ? '' : 'A kind is written in when you have raised one.'),
  },
  // Travel
  manual('road', 'travel', 'Packing for a Long Road', 'Travel', 'inn', 'What to carry, and whom to ask'),
  landmarks('stones', 'Stones That Speak', MORTAL.filter((r) => !southern(r)), 'scripture tower', 'The places worth standing before, from the foothills to the snows'),
  landmarks('south', 'South of the Red Dust', MORTAL.filter(southern), 'caravanserai', 'The places worth standing before, beyond the crossroads'),
  {
    id: 'rumours', shelf: 'travel', title: 'Rumours of Hidden Places', kind: 'Travel', kept: 'teahouse', holds: 'What the old maps say of places no road goes to', page: 'world',
    entries: (g) => HIDDEN_PLACES.filter((p) => hiddenPlaceShown(g.state, p.id)).map((p) => {
      const there = g.state.roads.found.includes(p.id);
      return { id: p.id, name: p.name, under: regionName(p.regionId), quote: there ? p.lore : p.hint, facts: [`It lies in ${the(regionName(p.regionId))}. ${there ? 'You have found it.' : 'You have not found it yet.'}`], of: [{ from: 'hidden', id: p.id }] };
    }),
    missing: (g) => (HIDDEN_PLACES.every((p) => hiddenPlaceShown(g.state, p.id)) ? '' : 'A place is written in when an old map marks it for you.'),
  },
  { id: 'towns', shelf: 'travel', title: 'Towns and What They Sell', kind: 'Trade', kept: 'caravanserai', holds: 'Every town of these lands, and why anyone goes there to buy', page: 'world', entries: (g) => SETTLEMENTS.filter((t) => MORTAL.includes(t.regionId)).map((t) => town(g.state, t)), missing: () => '' },
  {
    id: 'terrors', shelf: 'travel', title: 'The Sixteen Terrors', kind: 'Warning', kept: 'guardhouse', holds: 'What the towns say of the worst thing in each land', page: 'world',
    entries: (g) => TERRORS.filter((t) => been(g.state, t.regionId) && terrorOf(g.state, t.regionId)).map((t) => terror(g.state, t.regionId)),
    missing: (g) => (TERRORS.every((t) => been(g.state, t.regionId)) ? '' : 'A land’s terror is written in once you have been there.'),
  },
  // Customs
  manual('names', 'customs', 'What to Call People', 'Customs', 'town hall', 'Who is a Fellow Daoist, and who is Master'),
  manual('gate', 'customs', 'At Another Sect’s Gate', 'Customs', 'guest hall', 'How to arrive, and when to leave'),
  manual('shrine', 'customs', 'What to Leave at a Shrine', 'Customs', 'temple', 'What to bring, and how many things to ask for'),
  { id: 'sects', shelf: 'customs', title: 'The Six Great Sects', kind: 'Record', kept: 'town hall', holds: 'What each holds to, and what it asks of a newcomer', page: 'sect', entries: () => MORTAL_SECTS.map(sectPage), missing: () => '' },
  { id: 'feasts', shelf: 'customs', title: 'Nine Feasts of the Year', kind: 'Customs', kept: 'temple', holds: 'When each falls, and how it is kept', page: 'combat', entries: (g) => FESTIVALS.map((f) => feast(g.state, f)), missing: () => '' },
  { id: 'riddles', shelf: 'customs', title: 'Thirty Lantern Riddles', kind: 'Customs', kept: 'teahouse', holds: 'To puzzle over before the lanterns are lit. It gives no answers', page: 'combat', entries: riddles, missing: () => '' },
];
export const BOOK_BY_ID: Record<string, Book> = Object.fromEntries(BOOKS.map((b) => [b.id, b]));
