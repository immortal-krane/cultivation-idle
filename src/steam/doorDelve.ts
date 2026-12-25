// Dungeons and secret realms: the run they are in, what they can go into now, and what opens next. The Dungeons part of the
// website's Combat page (ui/pages/CombatPage.tsx, DungeonList) and its Secret Realms (ui/pages/WorldEventsPage.tsx), with the
// healing item both draw on and the trial of their realm (ui/pages/RealmTrial.tsx). Every price, prize, chance and refusal is
// the engine's (engine/systems/combat.ts, secretRealm.ts, trials.ts).
//
// A dungeon is fought by itself while the game's clock runs, and its page says where it stands. A floor of a secret realm is
// one choice, settled at once and told.
//
// A button's id is what it does and what it is about, parted by colons, an item last. One that enters names how many runs had
// been begun when it was offered, and one on a realm's floor names that floor, so an old press does nothing.
import { MONSTERS } from '../data/combat';
import { CHAOS_AFTER, CHAOS_HEAL_SHARE, CHAOS_RARE_CHANCE, CHAOS_STONES_MULT } from '../data/deeperFights';
import { DUNGEON_BY_ID, DUNGEON_SHOWN_AHEAD, dungeonDrops, DUNGEONS, VAULT_DUNGEONS, type DungeonDef } from '../data/dungeons';
import { compareItems, itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { realmTitle } from '../data/realms';
import { RIVAL_BY_ID } from '../data/rivals';
import { GUARDIAN_SCALE, LAMP_CLARITY, MONSTER_SCALE_PER_FLOOR, realmBeast, SAFE_POINT_EVERY, sealItemId, SECRET_REALMS, SUPPLY_USES, TRAPS, type SecretRealmDef } from '../data/secretRealms';
import { TRIAL_BOND_REALMS, TRIAL_CULTIVATION_PCT, TRIAL_IMPRINTS } from '../data/trials';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { wallClock } from '../engine/clock';
import type { Game } from '../engine/game';
import { amount, an, sentence, theName } from '../engine/numText';
import type { GameState, SecretRealmRun } from '../engine/state';
import { playerStats } from '../engine/stats';
import { beforeLeavingRealm } from '../engine/systems/beforeYouGo';
import { AUTO_HEAL_DESPERATE, chaosOpen, chaosPrize, dropOdds, dungeonBlocker, resumeBlocker } from '../engine/systems/combat';
import { alreadyKnows, haveForCost, healAmount, itemCount } from '../engine/systems/inventory';
import { powerAgainst } from '../engine/systems/power';
import { monsterDuelStats } from '../engine/systems/quickFight';
import { realmExitLines } from '../engine/systems/realmExit';
import { playerDuelStats } from '../engine/systems/rivals';
import { inSeclusion } from '../engine/systems/seclusion';
import { currentRealm, entryRequirements, fightOddsNote, FIGHT_ODDS_NOTE, floorChoices, nextRealmFor, realmFightBlocker, realmSchedule, sealBlocker, visibleRealms, type FloorChoice } from '../engine/systems/secretRealm';
import { currentTrial, trialProgress, trialReady } from '../engine/systems/trials';
import { isUnlocked } from '../engine/systems/tutorial';
import { duration, pct } from '../ui/format';
import { chancePct } from '../ui/oddsText';
import { powerTone } from '../ui/powerTone';
import { finds, FLOOR_INFO } from '../ui/secretRealmWords';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const TITLE = 'Dungeons and secret realms';
/** The website's own run counts. None: again and again while they can pay. */
const RUN_CHOICES = [0, 1, 2, 3, 5, 10, 25];
/** How many more of a drop they may go in for, and how much healing they may keep back: the website has a box for each. */
const MORE_CHOICES = [1, 5, 10, 25, 100];
const KEEP_CHOICES = [0, 1, 3, 5, 10, 25, 100];
/** The next choice, and the first again after the last. */
const following = (all: number[], n: number): number => all[(all.indexOf(n) + 1) % all.length];
const back = (id = 'home', label = 'Back'): Button => button(id, label);
const some = (n: number, one: string, many = `${one}s`): string => `${amount(n)} ${n === 1 ? one : many}`;
const stones = (n: number): string => some(n, 'spirit stone');
const whole = (t: string | undefined): number => (/^\d{1,9}$/.test(t ?? '') ? Number(t) : -1);
const show = (page: Page, toast = ''): Came => came({ toast, page });
/** The page they asked for of a long list, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string, size = LONG): { rows: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / size) - 1);
  const at = Math.max(0, Math.min(n, last));
  return { rows: all.slice(at * size, (at + 1) * size), more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}
const vitality = (g: Game, hp: number): string => `${amount(hp)} of ${amount(playerStats(g.state, g.mods()).maxHp)} vitality`;

export function delveHome(g: Game): Page {
  const s = g.state;
  const page: Page = { title: TITLE, sub: '', text: [], notes: [], buttons: [] };
  if (!isUnlocked(s, 'combat')) {
    page.notes.push(`${UNLOCK_BY_KEY.combat.requirement} before you can go into either.`);
    return page;
  }
  const now = wallClock();
  const run = s.secretRealms.run;
  const inside = currentRealm(s);
  const d = under(s);
  const waiting = shown(s).filter((x) => x.id !== d?.id && s.dungeonRecords[x.id]?.paused);
  const open = visibleRealms(s, now).filter((r) => ready(g, r, now));
  const near = shown(s).filter((x) => keep(s, x));
  const can = near.filter((x) => !(s.dungeonRecords[x.id]?.paused ? resumeWhy(s, x.id) : enterWhy(g, x.id))).length;
  const next = nextOpening(s, now);
  const trial = currentTrial(s);
  const heal = s.autoHeal.itemId;
  page.sub = run && inside ? `You are inside ${theName(plain(inside.name))}` : d ? `You are in ${theName(d.name)}` : 'You are in neither now';
  page.notes.push(next ? `Opens next: ${theName(next.def.name)}, in ${duration((next.at - now) / 1000)}.` : 'No secret realm on a clock admits your cultivation.');
  page.buttons.push(
    ...(run && inside ? [button('run', `Go on in ${theName(plain(inside.name))}`, `Floor ${run.floor} of ${inside.floors}. ${closes(run.closesAt, now)}`)] : []),
    ...(d ? [button(`in:${d.id}`, `See how ${theName(d.name)} goes`, floorLine(s, d))] : []),
    ...(run ? [] : waiting.slice(0, 2).map((x) => button(`dungeon:${x.id}`, `Go back to ${theName(x.name)}`, `Your place is kept at floor ${s.dungeonRecords[x.id].paused!.index + 1} of ${x.monsters.length}`))),
    ...open.slice(0, 2).map((r) => button(`realm:${r.id}`, `Enter ${theName(plain(r.name))}`, status(r, now))),
    button('dungeons:0', 'Dungeons', can ? `${can} you can go into now` : 'None you can go into now'),
    ...(run ? [] : [button('realms:0', 'Secret realms', open.length ? `${open.length} open to you now` : 'None open to you now')]),
    button('heal:0', 'What heals you in a fight', heal ? `${itemName(heal)}, ${amount(itemCount(s, heal))} held` : 'Nothing chosen'),
    ...(trial ? [button('trial', trial.name, trialReady(s, trial) ? 'All three tasks are done' : 'Three tasks for your realm')] : []),
    button('how', 'How they work'),
  );
  return page;
}

export function delvePress(g: Game, id: string): Came {
  const s = g.state;
  if (!isUnlocked(s, 'combat')) return show(delveHome(g));
  const parts = id.split(':');
  const [verb, a = '', b = '', c = ''] = parts;
  /** What is left of the id from here on: an item's own colons are its own. */
  const from = (n: number): string => parts.slice(n).join(':');
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  switch (verb) {
    case 'how': return show(howPage(a === 'run' && !!s.secretRealms.run));
    case 'heal': return show(healPage(g, whole(a)));
    case 'mend': {
      const item = from(1);
      return item === '' || healing(s).includes(item) ? pressed(() => g.setAutoHeal(item || null, s.autoHeal.thresholdPct), () => healPage(g, 0)) : show(healPage(g, 0));
    }
    case 'below': return THRESHOLDS.includes(whole(a)) ? pressed(() => g.setAutoHeal(s.autoHeal.itemId, whole(a)), () => healPage(g, 0)) : show(healPage(g, 0));
    case 'trial': return show(trialPage(g));
    case 'claim': {
      const t = currentTrial(s);
      return t && t.realm === whole(a) && trialReady(s, t) ? pressed(() => g.claimTrial(t.realm), () => (currentTrial(s) ? trialPage(g) : delveHome(g))) : show(trialPage(g));
    }
    case 'dungeons': return show(dungeonsPage(g, whole(a), false));
    case 'below-you': return show(dungeonsPage(g, whole(a), true));
    case 'realms': return show(realmsPage(g, whole(a)));
    case 'run': return show(runPage(g));
    case 'carry': return show(carryPage(g));
    case 'floor': case 'left': return floorPress(g, a, b, verb === 'left');
    case 'realm': case 'look': case 'gives': case 'enter': case 'seal': return realmPress(g, verb, a, b);
    default: break;
  }
  const d = shown(s).find((x) => x.id === a);
  if (!d) return show(verb === 'home' ? delveHome(g) : dungeonsPage(g, 0, false));
  const its = (): Page => dungeonPage(g, d);
  const running = under(s)?.id === d.id;
  // The website offers no way in while a run waits to be finished or let go: the engine would drop it, entry and all.
  const fresh = !running && !s.dungeonRecords[d.id]?.paused;
  const offered = b === begun(s);
  switch (verb) {
    case 'in': return show(running ? inPage(g, d) : its());
    case 'last': return running && offered && s.action?.type === 'dungeon' && s.action.runs !== 0 ? pressed(() => g.stopAfterThisRun(), () => inPage(g, d)) : show(running ? inPage(g, d) : its());
    case 'out': return running && offered ? pressed(() => g.stopAction(), its) : show(running ? inPage(g, d) : its());
    case 'back': return s.dungeonRecords[d.id]?.paused && offered && !resumeWhy(s, d.id) ? pressed(() => g.resumeDungeon(d.id), () => (under(s)?.id === d.id ? inPage(g, d) : its())) : show(its());
    case 'drop': return show(s.dungeonRecords[d.id]?.paused ? dropPage(s, d) : its());
    case 'dropped': return s.dungeonRecords[d.id]?.paused && offered ? pressed(() => g.forgetDungeonRun(d.id), its) : show(its());
    case 'chest': return show(chestPage(g, d));
    case 'runs': return show(fresh ? runsPage(g, d, false) : its());
    case 'chaos': return show(fresh && chaosOpen(s, d.id) ? runsPage(g, d, true) : its());
    case 'until': return show(fresh && !d.key ? untilPage(g, d, whole(b)) : its());
    case 'plan': return show(fresh && !d.key ? planPage(g, d, planOf(d, b, c, parts[4], from(5))) : its());
    case 'stock': return show(fresh && !d.key ? stockPage(g, d, planOf(d, b, c, '0', ''), whole(parts[4])) : its());
    case 'planned': {
      const itemId = parts.slice(6).join(':');
      const more = itemId ? whole(parts[5]) - haveForCost(s, itemId) : 0;
      const p = planOf(d, c, parts[4], String(more), itemId);
      if (!fresh || !offered || !!d.key || `planned:${plannedId(s, d, p)}` !== id || enterWhy(g, d.id)) return show(its());
      return pressed(() => g.startDungeon(d.id, p.runs || undefined, {
        ...(p.itemId ? { until: { itemId: p.itemId, qty: whole(parts[5]) } } : {}), ...(p.keep ? { keepHeal: p.keep } : {}),
      }), () => (under(s)?.id === d.id ? inPage(g, d) : its()));
    }
    case 'go': case 'wild': {
      const runs = RUN_CHOICES.includes(whole(c)) ? whole(c) : -1;
      const chaos = verb === 'wild';
      if (!fresh || !offered || runs < 0 || enterWhy(g, d.id, chaos)) return show(its());
      return pressed(() => g.startDungeon(d.id, runs || undefined, chaos ? { chaos } : {}), () => (under(s)?.id === d.id ? inPage(g, d) : its()));
    }
    case 'till': {
      const itemId = from(4);
      const qty = haveForCost(s, itemId) + 1;
      if (!fresh || !offered || !!d.key || !dungeonDrops(d.id).includes(itemId) || c !== String(qty) || enterWhy(g, d.id)) return show(its());
      return pressed(() => g.startDungeon(d.id, undefined, { until: { itemId, qty } }), () => (under(s)?.id === d.id ? inPage(g, d) : its()));
    }
    default: return show(its());
  }
}

