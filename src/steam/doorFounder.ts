// The inheritance arts: the Nine Sages, the Supreme arts and the founding arts of the sects. The Inheritances of the website's
// Techniques page and the slot on its belt (ui/pages/TechniquesPage.tsx), and the founder's inheritance of its Sects page
// (ui/pages/SectPage.tsx, FounderPanel), as pages. Three doors lead here: the player's own arts hold every one (doorArts.ts), the
// elder of one's sect its founder's (doorSect.ts), and an old sect that submitted to theirs its own (doorOwnSect.ts). Who may seek
// one, the odds, the prices and the refusals are the engine's (engine/systems/supreme.ts).
//
// A button's id is what it does and the art it is about, the art last. One that takes a step of a trial names the step, so an old
// press does nothing.
import { gradeInfo } from '../data/grades';
import { itemName } from '../data/itemNames';
import { realmTitle } from '../data/realms';
import { SECT_BY_ID, SECT_INHERITANCE_RANK, SECT_RANKS } from '../data/sects';
import { potentialOf, SUPREME_ARTS, SUPREME_BY_ID, supremePassive, TRIAL_STEPS, type SupremeArtDef } from '../data/supremeArts';
import { FOUNDER_TREASURES } from '../data/treasures';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import type { GameState } from '../engine/state';
import { highestDaoLevel } from '../engine/systems/dao';
import { haveForCost } from '../engine/systems/inventory';
import { beltedSupreme, bySubmission, guardianOdds, nextStageNeeds, stageName, supremeEffectLine, trialBlocker, trialPrice, trialQuestion, trialStep } from '../engine/systems/supreme';
import { describeModifier, pct } from '../ui/format';
import { button, came, chronicled, plain, type Button, type Came, type Page } from './page';

/** Arts on one page of a list: with the way on and the way back, eight buttons. */
const SHOWN = 6;
const LABEL = 42;

const artOf = (id: string): SupremeArtDef | null => (Object.hasOwn(SUPREME_BY_ID, id) ? SUPREME_BY_ID[id] : null);
/** Its name as a button holds it: a sage's by the sage, a founder's by the art alone, for the sect is said beside it. */
function short(def: SupremeArtDef): string {
  const [head, tail] = def.name.split(': ');
  const name = tail ? (def.sect ? tail : head) : def.name;
  return [name, name.split('; ')[0]].find((n) => n.length <= LABEL) ?? name.split(', ')[0];
}
const owns = (s: GameState, id: string) => s.supreme.owned[id];
const mods = (def: SupremeArtDef, stage: number): string => supremePassive(def, stage).map((m) => describeModifier(m.key, m.value)).join(', ');
const does = (s: GameState, def: SupremeArtDef, stage: number): string => `${stageName(stage)}: ${mods(def, stage)}. ${supremeEffectLine(s, def, stage)}`;
/** Where its trial stands for them, in a few words. */
function stands(g: Game, def: SupremeArtDef): string {
  const s = g.state;
  const own = owns(s, def.id);
  if (own) return `${stageName(own.stage)}${s.supreme.belted === def.id ? ', and held' : ''}`;
  if (s.player.realm < def.realm) return `Opens at ${realmTitle(def.realm)}`;
  if (def.sect && !bySubmission(s, def) && (s.sect.id !== def.sect || s.sect.rank < SECT_INHERITANCE_RANK)) return `For its ${SECT_RANKS[SECT_INHERITANCE_RANK].name}s`;
  return `Its trial: ${TRIAL_STEPS[trialStep(s, def.id)].toLowerCase()}`;
}

/** The founding art of a sect, or null when it left none. */
export const founderArt = (sect: string | null | undefined): SupremeArtDef | null => SUPREME_ARTS.find((a) => a.sect && a.sect === sect) ?? null;
/** The way to it from another page. */
export const founderButton = (g: Game, def: SupremeArtDef, label: string): Button => button(`heir:${def.id}`, label, stands(g, def));

// ---- Every one of them, on the page of the player's own arts

type Group = 'mine' | 'sages' | 'supreme' | 'founders';
const GROUPS: Record<Group, { name: string; has: (s: GameState, a: SupremeArtDef) => boolean }> = {
  mine: { name: 'What you have inherited', has: (s, a) => !!owns(s, a.id) },
  sages: { name: 'The Nine Sages', has: (_, a) => !!a.sage },
  supreme: { name: 'The supreme arts', has: (_, a) => !a.sage && !a.sect },
  founders: { name: 'What the sects’ founders left', has: (_, a) => !!a.sect },
};
const isGroup = (t: string): t is Group => Object.hasOwn(GROUPS, t);
const inGroup = (s: GameState, k: Group): SupremeArtDef[] => SUPREME_ARTS.filter((a) => GROUPS[k].has(s, a));
const held = (s: GameState): number => inGroup(s, 'mine').length;

