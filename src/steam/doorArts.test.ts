import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { MASTERY_TIERS, PATHS, TECHNIQUE_LIST, TECHNIQUES } from '../data/combat';
import { MANUAL_LIST, MANUALS } from '../data/manuals';
import { realmTitle } from '../data/realms';
import type { PathId } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { manualCompatibility } from '../engine/systems/cultivation';

// Their manual and the arts on their belt, pressed as the client presses them.

const speak = () => (JSON.parse(steam.speak('self', 'arts')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'arts', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');

/** Sword arts a cultivator of Foundation Establishment with a strong sword path can use, and one far beyond them. */
const NEAR = TECHNIQUE_LIST.filter((t) => t.path === 'jian' && !t.sixPath && (t.realm ?? 0) <= 1 && t.pathLevel <= 5).map((t) => t.id);
const FAR = TECHNIQUE_LIST.find((t) => t.path === 'jian' && (t.realm ?? 0) >= 5)!.id;
const SABRE = TECHNIQUE_LIST.find((t) => t.path === 'dao')!.id;

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 2;
  s.player.stage = 1;
  s.stats.cycles = 3;
  s.paths.jian.xp = 1e6;
  s.player.learnedTechniques = [...new Set([...s.player.learnedTechniques, ...NEAR, FAR, SABRE])];
  reopen(s);
  // Opening it taught them what their level had reached and put it on the belt: the belt is laid out after that.
  const known = state();
  known.player.loadout = [NEAR[0], NEAR[1], null, null];
  known.player.loadouts.jian = [...known.player.loadout];
  change(known);
  reopen(known);
}
function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
/** Every page that can be shown without changing anything, walked to the end. */
function walk(first: Page): Page[] {
  const pages: Page[] = [first];
  const seen = new Set<string>();
  const queue = [...first.buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (seen.has(b.id) || !b.can || /^(put|out|up|down|follow)\b/.test(b.id)) continue;
    seen.add(b.id);
    const page = answer(b.id).page!;
    pages.push(page);
    queue.push(...page.buttons);
  }
  return pages;
}
const check = (pages: Page[]) => {
  for (const p of pages) {
    expect(p.title).not.toBe('');
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect(new Set(ids(p)).size, p.title).toBe(p.buttons.length);
    expect(words(p)).not.toMatch(/undefined|NaN|\[object|—|\p{Extended_Pictographic}/u);
  }
};

describe('the manual and the arts in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('opens with the website’s own page, and changes nothing before it', () => {
    open((s) => {
      s.player.realm = 0;
      s.player.stage = 0;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'techniques');
    });
    const home = speak();
    expect(home.buttons).toEqual([]);
    expect(home.notes).toEqual([`${UNLOCK_BY_KEY.techniques.requirement} before you choose your own arts.`]);
    const before = state().player;
    expect(before.loadout[0]).toBe(NEAR[0]);
    expect(answer(`out:0:${NEAR[0]}`).page!.buttons).toEqual([]);
    expect(state().player.loadout).toEqual(before.loadout);
    open((s) => (s.stats.cycles = 0));
    expect(speak().notes).toEqual([`${UNLOCK_BY_KEY.combat.requirement} before you choose your own arts.`]);
  });

  it('changes the manual only after asking, for the tenth of the stage the website takes, once', () => {
    const next = MANUAL_LIST.find((m) => m.element === 'water')!.id;
    open((s) => {
      s.player.learnedManuals = [...new Set([s.player.manual, next])];
      s.circulation.phase = 'accumulate';
      s.player.cultivation = 100;
    });
    const was = state();
    const manual = answer(press(speak(), 'manual').id).page!;
    expect(manual.title).toBe(MANUALS[was.player.manual].name);
    const list = answer(press(manual, 'manuals').id).page!;
    expect(press(list, 'method:').under).toContain(manualCompatibility(was.player.root, next).label);
    const ask = answer(press(answer(press(list, 'method:').id).page, 'switch:').id).page!;
    expect(ask.text.join(' ')).toContain('scatters 10% of your current stage progress');
    expect(ask.notes).toEqual([]);
    expect(state().player.manual).toBe(was.player.manual);
    const had = state().player.cultivation;
    const done = answer(press(ask, 'follow:').id);
    expect(done.toast).toContain(MANUALS[next].name);
    expect(done.page!.title).toBe(MANUALS[next].name);
    expect(state().player.manual).toBe(next);
    expect(state().player.cultivation).toBeCloseTo(had * 0.9, 6);
    // Pressed again: they follow it already.
    expect(answer(`follow:${next}`).toast).toBe('');
    expect(state().player.cultivation).toBeCloseTo(had * 0.9, 6);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').player.manual).toBe(next);
  });

  it('says so when a change of manual scatters nothing, and follows none they have not read', () => {
    const next = MANUAL_LIST.find((m) => m.element === 'water')!.id;
    open((s) => {
      s.player.learnedManuals = [s.player.manual, next];
      s.circulation.phase = 'stabilize';
      s.player.cultivation = 100;
    });
    const before = state().player;
    expect(answer(`switch:0:${next}`).page!.notes.join(' ')).toContain('scatters nothing');
    const unread = MANUAL_LIST.find((m) => !before.learnedManuals.includes(m.id))!.id;
    for (const id of [unread, 'no_such_manual', 'toString', '']) answer(`follow:${id}`);
    expect(state().player.manual).toBe(before.manual);
    answer(`follow:${next}`);
    expect(state().player.cultivation).toBe(before.cultivation);
  });

  it('puts an art in a slot, takes it off again, and keeps the belt through a save', () => {
    open();
    const art = NEAR.find((id) => ![NEAR[0], NEAR[1]].includes(id))!;
    // An empty slot asks for an art at once; one that is held shows it first.
    expect(answer('slot:2').page!.title).toBe('An art for slot 3');
    const held = answer(press(speak(), 'slot:0').id).page!;
    expect(held.title).toBe(TECHNIQUES[NEAR[0]].name);
    expect(held.notes.join(' ')).toContain(`Mastery: ${MASTERY_TIERS[0].name}`);
    const page = answer(`art:2:0:${art}`).page!;
    expect(ids(page).filter((id) => id.startsWith('put'))).toEqual([`put:2:${art}`]);
    const put = answer(press(page, 'put:2').id);
    expect(put.toast).toBe(`${TECHNIQUES[art].name} is in slot 3.`);
    expect(state().player.loadout).toEqual([NEAR[0], NEAR[1], art, null]);
    // In another slot it leaves the first empty, as the website's list does; and what was there is off the belt.
    expect(press(answer(`art:any:0:${art}`).page, 'put:0').under).toBe(`In place of ${TECHNIQUES[NEAR[0]].name}. Slot 3 is left empty`);
    answer(`put:0:${art}`);
    answer(`put:0:${art}`);
    expect(state().player.loadout).toEqual([art, NEAR[1], null, null]);
    const kept = upgradeRaw(JSON.parse(steam.row('')), 'cloud');
    expect(kept.player.loadout).toEqual([art, NEAR[1], null, null]);
    reopen(kept);
    answer(press(answer('slot:1').page, 'up:').id);
    expect(state().player.loadout).toEqual([NEAR[1], art, null, null]);
    expect(steam.takeWantsSave()).toBe(true);
    const out = press(answer('slot:1').page, 'out:').id;
    answer(out);
    expect(state().player.loadout).toEqual([NEAR[1], null, null, null]);
    // Pressed again after another art took the slot: that one stays.
    answer(`put:1:${NEAR[0]}`);
    answer(out);
    expect(state().player.loadout).toEqual([NEAR[1], NEAR[0], null, null]);
  });

  it('gives the website’s reason for an art that cannot go on the belt, and leaves the belt alone', () => {
    open();
    const before = state().player;
    const far = answer(`art:any:0:${FAR}`).page!;
    expect(far.notes.join(' ')).toContain(`Requires ${realmTitle(TECHNIQUES[FAR].realm!)}`);
    const sabre = answer(`art:any:0:${SABRE}`).page!;
    expect(sabre.notes.join(' ')).toContain(`the ${PATHS.dao.name} belt`);
    for (const p of [far, sabre]) expect(ids(p).some((id) => id.startsWith('put'))).toBe(false);
    const unlearned = TECHNIQUE_LIST.find((t) => t.path === 'jian' && !before.learnedTechniques.includes(t.id))!.id;
    for (const id of [`put:0:${FAR}`, `put:0:${SABRE}`, `put:0:${unlearned}`, 'put:0:toString', `put:9:${NEAR[2]}`, `put:NaN:${NEAR[2]}`, `put::${NEAR[2]}`, `put:-1:${NEAR[2]}`, 'out:0:', 'out:3:', `up:0:${NEAR[0]}`, `down:9:${NEAR[0]}`, 'list:any:toString::0', 'known:any:constructor', 'nonsense']) {
      expect(answer(id).page, id).not.toBeNull();
    }
    expect(state().player.loadout).toEqual(before.loadout);
    expect(state().player.loadouts.jian).toEqual(before.loadout);
  });

  it('lists the arts they can use now before the rest', () => {
    open((s) => (s.player.learnedTechniques = TECHNIQUE_LIST.filter((t) => t.path === 'jian').map((t) => t.id)));
    const kinds = answer('known:any').page!;
    let page = answer(press(kinds, 'list:any:jian:strike').id).page!;
    const rows: string[] = [];
    for (;;) {
      rows.push(...page.buttons.filter((b) => b.id.startsWith('art:')).map((b) => b.under));
      const more = page.buttons.find((b) => b.label.startsWith('More'));
      if (!more) break;
      page = answer(more.id).page!;
    }
    const first = rows.findIndex((r) => r.startsWith('Requires'));
    expect(first).toBeGreaterThan(0);
    expect(rows.slice(first).every((r) => r.startsWith('Requires'))).toBe(true);
    expect(kinds.buttons.find((b) => b.id.startsWith('list:any:jian:strike'))!.label).toContain(`(${rows.length})`);
  });

  it('has pages that fit the screen and say everything in letters, with a few arts or with every one', () => {
    open();
    check(walk(speak()));
    for (const path of ['jian', 'soul'] as PathId[]) {
      open((s) => {
        s.player.realm = 8;
        s.player.activePath = path;
        s.player.learnedTechniques = TECHNIQUE_LIST.map((t) => t.id);
        s.player.learnedManuals = MANUAL_LIST.map((m) => m.id);
        s.player.loadout = [TECHNIQUE_LIST.find((t) => t.path === path)!.id, null, null, null];
      });
      // One way in, then the lists for a slot, which are the same lists.
      const pages = walk(speak());
      check(pages);
      // Every art they know and every manual but their own has been read on the way.
      expect(pages.length, path).toBeGreaterThan(TECHNIQUE_LIST.length + MANUAL_LIST.length);
    }
  }, 300_000);
});
