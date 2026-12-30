// The Scripture Pavilion and the tournaments of a sect in the Steam world: two rows on a disciple's page of their sect
// (doorSect.ts, sectHome). The website's pavilion (ui/pages/SectPage.tsx) and the Tournaments of its Martial Stage
// (ui/pages/MartialStagePage.tsx), as pages. Every price, rank and prize is the engine's (engine/systems/sect.ts, data/pavilion.ts).
import { PATHS, TECHNIQUES } from '../data/combat';
import { DISCIPLINE_BY_ID } from '../data/disciplines';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { MANUALS } from '../data/manuals';
import { PAVILION_FLOORS, pavilionRankRequired, pavilionUpgradeCost, type ScriptureEntry } from '../data/pavilion';
import { RIVAL_BY_ID } from '../data/rivals';
import { ELDER_BY_ID } from '../data/sectElders';
import { SECT_RANKS, TOURNAMENT_BY_ID, TOURNAMENTS, type SectDef, type ShopEntry, type TournamentDef, type TournamentTier } from '../data/sects';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { wallClock } from '../engine/clock';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { GameState } from '../engine/state';
import { holds } from '../engine/systems/disciplines';
import { scrollLead } from '../engine/systems/foundationsScrolls';
import { alreadyKnows, itemCount } from '../engine/systems/inventory';
import { availableScriptures, knowsScripture, shopCost, tournamentBlocker, tournamentsOpen, type TournamentReport } from '../engine/systems/sect';
import { isUnlocked } from '../engine/systems/tutorial';
import { boutStakes, boutStakesText } from '../ui/boutStakes';
import { describeModifier, pct } from '../ui/format';
import { itemStatLines } from '../ui/itemStats';
import type { SectDoor } from './doors';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const contribution = (s: GameState): string => `You have ${amount(s.sect.contribution)} contribution.`;

/** The Scripture Pavilion's and the tournaments' rows on a disciple's page of their sect (doorSect.ts, sectHome). */
export function hallButtons(g: Game): Button[] {
  const s = g.state;
  const next = nextFloor(s);
  const waiting = isUnlocked(s, 'martial') ? tournamentsOpen(s, wallClock()) : 0;
  return [
    button('pavilion', 'The Scripture Pavilion', `Floor ${s.sect.pavilionFloor} of ${PAVILION_FLOORS}${next?.can ? '. You can open the next' : ''}`),
    button('bouts', 'The tournaments', waiting ? `${waiting} open to you now` : ''),
  ];
}

/** A press of theirs, or null when the button is not one of theirs. */
export function hallPress(g: Game, door: SectDoor, id: string): Came | null {
  const [room, verb = '', ...rest] = id.split(':');
  if (room === 'pavilion') return pavilionPress(g, door.sect, verb, rest);
  if (room === 'bouts') return boutsPress(g, verb, rest[0] ?? '');
  return null;
}

