import { ESSENCE_GRADES, INCENSE_ID, REMNANT_FROM, remnantId, SOUL_RANK_BY, SOUL_RANKS } from '../../data/soul';
import { remnantHolder } from './soul';
import { theName } from '../numText';
import { BEAST_SPECIES } from '../../data/beasts';
import { BODY_REALMS, TRIAL_PILL_SHARE } from '../../data/bodyRoad';
import { MONSTERS, PATHS, REGIONS, TECHNIQUE_LIST } from '../../data/combat';
import { LOT_POOL } from '../../data/auction';
import { RUINED_OUTPUT } from '../../data/crafting';
import { DUNGEONS, TREATISE_ITEM } from '../../data/dungeons';
import { MERCHANTS, MERCHANT_BY_ID } from '../../data/merchants';
import { realmTitle } from '../../data/realms';
import { DAY_REAL_SEC } from '../../data/time';
import { merchantItemStatus } from './merchants';
import { EXCHANGE_POOL, TALLY } from '../../data/caches';
import { ROAD_FIND_WEIGHTS } from '../../data/roads';
import { ITEM_LIST, ITEMS } from '../../data/items';
import { ALL_MAP_REGIONS, daysText, REGION_MAP_BY_ID } from '../../data/map';
import { COMMON_TREASURY, SECT_BY_ID, SECT_RANKS, SECTS } from '../../data/sects';
import { sectGearShelf } from '../../data/sectGear';
import { OPPORTUNITIES, type Outcome } from '../../data/opportunities';
import { FEED_XP, LIKED_DISH } from '../../data/beasts';
import { COMPANIONS } from '../../data/companions';
import { QUALITY_SKILLS, REFINING_STONE } from '../../data/crafting';
import { FERTILIZER } from '../../data/farming';
import { GATHER_TOOLS } from '../../data/gatheringTools';
import { GLYPH_KINDS } from '../../data/enchanting';
import { PUPPET_BY_ITEM } from '../../data/puppets';
import { DECOR_BY_ITEM } from '../../data/abodeRooms';
import { AMMO_BY_ID } from '../../data/ammo';
import { UNIVERSES } from '../../data/universe';
import { REGION_GOODS, STEP_GOODS_LEVEL } from '../../data/worldGrowth';
import type { ItemDef, ToolKind } from '../../data/types';
import { TALISMAN_ID as TRIBULATION_TALISMAN } from './tribulation';
import { ESSENCE_ITEM, HOURGLASS_ITEM } from '../../data/lifespan';
import { STORM_BARK } from '../../data/namedRoots';
import { FESTIVALS } from '../../data/festivals';
import { SECRET_REALMS, sealItemId } from '../../data/secretRealms';
import { marketStock, SETTLEMENTS } from '../../data/settlements';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import { WORLD_BOSSES } from '../../data/worldBosses';
import type { GameState } from '../state';
import { regionName } from './place';
import { isUnlocked } from './tutorial';
import { canPerform, recipeUnknown, skillLevel } from './skills';
import { isNurturing } from './nurture';
import { goodsAt } from './worldGrowth';
import { belowBlocker } from './worldBelow';

// Cultivation Codex. See docs/SPEC.md (M7) §4.

/** Base items only, grade variants count toward their base. What only the Steam world gives is not counted as missing. */
export const CODEX_ITEMS = ITEM_LIST.filter((i) => !i.baseId && !i.steam);

export function knownTechniques(state: GameState): Set<string> {
  return new Set([...Object.keys(state.codex.techniques), ...state.player.learnedTechniques]);
}

export function codexCompletion(state: GameState) {
  const techniques = knownTechniques(state);
  const parts = {
    items: { found: CODEX_ITEMS.filter((i) => state.codex.items[i.id]).length, total: CODEX_ITEMS.length },
    monsters: { found: Object.keys(MONSTERS).filter((id) => (state.stats[`kill_${id}`] ?? 0) > 0).length, total: Object.keys(MONSTERS).length },
    techniques: { found: TECHNIQUE_LIST.filter((t) => techniques.has(t.id)).length, total: TECHNIQUE_LIST.length },
    beasts: { found: BEAST_SPECIES.filter((b) => state.codex.beasts[b.id]).length, total: BEAST_SPECIES.length },
  };
  const found = Object.values(parts).reduce((sum, p) => sum + p.found, 0);
  const total = Object.values(parts).reduce((sum, p) => sum + p.total, 0);
  return { ...parts, overall: total ? found / total : 0 };
}

// ── Where things come from (the roadmap's complete codex) ───────────────────────────────────────

