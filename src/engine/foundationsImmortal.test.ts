import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { immortalDuties, newImmortalPower } from './systems/immortalNow';
import { EDICT_REALM, LECTURE_REALM, RIFT_REALM, territoryChallenged } from './systems/immortal';
import { UPPER_MAP } from '../data/upperMap';
import { localDateKey } from './systems/time';

// The Foundations audit, 8 Dec 2026: a newly opened immortal power names the one thing it lets you
// do, until you first do it; on return only the obligations that need you now are listed.

function newGame(): Game {
  const g = new Game(createInitialState(31, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  return g;
}

const DAY = 86_400_000;

describe('immortal powers say what is new and what needs you now', () => {
  it('names the one power that just opened, until it is used', () => {
    const s = newGame().state;
    s.player.realm = RIFT_REALM - 1;
    expect(newImmortalPower(s)).toBeNull();
    s.player.realm = RIFT_REALM;
    expect(newImmortalPower(s)?.id).toBe('rift');
    s.immortal.riftDay = '2026-12-08';
    expect(newImmortalPower(s)).toBeNull();
    s.player.realm = LECTURE_REALM;
    expect(newImmortalPower(s)?.id).toBe('lecture');
    s.immortal.lectureDay = '2026-12-08';
    expect(newImmortalPower(s)).toBeNull();
  });

  it('lists only active obligations: challenged land and an unissued edict', () => {
    const s = newGame().state;
    let now = Date.UTC(2026, 11, 10, 12);
    s.player.realm = EDICT_REALM;
    // Nothing held, nothing pulled, edict not yet issued: only the edict asks.
    expect(immortalDuties(s, now).map((d) => d.kind)).toEqual(['edict']);
    s.immortal.edictDay = localDateKey(now);
    s.immortal.goldenDay = '';
    expect(immortalDuties(s, now)).toEqual([]);

    // A held land on a day it is challenged comes first, and its tribute is not offered then.
    s.immortal.territory = { regionId: UPPER_MAP[0].id, tributeDay: '', answeredDay: '', plunderedUntil: '' };
    for (let i = 0; i < 30 && !territoryChallenged(s, now); i++) now += DAY;
    expect(territoryChallenged(s, now)).toBe(true);
    s.immortal.edictDay = localDateKey(now);
    const kinds = immortalDuties(s, now).map((d) => d.kind);
    expect(kinds[0]).toBe('territoryChallenged');
    expect(kinds).not.toContain('tributeReady');

    // Once met, the land asks only for its tribute.
    s.immortal.territory.answeredDay = localDateKey(now);
    expect(immortalDuties(s, now).map((d) => d.kind)).toEqual(['tributeReady']);
  });
});
