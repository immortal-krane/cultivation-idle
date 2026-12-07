// The meetings a life carries into the next (data/carry.ts): the kindness repaid, and the disciple who
// kept a task. Kept apart from systems/carry.ts, which rebirth imports: these reach the farm and Daos.

import { DISCIPLE_DISTANT, DISCIPLE_RARE_SEEDS, DISCIPLE_TEACHING_POINTS, DISCIPLE_TIER_SEC, DISCIPLE_WARM, DISCIPLE_YOUNG_CROP, KIND_DEEDS, KINDNESS_AGAIN_SEC, KINDNESS_ID, KINDNESS_POINTS, type KindDeedId } from '../../data/carry';
import { DAOS, daoOpen, MAX_DAO_LEVEL } from '../../data/daos';
import { CROPS, type CropDef } from '../../data/farming';
import { ITEMS } from '../../data/items';
import { OPPORTUNITY_BY_ID, OPPORTUNITY_INBOX_MAX } from '../../data/opportunities';
import { DISCIPLE_SURNAMES } from '../../data/ownSect';
import { wallClock } from '../clock';
import { addStat, type GameContext, type GameState, type OpportunityInstance } from '../state';
import { playerStats } from '../stats';
import { almanacOptions } from './carry';
import { carries, carryOf } from './carryRecords';
import { addComprehension, highestOpenDaoPick } from './dao';
import { cropUnlocked, growthTarget, plotCount } from './farming';
import { addItem } from './inventory';
import { gainTreasureLead, leadRegions } from './treasureLeads';
import { LEAD_KILLS, MAX_LEADS, TREASURE_BY_ID } from '../../data/treasures';
import { realmTitle } from '../../data/realms';
import { randInt } from '../rng';
import { ALMANAC_EVERY, INCENSE_KARMA, INCENSE_PLACES, INCENSE_REST_SEC, incenseCost, type IncenseAnswer } from '../../data/carry';
import { addKarma } from './karma';
import { spendStones } from '../state';
import { daoStillWaking } from './memory';
import { regionName } from './place';

// ── An Unpaid Kindness ──────────────────────────────────────────────────────────────────────────

/** Record a deed someone will owe you for, if this answer to this encounter was one. */
export function noteKindDeed(state: GameState, inst: OpportunityInstance, choiceId: string, success: boolean): void {
  const found = (Object.entries(KIND_DEEDS) as [KindDeedId, (typeof KIND_DEEDS)[KindDeedId]][]).find(([, d]) => d.opportunity === inst.id && d.choice === choiceId);
  if (!found || !success) return;
  const [deed, def] = found;
  const surname = DISCIPLE_SURNAMES[(state.legacy.lives * 31 + inst.uid) % DISCIPLE_SURNAMES.length];
  const life = carryOf(state).life;
  const entry = { key: `${state.legacy.lives + 1}:${inst.uid}`, deed, who: def.who(surname), place: regionName(state.map.regionId) };
  // One of each kind: the latest of its sort is the one remembered.
  life.deeds = [...(life.deeds ?? []).filter((d) => d.deed !== deed), entry];
}

/** Send the repayment to the inbox once it can find you. It waits there until you answer it. */
export function offerKindness(g: GameContext): void {
  const s = g.state;
  const k = s.legacy.carry?.active.kindness;
  if (!k || k.status === 'used' || !carries(s, 'unpaidKindness')) return;
  const there = s.opportunities.inbox.some((o) => o.id === KINDNESS_ID);
  if (there) return;
  if (k.status === 'offered') k.status = 'waiting';
  if (s.player.realm < KIND_DEEDS[k.deed.deed].minRealm || s.time.worldSec < (k.notBefore ?? 0)) return;
  if (s.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX) return;
  const inst: OpportunityInstance = {
    uid: s.opportunities.nextUid++,
    id: KINDNESS_ID,
    foundAt: wallClock(),
    realm: s.player.realm,
    rivalId: null,
    companionId: null,
    fill: { who: k.deed.who, deed: KIND_DEEDS[k.deed.deed].deed(k.deed.place) },
  };
  s.opportunities.inbox.push(inst);
  (s.opportunities.record[KINDNESS_ID] ??= { met: 0, chose: {} }).met++;
  k.status = 'offered';
  const def = OPPORTUNITY_BY_ID[KINDNESS_ID];
  g.log(`${def.icon} A debt remembered: ${k.deed.who} have sent for you. It waits on the Opportunities page.`, 'loot');
}