/**
 * One place an item comes from: in words for a card, a shorter hint for one not found yet (where to
 * look, not what it is), and the page that gets it for you, if any.
 */
export interface ItemSource {
  text: string;
  hint: string;
  page: string | null;
  /**
   * Where a Go button takes you, more exactly than the page: `combat:<region>` for the hunting
   * ground a beast drops it in, `combat:dungeons`, `world:<map region>` for the town or land it is
   * found in (WalterGrey: Go should open that stage, not just the Combat page). The page alone if unset.
   */
  to?: string;
  /** A card on that page to find and light (ui/focus.ts): `recipe:<action>` for a profession's recipe. */
  focus?: string;
  /**
   * A sect's shelf (treasury or Scripture Pavilion, systems/sect.ts, buySectItem): which sect (null
   * for the shelf every sect shares), the rank it opens at, and its price in contribution.
   */
  sect?: { id: string | null; rank: number; cost: number };
  /** Not certain: a chance at a drop, an encounter's draw, a rare find. */
  chance?: boolean;
  /** A dungeon's one-time reward for its first clear (judged against your record: claimed or not). */
  firstClear?: string;
  /** A travelling merchant's goods (data/merchants.ts): judged against where they are and their stall now. */
  merchant?: string;
}

const fmtCost = (n: number) => n.toLocaleString('en-US');

const list = (names: string[], most = 3) =>
  names.length <= most ? names.join(', ') : `${names.slice(0, most).join(', ')} and ${names.length - most} more`;

