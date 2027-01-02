// What is done at the places of the Steam world (docs/STEAM-BUILDING-KITS.md, "Kept places"): a quiet seat, a
// herb, a vein, a marked tree, a fishing bank, a furnace, a writing desk. Each starts the website's own activity and says in
// words what the website's page would say. Every unlock, time, cost, drop and failure is the engine's; what is
// added here is only where one must stand, and that walking away lays the work down until one comes back.
//
// Nothing here is in the save: which place one is at, and what was laid down, last as long as the visit.
import { gradesForSkill, modeName, FIRE_MODES, type FireMode } from '../data/crafting';
import { GLYPH_KINDS } from '../data/enchanting';
import { FORMATIONS } from '../data/formations';
import { PUPPET_BY_ITEM } from '../data/puppets';
import { DAOS } from '../data/daos';
import { SPOT_REGROW_DAYS } from '../data/explore';
import { BAIT_BY_ID, FISH_BY_ID, WATER_BY_ID } from '../data/fishing';
import { ITEMS } from '../data/items';
import { realmTitle } from '../data/realms';
import { actionsForSkill, SKILL_ACTIONS, SKILLS } from '../data/skills';
import { DAY_REAL_SEC } from '../data/time';
import type { SkillActionDef, SkillId } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { ActionState, GameState } from '../engine/state';
import { isQualitySkill } from '../engine/systems/crafting';
import { craftStakes } from '../engine/systems/craftStakes';
import { spotBlocker, spotKey, spotRegrowsIn } from '../engine/systems/explore';
import { slotGlyphs } from '../engine/systems/enchanting';
import { caughtHere } from '../engine/systems/fishing';
import { formationSlotCount } from '../engine/systems/formations';
import { marginQty } from '../engine/systems/imprintCraft';
import { haveForCost, pillPreview } from '../engine/systems/inventory';
import { currentRegionId, isTravelling } from '../engine/systems/place';
import { combatPuppetIn, combatPuppetSlots } from '../engine/systems/puppets';
import { canPerform, effectiveInterval, isSkillCapped, nextLevelEta, recipeUnknown, skillLevel } from '../engine/systems/skills';
import { TALISMAN_ID } from '../engine/systems/tribulation';
import { isUnlocked } from '../engine/systems/tutorial';
import { xpForLevel } from '../engine/xp';
import { describeModifier, duration } from '../ui/format';
import { byUnlockLevel, recipeKind, recipeKinds } from '../ui/recipeFind';
import { recipeKnown, recipeOpen } from '../ui/recipeFound';
import { farmLeave, farmPage, farmUse, farmView, farmWork, fieldsShort, forgetFarm, tendingShort } from './placeFarm';
import { EXTRA_KINDS, extraPage, extras, extrasEmpty, extraWord, forgetWord, extraUsed } from './placeExtras';

/** A kept place as the world knows it (Sites.cs): its id, its kind, and the action or the craft done there. */
export interface Place {
  id: string;
  kind: string;
  look: string;
}

/** The waters of each region's banks. Everywhere else it is a stream. */
const WATER_AT: Record<string, string> = { willowmere: 'lake', blackwindMarsh: 'marsh', ghostlightFens: 'marsh', leviathanCoast: 'sea', thousandIsles: 'sea' };

/** What is pressed, and what it is called while it goes on. */
const VERBS: Partial<Record<SkillId, [string, string]>> = {
  herbGathering: ['Gather', 'Gathering'],
  mining: ['Mine', 'Mining'],
  woodcutting: ['Cut', 'Cutting'],
};
const BENCHES: Partial<Record<SkillId, [string, string]>> = {
  alchemy: ['Tend the furnace', 'The furnace'],
  forging: ['Work the forge', 'The forge'],
  cuisine: ['Cook at the stove', 'The stove'],
  talismans: ['Write talismans', 'The talisman desk'],
  formations: ['Draw up an array', 'The array desk'],
  enchanting: ['Inscribe a glyph', 'The glyph table'],
  puppetry: ['Build a puppet', 'The puppet workshop'],
  beastTaming: ['See to the beasts', 'The beast yard'],
  divination: ['Read the stars', 'The Heaven-Worship Altar'],
  farming: ['Sow this bed', 'Your field'],
};
/** What the recipes of a craft are called together, where the website has no kinds for them. */
const ALL: Partial<Record<SkillId, string>> = { divination: 'The sky', beastTaming: 'Feed' };
/** Recipes to a page, so that it is read without being drawn small. */
const PER_PAGE = 8;

interface Stay {
  place: Place;
  action: ActionState;
  /** What had been made, spoiled and learned when the work here began: the basket is what came since. */
  made: Record<string, number>;
  spoiled: number;
  xp: number;
  /** Insight into the recipe when it began: it grows by one batch's seconds each time a batch is done. */
  insight: number;
}

let at: Stay | null = null;
let laidDown: Stay | null = null;
/** Why the work here stopped by itself, until one leaves or begins again. */
let ended: { id: string; why: string } | null = null;
/** Spots picked bare this visit in a land the engine does not count them in: by spot, the day. */
let worn: Record<string, number> = {};