// ---- Dungeons

/** The dungeon they are in now. */
function under(s: GameState): DungeonDef | null {
  return s.action?.type === 'dungeon' && s.combat ? (DUNGEON_BY_ID[s.action.dungeonId] ?? null) : null;
}
/** How many runs they have ever begun: a button that enters or leaves carries it. */
const begun = (s: GameState): string => String(s.stats.dungeonRuns ?? 0);
const lord = (d: DungeonDef) => MONSTERS[d.monsters[d.monsters.length - 1]];

/** The dungeons the website lists for them: those within reach, and a sealed vault once they hold its key or have been inside. */
function shown(s: GameState): DungeonDef[] {
  const reach = Math.max(4, s.player.realm + DUNGEON_SHOWN_AHEAD);
  const vault = (d: DungeonDef) => lord(d).realm <= s.player.realm && (itemCount(s, d.key!) > 0 || !!s.dungeonRecords[d.id] || under(s)?.id === d.id);
  return [...DUNGEONS.filter((d) => lord(d).realm <= reach), ...VAULT_DUNGEONS.filter(vault)];
}
/** Those that stay in view: near their realm, under way, or with a place kept. The rest are folded, as on the website. */
const keep = (s: GameState, d: DungeonDef): boolean => lord(d).realm >= s.player.realm - 1 || under(s)?.id === d.id || !!s.dungeonRecords[d.id]?.paused;

