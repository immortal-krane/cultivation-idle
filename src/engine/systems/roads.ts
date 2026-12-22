/**
 * Rare finds that open new roads (roadmap stage 46, release 3; data/roads.ts).
 *
 * Each road item is read or used from the Storage Ring (followRoad), except the sealed key, which is
 * turned in a vault's door on the Combat page. They glint in the walk (pickGlint), now and then fall
 * from a boss (bossRoadFind), and the vaults keep a few.
 */
import { cacheHash, regionSeed } from '../../data/caches';
import { PATHS, TECHNIQUE_LIST } from '../../data/combat';
import { insightToNext, DAOS } from '../../data/daos';
import { HIDDEN_PLACE_BY_ID, HIDDEN_PLACE_INSIGHT, HIDDEN_PLACES } from '../../data/hiddenPlaces';
import { ITEMS } from '../../data/items';
import { ECHO_OPPORTUNITIES } from '../../data/lifeEchoes';
import { REGION_MAP_BY_ID } from '../../data/map';
import { OPPORTUNITY_INBOX_MAX, type OpportunityDef } from '../../data/opportunities';
import { WANDERER_CHANCE, WANDERERS } from '../../data/wanderers';
import { GLINT_CHANCE, HERMIT_HOURS, HERMITS, LOST_RECIPES, ROAD_BOSS_CHANCE, ROAD_BOSS_FROM_REALM, ROAD_FIND_WEIGHTS } from '../../data/roads';
import { DAY_REAL_SEC } from '../../data/time';
import type { MonsterDef, TechniqueDef } from '../../data/types';
import { addStat, type GameContext, type GameState } from '../state';
import { gainInsight } from './dao';
import { addItem, itemCount, removeItem } from './inventory';
import { echoFill, echoWaiting } from './lifeEchoes';
import { currentRegionId, isTravelling, regionName } from './place';
import { wallClock } from '../clock';

const today = (s: GameState) => Math.floor(s.time.worldSec / DAY_REAL_SEC);

/** A road, chosen by a number in [0, 1): the same number, the same road. */
export function roadFor(roll: number): string {
  const total = ROAD_FIND_WEIGHTS.reduce((n, r) => n + r.weight, 0);
  let at = roll * total;
  for (const r of ROAD_FIND_WEIGHTS) {
    at -= r.weight;
    if (at < 0) return r.itemId;
  }
  return ROAD_FIND_WEIGHTS[0].itemId;
}

// ── Glints in the walk ───────────────────────────────────

const glintKey = (regionId: string, day: number) => `${regionId}:${day}`;

/** Whether a land has something glinting in its wilds today, picked or not. */
export function glintToday(state: GameState, regionId: string, day = today(state)): boolean {
  if (!REGION_MAP_BY_ID[regionId]) return false;
  return state.roads.riceDay[regionId] === day || cacheHash(regionSeed(regionId), day * 7 + 3) < GLINT_CHANCE;
}

/** Whether today's glint in this land is still there to pick. */
export function glintWaiting(state: GameState, regionId: string): boolean {
  return glintToday(state, regionId) && !state.roads.glints.includes(glintKey(regionId, today(state)));
}

/** What today's glint in a land is. */
export function glintItem(regionId: string, day: number): string {
  return roadFor(cacheHash(regionSeed(regionId) ^ 0x5bd1e995, day));
}

/** Pick up today's glint, by hand, standing in its land. Returns the item, or null. */
export function pickGlint(g: GameContext, regionId: string): string | null {
  const s = g.state;
  if (isTravelling(s) || currentRegionId(s) !== regionId || !glintWaiting(s, regionId)) return null;
  const day = today(s);
  const itemId = glintItem(regionId, day);
  s.roads.glints = [...s.roads.glints.filter((k) => Number(k.split(':')[1]) >= day - 1), glintKey(regionId, day)];
  addItem(s, itemId, 1);
  addStat(s, 'glintsFound');
  g.log(`✨ Something glints in the grass of ${regionName(regionId)}: ${ITEMS[itemId].icon} ${ITEMS[itemId].name}.`, 'loot');
  g.invalidate();
  return itemId;
}

/** Now and then a boss leaves a road behind. Decided by its count, so the dice fall as before. */
export function bossRoadFind(g: GameContext, m: MonsterDef): void {
  const s = g.state;
  if (!m.boss || m.realm < ROAD_BOSS_FROM_REALM) return;
  const n = s.stats[`kill_${m.id}`] ?? 0;
  if (cacheHash(regionSeed(m.id), n) >= ROAD_BOSS_CHANCE) return;
  const itemId = roadFor(cacheHash(n, regionSeed(m.id) ^ 0x2545f491));
  addItem(s, itemId, 1);
  g.log(`✨ ${m.name} leaves something behind: ${ITEMS[itemId].icon} ${ITEMS[itemId].name}.`, 'loot');
}