function buildSources(): Record<string, ItemSource[]> {
  const out: Record<string, ItemSource[]> = {};
  const add = (itemId: string, src: ItemSource) => {
    const base = ITEMS[itemId]?.baseId ?? itemId;
    if (!ITEMS[base]) return;
    (out[base] ??= []).push(src);
  };

  // Made or gathered, at a profession; a rare find along the way.
  for (const a of Object.values(SKILL_ACTIONS)) {
    const skill = SKILLS[a.skill];
    const verb = skill.kind === 'gathering' ? 'Gathered' : 'Made';
    for (const o of a.outputs) {
      const focus = `recipe:${a.id}`;
      if (o.chance === undefined) add(o.itemId, { text: `${verb} in ${skill.name}: ${a.name}, level ${a.level}`, hint: `${verb} in ${skill.name}`, page: `skill:${a.skill}`, focus });
      else add(o.itemId, { text: `A rare find in ${skill.name}: ${a.name}`, hint: `A rare find in ${skill.name}`, page: `skill:${a.skill}`, focus, chance: true });
    }
  }

  // Dropped by beasts, by the hunting region they roam.
  for (const region of REGIONS) {
    const byItem: Record<string, string[]> = {};
    for (const id of region.monsters) for (const l of MONSTERS[id]?.loot ?? []) (byItem[l.itemId] ??= []).push(id);
    for (const [itemId, ids] of Object.entries(byItem)) {
      const names = ids.map((id) => MONSTERS[id].name);
      // Go lights the easiest beast that drops it (the roadmap's stage 52: land on the source, not the list).
      const easiest = [...ids].sort((a, b) => MONSTERS[a].realm - MONSTERS[b].realm)[0];
      add(itemId, { text: `Dropped in ${region.name} by ${list([...new Set(names)])}`, hint: `Dropped by beasts in ${region.name}`, page: 'combat', to: `combat:${region.id}`, focus: `beast:${easiest}`, chance: true });
    }
  }

  // A dungeon's chest, or its first clear.
  for (const d of DUNGEONS) {
    // Go lands on the dungeon's own card (WalterGrey: not just the list). A chest roll is a chance unless it always comes.
    const focus = `dungeon:${d.id}`;
    for (const l of d.chest.loot) {
      const sure = l.chance >= 1;
      add(l.itemId, { text: sure ? `Every clear of ${theName(d.name)}: always in its chest` : `In the chest of ${theName(d.name)}, ${Math.round(l.chance * 100)}% a clear`, hint: 'In a dungeon’s chest', page: 'combat', to: 'combat:dungeons', focus, chance: !sure });
    }
    for (const f of d.firstClear) add(f.itemId, { text: `Once only: for clearing ${theName(d.name)} the first time`, hint: 'For clearing a dungeon', page: 'combat', to: 'combat:dungeons', focus, firstClear: d.id });
  }

  // What a travelling merchant carries (data/merchants.ts). Where they are and what is on the stall is
  // read live (usableSources), from the same timetable the buying reads.
  for (const m of MERCHANTS) {
    for (const g of m.goods) add(g.itemId, { text: `${m.name}, ${m.title}, carries it on rounds of the towns`, hint: 'From a travelling merchant', page: 'world', merchant: m.id });
  }

  // What the ground gives up while you gather in a region.
  for (const r of ALL_MAP_REGIONS) {
    for (const n of r.natives) add(n.itemId, { text: `Turns up while gathering in ${regionName(r.id)}`, hint: `Grows wild in ${regionName(r.id)}`, page: 'world', to: `world:${r.id}`, chance: true });
  }

  // Sold over a counter: which towns' markets, and which sects' treasuries.
  const towns: Record<string, (typeof SETTLEMENTS)[number][]> = {};
  for (const t of SETTLEMENTS) for (const e of marketStock(t)) (towns[e.itemId] ??= []).push(t);
  for (const [itemId, at] of Object.entries(towns)) {
    const every = at.length === SETTLEMENTS.length;
    // Sold in one town or a few: Go opens the first of them on the map. Sold everywhere: the map.
    add(itemId, { text: every ? 'Sold at every market' : `Sold at the market in ${list(at.map((t) => t.name))}`, hint: 'Sold at a market', page: 'world', to: every ? undefined : `world:${at[0].regionId}` });
  }
  const rankWords = (rank: number) => (rank > 0 ? `${SECT_RANKS[rank]?.name ?? 'a higher rank'} and up, ` : '');
  for (const e of COMMON_TREASURY) add(e.itemId, { text: `In every sect’s treasury: ${rankWords(e.rank)}${fmtCost(e.cost)} contribution`, hint: 'In a sect’s treasury', page: 'sect', sect: { id: null, rank: e.rank, cost: e.cost } });
  for (const sect of SECTS) {
    for (const e of [...sect.treasury, ...sectGearShelf(sect.id)]) add(e.itemId, { text: `In the ${sect.name}’s treasury: ${rankWords(e.rank)}${fmtCost(e.cost)} contribution`, hint: 'In a sect’s treasury', page: 'sect', sect: { id: sect.id, rank: e.rank, cost: e.cost } });
    // The Scripture Pavilion's shelf (buySectItem with 'library'): the same contribution, the same ranks.
    for (const e of sect.library) add(e.itemId, { text: `In the ${sect.name}’s Scripture Pavilion: ${rankWords(e.rank)}${fmtCost(e.cost)} contribution`, hint: 'In a sect’s Scripture Pavilion', page: 'sect', sect: { id: sect.id, rank: e.rank, cost: e.cost } });
  }

  // The world's events, in Combat (roadmap stage 38): secret realms, festivals and world bosses.
  for (const r of SECRET_REALMS) {
    for (const x of [...r.herbs, ...r.treasures, ...r.guardianLoot, ...r.inheritance]) add(x.itemId, { text: `Found in the ${r.name}`, hint: 'Found in a secret realm', page: 'combat', to: 'combat:events-realms' });
  }
  // The festivals (data/festivals.ts): their realms' finds, their dishes and their keepsakes.
  for (const f of FESTIVALS) {
    add(f.food.itemId, { text: `Served at every restaurant during the ${f.name}, and found in its realm`, hint: 'At a festival', page: 'combat', to: 'combat:events-festivals' });
    add(f.keepsake.itemId, { text: `The keepsake of the ${f.name}: beat the guardian of the ${f.realm.name}`, hint: 'At a festival', page: 'combat', to: 'combat:events-festivals' });
  }
  // Buried caches in the walk (data/caches.ts), and what their tallies buy.
  add(TALLY, { text: 'Dug up from the caches buried in every land each day: walk a land to find them', hint: 'Buried out in the wilds', page: 'world' });
  // Rare finds that open roads (roadmap stage 46, data/roads.ts).
  for (const r of ROAD_FIND_WEIGHTS) {
    add(r.itemId, { text: 'Glinting in the wilds of a land now and then: walk it and pick it up by hand. Sometimes a boss leaves one', hint: 'A glint in the walk', page: 'world', chance: true });
  }
  for (const e of EXCHANGE_POOL) add(e.itemId, { text: `The Tally Exchange, for ${e.price} Jade Tallies, in the weeks it is on the shelf`, hint: 'From the Tally Exchange', page: 'world' });
  for (const b of WORLD_BOSSES) {
    for (const x of [...b.silver, ...b.gold]) add(x.itemId, { text: `A share of the spoils from ${b.name}`, hint: 'From a world boss', page: 'combat', to: 'combat:events-boss' });
  }
  for (const o of OPPORTUNITIES) {
    // What an encounter hands out is in its outcomes: the items of a success or a failure, and a
    // loot table's draw. What a choice costs is not a reward (it is a use, buildUses); an encounter
    // that both spends and gives the same thing, through different choices, is listed for both.
    const given = new Set<string>();
    const drawn = new Set<string>();
    const read = (out: Outcome | undefined) => {
      for (const it of out?.items ?? []) given.add(it.itemId);
      for (const it of out?.lootTable ?? []) drawn.add(it.itemId);
    };
    for (const c of o.choices) {
      read(c.success);
      read(c.failure);
    }
    for (const id of given) add(id, { text: `A chance encounter: ${o.title}`, hint: 'From a chance encounter', page: 'opportunities', chance: true });
    for (const id of drawn) if (!given.has(id)) add(id, { text: `Perhaps, in a chance encounter: ${o.title}`, hint: 'From a chance encounter', page: 'opportunities', chance: true });
  }
  for (const l of LOT_POOL) if (l.kind === 'item') add(l.id, { text: 'Now and then at the auction house', hint: 'At the auction house', page: 'world', chance: true });
  add(RUINED_OUTPUT, { text: 'What a ruined batch of pills leaves in the furnace', hint: 'Left by a ruined batch', page: null });
  // A secret realm's seal (systems/secretRealm.ts, rollRealmSeal): any dungeon's chest, now and then.
  for (const r of SECRET_REALMS) add(sealItemId(r.id), { text: 'Now and then in a cleared dungeon’s chest', hint: 'In a dungeon’s chest', page: 'combat', chance: true });

  add(TREATISE_ITEM, { text: 'Now and then in the chest of a dungeon at your own level', hint: 'In a dungeon’s chest', page: 'combat' });
  // The Body Road's rare materials (data/bodyRoad.ts): won from a king, once a life, never bought.
  for (const r of BODY_REALMS) {
    if (r.rare) add(r.rare.itemId, { text: `Won from ${theName(MONSTERS[r.rare.holder]?.name ?? 'king that holds it')}, once a life, when your body walks the road to ${r.name}`, hint: 'Won from a king, once a life', page: 'physique' });
  }

  // The Soul Road's remnants (data/soul.ts): won from a king, once a life.
  for (const r of SOUL_RANKS) {
    if (r.rank < REMNANT_FROM) continue;
    const king = MONSTERS[remnantHolder(r.rank) ?? ''];
    add(remnantId(r.rank), { text: `Won from ${king ? theName(king.name) : 'a king'}, once a life, when your soul is ready for the trial into ${r.name}`, hint: 'Won from a king, once a life', page: 'soul' });
  }

  // Life Essence (docs/LIFESPAN-CURRENCY-PLAN.md): drawn out of your own years on the Character page.
  add(ESSENCE_ITEM, { text: 'Drawn from your own years of life: Draw life essence, on the Character page', hint: 'Drawn from your own life', page: 'character' });
  add(STORM_BARK, { text: 'Harvested from a field a Thunderwood Root charged in a storm', hint: 'From a storm-charged field', page: null });

  // One line per place: a recipe listed twice, or two sects' identical shelves, read as one.
  for (const id of Object.keys(out)) {
    const seen = new Set<string>();
    out[id] = out[id].filter((src) => !seen.has(src.text) && !!seen.add(src.text));
  }
  return out;
}

