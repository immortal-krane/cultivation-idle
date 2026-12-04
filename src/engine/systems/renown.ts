import { COMPANION_BY_ID } from '../../data/companions';
import { MONSTERS, REGIONS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { neighboursOf, REGION_MAP_BY_ID } from '../../data/map';
import type { Deed } from '../../data/natures';
import {
  BARRED_VENUES,
  BLACK_LOTS,
  BLACK_MARKUP,
  DEED_RENOWN,
  FAME_TIERS,
  HERO_FAME,
  HERO_QTY,
  HERO_STONES_PER_KILL,
  INFAMY_TIERS,
  MASK_EXPOSED_SHARE,
  MASK_NAME_MAX,
  MASK_REALM,
  MASK_SEEN_CHANCE,
  NEMESIS_AWAY_DAYS,
  KIN_OF, NEMESIS_CRUEL_CHANCE, NEMESIS_KIN_CHANCE,
  NEMESIS_FAME,
  NEMESIS_HEARD,
  NEMESIS_MATCH,
  NEMESIS_NAMES,
  NEMESIS_SPARE_PROUD_CHANCE,
  NEMESIS_WAIT_SEC,
  NEMESIS_WHY,
  NEMESIS_WOUND_PCT,
  NEMESIS_WOUND_SEC,
  RENOWN_MAX,
  RENOWN_SPREAD,
  RENOWN_SPREAD_SHARE,
  RUMOUR_ANSWERS,
  RUMOUR_AT,
  RUMOUR_CHANCE_PER_DAY,
  RUMOUR_LINES,
  RUMOUR_TAKES,
} from '../../data/renown';
import { DEED_WORDS } from '../../data/natures';
import { masked, mergeFacesLower, strangerFace, swapFaces } from './maskFace';
import type { VenueKind } from '../../data/settlements';
import { DAY_REAL_SEC } from '../../data/time';
import { amount } from '../numText';
import { earnStones, freshRenown, spendStones, type GameContext, type GameState, type LandRenown, type RenownState } from '../state';
import { addItem } from './inventory';
import { effectiveLuck } from './luck';
import { natureOf } from './natures';
import { currentRegionId, here, regionName } from './place';
import { playerDuelStats, rivalGone, simulateDuel, type DuelResult, type DuelStats } from './rivals';
import { killsOf, landKillWorth } from './wilds';

// Your name in the world (roadmap stage 60, Release 3; data/renown.ts, docs/STAGE-60-PEOPLE-PLAN.md).
//
// Like the circle (systems/circle.ts), every roll here is a hash, never a draw from the game's random
// stream, so a rumour or a nemesis does not move what a fight or a find rolls later in the life.

/** The renown slice, made whole on a save that has none (a test's hand-built state). */
export function renown(state: GameState): RenownState {
  return (state.renown ??= freshRenown());
}

const today = (state: GameState) => Math.floor(state.time.worldSec / DAY_REAL_SEC);

function hash(state: GameState, what: string): number {
  const text = `${state.createdAt}|${state.legacy.lives}|${state.player.name}|${what}`;
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), h | 1);
  h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
  return (h ^ (h >>> 14)) >>> 0;
}

/** A number in [0, 1) fixed by what it is for (and the day, where the caller puts it in). */
const roll = (state: GameState, what: string) => hash(state, what) / 4294967296;
const pickBy = <T,>(state: GameState, what: string, list: readonly T[]): T => list[Math.floor(roll(state, what) * list.length)];

const clamp = (n: number) => Math.max(0, Math.min(RENOWN_MAX, n));

function land(lands: Record<string, LandRenown>, id: string): LandRenown {
  return (lands[id] ??= { fame: 0, infamy: 0 });
}

/** Your own fame and infamy in a land (what the mask has earned is the mask's). */
export function renownIn(state: GameState, regionId: string): LandRenown {
  return renown(state).lands[regionId] ?? { fame: 0, infamy: 0 };
}

/** What a land calls you, from your fame and your infamy there: null where you are nobody. */
export function renownWords(state: GameState, regionId: string): { fame: string | null; infamy: string | null } {
  const r = renownIn(state, regionId);
  return {
    fame: FAME_TIERS.findLast((t) => r.fame >= t.from)?.word ?? null,
    infamy: INFAMY_TIERS.findLast((t) => r.infamy >= t.from)?.word ?? null,
  };
}