/** Another cultivator, or the first: nobody is anywhere yet. */
export function forgetPlaces(): void {
  at = laidDown = ended = null;
  worn = {};
  forgetWord();
  forgetFarm();
}

const sits = (a: ActionState | null): boolean => !!a && (a.type === 'meditate' || a.type === 'contemplate' || a.type === 'nurtureSoul' || a.type === 'comprehendUnique');
const today = (s: GameState): number => Math.floor(s.time.worldSec / DAY_REAL_SEC);
const name = (id: string): string => ITEMS[id]?.name ?? id;
const bank = (p: Place): { region: string; i: number } => {
  const cut = p.id.lastIndexOf('_');
  return { region: p.id.slice(p.id.indexOf('_') + 1, cut), i: Number(p.id.slice(cut + 1)) };
};
const waterOf = (p: Place): string => WATER_AT[bank(p).region] ?? 'stream';
const isSpot = (p: Place): boolean => p.kind === 'herb' || p.kind === 'ore' || p.kind === 'wood';
const isFarm = (p: Place): boolean => p.kind === 'bench' && p.look === 'farming';
const isBench = (p: Place): boolean => p.kind === 'fish' || (p.kind === 'bench' && !!BENCHES[p.look as SkillId]);

function skillOf(p: Place): SkillId | null {
  if (isSpot(p)) return SKILL_ACTIONS[p.look]?.skill ?? null;
  if (p.kind === 'fish') return 'fishing';
  return isBench(p) ? (p.look as SkillId) : null;
}

/** Whether what is being done now is still what was begun here. */
function same(stay: Stay, a: ActionState | null): boolean {
  if (stay.place.kind === 'seat') return sits(a);
  return a?.type === 'skill' && stay.action.type === 'skill' && a.actionId === stay.action.actionId;
}

/** The engine, or a choice in the menu, may have moved on to something else: then nobody is at work here any more. */
function settle(g: Game): void {
  const a = g.state.action;
  if (at && !same(at, a)) {
    const def = at.action.type === 'skill' ? SKILL_ACTIONS[at.action.actionId] : undefined;
    const why = def ? canPerform(g.state, def).reason : undefined;
    ended = why ? { id: at.place.id, why } : null;
    at = null;
  }
  if (at && a) at.action = a;
  // Something else taken up since: what was laid down is let go.
  if (laidDown && a) laidDown = null;
}

function made(s: GameState): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(s.stats)) if (k.startsWith('made_') || k.startsWith('caught_')) out[k] = n;
  return out;
}

function begin(g: Game, p: Place, from?: Stay): void {
  const s = g.state;
  const skill = skillOf(p);
  const id = s.action?.type === 'skill' ? s.action.actionId : '';
  ended = null;
  laidDown = null;
  // Come back to: the basket is the one set down.
  at = from && from.place.id === p.id ? { ...from, action: s.action! } : { place: p, action: s.action!, made: made(s), spoiled: spoiledNow(s), xp: skill ? s.skills[skill].xp : 0, insight: skill ? (s.skills[skill].comprehension[id] ?? 0) : 0 };
}

const spoiledNow = (s: GameState): number => (s.stats.ruinedBatches ?? 0) + (s.stats.burstBatches ?? 0);

const workOf = (stay: Stay): SkillActionDef | undefined => (stay.action.type === 'skill' ? SKILL_ACTIONS[stay.action.actionId] : undefined);

/** What this work has given since it began here: each thing, and how many. */
function taken(s: GameState, stay: Stay, def: SkillActionDef): { id: string; n: number }[] {
  const mine = new Set(def.outputs.map((o) => o.itemId));
  return Object.entries(made(s))
    .map(([k, n]) => ({ id: k.slice(k.indexOf('_') + 1), n: n - (stay.made[k] ?? 0) }))
    .filter(({ id, n }) => n > 0 && (mine.has(id) || mine.has(ITEMS[id]?.baseId ?? '')));
}

/**
 * The work as the hands do it (HandWork.cs): how long a batch takes and how far on this one is, how many are done since it
 * began here and how many of those were lost, and what came of them. The body in the world works to this and lets fall only
 * what is here already; nothing it does is ever told to the engine.
 */
function handsAt(g: Game, stay: Stay): object | null {
  const def = workOf(stay);
  if (!def || stay.action.type !== 'skill') return null;
  const s = g.state;
  const out = ITEMS[def.outputs[0]?.itemId];
  return {
    act: def.id,
    skill: def.skill,
    sec: effectiveInterval(g, def),
    done: stay.action.progressSec,
    made: Math.round(((s.skills[def.skill].comprehension[def.id] ?? 0) - stay.insight) / def.intervalSec),
    lost: spoiledNow(s) - stay.spoiled,
    shape: out?.equip?.weaponType ?? out?.category ?? '',
    got: taken(s, stay, def).map((x) => ({ ...x, name: name(x.id) })),
  };
}