/** Why no dungeon at all can be gone into now, or null. */
const barred = (s: GameState): string | null => realmFightBlocker(s) ?? (inSeclusion(s) ? 'The door is sealed. Break your seclusion first.' : null);
const enterWhy = (g: Game, id: string, chaos = false): string | null => barred(g.state) ?? dungeonBlocker(g, id, chaos);
const resumeWhy = (s: GameState, id: string): string | null => barred(s) ?? resumeBlocker(s, id);

const floorLine = (s: GameState, d: DungeonDef): string => `Floor ${s.action?.type === 'dungeon' ? s.action.index + 1 : 1} of ${d.monsters.length}. ${plain(MONSTERS[s.combat!.monsterId]?.name ?? lord(d).name)}`;
/** How strong something is beside them, in the website's words. */
function strength(g: Game, monsterId: string, scale = 1): string {
  const p = powerAgainst(playerDuelStats(g), monsterDuelStats(realmBeast(monsterId), scale), true);
  return powerTone(p.theirs, p.mine).word;
}
/** What the Chronicle last said of how a run here ended: the clear and its chest, or who drove them out. */
function lastTime(s: GameState, d: DungeonDef): string {
  const line = s.log.findLast((e) => e.text.includes(`${d.name} cleared in `) || e.text.includes(` drives you out of the ${d.name}.`));
  return line ? `Last time: ${plain(line.text).replace(' the The ', ' the ')}` : '';
}

function dungeonsPage(g: Game, n: number, below: boolean): Page {
  const s = g.state;
  const all = shown(s);
  const easier = all.filter((d) => !keep(s, d));
  const first = (d: DungeonDef) => (under(s)?.id === d.id ? 0 : s.dungeonRecords[d.id]?.paused ? 1 : 2);
  const list = below ? easier : all.filter((d) => keep(s, d)).sort((x, y) => first(x) - first(y));
  const { rows, more } = turn(list, n, (p) => `${below ? 'below-you' : 'dungeons'}:${p}`);
  const why = barred(s);
  const deeper = DUNGEONS.length - all.filter((d) => !d.key).length;
  return {
    title: below ? 'Dungeons below you' : 'Dungeons', sub: '', text: [],
    notes: [...(why ? [why] : []), ...(!below && deeper ? [`${deeper === 1 ? 'One more lies' : `${deeper} more lie`} deeper in the world, for when you are stronger.`] : [])],
    buttons: [
      ...rows.map((d) => {
        const rec = s.dungeonRecords[d.id];
        const stands = under(s)?.id === d.id ? 'You are inside' : rec?.paused ? 'Your place is kept' : rec?.clears ? some(rec.clears, 'clear') : 'Not cleared yet';
        return button(`${under(s)?.id === d.id ? 'in' : 'dungeon'}:${d.id}`, d.name, `${d.realmBand}. ${stands}`);
      }),
      ...more,
      ...(!below && easier.length ? [button('below-you:0', 'Dungeons below you', some(easier.length, 'dungeon'))] : []),
      below ? back('dungeons:0') : back(),
    ],
  };
}

/** The line of fights, one after another. */
function road(d: DungeonDef): string {
  const line: { id: string; n: number }[] = [];
  for (const id of d.monsters) {
    const last = line[line.length - 1];
    if (last?.id === id) last.n++;
    else line.push({ id, n: 1 });
  }
  return `${line.map(({ id, n }) => `${MONSTERS[id].name}${n > 1 ? ` ×${n}` : ''}`).join(', then ')}.`;
}
const entry = (s: GameState, d: DungeonDef): string =>
  d.key ? `Each run uses up ${an(ITEMS[d.key].name)}. You hold ${amount(itemCount(s, d.key))}.` : `Each run costs ${stones(d.entryStones)}. You hold ${amount(s.spiritStones)}.`;