const notorious = (r: LandRenown) => r.infamy >= INFAMY_TIERS[1].from;
const famed = (r: LandRenown) => r.fame >= FAME_TIERS[1].from;

/** Whether you are Notorious here: the black stalls and the Ghost Market open wider for you. */
export function notoriousHere(state: GameState): boolean {
  return notorious(renownIn(state, currentRegionId(state)));
}

// ── Deeds ─────────────────────────────────────────────────────────

/**
 * A deed people heard of (systems/natures.ts, witness) goes to your name where you stand, or to your
 * mask's while you wear one. `to` is whoever the deed was done to, when it was done to someone.
 */
export function deedRenown(g: GameContext, deed: Deed, to?: string): void {
  const s = g.state;
  const r = renown(s);
  const where = currentRegionId(s);
  const add = DEED_RENOWN[deed];
  if (add) {
    const mask = r.mask?.on && !r.mask.exposed ? r.mask : null;
    const l = land(mask ? mask.lands : r.lands, where);
    l.fame = clamp(l.fame + (add.fame ?? 0));
    l.infamy = clamp(l.infamy + (add.infamy ?? 0));
    if (mask) maybeSeenThrough(g, deed);
  }
  answerRumour(g, deed);
  swearNemesis(g, deed, to);
}

// ── Word spreading ────────────────────────────────────────────────

/** Once a day, a land's neighbours hear something of what it says of you. */
function spread(lands: Record<string, LandRenown>): void {
  const before = Object.entries(lands).map(([id, l]) => [id, { ...l }] as const);
  for (const [id, l] of before) {
    for (const n of neighboursOf(id)) {
      if (!REGION_MAP_BY_ID[n]) continue;
      const to = land(lands, n);
      for (const key of ['fame', 'infamy'] as const) {
        const target = l[key] * RENOWN_SPREAD_SHARE;
        if (target > to[key]) to[key] = clamp(to[key] + (target - to[key]) * RENOWN_SPREAD);
      }
    }
  }
}

// ── Towns that answer ─────────────────────────────────────────────

/** The share off a market's price for your fame here (it does not add to a realm's courtesy price: the larger counts). */
export function fameOffHere(state: GameState): number {
  const r = renownIn(state, currentRegionId(state));
  return FAME_TIERS.findLast((t) => r.fame >= t.from)?.priceOff ?? 0;
}

/** What a market here adds to its prices for your infamy (it goes quiet when you come in). */
export function infamyMarkupHere(state: GameState): number {
  const r = renownIn(state, currentRegionId(state));
  return r.infamy >= INFAMY_TIERS[0].from && r.infamy > r.fame ? INFAMY_TIERS[0].markup : 0;
}

/** A door barred to you here for your infamy, or null. */
export function barredHere(state: GameState, venue: VenueKind): string | null {
  const r = renownIn(state, currentRegionId(state));
  if (!(BARRED_VENUES as readonly string[]).includes(venue) || !notorious(r) || r.fame >= r.infamy) return null;
  return `The ${venue} here knows your name, and shuts its door when it sees you coming.`;
}

/** What a black stall deals in. */
const BLACK_GOODS: string[] = ['herb', 'ore', 'material'];

export interface BlackLot {
  id: string;
  itemId: string;
  qty: number;
  price: number;
}

/** Today's black stall, in a town where you are Notorious: what this land's beasts drop, no questions asked. */
export function blackLots(state: GameState): BlackLot[] {
  const town = here(state);
  if (!town || !notoriousHere(state)) return [];
  const where = currentRegionId(state);
  // Raw goods only (herbs, ores, materials): a scroll or a piece of gear from a stall would undercut finding one.
  const goods = [...new Set((REGIONS.find((r) => r.id === where)?.monsters ?? []).flatMap((m) => (MONSTERS[m]?.loot ?? []).map((l) => l.itemId)))].filter(
    (id) => ITEMS[id]?.sellPrice && BLACK_GOODS.includes(ITEMS[id].category) && !ITEMS[id].teaches && !ITEMS[id].equip,
  );
  if (!goods.length) return [];
  const day = today(state);
  const bought = renownBought(state);
  const out: BlackLot[] = [];
  for (let i = 0; i < BLACK_LOTS; i++) {
    const itemId = pickBy(state, `black|${day}|${where}|${i}`, goods);
    const qty = 3 + Math.floor(roll(state, `black-qty|${day}|${where}|${i}`) * 6);
    const id = `${day}:${where}:${i}`;
    if (!bought.includes(id)) out.push({ id, itemId, qty, price: Math.round(ITEMS[itemId].sellPrice * qty * BLACK_MARKUP) });
  }
  return out;
}