let sources: Record<string, ItemSource[]> | null = null;

/** Where an item comes from, every place the game hands it out. Empty when nothing does. */
export function itemSources(itemId: string): ItemSource[] {
  sources ??= buildSources();
  return sources[ITEMS[itemId]?.baseId ?? itemId] ?? [];
}

const days = (sec: number) => daysText(Math.max(0.1, sec / DAY_REAL_SEC));

/**
 * A merchant source said as it stands now (merchants.ts, merchantItemStatus): which town, whether
 * the stall has one, and when it next will. Go opens the town where they are, or are going.
 */
function judgeMerchant(state: GameState, src: ItemSource, itemId: string): UsableSource {
  const m = MERCHANT_BY_ID[src.merchant!];
  const st = m ? merchantItemStatus(state, m, itemId) : null;
  if (!m || !st) return { ...src, ok: false, why: 'Not carried now' };
  const who = `${m.name}, ${m.title}`;
  const { town, secondsLeft } = st.where;
  const at = { to: `world:${town.regionId}`, focus: `merchant:${m.id}` };
  const nextLine = st.next ? `${m.name} next brings one to ${st.next.town.name}, in ${days(st.next.secondsUntil)} (at your realm now).` : `Not on ${m.name}’s next rounds at your realm.`;
  switch (st.kind) {
    case 'onStall':
      return { ...src, ...at, chance: false, text: `${who}, has one in ${town.name} now, for ${days(secondsLeft)} more`, ok: true };
    case 'onRoadWithIt':
      return { ...src, ...at, chance: false, text: `${who}, is on the road to ${town.name} with one, there in ${days(secondsLeft)}`, ok: true, now: false, wait: `On the road: buy it at ${m.name}’s stall on arrival.` };
    case 'soldOut':
      return { ...src, ...at, text: `${who}: you bought this visit’s one in ${town.name}`, ok: true, now: false, wait: nextLine };
    case 'otherStock':
      return { ...src, ...at, text: `${who}, ${st.where.here ? `in ${town.name}` : `on the road to ${town.name}`}, carries other goods this visit`, ok: true, now: false, wait: nextLine };
    case 'outOfBand':
      return { ...src, ok: false, why: state.player.realm < st.band![0] ? `${m.name} sells it only to cultivators from ${realmTitle(st.band![0])}` : `${m.name} sells it only to cultivators up to ${realmTitle(st.band![1])}` };
  }
}

