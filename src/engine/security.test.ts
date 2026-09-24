import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import { deserialize, exportString, importString, serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';

// An export string is the only untrusted input the game takes: a blob a player was handed by
// somebody else and pasted into the Import box. It used to be believed completely.

function tampered(patch: (raw: Record<string, any>) => void): string { // eslint-disable-line @typescript-eslint/no-explicit-any
  const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
  raw.version = SAVE_VERSION;
  patch(raw);
  const bytes = new TextEncoder().encode(JSON.stringify(raw));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

describe('a save from somewhere else cannot break the game', () => {
  it('a realm past the end of the world is clamped, not indexed', () => {
    // REALMS[999] is undefined, and the next frame reads .stageNames off it and dies. "Paste this
    // for free levels" then becomes a way to brick a stranger's save rather than merely to cheat.
    const s = importString(tampered((raw) => { raw.player.realm = 999; }));
    expect(s.player.realm).toBe(REALMS.length - 1);
    expect(REALMS[s.player.realm]).toBeTruthy();
  });

  it('a negative realm, or one that is not a number at all, lands on the first', () => {
    expect(importString(tampered((raw) => { raw.player.realm = -5; })).player.realm).toBe(0);
    expect(importString(tampered((raw) => { raw.player.realm = 'immortal'; })).player.realm).toBe(0);
  });

  it('a stage beyond the realm it belongs to is clamped to that realm', () => {
    const s = importString(tampered((raw) => { raw.player.realm = 0; raw.player.stage = 400; }));
    expect(s.player.stage).toBe(REALMS[0].stageNames.length - 1);
  });

  it('NaN and Infinity are scrubbed wherever they are hiding', () => {
    // JSON cannot carry NaN, but a migration, a divide by zero or a corrupt write can produce one,
    // and a single NaN spreads through every calculation it touches with no error anywhere.
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    raw.version = SAVE_VERSION;
    raw.player.hp = NaN;
    raw.player.cultivation = Infinity;
    raw.stats = { damageDealt: -Infinity };
    const s = upgradeRaw(raw);
    // A field the game has a default for takes that default back; one that lives in an open-ended
    // record has nothing to fall back to, so it is scrubbed to zero. Either way it is a number.
    const fresh = createInitialState(1, 0);
    expect(s.player.hp).toBe(fresh.player.hp);
    expect(s.player.cultivation).toBe(fresh.player.cultivation);
    expect(s.stats.damageDealt).toBe(0);
    for (const v of [s.player.hp, s.player.cultivation, s.stats.damageDealt]) {
      expect(Number.isFinite(v)).toBe(true);
    }
  });

  it('a number saved as null survives the round trip, which is how NaN actually reaches disk', () => {
    // JSON.stringify writes NaN and Infinity as `null`, so this is the shape a corrupted save
    // really arrives in — not as a NaN, which JSON cannot carry at all.
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    raw.version = SAVE_VERSION;
    raw.player.hp = null;
    raw.player.qi = 'lots';
    const s = upgradeRaw(raw);
    const fresh = createInitialState(1, 0);
    expect(s.player.hp).toBe(fresh.player.hp);
    expect(s.player.qi).toBe(fresh.player.qi);
  });

  it('rubbish is refused rather than half-loaded', () => {
    expect(() => importString(btoa('not json at all'))).toThrow();
    expect(() => upgradeRaw({ player: {} })).toThrow(/valid save/);
    expect(() => upgradeRaw({ version: SAVE_VERSION + 50 })).toThrow(/newer version/);
  });

  it('an honest save still round-trips untouched', () => {
    const before = createInitialState(7, 0);
    before.player.realm = 3;
    before.player.stage = 2;
    const after = importString(exportString(before));
    expect(after.player.realm).toBe(3);
    expect(after.player.stage).toBe(2);
    expect(after.player.name).toBe(before.player.name);
  });
});


describe('the game can tell when a save was edited outside it', () => {
  it('an honest save round-trips without being accused', () => {
    const state = createInitialState(5, 0);
    state.player.name = 'Honest Cultivator';
    state.player.realm = 2;
    expect(deserialize(serialize(state)).edited).toBeUndefined();
  });

  it('saving and loading repeatedly never drifts into a false accusation', () => {
    // The checksum is taken over the serialized text, so anything that reorders keys or reformats
    // a number between one save and the next would start flagging every honest player.
    let state = createInitialState(9, 0);
    state.player.realm = 4;
    state.player.cultivation = 1234.5678;
    for (let i = 0; i < 5; i++) {
      state = deserialize(serialize(state));
      expect(state.edited, `flagged on pass ${i + 1}`).toBeUndefined();
    }
  });

  it('a hand-edited number is noticed', () => {
    const json = serialize(createInitialState(5, 0));
    const tampered = json.replace(/"realm":\s*0/, '"realm":5');
    expect(tampered).not.toBe(json);
    expect(deserialize(tampered).edited).toBe(true);
  });

  it('the mark survives being saved again, or it would wash out in fifteen seconds', () => {
    const json = serialize(createInitialState(5, 0)).replace(/"realm":\s*0/, '"realm":5');
    const once = deserialize(json);
    expect(once.edited).toBe(true);
    expect(deserialize(serialize(once)).edited).toBe(true);
  });

  it('a save written before checksums existed is given the benefit of the doubt', () => {
    const old = JSON.stringify(createInitialState(5, 0));
    expect(deserialize(old).edited).toBeUndefined();
  });

  it('it is a note and not a punishment: nothing else about the save changes', () => {
    const state = createInitialState(5, 0);
    state.player.name = 'Edited';
    const json = serialize(state).replace(/"realm":\s*0/, '"realm":3');
    const loaded = deserialize(json);
    expect(loaded.edited).toBe(true);
    expect(loaded.player.realm).toBe(3);
    expect(loaded.player.name).toBe('Edited');
  });
});