/** The black stall's lots bought today. */
function renownBought(state: GameState): string[] {
  const day = today(state);
  return renown(state).bought.filter((id) => Number(id.split(':')[0]) === day);
}

export function blackBlocker(state: GameState, lot: BlackLot): string | null {
  if (!notoriousHere(state)) return 'Only where you are Notorious.';
  if (state.spiritStones < lot.price) return `It costs ${amount(lot.price)} spirit stones.`;
  return null;
}

export function buyBlackLot(g: GameContext, lotId: string): boolean {
  const s = g.state;
  const lot = blackLots(s).find((x) => x.id === lotId);
  if (!lot || blackBlocker(s, lot)) return false;
  spendStones(s, lot.price, 'A black stall');
  addItem(s, lot.itemId, lot.qty);
  const r = renown(s);
  r.bought = [...renownBought(s), lot.id];
  g.log(`🕯️ A black stall: ${lot.qty} ${ITEMS[lot.itemId]?.name ?? lot.itemId} for ${amount(lot.price)} spirit stones, no questions asked.`, 'info');
  g.invalidate();
  return true;
}

// ── A hero's request ──────────────────────────────────────────────

/** What a land where you are Famed asks of you, while you have not taken a request: a local beast to put down. */
export function heroOffer(state: GameState): { regionId: string; monsterId: string; qty: number; stones: number } | null {
  const where = currentRegionId(state);
  if (renown(state).hero || !famed(renownIn(state, where))) return null;
  const beasts = (REGIONS.find((r) => r.id === where)?.monsters ?? []).filter((m) => MONSTERS[m] && !MONSTERS[m].boss);
  if (!beasts.length) return null;
  return { regionId: where, monsterId: pickBy(state, `hero|${today(state)}|${where}`, beasts), qty: HERO_QTY, stones: heroStones(where) };
}

/** What a land pays its hero: by what its own beasts are worth, not your realm, so a land far below you pays as it can. */
const heroStones = (regionId: string) => Math.round(landKillWorth(regionId) * HERO_QTY * HERO_STONES_PER_KILL);

export function takeHeroRequest(g: GameContext): boolean {
  const offer = heroOffer(g.state);
  if (!offer) return false;
  renown(g.state).hero = { regionId: offer.regionId, monsterId: offer.monsterId, qty: offer.qty, since: killsOf(g.state, offer.monsterId) };
  g.log(`📜 ${regionName(offer.regionId)} asks a hero to put down ${offer.qty} ${MONSTERS[offer.monsterId]?.name ?? offer.monsterId}. You said yes.`, 'info');
  g.invalidate();
  return true;
}

/** How far the request taken has come, or why it cannot be handed in yet. */
export function heroBlocker(state: GameState): string | null {
  const h = renown(state).hero;
  if (!h) return 'No request taken.';
  const done = killsOf(state, h.monsterId) - h.since;
  if (done < h.qty) return `${Math.max(0, done)} of ${h.qty} put down.`;
  return null;
}

export function finishHeroRequest(g: GameContext): boolean {
  const s = g.state;
  const h = renown(s).hero;
  if (!h || heroBlocker(s)) return false;
  const stones = heroStones(h.regionId);
  earnStones(s, stones, "A hero's request");
  const l = land(renown(s).lands, h.regionId);
  l.fame = clamp(l.fame + HERO_FAME);
  renown(s).hero = null;
  g.log(`📜 ${regionName(h.regionId)} thanks its hero: ${amount(stones)} spirit stones, and your name goes up.`, 'success');
  g.invalidate();
  return true;
}

export function dropHeroRequest(g: GameContext): void {
  renown(g.state).hero = null;
  g.invalidate();
}

