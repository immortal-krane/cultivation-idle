// The martial stage: the stele and the rivals cut into it, the challenges they bring, the Upper Slab, the Open Tournament,
// the Arena, the Proving Grounds, the sect's war and the wagers on the rivals' own bouts. The website's Martial Stage
// (ui/pages/MartialStagePage.tsx) and its Proving Grounds (ui/ProvingGrounds.tsx), as pages. Every rule, prize and refusal is
// the engine's (engine/systems/stele.ts, rivals.ts, upperSlab.ts, openTournament.ts, arena.ts, challenges.ts, sectWar.ts).
//
// No bout here is fought by hand in the world: each is the website's own reckoning, over the moment it is chosen, and told.
//
// A button's id is what it does and what it is about, parted by colons, an item last. One that fights names what it was
// offered on (the wager, the day, the bout of the day), so an old press never fights on terms that were not on its page.
import { ARENA_PURSE_PER_ROUND, ARENA_REALM_PRICE, GAUNTLET_ROUNDS, WARD_GUARD_FORM, WARD_GUARD_TARGETED, WARD_HP_SHARE, WARD_ROUNDS, WARD_TARGETED } from '../data/arena';
import { PATHS } from '../data/combat';
import { COMPANION_BY_ID, TASTES_REVEALED_AT } from '../data/companions';
import { compareItems, itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { MANUALS } from '../data/manuals';
import { realmStageName, realmTitle } from '../data/realms';
import { relationLabel, RIVAL_BY_ID, SURGE_DAYS, type RivalDef } from '../data/rivals';
import { SECT_BY_ID } from '../data/sects';
import { WAR_BATTLES_PER_DAY, WAR_CHEST_THRESHOLD, WAR_LOSS_DAMAGE_PCT } from '../data/sectWar';
import { DUEL_COOLDOWN_DAYS, STAKE_BY_ID, STAKES, steleTier, type StakeKind } from '../data/stele';
import { DAY_REAL_SEC } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { UPPER_CHALLENGES_PER_DAY, UPPER_DEFEND_DAYS, UPPER_NAME_BY_ID, UPPER_REACH, upperTier } from '../data/upperSlab';
import { wallClock } from '../engine/clock';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { GameState } from '../engine/state';
import { arenaBlocker, arenaOpen, type ArenaRun, type ArenaTrial, type WardStance } from '../engine/systems/arena';
import { CHALLENGE_REALMS, challengeBlocker, challengeName, challengeOdds, challengeReward, ELITE_ATTACK, ELITE_GUARD, ELITE_HP, eliteSource, readyChallenges } from '../engine/systems/challenges';
import { elementMultiplier } from '../engine/systems/combat';
import { affinity, giftableQty, giftCheck, giftOnStage, giftTaste, isPeaceOffering, type GiftTaste } from '../engine/systems/companions';
import { maskShut } from '../engine/systems/maskFace';
import { natalSpares } from '../engine/systems/natal';
import { deedOutlookLine } from '../engine/systems/natures';
import { OPEN_ROUND_NAMES, OPEN_TOURNAMENT_REALM, openEntrants, openPrize, openTournamentBlocker, type OpenTournamentReport } from '../engine/systems/openTournament';
import { matchupNotes, powerAgainst } from '../engine/systems/power';
import { DUEL_CONCEDE_AT, DUEL_FORM_SWING, DUEL_MAX_SEC, duelOdds, grudgeMult, livingRivals, playerDuelStats, rivalCultivation, rivalStats, surging, type DuelBlow, type DuelStats } from '../engine/systems/rivals';
import { currentSect } from '../engine/systems/sect';
import { battlesLeft, enemySect, nextOpponent } from '../engine/systems/sectWar';
import { steleKey } from '../engine/systems/standing';
import { BET_CUT, betBlocker, betLimit, betReturn, boutOdds, daysToRound, duelBlocker, duelCooldown, playerRank, refusalCost, stele, stelePurse, wagerAgainst, type ChallengeAnswer } from '../engine/systems/stele';
import { isUnlocked } from '../engine/systems/tutorial';
import { upperBlocker, upperNames, upperOdds, upperPlace, upperPurse, upperRealmOf, upperSlabOpen, upperStats, upperTargets } from '../engine/systems/upperSlab';
import { whoKnowsYou } from '../engine/systems/whoKnowsYou';
import { boutStakes, boutStakesText, type BoutKind } from '../ui/boutStakes';
import { fmt, pct } from '../ui/format';
import { itemGroup } from '../ui/itemGroups';
import { chancePct } from '../ui/oddsText';
import { duelSide, powerTone, type Side } from '../ui/powerTone';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const TOLD = 'Every bout here is told, not played by hand: you choose it, it is over at once, and you read how it went.';
const stones = (n: number): string => `${amount(n)} spirit ${n === 1 ? 'stone' : 'stones'}`;
const days = (n: number): string => `${n} ${n === 1 ? 'day' : 'days'}`;
const upper1 = (t: string): string => t.replace(/^./, (c) => c.toUpperCase());
const back = (id = 'home'): Button => button(id, 'Back');
/** A page's number, or any other whole number, out of a button's id. */
const whole = (t: string | undefined): number => (/^\d{1,4}$/.test(t ?? '') ? Number(t) : 0);
const today = (s: GameState): number => Math.floor(s.time.worldSec / DAY_REAL_SEC);

/** The part of a long list on this page, and the way to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string): { rows: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(n, last);
  return { rows: all.slice(at * LONG, (at + 1) * LONG), more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

/** Press something of the website's: what it gave back, and what the Chronicle wrote of it. */
function hear<T>(g: Game, press: () => T): { r: T; told: string } {
  const got: T[] = [];
  const told = chronicled(g, () => void got.push(press()));
  return { r: got[0], told };
}

/** Somebody who still walks the road and has their name on the stele. The engine would still fight one the story has ended. */
const rivalOf = (s: GameState, id: string): RivalDef | undefined => livingRivals(s).find((r) => r.id === id && !!s.rivals[id]);
const nameOf = (id: string): string => (Object.hasOwn(RIVAL_BY_ID, id) ? RIVAL_BY_ID[id].name : 'Somebody');
const isStake = (t: string): t is StakeKind => Object.hasOwn(STAKE_BY_ID, t);
/** Why they cannot challenge this rival for this now, or empty: the mask first, as the press itself asks. */
const stops = (s: GameState, id: string, stake: StakeKind): string => maskShut(s, 'stage') ?? duelBlocker(s, id, stake) ?? '';

export function fightHome(g: Game): Page {
  const s = g.state;
  const page: Page = { title: 'The martial stage', sub: '', text: [], notes: [], buttons: [] };
  if (!isUnlocked(s, 'martial')) {
    // The first thing in the way: the page itself, or one that has to open before it.
    const first = [...(UNLOCK_BY_KEY.martial.needs ?? []), 'martial'].find((k) => !isUnlocked(s, k)) ?? 'martial';
    page.notes.push(`${UNLOCK_BY_KEY[first].requirement} before the martial stage is open to you.`);
    return page;
  }
  const board = stele(s);
  const rank = playerRank(s);
  const tier = steleTier(rank);
  const purse = stelePurse(s);
  const masked = maskShut(s, 'stage');
  const pending = s.stele.pending;
  const open = trialsOpen(s);
  page.sub = `Place ${rank} of ${board.length} on the stele. ${tier.name}`;
  page.text.push(TOLD);
  page.notes.push(...(masked ? [masked] : []), purse > 0 ? `Your place pays ${stones(purse)} a month.` : 'Your place pays nothing yet.');
  page.buttons.push(
    ...(pending ? [button('pending', `Answer ${nameOf(pending.rivalId)}’s challenge`, STAKE_BY_ID[pending.stake].name)] : []),
    button(`slab:${slabPageOf(s, 'you')}`, 'The stele and your rivals', rank > 1 ? `${board[rank - 2].name} stands just above you` : 'Your name is the first'),
    button('trials', 'Tournaments and trials', open ? `${open} open to you now` : ''),
    // The Upper Slab is shown once it is open, or when it is the next thing to open.
    ...(upperSlabOpen(s) ? [button('upper', 'The Upper Slab', `Place ${upperPlace(s)} of ${upperNames(s).length + 1}`)] : arenaOpen(s) ? [button('upper', 'The Upper Slab', upperBlocker(s, '') ?? '', false)] : []),
    button('bets', 'Wagers on the rivals’ bouts', s.stele.bet ? 'Your stake stands' : ''),
    button('rules', 'How a bout is fought'),
  );
  return page;
}

export function fightPress(g: Game, id: string): Came {
  const s = g.state;
  if (!isUnlocked(s, 'martial')) return came({ page: fightHome(g) });
  const parts = id.split(':');
  const [verb, a = '', b = '', c = ''] = parts;
  /** What is left of the id from here on: an item's own colons are its own. */
  const from = (n: number): string => parts.slice(n).join(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });

  if (verb === 'slab') return show(slabPage(g, whole(a)));
  if (verb === 'rival') return show(rivalPage(g, a));
  if (verb === 'weigh') return show(weighPage(g, a));
  if (verb === 'ask') return show(askPage(g, a, b));
  if (verb === 'fight') return fight(g, a, b, c);
  if (verb === 'all') return show(allPage(g));
  if (verb === 'askAll') return show(askAllPage(g, a));
  if (verb === 'fightAll') return fightAll(g, a, b);
  if (verb === 'gifts') return show(giftsPage(g, a, b, whole(c)));
  if (verb === 'gift') return show(giftPage(g, a, from(2)));
  if (verb === 'give') return give(g, a, from(2));

  if (verb === 'pending') return show(pendingPage(g));
  if (verb === 'reply') return show(replyPage(g, a));
  if (verb === 'answer') return answer(g, a, from(2));
  if (verb === 'rules') return show(rulesPage(g));
  if (verb === 'always' && (a === 'on' || a === 'off')) {
    if ((s.standing[steleKey] === 'accept') !== (a === 'on')) g.setStanding(steleKey, a === 'on' ? 'accept' : null);
    return show(rulesPage(g));
  }

  if (verb === 'upper') return show(upperPage(g));
  if (verb === 'names') return show(namesPage(g, whole(a)));
  if (verb === 'name') return show(namePage(g, a));
  if (verb === 'climb') return climb(g, a, b);

  if (verb === 'trials') return show(trialsPage(g));
  if (verb === 'open') return show(openPage(g));
  if (verb === 'field') return show(fieldPage(g));
  if (verb === 'enter') return enterOpen(g);
  if (verb === 'arena') return show(arenaPage(g));
  if (verb === 'trial') return show(trialPage(g, a));
  if (verb === 'ring') return ring(g, a, b);
  if (verb === 'proving') return show(provingPage(g, whole(a)));
  if (verb === 'elite') return show(elitePage(g, a));
  if (verb === 'face') return face(g, a);
  if (verb === 'faceAll') return faceAll(g, a);
  if (verb === 'war') return show(warPage(g));
  if (verb === 'battle') return battle(g, a);

  if (verb === 'bets') return show(betsPage(g));
  if (verb === 'bout') return show(boutPage(g, a, b));
  if (verb === 'back') return show(backPage(g, a, b, c));
  if (verb === 'bet') return bet(g, a, b, c, from(4));
  if (verb === 'unbet') {
    const on = s.stele.bet;
    // It names the stake it was offered for: that round may be fought, and another stake put down since.
    if (!on || a !== `${on.a}|${on.b}|${on.on}` || !g.withdrawBet()) return show(betsPage(g));
    return show(betsPage(g), `Your ${stones(on.stones)} are back with you.`);
  }
  return show(fightHome(g));
}

