// The cultivation manual they follow and the arts on their belt, the ones a hunt by hand casts (hunts.ts). The website's
// Techniques & Manuals page (ui/pages/TechniquesPage.tsx), as pages. What an art does, what it asks and what a change of
// manual scatters are the engine's, and every press is that page's button.
//
// A button's id is its page and what it is about, parted by colons, an art's id last (a changed form's has colons of its
// own): "art:<slot or any>:<page>:<art>". The slot is the one they are filling, or "any" when they only look.
import { AMMO } from '../data/ammo';
import { NATURES } from '../data/blowNatures';
import { MASTERY_TIERS, PATHS, TECHNIQUE_LIST } from '../data/combat';
import { GRADE_INFO } from '../data/grades';
import { MANUAL_LIST, MANUALS } from '../data/manuals';
import { REALMS, realmTitle } from '../data/realms';
import { ELEMENT_INFO } from '../data/roots';
import { ROLE_ORDER, ROLES, roleOf, type TechniqueRole } from '../data/techniqueFamilies';
import type { CultivationManualDef, PathId, TechniqueDef } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { MISMATCH_POTENCY } from '../data/weapons';
import type { Game } from '../engine/game';
import { pathLevel } from '../engine/modifiers';
import { amount } from '../engine/numText';
import type { GameState } from '../engine/state';
import { ownArts } from '../engine/systems/artForms';
import { beltSize } from '../engine/systems/beyondPath';
import { masteryEffectMult, masteryTier, masteryUses, techniqueQiCost, techniqueReached } from '../engine/systems/combat';
import { manualCompatibility } from '../engine/systems/cultivation';
import { artCooldown, beltArt } from '../engine/systems/hunt';
import { beltSlotShortfall } from '../engine/systems/loadout';
import { compatRoot, originElement, twinFreeSwitch } from '../engine/systems/namedRoots';
import { artBeltsLine } from '../engine/systems/secondPath';
import { artFitsPath } from '../engine/systems/sixPaths';
import { isUnlocked } from '../engine/systems/tutorial';
import { weaponMismatch } from '../engine/systems/weaponStyle';
import { describeModifier, pct } from '../ui/format';
import { manualsShown } from '../ui/manualOrder';
import { modifierChange } from '../ui/MethodSource';
import { byGradeThenName } from '../ui/pages/techniqueOrder';
import { techniqueEffects } from '../ui/techniqueEffects';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const open = (s: GameState): boolean => isUnlocked(s, 'techniques');

export function artsHome(g: Game): Page {
  const s = g.state;
  const page: Page = { title: 'Your manual and your arts', sub: '', text: [], notes: [], buttons: [] };
  if (!open(s)) {
    // The first thing in the way: the page itself, or one that has to open before it.
    const first = [...(UNLOCK_BY_KEY.techniques.needs ?? []), 'techniques'].find((k) => !isUnlocked(s, k)) ?? 'techniques';
    page.notes.push(`${UNLOCK_BY_KEY[first].requirement} before you choose your own arts.`);
    return page;
  }
  const path = PATHS[s.player.activePath];
  const wrong = weaponMismatch(s);
  page.sub = `${path.name}, level ${pathLevel(s, path.id)} of ${REALMS[s.player.realm].skillCap}`;
  if (wrong) page.notes.push(`You are holding ${wrong.held}. ${wrong.pathName} is fought with ${wrong.wants}. Until you change weapon, the path’s bonuses fall to ${pct(MISMATCH_POTENCY)} of their strength.`);
  page.buttons.push(
    button('manual', `Manual: ${MANUALS[s.player.manual]?.name ?? 'none'}`, MANUALS[s.player.manual] ? suits(s, s.player.manual) : ''),
    ...Array.from({ length: beltSize(s) }, (_, i) => {
      const t = beltArt(s, i);
      return button(`slot:${i}`, `${i + 1}. ${t ? plain(t.name) : 'Empty'}`, t ? inShort(s, t) : 'Choose an art for it');
    }),
    button('known:any', `All the arts you know (${known(s).length})`),
  );
  return page;
}

