import { ITEMS } from '../../data/items';
import { TECHNIQUES } from '../../data/combat';
import { LOWER_REALMS_TOTAL, OUTER_BANDS, outerCap } from '../../data/lowerRealms';
import { REALMS } from '../../data/realms';
import { sectBand } from '../../data/ownSect';
import { wagerFor } from '../../data/stele';
import { DAY_REAL_SEC } from '../../data/time';
import { UPPER_OPENS } from '../../data/upperMap';
import { chance, randInt } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { addItem } from './inventory';
import { hallLevel, sectRealm } from './ownSect';
import { sectMight, yourVeins } from './veins';
import { amount } from '../numText';

/**
 * Outer disciples and the lower realms (O_foR_LiL_olD: disciples as a number by level, put to work and
 * useful in war; and past your own lower realm, the three thousand others, no map, just a number to
 * fight and to hold). Your named disciples are the sect's heart. These are its weight: a headcount in
 * three bands, who come up the mountain on their own while the gate is open and rise as they serve,
 * stand at the gate, work the realms you take, and march on the next.
 */

const dayOf = (state: GameState) => Math.floor(state.time.worldSec / DAY_REAL_SEC);

export function outerTotal(state: GameState): number {
  return (state.ownSect.outer ?? []).reduce((n, x) => n + x, 0);
}

/** What the headcount is worth, each band by its worth. */
export function outerWorth(state: GameState): number {
  return (state.ownSect.outer ?? []).reduce((n, count, i) => n + count * OUTER_BANDS[i].worth, 0);
}

export function outerRoom(state: GameState): number {
  return outerCap(hallLevel(state, 'discipleHall'), state.ownSect.grounds ?? 0);
}

/** A day of the sect: newcomers at an open gate, and a few rising a band. */
export function outerDay(ctx: GameContext): void {
  const s = ctx.state;
  const sect = s.ownSect;
  sect.outer ??= [0, 0, 0];
  if (sect.gateOpen !== false && outerTotal(s) < outerRoom(s)) sect.outer[0]++;
  for (let i = OUTER_BANDS.length - 2; i >= 0; i--) {
    const share = sect.outer[i] * OUTER_BANDS[i].rises;
    const rising = Math.floor(share) + (chance(s.rng, share % 1) ? 1 : 0);
    sect.outer[i] -= rising;
    sect.outer[i + 1] += rising;
  }
  // The realms you hold pay what your outer disciples can work.
  const worked = workedRealms(s);
  if (worked > 0) {
    sect.pending.stones += Math.round(wagerFor(s.player.realm) * NODE_WAGERS * worked);
    const band = sectBand(sectRealm(s));
    const goods = [...band.herbs, ...band.ores];
    const qty = Math.floor(worked / 5);
    if (qty > 0 && goods.length) {
      const id = goods[randInt(s.rng, 0, goods.length - 1)];
      sect.pending.items[id] = (sect.pending.items[id] ?? 0) + qty;
    }
  }
}

/** A day's stones from a lower realm that is worked, in wagers: ten make a village's tribute. */
export const NODE_WAGERS = 0.002;
/** How many outer disciples' worth it takes to work one realm you hold. */
export const WORTH_PER_REALM = 10;
/** Days of the world between one campaign and the next: an hour of real time. */
export const CAMPAIGN_DAYS = 15;
/** The realm that opens them, and what else: a sect that has made its mark on its own world first. */
export const LOWER_REALMS_OPEN = UPPER_OPENS;
const VEINS_TO_OPEN = 2;
/** Share of the march lost: a little in victory, much in defeat. */
const LOST_WIN = 0.03;
const LOST_LOSE = 0.15;
/** Every this many realms taken, their libraries give up a scripture. */
export const SCRIPTURE_EVERY = 10;

export function workedRealms(state: GameState): number {
  return Math.min(state.ownSect.conquered ?? 0, Math.floor(outerWorth(state) / WORTH_PER_REALM));
}

