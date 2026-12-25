// The sect they founded: how it stands and what waits for them, its halls and grounds, its disciples with their duties, errands,
// gifts and stories, the gate and the raids on it, the six old sects, the spirit veins, the lower realms, its shelves and what it
// brings in; and before that, founding one or taking up the one a past life died leading. The website's My Sect page
// (ui/pages/OwnSectPage.tsx) with what stands around it (ui/SectFirstStep.tsx, ui/RaidWarning.tsx), as pages. Every rule, cost and
// refusal is the engine's (engine/systems/ownSect.ts, sectLife.ts, sectTournament.ts, diplomacy.ts, veins.ts, lowerRealms.ts).
//
// A button's id is what it does and whom it is about, parted by colons, an item last. A press that spends or cannot be taken back
// names what it was offered for (the level, the day, the karma before an assault), so an old one does nothing.
import { coreId } from '../data/beastCores';
import { ALLY_AT, ALLY_LAPSE, regardLabel, STRIKE_DAYS, WINS_FOR_PEACE } from '../data/diplomacy';
import { compareItems, itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { LOWER_REALMS_TOTAL, OUTER_BANDS } from '../data/lowerRealms';
import { DEED_WORDS, NATURE_BY_ID } from '../data/natures';
import {
  BANQUET_EVERY_DAYS, BANQUET_LOYALTY, DISBAND_WAIT_DAYS, DISCIPLE_LAG, discipleCap, discipleOutput, discipleRealmCap, DUTIES, FOUND_COST, groundsCost, HALL_BY_ID, hallCap, HALLS, hallUpgradeCost, hallUpgradeInputs, LOYALTY_DRIFT_DOWN,
  LOYALTY_DRIFT_UP, MAX_GROUNDS, RAID_SWING, raidPower, recruitIntervalDays, REPUTATION_TIERS, reputationTier, sectBand, SPECIALTIES, SPECIALTY_BY_ID, TOURNAMENT_REPUTATION_CAP, type Duty, type HallDef, type SpecialtyDef,
} from '../data/ownSect';
import { REALMS, realmTitle } from '../data/realms';
import { ROOT_GRADES } from '../data/roots';
import { ELDER_BY_ID } from '../data/sectElders';
import { ERRANDS, errandSlots, type ErrandKind } from '../data/sectLife';
import { ALIGNMENT_INFO, MORTAL_SECTS, SECT_BY_ID, type Alignment, type SectDef } from '../data/sects';
import { DAY_REAL_SEC } from '../data/time';
import type { Modifier } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { VEIN_BY_ID, veinAssaultRequired, VEINS, type VeinDef } from '../data/veins';
import type { Game } from '../engine/game';
import { amount, andList, sentence } from '../engine/numText';
import type { DiscipleState, GameState } from '../engine/state';
import { allianceBlocker, allies, allyHelp, enemies, giftBlocker, giftPrice, peaceBlocker, peacePrice, peaceTribute, regardBase, relationOf, strikeBlocker, strikeOdds, warBlocker } from '../engine/systems/diplomacy';
import { alreadyKnows, haveForCost, itemCount } from '../engine/systems/inventory';
import { canTakeDisciples, PROMOTE_LOYALTY, promoteBlocker } from '../engine/systems/lineage';
import { campaignBlocker, campaignMight, campaignOdds, lowerRealmsShut, outerRoom, outerTotal, realmDefence, SCRIPTURE_EVERY, workedRealms } from '../engine/systems/lowerRealms';
import { regionName } from '../engine/systems/map';
import { maskShut } from '../engine/systems/maskFace';
import { isHeld, sectKey } from '../engine/systems/natures';
import { nurtureItems } from '../engine/systems/nurture';
import {
  bandCoreTier, banquetBlocker, banquetCost, discipleGiftBlocker, eliteBlocker, eliteCandidates, foundBlocker, GATE_ROOTS, hallLevel, hallUpgradeBlocker, herdedCore, inheritableSect, inheritBlocker, isNewcomer, loyaltyRises,
  monthlySectStones, NEWCOMER_DAYS, ownSectModifiers, ownShelfBlocker, ownShelves, raidEvery, raidLeft, sectDefence, sectGroundsBlocker, sectRealm, SUBMITTED_SHARE, submittedTribute, TERMS_DISCIPLES, termsBlocker, veinOfferedBy,
  type OwnShelfEntry, type PeaceTerm,
} from '../engine/systems/ownSect';
import { removalHoldsUp } from '../engine/systems/queueProjection';
import { raidSecondsLeft } from '../engine/systems/raid';
import { dispatchLine, dispatchOutlook, fieldLine, problemOf, RAIDS_FROM_REPUTATION, rosterGroups, sectFirstStep } from '../engine/systems/sectFirstStep';
import { discipleSays, errandBlocker, errandChoices, onErrands, requestView, traitOf } from '../engine/systems/sectLife';
import { SECT_TOURNAMENT_MIN, sectTournamentBlocker, sectTournamentPurse, type SectTournamentReport } from '../engine/systems/sectTournament';
import { isUnlocked } from '../engine/systems/tutorial';
import { assaultBlocker, holderName, isYours, sectMight, yourVeins } from '../engine/systems/veins';
import { describeModifier, duration } from '../ui/format';
import { ITEM_GROUPS, itemGroup } from '../ui/itemGroups';
import { itemStatLines } from '../ui/itemStats';
import { chancePct } from '../ui/oddsText';
import { steps } from './doorAuction';
import { founderArt, founderButton, heirPress } from './doorFounder';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const TITLE = 'Your own sect';
const back = (to = 'home', label = 'Back'): Button => button(to, label);
const count = (n: number, one: string, many = `${one}s`): string => `${amount(n)} ${n === 1 ? one : many}`;
const stones = (n: number): string => count(Math.floor(n), 'spirit stone');
const days = (n: number): string => count(n, 'day');
const goods = (id: string, qty: number): string => `${amount(qty)} ${itemName(id)}`;
const gives = (mods: Modifier[]): string => mods.map((m) => describeModifier(m.key, m.value)).join(', ');
const purse = (s: GameState): string => `You have ${stones(s.spiritStones)}.`;
const today = (s: GameState): number => Math.floor(s.time.worldSec / DAY_REAL_SEC);
/** A day here is the engine's own, not the longer one they walk through. */
const dayNote = (): string => `A day of the sect is ${duration(DAY_REAL_SEC)} of real time, and passes while you are away too.`;
/** A number out of a button's id. */
const whole = (t: string | undefined): number => (/^\d{1,9}$/.test(t ?? '') ? Number(t) : 0);
/** The page they asked for of a long list, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string): { rows: T[]; at: number; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(n, last);
  return { rows: all.slice(at * LONG, (at + 1) * LONG), at, more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

const show = (page: Page, toast = ''): Came => came({ toast, page });
/** The press first, then the page as it leaves it; what came of it in the Chronicle's words, or the sect's own chronicle's. */
function pressed(g: Game, press: () => void, page: () => Page): Came {
  const top = g.state.ownSect.log[0];
  const told = chronicled(g, press);
  const log = g.state.ownSect.log;
  const fresh = log.slice(0, Math.max(0, top ? log.indexOf(top) : log.length));
  return show(page(), told || fresh.map((e) => plain(e.text)).join('\n'));
}
/** What came of something, on a page of its own. */
const outcome = (title: string, text: (string | null | undefined)[], to: string): Page => ({ title, sub: '', text: text.flatMap((t) => (t ? [plain(t)] : [])), notes: [], buttons: [back(to, 'Continue')] });

export function ownSectHome(g: Game): Page {
  const s = g.state;
  if (!isUnlocked(s, 'ownSect')) return { title: TITLE, sub: '', text: [], notes: [`${UNLOCK_BY_KEY.ownSect.requirement} before you can found one.`], buttons: [] };
  const mask = maskShut(s, 'ownSect');
  if (mask) return { title: TITLE, sub: 'In a mask', text: [mask], notes: [], buttons: [button('unmask', 'Take the mask off')] };
  return s.ownSect.founded ? standingPage(g) : foundPage(g);
}

export function ownSectPress(g: Game, id: string): Came {
  const s = g.state;
  const [verb, a = '', b = '', c = '', ...rest] = id.split(':');
  // The website shuts the whole page behind a mask; the engine shuts only three of its presses.
  if (!isUnlocked(s, 'ownSect')) return show(ownSectHome(g));
  if (maskShut(s, 'ownSect')) return verb === 'unmask' ? pressed(g, () => g.wearMask(false), () => ownSectHome(g)) : show(ownSectHome(g));
  if (!s.ownSect.founded) return foundPress(g, verb, a, b) ?? show(ownSectHome(g));
  return homePress(g, verb, a, b) ?? hallsPress(g, verb, a, b, [c, ...rest]) ?? folkPress(g, verb, a, b, c) ?? tripPress(g, verb, a, b, c) ?? abroadPress(g, verb, a, b, c) ?? show(ownSectHome(g));
}

// ---- Founding one

const ALIGNMENTS = Object.keys(ALIGNMENT_INFO) as Alignment[];
const alignmentOf = (t: string): Alignment | null => ALIGNMENTS.find((x) => x === t) ?? null;
const specialtyOf = (t: string): SpecialtyDef | null => (Object.hasOwn(SPECIALTY_BY_ID, t) ? SPECIALTY_BY_ID[t] : null);

function foundPress(g: Game, verb: string, a: string, b: string): Came | null {
  const s = g.state;
  const spec = specialtyOf(a);
  if (verb === 'spec' && spec) return show(specPage(g, spec));
  if (verb === 'found' && spec) return show(alignmentOf(b) ? raisePage(g, spec, alignmentOf(b)!) : specPage(g, spec));
  if (verb === 'raised' && spec && alignmentOf(b)) return foundBlocker(s) ? show(raisePage(g, spec, alignmentOf(b)!)) : pressed(g, () => g.foundOwnSect(spec.name, alignmentOf(b)!, spec.id), () => ownSectHome(g));
  if (verb === 'inherit' && inheritableSect(s)) return show(inheritPage(g));
  if (verb === 'inherited' && !inheritBlocker(s)) return pressed(g, () => g.inheritOwnSect(), () => ownSectHome(g));
  return null;
}

function foundPage(g: Game): Page {
  const s = g.state;
  const why = foundBlocker(s);
  const line = inheritableSect(s);
  return {
    title: 'Found a sect', sub: 'What will it be known for?', text: ['A sect is not a building. It is disciples who believe you know something they do not, and a spirit vein deep enough to keep them fed.'],
    notes: [`It costs ${stones(FOUND_COST)}. ${purse(s)}`, ...(why ? [why] : [])],
    buttons: [...(line ? [button('inherit', `Take up ${plain(line.name)}`, 'The sect you died leading waits for you')] : []), ...SPECIALTIES.map((x) => button(`spec:${x.id}`, x.name, gives(x.modifiers)))],
  };
}

function specPage(g: Game, spec: SpecialtyDef): Page {
  const why = foundBlocker(g.state);
  const like = (x: Alignment): string => andList(MORTAL_SECTS.filter((m) => m.alignment === x).map((m) => `the ${m.name}`));
  return {
    title: spec.name, sub: 'Chosen once, and it shapes everything after', text: [spec.description], notes: [`${gives(spec.modifiers)}, and more as the sect’s name grows.`, ...(why ? [why] : ['How will it stand in the world?'])],
    buttons: [...ALIGNMENTS.map((x) => button(`found:${spec.id}:${x}`, ALIGNMENT_INFO[x].name, `As ${like(x)}`)), back()],
  };
}

/** There is no typing here yet, so a sect takes the name its specialty has. */
function raisePage(g: Game, spec: SpecialtyDef, alignment: Alignment): Page {
  const s = g.state;
  const why = foundBlocker(s);
  return {
    title: `Found ${spec.name}?`, sub: ALIGNMENT_INFO[alignment].name, text: [`Your sect takes the name of what it is known for: ${spec.name}. Its name, its nature and what it is known for stay as they are for as long as it stands.`],
    notes: [`It costs ${stones(FOUND_COST)}. ${purse(s)}`], buttons: [button(`raised:${spec.id}:${alignment}`, 'Raise the first hall', why ?? '', !why), back(`spec:${spec.id}`, 'Not yet')],
  };
}

function inheritPage(g: Game): Page {
  const s = g.state;
  const line = inheritableSect(s)!;
  const why = inheritBlocker(s);
  return {
    title: `Take up ${plain(line.name)}?`, sub: '', text: [`${plain(line.name)}, the sect you died leading, waits for you: its halls, grounds and disciples.`], notes: ['It costs nothing, and you lead one sect at a time.'],
    buttons: [button('inherited', 'Take it up', why ?? '', !why), back('home', 'Not yet')],
  };
}

// ---- How it stands, and what it brings in

/** The most disciples its hall and grounds hold. */
const roomFor = (s: GameState): number => discipleCap(hallLevel(s, 'discipleHall'), s.ownSect.grounds ?? 0);
const kindsWaiting = (s: GameState): [string, number][] => Object.entries(s.ownSect.pending.items).filter(([id]) => ITEMS[id]);
const waiting = (s: GameState): boolean => s.ownSect.pending.stones > 0 || kindsWaiting(s).length > 0;
const waitingLine = (s: GameState): string => [...(s.ownSect.pending.stones > 0 ? [stones(s.ownSect.pending.stones)] : []), ...(kindsWaiting(s).length ? [`${count(kindsWaiting(s).length, 'kind')} of goods`] : [])].join(' and ');
const needy = (s: GameState): DiscipleState[] => s.ownSect.disciples.filter((d) => problemOf(s, d));
const plainName = (s: GameState): string => plain(s.ownSect.name) || TITLE;

function recruitLine(s: GameState): string {
  const wait = recruitIntervalDays(hallLevel(s, 'discipleHall'), s.ownSect.reputation) - s.ownSect.recruitDays;
  if (s.ownSect.disciples.length >= roomFor(s)) return 'The hall is full.';
  if (s.ownSect.gateOpen === false) return 'The gate is closed to newcomers.';
  return Number.isFinite(wait) ? `The next asks to join in ${days(Math.max(0, wait))}.` : 'Raise the Disciple Hall, and people will come.';
}

/** The gate against the raids that come for it, so they can see whether it would hold. */
function gateLine(s: GameState): string {
  if (s.ownSect.reputation < RAIDS_FROM_REPUTATION) return `No raids yet. The old sects will notice you at ${REPUTATION_TIERS[1].name}.`;
  const power = raidPower(s.ownSect.reputation);
  const low = Math.round(power * (1 - RAID_SWING));
  const high = Math.round(power * (1 + RAID_SWING));
  const gate = sectDefence(s);
  return `The gate stands at ${amount(gate)}, against raids of ${amount(low)} to ${amount(high)}: it ${gate >= high ? 'holds against any of them' : gate >= low ? 'holds against some' : 'cannot hold'}.`;
}

function raidLine(s: GameState): string {
  const raid = s.ownSect.raid;
  if (!raid) return '';
  const leader = raid.leader && ELDER_BY_ID[raid.leader] ? `, led by Elder ${ELDER_BY_ID[raid.leader].name},` : '';
  return `${raid.party} raiders from the ${raid.from}${leader} ${raid.endsAt === null ? `are on the road. They reach the gate in ${duration(raidSecondsLeft(s))}` : 'are at the gate now'}: its strength is ${amount(sectDefence(s))}, against a raid of ${amount(raidLeft(raid))}.`;
}

/** How the six old sects stand with it, in the few words that matter now. */
function pactLine(s: GameState): string {
  const of = (list: SectDef[]) => andList(list.map((x) => `the ${x.name}`));
  const suing = MORTAL_SECTS.filter((x) => relationOf(s, x.id).suing);
  if (suing.length) return `Beaten, ${of(suing)} ${suing.length === 1 ? 'sues' : 'sue'} for peace`;
  if (enemies(s).length) return `At war with ${of(enemies(s))}`;
  return allies(s).length ? `Allied with ${of(allies(s))}` : 'Gifts, alliances and wars';
}

function standingPage(g: Game): Page {
  const s = g.state;
  const o = s.ownSect;
  const tier = reputationTier(o.reputation);
  const ask = requestView(s);
  const step = sectFirstStep(s);
  const who = step?.uid != null ? o.disciples.find((d) => d.uid === step.uid) : undefined;
  const ready = HALLS.filter((h) => !hallUpgradeBlocker(s, h.id)).length;
  const month = monthlySectStones(s).total;
  const need = needy(s).length;
  const shut = lowerRealmsShut(s);
  return {
    title: plainName(s), sub: tier.name, text: [raidLine(s) || tier.description],
    notes: [
      `${amount(o.reputation)} reputation. ${o.disciples.length} of ${count(roomFor(s), 'disciple')}. ${recruitLine(s)}`,
      ...(o.raid ? [] : [gateLine(s)]),
      ...(month > 0 ? [`It earns about ${stones(month)} a month.`] : []),
      ...(step && !who ? [step.text] : []),
    ],
    buttons: [
      ...(ask ? [button('ask', `${ask.asker.name} asks something of you`, `Unanswered, it is taken as no in ${days(ask.daysLeft)}`)] : []),
      ...(step && who && step.duty ? [button(`order:${who.uid}:${step.duty}`, `Set ${who.name} to ${step.duty}`, step.text)] : []),
      ...(waiting(s) ? [button('collect', 'Collect what waits', waitingLine(s))] : []),
      button('folk', 'Disciples', need ? `${count(need, 'needs', 'need')} you` : ''),
      button('halls', 'Halls and grounds', ready ? `${count(ready, 'hall')} can be raised now` : ''),
      button('gate', 'The gate', `${count(o.raidsWon, 'raid')} held, ${o.raidsLost} lost`),
      button('sects', 'The six old sects', pactLine(s)),
      button('veins', 'Spirit veins', `${yourVeins(s).length} of ${VEINS.length} yours`),
      ...(shut && !outerTotal(s) ? [] : [button('realms', 'Outer disciples and the lower realms', shut ? count(outerTotal(s), 'outer disciple') : `${amount(o.conquered ?? 0)} taken`)]),
      button('shelves', 'The sect’s shelves', 'What your own halls sell you'),
      button('more', 'More of the sect', 'What it brings in, its chronicle, and disbanding it'),
    ],
  };
}

const askKey = (s: GameState): string => (s.ownSect.request ? `${s.ownSect.request.kind}.${s.ownSect.request.uid}.${s.ownSect.request.expiresDay}` : '');

function homePress(g: Game, verb: string, a: string, b: string): Came | null {
  const s = g.state;
  const home = (): Page => standingPage(g);
  if (verb === 'ask') return show(askPage(g));
  if (verb === 'reply') return a && a === askKey(s) && requestView(s)?.choices[whole(b)]?.blocker === null && /^\d$/.test(b) ? pressed(g, () => g.answerSectRequest(whole(b)), home) : show(askPage(g));
  if (verb === 'order') {
    const step = sectFirstStep(s);
    if (step?.uid == null || !step.duty || step.uid !== whole(a) || step.duty !== b) return show(home());
    const [uid, duty] = [step.uid, step.duty];
    return pressed(g, () => g.setDiscipleDuty(uid, duty), home);
  }
  if (verb === 'collect') {
    if (!waiting(s)) return show(home());
    const line = waitingLine(s);
    g.collectSectIncome();
    return show(a === 'stores' ? storesPage(g) : home(), `Yours: ${line}.`);
  }
  if (verb === 'more') return show(morePage(g));
  if (verb === 'stores') return show(storesPage(g));
  if (verb === 'auto' && (a === 'on' || a === 'off')) {
    if (!!s.ownSect.autoCollect !== (a === 'on')) g.setSectAutoCollect(a === 'on');
    return show(storesPage(g));
  }
  if (verb === 'told') return show(toldPage(s, whole(a)));
  if (verb === 'disband') return show(disbandPage(g));
  if (verb === 'disbanded') return a === String(s.ownSect.foundedAt) ? pressed(g, () => g.disbandSect(), () => ownSectHome(g)) : show(home());
  return null;
}

function askPage(g: Game): Page {
  const s = g.state;
  const view = requestView(s);
  if (!view) return standingPage(g);
  return {
    title: `${view.asker.name} asks something of you`, sub: '', text: [plain(view.text)], notes: [`Unanswered, it is taken as no in ${days(view.daysLeft)}.`],
    buttons: [...view.choices.map((c, i) => button(`reply:${askKey(s)}:${i}`, c.label, c.blocker ?? '', !c.blocker)), back('home', 'Not yet')],
  };
}

function morePage(g: Game): Page {
  const s = g.state;
  const mods = ownSectModifiers(s);
  return {
    title: plainName(s), sub: `${SPECIALTY_BY_ID[s.ownSect.specialty]?.name ?? ''}. ${ALIGNMENT_INFO[s.ownSect.alignment].name}`.replace(/^\. /, ''), text: [], notes: mods.length ? [`Leading it gives you ${gives(mods)}.`] : [],
    buttons: [button('stores', 'What it brings in'), button('told:0', 'Its chronicle'), button('disband', 'Disband the sect'), back()],
  };
}

function storesPage(g: Game): Page {
  const s = g.state;
  const { total, parts } = monthlySectStones(s);
  const kinds = kindsWaiting(s);
  const auto = !!s.ownSect.autoCollect;
  return {
    title: 'What the sect brings in', sub: total > 0 ? `About ${stones(total)} a month` : '',
    text: waiting(s) ? [`Waiting for you: ${[...(s.ownSect.pending.stones > 0 ? [stones(s.ownSect.pending.stones)] : []), ...kinds.slice(0, LONG).map(([id, qty]) => goods(id, qty)), ...(kinds.length > LONG ? [`${count(kinds.length - LONG, 'other kind')}`] : [])].join(', ')}.`] : ['Nothing waits for you.'],
    notes: [
      total > 0 ? `Each month: ${parts.map((p) => `${p.label} ${stones(p.stones)}`).join(', ')}. Raids and peace terms are extra.` : 'Raise a Treasure Vault, or take a sect’s submission, and it earns spirit stones each month.',
      ...(auto ? ['What the sect earns is sent straight to your ring.'] : []),
    ],
    buttons: [
      ...(waiting(s) ? [button('collect:stores', 'Collect it')] : []),
      button(`auto:${auto ? 'off' : 'on'}`, auto ? 'Let it wait for you here' : 'Send what it earns straight to your ring', auto ? '' : 'What waits now goes with it'),
      back('more'),
    ],
  };
}

function toldPage(s: GameState, n: number): Page {
  const { rows, more } = turn(s.ownSect.log, n, (p) => `told:${p}`);
  return { title: 'Its chronicle', sub: plainName(s), text: rows.map((e) => plain(e.text)), notes: rows.length ? [] : ['Nothing has happened here yet.'], buttons: [...more, back('more')] };
}

function disbandPage(g: Game): Page {
  const o = g.state.ownSect;
  const held = yourVeins(g.state).length;
  const also = [...(o.submitted?.length ? ['the submission of the old sects under it'] : []), ...((o.conquered ?? 0) > 0 ? [`the ${count(o.conquered ?? 0, 'lower realm')} it took`] : []), ...(held ? [`${count(held, 'spirit vein')}`] : [])];
  return {
    title: `Disband ${plainName(g.state)}?`, sub: 'It cannot be undone', text: [`The halls, the grounds and every disciple are lost, and you cannot found another for ${days(DISBAND_WAIT_DAYS)}.`],
    notes: [...(also.length ? [`Lost with it: ${andList(also)}.`] : []), 'What the sect has waiting is collected first.'], buttons: [back('more', 'Keep the sect'), button(`disbanded:${o.foundedAt}`, 'Disband it')],
  };
}

// ---- Halls, grounds and shelves

const hallOf = (t: string): HallDef | null => (Object.hasOwn(HALL_BY_ID, t) ? HALL_BY_ID[t] : null);

function hallsPress(g: Game, verb: string, a: string, b: string, more: string[]): Came | null {
  const s = g.state;
  const hall = hallOf(a);
  if (verb === 'halls') return show(hallsPage(g));
  if (verb === 'hall') return show(hall ? hallPage(g, hall) : hallsPage(g));
  if (verb === 'raise') return !hall ? show(hallsPage(g)) : b === String(hallLevel(s, hall.id)) && !hallUpgradeBlocker(s, hall.id) ? pressed(g, () => g.upgradeSectHall(hall.id), () => hallPage(g, hall)) : show(hallPage(g, hall));
  if (verb === 'grounds') return show(groundsPage(g));
  if (verb === 'expand') return a === String(s.ownSect.grounds ?? 0) && !sectGroundsBlocker(s) ? pressed(g, () => g.expandSectGrounds(), () => groundsPage(g)) : show(groundsPage(g));
  if (verb === 'herd' || verb === 'herded') {
    if (!hallLevel(s, 'beastGarden')) return show(hallsPage(g));
    const tier = whole(a);
    const top = bandCoreTier(sectBand(sectRealm(s)));
    // The website offers no tier above the band's own; the engine would take one.
    if (verb === 'herded' && tier >= 1 && tier <= top) g.setHerdCore(tier === top ? null : tier);
    return show(herdPage(g));
  }
  if (verb === 'shelves') return show(kindsPage(g));
  if (verb === 'shelf') return show(isKind(a) ? shelfPage(g, a, whole(b)) : kindsPage(g));
  if (verb === 'goods') return show(isKind(a) ? goodsPage(g, a, whole(b), more.join(':')) : kindsPage(g));
  if (verb === 'buy') {
    const [n, item] = [more[0], more.slice(1).join(':')];
    if (!isKind(a)) return show(kindsPage(g));
    const k = whole(n);
    const e = ownShelves(s).find((x) => x.itemId === item);
    // Only a number the page offers now.
    return e && steps(TAKES, s.spiritStones / e.price).includes(k) && !ownShelfBlocker(s, item, k) ? pressed(g, () => g.buyFromOwnShelf(item, k), () => goodsPage(g, a, whole(b), item)) : show(goodsPage(g, a, whole(b), item));
  }
  return null;
}

const costOf = (s: GameState, h: HallDef): string => [stones(hallUpgradeCost(h, hallLevel(s, h.id), s.player.realm)), ...hallUpgradeInputs(h, hallLevel(s, h.id)).map((i) => goods(i.itemId, i.qty))].join(', ');

function hallsPage(g: Game): Page {
  const s = g.state;
  const cap = hallCap(s.ownSect.grounds ?? 0);
  const row = (h: HallDef): Button => {
    const level = hallLevel(s, h.id);
    return button(`hall:${h.id}`, `${h.name}, ${level ? `level ${level}` : 'not built'}`, level >= cap ? 'As high as these grounds let it' : hallUpgradeBlocker(s, h.id) ? '' : level ? 'Can be raised now' : 'Can be built now');
  };
  return {
    title: 'Halls and grounds', sub: `Halls rise to level ${cap} on these grounds`, text: [], notes: [purse(s)],
    buttons: [...HALLS.map(row), button('grounds', 'The grounds', `Expanded ${s.ownSect.grounds ?? 0} of ${MAX_GROUNDS}`), back()],
  };
}

function hallPage(g: Game, h: HallDef): Page {
  const s = g.state;
  const level = hallLevel(s, h.id);
  const why = hallUpgradeBlocker(s, h.id);
  const full = level >= hallCap(s.ownSect.grounds ?? 0);
  const at = h.duty ? s.ownSect.disciples.filter((d) => d.duty === h.duty).length : 0;
  return {
    title: h.name, sub: level ? `Level ${level} of ${hallCap(s.ownSect.grounds ?? 0)}` : 'Not built', text: [plain(h.description)],
    notes: [
      `Each level: ${h.effect}.`,
      ...(h.duty && level ? [at ? `${count(at, 'disciple works', 'disciples work')} it.` : `Nobody works it. Set a disciple to ${h.duty}.`] : []),
      ...(full ? [why ?? 'Built as high as it goes.'] : [`Level ${level + 1} costs ${costOf(s, h)}.`, `You have ${[stones(s.spiritStones), ...hallUpgradeInputs(h, level).map((i) => goods(i.itemId, Math.floor(haveForCost(s, i.itemId))))].join(', ')}.`]),
    ],
    buttons: [
      ...(full ? [] : [button(`raise:${h.id}:${level}`, level ? `Raise it to level ${level + 1}` : 'Build it', why ?? '', !why)]),
      ...(h.id === 'beastGarden' && level ? [button('herd', 'What its herders bring', itemName(herdedCore(s, sectBand(sectRealm(s))).id))] : []),
      back('halls'),
    ],
  };
}

function groundsPage(g: Game): Page {
  const s = g.state;
  const done = s.ownSect.grounds ?? 0;
  const why = sectGroundsBlocker(s);
  const band = sectBand(sectRealm(s));
  return {
    title: 'The grounds', sub: `Expanded ${done} of ${MAX_GROUNDS}`,
    text: [`Halls rise to level ${hallCap(done)}, the sect houses ${count(done * 2, 'more disciple')}, and they climb as far as ${realmTitle(discipleRealmCap(done, s.player.realm))}, never past you. Once you outgrow the grounds they follow ${DISCIPLE_LAG} realms behind.`],
    notes: [
      `What the sect’s work brings in follows its strongest disciple’s realm: now ${[...band.herbs, ...band.ores, band.core].map(itemName).join(', ')}.`,
      ...(done < MAX_GROUNDS ? [`Expanding them costs ${stones(groundsCost(done, s.player.realm))}: every hall a level higher, two more disciples, and a realm further for them. ${purse(s)}`] : [why ?? '']),
    ],
    buttons: [...(done < MAX_GROUNDS ? [button(`expand:${done}`, 'Expand the grounds', why ?? '', !why)] : []), back('halls')],
  };
}

function herdPage(g: Game): Page {
  const band = sectBand(sectRealm(g.state));
  const top = bandCoreTier(band);
  const now = herdedCore(g.state, band).tier;
  return {
    title: 'What the herders bring', sub: 'The Beast Garden', text: [], notes: [`Now they bring ${itemName(coreId(now))}.`],
    buttons: [...Array.from({ length: top }, (_, i) => top - i).map((t) => button(`herded:${t}`, itemName(coreId(t)), t === top ? 'The garden’s own' : `${2 ** (top - t)} times as many`, t !== now)), back('hall:beastGarden')],
  };
}

const TAKES = [1, 5, 10];
const ALL = 'All';
/** What waits for a hall two levels higher or more: on a shelf of its own, so that it does not stand between them and what is there. */
const LATER = 'Later';
const KINDS = [ALL, ...ITEM_GROUPS.map(([name]) => name), 'Other'];
const isKind = (t: string): boolean => KINDS.includes(t) || t === LATER;
/** The shelves in kinds: what its halls stock now, cheapest first, then what they stock a level higher. */
function shelfOf(s: GameState, kind: string): OwnShelfEntry[] {
  const above = (e: OwnShelfEntry): number => Math.max(0, e.level - hallLevel(s, e.hall));
  if (kind === LATER) return ownShelves(s).filter((e) => ITEMS[e.itemId] && above(e) > 1).sort((a, b) => a.level - b.level || a.price - b.price || compareItems(a.itemId, b.itemId));
  return ownShelves(s).filter((e) => ITEMS[e.itemId] && above(e) <= 1 && (kind === ALL || itemGroup(e.itemId) === kind)).sort((a, b) => above(a) - above(b) || a.price - b.price || compareItems(a.itemId, b.itemId));
}
const laterButton = (s: GameState): Button[] => {
  const n = shelfOf(s, LATER).length;
  return n ? [button(`shelf:${LATER}:0`, `What waits for higher halls (${n})`)] : [];
};
const shelfNote = 'The Treasure Vault stocks what the old sects’ treasuries hold, and the Scripture Pavilion your path’s scrolls and those of every sect that submitted. More comes as each hall rises.';

function kindsPage(g: Game): Page {
  const s = g.state;
  const all = shelfOf(s, ALL);
  if (all.length <= LONG) return shelfPage(g, ALL, 0);
  const kinds = KINDS.slice(1).map((k) => ({ k, n: all.filter((e) => itemGroup(e.itemId) === k).length })).filter((x) => x.n);
  return { title: 'The sect’s shelves', sub: '', text: [], notes: [shelfNote, purse(s)], buttons: [...kinds.map((x) => button(`shelf:${x.k}:0`, `${x.k} (${x.n})`)), ...laterButton(s), back()] };
}

function shelfPage(g: Game, kind: string, n: number): Page {
  const s = g.state;
  const all = shelfOf(s, kind);
  const { rows, at, more } = turn(all, n, (p) => `shelf:${kind}:${p}`);
  const few = shelfOf(s, ALL).length <= LONG;
  const row = (e: OwnShelfEntry): Button => button(`goods:${kind}:${at}:${e.itemId}`, `${itemName(e.itemId)}, ${hallLevel(s, e.hall) < e.level ? `from level ${e.level} of the ${HALL_BY_ID[e.hall].name}` : stones(e.price)}`, e.from ? `From the ${SECT_BY_ID[e.from]?.name}` : '');
  return { title: 'The sect’s shelves', sub: kind === ALL ? '' : kind === LATER ? 'What waits for higher halls' : kind, text: all.length ? [] : ['Nothing of that kind.'], notes: [...(few ? [shelfNote] : []), purse(s)], buttons: [...rows.map(row), ...more, ...(few && kind === ALL ? laterButton(s) : []), few && kind === ALL ? back() : back('shelves', 'Other shelves')] };
}

function goodsPage(g: Game, kind: string, n: number, item: string): Page {
  const s = g.state;
  const e = [...shelfOf(s, ALL), ...shelfOf(s, LATER)].find((x) => x.itemId === item);
  if (!e) return kindsPage(g);
  const why = ownShelfBlocker(s, item);
  return {
    title: itemName(item), sub: `${stones(e.price)} each`, text: [ITEMS[item].description, ...itemStatLines(item)].map(plain).filter(Boolean),
    notes: [`${purse(s)} You hold ${amount(Math.floor(itemCount(s, item)))} of these.`, ...(alreadyKnows(s, item) ? ['You know what it teaches already.'] : []), ...(why ? [why] : [])],
    buttons: [...(hallLevel(s, e.hall) < e.level ? [] : steps(TAKES, s.spiritStones / e.price)).map((k) => button(`buy:${kind}:${n}:${k}:${item}`, `Take ${amount(k)} for ${stones(e.price * k)}`, '', !ownShelfBlocker(s, item, k))), back(`shelf:${kind}:${n}`, 'Back to the shelf')],
  };
}

// ---- Disciples

const discipleOf = (s: GameState, t: string): DiscipleState | undefined => (whole(t) ? s.ownSect.disciples.find((d) => d.uid === whole(t)) : undefined);
const dutyOf = (t: string): (typeof DUTIES)[number] | undefined => DUTIES.find((x) => x.id === t);
/** The hall a duty works, while it is not built: nothing comes of the duty yet. */
const unbuilt = (s: GameState, duty: Duty): HallDef | undefined => HALLS.find((h) => h.duty === duty && hallLevel(s, h.id) === 0);

const SORTS: Record<string, { name: string; by: (a: DiscipleState, b: DiscipleState) => number }> = {
  joined: { name: 'Oldest first', by: () => 0 },
  realm: { name: 'Highest realm first', by: (a, b) => b.realm - a.realm || b.progress - a.progress },
  root: { name: 'Best root first', by: (a, b) => GATE_ROOTS.indexOf(b.grade) - GATE_ROOTS.indexOf(a.grade) },
  loyalty: { name: 'Least loyal first', by: (a, b) => a.loyalty - b.loyalty },
  name: { name: 'By name', by: (a, b) => a.name.localeCompare(b.name) },
};
type Sort = keyof typeof SORTS;
const sortOf = (t: string): Sort => (Object.hasOwn(SORTS, t) ? t : 'joined');

/** Those a list shows: everyone, those who need them, or those at one duty. */
const among = (s: GameState, which: string): DiscipleState[] => (which === 'needs' ? needy(s) : dutyOf(which) ? s.ownSect.disciples.filter((d) => d.duty === which) : s.ownSect.disciples);

function awayLine(s: GameState, d: DiscipleState): string {
  if (!d.away) return '';
  const doing = d.away.kind === 'leave' ? 'Gone home' : `${d.away.kind === 'hunt' ? 'Hunting in' : d.away.kind === 'escort' ? 'Escorting a caravan through' : 'Carrying your word to'} ${regionName(d.away.regionId ?? '')}`;
  return `${doing}, back in ${days(Math.max(0, d.away.untilDay - today(s)))}`;
}

function folkPress(g: Game, verb: string, a: string, b: string, c: string): Came | null {
  const s = g.state;
  if (verb === 'folk') return show(folkPage(g));
  if (verb === 'list') return show(listPage(g, a, sortOf(b), whole(c)));
  if (verb === 'duties') return show(dutiesPage(g));
  if (verb === 'feast') return banquetBlocker(s) ? show(folkPage(g)) : pressed(g, () => g.holdBanquet(), () => folkPage(g));
  if (verb === 'tourney') return show(tourneyPage(g));
  if (verb === 'ring') {
    if (sectTournamentBlocker(s)) return show(tourneyPage(g));
    let report = null as SectTournamentReport | null;
    const told = chronicled(g, () => (report = g.holdSectTournament()));
    return show(report ? reportPage(s, report) : folkPage(g), told);
  }
  if (verb === 'gate') return show(gatePage(g));
  if (verb === 'newcomers' && (a === 'on' || a === 'off')) return (s.ownSect.gateOpen !== false) === (a === 'on') ? show(gatePage(g)) : pressed(g, () => g.setSectGate(a === 'on'), () => gatePage(g));
  if (verb === 'roots') return show(rootsPage(g));
  if (verb === 'root') {
    const root = GATE_ROOTS.find((x) => x === a) ?? null;
    if (root || a === 'any') g.setGateRoot(root === GATE_ROOTS[0] ? null : root);
    return show(rootsPage(g));
  }
  if (!['one', 'duty', 'set', 'gifts', 'offer', 'hand', 'story', 'hold', 'own', 'owned', 'expel', 'gone'].includes(verb)) return null;
  const d = discipleOf(s, a);
  if (!d) return show(folkPage(g));
  const theirs = (): Page => (discipleOf(s, a) ? onePage(g, d) : folkPage(g));
  switch (verb) {
    case 'duty': return show(dutyPage(g, d));
    case 'set': {
      const duty = dutyOf(b)?.id;
      return duty && duty !== d.duty ? pressed(g, () => g.setDiscipleDuty(d.uid, duty), theirs) : show(duty ? theirs() : dutyPage(g, d));
    }
    case 'gifts': return show(giftsPage(g, d, whole(b)));
    case 'offer': return show(offerPage(g, d, b, whole(c)));
    // The website offers nothing locked in the ring; the engine would take it.
    case 'hand': return nurtureItems(s).includes(b) && !discipleGiftBlocker(s, d.uid, b, Date.now()) ? pressed(g, () => g.giveToDisciple(d.uid, b), theirs) : show(offerPage(g, d, b, 0));
    case 'story': return show(storyPage(s, d));
    case 'hold': if ((b === 'on' || b === 'off') && isHeld(s, sectKey(d.uid)) !== (b === 'on')) g.holdBack(sectKey(d.uid), b === 'on'); return show(theirs());
    case 'own': return show(promoteBlocker(s, d.uid) ? theirs() : ownPage(d));
    case 'owned': return promoteBlocker(s, d.uid) ? show(theirs()) : pressed(g, () => g.promoteSectDisciple(d.uid), () => folkPage(g));
    case 'expel': return show(expelPage(g, d));
    // Sent home as a newcomer, nobody minds; a day later the rest would. The one they were shown is the one they get.
    case 'gone': return b === (isNewcomer(s, d) ? 'new' : 'old') ? pressed(g, () => g.expelSectDisciple(d.uid), () => folkPage(g)) : show(expelPage(g, d));
    default: {
      const [sort, n] = c.split('.');
      return show(onePage(g, d, b ? `list:${b}:${sortOf(sort)}:${whole(n)}` : 'folk'));
    }
  }
}

function folkPage(g: Game): Page {
  const s = g.state;
  const all = s.ownSect.disciples;
  const need = needy(s).length;
  const banquet = banquetBlocker(s);
  const ring = sectTournamentBlocker(s);
  if (!all.length) {
    return {
      title: 'Disciples', sub: 'Nobody yet', text: ['Word travels slowly at first, and the ones who come early are rarely the ones with talent. They are the ones with nowhere else to go.'],
      notes: [recruitLine(s), dayNote()], buttons: [button('gate', 'Who the gate takes in'), back()],
    };
  }
  return {
    title: 'Disciples', sub: `${all.length} of ${roomFor(s)}. ${recruitLine(s)}`, text: [],
    notes: [
      ...rosterGroups(s).filter((r) => !r.warn).map((r) => `${r.label}: ${r.line}`),
      loyaltyRises(s) ? `Loyalty rises about ${LOYALTY_DRIFT_UP} a day while your sect’s name stands.` : `With no name yet and no good karma, loyalty falls about ${LOYALTY_DRIFT_DOWN} a day. Reputation or good deeds turn it.`,
      ...(canTakeDisciples(s) ? [`A disciple at loyalty ${PROMOTE_LOYALTY} can be taken as your own.`] : []),
    ],
    buttons: [
      ...(need ? [button('list:needs:joined:0', 'Those who need you', count(need, 'disciple'))] : []),
      button('list:all:joined:0', 'Everyone'),
      button('duties', 'By their duty'),
      ...(all.filter((d) => !d.away).length > 1 ? [button('several:0:', 'Send several on one errand')] : []),
      button('feast', `Hold a banquet, ${stones(banquetCost(s))}`, banquet ?? `${BANQUET_LOYALTY} loyalty to everyone at home, once in ${days(BANQUET_EVERY_DAYS)}`, !banquet),
      button('tourney', 'The sect tournament', ring ?? 'Once a month, for a purse you put up'),
      button('gate', 'Who the gate takes in'),
      back(),
    ],
  };
}

function dutiesPage(g: Game): Page {
  const s = g.state;
  const at = DUTIES.map((x) => ({ x, n: among(s, x.id).length })).filter((r) => r.n);
  return { title: 'By their duty', sub: '', text: [], notes: at.length ? [] : ['Nobody yet.'], buttons: [...at.map(({ x, n }) => button(`list:${x.id}:joined:0`, `${x.name} (${n})`, unbuilt(s, x.id) ? `The ${unbuilt(s, x.id)!.name} is not built` : x.description)), back('folk')] };
}

function listPage(g: Game, which: string, sort: Sort, n: number): Page {
  const s = g.state;
  const all = [...among(s, which)].sort(SORTS[sort].by);
  if (!all.length) return folkPage(g);
  const key = which === 'needs' || dutyOf(which) ? which : 'all';
  const { rows, at, more } = turn(all, n, (p) => `list:${key}:${sort}:${p}`);
  const names = Object.keys(SORTS);
  const next = names[(names.indexOf(sort) + 1) % names.length];
  const row = (d: DiscipleState): Button => button(`one:${d.uid}:${key}:${sort}.${at}`, `${d.name}, ${REALMS[d.realm]?.name ?? ''}`, problemOf(s, d) ? sentence(problemOf(s, d)!) : awayLine(s, d) || `${dutyOf(d.duty)?.name ?? ''}. Loyalty ${Math.round(d.loyalty)}`);
  return {
    title: key === 'needs' ? 'Those who need you' : dutyOf(key)?.name ?? 'Everyone', sub: count(all.length, 'disciple'), text: [], notes: [],
    buttons: [...rows.map(row), ...more, ...(all.length > 1 ? [button(`list:${key}:${next}:0`, `Order: ${SORTS[sort].name.toLowerCase()}`, `Press for ${SORTS[next].name.toLowerCase()}`)] : []), back('folk')],
  };
}

/** One of them. `to`: the list they were found on, for the way back. */
function onePage(g: Game, d: DiscipleState, to = 'folk'): Page {
  const s = g.state;
  const o = s.ownSect;
  const trait = traitOf(d);
  const nature = NATURE_BY_ID[d.trait];
  const bond = d.bond && o.disciples.find((x) => x.uid === d.bond!.uid);
  const heard = s.natures?.notes[sectKey(d.uid)]?.at(-1);
  const held = isHeld(s, sectKey(d.uid));
  const gift = nurtureItems(s)[0];
  const says = discipleSays(s, d);
  const errand = d.away?.kind === 'leave' ? '' : d.away ? awayLine(s, d) : d.errand ? `Last: ${ERRANDS[d.errand.kind].name.toLowerCase()} in ${regionName(d.errand.regionId)}` : 'Hunt, guard a caravan, or carry your word';
  return {
    title: d.name, sub: `${REALMS[d.realm]?.name ?? ''}. ${ROOT_GRADES[d.grade].name}. Loyalty ${Math.round(d.loyalty)}`, text: d.away ? [`${awayLine(s, d)}.`] : [`“${plain(says.first ?? says.rest[0])}”`],
    notes: [
      `${trait.name}. ${trait.effect}${nature ? ` Glad of ${nature.likes.map((x) => DEED_WORDS[x]).join(', ')}; minds ${nature.dislikes.map((x) => DEED_WORDS[x]).join(', ')}.` : ''}`,
      ...(problemOf(s, d) ? [`${sentence(problemOf(s, d)!)}.`] : []),
      ...(bond ? [`${d.bond!.kind === 'sworn' ? 'Sworn sibling of' : 'Rival of'} ${bond.name}.`] : []),
      ...(heard ? [plain(heard.text)] : []),
      ...(held ? ['Held back from orders to everyone.'] : []),
    ],
    buttons: [
      button(`duty:${d.uid}`, `Duty: ${dutyOf(d.duty)?.name.toLowerCase() ?? d.duty}`, `Worth ${discipleOutput(d.realm, d.grade).toFixed(1)} at it`),
      ...(d.away?.kind === 'leave' ? [] : [button(`errands:${d.uid}`, 'Errands', errand)]),
      ...(gift && !d.away ? [button(`gifts:${d.uid}:0`, 'Give them something', discipleGiftBlocker(s, d.uid, gift, Date.now()) ?? 'Once a day')] : []),
      ...(d.story.length ? [button(`story:${d.uid}`, 'Their story')] : []),
      ...(canTakeDisciples(s) && d.loyalty >= PROMOTE_LOYALTY ? [button(`own:${d.uid}`, 'Take them as your own disciple', promoteBlocker(s, d.uid) ?? '', !promoteBlocker(s, d.uid))] : []),
      button(`hold:${d.uid}:${held ? 'off' : 'on'}`, held ? 'Stop holding them back' : 'Hold them back', 'From orders to everyone'),
      button(`expel:${d.uid}`, isNewcomer(s, d) ? 'Send them home' : 'Expel them'),
      back(to),
    ],
  };
}

function dutyPage(g: Game, d: DiscipleState): Page {
  const s = g.state;
  const now = dutyOf(d.duty);
  return {
    title: `A duty for ${d.name}`, sub: now ? `Now: ${now.name.toLowerCase()}` : '', text: [], notes: d.away ? ['They take it up when they are back.'] : [],
    buttons: [...DUTIES.map((x) => button(`set:${d.uid}:${x.id}`, x.name, unbuilt(s, x.id) ? `Build the ${unbuilt(s, x.id)!.name} first, or nothing comes of it` : x.description, x.id !== d.duty)), back(`one:${d.uid}`)],
  };
}

function giftsPage(g: Game, d: DiscipleState, n: number): Page {
  const s = g.state;
  const all = nurtureItems(s);
  if (!all.length || d.away) return onePage(g, d);
  const { rows, at, more } = turn(all, n, (p) => `gifts:${d.uid}:${p}`);
  return {
    title: `Something for ${d.name}`, sub: '', text: [], notes: [discipleGiftBlocker(s, d.uid, rows[0], Date.now()) ?? 'A pill, a Dao catalyst or a scroll, once a day. It helps them on, and they will remember it.'],
    buttons: [...rows.map((id) => button(`offer:${d.uid}:${id}:${at}`, `${itemName(id)} (${amount(s.bank[id])})`)), ...more, back(`one:${d.uid}`)],
  };
}

function offerPage(g: Game, d: DiscipleState, item: string, n: number): Page {
  const s = g.state;
  if (!nurtureItems(s).includes(item)) return giftsPage(g, d, n);
  const why = discipleGiftBlocker(s, d.uid, item, Date.now());
  return {
    title: `Give ${d.name} ${itemName(item)}?`, sub: '', text: [plain(ITEMS[item].description)],
    notes: [why ?? `You have ${amount(s.bank[item])}. One is given, and gone.`, ...(!why && removalHoldsUp(s, item, 1) ? ['Your queue is counting on this one: give it and a queued craft waits.'] : [])],
    buttons: [back(`gifts:${d.uid}:${n}`, 'Keep it'), button(`hand:${d.uid}:${item}`, 'Give it', '', !why)],
  };
}

function storyPage(s: GameState, d: DiscipleState): Page {
  const ago = (day: number): string => (today(s) - day <= 0 ? 'today' : today(s) - day === 1 ? 'yesterday' : `${days(today(s) - day)} ago`);
  return { title: d.name, sub: 'Their story', text: [...d.story].reverse().slice(0, LONG).map((m) => `${plain(m.text)} (${ago(m.day)})`), notes: d.story.length ? [] : ['Nothing yet.'], buttons: [back(`one:${d.uid}`)] };
}

const ownPage = (d: DiscipleState): Page => ({
  title: `Take ${d.name} as your own disciple?`, sub: '', text: ['They leave the sect’s register for your side, with their name, their talent and their realm, though never as high as yours.'], notes: ['The rest of the sect sees loyalty rewarded. You teach them from the page of your masters and disciples.'],
  buttons: [back(`one:${d.uid}`, 'Leave them where they are'), button(`owned:${d.uid}`, 'Take them as your own')],
});

function expelPage(g: Game, d: DiscipleState): Page {
  const fresh = isNewcomer(g.state, d);
  return {
    title: fresh ? `Send ${d.name} home?` : `Expel ${d.name}?`, sub: '', text: ['They will not come back.'], notes: [fresh ? `Sent home in their first ${days(NEWCOMER_DAYS)}, it is no loss to anyone’s loyalty.` : 'The rest wonder who is next: everyone’s loyalty falls.'],
    buttons: [back(`one:${d.uid}`, 'Keep them'), button(`gone:${d.uid}:${fresh ? 'new' : 'old'}`, fresh ? 'Send them home' : 'Expel them')],
  };
}

// ---- The tournament, and the gate

function tourneyPage(g: Game): Page {
  const s = g.state;
  const why = sectTournamentBlocker(s);
  return {
    title: 'The sect tournament', sub: 'Once a month', text: [`Every disciple at home fights, ${SECT_TOURNAMENT_MIN} or more of them, for a purse you put up. The champion climbs and is loyal for it, and everyone who fights learns a little.`],
    notes: [`The purse is ${stones(sectTournamentPurse(s))}. ${purse(s)}`, `Your sect’s reputation rises for each of the first ${TOURNAMENT_REPUTATION_CAP} you hold.`], buttons: [button('ring', 'Open the ring', why ?? '', !why), back('folk', 'Not now')],
  };
}

function reportPage(s: GameState, r: SectTournamentReport): Page {
  const name = (uid: number): string => s.ownSect.disciples.find((d) => d.uid === uid)?.name ?? 'someone since gone';
  const bouts = (round: SectTournamentReport['rounds'][number]): string => [...round.slice(0, LONG).map((b) => `${name(b.winner)} beat ${name(b.winner === b.a ? b.b : b.a)}`), ...(round.length > LONG ? [`and ${round.length - LONG} more`] : [])].join('; ');
  return { title: `Champion: ${name(r.champion)}`, sub: 'The sect tournament', text: r.rounds.map((round, i) => `${i === r.rounds.length - 1 ? 'Final' : `Round ${i + 1}`}: ${bouts(round)}.`), notes: [], buttons: [back('folk', 'Continue')] };
}

function gatePage(g: Game): Page {
  const s = g.state;
  const o = s.ownSect;
  const guards = among(s, 'guarding').filter((d) => !d.away).length;
  const open = o.gateOpen !== false;
  const help = allyHelp(s);
  const raids = o.reputation >= RAIDS_FROM_REPUTATION;
  return {
    title: 'The gate', sub: `${count(o.raidsWon, 'raid')} held, ${o.raidsLost} lost`, text: [raidLine(s), o.lastRaid ? `The last raid: ${plain(o.lastRaid.text)}` : ''].filter(Boolean),
    notes: [
      gateLine(s), ...(raids && !o.raid ? [`The next raid sets out in ${days(Math.max(0, raidEvery(s) - o.raidDays))}.`] : []),
      `${guards ? count(guards, 'disciple stands', 'disciples stand') : 'Nobody stands'} the walls.${help > 0 ? ` Your allies add ${amount(help)}.` : ''}`,
      open ? `Those who come asking are taken in. ${recruitLine(s)}` : 'The gate is closed. Nobody new comes up the mountain until you open it.',
      dayNote(),
    ],
    buttons: [
      button('hall:guardianFormation', 'The Guardian Formation', hallLevel(s, 'guardianFormation') ? `Level ${hallLevel(s, 'guardianFormation')}` : 'Not built'),
      button(`newcomers:${open ? 'off' : 'on'}`, open ? 'Close the gate to newcomers' : 'Open the gate to newcomers'),
      ...(open ? [button('roots', 'The weakest root it takes', o.gateRoot ? ROOT_GRADES[o.gateRoot].name : 'Anyone')] : []),
      back(),
    ],
  };
}

function rootsPage(g: Game): Page {
  const now = g.state.ownSect.gateRoot ?? null;
  return {
    title: 'The weakest root the gate takes', sub: now ? ROOT_GRADES[now].name : 'Anyone', text: [], notes: ['Those below it are turned away, so fewer come, and better.'],
    buttons: [button('root:any', 'Anyone', '', now !== null), ...GATE_ROOTS.slice(1).map((r) => button(`root:${r}`, ROOT_GRADES[r].name, '', r !== now)), back('gate')],
  };
}

// ---- Errands: one disciple or several, where to, and what it leaves at the gate

const KINDS_OF = Object.keys(ERRANDS) as ErrandKind[];
const kindOf = (t: string): ErrandKind | null => KINDS_OF.find((k) => k === t) ?? null;
/** Those named in a button's id who are still in the sect, each once and in the sect's order. */
const uidsOf = (s: GameState, t: string): number[] => {
  const asked = new Set(t.split('.').map(whole));
  return s.ownSect.disciples.filter((d) => asked.has(d.uid)).map((d) => d.uid);
};
const homeOf = (s: GameState): DiscipleState[] => s.ownSect.disciples.filter((d) => !d.away);

function tripPress(g: Game, verb: string, a: string, b: string, c: string): Came | null {
  const s = g.state;
  const atHome = (t: string): number[] => uidsOf(s, t).filter((uid) => homeOf(s).some((d) => d.uid === uid));
  if (verb === 'several') return show(severalPage(g, whole(a), atHome(b)));
  if (verb === 'everyone') return show(severalPage(g, 0, homeOf(s).filter((d) => !isHeld(s, sectKey(d.uid))).map((d) => d.uid)));
  if (verb === 'repeat') {
    const d = discipleOf(s, a);
    if (d?.errand && (b === 'on' || b === 'off')) g.setErrandRepeat(d.uid, b === 'on');
    return show(d ? errandsPage(g, [d.uid]) : folkPage(g));
  }
  if (verb !== 'errands' && verb !== 'places' && verb !== 'trip' && verb !== 'go') return null;
  const one = discipleOf(s, a);
  if (one?.away) return show(one.away.kind === 'leave' ? onePage(g, one) : errandsPage(g, [one.uid]));
  const uids = atHome(a);
  const kind = kindOf(b);
  if (!uids.length) return show(folkPage(g));
  if (verb === 'errands' || !kind) return show(errandsPage(g, uids));
  if (verb === 'places') return show(placesPage(g, uids, kind, whole(c)));
  const trip = errandChoices(s, uids[0]).find((x) => x.kind === kind && x.regionId === c);
  if (!trip) return show(placesPage(g, uids, kind, 0));
  if (verb === 'trip' || !canGo(s, uids, kind, c).length) return show(tripPage(g, uids, kind, c, trip.label));
  if (uids.length === 1) return pressed(g, () => g.sendOnErrand(uids[0], kind, c), () => (one ? onePage(g, one) : folkPage(g)));
  const r = g.sendSeveralOnErrand(uids, kind, c);
  return show(folkPage(g), `${amount(r.sent)} sent${r.refused.length ? `; ${andList(r.refused)} could not go on it` : ''}.`);
}

/** Who of them would go: those nothing keeps, in the sect's order, until as many are out as it can spare. */
const canGo = (s: GameState, uids: number[], kind: ErrandKind, region: string): number[] => uids.filter((uid) => !errandBlocker(s, uid, kind, region)).slice(0, Math.max(0, errandSlots(hallLevel(s, 'discipleHall')) - onErrands(s)));
const slotsLine = (s: GameState): string => `The sect can spare ${amount(errandSlots(hallLevel(s, 'discipleHall')))} at once; ${amount(onErrands(s))} ${onErrands(s) === 1 ? 'is' : 'are'} out.`;

function severalPage(g: Game, n: number, ticked: number[]): Page {
  const s = g.state;
  const all = homeOf(s);
  if (all.length < 2) return folkPage(g);
  const key = (uids: number[]): string => uids.join('.');
  const { rows, at, more } = turn(all, n, (p) => `several:${p}:${key(ticked)}`);
  const row = (d: DiscipleState): Button => {
    const on = ticked.includes(d.uid);
    const next = all.filter((x) => (x.uid === d.uid ? !on : ticked.includes(x.uid))).map((x) => x.uid);
    return button(`several:${at}:${key(next)}`, `${on ? 'Goes: ' : ''}${d.name}`, `${dutyOf(d.duty)?.name ?? ''}${isHeld(s, sectKey(d.uid)) ? '. Held back' : ''}`);
  };
  return {
    title: 'Send several on one errand', sub: ticked.length ? `${amount(ticked.length)} chosen` : 'Choose who goes', text: [], notes: [slotsLine(s), 'Their duties at home pause while they are away.'],
    buttons: [...rows.map(row), ...more, ticked.length ? button(`errands:${key(ticked)}`, 'Choose the errand') : button('everyone', 'Everyone not held back'), back('folk')],
  };
}

const whoGoes = (s: GameState, uids: number[]): string => (uids.length === 1 ? (s.ownSect.disciples.find((d) => d.uid === uids[0])?.name ?? '') : count(uids.length, 'disciple'));
const fromWhom = (uids: number[]): Button => (uids.length === 1 ? back(`one:${uids[0]}`) : back(`several:0:${uids.join('.')}`));

function errandsPage(g: Game, uids: number[]): Page {
  const s = g.state;
  const d = uids.length === 1 ? s.ownSect.disciples.find((x) => x.uid === uids[0]) : undefined;
  const who = uids.join('.');
  const last = d?.errand;
  const repeat = d && last ? [button(`repeat:${d.uid}:${last.repeat ? 'off' : 'on'}`, last.repeat ? 'Do not set out on it again when back' : 'Set out on it again when back', last.repeat ? 'Now they go again by themselves' : '')] : [];
  if (d?.away) return { title: 'An errand', sub: d.name, text: [`${awayLine(s, d)}.`], notes: [], buttons: [...repeat, back(`one:${d.uid}`)] };
  const choices = errandChoices(s, uids[0]);
  const again = last && choices.find((x) => x.kind === last.kind && x.regionId === last.regionId);
  return {
    title: 'An errand', sub: whoGoes(s, uids), text: choices.length ? [] : ['There is nowhere you have been that they could be sent.'], notes: [slotsLine(s), 'Their duties at home pause while they are away.', dayNote()],
    buttons: [
      ...(again ? [button(`trip:${who}:${again.kind}:${again.regionId}`, again.label, 'Their last errand')] : []),
      ...KINDS_OF.filter((k) => choices.some((x) => x.kind === k)).map((k) => button(`places:${who}:${k}:0`, ERRANDS[k].name, `${days(ERRANDS[k].days)}. ${ERRANDS[k].description}`)),
      ...repeat, fromWhom(uids),
    ],
  };
}

function placesPage(g: Game, uids: number[], kind: ErrandKind, n: number): Page {
  const who = uids.join('.');
  const all = errandChoices(g.state, uids[0]).filter((x) => x.kind === kind);
  if (!all.length) return errandsPage(g, uids);
  const { rows, more } = turn(all, n, (p) => `places:${who}:${kind}:${p}`);
  return { title: ERRANDS[kind].name, sub: whoGoes(g.state, uids), text: [], notes: [], buttons: [...rows.map((x) => button(`trip:${who}:${kind}:${x.regionId}`, x.label, kind === 'envoy' ? `In ${regionName(x.regionId)}` : '')), ...more, back(`errands:${who}`)] };
}

function tripPage(g: Game, uids: number[], kind: ErrandKind, region: string, label: string): Page {
  const s = g.state;
  const who = uids.join('.');
  const go = canGo(s, uids, kind, region);
  const why = go.length ? null : errandBlocker(s, uids[0], kind, region);
  const stay = uids.filter((uid) => !go.includes(uid)).map((uid) => s.ownSect.disciples.find((d) => d.uid === uid)?.name ?? '');
  return {
    title: label, sub: `${whoGoes(s, uids)}, ${days(ERRANDS[kind].days)}`, text: [ERRANDS[kind].description],
    notes: [...(go.length ? [dispatchLine(dispatchOutlook(s, go, kind))] : []), ...(uids.length > 1 ? [slotsLine(s), ...(go.length && stay.length ? [`${count(stay.length, 'of them')} could not go on it.`] : [])] : [])],
    buttons: [button(`go:${who}:${kind}:${region}`, uids.length === 1 ? 'Send them' : 'Send those who can go', why ?? '', !why), back(`places:${who}:${kind}:0`, 'Somewhere else')],
  };
}

// ---- The six old sects, the spirit veins and the lower realms

const oldSect = (t: string): SectDef | null => MORTAL_SECTS.find((x) => x.id === t) ?? null;
const veinOf = (t: string): VeinDef | null => (Object.hasOwn(VEIN_BY_ID, t) ? VEIN_BY_ID[t] : null);
const TERMS: PeaceTerm[] = ['tribute', 'disciples', 'vein', 'submit'];
const termOf = (t: string): PeaceTerm | null => TERMS.find((x) => x === t) ?? null;
/** What an assault was offered for: every one moves karma, so one already made is another. */
const assaultKey = (s: GameState): string => `${Math.round(s.player.karma)}.${s.ownSect.disciples.length}`;

function abroadPress(g: Game, verb: string, a: string, b: string, c: string): Came | null {
  const s = g.state;
  if (verb === 'sects') return show(sectsPage(g));
  if (verb === 'veins') return show(veinsPage(g));
  if (verb === 'realms') return show(realmsPage(g));
  if (/^heir/.test(verb)) {
    const under = (art: string): SectDef | undefined => MORTAL_SECTS.find((x) => (s.ownSect.submitted ?? []).includes(x.id) && founderArt(x.id)?.id === art);
    return heirPress(g, [verb, a, b].filter(Boolean).join(':'), (art) => !!under(art), (art) => back(`sect:${under(art)?.id}`)) ?? show(sectsPage(g));
  }
  if (verb === 'vein' || verb === 'assault' || verb === 'seize') {
    const v = veinOf(a);
    if (!v) return show(veinsPage(g));
    if (verb === 'vein' || assaultBlocker(s, g, v.id)) return show(veinPage(g, v));
    if (verb === 'assault' || b !== assaultKey(s)) return show(assaultPage(g, v));
    let text: string | undefined;
    const told = chronicled(g, () => (text = g.assaultVein(v.id)?.text));
    return show(outcome(v.name, [text], 'veins'), told);
  }
  if (verb === 'march') return show(campaignBlocker(s) ? realmsPage(g) : marchPage(g));
  if (verb === 'marched') {
    if (campaignBlocker(s) || a !== String(s.ownSect.conquered ?? 0)) return show(realmsPage(g));
    const r = g.marchOnLowerRealm();
    return show(outcome('The lower realms', [r?.text], 'realms'));
  }
  if (!['sect', 'gift', 'ally', 'end', 'ended', 'war', 'declared', 'strike', 'struck', 'peace', 'paid', 'term', 'named', 'elites', 'elite'].includes(verb)) return null;
  const sect = oldSect(a);
  if (!sect) return show(sectsPage(g));
  const { id } = sect;
  const its = (): Page => sectPage(g, sect);
  const allied = relationOf(s, id).pact === 'ally';
  switch (verb) {
    case 'gift': return giftBlocker(s, id) ? show(its()) : pressed(g, () => g.sendSectGift(id), its);
    case 'ally': return allianceBlocker(s, id) ? show(its()) : pressed(g, () => g.proposeAlliance(id), its);
    case 'end': return show(allied ? endPage(sect) : its());
    case 'ended': return allied ? pressed(g, () => g.endAlliance(id), its) : show(its());
    case 'war': return show(warBlocker(s, id) ? its() : warPage(g, sect));
    case 'declared': return warBlocker(s, id) ? show(its()) : pressed(g, () => g.declareWar(id), its);
    case 'strike': return show(strikeBlocker(s, id, sectMight(s, g)) ? its() : strikePage(g, sect));
    case 'struck': return strikeBlocker(s, id, sectMight(s, g)) ? show(its()) : show(outcome(sect.name, [g.strikeAtSect(id)?.text], `sect:${id}`));
    case 'peace': return show(peaceBlocker(s, id) ? its() : peacePage(g, sect));
    case 'paid': return peaceBlocker(s, id) ? show(its()) : pressed(g, () => g.makePeace(id), its);
    case 'term': case 'named': {
      const term = termOf(b);
      if (!term || termsBlocker(s, id, term)) return show(its());
      return verb === 'term' ? show(termPage(g, sect, term)) : show(outcome(sect.name, [g.takePeaceTerms(id, term)], `sect:${id}`));
    }
    case 'elites': return show(eliteBlocker(s, id) ? its() : elitesPage(g, sect));
    // The three change with the month: the one they were shown, or nobody.
    case 'elite': return /^\d$/.test(b) && !eliteBlocker(s, id) && eliteCandidates(s, id)[whole(b)]?.name === c ? pressed(g, () => g.takeElite(id, whole(b)), its) : show(eliteBlocker(s, id) ? its() : elitesPage(g, sect));
    default: return show(its());
  }
}

function sectsPage(g: Game): Page {
  const s = g.state;
  const row = (x: SectDef): Button => {
    const r = relationOf(s, x.id);
    const under = (s.ownSect.submitted ?? []).includes(x.id);
    return button(`sect:${x.id}`, x.name, `${r.suing ? 'They sue for peace. ' : r.pact === 'ally' ? 'Allied. ' : r.pact === 'war' ? 'At war. ' : ''}${under ? 'Submitted to you. ' : ''}${regardLabel(r.regard)} (${Math.round(r.regard)})`);
  };
  return {
    title: 'The six old sects', sub: '', text: [],
    notes: [`Gifts, and a disciple sent with your word, raise their regard. At ${ALLY_AT} they will ally with you: an ally never raids you, and stands at your gate when somebody else does. Below ${ALLY_LAPSE} an alliance lapses.`],
    buttons: [...MORTAL_SECTS.map(row), back()],
  };
}

function sectPage(g: Game, x: SectDef): Page {
  const s = g.state;
  const r = relationOf(s, x.id);
  const might = sectMight(s, g);
  const [gift, ally, strike, peace] = [giftBlocker(s, x.id), allianceBlocker(s, x.id), strikeBlocker(s, x.id, might), peaceBlocker(s, x.id)];
  const elite = eliteBlocker(s, x.id);
  const under = (s.ownSect.submitted ?? []).includes(x.id);
  const art = under ? founderArt(x.id) : null;
  const vein = veinOfferedBy(s, x.id);
  const LABEL: Record<PeaceTerm, string> = { tribute: `Their tribute, ${stones(peaceTribute(s))}`, disciples: `${TERMS_DISCIPLES} of their disciples`, vein: vein ? vein.name : 'A spirit vein', submit: 'Their submission' };
  return {
    title: x.name, sub: `${r.pact === 'ally' ? 'Allied. ' : r.pact === 'war' ? 'At war. ' : ''}${regardLabel(r.regard)} (${Math.round(r.regard)})`, text: r.suing ? ['Beaten, they sue for peace. Name your terms.'] : [],
    notes: [
      ...(r.pact === 'war' ? [`${r.wins} of ${count(WINS_FOR_PEACE, 'strike')} won. Then they sue for peace.`] : [`Their regard settles at ${regardBase(s, x.id)}.`]),
      ...(under ? [`They have submitted to your sect. They pay ${stones(submittedTribute(s))} a month, teach yours something of what they know (${gives(x.modifiers.map((m) => ({ key: m.key, value: m.value * SUBMITTED_SHARE })))}), and their founder’s trial, library and gear are open to you.`] : []),
    ],
    buttons: [
      ...(r.suing ? TERMS.map((t) => button(`term:${x.id}:${t}`, LABEL[t], termsBlocker(s, x.id, t) ?? '', !termsBlocker(s, x.id, t))) : r.pact === 'war' ? [
        button(`strike:${x.id}`, `Strike at them (${chancePct(strikeOdds(might))})`, strike ?? '', !strike),
        button(`peace:${x.id}`, `Make peace for ${stones(peacePrice(s))}`, peace ?? '', !peace),
      ] : [
        button(`gift:${x.id}`, `Send a gift, ${stones(giftPrice(s))}`, gift ?? '', !gift),
        r.pact === 'ally' ? button(`end:${x.id}`, 'End the alliance') : button(`ally:${x.id}`, 'Propose an alliance', ally ?? '', !ally),
        ...(warBlocker(s, x.id) ? [] : [button(`war:${x.id}`, 'Declare war')]),
      ]),
      ...(under ? [button(`elites:${x.id}`, 'Call one of their elite disciples', elite ?? 'Once a month', !elite)] : []),
      ...(art ? [founderButton(g, art, 'Their founder’s trial')] : []),
      back('sects'),
    ],
  };
}

const endPage = (x: SectDef): Page => ({ title: 'End the alliance?', sub: x.name, text: ['They will remember it.'], notes: ['They stand at your gate no more, and may raid it.'], buttons: [back(`sect:${x.id}`, 'Keep it'), button(`ended:${x.id}`, 'End it')] });
const warPage = (g: Game, x: SectDef): Page => ({
  title: 'Declare war?', sub: x.name, text: ['Their raids will come more often.'],
  notes: [`You can strike at them every ${days(STRIKE_DAYS)}. Beaten ${WINS_FOR_PEACE} times, they sue for peace. Ending it sooner costs ${stones(peacePrice(g.state))} in reparations.`, `With what your sect can field, a strike has ${chancePct(strikeOdds(sectMight(g.state, g)))}.`],
  buttons: [back(`sect:${x.id}`, 'Keep the peace'), button(`declared:${x.id}`, 'Declare war')],
});
const strikePage = (g: Game, x: SectDef): Page => ({
  title: 'Strike at them?', sub: `${x.name}, ${chancePct(strikeOdds(sectMight(g.state, g)))}`, text: ['Won, you carry off spirit stones and something from their treasury. Thrown back, everyone at home is shaken, and their raids come sooner.'],
  notes: [fieldLine(g.state, 'strike'), `The next strike can go ${days(STRIKE_DAYS)} after this one.`], buttons: [button(`struck:${x.id}`, 'Strike'), back(`sect:${x.id}`, 'Not yet')],
});
const peacePage = (g: Game, x: SectDef): Page => ({
  title: 'Make peace?', sub: x.name, text: [`You pay ${stones(peacePrice(g.state))} in reparations, and the war is over. The strikes you won are forgotten.`], notes: [purse(g.state)],
  buttons: [back(`sect:${x.id}`, 'Fight on'), button(`paid:${x.id}`, 'Pay it')],
});

function termPage(g: Game, x: SectDef, term: PeaceTerm): Page {
  const s = g.state;
  const vein = veinOfferedBy(s, x.id);
  const TEXT: Record<PeaceTerm, string> = {
    tribute: `They pay ${stones(peaceTribute(s))}, once.`,
    disciples: `Up to ${TERMS_DISCIPLES} of their disciples come over to your sect, as many as it has room for. They will not be glad of it at first.`,
    vein: vein ? `They give up ${vein.name}. It pays ${stones(vein.stonesPerDay)} a day while you hold it.` : '',
    submit: `They submit to your sect: ${stones(submittedTribute(s))} a month, something of what they know, an elite disciple to call each month, and their founder’s trial, library and gear.`,
  };
  return { title: 'Name this term?', sub: x.name, text: [TEXT[term]], notes: ['One term, and the war is over. The others are gone.'], buttons: [back(`sect:${x.id}`, 'Think on it'), button(`named:${x.id}:${term}`, 'Name it')] };
}

const elitesPage = (g: Game, x: SectDef): Page => ({
  title: 'Their elite disciples', sub: x.name, text: [], notes: ['One may be called each month, and next month three others stand here.'],
  buttons: [...eliteCandidates(g.state, x.id).map((e, i) => button(`elite:${x.id}:${i}:${e.name}`, `Call ${e.name}`, ROOT_GRADES[e.grade].name)), back(`sect:${x.id}`)],
});

/** The odds the website shows, which are the ones assaultVein rolls (engine/systems/veins.ts). */
const veinOdds = (g: Game, v: VeinDef): number => {
  const might = sectMight(g.state, g);
  return Math.min(0.92, Math.max(0.05, might / (might + veinAssaultRequired(v.grade))));
};

function veinsPage(g: Game): Page {
  const s = g.state;
  return {
    title: 'Spirit veins', sub: `${yourVeins(s).length} of ${VEINS.length} yours. ${s.veins.seized} taken, ${s.veins.lost} lost, ${s.veins.defended} held`, text: [],
    notes: [`Your sect can field ${amount(sectMight(s, g))}: the Guardian Formation, every disciple on guarding duty, and you. Every vein you hold ties down part of it.`],
    buttons: [...VEINS.map((v) => button(`vein:${v.id}`, `${v.name}, grade ${v.grade}`, isYours(s, v.id) ? 'Yours' : `Held by the ${holderName(s, v.id)}`)), back()],
  };
}

function veinPage(g: Game, v: VeinDef): Page {
  const s = g.state;
  const mine = isYours(s, v.id);
  const why = assaultBlocker(s, g, v.id);
  return {
    title: v.name, sub: `Grade ${v.grade}. ${mine ? 'Yours' : `Held by the ${holderName(s, v.id)}`}`, text: [v.description],
    notes: [
      `Each day it gives ${[stones(v.stonesPerDay), ...v.materialsPerDay.map((m) => goods(m.itemId, m.qty))].join(', ')}, and ${v.cultivationPct}% to your own cultivation while it is yours.`,
      ...(mine ? ['Holding it ties down part of your might. They will want it back.'] : why ? [why] : [`Your sect fields ${amount(sectMight(s, g))} against ${amount(veinAssaultRequired(v.grade))}.`]),
    ],
    buttons: [...(mine || why ? [] : [button(`assault:${v.id}`, `Assault it (${chancePct(veinOdds(g, v))})`)]), back('veins')],
  };
}

const assaultPage = (g: Game, v: VeinDef): Page => ({
  title: `Move on ${v.name}?`, sub: `${chancePct(veinOdds(g, v))} with what you can field`, text: ['A failed assault costs disciples and loyalty, and taking ground by force costs karma, won or lost.'], notes: [fieldLine(g.state, 'assault')],
  buttons: [back(`vein:${v.id}`, 'Hold back'), button(`seize:${v.id}:${assaultKey(g.state)}`, 'Move on it')],
});

function realmsPage(g: Game): Page {
  const s = g.state;
  const shut = lowerRealmsShut(s);
  const why = campaignBlocker(s);
  return {
    title: 'Outer disciples and the lower realms', sub: shut ? '' : `${amount(s.ownSect.conquered ?? 0)} of ${amount(LOWER_REALMS_TOTAL)} taken, ${amount(workedRealms(s))} worked`,
    text: ['Outer disciples come up the mountain on their own while your gate is open, rise as they serve, guard your gate, work the lower realms you hold, and march on the next.'],
    notes: [
      `${OUTER_BANDS.map((x, i) => `${x.name} ${amount(s.ownSect.outer?.[i] ?? 0)}`).join(', ')}. There is room for ${amount(outerRoom(s))}.`,
      ...(shut ? [`The lower realms: ${shut}`] : [`Each realm taken pays your stores while your outer disciples can work it, and every ${SCRIPTURE_EVERY} give up a scripture.`, `The next fields ${amount(realmDefence(s))}. You can send ${amount(campaignMight(s, g))}.`]),
    ],
    buttons: [...(shut ? [] : [button('march', `March on the next (${chancePct(campaignOdds(s, g))})`, why ?? '', !why)]), back()],
  };
}

const marchPage = (g: Game): Page => ({
  title: 'March on the next lower realm?', sub: chancePct(campaignOdds(g.state, g)), text: ['Win or lose, some of your outer disciples do not come home, and more of them in defeat.'], notes: [fieldLine(g.state, 'campaign')],
  buttons: [back('realms', 'Not yet'), button(`marched:${g.state.ownSect.conquered ?? 0}`, 'March')],
});