export function artsPress(g: Game, id: string): Came {
  const s = g.state;
  const [verb, a = '', b = '', ...rest] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (!open(s)) return show(artsHome(g));
  if (verb === 'manual') return show(manualPage(g));
  if (verb === 'manuals') return show(manualsPage(g, whole(a)));
  if (verb === 'method') return show(methodPage(g, whole(a), b));
  if (verb === 'switch') return show(switchPage(g, whole(a), b));
  if (verb === 'follow') {
    const toast = chronicled(g, () => g.setManual(a));
    return show(manualPage(g), toast);
  }
  const at = slotOf(s, a);
  if (verb === 'slot' && at !== null) return show(slotPage(g, at));
  if (verb === 'known') return show(kindsPage(g, at, isPath(b) ? b : s.player.activePath));
  if (verb === 'others') return show(pathsPage(g, whole(a)));
  if (verb === 'list' && isPath(b)) return show(listPage(g, at, b, rest[0] ?? '', whole(rest[1])));
  if (verb === 'art') return show(artPage(g, at, whole(b), rest.join(':')));
  if (at !== null) {
    const art = [b, ...rest].join(':');
    const t = known(s).find((x) => x.id === art);
    if (verb === 'put' && t) {
      if (stops(s, t)) return show(artPage(g, null, 0, art));
      if (s.player.loadout[at] !== art) g.setLoadoutSlot(at, art);
      return show(artsHome(g), `${plain(t.name)} is in slot ${at + 1}.`);
    }
    // These name the art they were offered for: the belt may have changed since the page was opened.
    const held = beltArt(s, at);
    if (held && held.id === art) {
      if (verb === 'out') {
        g.setLoadoutSlot(at, null);
        return show(artsHome(g), `${plain(held.name)} is off your belt.`);
      }
      const to = verb === 'up' ? at - 1 : verb === 'down' ? at + 1 : -1;
      if (to >= 0 && to < beltSize(s)) {
        g.moveLoadoutSlot(at, to);
        return show(slotPage(g, to), `${plain(held.name)} moved to slot ${to + 1}.`);
      }
    }
  }
  return show(artsHome(g));
}

const isPath = (t: string): t is PathId => Object.keys(PATHS).includes(t);
/** A page's number out of a button's id. */
const whole = (t: string | undefined): number => (/^\d{1,4}$/.test(t ?? '') ? Number(t) : 0);
/** A slot of the belt out of a button's id, or null: the engine takes any number it is given. */
const slotOf = (s: GameState, t: string): number | null => (/^\d$/.test(t) && Number(t) < beltSize(s) ? Number(t) : null);
/** The page they asked for, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string): { rows: T[]; at: number; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(n, last);
  return { rows: all.slice(at * LONG, (at + 1) * LONG), at, more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

// ---- The manual

/** How a manual suits their root, as its card says it. */
function suits(s: GameState, id: string): string {
  const fit = manualCompatibility(s.player.root, id, compatRoot(s), originElement(s));
  return `${fit.label}${fit.label.includes('(×') ? ', in all' : ''} ×${Math.round(fit.mult * 100) / 100}`;
}
const elementOf = (m: CultivationManualDef): string => (m.elements ?? (m.element ? [m.element] : [])).map((e) => ELEMENT_INFO[e].name).join(', ') || 'Neutral';
const manualSays = (s: GameState, m: CultivationManualDef): string[] => [
  `×${m.cultivationMult} cultivation. ${suits(s, m.id)}.`,
  ...(m.modifiers.length ? [`${m.modifiers.map((x) => describeModifier(x.key, x.value)).join(', ')}.`] : []),
  ...(m.own ? [`Costs: ${m.own.drawback}`] : []),
];
/** The other manuals they have read, in the website's order: the lowest grade first. */
const others = (s: GameState): CultivationManualDef[] => manualsShown(MANUAL_LIST.filter((m) => m.id !== s.player.manual && s.player.learnedManuals.includes(m.id)), () => true, 'all');
const other = (s: GameState, id: string): CultivationManualDef | undefined => others(s).find((m) => m.id === id);
const manualSub = (m: CultivationManualDef): string => `${GRADE_INFO[m.grade].name} grade. ${elementOf(m)}`;

