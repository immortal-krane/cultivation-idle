import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { FORM_TIER, FORM_USES, formable, formId, formUseKey } from '../data/artForms';
import { CREATED_ART_COST, CREATED_ART_MAX, CREATED_ART_REALM } from '../data/createdArts';
import { MASTERY_TIERS, PATHS, TECHNIQUE_LIST, TECHNIQUES } from '../data/combat';
import { DAOS, MAX_DAO_LEVEL, type DaoId } from '../data/daos';
import { MANUAL_LIST, MANUALS } from '../data/manuals';
import { realmTitle } from '../data/realms';
import type { PathId } from '../data/types';
import { howToAwaken } from '../data/techniqueSources';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { createdArts } from '../engine/systems/createdArts';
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
    if (seen.has(b.id) || !b.can || /^(put|out|up|down|follow|take|learn|make|setNew|setWear|setPart|setWrite|setForget)(:|$)/.test(b.id)) continue;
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

  it('says inheritance arts cannot be learned here yet, from the realm the first opens at', () => {
    const line = 'Inheritance arts cannot be learned here yet.';
    open((s) => void (s.player.realm = 4));
    expect(speak().notes).not.toContain(line);
    open((s) => void (s.player.realm = 5));
    expect(speak().notes).toContain(line);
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

  it('walks another awakened path, with the belt kept on each, and never one that sleeps', () => {
    open((s) => (s.player.loadouts.dao = [SABRE, null, null, null]));
    const first = answer(press(speak(), 'more').id).page!;
    const ways = answer(press(first, 'ways:').id).page!;
    expect(ways.title).toBe(PATHS.jian.name);
    expect(ids(ways)).toContain('way:dao');
    expect(ids(ways)).not.toContain('way:jian');
    const asleep = answer(press(ways, 'asleep:').id).page!;
    const sleeping = press(asleep, 'way:').id.split(':')[1] as PathId;
    const shut = answer(`way:${sleeping}`).page!;
    expect(shut.notes).toContain(howToAwaken(sleeping));
    expect(ids(shut)).toEqual(['asleep:0']);
    const before = state().player;
    for (const p of [sleeping, 'jian', 'toString', '', '__proto__']) answer(`take:${p}`);
    expect(state().player).toEqual(before);
    const id = press(answer('way:dao').page, 'take:').id;
    expect(state().player.activePath).toBe('jian');
    const done = answer(id);
    expect(done.page!.buttons[1].id).toBe('slot:0');
    expect(done.toast).not.toBe('');
    const after = state().player;
    expect(after.activePath).toBe('dao');
    expect(after.loadout[0]).toBe(SABRE);
    expect(after.loadouts.jian).toEqual(before.loadout);
    answer(id);
    expect(state().player).toEqual(after);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').player.activePath).toBe('dao');
  });

  it('learns a changed form an art offers, keeps the original, and only once', () => {
    const base = NEAR.find((id) => formable(TECHNIQUES[id]))!;
    const ready = (uses: number) => open((s) => {
      s.techniqueMastery[base] = 1e9;
      s.stats[formUseKey(base)] = uses;
      s.player.loadout = [base, null, null, null];
      s.player.loadouts.jian = [...s.player.loadout];
    });
    ready(FORM_USES - 1);
    const early = answer('slot:0').page!;
    expect(early.notes.join(' ')).toContain(`${FORM_USES - 1} of ${FORM_USES} blows`);
    expect(early.notes.join(' ')).not.toContain(MASTERY_TIERS[FORM_TIER].name + '.');
    expect(ids(early).some((id) => id.startsWith('forms'))).toBe(false);
    let before = state().player.learnedTechniques;
    answer(`learn:0:0:swift:${base}`);
    expect(state().player.learnedTechniques).toEqual(before);
    ready(FORM_USES);
    before = state().player.learnedTechniques;
    const forms = answer(press(answer('slot:0').page, 'forms:').id).page!;
    check([forms]);
    const learn = press(forms, 'learn:').id;
    const kind = learn.split(':')[3];
    for (const odd of [`learn:0:0:toString:${base}`, `learn:0:0:${kind}:${FAR}`, 'learn:0:0', `learn:0:0:${kind}:constructor`]) answer(odd);
    expect(state().player.learnedTechniques).toEqual(before);
    const made = answer(learn);
    const form = formId(kind as never, base);
    expect(made.page!.title).toBe(TECHNIQUES[form].name);
    expect(state().player.learnedTechniques).toEqual([...before, form]);
    expect(state().player.loadout[0]).toBe(base);
    answer(learn);
    expect(state().player.learnedTechniques).toEqual([...before, form]);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').player.learnedTechniques).toContain(form);
  });

  it('makes an art of their own from two mastered Daos, after asking, for what it costs, and no more than the life allows', () => {
    const daos = ['fire', 'wood', 'water'] as DaoId[];
    const maker = (realm: number, fragments: number, know = daos) => open((s) => {
      s.player.realm = realm;
      for (const d of know) s.daos[d] = { ...s.daos[d], level: MAX_DAO_LEVEL };
      s.bank[CREATED_ART_COST.itemId] = fragments;
    });
    // Two realms before it opens the page is there and makes nothing; before that it is not spoken of.
    maker(CREATED_ART_REALM - 3, 99);
    expect(ids(answer('more').page!)).not.toContain('own');
    answer(`make:${daos[0]}:${daos[1]}:-:-`);
    maker(CREATED_ART_REALM - 1, 99);
    expect(ids(answer('more').page!)).toContain('own');
    const early = answer(`craft:${daos[0]}:${daos[1]}`).page!;
    expect(early.notes.join(' ')).toContain(`Opens at ${realmTitle(CREATED_ART_REALM)}`);
    expect(ids(early).some((id) => id.startsWith('sure'))).toBe(false);
    answer(`make:${daos[0]}:${daos[1]}:-:-`);
    expect(createdArts(state())).toEqual([]);
    maker(CREATED_ART_REALM, CREATED_ART_COST.qty - 1);
    answer(`make:${daos[0]}:${daos[1]}:-:-`);
    expect(createdArts(state())).toEqual([]);

    maker(CREATED_ART_REALM, 99);
    const held = () => state().bank[CREATED_ART_COST.itemId];
    const own = answer('own').page!;
    const second = answer(press(answer(press(own, 'first').id).page, `second:${daos[0]}`).id).page!;
    expect(ids(second)).not.toContain(`craft:${daos[0]}:${daos[0]}`);
    const craft = answer(press(second, `craft:${daos[0]}:${daos[1]}`).id).page!;
    const gain = answer(press(answer(press(craft, 'price').id).page, 'gain:').id).page!;
    const traded = answer(press(gain, 'craft:').id).page!;
    const sure = answer(press(traded, 'sure:').id).page!;
    check([own, second, craft, gain, traded, sure]);
    expect(sure.text.join(' ')).toContain(`It takes ${CREATED_ART_COST.qty}`);
    for (const odd of [`make:${daos[0]}:${daos[0]}:-:-`, 'make:toString:fire:-:-', `make:${daos[0]}:sword:-:-`, 'make', 'gain:x:y:z']) answer(odd);
    expect(createdArts(state())).toEqual([]);
    expect(held()).toBe(99);
    const id = press(sure, 'make:').id;
    const made = answer(id);
    const [art] = createdArts(state());
    expect(made.page!.title).toBe(TECHNIQUES[art].name);
    expect(held()).toBe(99 - CREATED_ART_COST.qty);
    answer(id);
    expect(createdArts(state())).toEqual([art]);
    expect(held()).toBe(99 - CREATED_ART_COST.qty);
    for (const [a, b] of [[0, 1], [1, 0], [2, 0], [0, 2]]) answer(`make:${daos[a]}:${daos[b]}:-:-`);
    expect(createdArts(state())).toHaveLength(CREATED_ART_MAX);
    expect(held()).toBe(99 - CREATED_ART_COST.qty * CREATED_ART_MAX);
    const full = answer('own').page!;
    expect(ids(full)).not.toContain('first:0');
    expect(ids(full).filter((x) => x.startsWith('art:'))).toHaveLength(CREATED_ART_MAX);
    expect(createdArts(upgradeRaw(JSON.parse(steam.row('')), 'cloud'))).toEqual(createdArts(state()));
  });

  it('comes to the sets they keep, and back to this page', () => {
    open();
    const sets = answer(press(answer('more').page, 'sets').id).page!;
    expect(ids(sets)).toEqual(['setNew:0', 'more']);
    const set = answer('setNew:0').page!;
    expect(state().gearSets).toHaveLength(1);
    const before = state();
    answer(press(speak(), 'slot:0').id);
    answer(`out:0:${before.player.loadout[0]}`);
    expect(state().player.loadout[0]).toBeNull();
    answer(press(answer(`set:${press(set, 'setWear').id.slice(8)}`).page, 'setWear').id);
    expect(state().player.loadout).toEqual(before.player.loadout);
  });

  it('has pages that fit the screen and say everything in letters, with a few arts or with every one', () => {
    open();
    check(walk(speak()));
    for (const path of ['jian', 'soul'] as PathId[]) {
      open((s) => {
        s.player.realm = 8;
        s.player.activePath = path;
        s.player.learnedTechniques = TECHNIQUE_LIST.map((t) => t.id);
        for (const id of [TECHNIQUE_LIST.find((t) => t.path === path)!.id, NEAR[0]]) {
          s.techniqueMastery[id] = 1e9;
          s.stats[formUseKey(id)] = FORM_USES;
        }
        s.player.learnedManuals = MANUAL_LIST.map((m) => m.id);
        s.player.loadout = [TECHNIQUE_LIST.find((t) => t.path === path)!.id, null, null, null];
      });
      // One way in, then the lists for a slot, which are the same lists.
      const pages = walk(speak());
      check(pages);
      // Every art they know and every manual but their own has been read on the way.
      expect(pages.length, path).toBeGreaterThan(TECHNIQUE_LIST.length + MANUAL_LIST.length);
      expect(pages.some((p) => p.sub === 'A changed form')).toBe(true);
    }
    // The end of the road, with every Dao mastered: the making of arts, all the way through.
    open((s) => {
      s.player.realm = CREATED_ART_REALM + 2;
      for (const d of ['fire', 'wood', 'water', 'sword'] as DaoId[]) s.daos[d] = { ...s.daos[d], level: MAX_DAO_LEVEL };
      s.bank[CREATED_ART_COST.itemId] = 50;
    });
    const pages = walk(answer('own').page!);
    check(pages);
    expect(pages.filter((p) => p.title === 'A drawback').length).toBeGreaterThan(5);
    // And every Dao there is, on the pages that list them.
    open((s) => {
      s.player.realm = CREATED_ART_REALM;
      for (const d of Object.keys(DAOS) as DaoId[]) s.daos[d] = { ...s.daos[d], level: MAX_DAO_LEVEL };
    });
    for (const list of ['first', 'second:fire']) {
      let page = answer(`${list}:0`).page!;
      for (let i = 0; i < 40; i++) {
        check([page]);
        const more = page.buttons.find((b) => b.label.startsWith('More'));
        if (!more || more.id.endsWith(':0')) break;
        page = answer(more.id).page!;
      }
    }
  }, 300_000);
});