/** The part of a long list on this page, and the way to the next. */
function part<T>(all: T[], n: number, id: (page: number) => string): { at: number; shown: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(Math.max(0, Math.floor(n)), last);
  return { at, shown: all.slice(at * LONG, (at + 1) * LONG), more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

// ---- The Scripture Pavilion

type Kind = ScriptureEntry['kind'] | 'all';
const KINDS: Record<Kind, string> = { manual: 'Manuals', technique: 'Arts', all: 'Manuals and arts' };
const kindOf = (t: string): Kind => (t === 'manual' || t === 'technique' ? t : 'all');
/** Where in the pavilion they stand: a floor, a kind and the page of its list. */
interface Shelf { floor: number; kind: Kind; n: number }

function pavilionPress(g: Game, sect: SectDef, verb: string, rest: string[]): Came {
  const s = g.state;
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  const n = Number(rest[0]) || 0;
  const at: Shelf = { floor: n, kind: kindOf(rest[1]), n: Number(rest[2]) || 0 };
  const key = rest.slice(3).join(':');
  const item = rest.slice(1).join(':');
  // The button names its floor, so an old page's button cannot open one more.
  if (verb === 'open') {
    const toast = nextFloor(s)?.floor === n ? chronicled(g, () => g.upgradePavilion()) : '';
    return show(pavilionPage(g), toast);
  }
  if (verb === 'floor') return show(floorPage(g, n));
  if (verb === 'shelf') return show(shelfPage(g, at));
  if (verb === 'read') return show(readPage(g, at, key));
  if (verb === 'study') {
    const toast = chronicled(g, () => g.studyScripture(key));
    return show(readPage(g, at, key), toast);
  }
  if (verb === 'own') return show(ownPage(g, sect, n));
  if (verb === 'book') return show(bookPage(g, sect, n, item));
  if (verb === 'take') {
    const toast = chronicled(g, () => g.buySectItem('library', item));
    return show(bookPage(g, sect, n, item), toast);
  }
  return show(pavilionPage(g));
}

/** The floor above theirs and what it asks, or null at the top. */
function nextFloor(s: GameState): { floor: number; cost: number; rank: number; can: boolean } | null {
  const floor = s.sect.pavilionFloor + 1;
  if (floor > PAVILION_FLOORS) return null;
  const cost = pavilionUpgradeCost(floor - 1);
  const rank = pavilionRankRequired(floor);
  return { floor, cost, rank, can: s.sect.rank >= rank && s.sect.contribution >= cost };
}

const count = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

function pavilionPage(g: Game): Page {
  const s = g.state;
  const next = nextFloor(s);
  const stock = availableScriptures(s);
  const row = (n: number): Button => {
    const here = stock.filter((e) => e.floor === n);
    const unread = here.filter((e) => !knowsScripture(s, e)).length;
    return button(`pavilion:floor:${n}`, `Floor ${n}, ${count(here.length, 'scripture', 'scriptures')}`, unread ? `${unread} unread` : 'All studied');
  };
  return {
    title: 'The Scripture Pavilion', sub: next ? `Floor ${s.sect.pavilionFloor} of ${PAVILION_FLOORS}` : 'The ninth floor',
    text: [next ? 'Each floor opened puts rarer scriptures on the shelves.' : 'Nothing above this but the roof. Everything the sect has is open to you.'],
    notes: [contribution(s)],
    buttons: [
      ...(next ? [button(`pavilion:open:${next.floor}`, `Open floor ${next.floor} for ${amount(next.cost)} contribution`, s.sect.rank < next.rank ? `${SECT_RANKS[next.rank].name} to unseal` : '', next.can)] : []),
      button('pavilion:own:0', 'The sect’s own teachings'),
      ...Array.from({ length: s.sect.pavilionFloor }, (_, i) => row(s.sect.pavilionFloor - i)),
      button('home', 'Back'),
    ],
  };
}

const onShelf = (s: GameState, floor: number, kind: Kind): ScriptureEntry[] => availableScriptures(s).filter((e) => e.floor === floor && (kind === 'all' || e.kind === kind));

/** A floor's two kinds, or all of it when there is little. */
function floorPage(g: Game, floor: number): Page {
  const s = g.state;
  const all = onShelf(s, floor, 'all');
  if (!all.length) return pavilionPage(g);
  if (all.length <= LONG) return shelfPage(g, { floor, kind: 'all', n: 0 });
  const row = (kind: Kind): Button => {
    const here = onShelf(s, floor, kind);
    const unread = here.filter((e) => !knowsScripture(s, e)).length;
    return button(`pavilion:shelf:${floor}:${kind}:0`, `${KINDS[kind]} (${here.length})`, unread ? `${unread} unread` : 'All studied');
  };
  return { title: `Floor ${floor}`, sub: 'The Scripture Pavilion', text: [], notes: [contribution(s)], buttons: [row('manual'), row('technique'), button('pavilion', 'Other floors')] };
}

function shelfPage(g: Game, want: Shelf): Page {
  const s = g.state;
  const { floor, kind } = want;
  const all = onShelf(s, floor, kind);
  if (!all.length) return pavilionPage(g);
  const { at, shown, more } = part(all, want.n, (page) => `pavilion:shelf:${floor}:${kind}:${page}`);
  const row = (e: ScriptureEntry): Button => {
    const what = e.kind === 'technique' ? PATHS[TECHNIQUES[e.id].path].name : 'A cultivation manual';
    return button(`pavilion:read:${floor}:${kind}:${at}:${e.key}`, `${plain(e.name)}, ${knowsScripture(s, e) ? 'studied' : `${amount(e.cost)} contribution`}`, what);
  };
  return {
    title: `Floor ${floor}`, sub: KINDS[kind], text: [], notes: [contribution(s)],
    buttons: [...shown.map(row), ...more, kind === 'all' ? button('pavilion', 'Other floors') : button(`pavilion:floor:${floor}`, 'Back')],
  };
}

/** What a scripture is to them: its path or element, and whether it suits them. The website says it on the scroll that teaches the same. */
function suits(s: GameState, e: ScriptureEntry): string[] {
  const scroll = Object.keys(ITEMS).find((id) => ITEMS[id].teaches?.kind === e.kind && ITEMS[id].teaches?.id === e.id);
  if (scroll) return scrollNotes(s, scroll);
  return [e.kind === 'technique' ? `An art of ${PATHS[TECHNIQUES[e.id].path].name}.` : `A cultivation manual: ×${MANUALS[e.id].cultivationMult} cultivation.`];
}

/** The scroll's own lines, without the way to a page of the website's. */
const scrollNotes = (s: GameState, item: string): string[] => (scrollLead(s, item)?.lines ?? []).map((l) => plain(l.text.replace(', under Techniques & Manuals, Methods', '')));

function readPage(g: Game, at: Shelf, key: string): Page {
  const s = g.state;
  const e = availableScriptures(s).find((x) => x.key === key);
  if (!e) return shelfPage(g, at);
  const known = knowsScripture(s, e);
  const refused = e.kind === 'technique' && holds(s, 'selfTaught') ? DISCIPLINE_BY_ID.selfTaught.refusal : '';
  const gives = e.kind === 'manual' ? MANUALS[e.id].modifiers.map((m) => describeModifier(m.key, m.value)).join(', ') : '';
  return {
    title: plain(e.name), sub: known ? 'Studied' : `${amount(e.cost)} contribution`, text: [plain(e.description), ...(gives ? [`It gives ${gives}.`] : [])],
    notes: [...suits(s, e), known ? 'You have studied this.' : contribution(s)],
    buttons: [
      ...(known ? [] : [button(`pavilion:study:${at.floor}:${at.kind}:${at.n}:${key}`, `Study it for ${amount(e.cost)} contribution`, refused, !refused && s.sect.contribution >= e.cost)]),
      button(`pavilion:shelf:${at.floor}:${at.kind}:${at.n}`, 'Back to the shelf'),
    ],
  };
}

/** The sect's own teachings, what is within their rank first, then by price. */
function teachings(s: GameState, sect: SectDef): ShopEntry[] {
  const shut = (e: ShopEntry) => Number(s.sect.rank < e.rank);
  return [...sect.library].sort((a, b) => shut(a) - shut(b) || shopCost('library', a) - shopCost('library', b));
}

function ownPage(g: Game, sect: SectDef, n: number): Page {
  const s = g.state;
  const { at, shown, more } = part(teachings(s, sect), n, (page) => `pavilion:own:${page}`);
  const row = (e: ShopEntry): Button => {
    const own = Math.floor(itemCount(s, e.itemId));
    const under = [...(alreadyKnows(s, e.itemId) ? ['Learned'] : []), ...(own ? [`You hold ${amount(own)}`] : [])].join('. ');
    return button(`pavilion:book:${at}:${e.itemId}`, `${itemName(e.itemId)}, ${s.sect.rank < e.rank ? `opens to ${SECT_RANKS[e.rank].name}` : `${amount(shopCost('library', e))} contribution`}`, under);
  };
  return { title: 'The sect’s own teachings', sub: sect.name, text: [], notes: [contribution(s)], buttons: [...shown.map(row), ...more, button('pavilion', 'Back')] };
}

function bookPage(g: Game, sect: SectDef, n: number, item: string): Page {
  const s = g.state;
  const e = sect.library.find((x) => x.itemId === item);
  if (!e) return ownPage(g, sect, n);
  const cost = shopCost('library', e);
  const open = s.sect.rank >= e.rank;
  return {
    title: itemName(item), sub: `${amount(cost)} contribution, a disciple’s price`, text: [ITEMS[item].description, ...itemStatLines(item)].map(plain).filter(Boolean),
    notes: [
      ...scrollNotes(s, item),
      ...(alreadyKnows(s, item) ? ['You have learned this already.'] : []),
      `${contribution(s)} You hold ${amount(Math.floor(itemCount(s, item)))} of these.`,
      ...(open ? [] : [`The sect gives these from the rank of ${SECT_RANKS[e.rank].name} up.`]),
    ],
    buttons: [
      ...(open ? [button(`pavilion:take:${n}:${item}`, `Take it for ${amount(cost)} contribution`, 'It goes to your storage ring, to be read from there', s.sect.contribution >= cost)] : []),
      button(`pavilion:own:${n}`, 'Back to the teachings'),
    ],
  };
}

// ---- The tournaments

const isTier = (t: string): t is TournamentTier => Object.hasOwn(TOURNAMENT_BY_ID, t);
const NEXT: Record<TournamentDef['every'], string> = { day: 'tomorrow', week: 'on Monday', month: 'on the first of the month' };
const boutsOf = (t: TournamentDef): string => `${t.rivals} bouts${t.elder ? ' and an elder' : ''}`;

function boutsPress(g: Game, verb: string, tier: string): Came {
  const s = g.state;
  if (!isUnlocked(s, 'martial') || !isTier(tier)) return came({ page: boutsPage(g) });
  const shut = tournamentBlocker(s, wallClock(), tier);
  if (shut) return came({ toast: shut, page: boutsPage(g) });
  if (verb === 'ask') return came({ page: enterPage(TOURNAMENT_BY_ID[tier]) });
  if (verb !== 'fight') return came({ page: boutsPage(g) });
  const told = chronicled(g, () => g.runTournament(tier));
  const page = g.tournamentReport ? reportPage(g.tournamentReport) : boutsPage(g);
  // Read here, so nothing that looks for the website's window tells it again; the Chronicle's line of it is the page too.
  g.dismissTournament();
  return came({ toast: told.split('\n').filter((l) => !l.startsWith(`${TOURNAMENT_BY_ID[tier].name}:`)).join('\n'), page });
}

function boutsPage(g: Game): Page {
  const s = g.state;
  const page: Page = { title: 'The tournaments', sub: '', text: [], notes: [], buttons: [] };
  if (!isUnlocked(s, 'martial')) page.notes.push(`${UNLOCK_BY_KEY.martial.requirement} before the tournaments are open to you.`);
  else {
    page.text.push('Spar with the rivals closest to your cultivation. Winning every bout makes you champion.');
    page.buttons.push(...TOURNAMENTS.map((t) => {
      const shut = tournamentBlocker(s, wallClock(), t.id);
      return button(`bouts:ask:${t.id}`, `The ${t.name}`, shut ?? `${boutsOf(t)}, once a ${t.every}${t.mult > 1 ? `, ${t.mult}× the prize a win` : ''}`, !shut);
    }));
  }
  page.buttons.push(button('home', 'Back'));
  return page;
}

const enterPage = (t: TournamentDef): Page => ({
  title: `The ${t.name}`, sub: boutsOf(t), text: [`Enter the ${t.name}? You fight every bout, one after another, and the next opens ${NEXT[t.every]}.`],
  notes: [boutStakesText(boutStakes({ kind: 'sect' })), ...(t.elder ? ['One of the sect’s own elders comes down to test the finalists.'] : [])],
  buttons: [button(`bouts:fight:${t.id}`, 'Step onto the sand'), button('bouts', 'Not now')],
});

function reportPage(r: TournamentReport): Page {
  const bout = (b: TournamentReport['rounds'][number], i: number): string => {
    const rival = b.rivalId ? RIVAL_BY_ID[b.rivalId] : null;
    const elder = b.elderId ? ELDER_BY_ID[b.elderId] : null;
    const who = rival ? `Round ${i + 1}: ${rival.name}, ${rival.title}` : `The test: Elder ${elder?.name ?? ''}, ${elder?.title ?? ''}`;
    return plain(`${who}. ${b.won ? 'Victory' : 'Defeat'} in ${b.seconds.toFixed(0)}s, you at ${pct(b.playerHpPct)} vitality and they at ${pct(b.rivalHpPct)}.`);
  };
  const won = r.rounds.filter((b) => b.won).length;
  return {
    title: TOURNAMENT_BY_ID[r.tier].name, sub: `${won} of ${r.rounds.length} bouts won`, text: r.rounds.map(bout),
    notes: [`You won ${amount(r.contribution)} contribution and ${amount(r.stones)} spirit stones.`, ...(r.champion ? [`Champion! The sect rewards you with ${itemName(r.champion)}.`] : [])],
    buttons: [button('bouts', 'The other tournaments'), button('home', 'Back')],
  };
}