function manualPage(g: Game): Page {
  const s = g.state;
  const m = MANUALS[s.player.manual];
  const n = others(s).length;
  return {
    title: m?.name ?? 'You follow no manual', sub: m ? manualSub(m) : '', text: m ? [plain(m.description)] : [],
    notes: [...(m ? ['The manual you follow.', ...manualSays(s, m)] : []), ...(n ? [] : ['You have read no other manual.'])],
    buttons: [...(n ? [button('manuals:0', `The other manuals you know (${n})`)] : []), button('home', 'Back')],
  };
}

function manualsPage(g: Game, n: number): Page {
  const s = g.state;
  const all = others(s);
  if (!all.length) return manualPage(g);
  const { rows, at, more } = turn(all, n, (p) => `manuals:${p}`);
  return {
    title: 'The manuals you know', sub: MANUALS[s.player.manual] ? `You follow the ${MANUALS[s.player.manual].name}` : '', text: [], notes: [],
    buttons: [...rows.map((m) => button(`method:${at}:${m.id}`, m.name, `×${m.cultivationMult} cultivation. ${suits(s, m.id)}`)), ...more, button('manual', 'Back')],
  };
}

function methodPage(g: Game, n: number, id: string): Page {
  const s = g.state;
  const m = other(s, id);
  if (!m) return manualPage(g);
  const mine = MANUALS[s.player.manual];
  return {
    title: m.name, sub: manualSub(m), text: [plain(m.description)],
    notes: [...manualSays(s, m), ...(mine ? [`You follow the ${mine.name} now: ×${mine.cultivationMult} cultivation. ${suits(s, mine.id)}.`, ...(m.own ? [`Against yours: ${modifierChange(m.modifiers, mine.modifiers)}.`] : [])] : [])],
    buttons: [button(`switch:${n}:${id}`, 'Switch to this method'), button(`manuals:${n}`, 'Back')],
  };
}

function switchPage(g: Game, n: number, id: string): Page {
  const s = g.state;
  const m = other(s, id);
  if (!m) return manualPage(g);
  // The two times the engine scatters nothing (game.ts, setManual).
  const free = s.circulation.phase !== 'accumulate' ? 'Your level is not filling now, so this change scatters nothing.' : twinFreeSwitch(s, s.player.manual, id) ? 'Your Twin Root turns between these two without scattering any.' : '';
  return {
    title: `Follow the ${m.name}`, sub: '', text: ['Switching your main method reverses your qi flow and scatters 10% of your current stage progress while the level is still filling.'],
    notes: free ? [free] : [], buttons: [button(`method:${n}:${id}`, 'Keep to the one you follow'), button(`follow:${id}`, 'Switch to this method')],
  };
}

// ---- The arts

/** Every art they know: the lists' own, and what they wrote or changed themselves. */
function known(s: GameState): TechniqueDef[] {
  const mine = new Set(s.player.learnedTechniques);
  return [...TECHNIQUE_LIST.filter((t) => mine.has(t.id)), ...ownArts(s)];
}
/** The path an art is listed under: the one they walk, for whatever its belt takes. */
const under = (s: GameState, t: TechniqueDef): PathId => (artFitsPath(t, s.player.activePath) ? s.player.activePath : t.path);
/** Arts of one path, the ones within their reach first by the highest grade, then the rest by what they will reach soonest. */
function ofPath(s: GameState, path: PathId, role = ''): TechniqueDef[] {
  const all = byGradeThenName(known(s).filter((t) => under(s, t) === path && (!role || roleOf(t) === role)));
  return [...all.filter((t) => techniqueReached(s, t)), ...all.filter((t) => !techniqueReached(s, t)).sort((a, b) => (a.realm ?? 0) - (b.realm ?? 0) || a.pathLevel - b.pathLevel)];
}
/** What an art still asks, as its card says it, or empty. */
function wants(s: GameState, t: TechniqueDef): string {
  if (techniqueReached(s, t)) return '';
  const level = pathLevel(s, t.path);
  return `Requires ${[s.player.realm < (t.realm ?? 0) && realmTitle(t.realm ?? 0), !t.sixPath && level < t.pathLevel && `path level ${t.pathLevel} (yours: ${level})`].filter(Boolean).join(' and ')}`;
}
/** Why an art cannot go on the belt now, or empty. */
const stops = (s: GameState, t: TechniqueDef): string => (artFitsPath(t, s.player.activePath) ? wants(s, t) : artBeltsLine(s, t));
const mastery = (s: GameState, t: TechniqueDef): string => MASTERY_TIERS[masteryTier(s, t.id)].name;
const pays = (s: GameState, t: TechniqueDef): string => {
  const qi = techniqueQiCost(s, t);
  const ammo = AMMO[t.path];
  return [`every ${artCooldown(s, t).toFixed(1)}s`, ...(qi > 0 ? [`${amount(Math.ceil(qi))} qi`] : []), ...(t.ammo && ammo ? [`${t.ammo} ${t.ammo === 1 ? ammo.one : ammo.many}`] : [])].join(', ');
};
const inShort = (s: GameState, t: TechniqueDef): string => `${ROLES[roleOf(t)].name}, ${pays(s, t)}. ${mastery(s, t)}`;

