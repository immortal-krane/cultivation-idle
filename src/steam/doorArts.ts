// The cultivation manual they follow and the arts on their belt, the ones a hunt by hand casts (hunts.ts). The website's
// Techniques & Manuals page (ui/pages/TechniquesPage.tsx), as pages. What an art does, what it asks and what a change of
// manual scatters are the engine's, and every press is that page's button.
//
// A button's id is its page and what it is about, parted by colons, an art's id last (a changed form's has colons of its
// own): "art:<slot or any>:<page>:<art>". The slot is the one they are filling, or "any" when they only look.
import { AMMO } from '../data/ammo';
import { FORM_TIER, FORM_USES, formable, formId, FORMS, type FormKind } from '../data/artForms';
import { NATURES } from '../data/blowNatures';
import { MASTERY_TIERS, PATHS, TECHNIQUE_LIST } from '../data/combat';
import { CREATED_ART_COST, CREATED_ART_MAX, CREATED_ART_REALM, DAO_FACETS, DRAWBACKS, EXTRAS, type ArtTrade, type Drawback, type Extra } from '../data/createdArts';
import { ALL_DAO_ORDER, DAO_LEVEL_NAMES, DAOS, MAX_DAO_LEVEL, type DaoId } from '../data/daos';
import { GRADE_INFO } from '../data/grades';
import { itemName } from '../data/itemNames';
import { MANUAL_LIST, MANUALS } from '../data/manuals';
import { REALMS, realmTitle } from '../data/realms';
import { ELEMENT_INFO } from '../data/roots';
import { SUPREME_ARTS } from '../data/supremeArts';
import { ROLE_ORDER, ROLES, roleOf, type TechniqueRole } from '../data/techniqueFamilies';
import { howToAwaken } from '../data/techniqueSources';
import type { CultivationManualDef, PathId, TechniqueDef } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { MISMATCH_POTENCY } from '../data/weapons';
import type { Game } from '../engine/game';
import { pathLevel } from '../engine/modifiers';
import { amount } from '../engine/numText';
import type { GameState } from '../engine/state';
import { formProgress, formsOffered, ownArts } from '../engine/systems/artForms';
import { beltSize } from '../engine/systems/beyondPath';
import { isPathAwakened, masteryEffectMult, masteryTier, masteryUses, pathDaos, techniqueQiCost, techniqueReached } from '../engine/systems/combat';
import { createdArts, previewArt } from '../engine/systems/createdArts';
import { manualCompatibility } from '../engine/systems/cultivation';
import { artCooldown, beltArt } from '../engine/systems/hunt';
import { itemCount } from '../engine/systems/inventory';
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
import { setsButton, setsPress } from './doorBag';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const open = (s: GameState): boolean => isUnlocked(s, 'techniques');

/** The realm the first inheritance art opens at. Their trials are on the website's page and have none here yet. */
const HEIR_REALM = Math.min(...SUPREME_ARTS.map((a) => a.realm));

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
  if (s.player.realm >= HEIR_REALM) page.notes.push('Inheritance arts cannot be learned here yet.');
  page.buttons.push(
    button('manual', `Manual: ${MANUALS[s.player.manual]?.name ?? 'none'}`, MANUALS[s.player.manual] ? suits(s, s.player.manual) : ''),
    ...Array.from({ length: beltSize(s) }, (_, i) => {
      const t = beltArt(s, i);
      return button(`slot:${i}`, `${i + 1}. ${t ? plain(t.name) : 'Empty'}`, t ? inShort(s, t) : 'Choose an art for it');
    }),
    button('known:any', `All the arts you know (${known(s).length})`),
    button('more', 'Your path, your sets, and arts of your own'),
  );
  return page;
}

export function artsPress(g: Game, id: string): Came {
  const s = g.state;
  const [verb, a = '', b = '', ...rest] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (!open(s)) return show(artsHome(g));
  const sets = setsPress(g, id, 'more') ?? pathPress(g, id) ?? ownPress(g, id);
  if (sets) return sets;
  if (verb === 'more') return show(morePage(g));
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
  if (verb === 'forms') return show(formsPage(g, at, whole(b), rest.join(':')));
  if (verb === 'learn') {
    const base = rest.slice(1).join(':');
    const kind = rest[0];
    if (!isForm(kind) || !offersOf(s, base).includes(kind)) return show(artPage(g, at, whole(b), base));
    const toast = chronicled(g, () => g.learnForm(base, kind));
    return show(artPage(g, at, whole(b), formId(kind, base)), toast);
  }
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
    title: plain(t.name), sub: `Slot ${at + 1}. ${it.sub}`, text: it.text, notes: [...it.notes, ...(short ? [short] : []), ...formNotes(s, t)],
    buttons: [
      button(`known:${at}`, 'Put another art here'),
      ...formButton(s, t, at, 0),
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
    title: plain(t.name), sub: it.sub, text: it.text, notes: [...it.notes, ...(why ? [why.endsWith('.') ? why : `${why}.`] : []), ...formNotes(s, t)],
    buttons: [...(why ? [] : slots.map(seatFor)), ...formButton(s, t, at, n), button(`list:${seat(at)}:${path}:${ofPath(s, path).length > LONG ? roleOf(t) : ''}:${n}`, 'Back')],
  };
}

