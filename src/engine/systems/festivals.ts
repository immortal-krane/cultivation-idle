import {
  BRIDGE_BOND,
  ENVELOPE_WAGERS,
  FESTIVAL_BY_ID,
  FESTIVAL_DATES,
  FESTIVALS,
  GRAVES_DAO_HEART,
  LANTERN_KARMA,
  RACE_PURSE,
  RACE_STROKES,
  RIDDLE_WAGERS,
  RIDDLES,
  RIDDLES_PER_DAY,
  RITE_BUFF,
  type FestivalDef,
  type FestivalId,
  type RiddleDef,
} from '../../data/festivals';
import { SEASON_HAND } from '../../data/rankedStart';
import { ITEMS } from '../../data/items';
import { FESTIVAL_REALMS, type SecretRealmDef } from '../../data/secretRealms';
import { wagerFor } from '../../data/stele';
import { nextFloat } from '../rng';
import { addStat, type GameContext, type GameState, earnStones } from '../state';
import { playerStats } from '../stats';
import { gainBond, partnerDef } from './companions';
import { addKarma } from './karma';
import { amount } from '../numText';
import { witness } from './natures';

// Festivals of the calendar (data/festivals.ts): when one is on, by the date on the player's own
// wall, and what is done at it. Everything here takes the real time (`now`), as the secret realms
// and the world boss do, never the game's own calendar.

const DAY_MS = 86_400_000;

/** The date on the wall as a day number: the same number all day, whatever the time zone. */
export function localDay(now: number): number {
  // Every clock in the world turns its day on a quarter hour, so one quarter holds one day.
  const quarter = Math.floor(now / QUARTER_MS);
  if (quarter !== lastDay.quarter) {
    const d = new Date(now);
    lastDay = { quarter, day: Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS };
  }
  return lastDay.day;
}

const QUARTER_MS = 15 * 60_000;
let lastDay = { quarter: NaN, day: 0 };

/** The local midnight that starts a day number. */
function midnightOf(day: number): number {
  const u = new Date(day * DAY_MS);
  return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()).getTime();
}

export interface FestivalTime {
  def: FestivalDef;
  year: number;
  /** Its first and last days, as day numbers, and the moments it opens and closes. */
  firstDay: number;
  lastDay: number;
  start: number;
  end: number;
}

/** A festival in a given year, or null past the end of the table. */
export function festivalIn(id: FestivalId, year: number): FestivalTime | null {
  const md = FESTIVAL_DATES[year]?.[id];
  if (!md) return null;
  const def = FESTIVAL_BY_ID[id];
  const day = Date.UTC(year, md[0] - 1, md[1]) / DAY_MS;
  const firstDay = day - def.before;
  const lastDay = day + def.after;
  return { def, year, firstDay, lastDay, start: midnightOf(firstDay), end: midnightOf(lastDay + 1) };
}

function around(now: number): FestivalTime[] {
  const y = new Date(now).getFullYear();
  return [y - 1, y, y + 1].flatMap((year) => FESTIVALS.flatMap((f) => festivalIn(f.id, year) ?? []));
}

/** The festival on today, if any. */
export function festivalNow(now: number): FestivalTime | null {
  const today = localDay(now);
  return around(now).find((t) => today >= t.firstDay && today <= t.lastDay) ?? null;
}

/** The festivals to come, the one on now first, soonest first. */
export function upcomingFestivals(now: number): FestivalTime[] {
  const today = localDay(now);
  const seen = new Set<FestivalId>();
  return around(now)
    .filter((t) => t.lastDay >= today)
    .sort((a, b) => a.firstDay - b.firstDay)
    .filter((t) => !seen.has(t.def.id) && !!seen.add(t.def.id));
}

/** The key a festival's year is kept under: one Lantern Festival is not the next. */
function yearKey(t: FestivalTime): string {
  return `${t.def.id}-${t.year}`;
}

// ── Its realm ────────────────────────────────────────────

/** When a festival's realm is open: every day the festival lasts, one entry a day. */
export function festivalRealmSchedule(id: FestivalId, now: number): { open: boolean; openingId: number; opensAt: number; closesAt: number } {
  const on = festivalNow(now);
  if (on && on.def.id === id) return { open: true, openingId: localDay(now), opensAt: on.start, closesAt: on.end };
  const next = upcomingFestivals(now).find((t) => t.def.id === id);
  return next ? { open: false, openingId: next.firstDay, opensAt: next.start, closesAt: next.end } : { open: false, openingId: -1, opensAt: Infinity, closesAt: Infinity };
}

/** The festival realm open to you now, for your realm's band, or null. */
export function festivalRealmFor(state: GameState, now: number): SecretRealmDef | null {
  const on = festivalNow(now);
  if (!on) return null;
  const r = state.player.realm;
  return FESTIVAL_REALMS.find((d) => d.festival === on.def.id && r >= d.minRealm && r <= d.maxRealm) ?? null;
}

