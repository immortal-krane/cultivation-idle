import { describe, expect, it } from 'vitest';
import { HIDDEN_PLACES } from '../data/hiddenPlaces';
import { ITEMS } from '../data/items';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { roadDaysTo } from './systems/map';
import { fieldClueText, nextFieldClue, travelStakes } from './systems/travelStakes';

// Map travel and field clues say what is at stake (the Foundations audit, 8 Dec 2026).

function made(realm = 3): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.map.regionId = 'azureFoothills';
  g.state.map.travellingTo = null;
  return g;
}

describe('the Foundations audit: travel and field clues', () => {
  it('travel says when you arrive, the danger, and what takes you there', () => {
    const g = made();
    const s = g.state;
    const st = travelStakes(s, 'blackwindMarsh')!;
    expect(st.days).toBe(roadDaysTo(s, 'blackwindMarsh'));
    expect(st.arriveSec).toBeCloseTo(st.days! * DAY_REAL_SEC);
    expect(st.danger).toBe('Watchful');
    expect(st.purposeFrom).toBe('land');
    // A map's mark there outranks what only grows there.
    const reeds = HIDDEN_PLACES.find((p) => p.regionId === 'blackwindMarsh')!;
    s.roads.revealed.push(reeds.id);
    expect(travelStakes(s, 'blackwindMarsh')!.purpose).toContain(reeds.name);
    // A land with no road straight there is measured over several.
    expect(travelStakes(s, 'fallenBattlefield')!.days).toBeGreaterThan(st.days!);
  });

  it('the next clue never names a place no map has marked, nor whether a rumour is true', () => {
    const g = made();
    const s = g.state;
    expect(nextFieldClue(s)).toBeNull();
    // A map unread: the clue names no place.
    const mapId = Object.keys(ITEMS).find((id) => ITEMS[id].road === 'map')!;
    s.bank[mapId] = 1;
    const unread = nextFieldClue(s)!;
    expect(unread.kind).toBe('map');
    expect(unread.regionId).toBeNull();
    for (const p of HIDDEN_PLACES) expect(fieldClueText(s, unread)).not.toContain(p.name);
    // Marked: named, with its land, its road and the way back.
    const reeds = HIDDEN_PLACES.find((p) => p.regionId === 'blackwindMarsh')!;
    s.roads.revealed.push(reeds.id);
    const clue = nextFieldClue(s)!;
    expect(clue.kind).toBe('hidden');
    expect(clue.regionId).toBe('blackwindMarsh');
    expect(clue.returnTo).toBe('azureFoothills');
    const line = fieldClueText(s, clue);
    expect(line).toContain(reeds.name);
    expect(line).toContain('then back to');
    for (const p of HIDDEN_PLACES) if (p.id !== reeds.id) expect(line).not.toContain(p.name);
    // A rumour nearer than the mark comes first, and a false one reads the same as a true one.
    s.wilds.rumours.push({ id: 1, kind: 'cache', regionId: 'azureFoothills', truth: false, day: 0 });
    const talk = nextFieldClue(s)!;
    expect(talk.kind).toBe('rumour');
    expect(talk.returnTo).toBeNull();
    expect(talk.more).toBe(1);
    const falseLine = fieldClueText(s, talk);
    s.wilds.rumours[0].truth = true;
    expect(fieldClueText(s, nextFieldClue(s)!)).toBe(falseLine);
    // Found: no longer a clue.
    s.wilds.rumours = [];
    s.roads.found.push(reeds.id);
    expect(nextFieldClue(s)!.kind).toBe('map');
  });
});