// ---- A changed form of an art: learned beside the original, which is kept

const isForm = (t: string | undefined): t is FormKind => !!t && Object.hasOwn(FORMS, t);
/** The changed forms an art they know offers now. */
function offersOf(s: GameState, id: string): FormKind[] {
  const t = known(s).find((x) => x.id === id);
  return t ? formsOffered(s, t) : [];
}
const formButton = (s: GameState, t: TechniqueDef, at: number | null, n: number): Button[] => (formsOffered(s, t).length ? [button(`forms:${seat(at)}:${n}:${t.id}`, 'It offers a changed form', 'The original is kept')] : []);
/** How far an art is toward a changed form, once it is on the way to one. */
function formNotes(s: GameState, t: TechniqueDef): string[] {
  if (!formable(t) || formsOffered(s, t).length) return [];
  const { uses, perfected } = formProgress(s, t);
  if ((!uses && !perfected) || (Object.keys(FORMS) as FormKind[]).every((k) => s.player.learnedTechniques.includes(formId(k, t.id)))) return [];
  return [`Toward a changed form: ${Math.min(uses, FORM_USES)} of ${FORM_USES} blows landed on bosses or foes above you${perfected ? '' : `, and ${MASTERY_TIERS[FORM_TIER].name}`}.`];
}

function formsPage(g: Game, at: number | null, n: number, id: string): Page {
  const s = g.state;
  const t = known(s).find((x) => x.id === id);
  const offered = offersOf(s, id);
  if (!t || !offered.length) return artPage(g, at, n, id);
  return {
    title: plain(t.name), sub: 'A changed form', text: ['Used in earnest, it offers a changed form of itself. The original is kept, and either can go on your belt.'], notes: [],
    buttons: [...offered.map((k) => button(`learn:${seat(at)}:${n}:${k}:${id}`, `Learn the ${FORMS[k].name}`, FORMS[k].says.replace(/^./, (c) => c.toUpperCase()))), button(`art:${seat(at)}:${n}:${id}`, 'Back')],
  };
}

// ---- Their martial path, the sets they keep (doorBag.ts) and the arts they make themselves

/** The website shows the making of arts two realms before it opens. */
const ownShown = (s: GameState): boolean => s.player.realm >= CREATED_ART_REALM - 2 && isUnlocked(s, 'dao');

function morePage(g: Game): Page {
  const s = g.state;
  return {
    title: 'Your path, your sets, and arts of your own', sub: '', text: [], notes: [],
    buttons: [
      button('ways:0', 'Your martial path', PATHS[s.player.activePath].name),
      setsButton(s),
      ...(ownShown(s) ? [button('own', 'Arts of your own', `${createdArts(s).length} of ${CREATED_ART_MAX} made this life`)] : []),
      button('home', 'Back'),
    ],
  };
}

/** A press about their path, or null when the button is not one of these. */
function pathPress(g: Game, id: string): Came | null {
  const s = g.state;
  const [verb, a = ''] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (verb === 'ways') return show(waysPage(g, whole(a)));
  if (verb === 'asleep') return show(asleepPage(g, whole(a)));
  if (verb === 'way') return show(isPath(a) ? wayPage(g, a) : waysPage(g, 0));
  if (verb !== 'take') return null;
  if (!isPath(a) || a === s.player.activePath || !isPathAwakened(s, a)) return show(waysPage(g, 0));
  return show(artsHome(g), chronicled(g, () => g.setActivePath(a)) || `You walk ${PATHS[a].name} now.`);
}

const paths = (): PathId[] => Object.keys(PATHS) as PathId[];
const perLevel = (p: PathId): string => PATHS[p].perLevel.map((m) => describeModifier(m.key, m.value)).join(', ');
const feeds = (p: PathId): string => `Kills on it feed the ${pathDaos(p).map((d) => DAOS[d].name).join(' and the ')}.`;