/** Incense Across Lifetimes (Imprint Tree): the answers going back offers, by how you left them. */
export function incenseAnswers(state: GameState): IncenseAnswer[] {
  const i = state.legacy.carry?.active.incense;
  if (!i || i.answer || !carries(state, 'incenseAcrossLifetimes')) return [];
  return i.helped ? ['hospitality', 'repairs'] : ['amends', 'leave'];
}

/** Go back, and answer them. Hospitality rests you; repairs and amends cost stones and lift your karma; leaving costs nothing. */
export function answerIncense(g: GameContext, answer: IncenseAnswer): boolean {
  const s = g.state;
  const i = s.legacy.carry?.active.incense;
  if (!i || !incenseAnswers(s).includes(answer)) return false;
  const cost = incenseCost(s.player.realm);
  if ((answer === 'repairs' || answer === 'amends') && s.spiritStones < cost) return false;
  const who = INCENSE_PLACES[i.id] === 'village' ? 'the village' : 'the caravan’s house';
  switch (answer) {
    case 'hospitality':
      s.player.hp = playerStats(s, g.mods()).maxHp;
      s.buffs = s.buffs.filter((b) => b.id !== 'incenseRest');
      s.buffs.push({ id: 'incenseRest', name: 'Remembered Hospitality', kind: 'technique', modifiers: [{ key: 'cultivationPct', value: 25 }], remainingSec: INCENSE_REST_SEC });
      g.log(`🪔 ${who[0].toUpperCase()}${who.slice(1)} near ${i.place} remember a face they have never seen. They feed you and give you a bed: cultivation +25% for an hour.`, 'success');
      break;
    case 'repairs':
    case 'amends':
      spendStones(s, cost, 'Incense Across Lifetimes');
      addKarma(g, INCENSE_KARMA, answer === 'repairs' ? `Paid for repairs near ${i.place}` : `Made amends near ${i.place}`);
      g.log(answer === 'repairs' ? `🪔 You pay for what ${who} near ${i.place} still lacks.` : `🪔 You make amends to ${who} near ${i.place}, for a life they do not know was yours.`, 'success');
      break;
    case 'leave':
      g.log(`🪔 You stand at the edge of ${i.place} and do not go in. They would not know you, and you leave it so.`, 'info');
      break;
  }
  i.answer = answer;
  g.invalidate();
  return true;
}

/** Gatherings of the almanac's material still to go before the next doubled one (1: the next). */
export function almanacLeft(state: GameState): number | null {
  const a = state.legacy.carry?.active.almanac;
  return a && carries(state, 'travelingAlmanac') ? ALMANAC_EVERY - ((a.count ?? 0) % ALMANAC_EVERY) : null;
}

/** Why the almanac cannot name another material now, or null. Once in each realm. */
export function retargetBlocker(state: GameState, itemId: string): string | null {
  const a = state.legacy.carry?.active.almanac;
  if (!a || !carries(state, 'travelingAlmanac')) return 'No almanac came to you from a life before.';
  if (a.retargeted === state.player.realm) return 'The almanac has been written over once in this realm already.';
  if (itemId === a.itemId) return 'The almanac names that already.';
  if (!almanacOptions(state).includes(itemId)) return 'Write down a herb, ore, wood or material you have found.';
  return null;
}