/** What has come of the work at a place since it began: things by name, batches lost, experience. */
function basket(g: Game, stay: Stay): string {
  const s = g.state;
  const def = workOf(stay);
  if (!def) return '';
  const got = taken(s, stay, def).map((x) => `${amount(x.n)} ${name(x.id)}`);
  const lost = spoiledNow(s) - stay.spoiled;
  if (lost > 0) got.push(`${amount(lost)} ${lost === 1 ? 'batch' : 'batches'} spoiled`);
  const xp = s.skills[def.skill].xp - stay.xp;
  if (xp >= 1) got.push(`${amount(xp)} experience`);
  return got.join(', ');
}

/** The level one has in the craft of a place, and what is left of it. */
function level(g: Game, skill: SkillId): { text: string; part: number } {
  const s = g.state;
  const lv = skillLevel(s, skill);
  const floor = xpForLevel(lv);
  const top = xpForLevel(lv + 1);
  const capped = isSkillCapped(s, skill);
  const eta = nextLevelEta(g, skill);
  return {
    text: `${SKILLS[skill].name}, level ${lv}${capped ? ', the most your realm allows' : eta !== null ? `. Level ${lv + 1} in about ${duration(Math.max(1, eta))}` : ''}`,
    part: capped ? 1 : Math.max(0, Math.min(1, (s.skills[skill].xp - floor) / (top - floor))),
  };
}

/** What a recipe or a spot still asks of the cultivator themself, or empty. */
function shut(s: GameState, def: SkillActionDef): string {
  const asks: string[] = [];
  if (def.realmReq !== undefined && s.player.realm < def.realmReq) asks.push(realmTitle(def.realmReq));
  if (skillLevel(s, def.skill) < def.level) asks.push(`${SKILLS[def.skill].name} level ${def.level}`);
  return asks.join(' and ') || (recipeUnknown(s, def) ?? '');
}

/** Why nothing can be done here yet, in the website's own words, or empty. */
function locked(g: Game, p: Place): string {
  const skill = skillOf(p);
  if (!skill) return '';
  if (!isUnlocked(g.state, `skill:${skill}`)) return `${SKILLS[skill].name} opens: ${UNLOCK_BY_KEY[`skill:${skill}`].requirement}`;
  return isSpot(p) ? shut(g.state, SKILL_ACTIONS[p.look]) : '';
}

/** Days until a spot looks whole again: the website's count where it keeps one, else this visit's. */
function regrows(s: GameState, region: string, i: number): number {
  const day = worn[spotKey(region, i)];
  return Math.max(spotRegrowsIn(s, region, i), day === undefined ? 0 : Math.max(0, day + SPOT_REGROW_DAYS - today(s)));
}

function sitting(a: ActionState): string {
  return a.type === 'contemplate' ? `contemplate the ${DAOS[a.daoId].name}` : a.type === 'nurtureSoul' ? 'nurture your soul' : a.type === 'comprehendUnique' ? 'comprehend your own Dao' : 'cultivate';
}

const doingWords = (a: ActionState): string =>
  a.type === 'contemplate' ? `Contemplating the ${DAOS[a.daoId].name}` : a.type === 'nurtureSoul' ? 'Nurturing your soul' : a.type === 'comprehendUnique' ? 'Comprehending your own Dao' : a.type === 'skill' ? working(SKILL_ACTIONS[a.actionId]) : 'Cultivating';

function working(def: SkillActionDef): string {
  if (def.fishing) return `Fishing with ${name(def.fishing.bait)}`;
  if (def.skill === 'divination') return def.name.replace(/^Read /, 'Reading ');
  const v = VERBS[def.skill];
  return v ? `${v[1]} ${def.name}` : `Making ${def.name}`;
}

/**
 * The place one stands by, as the prompt says it. `press`: what the key does here, empty when nothing can be done.
 * `page`: the key opens the page `page` instead of starting anything.
 */