/** The first time you beat a festival's guardian, its keepsake is yours (it waits in what you carry out). */
export function festivalGuardianBeaten(g: GameContext, id: FestivalId, secured: Record<string, number>): string | null {
  const s = g.state;
  if (s.festivals.keepsakes.includes(id)) return null;
  const def = FESTIVAL_BY_ID[id];
  s.festivals.keepsakes.push(id);
  secured[def.keepsake.itemId] = (secured[def.keepsake.itemId] ?? 0) + 1;
  g.log(`${def.keepsake.icon} A keepsake of the ${def.name}: ${def.keepsake.name}, for your abode.`, 'loot');
  return def.keepsake.name;
}

// ── Announcing it ────────────────────────────────────────

/** The day a festival begins, the log says so, once. */
export function tickFestivals(g: GameContext, now: number): void {
  const s = g.state;
  if (!s.created) return;
  const on = festivalNow(now);
  if (!on || s.festivals.seen.includes(yearKey(on))) return;
  s.festivals.seen.push(yearKey(on));
  // Keep the list to the last two years of festivals.
  if (s.festivals.seen.length > 20) s.festivals.seen.splice(0, s.festivals.seen.length - 20);
  g.log(`${on.def.icon} The ${on.def.name} has begun, and runs ${on.lastDay - on.firstDay + 1} days. Its realm is open, and every restaurant serves ${on.def.food.name}: World Events, Festivals.`, 'realm');
  g.invalidate();
}

// ── Its dish ─────────────────────────────────────────────

/** The festival's dish, as the restaurants serve it while it lasts. */
export function festivalDish(now: number): { itemId: string; price: number } | null {
  const on = festivalNow(now);
  return on ? { itemId: on.def.food.itemId, price: Math.round(ITEMS[on.def.food.itemId].sellPrice * 9) } : null;
}

// ── The rite ─────────────────────────────────────────────

/** Why the day's rite cannot be kept now, or null. */
export function riteBlocker(state: GameState, now: number): string | null {
  const on = festivalNow(now);
  if (!on) return 'No festival is on today.';
  if (state.festivals.rite[on.def.id] === localDay(now)) return 'Kept today. Come back tomorrow.';
  return null;
}

/** A festival year kept: the first rite of it counts it. */
function markKept(g: GameContext, t: FestivalTime, now: number): void {
  const s = g.state;
  s.festivals.rite[t.def.id] = localDay(now);
  if (s.festivals.kept.includes(yearKey(t))) return;
  s.festivals.kept.push(yearKey(t));
  addStat(s, 'festivalsKept');
}

function riteBuff(g: GameContext, t: FestivalTime): void {
  const b = RITE_BUFF[t.def.rite.kind];
  if (!b) return;
  const s = g.state;
  s.buffs = s.buffs.filter((x) => x.id !== 'festivalRite');
  s.buffs.push({ id: 'festivalRite', name: b.name, kind: 'pill', modifiers: b.modifiers, remainingSec: b.durationSec });
}

/**
 * The rite of the day, for the festivals whose rite is one press: the riddles and the boat race have
 * their own (answerRiddle, rowRace). Returns what happened, for the page to say.
 */
export function keepRite(g: GameContext, now: number): string | null {
  const s = g.state;
  const on = festivalNow(now);
  if (!on || riteBlocker(s, now)) return null;
  const kind = on.def.rite.kind;
  if (kind === 'riddles' || kind === 'race') return null;
  const wager = wagerFor(s.player.realm);
  let said = '';
  if (kind === 'firecrackers') {
    const envelope = Math.round(wager * ENVELOPE_WAGERS);
    earnStones(s, envelope, 'Festivals');
    said = `The firecrackers crack all down the street, and the Nian keeps to the hills. Your elders press a red envelope on you: ${amount(envelope)} spirit stones.`;
  } else if (kind === 'graves') {
    s.player.daoHeart = Math.min(100, s.player.daoHeart + GRAVES_DAO_HEART);
    const lives = s.legacy.pastLives.length;
    said = lives
      ? `You sweep the graves of those who came before, and burn incense for the ${lives === 1 ? 'life' : `${lives} lives`} you lived before this one. Your heart steadies.`
      : 'You sweep the graves of those who came before, and set out wine and incense. Your heart steadies.';
  } else if (kind === 'bridge') {
    const partner = partnerDef(s);
    if (partner) {
      gainBond(g, BRIDGE_BOND);
      said = `You and ${partner.name} meet halfway across the bridge of magpies, as the Weaver Girl and the Cowherd do tonight. The bond between you deepens.`;
    } else {
      said = 'You cross the bridge alone and make a wish on the Weaver Girl’s star. She has been known to grant them.';
    }
  } else if (kind === 'lanterns') {
    addKarma(g, LANTERN_KARMA, 'Lit a lantern at the festival');
    witness(g, 'kind', 'Lit a lantern for the wandering dead');
    said = 'Your lotus lanterns drift down the dark river, and the wandering dead follow them home. Something in you is lighter for it.';
  } else if (kind === 'moon') {
    said = 'You sit under the full moon, and its yin qi pours down on you like water.';
  } else if (kind === 'heights') {
    said = 'You climb to the peak with a sprig of dogwood in your hair and drink chrysanthemum wine looking down on the world.';
  } else if (kind === 'dumplings') {
    s.player.hp = playerStats(s, g.mods()).maxHp;
    said = 'Everyone under your roof sits down to a bowl of dumplings. It is warm, and your ears are safe for another year.';
  }
  if (kind !== 'bridge' || !partnerDef(s)) riteBuff(g, on);
  markKept(g, on, now);
  g.log(`${on.def.icon} ${said}`, 'success');
  g.invalidate();
  return said;
}