function dungeonPage(g: Game, d: DungeonDef): Page {
  const s = g.state;
  const rec = s.dungeonRecords[d.id];
  const boss = lord(d);
  const paused = rec?.paused;
  const running = under(s)?.id === d.id;
  const why = running ? null : paused ? resumeWhy(s, d.id) : enterWhy(g, d.id);
  const last = lastTime(s, d);
  const leaves = under(s);
  const ways: Button[] = running
    ? [button(`in:${d.id}`, 'See how it goes')]
    : paused
      ? [button(`back:${d.id}:${begun(s)}`, `Go back in at floor ${paused.index + 1}`, why ?? 'It finishes this run. Its entry is paid', !why), button(`drop:${d.id}`, 'Let the run go')]
      : [
        button(`go:${d.id}:${begun(s)}:1`, 'Go in for one run', why ?? (d.key ? `Uses up ${an(ITEMS[d.key].name)}` : `${sentence(stones(d.entryStones))}`), !why),
        button(`runs:${d.id}`, 'Go in for more runs', '', !why),
        ...(d.key ? [] : [
          button(`until:${d.id}`, 'Go in until it gives something', '', !why),
          button(`plan:${d.id}:1:0:0:`, 'Say when to stop', 'Runs, a drop and your healing, all at once', !why),
        ]),
        ...(chaosOpen(s, d.id) ? [button(`chaos:${d.id}`, 'Its chaos', rec?.chaosClears ? `Cleared ${some(rec.chaosClears, 'time')}` : 'A harder version, with a cache of its own', !why)] : []),
      ];
  return {
    title: d.name, sub: d.realmBand,
    text: [plain(d.description), road(d), ...(last ? [last] : [])],
    notes: [
      ...(paused ? [`Your place is kept at floor ${paused.index + 1} of ${d.monsters.length}, with ${amount(paused.hp)} vitality.`] : []),
      `Its lord is ${strength(g, boss.id)}: ${boss.name}, ${realmTitle(boss.realm)}.`,
      entry(s, d),
      `Every clear pays ${amount(d.chest.stones[0])} to ${stones(d.chest.stones[1])}, what is in the chest, and its lord’s own drops.`,
      `The first clear alone gives ${d.firstClear.map((i) => `${i.qty} ${ITEMS[i.itemId].name}`).join(', ')}.${rec?.firstClearClaimed ? ' You have had it.' : ''}`,
      ...(rec?.clears ? [`${sentence(some(rec.clears, 'clear'))}${rec.fastestSec === null ? '' : `, the fastest in ${duration(rec.fastestSec)}`}.`] : []),
      ...(!d.key && !chaosOpen(s, d.id) && rec?.clears ? [`Its chaos opens after ${CHAOS_AFTER} clears.`] : []),
      ...(!running && leaves ? [`You are in ${theName(leaves.name)}. Go in here and your place there is kept.`] : []),
    ],
    buttons: [...ways, button(`chest:${d.id}`, 'What the chest can hold'), back('dungeons:0')],
  };
}

/** A drop's chance, as the website gives it. */
const odds = (n: number): string => (n >= 1 ? 'always' : pct(n, n < 0.05 ? 1 : 0));
const learnt = (s: GameState, id: string): string => (ITEMS[id]?.teaches && alreadyKnows(s, id) ? ', learned already' : '');

function chestPage(g: Game, d: DungeonDef): Page {
  const s = g.state;
  return {
    title: 'What the chest can hold', sub: d.name,
    text: d.chest.loot.slice(0, LONG).map((l) => `${ITEMS[l.itemId].name}: ${odds(dropOdds(s, g.mods(), l.chance).chance)}. You hold ${amount(s.bank[l.itemId] ?? 0)}${learnt(s, l.itemId)}.`),
    notes: ['Each is a chance of its own on every clear, with your fortune and loot chance counted. The lord’s own drops come besides.'],
    buttons: [back(`dungeon:${d.id}`)],
  };
}

function runsPage(g: Game, d: DungeonDef, chaos: boolean): Page {
  const s = g.state;
  const why = enterWhy(g, d.id, chaos);
  const prize = chaosPrize(d);
  return {
    title: chaos ? `The chaos of ${theName(d.name)}` : d.name, sub: 'For how many runs?',
    text: chaos ? [
      `Every foe has a habit, and vitality returns at ${pct(CHAOS_HEAL_SHARE)} of its usual pace between floors.`,
      `Its cache adds ${pct(CHAOS_STONES_MULT - 1)} of the chest’s spirit stones, and has a ${pct(CHAOS_RARE_CHANCE)} chance of ${prize ? itemName(prize.itemId) : 'its rarest drop'}.`,
    ] : [],
    notes: [entry(s, d), 'Each run is paid as it begins. A defeat ends them all.', ...(why ? [why] : [])],
    buttons: [
      ...RUN_CHOICES.map((n) => button(`${chaos ? 'wild' : 'go'}:${d.id}:${begun(s)}:${n}`, n ? some(n, 'run') : 'Again and again', n ? (d.key ? '' : `${sentence(stones(n * d.entryStones))} in all`) : d.key ? 'While you hold a key' : 'While you can pay the entry', !why)),
      back(`dungeon:${d.id}`),
    ],
  };
}

function untilPage(g: Game, d: DungeonDef, n: number): Page {
  const s = g.state;
  const why = enterWhy(g, d.id);
  // The chest's things first, then its lord's, as the website lists them.
  const { rows, more } = turn(dungeonDrops(d.id).filter((i) => ITEMS[i]), n, (p) => `until:${d.id}:${p}`);
  return {
    title: d.name, sub: 'Until you hold one more of what?', text: [],
    notes: [entry(s, d), 'It is counted as each run ends, and you leave when you hold it, cannot pay, or are defeated.', ...(why ? [why] : [])],
    buttons: [...rows.map((i) => button(`till:${d.id}:${begun(s)}:${haveForCost(s, i) + 1}:${i}`, itemName(i), `You hold ${amount(haveForCost(s, i))}${learnt(s, i)}`, !why)), ...more, back(`dungeon:${d.id}`)],
  };
}