export function placeView(g: Game, p: Place): object {
  settle(g);
  const s = g.state;
  const here = at?.place.id === p.id ? at : null;
  const shelved = laidDown && (laidDown.place.id === p.id || (p.kind === 'seat' && laidDown.place.kind === 'seat')) ? laidDown : null;
  const skill = skillOf(p);
  const needs = locked(g, p);
  const told = { id: p.id, kind: p.kind, busy: !!here, paused: !!shelved, open: !needs, needs, press: '', title: '', note: '', page: '', part: 0, got: here ? basket(g, here) : '', bare: false, hand: null as object | null };
  if (p.kind === 'seat') {
    told.press = shelved ? `Settle, and go on to ${sitting(shelved.action)}` : sits(s.action) ? `Settle, and ${sitting(s.action!)} here` : 'Settle and cultivate';
    if (here) told.title = doingWords(here.action);
    return told;
  }
  if (!skill) return { ...told, open: false };
  if (isFarm(p)) return needs ? { ...told, title: BENCHES.farming![1] } : { ...told, ...farmView(g, p, level(g, 'farming')) };
  if (here) {
    const lv = level(g, skill);
    told.title = doingWords(here.action);
    told.note = lv.text;
    told.part = lv.part;
    told.hand = handsAt(g, here);
  }
  if (isSpot(p)) {
    const def = SKILL_ACTIONS[p.look];
    const { region, i } = bank(p);
    const days = regrows(s, region, i);
    told.bare = days > 0;
    told.title ||= def.name;
    told.press = `${shelved ? 'Go on ' + VERBS[skill]![1].toLowerCase() : VERBS[skill]![0]} ${def.name}`;
    if (!here) told.note = days > 0 ? `Picked by hand: whole again in ${days} ${days === 1 ? 'day' : 'days'}. What is left can still be gathered.` : `One every ${effectiveInterval(g, def).toFixed(1)} s. ${level(g, skill).text}.`;
    return told;
  }
  const press = p.kind === 'fish' ? 'Fish here' : BENCHES[skill]![0];
  told.title ||= title(p);
  // With nothing ready to make, the first real list, so the page is never opened on an empty one.
  const first = needs || p.kind === 'fish' || offered(g, p).all.some((d) => canPerform(s, d).ok) ? 0 : 1;
  told.page = needs ? '' : `craft|${p.id}|${p.kind}|${p.look}|list|${first}|0`;
  // Laid down, and what it takes still in the ring: the key goes straight on. Else it is chosen afresh.
  const on = shelved?.action.type === 'skill' && canPerform(s, SKILL_ACTIONS[shelved.action.actionId]).ok ? shelved : null;
  told.paused = !!on;
  told.press = on ? `Go on: ${lower(doingWords(on.action))}` : press;
  if (on) told.page = '';
  if (!here) told.note = `${level(g, skill).text}.`;
  return told;
}

const lower = (t: string): string => t.charAt(0).toLowerCase() + t.slice(1);

/** The work itself taken up again, from where it was laid down when it is the same. */
function startSkill(g: Game, actionId: string, from?: Stay): boolean {
  const s = g.state;
  const now = s.action;
  // Already at it, begun from the menu: it goes on here, and nothing under way is lost.
  if (now?.type === 'skill' && now.actionId === actionId && !now.queued) return true;
  g.startSkill(actionId);
  if (s.action?.type !== 'skill' || s.action.actionId !== actionId || s.action.queued) return false;
  if (from?.action.type === 'skill' && from.action.actionId === actionId) s.action.progressSec = from.action.progressSec;
  return true;
}

/**
 * Press the key at a place: begin there, or go on with what was laid down there. `choice`: the recipe or the cast,
 * from the place's own page. Empty when one is at work there now, else why not.
 */
export function workAt(g: Game, p: Place, choice: string): string {
  settle(g);
  const s = g.state;
  const was = laidDown;
  const shutOut = locked(g, p);
  if (shutOut) return shutOut;
  if (p.kind === 'seat') {
    const back = was && was.place.kind === 'seat' ? was.action : null;
    if (back?.type === 'contemplate') g.contemplate(back.daoId);
    else if (back?.type === 'nurtureSoul') g.nurtureSoul();
    else if (back?.type === 'comprehendUnique') g.comprehendUnique();
    if (!sits(s.action) || s.action?.type === 'meditate') g.meditate();
    begin(g, p);
    return '';
  }
  const skill = skillOf(p);
  if (!skill) return 'There is nothing to do here yet.';
  if (isFarm(p)) return farmWork(g, p, choice);
  const from = was?.place.id === p.id ? was : at?.place.id === p.id ? at : undefined;
  const actionId = isSpot(p) ? p.look : choice || (from?.action.type === 'skill' ? from.action.actionId : '');
  const def = SKILL_ACTIONS[actionId];
  if (!def || def.skill !== skill || (def.fishing && def.fishing.water !== waterOf(p))) return 'That is not done here.';
  if (!startSkill(g, actionId, from)) {
    const asks = shut(s, def);
    return asks ? `Not yet: it needs ${asks}.` : `${canPerform(s, def).reason ?? 'It cannot be begun now'}.`.replace(/\.\.$/, '.');
  }
  begin(g, p, from?.action.type === 'skill' && from.action.actionId === actionId ? from : undefined);
  if (isSpot(p)) {
    // The website's find for walking to it: what is ready on the spot comes away in the hand first.
    const { region, i } = bank(p);
    if (!isTravelling(s) && currentRegionId(s) === region && !spotBlocker(s, region, i)) g.gatherSpot(region, i);
    worn[spotKey(region, i)] ??= today(s);
    if (worn[spotKey(region, i)] + SPOT_REGROW_DAYS <= today(s)) worn[spotKey(region, i)] = today(s);
  }
  return '';
}

/** Walk away from the place: the work there is laid down until they come back. What to tell them, or empty. */
export function leavePlace(g: Game): string {
  settle(g);
  ended = null;
  if (farmLeave() || !at) return '';
  const stay = at;
  at = null;
  const got = basket(g, stay);
  laidDown = { ...stay, action: { ...g.state.action! } };
  g.stopAction();
  return `${doingWords(stay.action)} is paused.${got ? ` You carry away ${got}.` : ''} ${stay.place.kind === 'seat' ? 'Settle at a quiet seat to go on' : 'Come back to go on'}. If you close the game, you go back to cultivating.`;
}