// ---- What stands between two fighters

/** The stakes of a bout in one line, from the website's own words. */
function stakesLine(s: GameState, kind: BoutKind, rivalId = '', answering = false): string {
  const entry = rivalId ? stele(s).find((e) => e.id === rivalId) : undefined;
  return boutStakesText(boutStakes({
    kind, answering, who: entry?.name, myRank: playerRank(s), theirRank: entry?.rank, wager: kind === 'stones' ? wagerAgainst(s, rivalId) : undefined,
    rounds: kind === 'ward' ? WARD_ROUNDS : GAUNTLET_ROUNDS, perRound: roundPay(s), floor: openPrize(s, 0), top: openPrize(s, 3),
  }));
}
const kindOf = (stake: StakeKind): BoutKind => (stake === 'nothing' ? 'friendly' : stake);

/** Their power against yours, the odds, and the two things that weigh most. */
function matchup(g: Game, them: DuelStats, odds?: number): string[] {
  const me = playerDuelStats(g);
  const m = powerAgainst(me, them);
  const notes = matchupNotes(me, them).slice(0, 2);
  return [
    `In this fight your power is ${amount(m.mine)} against ${amount(m.theirs)}${odds === undefined ? '' : `. You would win ${chancePct(odds)} of such bouts`}.`,
    ...(notes.length ? [`${upper1(notes.join('; '))}.`] : []),
  ];
}

/** A bout from its own record: how long it was, and the hardest blow of each. */
function toldBout(blows: DuelBlow[], them: string): string[] {
  if (!blows.length) return [];
  const best = (by: DuelBlow['by']) => Math.max(0, ...blows.filter((x) => x.by === by).map((x) => x.dmg));
  const end = blows[blows.length - 1];
  return [
    `It took ${blows.length} blows in ${Math.max(1, Math.round(end.t))} seconds. Your hardest landed for ${amount(best('you'))}, ${them}’s for ${amount(best('them'))}.`,
    `At the end you had ${Math.round(end.youPct * 100)}% of your vitality left, and they ${Math.round(end.themPct * 100)}%.`,
  ];
}