// The three stops the website sets beside its Enter button, together. The pages carry them in their buttons, and nothing is kept.
interface Plan { runs: number; keep: number; more: number; itemId: string }
/** A plan out of a button: what is not one of the choices is left out of it. */
function planOf(d: DungeonDef, runs = '', keepHeal = '', more = '', item = ''): Plan {
  const itemId = dungeonDrops(d.id).includes(item) && ITEMS[item] && MORE_CHOICES.includes(whole(more)) ? item : '';
  return { runs: RUN_CHOICES.includes(whole(runs)) ? whole(runs) : 1, keep: KEEP_CHOICES.includes(whole(keepHeal)) ? whole(keepHeal) : 0, more: itemId ? whole(more) : 0, itemId };
}
const planId = (d: DungeonDef, p: Plan): string => `plan:${d.id}:${p.runs}:${p.keep}:${p.more}:${p.itemId}`;
/** The press that goes in: it names the number they would hold, so it does nothing once they hold another. */
const plannedId = (s: GameState, d: DungeonDef, p: Plan): string => `${d.id}:${begun(s)}:${p.runs}:${p.keep}:${p.itemId ? haveForCost(s, p.itemId) + p.more : 0}:${p.itemId}`;

function planPage(g: Game, d: DungeonDef, p: Plan): Page {
  const s = g.state;
  const why = enterWhy(g, d.id);
  const heal = s.autoHeal.itemId;
  const stops = [
    p.runs ? `after ${some(p.runs, 'run')}` : 'when you cannot pay',
    ...(p.itemId ? [`once you hold ${amount(haveForCost(s, p.itemId) + p.more)} ${itemName(p.itemId)}`] : []),
    ...(p.keep ? [`when you are down to ${amount(p.keep)}${heal ? ` ${itemName(heal)}` : ' of what heals you'}`] : []),
  ];
  return {
    title: d.name, sub: 'When will you stop?',
    text: [`You leave ${stops.join(', or ')}, whichever comes first.`],
    notes: [entry(s, d), 'It is looked at as each run ends. A defeat ends them all.', ...(why ? [why] : [])],
    buttons: [
      button(planId(d, { ...p, runs: following(RUN_CHOICES, p.runs) }), `Runs: ${p.runs || 'again and again'}`, 'Press for another number'),
      button(`stock:${d.id}:${p.runs}:${p.keep}:0`, p.itemId ? 'Another drop' : 'Stop at a drop', p.itemId ? itemName(p.itemId) : 'None chosen'),
      ...(p.itemId ? [button(planId(d, { ...p, more: following(MORE_CHOICES, p.more) }), `How many more: ${p.more}`, `You hold ${amount(haveForCost(s, p.itemId))}`)] : []),
      button(planId(d, { ...p, keep: following(KEEP_CHOICES, p.keep) }), `Keep healing back: ${p.keep || 'none'}`, heal ? `${itemName(heal)}, ${amount(itemCount(s, heal))} held` : 'You have chosen nothing that heals you', !!heal || p.keep > 0),
      button(`planned:${plannedId(s, d, p)}`, 'Go in', p.runs ? `${sentence(stones(p.runs * d.entryStones))} in all` : 'While you can pay the entry', !why),
      back(`dungeon:${d.id}`),
    ],
  };
}

function stockPage(g: Game, d: DungeonDef, p: Plan, n: number): Page {
  const s = g.state;
  const { rows, more } = turn(dungeonDrops(d.id).filter((i) => ITEMS[i]), n, (at) => `stock:${d.id}:${p.runs}:${p.keep}:${at}`, 5);
  return {
    title: d.name, sub: 'Stop at which drop?', text: [], notes: [],
    buttons: [...rows.map((i) => button(planId(d, { ...p, more: 1, itemId: i }), itemName(i), `You hold ${amount(haveForCost(s, i))}${learnt(s, i)}`)), ...more, back(planId(d, p), 'No drop')],
  };
}

function inPage(g: Game, d: DungeonDef): Page {
  const s = g.state;
  const c = s.combat!;
  const a = s.action?.type === 'dungeon' ? s.action : null;
  const foe = MONSTERS[c.monsterId];
  const left = a?.runs;
  const heal = s.autoHeal.itemId;
  const last = lastTime(s, d);
  return {
    title: a?.chaos ? `The chaos of ${theName(d.name)}` : d.name, sub: `Floor ${(a?.index ?? 0) + 1} of ${d.monsters.length}`,
    text: [
      c.respawnSec > 0 || !foe ? 'Nothing stands before you for a moment. The next foe is close.' : `You are fighting ${an(foe.name)}: ${amount(Math.max(0, c.enemyHp))} of ${amount(foe.hp)} vitality left.`,
      `You have ${vitality(g, s.player.hp)}.`,
      ...(last ? [last] : []),
    ],
    notes: [
      'The fight goes on by itself. You can close this page.',
      // The engine keeps the place and not the chaos (combat.ts, resumeDungeon).
      ...(a?.chaos ? ['Leave part way, and the run you come back to is the ordinary one, with no cache.'] : []),
      left === undefined ? 'When it ends you go in again while you can pay.' : left === 0 ? 'You leave when this run ends.' : `${sentence(some(left, 'more run'))} after this one.`,
      ...(a?.until ? [`You leave once you hold ${amount(a.until.qty)} ${itemName(a.until.itemId)}. You hold ${amount(haveForCost(s, a.until.itemId))}.`] : []),
      ...(a?.keepHeal !== undefined ? [`You leave when your healing is down to ${amount(a.keepHeal)}.`] : []),
      heal ? `Healing: ${itemName(heal)}, ${amount(itemCount(s, heal))} held, used below ${s.autoHeal.thresholdPct}% vitality.` : 'No healing item is chosen for your fights.',
      `This run has taken ${duration(c.dungeonElapsed)}.`,
    ],
    buttons: [
      button(`in:${d.id}`, 'Look again'),
      ...(left === 0 ? [] : [button(`last:${d.id}:${begun(s)}`, 'Stop after this run')]),
      button(`out:${d.id}:${begun(s)}`, 'Leave now', 'Your place and your vitality are kept as they are'),
      button('heal:0', 'What heals you in a fight'),
      back(),
    ],
  };
}