/**
 * What the save says they are doing, where that is not what they are doing now: with work laid down and nothing
 * taken up since, closing the game goes back to cultivating (owner, 2026-12-16). Null to save it as it is.
 */
export function actionWhenClosed(g: Game): ActionState | null {
  settle(g);
  return laidDown && !g.state.action ? { type: 'meditate' } : null;
}

/** For the card and the world: where one is at work, what is laid down, why it stopped, and the spots picked in a region. */
export function placeShort(g: Game): object {
  settle(g);
  const s = g.state;
  const bare = new Set([...Object.keys(s.walk.picked), ...Object.keys(worn)]);
  const bed = tendingShort();
  return {
    at: bed?.at ?? at?.place.id ?? '',
    doing: bed?.doing ?? (at ? doingWords(at.action) : ''),
    got: bed?.got ?? (at ? basket(g, at) : ''),
    fields: fieldsShort(g),
    paused: laidDown ? doingWords(laidDown.action) : '',
    ended: ended?.why ?? '',
    bare: [...bare].filter((k) => {
      const [region, i] = k.split(':');
      return regrows(s, region, Number(i)) > 0;
    }),
  };
}

// ---- The page of a furnace, a forge, a stove or a bank.

const parse = (which: string): { p: Place; mode: string; a: string; b: string } => {
  const [, id, kind, look, mode, a, b] = which.split('|');
  return { p: { id, kind, look }, mode, a, b: b ?? '0' };
};

/** The recipes a place offers, by kind, as the website's page groups them. A bank offers its own water and the baits. */
function offered(g: Game, p: Place): { kinds: string[]; all: SkillActionDef[]; kindOf: (a: SkillActionDef) => string } {
  const s = g.state;
  const skill = skillOf(p)!;
  const water = p.kind === 'fish' ? waterOf(p) : '';
  const all = byUnlockLevel(actionsForSkill(skill).filter((a) => recipeKnown(s, a) && (!water || !a.fishing || a.fishing.water === water)), (a) => recipeOpen(s, a));
  const kinds = recipeKinds(all);
  const every = ALL[skill] ?? 'Every recipe';
  const kindOf = water ? (a: SkillActionDef) => (a.fishing ? 'Cast here' : 'Make bait') : kinds.length ? recipeKind : () => every;
  return { kinds: water ? ['Cast here', 'Make bait'] : ['Ready now', ...(kinds.length ? kinds : [every]), ...(EXTRA_KINDS[skill] ?? [])], all, kindOf };
}

/** How many times over what is held would do it: without end where it takes nothing. */
const enough = (s: GameState, def: SkillActionDef): number => Math.min(...def.inputs.map((i) => Math.floor(haveForCost(s, i.itemId) / marginQty(s, def, i))));

/** The altar is the Foothills' own: elsewhere the stars are read on a sect's star terrace. */
const title = (p: Place): string => (p.kind === 'fish' ? WATER_BY_ID[waterOf(p)].name : p.look === 'divination' && p.id !== 'bench_divination' ? 'The star terrace' : (BENCHES[p.look as SkillId]?.[1] ?? ''));
const label = (def: SkillActionDef): string => (def.fishing ? name(def.fishing.bait) : def.name);

/** craft|<id>|<kind>|<look>|list|<group>|<page>, or craft|<id>|<kind>|<look>|one|<recipe>. Null when there is none. */
export function craftPage(g: Game, which: string): object | null {
  settle(g);
  const { p, mode, a, b } = parse(which);
  if (!isBench(p) || locked(g, p)) return null;
  if (isFarm(p)) return farmPage(g, p, mode, a, Number(b) || 0, level(g, 'farming'));
  if (mode === 'one' && a.includes(':')) return extraOne(g, p, a);
  return mode === 'one' ? recipe(g, p, a) : recipes(g, p, Number(a) || 0, Number(b) || 0);
}

