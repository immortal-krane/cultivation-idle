// What the land they stand in hides, as the website's place sheet shows it (ui/Finds.tsx, ui/pages/PlaceSheet.tsx): its hidden
// master, the graves of their own earlier lives, the rough stones on its market's table, and in the World Below the Ghost Market
// and the Arena of the Drowned. What a clan
// seals for its blood is on the clan's page (doorClan.ts). What is where, what it costs and who wins are the engine's (engine/systems/finds.ts), and every press is that panel's button.
//
// All of it follows the land the save counts them in. A button's id is what it does and what it is about, parted by colons; what
// belongs to a land carries the land, so a page left open over a journey never presses on another land's master or lot.
import { ARENA_ROUNDS, MASTER_WAIT_DAYS } from '../data/finds';
import { itemName } from '../data/itemNames';
import { realmTitle } from '../data/realms';
import { SETTLEMENT_BY_REGION } from '../data/settlements';
import { DAY_REAL_SEC } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import type { GameState, Grave } from '../engine/state';
import { playerStats } from '../engine/stats';
import {
  arenaBlocker, daysWaited, findOdds, ghostBlocker, ghostLots, graveBlocker, inBelow, inheritance, masterBlocker, masterHere, masterTaught, roughStones,
  type GhostLot,
} from '../engine/systems/finds';
import { currentRegionId, isTravelling, regionName, tradeBlocker } from '../engine/systems/place';
import { graveOrigin } from '../engine/systems/pastLifeDeeds';
import { isUnlocked } from '../engine/systems/tutorial';
import { boardDaysLeft } from '../engine/systems/wilds';
import { about, fmtInt, pct } from '../ui/format';
import { part, purse, stones, whole } from './doorAuction';
import { merchantPress } from './doorMerchant';
import { button, came, chronicled, plain, type Button, type Came, type Page } from './page';

const TITLE = 'What this land hides';
const back = button('home', 'Back');
const TAUGHT = 'They have taught you what they will this life.';
const days = (n: number): string => (n === 1 ? 'a day' : `${n} days`);

/** The master of the land they stand in, as the website shows them there: from the first step into it, and never of a land they are not in. */
const master = (s: GameState) => (isTravelling(s) ? null : masterHere(s));
/** Today's rough stones, while the market that lays them out is open. */
const table = (s: GameState): number => (tradeBlocker(s, 'market') ? 0 : roughStones(s).length);
/** The graves of their earlier lives, those of this land first. The website shows each on its own land's sheet, visited or not. */
function graves(s: GameState): Grave[] {
  const all = inheritance(s).graves;
  const here = (x: Grave) => !isTravelling(s) && x.regionId === currentRegionId(s);
  return [...all.filter(here), ...all.filter((x) => !here(x))];
}

export function hiddenHome(g: Game): Page {
  const s = g.state;
  if (!isUnlocked(s, 'world')) return { title: TITLE, sub: '', text: [], notes: [`${UNLOCK_BY_KEY.world.requirement}.`], buttons: [] };
  const land = currentRegionId(s);
  const m = master(s);
  const waited = daysWaited(s);
  const all = graves(s);
  const here = all.filter((x) => !isTravelling(s) && x.regionId === land).length;
  const finds: Button[] = [
    ...(m ? [button('master', m.name, masterTaught(s, land) ? TAUGHT : waited !== null ? `Waited ${waited} of ${MASTER_WAIT_DAYS} days` : 'A hidden master')] : []),
    ...(inBelow(s) ? [
      button('ghost', 'The Ghost Market', ghostLots(s).length ? `${ghostLots(s).length} on the tables today` : 'You have bought everything on the tables today'),
      button('sand', 'The Arena of the Drowned', arenaBlocker(s) ?? 'Open to you this week'),
    ] : []),
    ...(table(s) ? [button('stones', `Rough stones (${table(s)})`, 'On the market’s table, bought and cut on the spot')] : []),
  ];
  return {
    title: TITLE, sub: isTravelling(s) ? '' : regionName(land),
    text: isTravelling(s) ? ['You are on the road.'] : finds.length || here ? [] : ['Nothing here that you know of.'], notes: [],
    buttons: [
      ...finds,
      ...(all.length ? [button('graves:0', 'Graves of your earlier lives', [here ? `${here} here` : '', all.length > here ? `${all.length - here} in other lands` : ''].filter(Boolean).join(', '))] : []),
    ],
  };
}