function dropPage(s: GameState, d: DungeonDef): Page {
  return {
    title: 'Let the run go', sub: d.name, text: [`You lose your place at floor ${s.dungeonRecords[d.id].paused!.index + 1} of ${d.monsters.length}, and its entry is not given back.`], notes: ['The next run is paid for anew.'],
    buttons: [button(`dropped:${d.id}:${begun(s)}`, 'Let it go'), back(`dungeon:${d.id}`, 'Keep it')],
  };
}

// ---- Secret realms

const closes = (at: number, now: number): string => `Closes in ${duration((at - now) / 1000)}`;
const ready = (g: Game, r: SecretRealmDef, now: number): boolean => entryRequirements(g, r, now).every((x) => x.met);
const inBand = (s: GameState, r: SecretRealmDef): boolean => s.player.realm >= r.minRealm && s.player.realm <= r.maxRealm;
const sealed = (s: GameState, r: SecretRealmDef): boolean => !r.festival && !r.own && itemCount(s, sealItemId(r.id)) > 0;
function status(r: SecretRealmDef, now: number): string {
  const t = realmSchedule(r, now);
  return r.own ? 'Open all day' : t.open ? `Open now. ${closes(t.closesAt, now)}` : `Opens in ${duration((t.opensAt - now) / 1000)}`;
}

/** The realm of their cultivation that opens next: one open now counts from its following opening. */
function nextOpening(s: GameState, now: number): { def: SecretRealmDef; at: number } | null {
  const next = nextRealmFor(s, now);
  if (next && !next.open) return next;
  const opens = (r: SecretRealmDef): number => {
    const t = realmSchedule(r, now);
    return t.open ? realmSchedule(r, t.closesAt).opensAt : t.opensAt;
  };
  return SECRET_REALMS.filter((r) => inBand(s, r)).map((def) => ({ def, at: opens(def) })).sort((x, y) => x.at - y.at)[0] ?? null;
}

/** What the last realm they came out of gave, in the Chronicle's own words. */
function lastHaul(s: GameState): string {
  const line = s.log.findLast((e) => / Haul: .* spirit stones/.test(e.text));
  return line ? plain(line.text) : '';
}

function realmsPage(g: Game, n: number): Page {
  const s = g.state;
  if (s.secretRealms.run) return runPage(g);
  const now = wallClock();
  // The website shows every realm there is. Here: those that admit them, those whose seal they hold, and the next above.
  const first = (r: SecretRealmDef) => (ready(g, r, now) ? 0 : inBand(s, r) ? 1 : 2);
  const list = visibleRealms(s, now).filter((r) => inBand(s, r) || r.own || r.festival || sealed(s, r))
    .map((r) => ({ r, at: realmSchedule(r, now).opensAt })).sort((x, y) => first(x.r) - first(y.r) || x.at - y.at).map((x) => x.r);
  const above = SECRET_REALMS.find((r) => r.minRealm > s.player.realm);
  const { rows, more } = turn(list, n, (p) => `realms:${p}`);
  const haul = lastHaul(s);
  return {
    title: 'Secret realms', sub: 'You are inside none now', text: haul ? [`Last time: ${haul}`] : [],
    notes: above ? [`${sentence(theName(above.name))} will admit you from ${realmTitle(above.minRealm)}.`] : [],
    buttons: [
      ...rows.map((r) => button(`realm:${r.id}`, plain(r.name), `${status(r, now)}${inBand(s, r) && realmSchedule(r, now).open && !ready(g, r, now) ? '. Not for you now' : ''}${sealed(s, r) ? '. You hold its seal' : ''}`)),
      ...more, back(),
    ],
  };
}

/** A press on a realm they are not in. Only one the website lists can be asked for: a festival's is there only while it lasts. */
function realmPress(g: Game, verb: string, id: string, offered: string): Came {
  const s = g.state;
  if (s.secretRealms.run) return show(runPage(g));
  const now = wallClock();
  const def = visibleRealms(s, now).find((r) => r.id === id);
  if (!def) return show(realmsPage(g, 0));
  if (verb === 'look') return show(lookPage(g, def));
  if (verb === 'gives') return show(givesPage(def));
  const enters = verb === 'enter' ? offered === String(realmSchedule(def, now).openingId) && ready(g, def, now) : verb === 'seal' && !sealBlocker(g, def, now);
  if (!enters) return show(realmPage(g, def));
  const toast = chronicled(g, () => (verb === 'seal' ? g.enterWithSeal(def.id) : g.enterSecretRealm(def.id)));
  return show(s.secretRealms.run ? runPage(g) : realmPage(g, def), toast);
}

function realmPage(g: Game, r: SecretRealmDef): Page {
  const s = g.state;
  const now = wallClock();
  const unmet = entryRequirements(g, r, now).filter((x) => !x.met).map((x) => x.label);
  const ENTERED = 'Not yet entered';
  const been = unmet.find((x) => x.startsWith(ENTERED));
  const rest = unmet.filter((x) => x !== been);
  const best = s.secretRealms.bestFloor[r.id] ?? 0;
  const clears = s.secretRealms.clears[r.id] ?? 0;
  const why = sealBlocker(g, r, now);
  const fighting = s.action?.type === 'combat' || s.action?.type === 'dungeon' || s.action?.type === 'invasion';
  return {
    title: plain(r.name), sub: status(r, now), text: [plain(r.description)],
    notes: [
      ...(been ? [`You have entered it already${been.slice(ENTERED.length)}.`] : []),
      ...(rest.length ? [`It will not admit you now. Not met: ${rest.join('; ')}.`] : []),
      `It admits ${r.minRealm === r.maxRealm ? realmTitle(r.minRealm) : `${realmTitle(r.minRealm)} to ${realmTitle(r.maxRealm)}`}, and is ${r.floors} floors deep.`,
      r.festival ? 'You can enter once a day while the festival lasts.' : r.own ? `You can enter once a day, for ${duration(r.openMinutes * 60)}.` : `It opens for ${r.openMinutes} minutes every ${r.periodHours} hours, and admits you once ${r.oncePerDay ? 'a day' : 'each time'}.`,
      ...(best || clears ? [`Your deepest floor: ${best}. Guardians beaten: ${clears}.`] : []),
      ...(fighting ? ['The fight you are in stops at the door. A dungeon keeps your place.'] : []),
    ],
    buttons: [
      button(`enter:${r.id}:${realmSchedule(r, now).openingId}`, 'Enter the realm', unmet.length ? '' : `You have ${vitality(g, s.player.hp)}`, !unmet.length),
      ...(sealed(s, r) ? [button(`seal:${r.id}`, 'Open it with its seal', why ?? 'Once a day, whenever you choose', !why)] : []),
      button(`look:${r.id}`, 'What waits inside'),
      button(`gives:${r.id}`, 'What it can give'),
      back('realms:0'),
    ],
  };
}