// ── Rumours ───────────────────────────────────────────────────────

/** A rival with a grudge against you, who might talk. */
function grudgeHolders(state: GameState): string[] {
  return Object.entries(state.rivals ?? {})
    .filter(([id, r]) => r.grudge > 0 && COMPANION_BY_ID[id] && !rivalGone(state, id) && state.companions.met.includes(id))
    .map(([id]) => id);
}

function startRumour(g: GameContext): void {
  const s = g.state;
  const r = renown(s);
  const who = grudgeHolders(s);
  const places = Object.entries(r.lands).filter(([, l]) => l.fame >= RUMOUR_AT);
  if (!who.length || !places.length) return;
  const day = today(s);
  const by = pickBy(s, `rumour-who|${day}`, who);
  const [regionId, l] = places.sort((a, b) => b[1].fame - a[1].fame)[0];
  const lost = Math.min(RUMOUR_TAKES, Math.floor(l.fame));
  l.fame -= lost;
  const first = Math.floor(roll(s, `rumour-a|${day}`) * RUMOUR_ANSWERS.length);
  const second = (first + 1 + Math.floor(roll(s, `rumour-b|${day}`) * (RUMOUR_ANSWERS.length - 1))) % RUMOUR_ANSWERS.length;
  const answers = [RUMOUR_ANSWERS[first], RUMOUR_ANSWERS[second]];
  const text = pickBy(s, `rumour-line|${day}`, RUMOUR_LINES).replaceAll('{rival}', COMPANION_BY_ID[by].name).replaceAll('{region}', regionName(regionId));
  r.rumour = { regionId, by, lost, answers, text };
  g.log(`🗣️ ${text} Your fame there falls; ${answerWords(answers)} would answer it.`, 'warning');
  g.invalidate();
}

/** The deeds that answer a rumour, in words: "a kindness or a breakthrough". */
export function answerWords(answers: string[]): string {
  return answers.map((d) => DEED_WORDS[d as Deed] ?? d).join(' or ');
}

/** A deed the rumour named answers it, wherever you do it: the story travels, and your fame comes back. */
function answerRumour(g: GameContext, deed: Deed): void {
  const r = renown(g.state);
  const rumour = r.rumour;
  if (!rumour || !rumour.answers.includes(deed)) return;
  const l = land(r.lands, rumour.regionId);
  l.fame = clamp(l.fame + rumour.lost);
  r.rumour = null;
  g.log(`🗣️ Word of ${DEED_WORDS[deed]} reaches ${regionName(rumour.regionId)}, and ${COMPANION_BY_ID[rumour.by]?.name ?? 'the rival'}'s story falls flat.`, 'success');
  g.invalidate();
}

// ── Nemeses ───────────────────────────────────────────────────────

/**
 * A person you killed (data/renown.ts, KIN_OF), the first time: their kin may swear vengeance
 * (roadmap stage 60). Through the same nemesis as a cruel deed: one at a time.
 */
export function kinOfTheSlain(g: GameContext, monsterId: string): void {
  const s = g.state;
  const foe = KIN_OF[monsterId];
  if (!foe) return;
  const key = `kinSlain_${monsterId}`;
  const first = !s.stats[key];
  s.stats[key] = (s.stats[key] ?? 0) + 1;
  const r = renown(s);
  if (!first || r.nemesis) return;
  const at = `nemesis|${s.time.worldSec}|kin|${monsterId}`;
  if (roll(s, at) >= NEMESIS_KIN_CHANCE) return;
  const name = pickBy(s, `${at}|name`, NEMESIS_NAMES);
  const why = pickBy(s, `${at}|why`, NEMESIS_WHY.kin).replace('{foe}', foe);
  const [lo, hi] = NEMESIS_AWAY_DAYS;
  const backDay = today(s) + lo + Math.floor(roll(s, `${at}|days`) * (hi - lo + 1));
  r.nemesis = { name, why, backDay, heard: false, waitingSec: null };
  g.log(`⚔️ ${name}, ${why}, swears vengeance on you, and vanishes to train.`, 'warning');
  g.invalidate();
}

