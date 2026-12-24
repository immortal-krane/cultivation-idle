import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { BLOODLINE_BY_ID, BODY_STAGES, FOUND_COST, INHERITANCES, STANCES } from '../data/bodyRoad';
import { BODY_METHODS } from '../data/bodyMethods';
import { ITEMS } from '../data/items';
import { ELEMENT_PHYSIQUES, FUSED_BODIES, specCost } from '../data/physiques';
import { rankDef } from '../data/physiqueRanks';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { autoBuffOf, autoBuffWhen } from '../engine/systems/autoBuffs';
import { awakenCost, nextRoadRealm, trialStones } from '../engine/systems/bodyRoad';

// Their own body, pressed as the client presses it.

const speak = () => (JSON.parse(steam.speak('self', 'body')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'body', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const FOOD = Object.keys(ITEMS).find((id) => ITEMS[id].food)!;
const TEMPER_PILL = Object.keys(ITEMS).find((id) => autoBuffOf(id) && autoBuffWhen(id) === 'temper')!;

/** Every item there is, plenty of each, so that only what a page asks for can be short. */
const plenty = (s: GameState) => { for (const id of Object.keys(ITEMS)) s.bank[id] = 5000; s.spiritStones = 1e12; };

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 3;
  s.player.stage = 1;
  s.player.physique = null;
  s.stats.cycles = 3;
  change(s);
  reopen(s);
}
function reopen(s: GameState) {
  s.lastUpdate = Date.now();
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** Far along: every door open. */
const far = (s: GameState) => {
  s.player.realm = 12;
  s.legacy.lives = 2;
  s.bodyRoad.realm = 8;
  s.legacy.bodyRoad.highest = 8;
  s.legacy.bodyRoad.inheritances = INHERITANCES.slice(0, 4).map((d) => d.id);
  s.player.root.elements = [{ element: 'fire', affinity: 60 }, { element: 'wood', affinity: 60 }, { element: 'water', affinity: 60 }];
  s.player.foundMethods = BODY_METHODS.filter((m) => m.own).slice(0, 2).map((m) => m.techniqueId);
  s.player.learnedTechniques = [...s.player.learnedTechniques, BODY_METHODS[0].techniqueId];
  s.physique.bodies = [{ id: 'fireBody', stage: 6, progress: 0 }, { id: 'woodBody', stage: 3, progress: 0 }];
  plenty(s);
};
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
/** A press that must change nothing at all. */
const nothing = (id: string) => {
  const was = steam.stateJson();
  const got = answer(id);
  expect(steam.stateJson(), id).toBe(was);
  expect(got.toast, id).toBe('');
  return got.page!;
};
const ACTS = /^(temper|stop|bath|keep|bring|treat|face|run|into|rise|begin|grade|spec|laid|gone|fuse|hold|eat|below|then|up|down|stand|practise|leave|take|wake|found|blended)\b/;
/** Every page that can be shown without changing anything, walked to the end. */
function walk(): Page[] {
  const first = speak();
  const pages: Page[] = [first];
  const seen = new Set<string>();
  const queue = [...first.buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (seen.has(b.id) || !b.can || ACTS.test(b.id)) continue;
    seen.add(b.id);
    const page = nothing(b.id);
    pages.push(page);
    queue.push(...page.buttons);
  }
  for (const p of pages) {
    expect(p.title).not.toBe('');
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect(p.notes.length, p.title).toBeLessThanOrEqual(8);
    expect(new Set(ids(p)).size, `${p.title}: ${ids(p).join(' ')}`).toBe(p.buttons.length);
    expect(words(p)).not.toMatch(/undefined|NaN|Infinity|\[object|—|\.\.|\p{Extended_Pictographic}/u);
  }
  return pages;
}
const saved = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');

describe('their own body in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('opens with the website’s own page, and does nothing before it', () => {
    open((s) => {
      s.player.realm = 0;
      s.player.stage = 0;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'physique');
    });
    expect(speak().buttons).toEqual([]);
    expect(speak().notes).toEqual([`${UNLOCK_BY_KEY.physique.requirement} before your body is yours to temper.`]);
    nothing('temper:core');
    nothing('choices');
  });

  it('is calm at first: where they stand, one next step, and at most six doors', () => {
    for (const change of [(s: GameState) => { s.player.realm = 1; }, () => {}, far]) {
      open(change);
      const home = speak();
      expect(home.buttons.length).toBeLessThanOrEqual(7);
      expect(home.notes.length).toBeLessThanOrEqual(2);
      expect(home.notes[0]).not.toBe('');
    }
    expect(ids(speak())).toEqual(expect.arrayContaining(['road', 'rank', 'forged:0', 'ways', 'arts', 'blood']));
  });

  it('takes a stage’s bath once, tempers, and stops', () => {
    open((s) => { s.bodyRoad.realm = 1; plenty(s); });
    const bath = nextRoadRealm(state())!.bath!;
    const id = press(speak(), 'bath:').id;
    expect(id).toBe('bath:2:0');
    const page = answer(id).page!;
    expect(state().bank[bath]).toBe(4999);
    expect(state().bodyRoad.bath).toBe(true);
    nothing(id);
    const temper = press(page, 'temper:road').id;
    answer(temper);
    expect(state().action?.type).toBe('temper');
    expect(state().physique.focus).toBe('road');
    // Pressed again it does not start the session over.
    nothing(temper);
    nothing('stop:core');
    answer(press(speak(), 'stop:road').id);
    expect(state().action).toBeNull();
    nothing('stop:road');
  });

  it('says what is short, and will not temper without it', () => {
    open();
    const home = speak();
    expect(home.sub).toBe('The Body Road is not yet begun');
    const road = answer('road').page!;
    expect(press(road, 'temper:road').can).toBe(false);
    expect(press(road, 'temper:road').under).toContain('Missing');
    nothing('temper:road');
    expect(answer('supplies').page!.notes.join(' ')).toContain('Nearest');
  });

  it('keeps back what they choose, of the road’s own materials only', () => {
    open(plenty);
    const item = nextRoadRealm(state())!.materials[0].itemId;
    const page = answer(press(answer('supplies').page, `reserve:${item}`).id).page!;
    answer(press(page, 'keep:2500:').id);
    expect(state().bodyRoad.keep).toEqual({ [item]: 2500 });
    nothing('keep:10:spirit_grass');
    nothing(`keep:-4:${item}`);
    nothing(`keep:NaN:${item}`);
    answer(`keep:0:${item}`);
    expect(state().bodyRoad.keep).toEqual({});
  });

  it('faces the road’s trial the website’s automatic way, once for each press', () => {
    open((s) => { s.bodyRoad.realm = 2; s.bodyRoad.stage = BODY_STAGES; s.bodyRoad.bath = true; plenty(s); });
    const page = answer(press(speak(), 'trial').id).page!;
    expect(page.sub).toMatch(/%/);
    expect(page.notes.join(' ')).toContain('kept or not');
    const pills = answer(press(page, 'pills').id).page!;
    const bring = press(pills, 'bring:2:');
    answer(bring.id);
    expect(state().bodyRoad.trialPill).toBe(bring.id.split(':')[2]);
    expect(state().bodyRoad.trialPills).toBe(2);
    nothing('bring:9:spirit_grass');
    const rare = nextRoadRealm(state())!.rare!.itemId;
    const face = press(answer('trial').page, 'face:').id;
    const done = answer(face);
    const after = state();
    expect(after.bodyRoad.trial).toBeNull();
    expect(after.bodyRoad.last).not.toBeNull();
    expect(after.spiritStones).toBe(1e12 - trialStones(3));
    expect(after.bank[rare]).toBe(4999);
    expect(done.page!.title).toMatch(/^The trial: (passed|broken)$/);
    expect(done.toast).not.toBe('');
    if (after.bodyRoad.last!.won) expect(after.bodyRoad.realm).toBe(3);
    else expect(after.bodyRoad.injurySec).toBeGreaterThan(0);
    nothing(face);
  });

  it('treats an injury one pill a press, and lets a trial left by the website run out', () => {
    open((s) => { s.bodyRoad.realm = 2; s.bodyRoad.stage = BODY_STAGES; s.bodyRoad.injurySec = s.bodyRoad.injuryFullSec = 1500; plenty(s); });
    expect(press(answer('trial').page, 'face:').can).toBe(false);
    nothing('face:3:0');
    const treat = press(answer('injury').page, 'treat:').id;
    answer(treat);
    const left = state().bodyRoad.injurySec;
    expect(left).toBeLessThan(1500);
    nothing(treat);
    expect(state().bodyRoad.injurySec).toBe(left);
  });

  it('chooses what the body becomes, and rises once', () => {
    open(plenty);
    const first = answer(press(answer('rank').page, 'choices').id).page!;
    const choice = first.buttons.find((b) => b.id.startsWith('choice:') && !b.under.startsWith('Needs'))!.id.slice(7);
    nothing('rise:2:ordinaryBody');
    answer(press(answer(`choice:${choice}`).page, 'into:').id);
    expect(state().physique.ascent.target).toBe(choice);
    nothing(`into:${choice}`);
    nothing('into:theSageOfNowhere');
    answer('temper:core');
    expect(state().physique.focus).toBe('core');
    const s = state();
    s.physique.ascent.progress = 1e9;
    reopen(s);
    const page = answer(press(answer('rank').page, 'rising').id).page!;
    // Two realms past the rank: the body only catches up, and cannot fail.
    const rise = press(page, 'rise:').id;
    expect(answer(rise).toast).toContain(rankDef(2).name);
    expect(state().player.physique).toBe(choice);
    nothing(rise);
  });

  it('forges a body, faces its trial, and gives it up only after asking', () => {
    open((s) => { s.player.root.elements = [{ element: 'fire', affinity: 80 }]; plenty(s); });
    const list = answer(press(answer('forged:0').page, 'methods').id).page!;
    expect(ids(list)).toContain('method:fireBody');
    nothing('begin:thunderbolt');
    nothing('temper:fireBody');
    answer(press(answer('method:fireBody').page, 'begin:').id);
    expect(state().physique.bodies).toEqual([{ id: 'fireBody', stage: 0, progress: 0 }]);
    nothing('begin:fireBody');
    const s = state();
    s.physique.bodies[0].progress = 1e9;
    reopen(s);
    const grade = press(answer(press(answer('body:fireBody').page, 'grades:').id).page, 'grade:').id;
    answer(grade);
    expect(state().stats.temperingTrials).toBe(1);
    const after = state().physique.bodies[0];
    expect(after.stage === 1 ? after.progress : after.progress / 5e8).toBe(after.stage === 1 ? 0 : 1);
    nothing(grade);
    nothing('laid:fireBody');
    const ask = answer('abandon:fireBody').page!;
    expect(ask.text.join(' ')).toContain('fades');
    expect(state().physique.bodies).toHaveLength(1);
    answer(press(ask, 'gone:').id);
    expect(state().physique.bodies).toEqual([]);
    nothing('gone:fireBody');
  });

  it('specialises a Grade 6 body a step a press, lays it down, and fuses two', () => {
    open(far);
    const spend = specCost(0)[0];
    const spec = press(answer(press(answer('body:fireBody').page, 'specs:').id).page, 'spec:').id;
    answer(spec);
    expect(state().bank[spend.itemId]).toBe(5000 - spend.qty);
    nothing(spec);
    nothing(`spec:1:${5000 - spend.qty}:toString:fireBody`);
    const fusion = FUSED_BODIES.find((f) => f.parents.includes('fireBody') && f.parents.includes('woodBody'))!;
    const ask = answer(press(answer('fusions:0').page, `fusion:${fusion.id}`).id).page!;
    expect(ask.notes.join(' ')).toContain('The two bodies are gone');
    expect(state().physique.fused).toBeNull();
    answer(press(ask, 'fuse:').id);
    expect(state().physique.fused).toBe(fusion.id);
    expect(state().physique.bodies).toEqual([]);
    nothing(`fuse:${fusion.id}`);
    expect(press(answer(`body:${fusion.id}`).page, 'temper:').can).toBe(true);
    open(far);
    answer(press(answer('lay:fireBody').page, 'laid:').id);
    expect(state().physique.bodies.map((b) => b.id)).toEqual(['woodBody']);
    expect(state().physique.laidDown).toBe(2);
    nothing('laid:fireBody');
  });

  it('sets how they temper: method, food they hold, what follows, and what is kept up', () => {
    open(far);
    const id = BODY_METHODS[0].techniqueId;
    answer(press(answer(press(answer('styles:0').page, `style:${id}`).id).page, 'hold:').id);
    expect(state().bodyMethod).toBe(id);
    nothing(`hold:${id}`);
    nothing('hold:cat_quan_worldBearingPrimordialFrame');
    answer('hold:none');
    expect(state().bodyMethod).toBeNull();
    answer(`eat:${FOOD}`);
    expect(state().physique.autoEat).toEqual({ itemId: FOOD, thresholdPct: 50 });
    // The engine itself would take anything here: the website's list, and so this page, offers food only.
    nothing('eat:iron_ore');
    answer(press(answer('food:0').page, 'below:60').id);
    expect(state().physique.autoEat.thresholdPct).toBe(60);
    nothing('below:400');
    answer(press(answer('after:0').page, 'then:woodBody').id);
    expect(state().physique.next).toBe('woodBody');
    nothing('then:fireBody');
    answer(`up:${TEMPER_PILL}`);
    expect(state().autoBuffs).toContain(TEMPER_PILL);
    nothing(`up:${TEMPER_PILL}`);
    nothing('up:iron_ore');
    answer(`down:${TEMPER_PILL}`);
    expect(state().autoBuffs).not.toContain(TEMPER_PILL);
    nothing(`down:${TEMPER_PILL}`);
  });

  it('takes a stance, and practises no more than the slots', () => {
    open(far);
    answer(press(answer(press(answer('arts').page, `stance:${STANCES[1].id}`).id).page, 'stand:').id);
    expect(state().bodyRoad.stance).toBe('river');
    nothing('stand:river');
    nothing('stand:crane');
    answer('stand:none');
    expect(state().bodyRoad.stance).toBeNull();
    const [a, b, c] = INHERITANCES.map((d) => d.id);
    answer(press(answer(press(answer('heirs:0').page, `heir:${a}`).id).page, 'practise:').id);
    answer(`practise:${b}`);
    expect(state().legacy.bodyRoad.practised).toEqual([a, b]);
    expect(press(answer(`heir:${c}`).page, 'practise:').can).toBe(false);
    nothing(`practise:${c}`);
    // A second press of the same button does not set it down again.
    nothing(`practise:${a}`);
    answer(`leave:${a}`);
    expect(state().legacy.bodyRoad.practised).toEqual([b]);
    nothing(`leave:${a}`);
    nothing(`practise:${INHERITANCES[6].id}`);
  });

  it('chooses, awakens and founds a bloodline, each only after asking and once', () => {
    open(far);
    expect(ids(speak())).toContain('blood');
    const line = 'ironShellTortoise';
    const ask = answer(press(answer(press(answer('lines:0').page, `line:${line}`).id).page, 'pick:').id).page!;
    expect(ask.text.join(' ')).toContain('cannot be changed until your next life');
    expect(state().bodyRoad.bloodline).toBeNull();
    nothing('take:starSwallowingWhale');
    answer(press(ask, 'take:').id);
    expect(state().bodyRoad.bloodline).toBe(line);
    nothing('take:thunderRoc');
    const spends = awakenCost(state());
    const wake = press(answer(press(answer('blood').page, 'waking').id).page, 'wake:').id;
    answer(wake);
    expect(state().bodyRoad.awakened).toBe(true);
    for (const c of spends) expect(state().bank[c.itemId]).toBe(5000 - c.qty);
    nothing(wake);
    nothing('found:own');
    const s = state();
    s.bodyRoad.purity = 95;
    plenty(s);
    reopen(s);
    answer(press(answer('founding').page, 'found:').id);
    expect(state().legacy.bodyRoad.founded?.name).toBe('Wei bloodline');
    for (const c of FOUND_COST) expect(state().bank[c.itemId]).toBe(5000 - c.qty);
    nothing('found:own');
    const later = state();
    later.legacy.bodyRoad.purity = { thunderRoc: 95 };
    reopen(later);
    const blend = answer(press(answer('blends').page, 'blend:thunderRoc').id).page!;
    expect(blend.title).toContain(BLOODLINE_BY_ID.thunderRoc.name);
    answer(press(blend, 'blended:').id);
    expect(state().legacy.bodyRoad.founded?.blended).toEqual(['thunderRoc']);
    nothing('blended:thunderRoc');
    expect(saved().legacy.bodyRoad.founded?.blended).toEqual(['thunderRoc']);
  });

  it('fits every page, early and late, and a walk through them changes nothing', () => {
    open();
    expect(walk().length).toBeGreaterThan(20);
    open((s) => { s.bodyRoad.realm = 4; s.bodyRoad.stage = 2; s.legacy.lives = 1; plenty(s); });
    expect(walk().length).toBeGreaterThan(60);
    open(far);
    const pages = walk();
    expect(pages.length).toBeGreaterThan(90);
    expect(new Set(pages.map((p) => p.title)).size).toBeGreaterThan(60);
    open((s) => {
      far(s);
      s.bodyRoad.stage = BODY_STAGES;
      s.bodyRoad.bloodline = 'thunderRoc';
      s.bodyRoad.stance = 'mountain';
      s.bodyRoad.injurySec = s.bodyRoad.injuryFullSec = 900;
      s.physique.bodies = ELEMENT_PHYSIQUES.slice(0, 3).map((d) => ({ id: d.id, stage: 4, progress: 1e9 }));
      s.physique.autoEat = { itemId: FOOD, thresholdPct: 95 };
    });
    expect(walk().length).toBeGreaterThan(90);
  });

  it('answers a stale or made-up press with a page, and changes nothing', () => {
    open(far);
    for (const id of ['', ':', 'home', 'temper', 'temper:__proto__', 'bath', 'bath:9:0:1', 'keep', 'bring', 'treat::', 'face:NaN:NaN', 'face:9:0', 'run:0:0', 'rise', 'rise:2', 'into:constructor', 'grade', 'grade:7:0:fireBody', 'spec', 'spec:1:0:x:y', 'laid:woodBody', 'gone:toString', 'fuse:toString', 'hold:constructor', 'eat:__proto__', 'below:NaN', 'then:constructor', 'up:', 'down:x', 'stand:__proto__', 'practise:toString', 'leave:x', 'take:founded', 'wake:null', 'found', 'blended:x', 'style:toString', 'body:constructor', 'choices:9999', 'has:-1', 'nonsense']) {
      expect(nothing(id).title, id).not.toBe('');
    }
  });

  it('keeps it all in the save that goes to their account', () => {
    open((s) => { s.player.realm = 6; s.bodyRoad.realm = 3; plenty(s); });
    answer(press(speak(), 'bath:').id);
    answer('stand:mountain');
    answer(`eat:${FOOD}`);
    const s = saved();
    expect(s.bodyRoad.bath).toBe(true);
    expect(s.bodyRoad.stance).toBe('mountain');
    expect(s.physique.autoEat.itemId).toBe(FOOD);
  });
});