function lookPage(g: Game, r: SecretRealmDef): Page {
  const s = g.state;
  const me = playerDuelStats(g);
  const theirs = (id: string) => powerAgainst(me, monsterDuelStats(realmBeast(id)), true).theirs;
  const strongest = r.monsters.reduce((a, b) => (theirs(b) > theirs(a) ? b : a), r.monsters[0]);
  const deep = r.floors - 1;
  const heal = s.autoHeal.itemId;
  return {
    title: 'What waits inside', sub: plain(r.name),
    text: [
      `Beasts: ${[...new Set(r.monsters.map((id) => realmBeast(id).name))].join(', ')}.`,
      `The strongest of them, ${realmBeast(strongest).name}, is ${strength(g, strongest)} on the first floor and ${strength(g, strongest, 1 + MONSTER_SCALE_PER_FLOOR * (deep - 1))} on floor ${deep}.`,
      `The guardian on floor ${r.floors}, ${realmBeast(r.guardian).name}, is ${strength(g, r.guardian, GUARDIAN_SCALE)}.`,
    ],
    notes: [
      `You have ${vitality(g, s.player.hp)}.`,
      `Up to ${SUPPLY_USES} of your healing items are used in there, when you fall below half your vitality. ${heal ? `Yours: ${itemName(heal)}, ${amount(itemCount(s, heal))} held.` : 'You have none chosen.'}`,
    ],
    buttons: [button('heal:0', 'What heals you in a fight'), back(`realm:${r.id}`)],
  };
}

function givesPage(r: SecretRealmDef): Page {
  const line = (name: string, list: { itemId: string }[]): string[] => (list.length ? [`${name}: ${finds(list)}.`] : []);
  return {
    title: 'What it can give', sub: plain(r.name),
    text: [...line('Herbs', r.herbs), ...line('Treasure chambers', r.treasures), ...line('The guardian’s hoard', r.guardianLoot), ...line('An inheritance stele', r.inheritance)],
    notes: [`What you find is safe on every ${SAFE_POINT_EVERY}rd floor and when you leave. Fall, and you lose what was not secured.`],
    buttons: [back(`realm:${r.id}`)],
  };
}

/** The floor they stand on, for a button's id: another floor, or the same one settled, is another name. */
const floorTag = (run: SecretRealmRun): string => `${run.realmId}.${run.openingId}.${run.floor}.${run.event.resolved ? 1 : 0}`;

function chances(c: FloorChoice): string {
  const odd = c.guaranteed ? 'Guaranteed' : c.odds === null ? '' : `${chancePct(c.odds)} chance`;
  return [odd, c.detail ? sentence(c.detail) : ''].filter(Boolean).join('. ');
}

function runPage(g: Game): Page {
  const s = g.state;
  const run = s.secretRealms.run;
  const def = currentRealm(s);
  if (!run || !def) return realmsPage(g, 0);
  const now = wallClock();
  const ev = run.event;
  const info = ev.type === 'trap' && ev.trap ? TRAPS[ev.trap] : FLOOR_INFO[ev.type];
  const stands = ev.type === 'rival' && ev.rivalId ? `${RIVAL_BY_ID[ev.rivalId].name} Within` : info.title;
  const loose = Object.keys(run.bag).length + (run.bagStones > 0 ? 1 : 0);
  const heal = s.autoHeal.itemId;
  const safe = realmExitLines(s, now, duration)[1]?.text;
  return {
    title: plain(def.name), sub: `Floor ${run.floor} of ${def.floors}. ${closes(run.closesAt, now)}`,
    // Once a floor is settled, what came of it is what matters.
    text: [...(ev.resolved ? [] : [`${stands}. ${info.text}${ev.monsterId ? ` It is ${an(realmBeast(ev.monsterId).name)}.` : ''}`]), ...(ev.result ? [plain(ev.result)] : [])],
    notes: [
      `You have ${vitality(g, run.hp)}.`,
      ...(safe ? [safe] : []),
      `Healing left to use in here: ${run.supplies} of ${SUPPLY_USES}. ${heal ? `${itemName(heal)}, ${amount(itemCount(s, heal))} held.` : 'You have none chosen.'}`,
    ],
    buttons: [
      ...floorChoices(g).map((c) => {
        const dark = c.id.startsWith('lamp') && s.soul.clarity < LAMP_CLARITY;
        return button(`floor:${floorTag(run)}:${c.id}`, sentence(plain(c.label)), plain(chances(c)), !dark);
      }),
      button('carry', 'What you carry', loose ? `${some(loose, 'find')} not secured` : 'Nothing at risk'),
      button('heal:0', 'What heals you in a fight'),
      ...(!ev.resolved && fightOddsNote(ev.type) ? [button('how:run', 'What the chances count')] : []),
      back(),
    ],
  };
}

/** A choice on the floor they stand on, and only one it offers: the engine would take any other word as walking on. */
function floorPress(g: Game, tag: string, choice: string, sure: boolean): Came {
  const s = g.state;
  const run = s.secretRealms.run;
  const def = currentRealm(s);
  if (!run || !def) return show(outPage(lastHaul(s), 'Secret realms'));
  const offered = floorChoices(g).find((c) => c.id === choice);
  if (tag !== floorTag(run) || !offered || (choice.startsWith('lamp') && s.soul.clarity < LAMP_CLARITY)) return show(runPage(g));
  if (choice === 'leave' && !sure && beforeLeavingRealm(g, wallClock()).length) return show(leavePage(g, tag));
  const told = chronicled(g, () => g.chooseFloor(choice));
  return s.secretRealms.run ? show(runPage(g), told) : show(outPage(told, plain(def.name)));
}