/** What an art does and asks: the words, then the numbers under them. */
function says(s: GameState, t: TechniqueDef): Pick<Page, 'sub' | 'text' | 'notes'> {
  const tier = masteryTier(s, t.id);
  const uses = Math.floor(masteryUses(s, t.id));
  const next = MASTERY_TIERS[tier + 1];
  const type = t.damageType ?? PATHS[t.path].damageType;
  return {
    sub: [GRADE_INFO[t.grade].name, ROLES[roleOf(t)].name, ...(t.element ? [ELEMENT_INFO[t.element].name] : []), ...(t.damageMult ? [`${type} damage`] : []), ...(t.nature ? [`${NATURES[t.nature].name} nature`] : [])].join(', '),
    // An art whose words are only its damage says it once.
    text: [/^[\d,.]+% damage\.$/.test(t.description) ? '' : t.description, techniqueEffects(t, masteryEffectMult(tier)).join(' ')].map(plain).filter(Boolean),
    notes: [
      `Can be cast ${pays(s, t)}.`,
      `Mastery: ${mastery(s, t)}${tier ? `, effect +${pct(masteryEffectMult(tier) - 1)}` : ''}. ${amount(uses)} ${uses === 1 ? 'cast' : 'casts'}${next ? `, ${next.name} at ${amount(next.uses)}` : ''}.`,
    ],
  };
}

function slotPage(g: Game, at: number): Page {
  const s = g.state;
  const t = beltArt(s, at);
  if (!t) return kindsPage(g, at, s.player.activePath);
  const it = says(s, t);
  const short = beltSlotShortfall(s, t);
  return {
    title: plain(t.name), sub: `Slot ${at + 1}. ${it.sub}`, text: it.text, notes: [...it.notes, ...(short ? [short] : [])],
    buttons: [
      button(`known:${at}`, 'Put another art here'),
      ...(at > 0 ? [button(`up:${at}:${t.id}`, `Move it to slot ${at}`)] : []),
      ...(at < beltSize(s) - 1 ? [button(`down:${at}:${t.id}`, `Move it to slot ${at + 2}`)] : []),
      button(`out:${at}:${t.id}`, 'Take it off your belt'),
      button('home', 'Back'),
    ],
  };
}

const seat = (at: number | null): string => (at === null ? 'any' : String(at));
const ready = (s: GameState, arts: TechniqueDef[]): string => {
  const n = arts.filter((t) => techniqueReached(s, t)).length;
  return n < arts.length ? `${n} within your reach now` : '';
};