/** What the next lower realm fields against you: climbing with each one taken, and with your realm. */
export function realmDefence(state: GameState): number {
  const n = state.ownSect.conquered ?? 0;
  return REALMS[state.player.realm].stats.attack * (1.2 + 0.06 * n);
}

/** Your sect's strength in a campaign: its might, and the weight of its outer disciples. */
export function campaignMight(state: GameState, ctx: GameContext): number {
  return sectMight(state, ctx) + (REALMS[state.player.realm].stats.attack * outerWorth(state)) / 100;
}

export function campaignOdds(state: GameState, ctx: GameContext): number {
  const mine = campaignMight(state, ctx);
  return Math.min(0.9, Math.max(0.05, mine / (mine + realmDefence(state))));
}

/** Why the lower realms are shut to you now, or null. */
export function lowerRealmsShut(state: GameState): string | null {
  if (!state.ownSect.founded) return 'Found a sect first.';
  if (state.player.realm < LOWER_REALMS_OPEN) return `From ${REALMS[LOWER_REALMS_OPEN].name}.`;
  if (!(state.ownSect.submitted ?? []).length && yourVeins(state).length < VEINS_TO_OPEN) {
    return `Master your own world first: an old sect’s submission, or ${VEINS_TO_OPEN} spirit veins.`;
  }
  return null;
}

export function campaignBlocker(state: GameState): string | null {
  const shut = lowerRealmsShut(state);
  if (shut) return shut;
  if ((state.ownSect.conquered ?? 0) >= LOWER_REALMS_TOTAL) return 'All three thousand answer to you.';
  if (!outerTotal(state)) return 'You have no outer disciples to send.';
  const last = state.ownSect.campaignDay ?? -1;
  const wait = last < 0 ? 0 : last + CAMPAIGN_DAYS - dayOf(state);
  if (wait > 0) return `Your disciples are still marching home: ${wait} ${wait === 1 ? 'day' : 'days'}.`;
  return null;
}

/** A scripture out of a taken realm's library: one you do not know, for your path if there is one. */
function scriptureFound(s: GameState): string | null {
  const scrolls = Object.values(ITEMS).filter((i) => {
    if (i.teaches?.kind !== 'technique') return false;
    const t = TECHNIQUES[i.teaches.id];
    return !!t && (t.realm ?? 0) <= s.player.realm && !s.player.learnedTechniques.includes(t.id);
  });
  const ownPath = scrolls.filter((i) => TECHNIQUES[i.teaches!.id].path === s.player.activePath);
  const from = ownPath.length ? ownPath : scrolls;
  return from.length ? from[randInt(s.rng, 0, from.length - 1)].id : null;
}

export interface CampaignResult {
  won: boolean;
  lost: number;
  text: string;
}

/** March on the next lower realm. Win or lose, some do not come home. */
export function campaign(ctx: GameContext): CampaignResult | null {
  const s = ctx.state;
  if (campaignBlocker(s)) return null;
  const sect = s.ownSect;
  const won = chance(s.rng, campaignOdds(s, ctx));
  sect.campaignDay = dayOf(s);
  const share = won ? LOST_WIN : LOST_LOSE;
  let lost = 0;
  sect.outer = sect.outer.map((n) => {
    const gone = Math.ceil(n * share);
    lost += gone;
    return n - gone;
  });
  let text: string;
  if (won) {
    sect.conquered = (sect.conquered ?? 0) + 1;
    addStat(s, 'lowerRealmsTaken');
    text = `Lower realm ${amount(sect.conquered)} of ${amount(LOWER_REALMS_TOTAL)} bends the knee to ${sect.name}. ${amount(lost)} did not come home.`;
    if (sect.conquered % SCRIPTURE_EVERY === 0) {
      const id = scriptureFound(s);
      if (id) {
        addItem(s, id, 1);
        text += ` From its library: ${ITEMS[id].name}.`;
      }
    }
    ctx.log(`🏴 ${text}`, 'success');
  } else {
    text = `The next lower realm throws your disciples back. ${amount(lost)} did not come home.`;
    ctx.log(`🏴 ${text}`, 'warning');
  }
  ctx.invalidate();
  return { won, lost, text };
}

