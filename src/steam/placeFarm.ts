// The player's own spirit fields, as beds in the Steam world (places.ts): one bed to a field, sown and brought in on one's knees.
// Planting, harvesting and fertilising are the website's own buttons for that field (engine/systems/farming.ts); what grows, how fast and
// what it bears is the engine's. Farming never takes the place of what the cultivator is doing, here as there.
//
// Nothing here is in the save.
import { CROP_BY_ID, CROPS, type CropDef } from '../data/farming';
import { FERTILISER_BY_ID, FERTILISERS } from '../data/garden';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import { cropUnlocked, growthRate, growthTarget, isPlotReady, plotCount } from '../engine/systems/farming';
import { fertiliserYield } from '../engine/systems/garden';
import { itemCount } from '../engine/systems/inventory';
import { fieldsHalted } from '../engine/systems/weather';
import { isUnlocked } from '../engine/systems/tutorial';
import { duration } from '../ui/format';

export interface Level { text: string; part: number }
interface Bed { id: string; kind: string; look: string }

/** What was done at a bed just now, for the hands to do after it. */
let tending: { id: string; reaps: boolean; crop: CropDef; n: number; xp: number; turn: number } | null = null;
let turn = 0;
let last = '';

export function forgetFarm(): void {
  tending = null;
  last = '';
}

const nameOf = (id: string): string => ITEMS[id]?.name ?? id;
const fieldOf = (id: string): number => Number(id.slice(id.lastIndexOf('_') + 1));
const root = (p: Bed): string => `craft|${p.id}|${p.kind}|${p.look}`;

/** How a crop looks: as the same herb does in the wild, where it grows there (HandColours.cs). */
const wild = Object.fromEntries(CROPS.map((c) => [c.id, Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.outputs[0]?.itemId === c.harvest)?.id ?? c.id]));

function ripens(g: Game, i: number): string {
  const s = g.state;
  const plot = s.farming.plots[i];
  if (fieldsHalted(s)) return 'Nothing grows in the fields while it is winter';
  return `Ready in about ${duration(Math.max(1, (growthTarget(CROP_BY_ID[plot.crop!]) - plot.growthSec) / growthRate(g)))}`;
}

/** Every field they have, for the beds to be drawn: what grows there and how far on it is. */
export function fieldsShort(g: Game): object[] {
  const s = g.state;
  if (!isUnlocked(s, 'skill:farming')) return [];
  return s.farming.plots.slice(0, plotCount(s)).map((plot) => {
    const crop = plot.crop ? CROP_BY_ID[plot.crop] : undefined;
    return { look: crop ? wild[crop.id] : '', part: crop ? Math.min(1, plot.growthSec / growthTarget(crop)) : 0 };
  });
}

export const tendingShort = (): { at: string; doing: string; got: string } | null => (tending ? { at: tending.id, doing: doing(), got: gotWords() } : null);
const doing = (): string => (tending ? `${tending.reaps ? 'Bringing in' : 'Sowing'} ${tending.crop.name}` : '');
const gotWords = (): string => (tending?.reaps ? `${amount(tending.n)} ${nameOf(tending.crop.harvest)}${tending.xp >= 1 ? `, ${amount(tending.xp)} experience` : ''}` : '');

/** The bed one stands by, laid over what every place tells. */
export function farmView(g: Game, p: Bed, lv: Level): object {
  const s = g.state;
  const i = fieldOf(p.id);
  if (!(i < plotCount(s))) return { open: false };
  const note = `${lv.text}.`;
  if (tending?.id === p.id) {
    const { crop, reaps, n } = tending;
    return {
      busy: true, title: doing(), note: lv.text, part: lv.part, got: gotWords(),
      hand: { act: `${reaps ? 'reap' : 'sow'}|${wild[crop.id]}|${tending.turn}`, skill: 'farming', sec: 5, done: 5, made: 1, lost: 0, shape: '', got: reaps ? [{ id: crop.harvest, n, name: nameOf(crop.harvest) }] : [] },
    };
  }
  const crop = s.farming.plots[i].crop ? CROP_BY_ID[s.farming.plots[i].crop!] : undefined;
  if (!crop) return { title: 'An empty bed', press: 'Sow this bed', note, page: `${root(p)}|list|0|0` };
  if (isPlotReady(s, i)) return { title: crop.name, press: `Bring in the ${crop.name}`, note };
  return { title: crop.name, press: `See to the ${crop.name}`, note: `${ripens(g, i)}. ${note}`, page: `${root(p)}|one|bed` };
}

/** The key at a bed, or a crop chosen on its page: the website's Harvest or Plant for that field. Empty when it was done, else why not. */
export function farmWork(g: Game, p: Bed, choice: string): string {
  const s = g.state;
  const i = fieldOf(p.id);
  if (!(i < plotCount(s))) return 'This bed is not yours to work yet.';
  const ripe = s.farming.plots[i].crop;
  if (!choice) {
    if (!ripe || !isPlotReady(s, i)) return 'There is nothing to bring in here yet.';
    const crop = CROP_BY_ID[ripe];
    const had = itemCount(s, crop.harvest);
    const xp = s.skills.farming.xp;
    g.harvest(i);
    // Sown again by itself at once, if that is chosen: the seed is out of the same basket.
    tending = { id: p.id, reaps: true, crop, n: itemCount(s, crop.harvest) - had, xp: s.skills.farming.xp - xp, turn: ++turn };
    return '';
  }
  const crop = CROP_BY_ID[choice];
  if (!crop) return 'That is not sown here.';
  if (ripe) return 'Something grows in this bed already.';
  g.plant(i, choice);
  if (s.farming.plots[i].crop !== choice) return `${cropUnlocked(s, crop).reason ?? `You have no ${nameOf(crop.seed)} to sow`}.`;
  last = choice;
  tending = { id: p.id, reaps: false, crop, n: 0, xp: 0, turn: ++turn };
  return '';
}