const resultPage = (won: boolean, them: string, text: string, blows: DuelBlow[], buttons: Button[]): Page => ({
  title: won ? 'You win' : `${them} wins`, sub: `Your bout with ${them}`, text: [plain(text)], notes: toldBout(blows, them), buttons,
});
/** The Chronicle's lines but the one of the bout itself, which the page tells. */
const besides = (told: string, them: string): string => told.split('\n').filter((l) => !l.startsWith(`You defeat ${them}`) && !l.startsWith(`${them} defeats you`) && !(l.startsWith(them) && l.includes('defeats you'))).join('\n');
const moved = (before: number, after: number): string => (after < before ? ` You rise to ${after}.` : after > before ? ` You fall to ${after}.` : '');

function rulesPage(g: Game): Page {
  const s = g.state;
  const on = s.standing[steleKey] === 'accept';
  const pending = s.stele.pending;
  return {
    title: 'How a bout is fought', sub: '',
    text: [
      TOLD,
      `It is a sparring bout, not a hunt. Whoever falls below ${pct(DUEL_CONCEDE_AT)} of their vitality first concedes; after ${DUEL_MAX_SEC} seconds, whoever has more left wins.`,
      `Elements, critical blows and realm all count. Form on the day moves each side’s blows up to ${pct(DUEL_FORM_SWING)} either way, and yours leans with your luck.`,
    ],
    notes: [
      `You have answered ${s.stele.answered} challenges and refused ${s.stele.refused}.`,
      'A life-and-death challenge always waits for you to answer it.',
      ...(!on && pending && pending.stake !== 'setback' ? [`Accepting every challenge would answer ${nameOf(pending.rivalId)}’s as well.`] : []),
    ],
    buttons: [on ? button('always:off', 'Ask me about every challenge again', 'Those not to the death are accepted without asking you now') : button('always:on', 'Always accept challenges that are not to the death', 'They are fought without asking you, for stones too'), back()],
  };
}

// ---- The stele and the rivals on it

const rivalsOn = (s: GameState) => stele(s).filter((e) => !e.isPlayer);
/** The page of the stele somebody is on; for the player, the page of the name just above theirs. */
function slabPageOf(s: GameState, id: string): number {
  const rivals = rivalsOn(s);
  const at = id === 'you' ? Math.min(rivals.length - 1, Math.max(0, playerRank(s) - 2)) : rivals.findIndex((e) => e.id === id);
  return Math.floor(Math.max(0, at) / LONG);
}
/** The rivals who would take the field for this stake now. */
const ready = (s: GameState, stake: StakeKind): string[] => (maskShut(s, 'stage') ? [] : rivalsOn(s).filter((e) => !duelBlocker(s, e.id, stake)).map((e) => e.id));

function slabPage(g: Game, n: number): Page {
  const s = g.state;
  const me = playerDuelStats(g);
  const { rows, more } = turn(rivalsOn(s), n, (p) => `slab:${p}`);
  const many = ready(s, 'nothing').length;
  const rank = playerRank(s);
  return {
    title: 'The stele', sub: `You stand at ${rank}, ${steleTier(rank).name}`, text: [], notes: ['Win and you take the place of whoever stood above you. Lose to somebody below you and they take yours.'],
    buttons: [
      ...rows.map((e) => {
        const p = powerAgainst(me, rivalStats(s, RIVAL_BY_ID[e.id]));
        const wait = duelCooldown(s, e.id);
        return button(`rival:${e.id}`, `${e.rank}. ${e.name}`, `${realmStageName(e.realm, e.stage)}. ${upper1(powerTone(p.theirs, p.mine).word)}${wait ? `. Ready in ${days(wait)}` : ''}`);
      }),
      ...more,
      ...(many > 1 ? [button('all', 'Challenge them all, weakest first', `${many} would take the field`)] : []),
      back(),
    ],
  };
}

function rivalPage(g: Game, id: string): Page {
  const s = g.state;
  const r = rivalOf(s, id);
  if (!r) return slabPage(g, slabPageOf(s, 'you'));
  const rec = s.rivals[id];
  const c = rivalCultivation(s, r);
  const entry = stele(s).find((e) => e.id === id);
  const why = stops(s, id, 'nothing');
  const grudge = grudgeMult(s, id);
  const feels = s.companions.partner === id ? 'Your Dao companion' : relationLabel(rec.relation).name;
  const stake = (kind: StakeKind): Button => {
    const no = stops(s, id, kind);
    const def = STAKE_BY_ID[kind];
    const terms = [...(kind === 'stones' ? [`${stones(wagerAgainst(s, id))} each`] : []), ...(def.karma ? [`${def.karma} karma`] : [])].join(', ');
    return button(`ask:${id}:${kind}`, `Challenge them: ${def.name.toLowerCase()}`, no || terms, !no);
  };
  const gift = giftOnStage(s, id) ? giftCheck(s, id, wallClock()) : null;
  return {
    title: r.name, sub: `${upper1(r.title)}. Place ${entry?.rank ?? '?'} on the stele`, text: [plain(r.personality)],
    notes: [
      `${realmStageName(c.realm, c.stage)}. ${SECT_BY_ID[r.sect]?.name ?? 'No sect'}, ${PATHS[r.path].name}.`,
      `${feels}, ${rec.relation > 0 ? '+' : ''}${rec.relation}. Your duels: ${rec.wins} won, ${rec.losses} lost.`,
      ...matchup(g, rivalStats(s, r), duelOdds(g, id, 80)),
      ...(surging(s, id) ? ['Out of seclusion, a step past you.'] : []),
      ...(grudge > 1 ? [`Trained for the rematch: ${pct(grudge - 1)} stronger since you last beat them.`] : []),
      ...(why ? [why] : []),
    ],
    buttons: [
      ...(why ? [] : STAKES.map((x) => stake(x.id))),
      ...(gift ? [button(`gifts:${id}`, isPeaceOffering(s, id) ? 'Send a peace offering' : 'Send a gift', gift.ok ? 'Once a day' : (gift.reason ?? ''), gift.ok)] : []),
      button(`weigh:${id}`, 'Weigh yourself against them'),
      back(`slab:${slabPageOf(s, id)}`),
    ],
  };
}

/** Their numbers beside yours. */
function weighPage(g: Game, id: string): Page {
  const s = g.state;
  const r = rivalOf(s, id);
  if (!r) return rivalPage(g, id);
  const mine = duelSide(playerDuelStats(g));
  const theirs = duelSide(rivalStats(s, r));
  const row = (label: string, of: (x: Side) => string): string => `${label}: ${of(mine)}, and theirs ${of(theirs)}`;
  return {
    title: r.name, sub: 'Your numbers, and theirs',
    text: [
      row('Vitality', (x) => fmt(x.maxHp)), row('Attack', (x) => fmt(x.attack)), row('Defence', (x) => fmt(x.defense)), row('Strikes every', (x) => `${x.attackIntervalSec.toFixed(2)}s`),
      row('Critical chance', (x) => `${Math.round(x.critChance)}%`), row('Accuracy', (x) => fmt(x.accuracy)), row('Evasion', (x) => fmt(x.evasion)),
    ],
    notes: [], buttons: [back(`rival:${id}`)],
  };
}