export function hiddenPress(g: Game, id: string): Came {
  const s = g.state;
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  const home = () => hiddenHome(g);
  if (!isUnlocked(s, 'world')) return show(home());
  const [verb, ...rest] = id.split(':');
  const land = currentRegionId(s);

  const m = master(s);
  if (verb === 'master' || verb === 'wait' || verb === 'dare' || verb === 'duel') {
    if (!m) return show(home());
    const can = rest[0] === land && !masterBlocker(s, land);
    if (verb === 'wait' && can && daysWaited(s) === null) return pressed(() => g.waitOnMaster(land), () => masterPage(g));
    if (verb === 'dare' && can) return show(darePage(g));
    if (verb === 'duel' && can) return pressed(() => g.challengeMaster(land), () => masterPage(g));
    return show(masterPage(g));
  }

  if (verb === 'graves') return show(graves(s).length ? gravesPage(s, whole(rest[0])) : home());
  if (verb === 'grave' || verb === 'sweep') {
    const x = graves(s).find((y) => String(y.life) === rest[0]);
    if (!x) return show(graves(s).length ? gravesPage(s, 0) : home());
    return verb === 'sweep' && !graveBlocker(s, x) ? pressed(() => g.openGrave(x.life), () => (graves(g.state).length ? gravesPage(g.state, 0) : home())) : show(gravePage(s, x));
  }

  // The table is the merchants' page's too (doorMerchant.ts), and its press is the same.
  const town = SETTLEMENT_BY_REGION[land];
  if ((verb === 'stones' || verb === 'cut') && town && !tradeBlocker(s, 'market')) return merchantPress(g, { is: 'merchant', land, town, line: '' }, id);

  if (inBelow(s)) {
    if (verb === 'ghost') return show(ghostPage(g));
    if (verb === 'buy' || verb === 'risk') {
      const lot = rest[0] === land ? ghostLots(s).find((l) => l.id === rest.slice(1).join(':')) : undefined;
      if (!lot || ghostBlocker(s, lot)) return show(ghostPage(g));
      return lot.contested && verb === 'buy' ? show(riskPage(g, lot)) : pressed(() => g.buyGhostLot(lot.id), () => ghostPage(g));
    }
    if (verb === 'sand') return show(sandPage(g));
    if (verb === 'step') return show(arenaBlocker(s) ? sandPage(g) : stepPage(g));
    if (verb === 'fight') return arenaBlocker(s) ? show(sandPage(g)) : pressed(() => g.fightArena(), () => sandPage(g));
  }
  return show(home());
}

// ---- A hidden master

function masterPage(g: Game): Page {
  const s = g.state;
  const land = currentRegionId(s);
  const m = master(s)!;
  const taught = masterTaught(s, land);
  const waited = daysWaited(s);
  const why = masterBlocker(s, land);
  return {
    title: m.name, sub: 'A hidden master',
    text: [`Sits ${m.sits}.`, taught ? TAUGHT : 'Wait on them a year without leaving this land, or challenge them for it now.'],
    notes: taught ? [] : [
      ...(waited !== null ? [`Waited ${waited} of ${MASTER_WAIT_DAYS} days, ${about((MASTER_WAIT_DAYS - waited) * DAY_REAL_SEC)} of real time still to go. Leave ${regionName(land)} and the waiting is lost.`] : []),
      `Your odds in a challenge now: about ${pct(findOdds(g).master)}.`,
    ],
    buttons: [
      ...(taught ? [] : [
        ...(waited === null ? [button(`wait:${land}`, 'Wait on them', why ?? `${MASTER_WAIT_DAYS} days of the world, ${about(MASTER_WAIT_DAYS * DAY_REAL_SEC)} of real time`, !why)] : []),
        button(`dare:${land}`, 'Challenge them', why ?? '', !why),
      ]),
      back,
    ],
  };
}