/** Up from the bed: it is all done already. */
export function farmLeave(): boolean {
  const was = !!tending;
  tending = null;
  return was;
}

const PER_PAGE = 8;

/** The page of a bed: the crops, one crop, or what grows there ("bed"). Laid out as every place's page is. */
export function farmPage(g: Game, p: Bed, mode: string, a: string, page: number, lv: Level): object | null {
  const s = g.state;
  const i = fieldOf(p.id);
  if (!(i < plotCount(s))) return null;
  if (mode === 'one') return a === 'bed' ? bedPage(g, p, i, lv) : cropPage(g, p, i, a, lv);
  const group = a === '1' ? 1 : 0;
  const open = CROPS.filter((c) => cropUnlocked(s, c).ok).reverse();
  const closed = CROPS.filter((c) => !cropUnlocked(s, c).ok).sort((x, y) => x.level - y.level);
  const all = group ? [...open, ...closed] : open.filter((c) => itemCount(s, c.seed) > 0);
  const pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const now = Math.min(page, pages - 1);
  const shown = all.slice(now * PER_PAGE, (now + 1) * PER_PAGE);
  const line = (c: CropDef): string => cropUnlocked(s, c).reason?.replace(/^Requires/, 'Needs') ?? `${amount(itemCount(s, c.seed))} to sow. ${duration(c.growthMin * 60)}`;
  return {
    title: 'Your field',
    part: lv.part,
    kinds: ['Seed you hold', 'Every crop'].map((k, n) => ({ id: `${root(p)}|list|${n}|0`, name: k, on: n === group })),
    empty: shown.length ? '' : 'You hold nothing that can be sown. A herb is its own seed: gather some first.',
    recipes: shown.map((c) => ({ id: c.id, name: c.name, to: `${root(p)}|one|${c.id}`, on: c.id === last, open: cropUnlocked(s, c).ok })),
    page: pages > 1 ? `Page ${now + 1} of ${pages}` : '',
    before: now > 0 ? `${root(p)}|list|${group}|${now - 1}` : '',
    after: now < pages - 1 ? `${root(p)}|list|${group}|${now + 1}` : '',
    live: { level: lv.text, now: '', ...Object.fromEntries(shown.map((c) => [c.id, line(c)])) },
  };
}

const plain = { risk: '', grades: '', fires: [], on: false };

function cropPage(g: Game, p: Bed, i: number, id: string, lv: Level): object | null {
  const s = g.state;
  const crop = CROP_BY_ID[id];
  if (!crop) return null;
  const held = itemCount(s, crop.seed);
  const open = cropUnlocked(s, crop);
  return {
    ...plain,
    title: crop.name,
    about: ITEMS[crop.harvest].description,
    makes: `Bears ${crop.yield[0]} to ${crop.yield[1]}, and more in better soil. Grows in ${duration(growthTarget(crop))} at a plain pace.`,
    needs: [{ key: 'need0', met: held > 0 }],
    start: 'Sow it',
    can: open.ok && held > 0 && !s.farming.plots[i].crop,
    why: !open.ok ? `Not yet: it needs ${open.reason!.replace('Requires ', '')}.` : s.farming.plots[i].crop ? 'Something grows in this bed already.' : '',
    use: [],
    back: `${root(p)}|list|0|0`,
    part: lv.part,
    live: { now: '', level: lv.text, need0: `${held > 0 ? '' : 'Still needed: '}1 ${nameOf(crop.seed)}   (you hold ${amount(held)})` },
  };
}

function bedPage(g: Game, p: Bed, i: number, lv: Level): object | null {
  const s = g.state;
  const plot = s.farming.plots[i];
  const crop = plot.crop ? CROP_BY_ID[plot.crop] : undefined;
  if (!crop) return null;
  const live: Record<string, string> = { now: isPlotReady(s, i) ? 'It is ready to bring in.' : `${ripens(g, i)}.`, level: lv.text };
  const feed = plot.fertilized ? [] : FERTILISERS.filter((f) => itemCount(s, f.itemId) > 0).sort((x, y) => fertiliserYield(y, crop) - fertiliserYield(x, crop)).slice(0, 3);
  const use = feed.map((f) => {
    const id = `bed:${i}:${f.itemId}`;
    live[`use${id}`] = `Work in ${nameOf(f.itemId)}   (you hold ${amount(itemCount(s, f.itemId))})`;
    return { id, text: f.what, can: true };
  });
  live[`usebed:${i}:again`] = s.farming.auto ? 'Your beds: brought in and sown again by themselves' : 'Your beds: brought in by your own hand';
  use.push({ id: `bed:${i}:again`, text: s.farming.auto ? 'This goes on wherever you are, while the seed lasts. Press to bring them in by hand instead.' : 'What is ripe waits for you. Press to have them brought in and sown again by themselves.', can: true });
  return {
    ...plain,
    title: crop.name,
    about: ITEMS[crop.harvest].description,
    makes: plot.fertilized ? `${nameOf(plot.fertilizer ?? 'pill_dregs')} is worked into the soil.` : '',
    needs: [],
    start: '',
    can: false,
    why: '',
    use,
    back: `${root(p)}|list|1|0`,
    part: lv.part,
    live,
  };
}

/** A button of a bed's page. False when it is not one. */
export function farmUse(g: Game, id: string): boolean {
  const [what, i, item] = id.split(':');
  if (what !== 'bed') return false;
  if (item === 'again') g.setFarmAuto(!g.state.farming.auto);
  else if (FERTILISER_BY_ID[item] && Number(i) < plotCount(g.state)) g.fertilize(Number(i), item);
  return true;
}