/** What a stake asks besides what it wins and loses: karma, and what those close to them would think. */
function priceNotes(s: GameState, stake: StakeKind, each = false): string[] {
  const { karma } = STAKE_BY_ID[stake];
  const outlook = stake === 'setback' ? deedOutlookLine(s, 'ruthless') : null;
  return [...(karma ? [`Asking for it costs you ${Math.abs(karma)} karma${each ? ' each time' : ''}, won or lost.`] : []), ...(outlook ? [plain(outlook)] : [])];
}
/** The wager as it was on the page: a rival's purse fills again by the day. */
const terms = (s: GameState, id: string, stake: StakeKind): string => (stake === 'stones' ? String(wagerAgainst(s, id)) : '0');

function askPage(g: Game, id: string, stake: string): Page {
  const s = g.state;
  const r = rivalOf(s, id);
  if (!r || !isStake(stake) || stops(s, id, stake)) return rivalPage(g, id);
  return {
    title: `Challenge ${r.name}`, sub: STAKE_BY_ID[stake].name, text: [plain(STAKE_BY_ID[stake].description), stakesLine(s, kindOf(stake), id)],
    notes: [...priceNotes(s, stake), `Won or lost, they will not take the field against you again for ${days(DUEL_COOLDOWN_DAYS)}.`],
    buttons: [button(`fight:${id}:${stake}:${terms(s, id, stake)}`, 'Step onto the field', 'The bout is told, not played'), back(`rival:${id}`)],
  };
}

function fight(g: Game, id: string, stake: string, mark: string): Came {
  const s = g.state;
  const r = rivalOf(s, id);
  if (!r || !isStake(stake) || mark !== terms(s, id, stake) || stops(s, id, stake)) return came({ page: askPage(g, id, stake) });
  const { r: d, told } = hear(g, () => g.challengeRival(id, stake));
  if (!d) return came({ toast: told, page: rivalPage(g, id) });
  return came({ toast: besides(told, r.name), page: resultPage(d.won, r.name, `${d.text}${moved(d.rankBefore, d.rankAfter)}`, d.blows, [button(`rival:${id}`, `Back to ${r.name}`), button(`slab:${slabPageOf(s, 'you')}`, 'The stele')]) });
}

function allPage(g: Game): Page {
  const s = g.state;
  return {
    title: 'Challenge them all', sub: 'Weakest first', text: ['You fight every rival who will take the field, from the foot of the stele up, and stop at your first loss.'], notes: [],
    buttons: [
      ...STAKES.map((x) => {
        const n = ready(s, x.id).length;
        return button(`askAll:${x.id}`, x.name, n ? `${n} would take the field${x.karma ? `. ${x.karma} karma each` : ''}` : 'Nobody would take the field now', n > 0);
      }),
      back(`slab:${slabPageOf(s, 'you')}`),
    ],
  };
}

function askAllPage(g: Game, stake: string): Page {
  const s = g.state;
  const n = isStake(stake) ? ready(s, stake).length : 0;
  if (!isStake(stake) || !n) return allPage(g);
  return {
    title: `Challenge ${n} ${n === 1 ? 'rival' : 'rivals'}`, sub: STAKE_BY_ID[stake].name, text: [`Challenge ${n}, weakest first, stopping at the first loss?`, plain(STAKE_BY_ID[stake].description)],
    notes: [...priceNotes(s, stake, true), `None of those you fight will take the field against you again for ${days(DUEL_COOLDOWN_DAYS)}.`],
    buttons: [button(`fightAll:${stake}:${n}`, 'Step onto the field', 'The bouts are told, not played'), back('all')],
  };
}

function fightAll(g: Game, stake: string, count: string): Came {
  const s = g.state;
  if (!isStake(stake) || !ready(s, stake).length || count !== String(ready(s, stake).length)) return came({ page: askAllPage(g, stake) });
  const { r } = hear(g, () => g.challengeAllRivals(stake));
  if (!r?.last) return came({ page: allPage(g) });
  const lost = r.lostTo ? nameOf(r.lostTo) : '';
  const last = lost || nameOf(r.won[r.won.length - 1]);
  return came({
    page: {
      title: lost ? `${lost} stops you` : 'Nobody beat you', sub: `${r.won.length} won`,
      text: [...(r.won.length ? [`You beat ${r.won.map(nameOf).join(', ')}.`] : []), `The last bout, with ${last}: ${plain(r.last.text)}`],
      notes: [...toldBout(r.last.blows, last), `You stand at ${r.rankAfter} on the stele${r.rankAfter === r.rankBefore ? ', as before' : `, and stood at ${r.rankBefore}`}.`, ...(r.skipped ? [`${r.skipped} could not be challenged.`] : [])],
      buttons: [button(`slab:${slabPageOf(s, 'you')}`, 'The stele'), back()],
    },
  });
}

// ---- A gift sent from the stage

const TASTES: Record<GiftTaste, string> = { loved: 'They love these', liked: 'They like these', neutral: '', disliked: 'They dislike these' };
const TASTE_ORDER = Object.keys(TASTES) as GiftTaste[];
/** What could be given to them, of one kind or of every kind: what they love first once their tastes are known, then by name. */
function gifts(s: GameState, id: string, kind = ''): string[] {
  const known = affinity(s, id) >= TASTES_REVEALED_AT;
  const rank = (item: string) => (known ? TASTE_ORDER.indexOf(giftTaste(COMPANION_BY_ID[id], item)) : 0);
  return Object.keys(s.bank).filter((x) => Object.hasOwn(ITEMS, x) && giftableQty(s, x) > 0 && (!kind || itemGroup(x) === kind)).sort((a, b) => rank(a) - rank(b) || compareItems(a, b));
}
const mayGive = (s: GameState, id: string): boolean => !!rivalOf(s, id) && giftOnStage(s, id) && giftCheck(s, id, wallClock()).ok;

function giftsPage(g: Game, id: string, kind: string, n: number): Page {
  const s = g.state;
  if (!mayGive(s, id)) return rivalPage(g, id);
  const all = gifts(s, id, kind);
  const page: Page = { title: `A gift for ${nameOf(id)}`, sub: kind, text: all.length ? [] : ['You hold nothing of that kind to give.'], notes: [], buttons: [] };
  const kinds = [...new Set(gifts(s, id).map(itemGroup))];
  if (!kind && all.length > LONG) {
    page.buttons.push(...kinds.map((k) => button(`gifts:${id}:${k}:0`, `${k} (${gifts(s, id, k).length})`)), back(`rival:${id}`));
    return page;
  }
  const known = affinity(s, id) >= TASTES_REVEALED_AT;
  const { rows, more } = turn(all, n, (p) => `gifts:${id}:${kind}:${p}`);
  page.buttons.push(...rows.map((x) => button(`gift:${id}:${x}`, `${itemName(x)} ×${amount(natalSpares(s, x))}`, known ? TASTES[giftTaste(COMPANION_BY_ID[id], x)] : '')), ...more, back(kind ? `gifts:${id}` : `rival:${id}`));
  return page;
}

