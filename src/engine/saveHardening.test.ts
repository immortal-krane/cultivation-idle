import { beforeAll, describe, expect, it, vi } from 'vitest';
import { Game } from './game';
import { deserialize, loadFromStorage, saveToStorage, serialize, unreadableExport, unreadableKeyFor, unreadableParts, unreadableStatus } from './save';
import { createInitialState, SAVE_VERSION } from './state';

// Three gaps in the save loader (an audit, 2026-11-25). A pasted save is the one untrusted input
// the game has, and Import replaces the save it is pasted over.
//  - A section of the wrong kind (`player: null`, `buffs: {}`) loaded, and the tick then threw.
//  - A version of 138.5 loaded as 139.5, which the next load refused as "from a newer version";
//    a large negative version turned the migration loop for seconds, or for ever.
//  - An old migration wrote a Chronicle line with an id so large that adding one changed nothing,
//    so every later line shared one id and sounds and banners never played again.

/** A new character's save, as the object the Import box would parse. */
function freshSave(): Record<string, unknown> {
  const g = new Game(createInitialState(71, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return JSON.parse(serialize(g.state)) as Record<string, unknown>;
}

/** Load it and run five ticks: "refused" by the loader, "ran clean", or what went wrong. */
function loadAndRun(raw: Record<string, unknown>): string {
  let state;
  try {
    state = deserialize(JSON.stringify(raw));
  } catch {
    return 'refused';
  }
  try {
    const g = new Game(state, 'test');
    for (let i = 0; i < 5; i++) g.step(1);
    const failed = g.state.log.find((e) => /Something went wrong in/.test(e.text));
    return failed ? failed.text : 'ran clean';
  } catch (e) {
    return `threw: ${e instanceof Error ? e.message : String(e)}`;
  }
}

describe('a save with a section of the wrong kind', () => {
  const base = freshSave();
  const WRONG: [string, unknown][] = [
    ['null', null],
    ['a number', 5],
    ['a string', 'x'],
    ['an empty list', []],
    ['an empty object', {}],
  ];

  it('the untouched save loads and runs clean, so the cases below test the damage and nothing else', () => {
    expect(loadAndRun(base)).toBe('ran clean');
  });

  for (const [label, wrong] of WRONG) {
    it(`every top-level section as ${label} is refused, or loads and keeps ticking`, () => {
      const broke: string[] = [];
      for (const key of Object.keys(base)) {
        const outcome = loadAndRun({ ...base, [key]: wrong });
        if (outcome !== 'refused' && outcome !== 'ran clean') broke.push(`${key}: ${outcome}`);
      }
      expect(broke).toEqual([]);
    });
  }

  it('a section of the wrong kind comes back as a new game has it, and the rest of the save is kept', () => {
    const state = deserialize(JSON.stringify({ ...base, circulation: 5, buffs: {}, log: 'x' }));
    const fresh = createInitialState(0, 0);
    expect(state.circulation).toEqual(fresh.circulation);
    expect(state.buffs).toEqual([]);
    expect(Array.isArray(state.log)).toBe(true);
    expect(state.player.name).toBe('Test');
    expect(state.player.manual).toBe('azureWoodScripture');
  });

  it('what is allowed to be empty stays empty: no activity, no fight, no physique', () => {
    const state = deserialize(JSON.stringify({ ...base, action: null, combat: null }));
    expect(state.action).toBeNull();
    expect(state.combat).toBeNull();
    expect(state.player.physique).toBeNull();
  });
});

describe('the first parts of a tick, which ran unguarded', () => {
  it('one of them throwing is said once in the Chronicle, and the rest of the tick goes on', () => {
    const g = new Game(deserialize(JSON.stringify(freshSave())), 'test');
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      // Nothing a loaded save can hold now does this; it stands in for any fault in the buffs.
      g.state.buffs = [null as never];
      const before = g.state.playSec;
      expect(() => {
        g.step(1);
        g.step(1);
      }).not.toThrow();
      expect(g.state.playSec).toBe(before + 2);
      expect(g.state.log.filter((e) => /Something went wrong in buffs/.test(e.text))).toHaveLength(1);
    } finally {
      said.mockRestore();
    }
  });
});

// A section started afresh used to mean a save that would not load, which was set aside where
// Settings can export it. Now it loads, so the Chronicle has to say so, and the save as it was has
// to be kept before the repaired one is saved over it (a damaged `legacy` is every past life).
describe('a section started afresh is said, and the save as it was is kept', () => {
  const said = (state: { log: { text: string; kind: string }[] }) => state.log.filter((e) => /could not be read and were started afresh/.test(e.text));
  /** What unreadableExport hands back, as the text that was set aside. */
  const asText = (exported: string | null) => (exported === null ? null : new TextDecoder().decode(Uint8Array.from(atob(exported), (ch) => ch.charCodeAt(0))));
  const store = new Map<string, string>();
  /** A key this stand-in device refuses to write, as a full or blocked one would. */
  let refuses: string | null = null;

  beforeAll(() => {
    (globalThis as { localStorage?: unknown }).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (k === refuses) throw new Error('quota');
        store.set(k, String(v));
      },
      removeItem: (k: string) => void store.delete(k),
    };
  });

  it('a save with `legacy: null` loads, and one warning in the Chronicle names legacy', () => {
    const state = deserialize(JSON.stringify({ ...freshSave(), legacy: null }));
    expect(state.legacy).toEqual(createInitialState(0, 0).legacy);
    expect(said(state)).toHaveLength(1);
    expect(said(state)[0].kind).toBe('warning');
    // Not read from this device (an import, an account): nothing was set aside, so it does not say so.
    expect(said(state)[0].text).toBe('Parts of your save could not be read and were started afresh: legacy.');
  });

  it('several are named in one line, each in words', () => {
    const state = deserialize(JSON.stringify({ ...freshSave(), legacy: 5, ownSect: [], buffs: {} }));
    expect(said(state)).toHaveLength(1);
    for (const name of ['legacy', 'own sect', 'buffs']) expect(said(state)[0].text).toContain(name);
    expect(said(state)[0].text).not.toMatch(/[—!]|ownSect/);
  });

  it('a section that is simply missing, as in an older save, is filled in and not reported', () => {
    const older = freshSave();
    delete older.legacy;
    delete older.buffs;
    const state = deserialize(JSON.stringify(older));
    expect(state.legacy).toEqual(createInitialState(0, 0).legacy);
    expect(state.buffs).toEqual([]);
    expect(said(state)).toEqual([]);
  });

  it('a healthy save read from this device has no such line, and nothing is set aside', () => {
    store.set('hardening:healthy', JSON.stringify(freshSave()));
    const state = loadFromStorage('hardening:healthy')!;
    expect(state.player.name).toBe('Test');
    expect(state.edited).toBeFalsy();
    expect(said(state)).toEqual([]);
    expect(unreadableExport('hardening:healthy')).toBeNull();
  });

  it('a save with a wrong-kind section, read from this device, is kept as it was before anything is saved over it', () => {
    const key = 'hardening:damaged';
    const raw = JSON.stringify({ ...freshSave(), legacy: null });
    store.set(key, raw);
    const state = loadFromStorage(key)!;
    expect(state.player.name).toBe('Test');
    expect(said(state)).toHaveLength(1);
    expect(said(state)[0].text).toBe('Parts of your save could not be read and were started afresh: legacy. The save as it was is kept in Settings.');
    expect(asText(unreadableExport(key))).toBe(raw);
    // The game saves the repaired save over the key. What was set aside is still the original.
    expect(saveToStorage(state, key)).toBe(true);
    expect(asText(unreadableExport(key))).toBe(raw);
    // The repaired save is a healthy one: loading it says nothing new and sets nothing new aside.
    const again = loadFromStorage(key)!;
    expect(said(again)).toHaveLength(1);
    expect(asText(unreadableExport(key))).toBe(raw);
  });

  it('what may be empty is left empty and not reported: no activity, no fight', () => {
    const state = deserialize(JSON.stringify({ ...freshSave(), action: null, combat: null }));
    expect(state.action).toBeNull();
    expect(state.combat).toBeNull();
    expect(said(state)).toEqual([]);
  });

  it('many parts are named a few at a time, then counted', () => {
    const damaged = freshSave();
    for (const section of ['legacy', 'skills', 'paths', 'daos', 'stats', 'time']) damaged[section] = null;
    const state = deserialize(JSON.stringify(damaged));
    expect(said(state)).toHaveLength(1);
    expect(said(state)[0].text).toMatch(/started afresh: [a-z ]+, [a-z ]+, [a-z ]+, [a-z ]+ and 2 more\.$/);
  });

  // The same damage one level down was replaced as silently as a whole section had been: past
  // lives, achievements, what is owned and learned, every Dao and every skill (an audit, AD-0049).
  it('every list and object one level inside a section, set to null in turn, is said in the Chronicle and kept as it was', () => {
    const base = freshSave();
    const words = (k: string) => k.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
    const missed: string[] = [];
    let tried = 0;
    for (const [top, section] of Object.entries(createInitialState(0, 0))) {
      if (typeof section !== 'object' || section === null || Array.isArray(section)) continue;
      for (const [inner, value] of Object.entries(section)) {
        if (typeof value !== 'object' || value === null) continue;
        tried++;
        const where = `${top}.${inner}`;
        const key = `hardening:nested:${where}`;
        const damaged = { ...base, [top]: { ...(base[top] as object), [inner]: null } };
        const raw = JSON.stringify(damaged);
        store.set(key, raw);
        const state = loadFromStorage(key);
        const lines = state ? said(state).map((e) => e.text) : [];
        const line = `Parts of your save could not be read and were started afresh: ${words(inner)} (${words(top)}). The save as it was is kept in Settings.`;
        if (!state) missed.push(`${where}: would not load`);
        else if (lines.length !== 1 || lines[0] !== line) missed.push(`${where}: said ${JSON.stringify(lines)}`);
        else if (asText(unreadableExport(key)) !== raw) missed.push(`${where}: not kept as it was`);
        else if (unreadableStatus(key) !== 'partly') missed.push(`${where}: status ${unreadableStatus(key)}`);
        else if (loadAndRun(damaged) !== 'ran clean') missed.push(`${where}: ${loadAndRun(damaged)}`);
        store.delete(key);
        store.delete(unreadableKeyFor(key));
      }
    }
    expect(missed).toEqual([]);
    // Guards the sweep itself: an empty loop would pass.
    expect(tried).toBeGreaterThan(150);
  });

  it('a copy kept this way has a status of its own, and the three there were answer as they did', () => {
    const key = 'hardening:status';
    expect(unreadableStatus(key)).toBeNull();
    expect(unreadableParts(key)).toBeNull();

    // Kept because parts were started afresh: not one to restore, since restoring would repair it
    // the same way, roll back what was played since, and forget the copy.
    const damaged = freshSave();
    (damaged.legacy as Record<string, unknown>).pastLives = null;
    damaged.treasures = 5;
    store.set(key, JSON.stringify(damaged));
    expect(loadFromStorage(key)).not.toBeNull();
    expect(unreadableStatus(key)).toBe('partly');
    expect(unreadableParts(key)).toContain('past lives (legacy)');
    expect(unreadableParts(key)).toContain('treasures');

    // Readable: a whole save set aside (by an older page, say), and one from an older version that
    // simply lacks sections it never had.
    store.set(unreadableKeyFor(key), JSON.stringify(freshSave()));
    expect(unreadableStatus(key)).toBe('readable');
    expect(unreadableParts(key)).toBeNull();
    const older = freshSave();
    delete older.legacy;
    store.set(unreadableKeyFor(key), JSON.stringify(older));
    expect(unreadableStatus(key)).toBe('readable');

    // Newer: made by a later version than this page runs.
    store.set(unreadableKeyFor(key), JSON.stringify({ ...freshSave(), version: SAVE_VERSION + 1 }));
    expect(unreadableStatus(key)).toBe('newer');
    expect(unreadableParts(key)).toBeNull();

    // Broken: not a save at all, or one the loader refuses.
    store.set(unreadableKeyFor(key), '{"version": 35, "broken');
    expect(unreadableStatus(key)).toBe('broken');
    expect(unreadableParts(key)).toBeNull();
    store.set(unreadableKeyFor(key), JSON.stringify({ ...freshSave(), version: 138.5 }));
    expect(unreadableStatus(key)).toBe('broken');
  });

  it('where this device will not keep the copy, the save still loads and the line does not claim it was kept', () => {
    const key = 'hardening:full';
    store.set(key, JSON.stringify({ ...freshSave(), skills: 'x' }));
    refuses = unreadableKeyFor(key);
    try {
      const state = loadFromStorage(key)!;
      expect(said(state)).toHaveLength(1);
      expect(said(state)[0].text).toBe('Parts of your save could not be read and were started afresh: skills.');
      expect(unreadableExport(key)).toBeNull();
    } finally {
      refuses = null;
    }
  });
});