function waysPage(g: Game, n: number): Page {
  const s = g.state;
  const mine = PATHS[s.player.activePath];
  const others = paths().filter((p) => p !== mine.id);
  const awake = others.filter((p) => isPathAwakened(s, p));
  const { rows, more } = turn(awake, n, (p) => `ways:${p}`);
  const asleep = others.length - awake.length;
  return {
    title: mine.name, sub: `The path you walk, level ${pathLevel(s, mine.id)} of ${REALMS[s.player.realm].skillCap}`, text: [plain(mine.description)], notes: [`Each level gives ${perLevel(mine.id)}.`, feeds(mine.id)],
    buttons: [
      ...rows.map((p) => button(`way:${p}`, PATHS[p].name, `Level ${pathLevel(s, p)}`)), ...more,
      ...(asleep ? [button('asleep:0', `Paths you have not awakened (${asleep})`)] : []),
      button('more', 'Back'),
    ],
  };
}

function asleepPage(g: Game, n: number): Page {
  const { rows, more } = turn(paths().filter((p) => p !== g.state.player.activePath && !isPathAwakened(g.state, p)), n, (p) => `asleep:${p}`);
  return { title: 'Paths you have not awakened', sub: '', text: rows.length ? [] : ['You have awakened every one.'], notes: [], buttons: [...rows.map((p) => button(`way:${p}`, PATHS[p].name)), ...more, button('ways:0', 'Back')] };
}

function wayPage(g: Game, p: PathId): Page {
  const s = g.state;
  if (p === s.player.activePath) return waysPage(g, 0);
  const awake = isPathAwakened(s, p);
  return {
    title: PATHS[p].name, sub: awake ? `Level ${pathLevel(s, p)} of ${REALMS[s.player.realm].skillCap}` : 'Not awakened', text: [plain(PATHS[p].description)],
    notes: [`Each level gives ${perLevel(p)}.`, feeds(p), awake ? 'The belt you left on it comes back, and the gear you last fought in on it if you still hold it. The path you leave keeps its own.' : howToAwaken(p)],
    buttons: [...(awake ? [button(`take:${p}`, 'Walk this path instead')] : []), button(awake ? 'ways:0' : 'asleep:0', 'Back')],
  };
}

/** The Daos they have mastered, which an art of their own is made from. */
const mastered = (s: GameState): DaoId[] => ALL_DAO_ORDER.filter((d) => (s.daos[d]?.level ?? 0) >= MAX_DAO_LEVEL);
const isDrawback = (t: string): t is Drawback => Object.hasOwn(DRAWBACKS, t);
const isExtra = (t: string): t is Extra => Object.hasOwn(EXTRAS, t);
/** What an art of theirs is to be made of. */
interface Making { a: DaoId; b: DaoId; trade: ArtTrade | null }
const makingId = (m: Making): string => `${m.a}:${m.b}:${m.trade ? `${m.trade.drawback}:${m.trade.extra}` : '-:-'}`;

/** A press about the arts they make, or null when the button is not one of these. */
function ownPress(g: Game, id: string): Came | null {
  const s = g.state;
  const [verb, a = '', b = '', c = '', d = ''] = id.split(':');
  if (!['own', 'first', 'second', 'craft', 'price', 'gain', 'sure', 'make'].includes(verb)) return null;
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (!ownShown(s)) return show(morePage(g));
  if (verb === 'own') return show(ownPage(g));
  const all = mastered(s);
  if (verb === 'first') return show(daoPage(g, null, whole(a)));
  const first = all.find((x) => x === a);
  if (!first) return show(ownPage(g));
  if (verb === 'second') return show(daoPage(g, first, whole(b)));
  const second = all.find((x) => x === b && x !== first);
  if (!second) return show(daoPage(g, first, 0));
  const m: Making = { a: first, b: second, trade: isDrawback(c) && isExtra(d) ? { drawback: c, extra: d } : null };
  if (verb === 'price') return show(pricePage(m));
  if (verb === 'gain') return show(isDrawback(c) ? gainPage(m, c) : pricePage(m));
  const p = previewArt(s, m.a, m.b, m.trade);
  if (verb === 'craft' || p.blocked || !p.def) return show(craftPage(g, m));
  const { name } = p.def;
  if (verb === 'sure') {
    return show({
      title: plain(name), sub: 'An art of your own', text: [`Make this art? It takes ${CREATED_ART_COST.qty} ${itemName(CREATED_ART_COST.itemId)}, and it is one of the ${CREATED_ART_MAX} you can make in this life. It cannot be unmade.`],
      notes: [`You have made ${createdArts(s).length}.`], buttons: [button(`craft:${makingId(m)}`, 'Think again'), button(`make:${makingId(m)}`, 'Make it')],
    });
  }
  const box: { art?: string | null } = {};
  const toast = chronicled(g, () => { box.art = g.createArt(m.a, m.b, m.trade); });
  return show(box.art ? artPage(g, null, 0, box.art) : craftPage(g, m), toast);
}