function giftPage(g: Game, id: string, item: string): Page {
  const s = g.state;
  if (!mayGive(s, id) || !gifts(s, id).includes(item)) return giftsPage(g, id, '', 0);
  return {
    title: itemName(item), sub: `A gift for ${nameOf(id)}`, text: [plain(ITEMS[item].description)],
    notes: [`You hold ${amount(natalSpares(s, item))} to give. One leaves your ring.`, 'They take one gift a day, and it warms them a little unless they dislike it.'],
    buttons: [button(`give:${id}:${item}`, 'Send it'), button(`gifts:${id}`, 'Something else'), back(`rival:${id}`)],
  };
}

function give(g: Game, id: string, item: string): Came {
  if (!mayGive(g.state, id) || !gifts(g.state, id).includes(item)) return came({ page: giftsPage(g, id, '', 0) });
  const { told } = hear(g, () => g.giveCompanionGift(id, item));
  return came({ toast: told, page: rivalPage(g, id) });
}

// ---- A challenge against your name

const HOW: ChallengeAnswer[] = ['accept', 'friendly', 'refuse'];
type Pending = NonNullable<GameState['stele']['pending']>;
/** The challenge a button was made for. */
const cut = (p: Pending): string => `${p.rivalId}:${p.atDay}:${p.stake}`;
/** Whether the stones they named could not change hands now: the engine then fights it as a friendly bout. */
const stonesOff = (s: GameState, p: Pending): string => (p.stake === 'stones' ? (duelBlocker(s, p.rivalId, 'stones', true) ?? '') : '');
const answerStakes = (s: GameState, p: Pending, how: ChallengeAnswer): string => stakesLine(s, how === 'friendly' || stonesOff(s, p) ? 'friendly' : kindOf(p.stake), p.rivalId, true);

function pendingPage(g: Game): Page {
  const s = g.state;
  const p = s.stele.pending;
  if (!p) return fightHome(g);
  const who = nameOf(p.rivalId);
  const lethal = p.stake === 'setback';
  const off = stonesOff(s, p);
  const rival = rivalOf(s, p.rivalId);
  return {
    title: `${who} challenges you`, sub: STAKE_BY_ID[p.stake].name,
    text: [
      lethal ? 'No quarter, and the loser is broken badly enough that their cultivation is set back.' : plain(STAKE_BY_ID[p.stake].description),
      answerStakes(s, p, 'accept'),
      ...(lethal ? ['Or defend your place in a friendly bout: the same fight for your rank, and nobody is broken.'] : []),
    ],
    notes: [
      ...(off ? [`The stones cannot change hands now, so it would be a friendly bout. ${off}`] : []),
      ...(rival ? matchup(g, rivalStats(s, rival), duelOdds(g, rival.id, 80)) : []),
      ...(rival && surging(s, rival.id) ? [`They have come out of seclusion a step past you, and stay there for ${days(SURGE_DAYS)}. Beat them and they fall back behind you.`] : []),
      ...(s.renown?.mask ? [whoKnowsYou(s, p.rivalId).person ?? ''].filter(Boolean) : []),
    ].map(plain),
    buttons: [
      ...(lethal ? [button('reply:friendly', 'Defend your place in a friendly bout'), button('reply:accept', 'Accept life and death')] : [button('reply:accept', 'Answer the challenge')]),
      button('reply:refuse', 'Let it stand'),
      back(),
    ],
  };
}

/** Why an answer is not one of those on the page: a friendly bout is offered only in the place of life and death. */
const offered = (p: Pending, how: string): how is ChallengeAnswer => HOW.some((x) => x === how) && (how !== 'friendly' || p.stake === 'setback');

function replyPage(g: Game, how: string): Page {
  const s = g.state;
  const p = s.stele.pending;
  if (!p || !offered(p, how)) return pendingPage(g);
  const who = nameOf(p.rivalId);
  const outlook = deedOutlookLine(s, how === 'refuse' ? 'yield' : how === 'friendly' ? 'spare' : 'stand');
  const notes = outlook ? [plain(outlook)] : [];
  if (how === 'refuse') {
    const c = refusalCost(s);
    return {
      title: 'Let it stand', sub: '', text: [`Let it stand unanswered? ${who} takes your place by default, and people will talk.`],
      notes: [...(c ? [`${c.rankAfter !== c.rankNow ? `You fall from ${c.rankNow} to ${c.rankAfter}` : 'Your place stays'}, and lose ${Math.abs(c.relation)} favour with them and ${Math.abs(c.karma)} karma.`] : []), ...notes],
      buttons: [button('pending', 'Think again'), button(`answer:refuse:${cut(p)}`, 'Let it stand')],
    };
  }
  return {
    title: how === 'friendly' ? 'A friendly bout' : `Answer ${who}`, sub: STAKE_BY_ID[how === 'friendly' ? 'nothing' : p.stake].name, text: [answerStakes(s, p, how)], notes,
    buttons: [button(`answer:${how}:${cut(p)}`, 'Step onto the field', 'The bout is told, not played'), button('pending', 'Think again')],
  };
}

function answer(g: Game, how: string, mark: string): Came {
  const s = g.state;
  const p = s.stele.pending;
  if (!p || !offered(p, how) || mark !== cut(p)) return came({ page: pendingPage(g) });
  const who = nameOf(p.rivalId);
  const before = playerRank(s);
  const { r, told } = hear(g, () => g.answerSteleChallenge(how));
  if (!r || typeof r === 'string') return came({ toast: r ?? told, page: fightHome(g) });
  return came({ toast: besides(told, who), page: resultPage(r.won, who, `${r.text}${moved(before, r.rankAfter)}`, r.blows, [button(`slab:${slabPageOf(s, 'you')}`, 'The stele'), back()]) });
}

// ---- The Upper Slab

function upperPage(g: Game): Page {
  const s = g.state;
  if (!upperSlabOpen(s)) return fightHome(g);
  const names = upperNames(s);
  const tier = upperTier(upperPlace(s));
  const left = UPPER_CHALLENGES_PER_DAY - (s.upperSlab.day === today(s) ? s.upperSlab.fought.length : 0);
  return {
    title: 'The Upper Slab', sub: `Place ${upperPlace(s)} of ${names.length + 1}, ${tier.name}`, text: [`Any of the ${UPPER_REACH} names just above yours can be challenged. Win, and their place is yours. Lose, and yours stays where it was.`],
    notes: [`Your place pays ${stones(upperPurse(s))} a month.`, `${left} ${left === 1 ? 'challenge' : 'challenges'} left today.`, `Every ${UPPER_DEFEND_DAYS} days the name below comes up for your place.`],
    buttons: [
      ...upperTargets(s).map((d) => {
        const no = upperBlocker(s, d.id);
        return button(`name:${d.id}`, `${names.indexOf(d) + 1}. ${d.name}`, no ?? `${upperRealmOf(s, d)}, ${PATHS[d.path].name}`, !no);
      }),
      button(`names:${Math.floor(Math.min(names.length - 1, s.upperSlab.place) / LONG)}`, 'Read the whole slab'),
      back(),
    ],
  };
}

