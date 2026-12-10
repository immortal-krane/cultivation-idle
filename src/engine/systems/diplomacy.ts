import {
  ALLY_AT,
  ALLY_HELP,
  ALLY_LAPSE,
  baseRegard,
  ENVOY_REGARD,
  GIFT_REGARD,
  giftCost,
  MAX_ALLIES,
  PEACE_REGARD,
  REGARD_DRIFT,
  reparations,
  SECT_DEFENCE_GRADE,
  STRIKE_DAYS,
  SUED_REGARD,
  TRIBUTE_PER_RAID_POWER,
  WAR_RAID_SHARE,
  WAR_REGARD,
  WINS_FOR_PEACE,
} from '../../data/diplomacy';
import { ITEMS } from '../../data/items';
import { raidPower, reputationTier } from '../../data/ownSect';
import { eldersOf } from '../../data/sectElders';
import { MORTAL_SECTS, SECT_BY_ID, type SectDef } from '../../data/sects';
import { DAY_REAL_SEC } from '../../data/time';
import { veinAssaultRequired } from '../../data/veins';
import { chance, randInt, type RngState } from '../rng';
import { addStat, type GameContext, type GameState, type SectRelation, spendStones } from '../state';
import { sectLog } from './sectChronicle';
import { amount } from '../numText';

/**
 * Your sect and the six old sects (data/diplomacy.ts): how each regards you, the alliances you
 * make and the wars you declare. See docs/SPEC.md, "Alliances and wars".
 */

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

/** Where a sect's regard for yours settles of itself. */
export function regardBase(state: GameState, sectId: string): number {
  return baseRegard(SECT_BY_ID[sectId].alignment, state.ownSect.alignment, state.player.karma ?? 0);
}

/** How a sect stands with yours: as recorded, or where it would settle if nothing has happened yet. */
export function relationOf(state: GameState, sectId: string): SectRelation {
  return state.ownSect.relations[sectId] ?? { regard: regardBase(state, sectId), pact: null, giftDay: -1, strikeDay: -1, wins: 0 };
}

/** The same, recorded, so it can be changed. */
function rel(state: GameState, sectId: string): SectRelation {
  return (state.ownSect.relations[sectId] ??= relationOf(state, sectId));
}

function move(state: GameState, sectId: string, by: number): void {
  const r = rel(state, sectId);
  r.regard = Math.max(-100, Math.min(100, r.regard + by));
}

export function allies(state: GameState): SectDef[] {
  return MORTAL_SECTS.filter((s) => relationOf(state, s.id).pact === 'ally');
}

export function enemies(state: GameState): SectDef[] {
  return MORTAL_SECTS.filter((s) => relationOf(state, s.id).pact === 'war');
}

/** What your allies add to the gate when somebody else raids it. */
export function allyHelp(state: GameState): number {
  return Math.round(allies(state).length * ALLY_HELP * raidPower(state.ownSect.reputation));
}

/** Who sends a raid: never an ally; at war, most likely the enemy. */
export function raidingSect(state: GameState, rng: RngState): SectDef | null {
  const war = enemies(state);
  if (war.length && chance(rng, WAR_RAID_SHARE)) return war[randInt(rng, 0, war.length - 1)];
  const notAllied = MORTAL_SECTS.filter((s) => relationOf(state, s.id).pact !== 'ally');
  const open = notAllied.filter((s) => !(state.ownSect.submitted ?? []).includes(s.id));
  // An ally never raids you, even with every other sect beaten. It fell back to every sect, allies too
  // (Dothal, 2026-11-28: raided by an ally with the rest conquered). A sect that submitted may still
  // test your gate when nobody else is left; with every sect allied, nobody comes.
  const from = open.length ? open : notAllied;
  return from.length ? from[randInt(rng, 0, from.length - 1)] : null;
}

/** A day passes: regard drifts back toward where it settles, and an alliance left untended lapses. */
export function diplomacyDay(ctx: GameContext): void {
  const s = ctx.state;
  for (const sect of MORTAL_SECTS) {
    const r = rel(s, sect.id);
    // A war does not cool on its own.
    if (r.pact !== 'war') {
      const base = regardBase(s, sect.id);
      r.regard = r.regard > base ? Math.max(base, r.regard - REGARD_DRIFT) : Math.min(base, r.regard + REGARD_DRIFT);
    }
    if (r.pact === 'ally' && r.regard < ALLY_LAPSE) {
      r.pact = null;
      sectLog(ctx, `The alliance with the ${sect.name} lapses. Nobody tended it.`);
      ctx.log(`🕊️ Your alliance with the ${sect.name} has lapsed.`, 'warning');
    }
  }
}