/** A source of an item, and whether you can use it now (and if not, why). */
export interface UsableSource extends ItemSource {
  /** You can get there and do it: the page is open, and nothing about you rules it out. */
  ok: boolean;
  /** Why not, when `ok` is false: what stands in the way, in words. */
  why?: string;
  /**
   * When `ok`, whether it can be done this minute. False for a recipe you can make but lack the
   * inputs for, or a shelf whose price you cannot pay yet: still worth going to look.
   */
  now?: boolean;
  /** Why not this minute, when `now` is false. */
  wait?: string;
}

/**
 * An item's sources with the ones you can use now first (the roadmap's stage 52: a shortage opens
 * its source): the page open to you, a recipe or gathering action your level and realm allow, a
 * hunting ground you can enter with a beast there no stronger than your realm.
 */
export function usableSources(state: GameState, itemId: string): UsableSource[] {
  const judge = (src: ItemSource): UsableSource => {
    if (src.firstClear && state.dungeonRecords[src.firstClear]?.firstClearClaimed) {
      return { ...src, text: `${src.text} · claimed`, ok: false, why: 'Already claimed: a first clear is given once' };
    }
    if (!src.page) return { ...src, ok: false, why: 'Not a place you can go' };
    const page = src.page.startsWith('skill:') ? src.page : src.page.split(':')[0];
    if (!isUnlocked(state, page)) return { ...src, ok: false, why: 'A page you have not opened yet' };
    if (src.focus?.startsWith('recipe:')) {
      const def = SKILL_ACTIONS[src.focus.slice(7)];
      if (def?.realmReq !== undefined && state.player.realm < def.realmReq) return { ...src, ok: false, why: 'Needs a higher realm' };
      if (def && skillLevel(state, def.skill) < def.level) return { ...src, ok: false, why: `Needs ${SKILLS[def.skill].name} level ${def.level}` };
      const unknown = def ? recipeUnknown(state, def) : null;
      if (unknown) return { ...src, ok: false, why: unknown };
      // Within your reach; whether you hold its inputs is the same question the profession asks.
      const can = def ? canPerform(state, def) : null;
      if (can && !can.ok) return { ...src, ok: true, now: false, wait: can.reason };
    }
    if (src.sect) {
      // A sect's shelf (systems/sect.ts, buySectItem): your sect's, at your rank, for contribution.
      const mine = state.sect.id ? SECT_BY_ID[state.sect.id] : null;
      if (!mine) return { ...src, ok: false, why: 'Join a sect first' };
      if (src.sect.id && src.sect.id !== mine.id) return { ...src, ok: false, why: `Only for disciples of the ${SECT_BY_ID[src.sect.id]?.name ?? 'sect'}` };
      if (state.sect.rank < src.sect.rank) return { ...src, ok: false, why: `Needs the rank of ${SECT_RANKS[src.sect.rank]?.name ?? 'a higher rank'}` };
      if (state.sect.contribution < src.sect.cost) return { ...src, ok: true, now: false, wait: `Costs ${fmtCost(src.sect.cost)} contribution; you have ${fmtCost(Math.floor(state.sect.contribution))}` };
    }
    if (src.merchant) return judgeMerchant(state, src, itemId);
    // A land is offered only when your realm may travel there (map.ts, travelBlocker).
    const land = src.to?.startsWith('world:') ? REGION_MAP_BY_ID[src.to.slice(6)] : undefined;
    if (land && state.player.realm < land.realmReq) return { ...src, ok: false, why: `The land wants ${realmTitle(land.realmReq)}` };
    if (src.to?.startsWith('combat:') && src.focus?.startsWith('beast:')) {
      const region = REGIONS.find((r) => r.id === src.to!.slice(7));
      const blocked = region ? belowBlocker(state, region) : null;
      if (blocked) return { ...src, ok: false, why: blocked };
      if ((MONSTERS[src.focus.slice(6)]?.realm ?? 0) > state.player.realm) return { ...src, ok: false, why: 'Its beasts are above your realm' };
    }
    return { ...src, ok: true };
  };
  // Usable now first, then within reach, then the rest; a certain source before a chance at one.
  // A first clear already claimed goes below everything that can still give one.
  // A dungeon's chest comes after a beast that drops the same thing, even a chest that always holds it:
  // a beast is hunted and queued for nothing, a dungeon is paid for run by run (Kit, 2026-12-05).
  const order = (u: UsableSource) => (u.ok ? (u.now === false ? 1 : 0) : u.firstClear ? 3 : 2) * 3 + (u.to === 'combat:dungeons' ? 2 : u.chance ? 1 : 0);
  return itemSources(itemId)
    .map(judge)
    .sort((a, b) => order(a) - order(b));
}