function namesPage(g: Game, n: number): Page {
  const s = g.state;
  if (!upperSlabOpen(s)) return fightHome(g);
  const names = upperNames(s);
  const lines = names.map((d, i) => `${i + 1 + Number(i >= s.upperSlab.place)}. ${d.name}, ${d.epithet}. ${upperRealmOf(s, d)}`);
  lines.splice(s.upperSlab.place, 0, `${upperPlace(s)}. ${s.player.name}. Your name`);
  const { rows, more } = turn(lines, n, (p) => `names:${p}`);
  return { title: 'The Upper Slab', sub: 'Every name on it', text: rows, notes: [], buttons: [...more, back('upper')] };
}

function namePage(g: Game, id: string): Page {
  const s = g.state;
  if (!Object.hasOwn(UPPER_NAME_BY_ID, id) || upperBlocker(s, id)) return upperPage(g);
  const d = UPPER_NAME_BY_ID[id];
  const place = upperNames(s).indexOf(d) + 1;
  return {
    title: d.name, sub: `${upper1(d.epithet)}. Place ${place}`, text: [`Challenge ${d.name} for place ${place}? Win and it is yours. Lose, and nothing is taken.`],
    notes: [`${upperRealmOf(s, d)}, ${PATHS[d.path].name}.`, ...matchup(g, upperStats(s, d), upperOdds(g, id)), 'Each name can be fought once a day.'],
    buttons: [button(`climb:${id}:${s.upperSlab.place}`, 'Step onto the field', 'The bout is told, not played'), back('upper')],
  };
}

function climb(g: Game, id: string, place: string): Came {
  const s = g.state;
  if (!Object.hasOwn(UPPER_NAME_BY_ID, id) || upperBlocker(s, id) || place !== String(s.upperSlab.place)) return came({ page: namePage(g, id) });
  const { name } = UPPER_NAME_BY_ID[id];
  const { r, told } = hear(g, () => g.challengeUpper(id));
  if (!r) return came({ toast: told, page: upperPage(g) });
  return came({ toast: besides(told, name), page: resultPage(r.won, name, r.text, r.blows, [button('upper', 'The Upper Slab'), back()]) });
}

// ---- Tournaments and trials

const TRIALS: { id: ArenaTrial; name: string }[] = [{ id: 'gauntlet', name: 'The Gauntlet' }, { id: 'ward', name: 'The Ward' }];
const openStops = (s: GameState): string => maskShut(s, 'stage') ?? openTournamentBlocker(s, wallClock()) ?? '';
/** The elites stand on the website's Combat page, so they open with it. */
const elites = (s: GameState): number[] => (isUnlocked(s, 'combat') ? Array.from({ length: Math.min(CHALLENGE_REALMS, s.player.realm + 1) }, (_, r) => r).filter((r) => eliteSource(r)).reverse() : []);
const provingReady = (s: GameState): number => (elites(s).length ? readyChallenges(s).length : 0);
const warLeft = (s: GameState): number => (enemySect(s, wallClock()) ? battlesLeft(s, wallClock()) : 0);
const arenaLeft = (s: GameState): number => TRIALS.filter((t) => !arenaBlocker(s, t.id)).length;
/** How many of the four would take them now. */
const trialsOpen = (s: GameState): number => [!openStops(s), arenaLeft(s) > 0, provingReady(s) > 0, warLeft(s) > 0].filter(Boolean).length;

function trialsPage(g: Game): Page {
  const s = g.state;
  // Below its realm the tournament is the next to open; the Arena is shown only once the tournament is.
  const reached = s.player.realm >= OPEN_TOURNAMENT_REALM;
  const no = openStops(s);
  const n = provingReady(s);
  const enemy = enemySect(s, wallClock());
  return {
    title: 'Tournaments and trials', sub: '', text: [], notes: currentSect(s) ? ['Your sect’s own tournaments are at its hall: ask one of its elders.'] : [],
    buttons: [
      button('open', 'The Open Tournament', no || 'Once a week, eight fighters', reached),
      ...(reached ? [button('arena', 'The Arena', arenaOpen(s) ? (arenaLeft(s) ? `${arenaLeft(s)} of ${TRIALS.length} trials left today` : 'Both tried today') : (arenaBlocker(s, 'gauntlet') ?? ''), arenaOpen(s))] : []),
      ...(elites(s).length ? [button('proving:0', 'The Proving Grounds', n ? `${n} ready today` : 'All faced today')] : []),
      ...(enemy ? [button('war', 'Your sect’s war', warLeft(s) ? `${warLeft(s)} of ${WAR_BATTLES_PER_DAY} battles left today` : 'Today’s battles are fought')] : []),
      back(),
    ],
  };
}

function openPage(g: Game): Page {
  const s = g.state;
  const no = openStops(s);
  return {
    title: 'The Open Tournament', sub: 'Once a week', text: ['Eight fight on the sand: you, and the seven rivals nearest your strength. Win three bouts and it is yours. You fight until you lose or win it.', stakesLine(s, 'open')],
    notes: [
      `It pays ${['the quarter-final', 'the semi-final', 'the final', 'the champion'].map((t, i) => `${amount(openPrize(s, i))} ${i < 2 ? `for going out in ${t}` : i === 2 ? 'to the other finalist' : `to ${t}`}`).join(', ')}, in spirit stones.`,
      ...(no ? [no] : []),
    ],
    buttons: [...(no ? [] : [button('enter', 'Step onto the sand', 'The bouts are told, not played')]), button('field', 'Who would fight in it'), back('trials')],
  };
}

function fieldPage(g: Game): Page {
  const s = g.state;
  const line = (id: string): string => {
    const c = rivalCultivation(s, RIVAL_BY_ID[id]);
    return `${nameOf(id)}, ${realmStageName(c.realm, c.stage)}`;
  };
  return { title: 'This week’s field', sub: 'The Open Tournament', text: openEntrants(s).map(line), notes: [], buttons: [back('open')] };
}

function enterOpen(g: Game): Came {
  if (openStops(g.state)) return came({ page: openPage(g) });
  const { r, told } = hear(g, () => g.enterOpenTournament());
  return r ? came({ toast: told.split('\n').filter((l) => !/Open Tournament/.test(l)).join('\n'), page: openReport(r) }) : came({ toast: told, page: openPage(g) });
}