// ── What you can do ──────────────────────────────────────────────────

function tier(state: GameState): number {
  return reputationTier(state.ownSect.reputation).index;
}

export function giftPrice(state: GameState): number {
  return giftCost(tier(state));
}

export function giftBlocker(state: GameState, sectId: string): string | null {
  const r = relationOf(state, sectId);
  if (r.pact === 'war') return 'They would send it back.';
  if (r.giftDay === today(state)) return 'A gift has gone to them today.';
  if (state.spiritStones < giftPrice(state)) return `A gift worth sending costs ${amount(giftPrice(state))} spirit stones.`;
  return null;
}

export function sendGift(ctx: GameContext, sectId: string): boolean {
  const s = ctx.state;
  if (giftBlocker(s, sectId)) return false;
  spendStones(s, giftPrice(s), 'Sect diplomacy');
  move(s, sectId, GIFT_REGARD);
  rel(s, sectId).giftDay = today(s);
  sectLog(ctx, `A gift goes to the ${SECT_BY_ID[sectId].name}.`);
  ctx.invalidate();
  return true;
}

export function allianceBlocker(state: GameState, sectId: string): string | null {
  const r = relationOf(state, sectId);
  if (r.pact === 'ally') return 'Already your ally.';
  if (r.pact === 'war') return 'You are at war with them.';
  if (r.regard < ALLY_AT) return `They would need to think better of you first (${ALLY_AT} regard; they are at ${Math.round(r.regard)}).`;
  if (allies(state).length >= MAX_ALLIES) return `You hold ${MAX_ALLIES} alliances already.`;
  return null;
}

export function proposeAlliance(ctx: GameContext, sectId: string): boolean {
  if (allianceBlocker(ctx.state, sectId)) return false;
  rel(ctx.state, sectId).pact = 'ally';
  addStat(ctx.state, 'alliancesSworn');
  const head = eldersOf(sectId).find((e) => e.role === 'head');
  const text = `The ${SECT_BY_ID[sectId].name} accepts your alliance.${head ? ` ${head.name} sends their seal.` : ''}`;
  sectLog(ctx, text);
  ctx.log(`🤝 ${text}`, 'success');
  ctx.invalidate();
  return true;
}

export function endAlliance(ctx: GameContext, sectId: string): boolean {
  const r = relationOf(ctx.state, sectId);
  if (r.pact !== 'ally') return false;
  rel(ctx.state, sectId).pact = null;
  move(ctx.state, sectId, -20);
  sectLog(ctx, `You end the alliance with the ${SECT_BY_ID[sectId].name}. They will remember it.`);
  ctx.invalidate();
  return true;
}

export function warBlocker(state: GameState, sectId: string): string | null {
  const r = relationOf(state, sectId);
  if (r.pact === 'ally') return 'Your ally. End the alliance first.';
  if (r.pact === 'war') return 'Already at war.';
  if (r.suing) return 'They have sued for peace. Name your terms first.';
  const other = enemies(state)[0];
  if (other) return `You are at war with the ${other.name} already. One war at a time.`;
  return null;
}

export function declareWar(ctx: GameContext, sectId: string): boolean {
  if (warBlocker(ctx.state, sectId)) return false;
  const r = rel(ctx.state, sectId);
  r.pact = 'war';
  r.regard = Math.min(r.regard + WAR_REGARD, WAR_REGARD);
  r.wins = 0;
  r.strikeDay = -1;
  const text = `You declare war on the ${SECT_BY_ID[sectId].name}. Their raids will come more often now.`;
  sectLog(ctx, text);
  ctx.log(`⚔️ ${text}`, 'danger');
  ctx.invalidate();
  return true;
}

/** What an old sect fields against a strike. */
export function sectStrength(): number {
  return veinAssaultRequired(SECT_DEFENCE_GRADE);
}

/** The odds a strike has, with your sect's might against theirs. */
export function strikeOdds(might: number): number {
  return Math.min(0.85, Math.max(0.1, might / (might + sectStrength())));
}