// ── Following a road ─────────────────────────────────────

/** Why this road item cannot be followed now, or null. */
export function roadBlocker(state: GameState, itemId: string): string | null {
  const road = ITEMS[itemId]?.road;
  if (!road) return 'That is not a road.';
  if (itemCount(state, itemId) <= 0) return 'You do not have one.';
  switch (road) {
    case 'map':
      return mapTarget(state) ? null : 'Every hidden place a map could show you is already marked.';
    case 'recipe':
      return recipeTarget(state) ? null : 'You know every lost recipe there is.';
    case 'key':
      return 'Turn it in a sealed vault’s door, among the dungeons on the Combat page.';
    case 'token':
      return state.opportunities.pending.some((p) => HERMITS.some((h) => h.id === p.id)) ? 'A wandering master is already on the way.' : null;
    case 'echo':
      if (!echoKindWaiting(state)) return 'No earlier life left anything that is still waiting.';
      return state.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX ? 'Your opportunities are full: answer one first.' : null;
    case 'glint':
      if (isTravelling(state)) return 'You are on the road.';
      return glintWaiting(state, currentRegionId(state)) ? 'Something is already glinting here today.' : null;
  }
}

/** The hidden place a map would mark: one in the land you stand in, else the nearest realm's. */
function mapTarget(state: GameState): string | null {
  const unmarked = HIDDEN_PLACES.filter((p) => !state.roads.revealed.includes(p.id));
  const here = unmarked.find((p) => p.regionId === currentRegionId(state));
  if (here) return here.id;
  const open = unmarked.filter((p) => (REGION_MAP_BY_ID[p.regionId]?.realmReq ?? 99) <= state.player.realm);
  const pool = open.length ? open : unmarked;
  return pool.sort((a, b) => (REGION_MAP_BY_ID[a.regionId]?.realmReq ?? 0) - (REGION_MAP_BY_ID[b.regionId]?.realmReq ?? 0))[0]?.id ?? null;
}

/** The lost recipe a page would teach: the first you do not know. */
function recipeTarget(state: GameState): string | null {
  return LOST_RECIPES.find((r) => !state.roads.recipes.includes(r.id))?.id ?? null;
}

function echoKindWaiting(state: GameState) {
  return ECHO_OPPORTUNITIES.find((o) => o.echo && echoWaiting(state, o.echo) && !state.opportunities.inbox.some((x) => x.id === o.id)) ?? null;
}

/** Follow a road: read the map or the page, call the hermit, set the array, eat the rice. */
export function followRoad(g: GameContext, itemId: string): string | null {
  const s = g.state;
  if (roadBlocker(s, itemId)) return null;
  const road = ITEMS[itemId].road!;
  let said = '';
  if (road === 'map') {
    const p = HIDDEN_PLACE_BY_ID[mapTarget(s)!];
    s.roads.revealed.push(p.id);
    said = `🗺️ The map marks ${p.name}, in ${regionName(p.regionId)}: ${p.hint}`;
  } else if (road === 'recipe') {
    const r = LOST_RECIPES.find((x) => x.id === recipeTarget(s))!;
    s.roads.recipes.push(r.id);
    said = `📃 You piece the page together: ${r.name}, a lost recipe of ${r.skill === 'cuisine' ? 'Spirit Cuisine' : r.skill[0].toUpperCase() + r.skill.slice(1)}. It is on that page now.`;
  } else if (road === 'token') {
    const hermit = HERMITS[Math.floor(cacheHash(s.legacy.lives, s.stats.hermitsCalled ?? 0) * HERMITS.length)];
    s.opportunities.pending.push({ id: hermit.id, dueSec: s.time.worldSec + HERMIT_HOURS * 3600, realm: s.player.realm });
    addStat(s, 'hermitsCalled');
    said = `🪶 You read the token. Somewhere, a wandering master looks up. They will find you within the hour.`;
  } else if (road === 'echo') {
    const def = echoKindWaiting(s)!;
    const echo = echoWaiting(s, def.echo!)!;
    s.opportunities.inbox.push({ uid: s.opportunities.nextUid++, id: def.id, foundAt: wallClock(), realm: s.player.realm, echo: echo.uid, fill: echoFill(echo) });
    said = `🔮 The array hums, and something an earlier life left behind comes to you. It waits among your opportunities.`;
  } else if (road === 'glint') {
    const regionId = currentRegionId(s);
    s.roads.riceDay[regionId] = today(s);
    said = `🍙 You eat the rice. Somewhere in the wilds of ${regionName(regionId)}, something has started to glint.`;
  }
  removeItem(s, itemId, 1);
  g.log(said, 'realm');
  g.invalidate();
  return said;
}