/**
 * What a use does to the item. `spent`: it is gone (a recipe's input, a pill taken, an offering).
 * `equipped`: worn, set up or installed, and back in the ring when replaced or taken off. `placed`:
 * set out (in a room, a socket) where it stays until moved, stored or set over. `required`: it must
 * be held, and is not used up (a seal that opens a realm once a day).
 */
export type UseEffect = 'spent' | 'equipped' | 'placed' | 'required';

/** One thing an item is used for: in words, and the page where you would use it. */
export interface ItemUse {
  text: string;
  page: string | null;
  /** The recipe card to find on that page, as ItemSource.focus. */
  focus?: string;
  /** Where Go takes you, more exactly than the page (as ItemSource.to). */
  to?: string;
  /** The plain verb a button would carry: Plant, Hatch, Inscribe, Offer, Give. */
  verb?: string;
  /** What happens to the item. Unset is `spent`. */
  spends?: UseEffect;
}

/** What each use does to the item, said beside it. */
export const USE_EFFECT_WORDS: Record<UseEffect, string> = {
  spent: 'uses it up',
  equipped: 'kept: comes back when replaced',
  placed: 'set in place',
  required: 'needed, not used up',
};

let uses: Record<string, ItemUse[]> | null = null;

/** Which profession page a tool is set up on. */
function toolPage(kind: ToolKind): string | null {
  for (const [skill, k] of Object.entries(GATHER_TOOLS)) if (k === kind) return `skill:${skill}`;
  for (const [skill, k] of Object.entries(QUALITY_SKILLS)) if (k === kind) return `skill:${skill}`;
  if (kind === 'flame') return 'skill:alchemy';
  return null;
}