export function strikeBlocker(state: GameState, sectId: string, might: number): string | null {
  const r = relationOf(state, sectId);
  if (r.pact !== 'war') return 'Only against a sect you are at war with.';
  const wait = r.strikeDay < 0 ? 0 : r.strikeDay + STRIKE_DAYS - today(state);
  if (wait > 0) return `Your people need ${wait} more ${wait === 1 ? 'day' : 'days'} before the next strike.`;
  if (might <= 0) return 'Your sect cannot field anyone.';
  return null;
}

/**
 * Strike at an enemy's holdings with everything your sect can field (`might`, systems/veins.ts).
 * Won: something from their treasury and their stones, and after enough wins they sue for peace.
 * Lost: the sect is shaken, and they come for you sooner.
 */
export function strikeAt(ctx: GameContext, sectId: string, might: number): { won: boolean; text: string } | null {
  const s = ctx.state;
  if (strikeBlocker(s, sectId, might)) return null;
  const sect = SECT_BY_ID[sectId];
  const r = rel(s, sectId);
  r.strikeDay = today(s);
  if (!chance(s.rng, strikeOdds(might))) {
    for (const d of s.ownSect.disciples) if (!d.away) d.loyalty = Math.max(0, d.loyalty - 5);
    s.ownSect.raidDays += 2;
    const text = `Your strike at the ${sect.name} is thrown back. They will come for you sooner for it.`;
    sectLog(ctx, text);
    ctx.log(`⚔️ ${text}`, 'danger');
    ctx.invalidate();
    return { won: false, text };
  }
  r.wins++;
  move(s, sectId, -5);
  const prizes = sect.treasury;
  const prize = prizes.length ? prizes[randInt(s.rng, 0, prizes.length - 1)].itemId : null;
  if (prize) s.ownSect.pending.items[prize] = (s.ownSect.pending.items[prize] ?? 0) + 1;
  const stones = Math.round(raidPower(s.ownSect.reputation) * 10);
  s.ownSect.pending.stones += stones;
  let text = `You strike at the ${sect.name} and carry off ${amount(stones)} spirit stones${prize ? ` and ${ITEMS[prize]?.name ?? prize}` : ''}.`;
  if (r.wins >= WINS_FOR_PEACE) {
    r.pact = null;
    addStat(s, 'warsWon');
    r.regard = SUED_REGARD;
    // They sue for peace, and you name the terms on their card (XjoeCZ asked to absorb part of a
    // beaten sect): their tribute, some of their disciples, or one of their veins.
    r.suing = true;
    text += ` Beaten ${r.wins} times, they sue for peace. Name your terms.`;
  }
  sectLog(ctx, text);
  ctx.log(`⚔️ ${text}`, 'loot');
  ctx.invalidate();
  return { won: true, text };
}

/** What a beaten sect pays when tribute is the term you name. */
export function peaceTribute(state: GameState): number {
  return Math.round(raidPower(state.ownSect.reputation) * TRIBUTE_PER_RAID_POWER);
}

export function peacePrice(state: GameState): number {
  return reparations(tier(state));
}

export function peaceBlocker(state: GameState, sectId: string): string | null {
  if (relationOf(state, sectId).pact !== 'war') return 'You are not at war with them.';
  if (state.spiritStones < peacePrice(state)) return `Peace costs ${amount(peacePrice(state))} spirit stones in reparations.`;
  return null;
}

export function makePeace(ctx: GameContext, sectId: string): boolean {
  const s = ctx.state;
  if (peaceBlocker(s, sectId)) return false;
  spendStones(s, peacePrice(s), 'Sect diplomacy');
  const r = rel(s, sectId);
  r.pact = null;
  r.regard = PEACE_REGARD;
  const text = `You pay the ${SECT_BY_ID[sectId].name} reparations, and the war is over.`;
  sectLog(ctx, text);
  ctx.log(`🕊️ ${text}`, 'info');
  ctx.invalidate();
  return true;
}

/** An envoy back from a sect's hall (a disciple's errand, systems/sectLife.ts): who received them. */
export function envoyReceived(ctx: GameContext, sectId: string, more: number): { sect: string; elder: string } {
  const s = ctx.state;
  move(s, sectId, Math.round(ENVOY_REGARD * more));
  const people = eldersOf(sectId);
  const elder = people.length ? people[randInt(s.rng, 0, people.length - 1)] : null;
  return { sect: SECT_BY_ID[sectId].name, elder: elder ? (elder.role === 'head' ? elder.name : `Elder ${elder.name}`) : 'its elders' };
}
