// "Ask where something is found": what a market's keeper can tell, reached from the counter (doorTown.ts). They choose what
// they ask about, what they lack first, then what this land gives, then the other lands they can walk to.
//
// The keeper makes nothing up. Every place is read out of the data the engine pays from: the gathering spots and what turns up
// beside them (data/explore.ts, data/map.ts), the hunting grounds and what falls there (data/hunt.ts, data/combat.ts), the
// markets' shelves, the crops and the crafts. What the website keeps to itself the keeper does not know: a rare drop before
// one has been slain (CombatPage), what bites before it has bitten (SkillPage), a lost or hidden recipe, a secret, a landmark
// far off. A keeper knows the lands of their own world only: a road to another is no road one can point down.
//
// A button's id is "ask", the page, and what it is about, an item last: "ask:of:<land>:herb:0", "ask:it:<land>:herb:0:<item>".
import { coresBelow } from '../data/beastCores';
import { MONSTERS, regionFloor, REGIONS } from '../data/combat';
import { LANDMARKS, SPOTS_PER_REGION, spotAction } from '../data/explore';
import { CROPS } from '../data/farming';
import { BAIT_BY_ID, FISH_BY_ID, WATER_BY_ID } from '../data/fishing';
import { HUNTING_GROUNDS } from '../data/hunt';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { ALL_MAP_REGIONS, mapLayerOf, REGION_MAP_BY_ID } from '../data/map';
import { realmStageName, realmTitle } from '../data/realms';
import { marketStock, SETTLEMENTS } from '../data/settlements';
import { actionsForSkill, SKILL_ACTIONS, SKILL_ORDER, SKILLS } from '../data/skills';
import type { MonsterDef, SkillActionDef, SkillId } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount, theName } from '../engine/numText';
import type { GameState } from '../engine/state';
import { hasFoundLandmark } from '../engine/systems/explore';
import { cropUnlocked } from '../engine/systems/farming';
import { caughtHere } from '../engine/systems/fishing';
import { marginQty } from '../engine/systems/imprintCraft';
import { haveForCost, itemCount } from '../engine/systems/inventory';
import { regionName } from '../engine/systems/place';
import { awaitingAcceptance, missionLocked, missionProgress } from '../engine/systems/sect';
import { stallsHere } from '../engine/systems/settlement';
import { skillLevel } from '../engine/systems/skills';
import { daysTo } from '../engine/systems/travelStakes';
import { isUnlocked } from '../engine/systems/tutorial';
import { requestProgress, requestsHeld } from '../engine/systems/wilds';
import { belowBlocker } from '../engine/systems/worldBelow';
import { recipeFound, recipeKnown } from '../ui/recipeFound';
import type { TownDoor } from './doors';
import { button, LONG, plain, type Button, type Page } from './page';

/**
 * The waters of the Steam world's fishing banks, by land (places.ts, WATER_AT, with the banks its land plans hold). A land
 * that is not here has no bank: Cloudpiercer has none. doorAsk.test.ts holds this against both.
 */
export const BANKS: Record<string, string> = {
  azureFoothills: 'stream', willowmere: 'lake', blackwindMarsh: 'marsh', ghostlightFens: 'marsh', leviathanCoast: 'sea', thousandIsles: 'sea',
  emberWastes: 'stream', frostpeak: 'stream', soulValley: 'stream', venomJungle: 'stream', fallenBattlefield: 'stream', redDust: 'stream', kunlun: 'stream', mirageSands: 'stream', southernWilds: 'stream',
};

const KINDS = { herb: 'Herbs', ore: 'Ores', wood: 'Woods', fish: 'Fish', beast: 'Beasts', other: 'Other things found there', place: 'Landmarks' } as const;
type Kind = keyof typeof KINDS;
const KIND_LIST = Object.keys(KINDS) as Kind[];
const SPOT_KIND: Partial<Record<SkillId, Kind>> = { herbGathering: 'herb', mining: 'ore', woodcutting: 'wood' };
const KIND_SKILL: Partial<Record<Kind, SkillId>> = { herb: 'herbGathering', ore: 'mining', wood: 'woodcutting' };

/** The recipes of each craft looked at for what is missing: the newest they can make. */
const NEWEST = 2;
/** The most things they are told they lack, and the most lands, beasts and crafts named in one answer. */
const MOST_LACKED = 16;
const MOST_LANDS = 4;
const MOST_BEASTS = 2;
const MOST_CRAFTS = 2;
/** A page does not scroll: the most lines of one answer. */
const MOST_LINES = 7;