function buildUses(): Record<string, ItemUse[]> {
  const out: Record<string, ItemUse[]> = {};
  const add = (itemId: string, use: ItemUse) => {
    const base = ITEMS[itemId]?.baseId ?? itemId;
    if (!ITEMS[base]) return;
    const list = (out[base] ??= []);
    if (!list.some((u) => u.text === use.text)) list.push(use);
  };
  for (const a of Object.values(SKILL_ACTIONS)) {
    for (const i of a.inputs) add(i.itemId, { text: `${SKILLS[a.skill].name}: ${a.name}, level ${a.level}`, page: `skill:${a.skill}`, focus: `recipe:${a.id}`, verb: 'Craft' });
  }
  const likedBy: Record<string, string[]> = {};
  for (const [species, dish] of Object.entries(LIKED_DISH)) (likedBy[dish] ??= []).push(BEAST_SPECIES.find((b) => b.id === species)?.name ?? species);
  for (const item of ITEM_LIST) {
    if (item.baseId) continue;
    const id = item.id;
    if (item.daoCatalyst) add(id, { text: 'Steadies a Dao’s breakthrough', page: 'dao', verb: 'Use' });
    if (item.equip) add(id, { text: `Worn as your ${item.equip.slot}`, page: 'bank', verb: 'Equip', spends: 'equipped' });
    if (item.teaches) add(id, { text: 'Read to learn what it teaches', page: 'bank', verb: 'Read' });
    // Used from the ring (systems/inventory.ts, useItem).
    if (item.pill) add(id, { text: 'Taken for its effect', page: 'bank', verb: 'Take' });
    if (item.food) add(id, { text: 'Eaten for its meal', page: 'bank', verb: 'Eat' });
    if (item.talisman?.combat) add(id, { text: 'Carried on the talisman belt into a fight, and used up when it fires', page: 'bank', verb: 'Carry' });
    if (item.talisman?.buff) add(id, { text: 'Burned for its blessing', page: 'bank', verb: 'Use' });
    // Given to a child (clan.ts), or to a disciple of your line (lineage.ts) or your own sect (ownSect.ts).
    if (isNurturing(id)) add(id, { text: 'A gift that helps a child or a disciple grow, one a day each', page: 'clan', verb: 'Give' });
    // A beast's food (systems/beasts.ts, feedValue): any dish, and the feeds made for them.
    if (FEED_XP[id] || item.food) {
      const liked = likedBy[id];
      add(id, { text: liked ? `Fed to a spirit beast: the dish the ${list(liked, 2)} likes best` : 'Fed to a spirit beast to help it grow', page: 'skill:beastTaming', verb: 'Feed' });
    }
    // Set up at its profession (systems/crafting.ts, equipTool): the one it replaces comes back.
    if (item.tool) {
      const page = toolPage(item.tool.kind);
      const skill = page ? SKILLS[page.slice(6) as keyof typeof SKILLS] : undefined;
      if (page) add(id, { text: `Set up as your ${item.tool.kind} in ${skill?.name ?? 'its profession'}`, page, verb: 'Set up', spends: 'equipped' });
    }
    // Inscribed by Enchanting (systems/enchanting.ts, inscribeGlyph): one of each kind to a holder.
    if (item.glyph) {
      const kind = GLYPH_KINDS.find((k) => k.id === item.glyph!.kind);
      const where = item.glyph.slot === 'tool' ? 'an axe, pickaxe, sickle or leash' : `your ${item.glyph.slot}`;
      add(id, { text: `Inscribed on ${where}${kind ? ` for ${kind.what}` : ''}. A glyph set over it fades`, page: 'skill:enchanting', verb: 'Inscribe', spends: 'placed' });
    }
    if (item.formation) add(id, { text: 'Laid out in a formation slot; the disc it replaces comes back', page: 'skill:formations', verb: 'Lay out', spends: 'equipped' });
    const puppet = PUPPET_BY_ITEM[id];
    if (puppet) add(id, { text: puppet.kind === 'worker' ? 'Set to work at a gathering profession from a worker slot' : 'Fights beside you from a combat slot', page: 'skill:puppetry', verb: 'Install', spends: 'equipped' });
    if (DECOR_BY_ITEM[id]) add(id, { text: 'Placed in a room of your abode; it can be moved or stored again', page: 'abode', verb: 'Place', spends: 'placed' });
    if (item.category === 'egg') add(id, { text: 'Hatched in an incubator into a spirit beast', page: 'skill:beastTaming', verb: 'Hatch' });
    const ammo = AMMO_BY_ID[id];
    if (ammo) add(id, { text: `Used in a fight on the ${PATHS[ammo.path]?.name ?? 'its'} path; each one is used up`, page: 'combat', verb: 'Carry' });
    if (item.road) add(id, ROAD_USES[item.road]);
  }
  // A loved gift (systems/companions.ts, giftTaste). Not by name: they are met in play.
  for (const c of COMPANIONS) for (const id of c.loves) add(id, { text: 'A gift a Dao companion loves', page: 'companions', verb: 'Give' });
  add(FERTILIZER, { text: 'Worked into a field to raise its harvest', page: 'skill:farming', verb: 'Fertilize' });
  add(REFINING_STONE, { text: 'Carves refinement runes into a gear slot, and tempers a natal treasure', page: 'character', verb: 'Refine' });
  add('fate_thread', { text: 'Spent on a reading at the divining board', page: 'skill:divination', verb: 'Read' });
  add('star_fragment', { text: 'Spent on a deeper reading at the divining board', page: 'skill:divination', verb: 'Read' });
  add(TRIBULATION_TALISMAN, { text: 'Takes a bolt for you in a tribulation; one is used up for each it stops', page: 'cultivation', verb: 'Carry' });
  add(HOURGLASS_ITEM, { text: 'Turned by hand to trade years of your life for faster cultivation', page: 'character', verb: 'Turn', spends: 'required' });
  add(TALLY, { text: 'Spent at the Tally Exchange', page: 'world', verb: 'Trade' });
  add('nether_essence', { text: 'Traded at the Ghost Market below', page: 'world', verb: 'Trade' });
  for (const r of SECRET_REALMS) add(sealItemId(r.id), { text: `Opens the ${r.name} once a day, at any hour`, page: 'combat', to: 'combat:events-realms', verb: 'Open', spends: 'required' });
  // The universe's epochs (systems/universe.ts, beginEpoch), and their remaking at Genesis Supreme.
  for (const u of Object.values(UNIVERSES)) add(u.offering, { text: `Offered to begin an epoch of ${u.name.toLowerCase()}`, page: 'universe', verb: 'Offer' });
  add('law_shard', { text: 'Offered to unmake a formed epoch and remake it in another shape', page: 'universe', verb: 'Offer' });
  // A Dao world's growth (systems/worldGrowth.ts, offeringFor): goods of its region's craft.
  for (const skill of new Set(Object.values(REGION_GOODS))) {
    for (const level of STEP_GOODS_LEVEL) add(goodsAt(skill, level), { text: 'Offered to grow a Dao world by a stage', page: 'galaxy', verb: 'Offer' });
  }
  // What a chance encounter asks of you (data/opportunities.ts, a choice's cost).
  for (const o of OPPORTUNITIES) {
    for (const c of o.choices) for (const it of c.cost?.items ?? []) add(it.itemId, { text: `Given up in a chance encounter: ${o.title} (${c.label.toLowerCase()})`, page: 'opportunities', verb: 'Give' });
  }
  for (const r of BODY_REALMS) {
    if (r.bath) add(r.bath, { text: `A stage of ${r.name}, on the Body Road`, page: 'physique', verb: 'Use' });
    if (r.rare) add(r.rare.itemId, { text: `Absorbed at the trial into ${r.name}, on the Body Road`, page: 'physique', verb: 'Absorb' });
    for (const m of r.materials ?? []) add(m.itemId, { text: `Tempering toward ${r.name}, on the Body Road`, page: 'physique', verb: 'Temper' });
  }
  for (const id of Object.keys(TRIAL_PILL_SHARE)) add(id, { text: 'Brought into an endurance trial on the Body Road', page: 'physique', verb: 'Bring' });
  // The Soul Road (data/soul.ts).
  add(INCENSE_ID, { text: 'Lit for a stage of the soul: it burns the whole stage', page: 'soul', verb: 'Light' });
  for (const g of ESSENCE_GRADES) add(g.id, { text: `Spent by Deep Contemplation${g.from > 1 ? ` from ${SOUL_RANK_BY[g.from].name}` : ''}`, page: 'soul', verb: 'Contemplate' });
  for (const r of SOUL_RANKS) if (r.rank >= REMNANT_FROM) add(remnantId(r.rank), { text: `Bound at the trial into ${r.name}`, page: 'soul', verb: 'Bind' });
  // What the item itself is for comes first (Hatch, Inscribe, Take), then what it feeds into, then
  // the recipes that use it up, then what an encounter might ask for it. Stable within each.
  const rank = (u: ItemUse) => (u.page === 'opportunities' ? 3 : u.verb === 'Craft' ? 2 : ['Feed', 'Give', 'Offer', 'Trade', 'Fertilize'].includes(u.verb ?? '') ? 1 : 0);
  for (const id of Object.keys(out)) out[id] = out[id].map((u, i) => [u, i] as const).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([u]) => u);
  return out;
}