/** The row for the art they hold, once they have inherited one, and the row that leads to them all. */
export function heldButton(s: GameState): Button[] {
  if (!held(s)) return [];
  const b = beltedSupreme(s);
  return [button('heirs', b ? short(b.def) : 'No inheritance is held', b ? `The inheritance you hold. ${stageName(b.stage)}` : `You have ${held(s)} to choose from`)];
}
export const heirsButton = (s: GameState): Button => button('heirs', 'Inheritances', held(s) ? `You have ${held(s)}` : 'The Nine Sages, the supreme arts and the sects’ founders');

function heirsPage(g: Game): Page {
  const s = g.state;
  const b = beltedSupreme(s);
  return {
    title: 'Inheritances', sub: '', text: ['Arts that define a whole path, each won through a trial: a guardian, a question and a price.'],
    notes: [b ? `You hold ${b.def.name}, ${stageName(b.stage)}.` : 'You hold none. One is held in a place of its own, beside the belt of any path.'],
    buttons: [
      ...(Object.keys(GROUPS) as Group[]).filter((k) => inGroup(s, k).length).map((k) => button(`heirs:${k}:0`, GROUPS[k].name, k === 'mine' ? `${held(s)}` : `${inGroup(s, k).filter((a) => owns(s, a.id)).length} of ${inGroup(s, k).length} yours`)),
      button('more', 'Back'),
    ],
  };
}