describe('a save with a version that is not a whole number the game has had', () => {
  const base = freshSave();
  const load = (version: unknown) => deserialize(JSON.stringify({ ...base, version }));

  for (const version of [138.5, 0.5, -1, -1e15, -20_000_000]) {
    it(`version ${version} is refused at once`, () => {
      const started = performance.now();
      expect(() => load(version)).toThrow('Not a valid save.');
      expect(performance.now() - started).toBeLessThan(1000);
    });
  }

  it('version 1e308 is refused at once, as a save from a newer version', () => {
    const started = performance.now();
    expect(() => load(1e308)).toThrow(/newer version/);
    expect(performance.now() - started).toBeLessThan(1000);
  });

  it('the next version up still says it is from a newer version, which the title screen reads', () => {
    expect(() => load(SAVE_VERSION + 1)).toThrow(/newer version/);
  });

  it('the version the game is on still loads', () => {
    expect(load(SAVE_VERSION).version).toBe(SAVE_VERSION);
  });
});

describe('a Chronicle carrying an id too large to count past', () => {
  const entry = (id: unknown, text: string) => ({ id, time: 0, kind: 'info', text });

  it('is renumbered at load, and the lines written after it have ids that strictly rise', () => {
    const base = freshSave();
    const log = [...(base.log as unknown[]), entry(Number.MAX_SAFE_INTEGER - 1, 'the old migration line')];
    const g = new Game(deserialize(JSON.stringify({ ...base, log })), 'test');
    expect(g.state.log.map((e) => e.id)).toEqual(g.state.log.map((_, i) => i + 1));
    expect(g.state.log[g.state.log.length - 1].text).toBe('the old migration line');
    g.log('one');
    g.log('two');
    g.log('three');
    const ids = g.state.log.map((e) => e.id);
    for (let i = 1; i < ids.length; i++) expect(ids[i]).toBeGreaterThan(ids[i - 1]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a log where every line already shares the stuck id is renumbered too', () => {
    const base = freshSave();
    const log = [entry(2 ** 53, 'a'), entry(2 ** 53, 'b'), entry(2 ** 53, 'c')];
    const state = deserialize(JSON.stringify({ ...base, log }));
    expect(state.log.map((e) => [e.id, e.text])).toEqual([[1, 'a'], [2, 'b'], [3, 'c']]);
  });

  it('ids that are not whole positive numbers are renumbered, and a healthy log is left alone', () => {
    const base = freshSave();
    for (const bad of [0, -3, 2.5, 'x', null]) {
      const state = deserialize(JSON.stringify({ ...base, log: [entry(7, 'a'), entry(bad, 'b')] }));
      expect(state.log.map((e) => e.id)).toEqual([1, 2]);
    }
    const healthy = deserialize(JSON.stringify({ ...base, log: [entry(7, 'a'), entry(9, 'b')] }));
    expect(healthy.log.map((e) => e.id)).toEqual([7, 9]);
  });
});