/** What each road find is for (systems/roads.ts, followRoad and roadBlocker). */
const ROAD_USES: Record<NonNullable<ItemDef['road']>, ItemUse> = {
  map: { text: 'Read to mark a hidden place on the map', page: 'bank', verb: 'Read' },
  recipe: { text: 'Read to learn a lost recipe', page: 'bank', verb: 'Read' },
  key: { text: 'Turned in a sealed vault’s door, among the dungeons', page: 'combat', to: 'combat:dungeons', verb: 'Open' },
  token: { text: 'Read to call a wandering master', page: 'bank', verb: 'Read' },
  echo: { text: 'Set to call back what an earlier life left', page: 'bank', verb: 'Set' },
  glint: { text: 'Eaten to make something glint in the wilds where you stand', page: 'bank', verb: 'Eat' },
};

/**
 * What an item is used for (the roadmap's what-uses-this): every recipe that takes it, and what it
 * does in your hands. Empty when it is only worth selling.
 */
export function itemUses(itemId: string): ItemUse[] {
  uses ??= buildUses();
  return uses[ITEMS[itemId]?.baseId ?? itemId] ?? [];
}

/**
 * Why an item with no use is still where it is meant to be, or null for a gap: `kept`, a keepsake
 * for the collection; `sold`, worth stones and nothing more.
 */
export function itemEndpoint(itemId: string): 'sold' | 'kept' | null {
  if (itemUses(itemId).length) return null;
  const item = ITEMS[ITEMS[itemId]?.baseId ?? itemId];
  if (!item) return null;
  if (FESTIVALS.some((f) => f.keepsake.itemId === item.id)) return 'kept';
  if (item.sellPrice > 0) return 'sold';
  return null;
}