function groupPage(g: Game, k: Group, n: number): Page {
  const s = g.state;
  const all = inGroup(s, k);
  if (!all.length) return heirsPage(g);
  const last = Math.max(0, Math.ceil(all.length / SHOWN) - 1);
  const at = Math.min(n, last);
  return {
    title: GROUPS[k].name, sub: '', text: [], notes: k === 'founders' ? ['Each is for its sect’s own, or for whoever leads a sect it has submitted to.'] : [],
    buttons: [
      ...all.slice(at * SHOWN, (at + 1) * SHOWN).map((a) => button(`heir:${a.id}`, short(a), a.sect ? `${SECT_BY_ID[a.sect]?.name}. ${stands(g, a)}` : stands(g, a))),
      ...(last ? [button(`heirs:${k}:${at === last ? 0 : at + 1}`, at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : []),
      button('heirs', 'Back'),
    ],
  };
}
/** Back from an art to the page of the list it stands on. */
function toList(s: GameState, id: string): Button {
  const k = (['sages', 'supreme', 'founders'] as Group[]).find((x) => inGroup(s, x).some((a) => a.id === id)) ?? 'supreme';
  return button(`heirs:${k}:${Math.floor(inGroup(s, k).findIndex((a) => a.id === id) / SHOWN)}`, 'Back');
}

/** A press on the page of their own arts about an inheritance, or null when the button is not one of these. */
export function heirsPress(g: Game, id: string): Came | null {
  const [verb, a = '', b = ''] = id.split(':');
  if (verb === 'heirs') return came({ page: isGroup(a) ? groupPage(g, a, /^\d{1,3}$/.test(b) ? Number(b) : 0) : heirsPage(g) });
  if (!/^heir(Try|Hold|Down|Gives)?$/.test(verb)) return null;
  return heirPress(g, id, () => true, (art) => toList(g.state, art)) ?? came({ page: heirsPage(g) });
}

// ---- One of them

/**
 * A press about one art, or null when the button is not one of these or the art is not one `mayAsk` lets this page speak of.
 * `back`: the way back from an art's page.
 */
export function heirPress(g: Game, id: string, mayAsk: (art: string) => boolean, back: (art: string) => Button): Came | null {
  const s = g.state;
  const [verb, a = '', b = ''] = id.split(':');
  const def = artOf(verb === 'heirTry' ? b : a);
  if (!/^heir(Try|Hold|Down|Gives)?$/.test(verb) || !def || !mayAsk(def.id)) return null;
  const show = (toast = ''): Came => came({ toast, page: artPage(g, def, back(def.id)) });
  if (verb === 'heirGives') return came({ page: givesPage(s, def) });
  if (verb === 'heirTry') {
    if (owns(s, def.id) || a !== String(trialStep(s, def.id)) || trialBlocker(g, def.id)) return show();
    let text = '';
    const told = chronicled(g, () => (text = g.attemptSupremeTrial(def.id).text));
    // The Chronicle says the same of the trial; the founder's treasure it says alone.
    return show([text, ...told.split('\n').filter((t) => t.includes('founder’s treasure'))].map(plain).join('\n'));
  }
  if (verb === 'heirHold' && owns(s, def.id) && s.supreme.belted !== def.id) {
    g.beltSupreme(def.id);
    return show(`You hold ${short(def)}.`);
  }
  if (verb === 'heirDown' && s.supreme.belted === def.id) {
    g.beltSupreme(null);
    return show(`You set ${short(def)} aside.`);
  }
  return show();
}

const subOf = (def: SupremeArtDef): string => `${gradeInfo(def.grade).name} grade. ${def.sage ? 'One of the Nine Sages' : def.sect ? `The founding art of the ${SECT_BY_ID[def.sect]?.name}` : 'A supreme art'}`;
const whose = (def: SupremeArtDef): string => (def.sect ? `, to the ${SECT_BY_ID[def.sect]?.name}’s ${SECT_RANKS[SECT_INHERITANCE_RANK].name}s and above` : '');

function artPage(g: Game, def: SupremeArtDef, back: Button): Page {
  const s = g.state;
  const page: Page = { title: def.name, sub: subOf(def), text: [def.text], notes: [], buttons: [] };
  const own = owns(s, def.id);
  if (own) {
    const on = beltedSupreme(s);
    page.text.push(does(s, def, own.stage));
    page.notes.push(grows(s, def), on?.def.id === def.id ? 'You hold it, on whatever path you walk.' : 'It gives nothing and does not grow until it is held.');
    page.buttons.push(on?.def.id === def.id ? button(`heirDown:${def.id}`, 'Hold none') : button(`heirHold:${def.id}`, 'Hold this one', on ? `In place of ${short(on.def)}` : ''), back);
    return page;
  }
  const gives = button(`heirGives:${def.id}`, 'What it gives', `${potentialOf(def).stages} stages`);
  if (s.player.realm < def.realm) {
    // Keeper of Legacies: an art a past life held, sealed until its realm (engine/systems/legacyPassive.ts).
    const kept = (s.legacy.perks.keeperOfLegacies ?? 0) > 0 ? s.legacy.marks?.keptArts?.[def.id] : undefined;
    page.notes.push(kept ? `Sealed by Keeper of Legacies: it wakes at ${realmTitle(def.realm)}, ${stageName(kept.stage)}, its mastery whole.` : `Its inheritance has not shown itself to you yet. Its trial opens at ${realmTitle(def.realm)}${whose(def)}.`);
    page.buttons.push(gives, back);
    return page;
  }
  const step = trialStep(s, def.id);
  const why = trialBlocker(g, def.id);
  page.text.push(def.trial);
  page.notes.push(...asks(g, def, step));
  page.buttons.push(button(`heirTry:${step}:${def.id}`, ['Face the guardian', 'Answer the question', 'Pay, and comprehend it'][step], why ?? '', !why), gives, back);
  return page;
}

/** What the step before them asks, and what the ones after it will. */
function asks(g: Game, def: SupremeArtDef, step: number): string[] {
  const s = g.state;
  const q = trialQuestion(def);
  const p = trialPrice(def);
  const service = p.contribution && !bySubmission(s, def) ? p.contribution : 0;
  const listed = (a: string[]): string => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a.join(''));
  const question = `a Dao Heart of ${q.heart}, or a Dao understood to level ${q.daoLevel}`;
  const price = listed([`${amount(p.stones)} spirit stones`, ...p.items.map((i) => `${i.qty} ${itemName(i.itemId)}`), ...(service ? [`${amount(service)} contribution`] : [])]);
  const relic = def.sect ? FOUNDER_TREASURES.find((t) => t.founderOf === def.sect) : undefined;
  const has = listed([`${amount(Math.floor(s.spiritStones))} spirit stones`, ...p.items.map((i) => `${amount(Math.floor(haveForCost(s, i.itemId)))} ${itemName(i.itemId)}`), ...(service ? [`${amount(Math.floor(s.sect.contribution))} contribution`] : [])]);
  const paid = `${price}.${relic ? ' The founder’s treasure comes with it.' : ''}`;
  if (step === 0) return [
    `The guardian comes first, and your odds are about ${pct(guardianOdds(g, def.id))}. Lost, you are let go badly hurt, and it faces you again after an hour.`,
    `Then a question asks ${question}. Last comes the price: ${paid}`,
  ];
  const yours = `Your Dao Heart is ${Math.floor(s.player.daoHeart)}, and your deepest Dao is at level ${highestDaoLevel(s)}.`;
  return step === 1 ? [`The guardian has stood aside. The question asks ${question}. ${yours}`, `Last comes the price: ${paid}`] : [`Only the price is left: ${paid}`, `You have ${has}.`];
}

/** How far it is to the next stage, for one that is theirs. */
function grows(s: GameState, def: SupremeArtDef): string {
  const own = owns(s, def.id)!;
  const next = nextStageNeeds(s, def.id);
  if (!next) return 'It has come to the last of its stages.';
  const realm = s.player.realm < next.realm ? ` That stage also asks for ${realmTitle(next.realm)}.` : '';
  return `${amount(Math.floor(Math.min(own.mastery, next.mastery)))} of ${amount(next.mastery)} to ${stageName(next.stage)}. It grows with every foe that falls while it is held, and a boss counts for ten.${realm}`;
}

function givesPage(s: GameState, def: SupremeArtDef): Page {
  const { stages } = potentialOf(def);
  return {
    title: 'What it gives', sub: short(def), text: [1, stages].map((n) => does(s, def, n)),
    notes: [`${stages} stages. It opens one after another as you fight with it and your realm rises, and is held in a place of its own, beside the belt of any path.`], buttons: [button(`heir:${def.id}`, 'Back')],
  };
}