function ownPage(g: Game): Page {
  const s = g.state;
  const made = ownArts(s).filter((t) => createdArts(s).includes(t.id));
  const n = mastered(s).length;
  const full = made.length >= CREATED_ART_MAX;
  return {
    title: 'Arts of your own', sub: `${made.length} of ${CREATED_ART_MAX} made this life`,
    text: [`At ${realmTitle(CREATED_ART_REALM)}, two Daos at ${DAO_LEVEL_NAMES[MAX_DAO_LEVEL]} make an art for the path you walk: the first decides how it lands, the second what it does besides.`],
    notes: [`Each takes ${CREATED_ART_COST.qty} ${itemName(CREATED_ART_COST.itemId)}. You hold ${amount(Math.floor(itemCount(s, CREATED_ART_COST.itemId)))}.`, ...(n < 2 ? [`You have ${n} of the two Daos you need at their highest level.`] : [])],
    buttons: [...made.map((t) => button(`art:any:0:${t.id}`, plain(t.name), inShort(s, t))), ...(n >= 2 && !full ? [button('first:0', 'Make a new art')] : []), button('more', 'Back')],
  };
}

/** The Daos to choose from, for how the art lands, or, once `first` is chosen, for what it does besides. */
function daoPage(g: Game, first: DaoId | null, n: number): Page {
  const all = mastered(g.state).filter((d) => d !== first);
  const { rows, more } = turn(all, n, (p) => (first ? `second:${first}:${p}` : `first:${p}`));
  const says = (d: DaoId): string => (first ? (DAO_FACETS[d]?.rider?.says ?? 'lends its nature') : (DAO_FACETS[d]?.delivery?.says ?? 'a single strike')).replace(/^./, (c) => c.toUpperCase());
  return {
    title: first ? 'What does it do besides?' : 'How does it land?', sub: first ? `${DAOS[first].name}, and a second Dao` : 'The first Dao', text: all.length ? [] : ['You have mastered no other Dao.'], notes: [],
    buttons: [...rows.map((d) => button(first ? `craft:${first}:${d}` : `second:${d}:0`, DAOS[d].name, says(d))), ...more, button(first ? 'first:0' : 'own', 'Back')],
  };
}

function craftPage(g: Game, m: Making): Page {
  const s = g.state;
  const p = previewArt(s, m.a, m.b, m.trade);
  const it = p.def ? says(s, p.def) : { sub: '', text: [], notes: [] };
  return {
    title: p.def ? plain(p.def.name) : 'An art of your own', sub: it.sub, text: it.text, notes: [...it.notes.slice(0, 1), ...(p.blocked ? [p.blocked] : [])].map(plain),
    buttons: [
      ...(p.blocked ? [] : [button(`sure:${makingId(m)}`, 'Make this art')]),
      button(`price:${m.a}:${m.b}`, m.trade ? 'Another drawback' : 'Take a drawback for one more effect'),
      ...(m.trade ? [button(`craft:${m.a}:${m.b}`, 'No drawback')] : []),
      button(`second:${m.a}:0`, 'Another second Dao'), button('own', 'Back'),
    ],
  };
}

const pricePage = (m: Making): Page => ({
  title: 'A drawback', sub: 'What it costs', text: ['A drawback buys the art one more effect.'], notes: [],
  buttons: [...(Object.keys(DRAWBACKS) as Drawback[]).map((k) => button(`gain:${m.a}:${m.b}:${k}`, DRAWBACKS[k].name, `It ${DRAWBACKS[k].says}`)), button(`craft:${m.a}:${m.b}`, 'Back')],
});
const gainPage = (m: Making, k: Drawback): Page => ({
  title: DRAWBACKS[k].name, sub: 'What it buys', text: [`It ${DRAWBACKS[k].says}. For it, one of these.`], notes: [],
  buttons: [...(Object.keys(EXTRAS) as Extra[]).map((x) => button(`craft:${m.a}:${m.b}:${k}:${x}`, EXTRAS[x].name, `It ${EXTRAS[x].says}`)), button(`price:${m.a}:${m.b}`, 'Back')],
});