function leavePage(g: Game, tag: string): Page {
  const left = beforeLeavingRealm(g, wallClock());
  return {
    title: 'Leave the realm', sub: 'What you leave behind', text: left.map((l) => `${l.text} ${sentence(l.cost)}.`), notes: ['You keep your bag and everything secured.'],
    buttons: [button(`left:${tag}:leave`, 'Leave anyway'), back('run', 'Stay')],
  };
}

/** Out again: what the Chronicle said of it, haul and all. */
const outPage = (told: string, sub: string): Page => ({ title: 'Out of the realm', sub, text: told ? told.split('\n').slice(-LONG) : ['You are inside no secret realm now.'], notes: [], buttons: [button('realms:0', 'Secret realms'), back()] });

function carryPage(g: Game): Page {
  const s = g.state;
  const run = s.secretRealms.run;
  if (!run) return realmsPage(g, 0);
  const list = (items: Record<string, number>, purse: number): string => [...(purse > 0 ? [stones(purse)] : []), ...Object.entries(items).map(([id, n]) => `${amount(n)} ${itemName(id)}`)].join(', ') || 'nothing';
  return {
    title: 'What you carry', sub: plain(currentRealm(s)?.name ?? ''),
    text: [`Not secured: ${list(run.bag, run.bagStones)}.`, `Secured: ${list(run.secured, run.securedStones)}.`],
    notes: realmExitLines(s, wallClock(), duration).slice(1).map((l) => l.text),
    buttons: [back('run')],
  };
}

// ---- What both draw on

/** The shares of vitality offered here: the website takes any between the first and the last. */
const THRESHOLDS = [20, 30, 40, 50, 60, 70, 80];
const healing = (s: GameState): string[] => Object.keys(s.bank).filter((id) => ITEMS[id]?.pill?.heal || ITEMS[id]?.food).sort(compareItems);

function healPage(g: Game, n: number): Page {
  const s = g.state;
  const now = s.autoHeal.itemId;
  const at = s.autoHeal.thresholdPct;
  const all = healing(s).filter((id) => id !== now);
  // Two rows fewer than another list: the two steps of the threshold and the way to choose nothing stand beside it.
  const size = LONG - 2;
  const last = Math.max(0, Math.ceil(all.length / size) - 1);
  const page = Math.max(0, Math.min(n, last));
  const lower = THRESHOLDS.findLast((t) => t < at);
  const higher = THRESHOLDS.find((t) => t > at);
  const poison = now ? ITEMS[now]?.pill?.toxicity : undefined;
  return {
    title: 'What heals you in a fight', sub: now ? `${itemName(now)}, ${amount(itemCount(s, now))} held` : 'Nothing chosen',
    text: [now ? `It is used by itself below ${at}% vitality. Inside a secret realm, below half.` : 'Choose something, and it is used by itself when your vitality runs low.'],
    notes: [
      ...(poison ? [`Each adds ${poison} toxicity. Over your limit it is held back, unless you are below ${pct(AUTO_HEAL_DESPERATE)} vitality.`] : []),
      ...(all.length || now ? [] : ['You hold nothing that heals.']),
    ],
    buttons: [
      ...all.slice(page * size, (page + 1) * size).map((id) => button(`mend:${id}`, itemName(id), `Heals ${amount(healAmount(id))}. You hold ${amount(itemCount(s, id))}`)),
      ...(last ? [button(`heal:${page === last ? 0 : page + 1}`, page === last ? 'Back to the first' : `More (${page + 1} of ${last + 1})`)] : []),
      ...(higher === undefined ? [] : [button(`below:${higher}`, 'Use it sooner', `Below ${higher}% vitality`)]),
      ...(lower === undefined ? [] : [button(`below:${lower}`, 'Use it later', `Below ${lower}% vitality`)]),
      ...(now ? [button('mend:', 'Use nothing')] : []),
      s.secretRealms.run ? back('run') : back(),
    ],
  };
}

function trialPage(g: Game): Page {
  const s = g.state;
  const t = currentTrial(s);
  if (!t) return delveHome(g);
  const done = trialReady(s, t);
  return {
    title: t.name, sub: realmTitle(t.realm),
    text: trialProgress(s, t).map((x) => `${x.met ? 'Done' : 'To do'}: ${x.label}${!x.met && x.need > 1 ? ` (${amount(x.have)} of ${amount(x.need)})` : ''}.`),
    notes: [
      'No breakthrough needs it, and it stays open for the rest of this life.',
      `It gives +${TRIAL_CULTIVATION_PCT}% cultivation for this life and ${TRIAL_IMPRINTS} more Dao Imprints when it ends${TRIAL_BOND_REALMS.includes(t.realm) ? ', and room for another natal treasure' : ''}.`,
    ],
    buttons: [button(`claim:${t.realm}`, 'Complete the trial', done ? '' : 'Finish all three tasks first', done), back()],
  };
}

function howPage(inside: boolean): Page {
  return {
    title: inside ? 'What the chances count' : 'How they work', sub: '',
    text: inside ? [FIGHT_ODDS_NOTE] : [
      'A dungeon is a fixed line of fights with a lord at the end. Your vitality carries over from one to the next, and the chest comes only when the lord falls.',
      'Leave part way and your place is kept, with the vitality you left with.',
      `A secret realm opens for a while and closes again. Each floor asks one choice. What you find is safe on every ${SAFE_POINT_EVERY}rd floor and when you leave. Fall, and you lose the rest.`,
      'A realm’s seal, found now and then in a dungeon’s chest, opens it once a day whenever you choose, even when you have outgrown it.',
    ],
    notes: [], buttons: [inside ? back('run') : back()],
  };
}