/** Whether a lost recipe can be made: once a page has taught it. */
export function knowsRecipe(state: GameState, actionId: string): boolean {
  return state.roads.recipes.includes(actionId);
}

// ── Hidden places ────────────────────────────────────────

export function hiddenPlaceShown(state: GameState, id: string): boolean {
  return state.roads.revealed.includes(id);
}

/** Reach a hidden place a map marked, standing in its land: once a life, a quarter level of its Dao. */
export function reachHiddenPlace(g: GameContext, id: string): boolean {
  const s = g.state;
  const p = typeof id === 'string' && Object.hasOwn(HIDDEN_PLACE_BY_ID, id) ? HIDDEN_PLACE_BY_ID[id] : undefined;
  if (!p || !hiddenPlaceShown(s, id) || s.roads.found.includes(id)) return false;
  if (isTravelling(s) || currentRegionId(s) !== p.regionId) return false;
  s.roads.found.push(id);
  addStat(s, 'hiddenPlacesFound');
  g.log(`🧭 You find ${p.name}. ${p.lore}`, 'realm');
  const dao = s.daos[p.dao];
  if (dao) {
    gainInsight(g, p.dao, insightToNext(dao.level) * HIDDEN_PLACE_INSIGHT);
    g.log(`Standing there, your understanding of the ${DAOS[p.dao].name} deepens.`, 'info');
  }
  g.invalidate();
  return true;
}

// ── Wandering meetings ───────────────────────────────────

/** Who is out in a land's wilds today, if anyone: one traveller, the same for everyone who looks. */
export function wandererToday(state: GameState, regionId: string, day = today(state)): OpportunityDef | null {
  if (!REGION_MAP_BY_ID[regionId]) return null;
  const seed = regionSeed(regionId) ^ 0x68e31da4;
  if (cacheHash(seed, day) >= WANDERER_CHANCE) return null;
  const open = WANDERERS.filter((w) => w.minRealm <= state.player.realm);
  return open.length ? open[Math.floor(cacheHash(day, seed) * open.length)] : null;
}

/** Whether today's traveller in this land is still out there to meet. */
export function wandererWaiting(state: GameState, regionId: string): boolean {
  return !!wandererToday(state, regionId) && !state.roads.wanderers.includes(glintKey(regionId, today(state)));
}

/**
 * Speak with today's traveller, standing in their land: their encounter is put before you, to be
 * answered there in the walk. Returns its uid, or null. Once a day in each land.
 */
export function meetWanderer(g: GameContext, regionId: string): number | null {
  const s = g.state;
  if (isTravelling(s) || currentRegionId(s) !== regionId || !wandererWaiting(s, regionId)) return null;
  const def = wandererToday(s, regionId)!;
  const day = today(s);
  s.roads.wanderers = [...s.roads.wanderers.filter((k) => Number(k.split(':')[1]) >= day - 1), glintKey(regionId, day)];
  const uid = s.opportunities.nextUid++;
  // Answered on the spot, so it may stand in a full inbox for the moment it takes.
  s.opportunities.inbox.push({ uid, id: def.id, foundAt: wallClock(), realm: s.player.realm });
  addStat(s, 'wanderersMet');
  g.invalidate();
  return uid;
}

// ── The hermit's art ─────────────────────────────────────

/** The art your path would teach you next, if any: of your realm or below, not yet reached by path level. */
export function hermitArt(state: GameState): TechniqueDef | null {
  const path = state.player.activePath;
  return (
    TECHNIQUE_LIST.filter((t) => t.innate && t.path === path && (t.realm ?? 0) <= state.player.realm && !state.player.learnedTechniques.includes(t.id))
      .sort((a, b) => (a.realm ?? 0) - (b.realm ?? 0) || a.pathLevel - b.pathLevel)[0] ?? null
  );
}

/** A wandering master teaches the art your path is keeping for later; with none, a Dao lesson. */
export function teachHermitArt(g: GameContext): string[] {
  const s = g.state;
  const art = hermitArt(s);
  if (!art) return [`Your path has nothing left to keep from you. The master only nods.`];
  s.player.learnedTechniques.push(art.id);
  s.codex.techniques[art.id] = 1;
  g.invalidate();
  return [`⚔️ ${art.name}, an art of ${PATHS[art.path].name}, years before your path would have taught it`];
}