/** Write another material in the almanac: once in each realm. Its count starts again. */
export function retargetAlmanac(g: GameContext, itemId: string): boolean {
  const s = g.state;
  const a = s.legacy.carry?.active.almanac;
  if (!a || retargetBlocker(s, itemId)) return false;
  a.itemId = itemId;
  a.count = 0;
  a.retargeted = s.player.realm;
  g.log(`📖 You write ${ITEMS[itemId].name} over the old line in the almanac.`, 'info');
  g.invalidate();
  return true;
}

/** The Empty Chair (Imprint Tree): why the letter in the abode cannot be read now, or null. */
export function letterBlocker(state: GameState): string | null {
  const c = state.legacy.carry?.active.chair;
  if (!c || c.read || !carries(state, 'emptyChair')) return 'No letter waits.';
  const def = TREASURE_BY_ID[c.defId];
  if (state.player.realm < Math.max(2, def.realmReq)) return `The letter speaks of places a cultivator below ${realmTitle(Math.max(2, def.realmReq))} cannot follow. It waits.`;
  if (state.treasures.leads.length >= MAX_LEADS) return `You are already following ${MAX_LEADS} leads.`;
  return null;
}

/** Read the letter: the trail it was about is taken up again, or, if that treasure is yours now, another. */
export function readLetter(g: GameContext): string | null {
  const s = g.state;
  const c = s.legacy.carry?.active.chair;
  if (!c || letterBlocker(s)) return null;
  const def = TREASURE_BY_ID[c.defId];
  const regions = leadRegions(s);
  const held = s.treasures.owned.some((o) => o.defId === c.defId) || s.treasures.leads.some((l) => l.defId === c.defId);
  let outcome: string;
  if (!held && regions.length) {
    // The steps already taken stand, where the region still leads (The Empty Chair, rework).
    const kept = c.regionId && regions.includes(c.regionId) ? c.regionId : null;
    const regionId = kept ?? regions[randInt(s.rng, 0, regions.length - 1)];
    const progress = kept ? Math.min(LEAD_KILLS - 1, c.progress ?? 0) : 0;
    s.treasures.leads.push({ defId: c.defId, regionId, progress, need: LEAD_KILLS });
    outcome = `Your own hand, from a life before: “I never found ${def.name}.” It lies somewhere in ${regionName(regionId)}.${progress ? ` ${progress} of ${LEAD_KILLS} hunts there were already done: ${LEAD_KILLS - progress} more find it.` : ' Hunt there to find it.'}`;
  } else {
    const other = gainTreasureLead(g);
    outcome = `Your own hand, from a life before, about ${def.name}. Things have changed since it was written${other ? `; a line at the bottom points elsewhere: ${other}.` : ', and the trail it speaks of is gone.'}`;
  }
  c.read = true;
  c.outcome = outcome;
  g.log(`🪑 ${outcome}`, 'loot');
  g.invalidate();
  return outcome;
}

/** The Seed Vault (Imprint Tree): the seeds of the crops harvested this life, any of which can be registered. */
export function seedOptions(state: GameState): string[] {
  const harvested = state.legacy.carry?.life.harvested ?? [];
  return [...new Set(CROPS.filter((c) => harvested.includes(c.id)).map((c) => c.seed))];
}

/**
 * Register a crop's seed in the vault for the next life, or clear it (null). Nothing leaves the bag:
 * it is the crop that is remembered (it took a seed from the bag while it was Last Good Seed).
 */
export function setAsideSeed(g: GameContext, itemId: string | null): boolean {
  const s = g.state;
  if (!s.created || !carries(s, 'lastGoodSeed')) return false;
  const p = carryOf(s).picks;
  if (itemId === (p.seed ?? null)) return false;
  if (itemId !== null && !seedOptions(s).includes(itemId)) return false;
  if (itemId === null) delete p.seed;
  else p.seed = itemId;
  g.invalidate();
  return true;
}