function recipes(g: Game, p: Place, group: number, page: number): object {
  const s = g.state;
  const skill = skillOf(p)!;
  const { kinds, all, kindOf } = offered(g, p);
  const root = `craft|${p.id}|${p.kind}|${p.look}`;
  const on = at?.place.id === p.id && at.action.type === 'skill' ? at.action.actionId : '';
  const kind = kinds[group] ?? kinds[0];
  if (EXTRA_KINDS[skill]?.includes(kind)) return extraList(g, p, group, page);
  const found = kind === 'Ready now' ? all.filter((d) => canPerform(s, d).ok) : all.filter((d) => kindOf(d) === kind);
  // What can be made first is at the head; what comes next of the rest follows it, the far end of the road last.
  const sorted = [...found.filter((d) => recipeOpen(s, d)).reverse(), ...found.filter((d) => !recipeOpen(s, d))];
  const pages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const shown = sorted.slice(Math.min(page, pages - 1) * PER_PAGE, (Math.min(page, pages - 1) + 1) * PER_PAGE);
  const live: Record<string, string> = { level: level(g, skill).text, now: on ? nowLine(g) : '' };
  for (const d of shown) {
    const n = recipeOpen(s, d) ? enough(s, d) : 0;
    live[d.id] = `${!recipeOpen(s, d) ? `Needs ${shut(s, d)}` : n === Infinity ? `One every ${effectiveInterval(g, d).toFixed(1)} s` : n > 0 ? `Enough for ${amount(n)}` : `Short of ${missing(s, d)}`}`;
  }
  return {
    title: title(p),
    part: level(g, skill).part,
    kinds: kinds.map((k, i) => ({ id: `${root}|list|${i}|0`, name: k, on: k === kind })),
    empty: shown.length ? '' : kind === 'Ready now' ? 'Nothing can be made with what you hold. The other lists say what each recipe needs.' : 'Nothing here yet.',
    recipes: shown.map((d) => ({ id: d.id, name: label(d), to: `${root}|one|${d.id}`, on: d.id === on, open: recipeOpen(s, d) })),
    page: pages > 1 ? `Page ${Math.min(page, pages - 1) + 1} of ${pages}` : '',
    before: page > 0 ? `${root}|list|${group}|${page - 1}` : '',
    after: page < pages - 1 ? `${root}|list|${group}|${page + 1}` : '',
    live,
  };
}

/** A list of what is not a recipe (placeExtras.ts), laid out as the recipes are. */
function extraList(g: Game, p: Place, group: number, page: number): object {
  const { kinds } = offered(g, p);
  const root = `craft|${p.id}|${p.kind}|${p.look}`;
  const all = extras(g, kinds[group], skillOf(p)!);
  const pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const now = Math.min(page, pages - 1);
  const shown = all.slice(now * PER_PAGE, (now + 1) * PER_PAGE);
  const lv = level(g, skillOf(p)!);
  return {
    title: title(p),
    part: lv.part,
    kinds: kinds.map((k, i) => ({ id: `${root}|list|${i}|0`, name: k, on: i === group })),
    empty: shown.length ? '' : extrasEmpty(g, kinds[group], skillOf(p)!),
    recipes: shown.map((x) => ({ id: x.id, name: x.name, to: `${root}|one|${x.id}`, on: false, open: x.open })),
    page: pages > 1 ? `Page ${now + 1} of ${pages}` : '',
    before: now > 0 ? `${root}|list|${group}|${now - 1}` : '',
    after: now < pages - 1 ? `${root}|list|${group}|${now + 1}` : '',
    live: { level: lv.text, now: '', ...Object.fromEntries(shown.map((x) => [x.id, x.line])) },
  };
}

/** One of them, laid out as a recipe is, but with nothing to begin: `start` is empty. */
function extraOne(g: Game, p: Place, id: string): object | null {
  const told = extraPage(g, id);
  if (!told) return null;
  const { kinds } = offered(g, p);
  const group = kinds.findIndex((k) => extras(g, k, skillOf(p)!).some((x) => x.id === id));
  // A place offers only what is done there.
  if (group < 0) return null;
  const lv = level(g, skillOf(p)!);
  const live: Record<string, string> = { now: extraWord(id), level: lv.text };
  told.needs.forEach((n, i) => (live[`need${i}`] = `${n.met ? '' : 'Still needed: '}${n.text}`));
  told.use.forEach((u) => (live[`use${u.id}`] = u.label));
  return {
    title: told.title,
    about: told.about,
    makes: told.makes,
    needs: told.needs.map((n, i) => ({ key: `need${i}`, met: n.met })),
    risk: '',
    grades: '',
    fires: [],
    start: '',
    on: false,
    can: false,
    why: '',
    use: told.use.map((u) => ({ id: u.id, text: u.text, can: u.can })),
    back: `craft|${p.id}|${p.kind}|${p.look}|list|${group}|0`,
    part: lv.part,
    live,
  };
}

const missing = (s: GameState, def: SkillActionDef): string =>
  def.inputs
    .filter((i) => haveForCost(s, i.itemId) < marginQty(s, def, i))
    .map((i) => name(i.itemId))
    .join(' and ');

function nowLine(g: Game): string {
  if (!at) return '';
  const got = basket(g, at);
  return `${doingWords(at.action)} now.${got ? ` So far: ${got}.` : ''}`;
}