function swearNemesis(g: GameContext, deed: Deed, to?: string): void {
  const s = g.state;
  const r = renown(s);
  if (r.nemesis) return;
  const proudFoe = deed === 'spare' && !!to && natureOf(s, to).some((n) => n.id === 'proud');
  const chance = deed === 'cruel' ? NEMESIS_CRUEL_CHANCE : proudFoe ? NEMESIS_SPARE_PROUD_CHANCE : 0;
  if (!chance) return;
  const key = `nemesis|${s.time.worldSec}|${deed}`;
  if (roll(s, key) >= chance) return;
  const name = pickBy(s, `${key}|name`, NEMESIS_NAMES);
  const why = pickBy(s, `${key}|why`, NEMESIS_WHY[deed === 'cruel' ? 'cruel' : 'spare']);
  const [lo, hi] = NEMESIS_AWAY_DAYS;
  const backDay = today(s) + lo + Math.floor(roll(s, `${key}|days`) * (hi - lo + 1));
  r.nemesis = { name, why, backDay, heard: false, waitingSec: null };
  g.log(`⚔️ ${name}, ${why}, swears to surpass you, and vanishes to train.`, 'warning');
  g.invalidate();
}

/** A nemesis back and waiting for you: how long before they strike on their own, or null. */
export function nemesisLeftSec(state: GameState): number | null {
  const n = renown(state).nemesis;
  if (!n || n.waitingSec === null) return null;
  return Math.max(0, n.waitingSec + NEMESIS_WAIT_SEC - state.time.worldSec);
}

/** A nemesis's strength: matched to you as you are now, a little behind (NEMESIS_MATCH). */
function nemesisStats(g: GameContext): DuelStats {
  const me = playerDuelStats(g);
  const k = NEMESIS_MATCH;
  return { ...me, maxHp: me.maxHp * k, attack: me.attack * k, defense: { physical: me.defense.physical * k, qi: me.defense.qi * k, soul: me.defense.soul * k }, arts: 1 };
}

/** The odds against the nemesis waiting, from the same bout fought many times (a private stream). */
export function nemesisOdds(g: GameContext, runs = 120): number {
  if (!renown(g.state).nemesis) return 0;
  const me = playerDuelStats(g);
  const them = nemesisStats(g);
  const luck = effectiveLuck(g.state, g.mods());
  const rng = { seed: 0x6e656d };
  let wins = 0;
  for (let i = 0; i < runs; i++) if (simulateDuel(rng, me, them, luck).won) wins++;
  return wins / runs;
}

/** Meet the nemesis: a fight only. Beaten, they are done with you; win, and your name goes up. */
export function faceNemesis(g: GameContext): { result: DuelResult; text: string } | null {
  const s = g.state;
  const r = renown(s);
  const n = r.nemesis;
  if (!n || n.waitingSec === null) return null;
  const rng = { seed: hash(s, `nemesis-fight|${n.name}|${n.backDay}`) | 0 };
  const result = simulateDuel(rng, playerDuelStats(g), nemesisStats(g), effectiveLuck(s, g.mods()), true);
  r.nemesis = null;
  let text: string;
  if (result.won) {
    const l = land(r.lands, currentRegionId(s));
    l.fame = clamp(l.fame + NEMESIS_FAME);
    text = `${n.name} came back stronger, and still fell short. They bow, and leave you be. Your name goes up.`;
    g.log(`⚔️ ${text}`, 'success');
  } else {
    s.buffs = s.buffs.filter((b) => b.id !== 'nemesisWound');
    s.buffs.push({ id: 'nemesisWound', name: `${n.name}'s Wound`, kind: 'injury', modifiers: [{ key: 'cultivationPct', value: NEMESIS_WOUND_PCT }], remainingSec: NEMESIS_WOUND_SEC });
    text = `${n.name} has surpassed you, as they swore to, and leaves you wounded (${NEMESIS_WOUND_PCT}% cultivation for ${NEMESIS_WOUND_SEC / 3600} hours). Nothing is taken: it was only ever about this.`;
    g.log(`⚔️ ${text}`, 'warning');
  }
  g.invalidate();
  return { result, text };
}

