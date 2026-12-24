import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { TASKS } from './tasks/list';
import { LAMP_PEOPLE, LAMP_THINGS, WELCOME, WHO_DID_IT } from './lore/lamp';
import { ORDERS } from './lore/orders';
import type { LorePerson } from './lore/types';
import type { Came, Near, Page } from './page';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { SECTS } from '../data/sects';
import { WALK_DAY_SEC } from '../data/time';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { endLife, rebirthState } from '../engine/systems/legacy';

// The Returning Lamp and the orders, spoken with as the client does it, and every word held against the owner's document.

const PEOPLE: LorePerson[] = [...LAMP_PEOPLE, ...ORDERS];
const near = (id: string) => JSON.parse(steam.beside('lore', id)) as Near;
const speak = (id: string) => JSON.parse(steam.speak('lore', id)) as Came;
const answer = (id: string, button: string) => JSON.parse(steam.answer('lore', id, button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const ids = (page: Page | null) => page!.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const person = (id: string) => PEOPLE.find((p) => p.id === id)!;

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** A cultivator who has made the journey to this land, with this in the ring. */
function open(land: string, bank: Record<string, number> = {}, change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.map.regionId = land;
  s.bank = { ...bank };
  change(s);
  reopen(s);
}
/** The next day of the game's calendar, with nothing replayed. */
function nextDay() {
  const s = state();
  s.time.worldSec += WALK_DAY_SEC;
  reopen(s);
}
/** What must stay as it is whatever is given: all of the save but the ring, the store and the Chronicle. */
const worth = (s: GameState) => JSON.stringify([s.spiritStones, s.player, s.skills, s.stats, s.companions, s.renown ?? null, s.buffs ?? null, s.codex]);
const give = (id: string) => ids(speak(id).page!.buttons.some((b) => b.id === 'wish') ? answer(id, 'wish').page : null).filter((b) => b.startsWith('give:'));

describe('the lore of the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('a stranger has no name; each day they say another thing and are known a little better', () => {
    open('soulValley');
    expect(near('lamp.head')).toEqual({ line: 'Speak with the stranger', under: '', key: true, done: false });
    const him = person('lamp.head');
    const first = speak('lamp.head').page!;
    expect([first.text, first.notes]).toEqual([[`“${him.lines[0]}”`], [him.about![0]]]);
    expect(speak('lamp.head').page!.text).toEqual(first.text);
    expect(near('lamp.head')).toMatchObject({ line: 'Speak with Shen Gui', under: 'Head of the sect, called the Last Lamp' });
    for (let day = 1; day <= 3; day++) {
      nextDay();
      const page = speak('lamp.head').page!;
      expect(page.text).toEqual([`“${him.lines[day % 3]}”`]);
      expect(page.notes).toEqual(him.about!.slice(0, day + 1));
    }
    expect(near('lamp.oldwoman').line).toBe('Speak with the old woman');
    // She has nothing to ask, and answers for nobody.
    speak('lamp.oldwoman');
    expect(speak('lamp.oldwoman').page!.buttons).toEqual([]);
  });

  it('the welcome is told once, at the gate, and told again only to somebody who left before its end', () => {
    open('soulValley');
    expect(speak('lamp.registrar').page!.text).toEqual(WELCOME[0]);
    expect(speak('lamp.registrar').page!.text).toEqual(WELCOME[0]);
    expect(answer('lamp.registrar', 'who').page!.text).toEqual(WELCOME[0]);
    const inside = answer('lamp.registrar', 'welcome').page!;
    expect(inside.text).toEqual(WELCOME[1]);
    expect(answer('lamp.registrar', inside.buttons[0].id).page!.title).toBe('Su Wan');
    expect(answer('lamp.registrar', 'welcome').page!.title).toBe('Su Wan');
    reopen(upgradeRaw(JSON.parse(steam.row('')), 'cloud'));
    expect(speak('lamp.registrar').page!.title).toBe('Su Wan');
  });

  it('nobody is asked who did it before the history was read, and then all of the sect say the same', () => {
    open('soulValley');
    expect(ids(speak('lamp.head').page)).toEqual(['part:0']);
    expect(answer('lamp.head', 'who').page!.text).not.toContain(`“${WHO_DID_IT}”`);
    answer('lamp.head', 'part:0');
    answer('lamp.head', 'part:1');
    expect(state().known.read).toEqual([]);
    const end = answer('lamp.head', 'part:2').page!;
    expect(end.text.at(-1)).toBe('The stone is not finished.');
    expect(state().known.read).toEqual(['lamp.history']);
    expect(near('lamp.history').done).toBe(true);
    answer('lamp.registrar', 'welcome');
    for (const p of LAMP_PEOPLE) {
      const asked = ids(speak(p.id).page).includes('who');
      expect(asked, p.id).toBe(p.id !== 'lamp.oldwoman');
      expect(answer(p.id, 'who').page!.text.includes(`“${WHO_DID_IT}”`), p.id).toBe(asked);
    }
  });

  it('every errand of one gift takes exactly what it names, shows its ending, and takes nothing twice', () => {
    const once = PEOPLE.filter((p) => p.wish && (p.wish.times ?? 1) === 1);
    expect(once).toHaveLength(16);
    for (const p of once) {
      const w = p.wish!;
      w.gives.forEach((gift, way) => {
        open(p.land, Object.fromEntries(gift.map((x) => [x.itemId, x.qty * 2 + 1])));
        speak(p.id);
        const page = answer(p.id, 'wish').page!;
        expect(page.buttons.filter((b) => b.can).map((b) => b.id), p.id).toEqual([`give:1:${way}`, 'home']);
        const was = worth(state());
        const done = answer(p.id, `give:1:${way}`);
        expect(done.toast, p.id).toMatch(/^You part with \d+ /);
        if (w.end) expect(done.page!.text[0].toLowerCase()).toBe(w.end.toLowerCase());
        const left = Object.fromEntries(gift.map((x) => [x.itemId, x.qty + 1]));
        expect(state().bank, p.id).toEqual(left);
        expect(worth(state()), p.id).toBe(was);
        for (const again of [`give:1:${way}`, `give:2:${way}`, 'wish']) expect(answer(p.id, again).toast, p.id).toBe('');
        expect(state().bank, p.id).toEqual(left);
        expect(ids(speak(p.id).page), p.id).not.toContain('wish');
        expect(speak(p.id).page!.notes, p.id).toContain('You have brought what was asked.');
        expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').known.steps, p.id).toEqual({ [w.id]: 1 });
      });
    }
  }, 300_000);

  it('a gift that is short, locked, made up or from a land not journeyed to changes nothing', () => {
    open('soulValley', { spirit_thread: 5 });
    speak('lamp.lampwright');
    const row = answer('lamp.lampwright', 'wish').page!.buttons[0];
    expect([row.can, row.under]).toEqual([false, 'You hold 5 of 6 Spirit Thread.']);
    open('soulValley', { spirit_thread: 9 }, (s) => (s.locked = ['spirit_thread']));
    for (const b of ['give:1:0', 'give:1:1', 'give:1:', 'give::0', 'give:NaN:0', 'give:1:NaN', 'give:1:-1', 'give:1:length', 'give', 'part:0', 'began', 'constructor', '']) expect(answer('lamp.lampwright', b).page, b).not.toBeNull();
    expect([state().bank, state().known.steps]).toEqual([{ spirit_thread: 9 }, {}]);
    open('azureFoothills', { spirit_thread: 9 });
    const said = speak('lamp.lampwright');
    expect([said.page, said.says]).toEqual([null, `“${person('lamp.lampwright').lines[0]}”`]);
    expect(near('lamp.lampwright').under).not.toBe('');
    expect(answer('lamp.lampwright', 'give:1:0')).toEqual({ toast: near('lamp.lampwright').under, says: '', page: null });
    expect([state().bank, state().known]).toEqual([{ spirit_thread: 9 }, { read: [], people: {}, steps: {}, chose: {}, doing: null }]);
    for (const id of ['', 'lamp', 'constructor', 'lamp.lines.nine', 'order.']) {
      expect([near(id).key, speak(id), answer(id, 'give:1:0')], id).toEqual([false, { toast: '', says: '', page: null }, { toast: '', says: '', page: null }]);
    }
  });

  it('the bowls go to the ward one a day, and the seventh comes back washed', () => {
    open('soulValley', { lotus_root_congee: 20 });
    for (let day = 1; day <= 7; day++) {
      expect(give('lamp.ward')).toEqual([`give:${day}:0`]);
      const done = answer('lamp.ward', `give:${day}:0`);
      expect(done.page!.text.join(' ').includes('comes back washed'), `day ${day}`).toBe(day === 7);
      // The same day again, by the old button and by the new one.
      answer('lamp.ward', `give:${day}:0`);
      expect(answer('lamp.ward', `give:${day + 1}:0`).toast).toBe('');
      expect(state().bank).toEqual({ lotus_root_congee: 20 - day });
      if (day < 7) expect(answer('lamp.ward', 'wish').page!.buttons[0]).toMatchObject({ can: false, under: 'You have brought it today. Come back tomorrow.' });
      nextDay();
    }
    answer('lamp.ward', 'give:8:0');
    expect([state().bank, state().known.steps]).toEqual([{ lotus_root_congee: 13 }, { 'lamp.errand.bowls': 7 }]);
  }, 60_000);

  it('soul essence is set before the third gallery’s lamp, one at a time, once Tao Yexing has asked', () => {
    open('soulValley', { soul_essence: 5 });
    const lamp = 'lamp.lines.third';
    expect(speak(lamp).page!.buttons).toEqual([]);
    answer(lamp, 'give:1:0');
    expect(state().bank).toEqual({ soul_essence: 5 });
    speak('lamp.walker');
    expect(give('lamp.walker')).toEqual([]);
    answer('lamp.walker', 'give:1:0');
    expect(state().bank).toEqual({ soul_essence: 5 });
    for (let n = 1; n <= 3; n++) {
      expect(ids(speak(lamp).page)).toEqual([`give:${n}:0`]);
      const done = answer(lamp, `give:${n}:0`);
      answer(lamp, `give:${n}:0`);
      expect(state().bank).toEqual({ soul_essence: 5 - n });
      expect(done.page!.title).toBe(n === 3 ? 'Tao Yexing' : 'Third gallery, the unnamed');
    }
    expect(speak(lamp).page!.buttons).toEqual([]);
  });

  it('a next life keeps what was given and read, and is a stranger to all of them', () => {
    open('soulValley', { spirit_thread: 9 });
    speak('lamp.registrar');
    answer('lamp.registrar', 'welcome');
    speak('lamp.lampwright');
    answer('lamp.lampwright', 'give:1:0');
    speak('lamp.text.walker');
    const g = new Game(state(), 'door-lore-test');
    endLife(g, 'oldAge');
    const next = rebirthState(g.state)!;
    g.dispose();
    expect(next.known).toEqual({ read: ['lamp.text.walker'], people: {}, steps: { 'lamp.welcome': 1, 'lamp.errand.wicks': 1 }, chose: {}, doing: null });
    // The same store in a cultivator who has made the journey: what the next life meets.
    open('soulValley', { spirit_thread: 9 }, (s) => (s.known = next.known));
    expect(near('lamp.lampwright').line).toBe('Speak with the stranger');
    const page = speak('lamp.lampwright').page!;
    expect([page.text, ids(page)]).toEqual([[`“${person('lamp.lampwright').lines[0]}”`], []]);
    answer('lamp.lampwright', 'give:1:0');
    expect(state().bank).toEqual({ spirit_thread: 9 });
    expect(speak('lamp.registrar').page!.title).toBe('Su Wan');
    expect(near('lamp.text.walker').done).toBe(true);
  });

  it('has pages that fit the screen, all of them reached', () => {
    const pages: Page[] = [];
    const walk = (id: string) => {
      const seen = new Set<string>();
      const queue = [speak(id).page!];
      while (queue.length) {
        const page = queue.shift()!;
        pages.push(page);
        for (const b of page.buttons.filter((x) => x.can && !x.id.startsWith('give:') && !seen.has(x.id))) {
          seen.add(b.id);
          const next = answer(id, b.id).page;
          // Only what is done out in the world closes the page: it is in hand then, and its page is there to go back to.
          if (!next) expect(b.id).toMatch(/^task:.*>begin$/);
          queue.push(next ?? speak(id).page!);
        }
      }
    };
    for (const p of PEOPLE) {
      open(p.land, {}, (s) => (s.known = { read: ['lamp.history'], people: Object.fromEntries(PEOPLE.map((x) => [x.id, { met: 5, day: 0 }])), steps: {}, chose: {}, doing: null }));
      walk(p.id);
    }
    open('azureFoothills');
    for (const t of LAMP_THINGS) walk(t.id);
    expect(pages.length).toBeGreaterThan(100);
    for (const p of pages) {
      expect(p.title).not.toBe('');
      expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
      expect(p.text.length, p.title).toBeLessThanOrEqual(9);
      expect(p.notes.length, p.title).toBeLessThanOrEqual(6);
      expect(p.text.join('').length, p.title).toBeLessThan(900);
      expect(new Set(ids(p)).size, p.title).toBe(p.buttons.length);
      expect(words(p)).not.toMatch(/undefined|NaN|\[object|—|`|\*\*|\p{Extended_Pictographic}/u);
    }
  }, 300_000);
});

describe('the words are the document’s', () => {
  const raw = readFileSync('docs/world-plan/LORE-TO-READ.md', 'utf8').replace(/\r\n/g, '\n');
  const sections = new Map([...raw.matchAll(/^## ((?:lamp|order)\.[\w.]+)\n([\s\S]*?)^Owner: (.*)$/gm)].map((m) => [m[1], { text: m[2], owner: m[3] }]));
  /** The section as it reads: no marks, no item ids, one space between words. */
  const plainly = (t: string) => t.replace(/ \(`\w+`\)/g, '').replace(/^\s*(>|-|\d\.) ?/gm, '').replace(/[*|]/g, '').replace(/\s+/g, ' ');
  const has = (section: string, text: string) => {
    const s = sections.get(section);
    expect(s, section).toBeDefined();
    expect(s!.owner, `${section}: the owner's yes`).toMatch(/^\[x\] yes/);
    expect(plainly(s!.text), section).toContain(text);
  };

  it('every text used is in its own entry, word for word', () => {
    for (const p of PEOPLE) {
      has(p.id, p.who ? `${p.name}, ${p.who}. ` : `${p.name}. `);
      for (const l of p.lines) has(p.id, `“${l}”`);
      for (const a of p.about ?? []) has(p.id, a);
      if (p.order) for (const t of [`${p.order.name}. ${p.order.kind}`, p.order.history, `Custom: ${p.order.custom}`]) has(p.id, t);
      const w = p.wish;
      if (!w) continue;
      const at = p.order ? p.id : w.id;
      if (w.says) has(at, `“${w.says}”`);
      if (w.does) has(at, w.does);
      if (w.end) has(at, `At the end: ${w.end}`);
      for (const { itemId, qty } of w.gives.flat()) {
        // "3 Soul Essence" is three of one; "a" and "one" are one.
        const n = qty * (w.at ? w.times! : 1);
        expect(sections.get(at)!.text, itemId).toMatch(new RegExp(`\\b${n === 1 ? '(?:a|one)' : n} ${ITEMS[itemId].name}s? \\(\`${itemId}\``));
      }
    }
    for (const t of LAMP_THINGS) {
      const at = t.id.startsWith('lamp.lines.') ? 'lamp.lines' : t.id;
      for (const x of t.parts.flat()) has(at, x);
      if (at === 'lamp.lines' && t.id !== 'lamp.lines.lit') has(at, t.title);
      if (t.asked) has(at, `“${t.asked.answer}”`);
    }
    for (const x of WELCOME.flat()) has('lamp.welcome', x);
    has('lamp.lines', `“${WHO_DID_IT}”`);
  });

  it('and nothing said, cut or written in an entry is missing, and nothing of one the owner has not read is there', () => {
    const used = plainly(JSON.stringify([PEOPLE, LAMP_THINGS, WELCOME, TASKS]).replace(/","/g, '\n'));
    const read = [...sections].filter(([, s]) => /^\[x\] yes/.test(s.owner));
    expect([read.length, sections.size - read.length]).toEqual([46, 2]);
    const unread = [...sections].filter(([, s]) => !/^\[x\] yes/.test(s.owner)).flatMap(([id, s]) => [...s.text.matchAll(/“([^”]+)”/g)].map((m) => ({ id, line: plainly(m[1]) })));
    expect(unread.length).toBeGreaterThan(4);
    for (const { id, line } of unread) expect(used, `${id} is unread`).not.toContain(line);
    const quoted = read.flatMap(([id, s]) => [...s.text.matchAll(/^\s*> ?(\S.*)$/gm)].map((m) => ({ id, line: plainly(m[1]).replace(/^“|”$/g, '').trim() })));
    expect(quoted.length).toBeGreaterThan(90);
    for (const { id, line } of quoted) expect(used, id).toContain(line);
    expect(ORDERS).toHaveLength(18);
    // The one errand that is all walking is a task (doorTask.ts).
    const told = new Set([...TASKS.map((t) => t.id), ...PEOPLE.flatMap((p) => [p.id, p.wish?.id]), ...LAMP_THINGS.map((t) => t.id), 'lamp.welcome', 'lamp.lines']);
    expect(read.map(([id]) => id).filter((id) => !told.has(id))).toEqual([]);
  });

  it('names nobody for the old sect’s death: no other sect but Nine Star, who came later, is in the Lamp’s words', () => {
    const lamp = JSON.stringify([LAMP_PEOPLE, LAMP_THINGS, WELCOME, WHO_DID_IT]);
    expect(lamp).not.toMatch(/Blood Moon|Soul Kiln|old anger|enem(?:y|ies)/i);
    expect(SECTS.filter((x) => lamp.includes(x.name)).map((x) => x.name)).toEqual(SECTS.filter((x) => x.name.startsWith('Nine Star')).map((x) => x.name));
    for (const p of PEOPLE) expect(REGION_MAP_BY_ID[p.land], p.id).toBeDefined();
  });
});