const base = (id: string): string => ITEMS[id]?.baseId ?? id;
const met = (s: GameState, m: MonsterDef): boolean => (s.stats[`kill_${m.id}`] ?? 0) > 0;
/** What it is known to leave, as the combat page says it: what it often has, and all of it once one has fallen to them. */
const leaves = (s: GameState, m: MonsterDef): string[] => [...new Set(m.loot.filter((l) => l.chance > 0 && (met(s, m) || l.chance > 0.1)).map((l) => base(l.itemId)))];
const lower = (name: string): string => name.replace(/^The /, 'the ');
const land = (id: string): string => lower(regionName(id));
const and = (all: string[]): string => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}`);

// ---- What each land holds, read once out of the data

/** What the spots of a land give, the commonest first. */
const spotsOf = (id: string): SkillActionDef[] => [...new Set(Array.from({ length: SPOTS_PER_REGION }, (_, i) => spotAction(id, i)))].flatMap((a) => (a && SKILL_ACTIONS[a] ? [SKILL_ACTIONS[a]] : []));
let spots: Record<string, SkillActionDef[]> | null = null;
let shelves: Record<string, Set<string>> | null = null;
function spotsIn(id: string): SkillActionDef[] {
  spots ??= Object.fromEntries(ALL_MAP_REGIONS.map((r) => [r.id, spotsOf(r.id)]));
  return spots[id] ?? [];
}
/** Whether the market of a land sells it to them: its shelves, and the cores every market keeps for their realm (settlement.ts, stallsHere). */
function sells(s: GameState, id: string, item: string): boolean {
  shelves ??= Object.fromEntries(SETTLEMENTS.filter((t) => t.venues.includes('market')).map((t) => [t.regionId, new Set(marketStock(t).map((e) => e.itemId))]));
  return !!shelves[id] && (shelves[id].has(item) || coresBelow(s.player.realm).includes(item));
}

/** What grows in a spot for certain, and what is only now and then beside it. */
const gives = (a: SkillActionDef, item: string): boolean => a.outputs.some((o) => o.itemId === item && o.chance === undefined);
const hides = (a: SkillActionDef, item: string): boolean => a.outputs.some((o) => o.itemId === item && o.chance !== undefined);
const native = (id: string, item: string): boolean => REGION_MAP_BY_ID[id].natives.some((n) => n.itemId === item);

/** The lands of this world they can walk to: this one first, then the nearest. */
function openLands(s: GameState, here: string): string[] {
  const open = ALL_MAP_REGIONS.map((r) => r.id).filter((id) => id !== here && mapLayerOf(id) === mapLayerOf(here) && enters(s, id));
  const far = new Map(open.map((id) => [id, daysTo(s, id, here) ?? Infinity]));
  return [here, ...open.sort((a, b) => far.get(a)! - far.get(b)! || REGION_MAP_BY_ID[a].realmReq - REGION_MAP_BY_ID[b].realmReq)];
}
function enters(s: GameState, id: string): boolean {
  const region = REGIONS.find((r) => r.id === id);
  return s.player.realm >= REGION_MAP_BY_ID[id].realmReq && !(region && belowBlocker(s, region));
}

/** The beasts of a land the combat page would name to them: it folds away a land whose least beast is over a realm above them. */
function beastsIn(s: GameState, id: string): MonsterDef[] {
  const region = REGIONS.find((r) => r.id === id);
  if (!region || !isUnlocked(s, 'combat') || belowBlocker(s, region) || regionFloor(region) > s.player.realm + 1) return [];
  return region.monsters.flatMap((m) => (MONSTERS[m] ? [MONSTERS[m]] : [])).sort((a, b) => a.realm - b.realm || a.stage - b.stage);
}

/** The baits a fish has taken from their hook, at the water a land's banks stand on. */
const baitsFor = (s: GameState, fish: string, water: string): string[] => actionsForSkill('fishing').filter((a) => a.fishing?.water === water && caughtHere(s, a.id).includes(fish)).map((a) => a.fishing!.bait);
/** Whether they know what water a fish is of: it has bitten for them, or the codex has it. */
const knowsFish = (s: GameState, fish: string, water: string): boolean => !!s.codex.items[fish] || baitsFor(s, fish, water).length > 0;

/** Everything of one kind that can be asked about in a land. */
function thingsOf(s: GameState, here: string, id: string, kind: Kind): string[] {
  if (kind === 'beast') return beastsIn(s, id).map((m) => m.id);
  // The website names the landmarks of the land one stands in (ui/onFoot.ts); elsewhere only what they have found.
  if (kind === 'place') return LANDMARKS.filter((l) => l.regionId === id && (id === here || hasFoundLandmark(s, l.id))).map((l) => l.id);
  if (kind === 'fish') return !isUnlocked(s, 'skill:fishing') || !BANKS[id] ? [] : WATER_BY_ID[BANKS[id]].fish.map((f) => f.id).filter((f) => knowsFish(s, f, BANKS[id]));
  const skill = KIND_SKILL[kind];
  const grown = spotsIn(id).filter((a) => SPOT_KIND[a.skill] === kind).flatMap((a) => a.outputs.filter((o) => o.chance === undefined).map((o) => o.itemId));
  const more = REGION_MAP_BY_ID[id].natives.map((n) => n.itemId).filter((n) => ITEMS[n] && !spotsIn(id).some((a) => gives(a, n)) && (skill ? ITEMS[n].category === kind : !['herb', 'ore', 'wood'].includes(ITEMS[n].category)));
  return skill && !isUnlocked(s, `skill:${skill}`) ? [] : [...new Set([...grown, ...more])];
}

// ---- What they lack

interface Lack { id: string; beast: boolean; why: string }

/** What they were asked for, then what they are making, then what the newest recipes of each craft want. */
function lacks(s: GameState): Lack[] {
  const out: Lack[] = [];
  for (const r of requestsHeld(s)) {
    const n = requestProgress(s, r);
    if (n < r.qty) out.push({ id: r.target, beast: r.kind !== 'deliver', why: `For a request: ${n} of ${r.qty}` });
  }
  for (const m of s.sect.id ? s.sect.missions : []) {
    const n = missionProgress(s, m);
    if (n.done || awaitingAcceptance(m) || missionLocked(s, m) || !['hunt', 'gather', 'deliver'].includes(m.type)) continue;
    out.push({ id: m.target, beast: m.type === 'hunt', why: `For your sect: ${amount(Math.floor(n.value))} of ${m.qty}` });
  }
  const making = [...(s.action?.type === 'skill' ? [s.action.actionId] : []), ...s.activityQueue.flatMap((j) => (j.kind === 'craft' ? [j.actionId] : []))].flatMap((a) => SKILL_ACTIONS[a] ?? []);
  const short = (a: SkillActionDef) => a.inputs.filter((i) => haveForCost(s, i.itemId) < marginQty(s, a, i));
  const newest = SKILL_ORDER.filter((k) => SKILLS[k].kind === 'artisan' && isUnlocked(s, `skill:${k}`)).flatMap((k) =>
    actionsForSkill(k).filter((a) => recipeFound(s, a) && short(a).length > 0).sort((a, b) => b.level - a.level).slice(0, NEWEST));
  for (const a of [...making, ...newest]) for (const i of short(a)) out.push({ id: base(i.itemId), beast: false, why: `For ${a.name}: ${amount(Math.floor(haveForCost(s, i.itemId)))} of ${marginQty(s, a, i)}` });
  const seen = new Set<string>();
  return out.filter((x) => (x.beast ? MONSTERS[x.id] : ITEMS[x.id]) && !seen.has(x.id) && !!seen.add(x.id)).slice(0, MOST_LACKED);
}

// ---- The pages

/** Every page of it. A stale or made-up id leads back to the first, and names nothing. */
export function askPage(g: Game, door: TownDoor, rest: string[]): Page {
  const s = g.state;
  const here = door.land;
  const [verb, where = '', kind = '', page = '0', ...tail] = rest;
  const n = Number(page) || 0;
  if (verb === 'lack') return lackPage(s, Number(where) || 0);
  if (verb === 'lands') return landsPage(s, here, Number(where) || 0);
  const lands = openLands(s, here);
  const known = lands.includes(where) && Object.hasOwn(KINDS, kind);
  if (verb === 'land' && lands.includes(where)) return where === here ? home(s, here) : landPage(s, here, where);
  if (verb === 'of' && known) return thingsPage(s, here, where, kind as Kind, n);
  const id = tail.join(':');
  if (verb === 'it' && where === '-' && kind === 'lack') {
    const what = lacks(s).find((x) => x.id === id);
    return what ? answer(s, lands, what.beast ? 'beast' : 'other', id, `ask:lack:${n}`) : lackPage(s, n);
  }
  if (verb === 'it' && known) return thingsOf(s, here, where, kind as Kind).includes(id) ? answer(s, lands, kind as Kind, id, `ask:of:${where}:${kind}:${n}`) : thingsPage(s, here, where, kind as Kind, n);
  return home(s, here);
}

const kindButtons = (s: GameState, here: string, id: string): Button[] => KIND_LIST.map((k) => ({ k, n: thingsOf(s, here, id, k).length })).filter((x) => x.n).map((x) => button(`ask:of:${id}:${x.k}:0`, `${KINDS[x.k]} (${x.n})`));

function home(s: GameState, here: string): Page {
  const need = lacks(s).length;
  return {
    title: 'Ask where something is found', sub: `In this land: ${land(here)}`, text: ['“Ask. If I know, I will tell you.”'], notes: [],
    buttons: [
      ...(need ? [button('ask:lack:0', `What you still need (${need})`, 'For what you were asked for, and what you are making')] : []),
      ...kindButtons(s, here, here),
      ...(openLands(s, here).length > 1 ? [button('ask:lands:0', 'Ask about another land')] : []),
      button('home', 'Back to the counter'),
    ],
  };
}

/** The part of a long list on this page, and the way to the next. */
function part<T>(all: T[], n: number, id: (page: number) => string): { shown: T[]; more: Button[]; now: number } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const now = Math.min(Math.max(0, Math.floor(n)), last);
  return { shown: all.slice(now * LONG, (now + 1) * LONG), now, more: last ? [button(id(now === last ? 0 : now + 1), now === last ? 'Back to the first' : `More (${now + 1} of ${last + 1})`)] : [] };
}

const nameOf = (id: string, beast: boolean): string => plain(beast ? MONSTERS[id].name : itemName(id));

function lackPage(s: GameState, n: number): Page {
  const { shown, more, now } = part(lacks(s), n, (p) => `ask:lack:${p}`);
  return {
    title: 'What you still need', sub: '', text: shown.length ? [] : ['“There is nothing you lack that I can see.”'], notes: [],
    buttons: [...shown.map((x) => button(`ask:it:-:lack:${now}:${x.id}`, nameOf(x.id, x.beast), plain(x.why))), ...more, button('ask', 'Ask about something else')],
  };
}

function landsPage(s: GameState, here: string, n: number): Page {
  const all = openLands(s, here).slice(1);
  const { shown, more } = part(all, n, (p) => `ask:lands:${p}`);
  return {
    title: 'Ask about another land', sub: 'The nearest first', text: all.length ? [] : ['No other land is open to you yet.'], notes: [],
    buttons: [...shown.map((id) => button(`ask:land:${id}`, regionName(id))), ...more, button('ask', 'Ask about this land')],
  };
}

function landPage(s: GameState, here: string, id: string): Page {
  const kinds = kindButtons(s, here, id);
  return { title: regionName(id), sub: '', text: kinds.length ? [] : ['“I could not tell you what is found there.”'], notes: [], buttons: [...kinds, button('ask:lands:0', 'Another land'), button('ask', 'Ask about this land')] };
}

function thingsPage(s: GameState, here: string, id: string, kind: Kind, n: number): Page {
  const { shown, more, now } = part(thingsOf(s, here, id, kind), n, (p) => `ask:of:${id}:${kind}:${p}`);
  const row = (x: string): [string, string] => {
    if (kind === 'place') return [LANDMARKS.find((l) => l.id === x)!.name, ''];
    if (kind === 'beast') return [nameOf(x, true), realmStageName(MONSTERS[x].realm, MONSTERS[x].stage)];
    const spot = spotsIn(id).find((a) => gives(a, x));
    return [nameOf(x, false), spot ? wants(s, spot) : ''];
  };
  return {
    title: KINDS[kind], sub: regionName(id), text: shown.length ? [] : ['“None that I know of.”'], notes: [],
    buttons: [...shown.map((x) => button(`ask:it:${id}:${kind}:${now}:${x}`, ...row(x))), ...more, id === here ? button('ask', 'Ask about something else') : button(`ask:land:${id}`, 'Something else there')],
  };
}

// ---- The answer

/** What a spot or a recipe still asks of them, or empty. */
function wants(s: GameState, a: SkillActionDef): string {
  if (!isUnlocked(s, `skill:${a.skill}`)) return `${SKILLS[a.skill].name} opens: ${UNLOCK_BY_KEY[`skill:${a.skill}`].requirement}`;
  const asks = [...(a.realmReq !== undefined && s.player.realm < a.realmReq ? [realmTitle(a.realmReq)] : []), ...(skillLevel(s, a.skill) < a.level ? [`${SKILLS[a.skill].name} level ${a.level}`] : [])];
  return asks.length ? `Needs ${asks.join(' and ')}` : '';
}

/** Lands by name, the nearest first, and how many more there are. */
function named(ids: string[]): string {
  const rest = ids.length - MOST_LANDS;
  return rest > 0 ? `${ids.slice(0, MOST_LANDS).map(land).join(', ')} and ${rest} more ${rest === 1 ? 'land' : 'lands'}` : and(ids.map(land));
}

/** `lands`: those they can walk to, this one first. `back`: the list they came from. */
function answer(s: GameState, lands: string[], kind: Kind, id: string, back: string): Page {
  const page = kind === 'place' ? landmarkPage(s, id) : kind === 'beast' ? beastPage(s, lands, id) : itemPage(s, lands, id);
  return { ...page, buttons: [...page.buttons, button(back, 'Back to the list'), button('ask', 'Ask about something else')] };
}

function landmarkPage(s: GameState, id: string): Page {
  const l = LANDMARKS.find((x) => x.id === id)!;
  return { title: l.name, sub: '', text: [`It stands in ${land(l.regionId)}.`, hasFoundLandmark(s, id) ? 'You have stood before it.' : 'You have not stood before it yet.'], notes: [], buttons: [] };
}

function beastPage(s: GameState, lands: string[], id: string): Page {
  const m = MONSTERS[id];
  const at = lands.filter((l) => beastsIn(s, l).includes(m));
  const lairs = HUNTING_GROUNDS.filter((h) => at.includes(h.regionId) && (h.king === id || h.monsters.includes(id)));
  const roams = lairs.length
    ? lairs.map((h) => (h.king === id ? `It keeps its lair at ${lower(h.name)}, in ${land(h.regionId)}.` : `It roams ${lower(h.name)}, in ${land(h.regionId)}.`))
    : at.map((l) => `It roams ${land(l)}.`);
  const left = leaves(s, m).map((x) => itemName(x));
  return {
    title: nameOf(id, true), sub: realmStageName(m.realm, m.stage), text: roams.length ? roams : ['“I do not know where that one lives.”'],
    notes: [...(roams.length && left.length ? [`It may leave ${and(left.slice(0, 6))}${left.length > 6 ? ', and more' : ''}.`] : []), ...(m.realm > s.player.realm ? ['It is stronger than your realm.'] : [])],
    buttons: [],
  };
}

function itemPage(s: GameState, lands: string[], id: string): Page {
  const here = lands[0];
  const out: string[] = [];
  const needs: string[] = [];
  const at = new Set<string>();
  const tell = (line: string, where: string[] = []) => {
    out.push(line);
    where.forEach((l) => at.add(l));
  };

  // In the wilds: what the spots give, and what turns up while they gather there.
  const wild = lands.filter((l) => spotsIn(l).some((a) => gives(a, id)));
  const grows = Object.values(SKILL_ACTIONS).find((a) => SPOT_KIND[a.skill] && gives(a, id));
  if (wild.length && grows) {
    tell(`It ${grows.skill === 'mining' ? 'lies' : 'grows'} in the wilds of ${named(wild)}.`, wild);
    if (wants(s, grows)) needs.push(`To take it from the wilds: ${lowerFirst(wants(s, grows))}.`);
  }
  const strays = lands.filter((l) => native(l, id) && !wild.includes(l));
  if (strays.length) tell(`Now and then one turns up while you gather in ${named(strays)}.`, strays);

  // Off a hook, where it is known.
  const banks = FISH_BY_ID[id] ? lands.filter((l) => BANKS[l] && WATER_BY_ID[BANKS[l]].fish.some((f) => f.id === id) && knowsFish(s, id, BANKS[l])) : [];
  if (banks.length) {
    const baits = [...new Set(baitsFor(s, id, BANKS[banks[0]]))].map((b) => BAIT_BY_ID[b].name);
    tell(`It bites at the banks of ${named(banks)}.${baits.length ? ` It has taken your ${and(baits)}.` : ''}`, banks);
  }

  // From beasts, those they could face first.
  const beasts = lands.flatMap((l) => beastsIn(s, l).filter((m) => leaves(s, m).includes(id)).map((m) => ({ l, m }))).sort((a, b) => Number(a.m.realm > s.player.realm) - Number(b.m.realm > s.player.realm) || Number(b.l === here) - Number(a.l === here) || a.m.realm - b.m.realm);
  for (const { l, m } of beasts.slice(0, MOST_BEASTS)) {
    const ground = HUNTING_GROUNDS.find((h) => h.regionId === l && (h.king === m.id || h.monsters.includes(m.id)));
    tell(`${capital(theName(m.name))} may leave it, ${ground ? `at ${lower(ground.name)} in` : 'in'} ${land(l)}.${m.realm > s.player.realm ? ' It is stronger than your realm.' : ''}`, [l]);
  }

  // Over a counter.
  const price = stallsHere(s).find((e) => e.itemId === id)?.price;
  const sold = lands.filter((l) => l !== here && sells(s, l, id));
  const markets = sold.length ? `the market in ${named(sold)}` : '';
  if (price !== undefined) tell(`It is sold at this counter, for ${amount(price)} spirit ${price === 1 ? 'stone' : 'stones'}${markets ? `, and at ${markets}` : ''}.`, [here, ...sold]);
  else if (markets) tell(`It is sold at ${markets}.`, sold);

  // A rare find beside something else.
  for (const a of Object.values(SKILL_ACTIONS).filter((x) => SPOT_KIND[x.skill] && hides(x, id) && isUnlocked(s, `skill:${x.skill}`)).slice(0, MOST_CRAFTS)) {
    const beside = lands.filter((l) => spotsIn(l).includes(a));
    if (beside.length) tell(`Now and then one is found beside the ${a.name} of ${named(beside)}.`, beside);
  }

  // Grown or made by themself, in what is open to them.
  const crop = CROPS.find((c) => c.harvest === id);
  if (crop && isUnlocked(s, 'skill:farming')) {
    const no = cropUnlocked(s, crop).reason;
    tell(`It can be sown in a field of your own, from ${crop.seed === id ? 'one you hold' : itemName(crop.seed)}.${no ? ` ${no}.` : ''}`);
  }
  const made = Object.values(SKILL_ACTIONS).filter((a) => !SPOT_KIND[a.skill] && !a.fishing && a.outputs.some((o) => base(o.itemId) === id) && recipeKnown(s, a));
  const open = made.filter((a) => isUnlocked(s, `skill:${a.skill}`)).sort((a, b) => Number(!!wants(s, a)) - Number(!!wants(s, b)) || a.level - b.level);
  for (const a of open.slice(0, MOST_CRAFTS)) {
    const from = a.inputs.length ? `, from ${and(a.inputs.map((i) => `${i.qty} ${itemName(i.itemId)}`))}` : '';
    const sure = a.outputs.some((o) => base(o.itemId) === id && o.chance === undefined);
    tell(`${sure ? 'It comes' : 'Now and then it comes'} of ${SKILLS[a.skill].name}: ${a.name}${from}.${wants(s, a) ? ` ${wants(s, a)}.` : ''}`);
  }

  // Nothing they can use, but the keeper has heard of it.
  let word = '“I do not know where that is found.”';
  if (at.has(here)) word = '“You need not go far for that.”';
  else if (at.size) word = '“Not in this land. But I know where.”';
  else if (out.length) word = '“I know how it is come by.”';
  else if (made.length) word = '“That is made, by a craft you have not taken up yet.”';
  else if (ALL_MAP_REGIONS.some((r) => mapLayerOf(r.id) === mapLayerOf(here) && !lands.includes(r.id) && (spotsIn(r.id).some((a) => gives(a, id)) || native(r.id, id) || sells(s, r.id, id)))) word = '“I know of some, but in lands still closed to you.”';
  // The website says as much on every cast that has caught nothing yet.
  const hook = FISH_BY_ID[id] && !out.length ? ['What bites, and on which bait, is learned by fishing.'] : [];
  return {
    title: nameOf(id, false), sub: '', text: [word, ...out.slice(0, MOST_LINES).map(plain), ...hook],
    notes: [...needs, `You hold ${amount(Math.floor(itemCount(s, id)))}.`],
    buttons: price !== undefined ? [button(`goods:All:0:${id}`, 'See it on the shelf')] : [],
  };
}

const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const lowerFirst = (t: string): string => (t.startsWith('Needs ') ? `needs ${t.slice(6)}` : t);