// ── Lantern riddles ──────────────────────────────────────

/** How many lantern riddles have been read today. */
export function riddlesToday(state: GameState, now: number): number {
  return state.festivals.riddles.day === localDay(now) ? state.festivals.riddles.done : 0;
}

/** The riddle on the next lantern, or null when there is no riddle to read today. */
export function currentRiddle(state: GameState, now: number): RiddleDef | null {
  const on = festivalNow(now);
  if (!on || on.def.rite.kind !== 'riddles' || riddlesToday(state, now) >= RIDDLES_PER_DAY) return null;
  const seen = new Set(state.festivals.riddles.seen);
  const start = localDay(now) % RIDDLES.length;
  for (let i = 0; i < RIDDLES.length; i++) {
    const r = RIDDLES[(start + i) % RIDDLES.length];
    if (!seen.has(r.id)) return r;
  }
  return RIDDLES[start];
}

/** Guess a riddle. True if right, false if wrong, null if it could not be asked. */
export function answerRiddle(g: GameContext, riddleId: string, answer: string, now: number): boolean | null {
  const s = g.state;
  const on = festivalNow(now);
  const r = currentRiddle(s, now);
  if (!on || !r || r.id !== riddleId) return null;
  const today = localDay(now);
  const book = s.festivals.riddles;
  if (book.day !== today) {
    book.day = today;
    book.done = 0;
  }
  book.done++;
  book.seen.push(r.id);
  // Every riddle read once, and the lanterns start over.
  if (book.seen.length >= RIDDLES.length) book.seen = [];
  const right = answer === r.answers[0];
  if (right) {
    const pay = Math.round(wagerFor(s.player.realm) * RIDDLE_WAGERS);
    earnStones(s, pay, 'Festivals');
    addStat(s, 'riddlesGuessed');
    g.log(`🏮 “${r.answers[0]}.” The lantern-keeper laughs and pays you ${amount(pay)} spirit stones.`, 'success');
  } else {
    g.log(`🏮 Not “${answer}”: the answer was “${r.answers[0]}”.`, 'info');
  }
  if (book.done >= RIDDLES_PER_DAY) markKept(g, on, now);
  g.invalidate();
  return right;
}

// ── The boat race ────────────────────────────────────────

/**
 * Row the race: `strokes` is how many of the drum's beats you pulled in time with (the page counts
 * them; RACE_STROKES at most). Three crews row against you, and the purse goes by your place.
 */
export function rowRace(g: GameContext, strokes: number, now: number): { place: number; purse: number } | null {
  const s = g.state;
  const on = festivalNow(now);
  if (!on || on.def.rite.kind !== 'race' || riteBlocker(s, now)) return null;
  const hits = Math.max(0, Math.min(RACE_STROKES, Math.round(s.legacy.seasonal ? RACE_STROKES * SEASON_HAND : strokes)));
  const mine = 0.55 + (0.45 * hits) / RACE_STROKES + nextFloat(s.rng) * 0.05;
  const crews = [0, 1, 2].map(() => 0.7 + nextFloat(s.rng) * 0.25);
  const place = 1 + crews.filter((c) => c > mine).length;
  const purse = Math.round(wagerFor(s.player.realm) * RACE_PURSE[place - 1]);
  earnStones(s, purse, 'Festivals');
  if (place === 1) addStat(s, 'boatRacesWon');
  markKept(g, on, now);
  const placeName = ['first', 'second', 'third', 'last'][place - 1];
  g.log(`🐉 ${hits} of ${RACE_STROKES} strokes in time with the drum, and your boat comes in ${placeName}. The purse: ${amount(purse)} spirit stones.`, place === 1 ? 'success' : 'info');
  g.invalidate();
  return { place, purse };
}