const openReport = (r: OpenTournamentReport): Page => ({
  title: r.winner === 'you' ? 'Champion' : `${nameOf(r.winner)} takes it`, sub: 'The Open Tournament',
  text: r.rounds.map((b, i) => `${OPEN_ROUND_NAMES[i]}: ${b.won ? 'you beat' : 'you lose to'} ${nameOf(b.rivalId)} in ${Math.round(b.seconds)} seconds, you at ${pct(b.playerHpPct)} vitality and they at ${pct(b.rivalHpPct)}.`),
  notes: [`You are paid ${stones(r.stones)}.`], buttons: [button('trials', 'Tournaments and trials'), back()],
});

const roundPay = (s: GameState): number => Math.round(ARENA_PURSE_PER_ROUND * ARENA_REALM_PRICE ** s.player.realm);

function arenaPage(g: Game): Page {
  const s = g.state;
  if (!arenaOpen(s)) return trialsPage(g);
  return {
    title: 'The Arena', sub: '', text: ['Two trials, each tried once a day. It pays for each round won, never for a loss.'],
    notes: [`Each round won pays ${stones(roundPay(s))}.`, `Your best Gauntlet: ${s.arena?.best ?? 0} of ${GAUNTLET_ROUNDS} rounds. Finished: ${s.arena?.gauntlets ?? 0} Gauntlets, ${s.arena?.wards ?? 0} Wards.`],
    buttons: [...TRIALS.map((t) => button(`trial:${t.id}`, t.name, arenaBlocker(s, t.id) ?? '', !arenaBlocker(s, t.id))), back('trials')],
  };
}

function trialPage(g: Game, id: string): Page {
  const s = g.state;
  const t = TRIALS.find((x) => x.id === id);
  if (!t || arenaBlocker(s, t.id)) return arenaPage(g);
  const ward = t.id === 'ward';
  return {
    title: t.name, sub: 'The Arena',
    text: [
      ward
        ? `Protect an outer-sect junior through ${WARD_ROUNDS} rounds. She has ${pct(WARD_HP_SHARE)} of your vitality and no armour, and the foe goes for her. If she falls, the trial ends.`
        : `Survive ${GAUNTLET_ROUNDS} rounds, one fighter after another, each a little nearer your own strength. What you lose in one bout you carry into the next, with a short breath between.`,
      stakesLine(s, t.id),
    ],
    notes: ['It is told, not played: you fight until you fall or win every round.', ...(ward ? ['Pressing is for a fighter well ahead of the Arena: she falls in most tries before that.'] : [])],
    buttons: [
      ...(ward
        ? [
            button('ring:ward:guard', 'Step in and guard her', `She takes ${pct(WARD_GUARD_TARGETED)} of the blows, and you strike at ${pct(WARD_GUARD_FORM)}`),
            button('ring:ward:press', 'Step in and press the attack', `She takes ${pct(WARD_TARGETED)} of the blows`),
          ]
        : [button('ring:gauntlet', 'Step into the ring')]),
      back('arena'),
    ],
  };
}

const FELL: Record<NonNullable<ArenaRun['fell']>, string> = { you: 'You went down.', ward: 'Your junior went down.', time: 'The bell rang on a bout you could not finish.' };

function ring(g: Game, id: string, how: string): Came {
  const t = TRIALS.find((x) => x.id === id);
  const stance: WardStance | undefined = how === 'guard' || how === 'press' ? how : undefined;
  if (!t || arenaBlocker(g.state, t.id) || (t.id === 'ward' && !stance)) return came({ page: trialPage(g, id) });
  const { r, told } = hear(g, () => g.runArena(t.id, t.id === 'ward' ? stance : undefined));
  if (!r) return came({ toast: told, page: arenaPage(g) });
  return came({
    toast: told.split('\n').filter((l) => !l.startsWith(`You came through ${t.name.replace('The', 'the')}`) && !l.startsWith(`${t.name} ended after`)).join('\n'),
    page: {
      title: r.won ? 'All rounds won' : `${r.rounds} of ${t.id === 'gauntlet' ? GAUNTLET_ROUNDS : WARD_ROUNDS} rounds`, sub: t.name, text: r.fell ? [FELL[r.fell]] : ['You came through every round.'],
      notes: [r.purse > 0 ? `You are paid ${stones(r.purse)}.` : 'No purse.'], buttons: [button('arena', 'The Arena'), back()],
    },
  });
}

// ---- The Proving Grounds

function provingPage(g: Game, n: number): Page {
  const s = g.state;
  const all = elites(s);
  if (!all.length) return trialsPage(g);
  const { rows, more } = turn(all, n, (p) => `proving:${p}`);
  const left = provingReady(s);
  return {
    title: 'The Proving Grounds', sub: left ? `${left} ready today` : 'All faced today',
    text: [`The first boss of each realm, made elite: ×${ELITE_HP} its vitality, and its blows ${pct(ELITE_ATTACK - 1)} harder. Each can be faced once a day. A loss takes nothing but the day’s try.`], notes: [],
    buttons: [
      ...(left > 1 ? [button(`faceAll:${left}`, `Face all ${left}`, 'Lowest realm first. The fights are told, not played')] : []),
      ...rows.map((r) => button(`elite:${r}`, plain(challengeName(r)), challengeBlocker(s, r) ?? (s.challenges?.[r]?.cleared ? `Cleared ${s.challenges[r].cleared} times` : 'Never cleared'))),
      ...more, back('trials'),
    ],
  };
}

/** An elite they have reached, out of a button's id. The website lists no higher; the engine's own check would let one past the last. */
const eliteOf = (s: GameState, t: string): number | null => elites(s).find((r) => String(r) === t) ?? null;

function elitePage(g: Game, id: string): Page {
  const s = g.state;
  const r = eliteOf(s, id);
  if (r === null) return provingPage(g, 0);
  const no = challengeBlocker(s, r);
  const reward = challengeReward(r);
  const first = !s.challenges?.[r]?.cleared;
  const broken = elementMultiplier(MANUALS[s.player.manual]?.element ?? null, eliteSource(r)!.element ?? null) > 1;
  return {
    title: plain(eliteSource(r)!.name), sub: `Elite of ${realmTitle(r)}`,
    text: [broken ? 'Your manual overcomes its element: its guard is broken.' : `Its guard takes ${pct(ELITE_GUARD)} off every strike. A manual whose element overcomes its own breaks the guard.`],
    notes: [
      `You would win ${chancePct(challengeOdds(g, r))} of such fights.`,
      `${first ? 'The first time you win' : 'Won again'}, it gives ${(first ? reward.first : reward.again).map((i) => `${i.qty} ${itemName(i.itemId)}`).join(', ')} and ${stones(Math.round(first ? reward.stones : reward.stones / 4))}.`,
      ...(no ? [no] : []),
    ],
    buttons: [...(no ? [] : [button(`face:${r}`, 'Face it', 'The fight is told, not played')]), back(`proving:${Math.floor(Math.max(0, elites(s).indexOf(r)) / LONG)}`)],
  };
}