/** The Road Not Taken (Imprint Tree): the encounter a life before let pass comes once more, from its realm. */
export function offerRoad(g: GameContext): void {
  const s = g.state;
  const r = s.legacy.carry?.active.road;
  if (!r || r.used || !carries(s, 'roadNotTaken')) return;
  const def = OPPORTUNITY_BY_ID[r.id];
  if (!def || s.player.realm < def.minRealm || s.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX) return;
  if (s.opportunities.inbox.some((o) => o.id === r.id)) return;
  s.opportunities.inbox.push({ uid: s.opportunities.nextUid++, id: def.id, foundAt: wallClock(), realm: s.player.realm, rivalId: null, companionId: null });
  (s.opportunities.record[def.id] ??= { met: 0, chose: {} }).met++;
  r.used = true;
  g.log(`${def.icon} The road not taken: ${def.title}. A life ago you let it pass; it waits on the Opportunities page.`, 'loot');
}

/** The repayment chosen: what the encounter's own words do not give is given here. Returns what to list. */
export function settleKindness(g: GameContext, choiceId: string): string[] {
  const s = g.state;
  const k = s.legacy.carry?.active.kindness;
  if (!k || k.status === 'used') return [];
  k.status = 'used';
  k.chosen = choiceId;
  if (choiceId === 'shelter') {
    s.player.hp = playerStats(s, g.mods()).maxHp;
    return ['❤️ Vitality restored'];
  }
  if (choiceId === 'merchant') {
    k.discount = true;
    return ['🛒 15% off your next purchase from a wandering merchant'];
  }
  if (choiceId === 'favor') {
    k.favor = true;
    return ['🎐 Held: your next wound is turned away'];
  }
  // An answer of the old kind, from before the favour could be held.
  const dao = highestOpenDaoPick(s);
  addComprehension(s, dao, KINDNESS_POINTS);
  return [`☯️ +${KINDNESS_POINTS} comprehension (${DAOS[dao].name})`];
}

/** Let pass: it is owed still, and they look for you again later. */
export function declineKindness(state: GameState): void {
  const k = state.legacy.carry?.active.kindness;
  if (!k || k.status !== 'offered') return;
  k.status = 'waiting';
  k.notBefore = state.time.worldSec + KINDNESS_AGAIN_SEC;
}

// ── A Disciple Remembers ────────────────────────────────────────────────────────────────────────

/** Which of the three outcomes the time they have had gives: 0, 1 or 2. */
export function discipleTier(state: GameState): number {
  const d = state.legacy.carry?.active.disciple;
  if (!d) return 0;
  const spent = state.time.worldSec - d.who.startedSec;
  return DISCIPLE_TIER_SEC.filter((t) => spent >= t).length;
}

/** World seconds until the next, fuller outcome; null once it is as full as it gets. */
export function discipleNextIn(state: GameState): number | null {
  const d = state.legacy.carry?.active.disciple;
  const next = DISCIPLE_TIER_SEC[discipleTier(state)];
  return d && next !== undefined ? Math.max(0, d.who.startedSec + next - state.time.worldSec) : null;
}

const HIGH_ROOTS = ['heavenly', 'variant', 'earth'];

/** The crop they kept: the best you can grow for a gifted disciple, the one below it otherwise. */
function gardenCrop(state: GameState): CropDef | null {
  const open = CROPS.filter((c) => cropUnlocked(state, c).ok).sort((a, b) => a.level - b.level);
  if (!open.length) return null;
  const grade = state.legacy.carry!.active.disciple!.who.grade;
  return open[Math.max(0, open.length - (HIGH_ROOTS.includes(grade) ? 1 : 2))];
}

const freePlot = (state: GameState) => state.farming.plots.findIndex((p, i) => i < plotCount(state) && !p.crop);