function recipe(g: Game, p: Place, id: string): object | null {
  const s = g.state;
  const def = SKILL_ACTIONS[id];
  const { all, kinds, kindOf } = offered(g, p);
  if (!def || !all.includes(def)) return null;
  const root = `craft|${p.id}|${p.kind}|${p.look}`;
  const stakes = craftStakes(g, id, 'times', 1)!;
  const open = recipeOpen(s, def);
  const on = at?.place.id === p.id && at.action.type === 'skill' && at.action.actionId === id;
  const ladder = gradesForSkill(def.skill);
  const fish = def.fishing ? WATER_BY_ID[def.fishing.water].fish : null;
  const bitten = def.fishing ? caughtHere(s, id) : [];
  const live: Record<string, string> = { now: on ? nowLine(g) : '', level: level(g, def.skill).text };
  def.inputs.forEach((i, n) => (live[`need${n}`] = `${haveForCost(s, i.itemId) < marginQty(s, def, i) ? 'Still needed: ' : ''}${marginQty(s, def, i)} ${name(i.itemId)}   (you hold ${amount(haveForCost(s, i.itemId))})`));
  const use = held(g, def).map((h) => {
    live[`use${h.id}`] = `${h.verb} ${name(h.id)}   (you hold ${amount(s.bank[h.id] ?? 0)})`;
    return { id: h.id, text: h.text, can: h.can };
  });
  return {
    title: def.fishing ? `${title(p)}: ${label(def)}` : def.name,
    about: def.fishing ? BAIT_BY_ID[def.fishing.bait].description : (def.description ?? ITEMS[def.outputs[0].itemId].description),
    makes: fish
      ? `A cast every ${stakes.sec.toFixed(1)} s. ${bitten.length ? `It has brought up ${bitten.map((f) => FISH_BY_ID[f].name).join(' and ')} here.` : 'What takes it here is yours to learn.'}`
      : `${stakes.outputs.map((o) => `${o.qty} ${name(o.itemId)}`).join(', ')} every ${stakes.sec.toFixed(1)} s.${stakes.rare.length ? ` Now and then ${stakes.rare.map((o) => name(o.itemId)).join(' or ')}.` : ''}${def.nightBonusPct ? ' More comes at night.' : ''}`,
    needs: def.inputs.map((i, n) => ({ key: `need${n}`, met: haveForCost(s, i.itemId) >= marginQty(s, def, i) })),
    // At the heat the fire is kept at now.
    risk: stakes.ruin > 0 ? `${Math.round(stakes.ruin * 100)}% of batches are spoiled${stakes.ruinLeaves ? ` and leave only ${name(stakes.ruinLeaves)}` : ''}.` : isQualitySkill(def.skill) ? `No batch is spoiled at this ${modeName(def.skill, 'fierce') === FIRE_MODES.fierce.name ? 'heat' : 'pace'}.` : '',
    grades: stakes.grades ? `Comes out ${stakes.grades[0] === stakes.grades[1] ? ladder[stakes.grades[0]].name : `${ladder[stakes.grades[0]].name} to ${ladder[stakes.grades[1]].name}`}.` : '',
    fires: isQualitySkill(def.skill) ? (Object.keys(FIRE_MODES) as FireMode[]).map((m) => ({ id: m, name: modeName(def.skill, m), on: s.crafting.fireMode === m })) : [],
    start: on ? 'At work' : `${def.fishing ? 'Cast' : 'Begin'}`,
    on,
    can: open && canPerform(s, def).ok,
    why: !open ? `Not yet: it needs ${shut(s, def)}.` : (canPerform(s, def).reason ?? ''),
    use,
    back: `${root}|list|${Math.max(0, kinds.indexOf(kindOf(def)))}|0`,
    part: level(g, def.skill).part,
    live,
  };
}

/** What this recipe makes that is in the ring and can be used at once, the finest first: a pill or a dish taken, a tool set up, gear put on, a talisman on the belt, a glyph set, an array laid, a puppet called. */
function held(g: Game, def: SkillActionDef): { id: string; verb: string; text: string; can: boolean }[] {
  const s = g.state;
  const mine = new Set(def.outputs.map((o) => o.itemId));
  return Object.keys(s.bank)
    .filter((id) => (s.bank[id] ?? 0) > 0 && ITEMS[id] && (mine.has(id) || mine.has(ITEMS[id].baseId ?? '')))
    .flatMap((id) => {
      const item = ITEMS[id];
      if (item.pill) {
        const told = pillPreview(g, id);
        // A pill for a breakthrough alone is taken on the breakthrough's own page.
        if (!told) return [{ id, verb: 'For the breakthrough:', text: 'Tick it on the breakthrough’s page when you are ready to try.', can: false }];
        return [{ id, verb: 'Take', text: told.refused ? `Not now: ${told.refused}.` : `Gives ${told.gives.join(', ')}. Pill toxicity ${Math.round(told.toxicityFrom)} to ${Math.round(told.toxicityTo)}.`, can: !told.refused }];
      }
      if (item.food) return [{ id, verb: 'Eat', text: item.description, can: true }];
      if (item.tool) return [{ id, verb: 'Set up', text: item.description, can: true }];
      const other = spareUse(s, id);
      if (other) return [{ id, ...other }];
      if (item.equip) return [{ id, verb: 'Put on', text: s.player.realm < item.equip.realmReq ? `Needs ${realmTitle(item.equip.realmReq)}.` : item.description, can: s.player.realm >= item.equip.realmReq }];
      return [];
    })
    .sort((x, y) => (ITEMS[y.id].sellPrice ?? 0) - (ITEMS[x.id].sellPrice ?? 0))
    .slice(0, 3);
}