function darePage(g: Game): Page {
  const s = g.state;
  const m = master(s)!;
  return {
    title: `Challenge ${m.name}?`, sub: '',
    text: [`They are well past you. Win, and they teach you now; lose, and they will not see you for a season${daysWaited(s) !== null ? ', and your waiting is lost' : ''}.`],
    notes: [`Your odds now: about ${pct(findOdds(g).master)}.`, vitality(g)],
    buttons: [button('master', 'Leave them be'), button(`duel:${currentRegionId(s)}`, 'Challenge them')],
  };
}

const vitality = (g: Game): string => `You fight from the vitality you have now: ${fmtInt(g.state.player.hp)} of ${fmtInt(playerStats(g.state, g.mods()).maxHp)}.`;

// ---- Graves of earlier lives

function gravesPage(s: GameState, n: number): Page {
  const { shown, more } = part(graves(s), n, (p) => `graves:${p}`);
  return {
    title: 'Graves of your earlier lives', sub: '', text: [], notes: [],
    buttons: [...shown.map((x) => button(`grave:${x.life}`, plain(`${x.name}, life ${x.life}`), graveBlocker(s, x) ?? 'Its seal knows you.')), ...more, back],
  };
}

function gravePage(s: GameState, x: Grave): Page {
  const why = graveBlocker(s, x);
  const kept = [x.stones ? stones(x.stones) : '', ...x.items.map((i) => `${fmtInt(i.qty)} ${plain(itemName(i.itemId))}`)].filter(Boolean).join(', ');
  return {
    title: plain(`${x.name}, life ${x.life}`), sub: `Reached ${realmTitle(x.realm)}`, text: [plain(graveOrigin(s, x))], notes: [`It keeps ${kept || 'a letter'}.`],
    buttons: [button(`sweep:${x.life}`, 'Sweep and open', why ?? 'Its seal knows you.', !why), button('graves:0', 'Back to the graves')],
  };
}

// ---- The World Below: the Ghost Market and the Arena of the Drowned

const lotName = (l: GhostLot): string => `${fmtInt(l.qty)} ${plain(itemName(l.itemId))}`;

function ghostPage(g: Game): Page {
  const s = g.state;
  const lots = ghostLots(s);
  return {
    title: 'The Ghost Market', sub: 'New lots each day',
    text: ['It sets up wherever the dead gather.', ...(lots.length ? [] : ['You have bought everything on the tables today.'])],
    notes: [...(lots.some((l) => l.contested) ? ['The contested lot is cheap because somebody else wanted it: they will be waiting outside.'] : []), ...purse(s)],
    buttons: [
      ...lots.map((l) => {
        const why = ghostBlocker(s, l);
        return button(`buy:${currentRegionId(s)}:${l.id}`, `${lotName(l)}, ${stones(l.price)}`, [l.contested ? 'Contested.' : '', why ? 'More than you have.' : ''].filter(Boolean).join(' '), !why);
      }),
      back,
    ],
  };
}

function riskPage(g: Game, l: GhostLot): Page {
  return {
    title: `${lotName(l)}, contested`, sub: stones(l.price),
    text: ['The ghost who bid against you will be waiting at the market’s edge. Beat them and it is yours; lose, and they take it, and what you paid is gone.'],
    notes: [`Your odds against them: about ${pct(findOdds(g).rival)}.`, vitality(g)],
    buttons: [button('ghost', 'Leave it on the table'), button(`risk:${currentRegionId(g.state)}:${l.id}`, 'Buy it anyway')],
  };
}

function sandPage(g: Game): Page {
  const s = g.state;
  const why = arenaBlocker(s);
  const odds = why ? null : findOdds(g);
  return {
    title: 'The Arena of the Drowned', sub: `Once a week, next in ${days(boardDaysLeft(s))} of the world`,
    text: [`${ARENA_ROUNDS} rounds against rising foes, one after another, with no rest between. Each round won pays more than the last; the first lost ends it.`],
    notes: odds ? [`Your odds now: about ${pct(odds.arenaFirst)} in the first round, ${pct(odds.arenaLast)} in the last.`] : [],
    buttons: [button('step', 'Step onto the sand', why ?? '', !why), back],
  };
}

const stepPage = (g: Game): Page => ({
  title: 'Step onto the sand?', sub: `${ARENA_ROUNDS} rounds`, text: ['You fight once a week, and there is no rest between the rounds.'], notes: [vitality(g)],
  buttons: [button('sand', 'Not yet'), button('fight', 'Fight')],
});
