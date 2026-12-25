// A sect's hall in the Steam world, opened by its head or one of its elders: what the sect asks and its entrance exam, and
// for its own disciples the missions, the next rank, the treasury and the way out. The website's Sects page
// (ui/pages/SectPage.tsx), as pages. Every rule, reward and price is the engine's (engine/systems/sect.ts).
import { compareItems, itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { ALIGNMENT_INFO, entranceRank, MISSION_REROLL_COST, MISSION_SLOTS, SECT_RANKS, type ShopEntry } from '../data/sects';
import { ELDER_BY_ID } from '../data/sectElders';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { GameState, MissionState } from '../engine/state';
import { leavingCosts, nextRankOpens } from '../engine/systems/foundationsClanSect';
import { tideContributionMult } from '../engine/systems/heavensWill';
import { itemCount } from '../engine/systems/inventory';
import { deedOutlookLine } from '../engine/systems/natures';
import {
  awaitingAcceptance, currentSect, joinRequirements, leavesWithBlessing, missionLocked, missionProgress, PERIL_FAIL_SHARE, PERIL_HOURS, PERIL_REWARD_MULT, promotionGains, promotionRequirements,
  RANK_TRIAL_SHARE, rankTrialBlocker, rankTrialJudge, rerollKeeps, sectModifierSource, shopCost, shopRank, stipendAmount, treasuryEntries,
} from '../engine/systems/sect';
import { describeModifier, duration } from '../ui/format';
import { ITEM_GROUPS, itemGroup } from '../ui/itemGroups';
import { itemStatLines } from '../ui/itemStats';
import { missionLabel } from '../ui/missionWords';
import { steps } from './doorAuction';
import { founderArt, founderButton, heirPress } from './doorFounder';
import { hallButtons, hallPress } from './doorHall';
import type { SectDoor } from './doors';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const TAKES = [1, 5, 10];
const contribution = (s: GameState): string => `You have ${amount(s.sect.contribution)} contribution, ${amount(s.sect.totalContribution)} earned in all.`;
/** The engine's words with the apostrophes of these pages. */
const said = (t: string): string => t.replaceAll("'", '’');
/** Those a single press may claim: a delivery hands things over, and is handed in by itself. */
const claimable = (s: GameState): MissionState[] => s.sect.missions.filter((m) => m.type !== 'deliver' && !awaitingAcceptance(m) && missionProgress(s, m).done);
const asked = (r: { label: string; met: boolean }): string => `${r.met ? 'Met' : 'Not met'}: ${r.label}`;
const mineIs = (s: GameState, door: SectDoor): boolean => currentSect(s)?.id === door.sect.id;

export function sectHome(g: Game, door: SectDoor, words = ''): Page {
  const s = g.state;
  const elder = ELDER_BY_ID[door.elder];
  const page: Page = { title: elder.name, sub: `${elder.title}, ${door.sect.name}`, text: words ? [words] : [], notes: [], buttons: [] };
  if (!mineIs(s, door)) {
    const other = currentSect(s);
    page.notes.push(other ? `You wear the robes of the ${other.name}.` : s.sect.left.includes(door.sect.id) ? 'You left this sect once. Its gates do not open to you again.' : 'You belong to no sect.');
    page.buttons.push(button('ask', 'Ask what the sect asks of a disciple'));
    return page;
  }
  const done = s.sect.missions.filter((m) => missionProgress(s, m).done).length;
  const promo = promotionRequirements(s);
  const art = founderArt(door.sect.id);
  page.notes.push(`${SECT_RANKS[s.sect.rank].name}. ${contribution(s)}`, `The sect pays you ${amount(stipendAmount(s))} spirit stones each month of the world.`);
  page.buttons.push(
    button('missions', 'The mission board', done ? `${done} done and waiting to be claimed` : `${s.sect.missions.length} posted`),
    button('treasury', 'The treasury', 'Exchange contribution for what the sect keeps'),
    button('rank', 'Your place in the sect', promo?.every((r) => r.met) ? `You have earned the rank of ${SECT_RANKS[s.sect.rank + 1].name}` : ''),
    ...hallButtons(g),
    // It stands on the page of their rank before that; from its realm on it is something to do.
    ...(art && (s.player.realm >= art.realm || s.supreme.owned[art.id]) ? [founderButton(g, art, 'The founder’s inheritance')] : []),
    button('leave', 'Speak of leaving'),
  );
  return page;
}

export function sectPress(g: Game, door: SectDoor, id: string): Came {
  const s = g.state;
  const [verb, ...rest] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  if (!mineIs(s, door)) {
    if (verb === 'ask') return show(askPage(g, door));
    if (verb === 'exam') return show(examPage(door));
    if (verb === 'join') {
      return pressed(() => g.joinSect(door.sect.id), () => (mineIs(s, door) ? sectHome(g, door) : askPage(g, door)));
    }
    return show(sectHome(g, door));
  }
  const hall = hallPress(g, door, id);
  if (hall) return hall;
  const heir = heirPress(g, id, (art) => art === founderArt(door.sect.id)?.id, () => button('rank', 'Back'));
  if (heir) return heir;
  const uid = Number(rest[0]);
  if (verb === 'missions') return show(boardPage(g));
  if (verb === 'mission') return show(missionPage(g, uid));
  if (verb === 'claim') return pressed(() => g.claimMission(uid), () => boardPage(g));
  if (verb === 'claimAll') return claimable(s).length ? pressed(() => g.claimFinishedMissions(), () => boardPage(g)) : show(boardPage(g));
  if (verb === 'accept') return pressed(() => g.acceptMission(uid), () => missionPage(g, uid));
  if (verb === 'giveUp') return show(giveUpPage(g, uid));
  if (verb === 'abandon') return pressed(() => g.abandonMission(uid), () => boardPage(g));
  if (verb === 'newBoard' && lostOnReroll(s).length) return show(rerollPage(g));
  if (verb === 'newBoard' || verb === 'reroll') return pressed(() => g.rerollMissions(), () => boardPage(g));
  if (verb === 'rank') return show(rankPage(g));
  if (verb === 'promote') return pressed(() => g.promoteInSect(), () => rankPage(g));
  if (verb === 'trial') return show(trialPage(g));
  if (verb === 'stand') {
    let text = '';
    const told = chronicled(g, () => (text = g.standRankTrial()?.text ?? ''));
    return show(rankPage(g), text || told);
  }
  if (verb === 'treasury') return show(rest.length ? shelfPage(g, door, rest[0], Number(rest[1]) || 0) : kindsPage(g, door));
  if (verb === 'goods') return show(goodsPage(g, door, rest[0], Number(rest[1]) || 0, rest.slice(2).join(':')));
  if (verb === 'take') {
    const item = rest.slice(3).join(':');
    return pressed(() => g.buySectItem('treasury', item, Number(rest[0])), () => goodsPage(g, door, rest[1], Number(rest[2]) || 0, item));
  }
  if (verb === 'leave') return show(leavePage(g, door));
  if (verb === 'gone') {
    return pressed(() => g.leaveSect(), () => sectHome(g, door));
  }
  return show(sectHome(g, door));
}

// ---- Joining

function askPage(g: Game, door: SectDoor): Page {
  const s = g.state;
  const { sect } = door;
  const rank = SECT_RANKS[entranceRank(s.player.root.grade)];
  const reqs = joinRequirements(s, sect);
  const ok = reqs.every((r) => r.met);
  return {
    title: sect.name, sub: `${ALIGNMENT_INFO[sect.alignment].name}. “${sect.motto}”`, text: [sect.description],
    notes: [
      `Specialty: ${sect.specialty}`,
      `Your spirit root would enter as ${rank.name}, with ${sect.modifiers.map((m) => describeModifier(m.key, m.value * rank.mult)).join(', ')}.`,
      ...(sect.missionKarma ? [`Each mission moves your karma by ${sect.missionKarma > 0 ? '+' : ''}${sect.missionKarma}. Yours is ${Math.round(s.player.karma)}.`] : []),
      ...reqs.map(asked),
    ],
    buttons: [button('exam', 'Take the entrance exam', '', ok), button('home', 'Back')],
  };
}

const examPage = (door: SectDoor): Page => ({
  title: door.sect.name, sub: '', text: [`Join the ${door.sect.name}? Leaving later is a betrayal they never forgive.`], notes: ['One sect at a time: the others’ gates stay shut while you wear these robes.'],
  buttons: [button('join', 'Take the exam'), button('ask', 'Not yet')],
});

function leavePage(g: Game, door: SectDoor): Page {
  const s = g.state;
  const blessed = leavesWithBlessing(s);
  const heard = blessed ? null : deedOutlookLine(s, 'betray');
  return {
    title: 'Leave the sect', sub: door.sect.name,
    text: [`Leave the ${door.sect.name}${blessed ? ' with its blessing' : ''}? It cannot be taken back.`, `Leaving costs ${said(leavingCosts(s).join('; '))}.`],
    notes: heard ? [said(heard)] : [], buttons: [button('home', 'Stay'), button('gone', 'Leave the sect')],
  };
}

// ---- Missions

const reward = (g: Game, m: MissionState): string => {
  const karma = currentSect(g.state)?.missionKarma ?? 0;
  return `${amount(Math.round(m.contribution * tideContributionMult(g.state)))} contribution, ${amount(m.stones)} spirit stones${karma ? `, ${karma > 0 ? '+' : ''}${karma} karma` : ''}`;
};

function boardPage(g: Game): Page {
  const s = g.state;
  const row = (m: MissionState): Button => {
    const at = missionProgress(s, m);
    const state = at.done ? 'Done. ' : awaitingAcceptance(m) ? 'Perilous, not yet accepted. ' : `${amount(at.value)} of ${amount(m.qty)}. `;
    return button(`mission:${m.uid}`, missionLabel(m), `${state}${reward(g, m)}`);
  };
  const ready = claimable(s).length;
  const empty = MISSION_SLOTS - s.sect.missions.length;
  return {
    title: 'The mission board', sub: '', text: [],
    notes: [contribution(s), ...(empty > 0 && s.sect.nextPostAt > 0 ? [`${empty === 1 ? 'A new mission is' : 'New missions are'} posted in ${duration(Math.max(0, (s.sect.nextPostAt - s.lastUpdate) / 1000))}.`] : [])],
    buttons: [...(ready > 1 ? [button('claimAll', `Claim the ${ready} finished missions`, s.sect.missions.length > ready ? 'A delivery is handed over by itself' : '')] : []), ...s.sect.missions.map(row), button('newBoard', `Ask for a new board, ${MISSION_REROLL_COST} contribution`, '', s.sect.contribution >= MISSION_REROLL_COST), button('home', 'Back')],
  };
}

function missionPage(g: Game, uid: number): Page {
  const s = g.state;
  const m = s.sect.missions.find((x) => x.uid === uid);
  if (!m) return boardPage(g);
  const at = missionProgress(s, m);
  const waiting = awaitingAcceptance(m);
  const lost = 'or it fails: you lose half its contribution and come back hurt';
  const locked = missionLocked(s, m);
  return {
    title: missionLabel(m), sub: m.perilous ? 'A perilous mission' : 'A mission',
    text: [
      ...(waiting ? [`${PERIL_REWARD_MULT} times the reward. Once you accept it you have ${PERIL_HOURS} hours, away or not, ${lost}.`] : []),
      ...(m.perilous && m.deadline ? [`It must be done within ${duration(Math.max(0, (m.deadline - s.lastUpdate) / 1000))}, ${lost}.`] : []),
    ],
    notes: [...(waiting ? [] : [`${amount(at.value)} of ${amount(m.qty)} done.`]), `Reward: ${reward(g, m)}.`, ...(locked ? [locked] : [])],
    buttons: [
      waiting ? button(`accept:${uid}`, 'Accept it') : button(`claim:${uid}`, m.type === 'deliver' ? 'Hand them over' : 'Claim the reward', '', at.done),
      waiting ? button(`abandon:${uid}`, 'Turn it down', 'Costs nothing. A new mission is posted in its place an hour later.') : button(`giveUp:${uid}`, 'Give it up'),
      button('missions', 'Back to the board'),
    ],
  };
}

function giveUpPage(g: Game, uid: number): Page {
  const m = g.state.sect.missions.find((x) => x.uid === uid);
  if (!m) return boardPage(g);
  return {
    title: 'Give up the mission', sub: missionLabel(m), text: [m.perilous ? `You lose ${amount(Math.round(m.contribution * PERIL_FAIL_SHARE))} contribution and come back hurt.` : 'What you have done of it is lost. A new mission is posted in its place an hour later.'], notes: [],
    buttons: [button(`mission:${uid}`, 'Keep at it'), button(`abandon:${uid}`, 'Give it up')],
  };
}

/** What a new board would throw away: a counted mission's progress (a delivery's goods stay with you). */
const lostOnReroll = (s: GameState): MissionState[] => s.sect.missions.filter((m) => !rerollKeeps(s, m) && m.type !== 'deliver' && missionProgress(s, m).value > 0);

function rerollPage(g: Game): Page {
  const s = g.state;
  return {
    title: 'A new board', sub: '', text: ['A new board loses the progress on these. Finished missions stay.'],
    notes: lostOnReroll(s).map((m) => `${missionLabel(m)}, ${amount(missionProgress(s, m).value)} of ${amount(m.qty)}`),
    buttons: [button('missions', 'Keep this board'), button('reroll', `Ask for a new board, ${MISSION_REROLL_COST} contribution`, '', s.sect.contribution >= MISSION_REROLL_COST)],
  };
}

// ---- Rank

function rankPage(g: Game): Page {
  const s = g.state;
  const reqs = promotionRequirements(s);
  const next = SECT_RANKS[s.sect.rank + 1];
  const opens = nextRankOpens(s) ?? [];
  const art = founderArt(s.sect.id);
  const gives = sectModifierSource(s)?.modifiers.map((m) => describeModifier(m.key, m.value)) ?? [];
  const page: Page = { title: SECT_RANKS[s.sect.rank].name, sub: currentSect(s)?.name ?? '', text: gives.length ? [`The sect gives you ${gives.join(', ')}.`] : [], notes: [contribution(s)], buttons: [] };
  if (!reqs || !next) page.notes.push('You stand at the summit of the sect.');
  else {
    page.notes.push(`To rise to ${next.name}:`, ...reqs.map(asked), ...(promotionGains(s) ?? []).map(said), ...(opens.length ? [`It opens ${said(opens.join('; '))}.`] : []));
    page.buttons.push(button('promote', `Ask to be raised to ${next.name}`, '', reqs.every((r) => r.met)));
    // Rising by strength: shown only where it could matter, with the realm there and the contribution not yet.
    if (rankTrialJudge(s) && s.player.realm >= next.realm && s.sect.totalContribution < next.contribution) page.buttons.push(button('trial', 'Stand a trial of rank', rankTrialBlocker(s) ?? 'Once a day of the world. A loss costs nothing.', !rankTrialBlocker(s)));
  }
  page.buttons.push(...(art ? [founderButton(g, art, 'The founder’s inheritance')] : []), button('home', 'Back'));
  return page;
}

function trialPage(g: Game): Page {
  const s = g.state;
  const judge = rankTrialJudge(s);
  const next = SECT_RANKS[s.sect.rank + 1];
  if (!judge || !next || rankTrialBlocker(s)) return rankPage(g);
  return {
    title: 'A trial of rank', sub: next.name, text: [`With ${Math.round(RANK_TRIAL_SHARE * 100)}% of the contribution, best ${judge.role === 'head' ? judge.name : `Elder ${judge.name}`} in a duel before the hall, and the rank of ${next.name} is yours.`], notes: [],
    buttons: [button('stand', 'Stand the trial'), button('rank', 'Not today')],
  };
}

// ---- The treasury

const ALL = 'All';

/** A shelf in kinds, what is within their rank first, then by price. */
function shelfOf(s: GameState, door: SectDoor, kind: string): ShopEntry[] {
  const shut = (e: ShopEntry) => Number(s.sect.rank < shopRank(s, 'treasury', e));
  return treasuryEntries(door.sect).filter((e) => kind === ALL || itemGroup(e.itemId) === kind).sort((a, b) => shut(a) - shut(b) || shopCost('treasury', a) - shopCost('treasury', b) || compareItems(a.itemId, b.itemId));
}

function kindsPage(g: Game, door: SectDoor): Page {
  const s = g.state;
  if (shelfOf(s, door, ALL).length <= LONG) return shelfPage(g, door, ALL, 0);
  const kinds = [...ITEM_GROUPS.map(([name]) => name), 'Other'].map((k) => ({ k, n: shelfOf(s, door, k).length })).filter((x) => x.n);
  return { title: 'The treasury', sub: door.sect.name, text: [], notes: [contribution(s)], buttons: [...kinds.map((x) => button(`treasury:${x.k}:0`, `${x.k} (${x.n})`)), button('home', 'Back')] };
}

function shelfPage(g: Game, door: SectDoor, kind: string, n: number): Page {
  const s = g.state;
  const all = shelfOf(s, door, kind);
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(Math.max(0, n), last);
  const row = (e: ShopEntry): Button => {
    const rank = shopRank(s, 'treasury', e);
    return button(`goods:${kind}:${at}:${e.itemId}`, `${itemName(e.itemId)}${(e.qty ?? 1) > 1 ? ` ×${e.qty}` : ''}, ${s.sect.rank < rank ? `opens to ${SECT_RANKS[rank].name}` : `${amount(shopCost('treasury', e))} contribution`}`);
  };
  return {
    title: 'The treasury', sub: kind === ALL ? door.sect.name : kind, text: [], notes: [contribution(s)],
    buttons: [...all.slice(at * LONG, (at + 1) * LONG).map(row), ...(last ? [button(`treasury:${kind}:${at === last ? 0 : at + 1}`, at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : []), button('treasury', 'Other shelves')],
  };
}

function goodsPage(g: Game, door: SectDoor, kind: string, n: number, item: string): Page {
  const s = g.state;
  const e = shelfOf(s, door, ALL).find((x) => x.itemId === item);
  if (!e) return kindsPage(g, door);
  const cost = shopCost('treasury', e);
  const rank = shopRank(s, 'treasury', e);
  const open = s.sect.rank >= rank;
  return {
    title: itemName(item), sub: `${amount(cost)} contribution${(e.qty ?? 1) > 1 ? ` for ${e.qty}` : ''}`, text: [ITEMS[item].description, ...itemStatLines(item)].map(plain).filter(Boolean),
    notes: [`${contribution(s)} You hold ${amount(Math.floor(itemCount(s, item)))} of these.`, ...(open ? [] : [`The sect gives these from the rank of ${SECT_RANKS[rank].name} up.`])],
    buttons: [...(open ? steps(TAKES, s.sect.contribution / cost) : []).map((k) => button(`take:${k}:${kind}:${n}:${item}`, `Take ${amount((e.qty ?? 1) * k)} for ${amount(cost * k)} contribution`, '', s.sect.contribution >= cost * k)), button(`treasury:${kind}:${n}`, 'Back to the shelf')],
  };
}