/** The holder a glyph goes to, and the socket: over a lesser one of its own kind, else an empty one. Never over another kind: that one would be lost. */
function socketFor(s: GameState, id: string): { slot: 'weapon' | 'robe' | 'treasure'; socket: number; over: string } | null {
  const glyph = ITEMS[id]?.glyph;
  if (!glyph || glyph.slot === 'tool') return null;
  const set = slotGlyphs(s, glyph.slot);
  const same = set.findIndex((x) => !!x && ITEMS[x]?.glyph?.kind === glyph.kind);
  if (same >= 0) return (ITEMS[set[same]!].glyph!.grade ?? 0) < glyph.grade ? { slot: glyph.slot, socket: same, over: set[same]! } : null;
  const free = set.indexOf(null);
  return free < 0 ? null : { slot: glyph.slot, socket: free, over: '' };
}

const freeArray = (s: GameState): number => s.formations.slots.slice(0, formationSlotCount(s)).findIndex((x) => !x);
const freePuppet = (s: GameState): number => Array.from({ length: combatPuppetSlots(s) }, (_, i) => combatPuppetIn(s, i)).findIndex((x) => !x);

/** What is done with a talisman, a glyph, a disc or a puppet, and why not now; null for anything else. */
function spareUse(s: GameState, id: string): { verb: string; text: string; can: boolean } | null {
  const item = ITEMS[id];
  if (id === TALISMAN_ID) return { verb: 'Kept for a storm:', text: 'It burns up by itself when heaven’s lightning falls on you.', can: false };
  if (item.talisman?.combat) {
    if (s.talismanBelt.includes(id)) return { verb: 'On your belt:', text: 'A fight uses it when it is needed.', can: false };
    const full = !s.talismanBelt.includes(null);
    return { verb: 'Put on your belt:', text: full ? `In place of ${name(s.talismanBelt[s.talismanBelt.length - 1]!)}, which goes on being held.` : item.description, can: true };
  }
  if (item.talisman?.buff) return { verb: 'Use', text: item.description, can: true };
  if (item.glyph) {
    const gives = item.glyph.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ');
    if (item.glyph.slot === 'tool') return { verb: 'For a tool:', text: `${gives}. The Steam game cannot set a tool’s glyph yet.`, can: false };
    const to = socketFor(s, id);
    const kind = GLYPH_KINDS.find((k) => k.id === item.glyph!.kind)?.name ?? '';
    const has = slotGlyphs(s, item.glyph.slot).some((x) => !!x && ITEMS[x]?.glyph?.kind === item.glyph!.kind);
    return { verb: `Set in your ${item.glyph.slot}:`, text: to ? `${gives}.${to.over ? ` Over the ${name(to.over)}, which is lost.` : ''}` : has ? `Your ${item.glyph.slot} already holds a ${kind} as good.` : `Every socket of your ${item.glyph.slot} is taken.`, can: !!to };
  }
  if (item.formation) {
    const def = FORMATIONS[item.formation];
    return { verb: 'Lay out in your abode:', text: !formationSlotCount(s) ? 'Your abode has no room for an array yet.' : freeArray(s) < 0 ? 'Every place for an array is taken.' : `${def.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}. It costs ${amount(def.upkeepPerHour)} spirit stones an hour.`, can: freeArray(s) >= 0 };
  }
  const puppet = PUPPET_BY_ITEM[id];
  if (!puppet) return null;
  if (puppet.kind === 'worker') return { verb: 'A worker:', text: 'The Steam game cannot give a puppet its work yet.', can: false };
  return { verb: 'Call to your side:', text: !combatPuppetSlots(s) ? 'Your abode’s Puppet Workshop must be level 2 first.' : freePuppet(s) < 0 ? 'Another stands beside you already.' : item.description, can: freePuppet(s) >= 0 };
}

/** Use one thing made here, by the website's own button for it. */
export function useMade(g: Game, id: string): void {
  if (id.includes(':') && (farmUse(g, id) || extraUsed(g, id))) return;
  const item = ITEMS[id];
  const s = g.state;
  if (!item || (s.bank[id] ?? 0) <= 0) return;
  const other = spareUse(s, id);
  if (other) {
    if (!other.can) return;
    const to = socketFor(s, id);
    if (item.talisman?.combat) g.setTalismanSlot(s.talismanBelt.includes(null) ? s.talismanBelt.indexOf(null) : s.talismanBelt.length - 1, id);
    else if (item.talisman) g.usePill(id);
    else if (to) g.inscribeGlyph(to.slot, to.socket, id);
    else if (item.formation) g.installFormation(freeArray(s), id);
    else g.setCombatPuppet(id, freePuppet(s));
    return;
  }
  if (item.pill || item.food) g.usePill(id);
  else if (item.tool) g.equipTool(id);
  else if (item.equip) g.equip(id);
}

export function heat(g: Game, mode: string): void {
  if (mode in FIRE_MODES) g.setFireMode(mode as FireMode);
}