function face(g: Game, id: string): Came {
  const r = eliteOf(g.state, id);
  if (r === null || challengeBlocker(g.state, r)) return came({ page: elitePage(g, id) });
  return came({ toast: hear(g, () => g.faceChallenge(r)).told, page: elitePage(g, id) });
}

function faceAll(g: Game, count: string): Came {
  if (!provingReady(g.state) || count !== String(provingReady(g.state))) return came({ page: provingPage(g, 0) });
  const { r, told } = hear(g, () => g.faceAllChallenges());
  const lines = told.split('\n').filter((l) => l.startsWith('Proving Grounds')).map((l) => l.replace('Proving Grounds: ', '')).map(upper1);
  return came({
    page: {
      title: `${r.won} of ${r.faced} overcome`, sub: 'The Proving Grounds', text: lines.slice(0, LONG), notes: lines.length > LONG ? ['The Chronicle has the rest.'] : [],
      buttons: [button('proving:0', 'The Proving Grounds'), back()],
    },
  });
}

// ---- The sect's war

function warPage(g: Game): Page {
  const s = g.state;
  const now = wallClock();
  const enemy = enemySect(s, now);
  if (!enemy) return trialsPage(g);
  const foe = nextOpponent(s, now);
  const at = WAR_BATTLES_PER_DAY - battlesLeft(s, now);
  return {
    title: 'Your sect’s war', sub: `Against the ${enemy.name}`, text: [`You fight ${WAR_BATTLES_PER_DAY} battles a day, the last against their champion. A win pays for the realm of whoever you beat.`],
    notes: [
      `Merit this week: ${amount(s.sectWar.weekMerit)} of the ${WAR_CHEST_THRESHOLD} that open the war chest. In all: ${amount(s.sectWar.totalMerit)}.`,
      ...(foe ? [`Next: the ${foe.name}, ${realmTitle(foe.stats.realm)}.`, ...matchup(g, foe.stats), `A loss still earns a little merit, and costs you ${pct(WAR_LOSS_DAMAGE_PCT)} of your vitality.`] : ['Today’s battles are fought. The front resumes tomorrow.']),
    ].map(plain),
    buttons: [...(foe ? [button(`battle:${at}`, `Fight battle ${at + 1} of ${WAR_BATTLES_PER_DAY}`, 'The bout is told, not played')] : []), back('trials')],
  };
}

function battle(g: Game, at: string): Came {
  const now = wallClock();
  if (!nextOpponent(g.state, now) || at !== String(WAR_BATTLES_PER_DAY - battlesLeft(g.state, now))) return came({ page: warPage(g) });
  const { r, told } = hear(g, () => g.fightWarBattle());
  return came({ toast: `${told}${r?.stones ? `\nYou are paid ${stones(r.stones)}.` : ''}`, page: warPage(g) });
}

// ---- Wagers on the rivals' own bouts

/** What may be put down with one press: the most the stele's keeper takes, or all they carry when that is less, and shares of it. */
const SHARES = [{ of: 1, name: 'The most you can' }, { of: 0.5, name: 'Half of that' }, { of: 0.1, name: 'A tenth of it' }];
const onCard = (s: GameState, a: string, b: string): boolean => s.stele.card.some(([x, y]) => x === a && y === b);

function betsPage(g: Game): Page {
  const s = g.state;
  const n = daysToRound(s);
  const mine = s.stele.bet;
  return {
    title: 'Wagers', sub: n > 0 ? `The next round is in ${days(n)}` : 'The next round is today', text: [`The rivals fight their neighbours on the stele. Back one fighter of one bout: win, and you are paid at the odds, less ${pct(BET_CUT)} of the winnings.`],
    notes: mine
      ? [`Your stake: ${stones(mine.stones)} on ${nameOf(mine.on)}, against ${nameOf(mine.on === mine.a ? mine.b : mine.a)}, at ${chancePct(mine.odds)} to win. It would pay ${stones(betReturn(mine.stones, mine.odds))}.`]
      : [s.stele.card.length ? 'A bout that is not fought gives your stake back.' : 'No bouts this round: too many of them are mending.'],
    buttons: [
      ...(mine ? [button(`unbet:${mine.a}|${mine.b}|${mine.on}`, 'Take your stake back')] : s.stele.card.map(([a, b]) => button(`bout:${a}:${b}`, `${nameOf(a)} against ${nameOf(b)}`, `${chancePct(boutOdds(s, a, b))} and ${chancePct(boutOdds(s, b, a))} to win`))),
      back(),
    ],
  };
}

function boutPage(g: Game, a: string, b: string): Page {
  const s = g.state;
  if (s.stele.bet || !onCard(s, a, b)) return betsPage(g);
  const row = (on: string, other: string): Button => {
    const c = rivalCultivation(s, RIVAL_BY_ID[on]);
    return button(`back:${a}:${b}:${on}`, `Back ${nameOf(on)}`, `${realmStageName(c.realm, c.stage)}. ${chancePct(boutOdds(s, on, other))} to win`);
  };
  return { title: `${nameOf(a)} against ${nameOf(b)}`, sub: 'Whom do you back?', text: [], notes: [], buttons: [row(a, b), row(b, a), back('bets')] };
}

function backPage(g: Game, a: string, b: string, on: string): Page {
  const s = g.state;
  if (s.stele.bet || !onCard(s, a, b) || (on !== a && on !== b)) return boutPage(g, a, b);
  const odds = boutOdds(s, on, on === a ? b : a);
  const most = Math.min(betLimit(s), Math.floor(s.spiritStones));
  const sums = SHARES.map((x) => ({ ...x, n: Math.floor(most * x.of) })).filter((x) => x.n >= 1);
  return {
    title: `Back ${nameOf(on)}`, sub: `Against ${nameOf(on === a ? b : a)}, ${chancePct(odds)} to win`, text: ['If they lose, your stake is gone. You can take it back until the round is fought.'],
    notes: [`You carry ${stones(Math.floor(s.spiritStones))}. At most ${amount(betLimit(s))} on one bout.`, ...(sums.length ? [] : ['You do not have the stones.'])],
    buttons: [...sums.map((x) => button(`bet:${a}:${b}:${on}:${x.n}`, `Stake ${stones(x.n)}`, `${x.name}. It would pay ${stones(betReturn(x.n, odds))}`)), back(`bout:${a}:${b}`)],
  };
}

function bet(g: Game, a: string, b: string, on: string, sum: string): Came {
  const s = g.state;
  const n = Math.floor(Number(sum));
  if (!onCard(s, a, b) || betBlocker(s, a, b, on, n)) return came({ page: backPage(g, a, b, on) });
  const { told } = hear(g, () => g.betOnBout(a, b, on, n));
  return came({ toast: told, page: betsPage(g) });
}