/** Why what they kept cannot be taken up now, or null. Nothing is spent while something is in the way. */
export function discipleBlocker(state: GameState): string | null {
  const d = state.legacy.carry?.active.disciple;
  if (!d || !carries(state, 'discipleRemembers')) return 'Nobody waits for you.';
  if (d.used) return 'You have taken up what they kept.';
  if (d.who.task === 'garden') {
    if (!gardenCrop(state)) return 'The garden waits until you can farm.';
    if (freePlot(state) < 0) return 'The garden waits until one of your fields is empty.';
  }
  if (d.who.task === 'teaching') {
    const dao = d.who.dao!;
    const now = state.daos[dao];
    if (!now || !daoOpen(state.player.realm, dao)) return `The teaching waits until your realm can take up the ${DAOS[dao].name}.`;
    if (daoStillWaking(state, dao)) return `The teaching waits until the ${DAOS[dao].name} has wholly woken.`;
    if (now.level >= MAX_DAO_LEVEL) return `You have mastered the ${DAOS[dao].name}: there is no more to teach.`;
  }
  return null;
}

/** Go to them, and take up what they kept: once. */
export function visitDisciple(g: GameContext): string | null {
  const s = g.state;
  if (discipleBlocker(s)) return null;
  const d = s.legacy.carry!.active.disciple!;
  const who = d.who;
  const tier = discipleTier(s);
  addStat(s, 'disciplesVisited');
  let said: string;
  if (who.task === 'garden') {
    const crop = gardenCrop(s)!;
    const plot = freePlot(s);
    s.farming.plots[plot] = { crop: crop.id, growthSec: tier === 0 ? growthTarget(crop) * DISCIPLE_YOUNG_CROP : growthTarget(crop), fertilized: false };
    if (tier === 2) addItem(s, crop.seed, DISCIPLE_RARE_SEEDS);
    said = [
      `${who.name} had only just broken the soil. A young crop of ${crop.name} goes into your field.`,
      `${who.name} kept your beds. A ripe crop of ${crop.name} stands in your field.`,
      `${who.name} kept your beds for years, and saved seed besides: a ripe crop of ${crop.name}, and ${DISCIPLE_RARE_SEEDS}× ${ITEMS[crop.seed].name}.`,
    ][tier];
  } else if (who.task === 'teaching') {
    const points = DISCIPLE_TEACHING_POINTS[tier];
    addComprehension(s, who.dao!, points);
    said = [
      `${who.name} has kept your lessons on the ${DAOS[who.dao!].name}, and gives back the first of them: +${points} comprehension.`,
      `${who.name} has worked your teaching of the ${DAOS[who.dao!].name} through: +${points} comprehension.`,
      `${who.name} wrote notes of their own in the margins of your teaching on the ${DAOS[who.dao!].name}: +${points} comprehension.`,
    ][tier];
  } else {
    const dao = who.dao!;
    const left = `Your ${DAOS[dao].name} stood ${who.daoPercent ?? 0}% into its level when you left.`;
    const lead = `The letter ends with where to take it up: ${DAOS[dao].passiveSource}.`;
    said = [
      `A letter from ${who.name}, barely begun. “${left} I have only started on it.” ${lead}`,
      `A letter from ${who.name}. “${left} I solved what I could; the rest is yours.” ${lead}`,
      `${who.name} is gone from here. A successor holds a letter under their name. “${left} I did not finish it either.” ${lead}`,
    ][tier];
  }
  const close =
    who.task === 'letter' && tier === 2
      ? ''
      : who.closeness >= DISCIPLE_WARM
        ? ' “Teacher. I knew you would come back.”'
        : who.closeness < DISCIPLE_DISTANT
          ? ' The bow you are given is the kind one gives a stranger.'
          : ' “You asked this of me. It is done.”';
  d.used = true;
  d.outcome = said + close;
  g.log(`🙏 ${d.outcome}`, 'realm');
  g.invalidate();
  return d.outcome;
}