/** One path's arts by what they are for; a short list is shown as it is. */
function kindsPage(g: Game, at: number | null, path: PathId): Page {
  const s = g.state;
  const all = ofPath(s, path);
  if (all.length <= LONG) return listPage(g, at, path, '', 0);
  const mine = path === s.player.activePath;
  const kinds = ROLE_ORDER.map((r) => ({ r, arts: all.filter((t) => roleOf(t) === r) })).filter((x) => x.arts.length);
  return {
    title: at === null ? 'The arts you know' : `An art for slot ${at + 1}`, sub: PATHS[path].name, text: [], notes: [],
    buttons: [
      ...kinds.map(({ r, arts }) => button(`list:${seat(at)}:${path}:${r}:0`, `${ROLES[r].plural} (${arts.length})`, ready(s, arts) || ROLES[r].line)),
      ...(mine && at === null ? toOthers(s) : []),
      mine ? button('home', 'Back') : button('others:0', 'Back'),
    ],
  };
}

const toOthers = (s: GameState): Button[] => {
  const n = known(s).filter((t) => under(s, t) !== s.player.activePath).length;
  return n ? [button('others:0', `Arts of other paths (${n})`, 'They wait until you walk those paths')] : [];
};

function pathsPage(g: Game, n: number): Page {
  const s = g.state;
  const arts = known(s);
  const all = (Object.keys(PATHS) as PathId[]).filter((p) => p !== s.player.activePath).map((p) => ({ p, n: arts.filter((t) => under(s, t) === p).length })).filter((x) => x.n);
  const { rows, more } = turn(all, n, (p) => `others:${p}`);
  return { title: 'Arts of other paths', sub: '', text: [], notes: all.length ? [] : ['You know none.'], buttons: [...rows.map((x) => button(`known:any:${x.p}`, `${PATHS[x.p].name} (${x.n})`)), ...more, button('known:any', 'Back')] };
}

function listPage(g: Game, at: number | null, path: PathId, kind: string, n: number): Page {
  const s = g.state;
  const role = ROLE_ORDER.find((r): r is TechniqueRole => r === kind) ?? '';
  const mine = path === s.player.activePath;
  const all = ofPath(s, path, role);
  const { rows, at: p, more } = turn(all, n, (to) => `list:${seat(at)}:${path}:${role}:${to}`);
  const row = (t: TechniqueDef): Button => {
    const on = mine ? s.player.loadout.indexOf(t.id) : -1;
    return button(`art:${seat(at)}:${p}:${t.id}`, `${plain(t.name)}${on >= 0 ? `, in slot ${on + 1}` : ''}`, wants(s, t) || `${GRADE_INFO[t.grade].name}. ${inShort(s, t)}`);
  };
  const back = role && ofPath(s, path).length > LONG ? button(`known:${seat(at)}:${path}`, 'Back') : mine ? button('home', 'Back') : button('others:0', 'Back');
  return {
    title: at === null ? 'The arts you know' : `An art for slot ${at + 1}`, sub: role ? `${PATHS[path].name}, ${ROLES[role].plural}` : PATHS[path].name, text: [],
    notes: all.length ? [] : ['Nothing yet. A path teaches its own arts as its level and your realm rise, and scrolls teach the rest.'],
    buttons: [...rows.map(row), ...more, ...(!role && mine && at === null ? toOthers(s) : []), back],
  };
}

function artPage(g: Game, at: number | null, n: number, id: string): Page {
  const s = g.state;
  const t = known(s).find((x) => x.id === id);
  if (!t) return kindsPage(g, at, s.player.activePath);
  const it = says(s, t);
  const path = under(s, t);
  const why = stops(s, t);
  const on = why ? -1 : s.player.loadout.indexOf(id);
  const slots = at === null ? Array.from({ length: beltSize(s) }, (_, i) => i) : [at];
  const seatFor = (i: number): Button => {
    const there = beltArt(s, i);
    const words = i === on ? 'It is there now' : `${there ? `In place of ${plain(there.name)}` : 'The slot is empty'}${on >= 0 ? `. Slot ${on + 1} is left empty` : ''}`;
    return button(`put:${i}:${id}`, `Put it in slot ${i + 1}`, words, i !== on);
  };
  return {
    title: plain(t.name), sub: it.sub, text: it.text, notes: [...it.notes, ...(why ? [why.endsWith('.') ? why : `${why}.`] : [])],
    buttons: [...(why ? [] : slots.map(seatFor)), button(`list:${seat(at)}:${path}:${ofPath(s, path).length > LONG ? roleOf(t) : ''}:${n}`, 'Back')],
  };
}