/** The nemesis's coming and going: news of them once while away, then waiting, then striking on their own. */
function tendNemesis(g: GameContext): void {
  const s = g.state;
  const n = renown(s).nemesis;
  if (!n) return;
  const day = today(s);
  if (n.waitingSec === null) {
    if (!n.heard && day >= n.backDay - NEMESIS_AWAY_DAYS[0] / 2) {
      n.heard = true;
      const line = pickBy(s, `nemesis-heard|${n.name}`, NEMESIS_HEARD).replaceAll('{name}', n.name).replaceAll('{region}', regionName(pickBy(s, `nemesis-where|${n.name}`, Object.keys(REGION_MAP_BY_ID))));
      g.log(`⚔️ ${line}`, 'info');
    }
    if (day >= n.backDay) {
      n.waitingSec = s.time.worldSec;
      g.log(`⚔️ ${n.name} is back, a realm stronger, and waiting for you. They will not wait long.`, 'warning');
      g.invalidate();
    }
  }
}

/** A nemesis left waiting too long strikes on their own: checked every tick, as heaven's hunters are. */
export function tickNemesis(g: GameContext): void {
  const left = nemesisLeftSec(g.state);
  if (left !== null && left <= 0) faceNemesis(g);
}

// ── Masks ────────────────────────────────────────────────────────

export function maskBlocker(state: GameState, name: string): string | null {
  if (state.player.realm < MASK_REALM) return 'From Foundation Establishment.';
  const clean = name.trim();
  if (!clean) return 'Give the mask a name.';
  if (clean.length > MASK_NAME_MAX) return `At most ${MASK_NAME_MAX} letters.`;
  if (clean === state.player.name) return 'Not your own name.';
  return null;
}

/** Make a new mask (a new name, unknown everywhere) and put it on. An old one, seen through or not, is set aside. */
export function makeMask(g: GameContext, name: string): boolean {
  const s = g.state;
  if (maskBlocker(s, name)) return false;
  // An old mask still worn hands your own face back before the new one is put on.
  const old = renown(s).mask;
  if (old && old.on && !old.exposed) swapFaces(s);
  renown(s).mask = { name: name.trim(), on: false, lands: {}, exposed: false, relations: strangerFace() };
  swapFaces(s);
  renown(s).mask!.on = true;
  g.log(`🎭 You put on a mask, and the world will know what you do as the work of ${name.trim()}.`, 'info');
  g.invalidate();
  return true;
}

/** Put the mask on, or take it off. */
export function wearMask(g: GameContext, on: boolean): boolean {
  const m = renown(g.state).mask;
  if (!m || m.exposed) return false;
  if (m.on === on) return true;
  swapFaces(g.state);
  m.on = on;
  g.invalidate();
  return true;
}

/** Whether the deeds you do now go to a mask's name. */
export function maskOn(state: GameState): boolean {
  return masked(state);
}

/** Each deed in a mask might be the one someone sees through: then half its infamy is laid at your door. */
function maybeSeenThrough(g: GameContext, deed: Deed): void {
  const s = g.state;
  const r = renown(s);
  const m = r.mask!;
  if (roll(s, `mask|${m.name}|${s.time.worldSec}|${deed}`) >= MASK_SEEN_CHANCE) return;
  // Your own face back, and every relation at the lower of the two faces.
  if (m.on) swapFaces(s);
  mergeFacesLower(s);
  m.exposed = true;
  m.on = false;
  for (const [id, l] of Object.entries(m.lands)) {
    const yours = land(r.lands, id);
    yours.infamy = clamp(yours.infamy + l.infamy * MASK_EXPOSED_SHARE);
  }
  g.log(`🎭 Someone has seen through ${m.name}: the world knows it was you, and the worst of what the mask did is laid at your door. Everyone who knew either face now holds you to the worse of the two.`, 'danger');
  g.invalidate();
}

// ── Once a day ──────────────────────────────────────────────────────

/** Once a day: word spreads, a rival may talk, and a nemesis comes nearer. */
export function tickRenown(g: GameContext): void {
  const s = g.state;
  if (!s.created) return;
  const r = renown(s);
  const day = today(s);
  if (r.day === day) return;
  if (r.day < 0) {
    r.day = day;
    return;
  }
  r.day = day;
  spread(r.lands);
  if (r.mask) spread(r.mask.lands);
  if (!r.rumour && roll(s, `rumour|${day}`) < RUMOUR_CHANCE_PER_DAY) startRumour(g);
  tendNemesis(g);
}
