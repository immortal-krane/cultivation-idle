import { describe, expect, it } from 'vitest';
import { SUPREME_ARTS } from '../data/supremeArts';
import { UPPER_SECTS } from '../data/sects';
import { UPPER_OPENS } from '../data/upperMap';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { ownShelfBlocker, ownShelves, rollRaid, takeTerms, termsBlocker } from './systems/ownSect';
import { bySubmission, trialBlocker } from './systems/supreme';

// O_foR_LiL_olD, 2026-11-05: make a beaten sect submit and have what is theirs, shelves for a sect of
// your own, and raids from the Upper Lands.

function leader(realm = 12): Game {
  const g = new Game(createInitialState(11, 0), 'test');
  g.createCharacter({ name: 'Master', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  g.state.ownSect.founded = true;
  g.state.ownSect.specialty = 'sword';
  return g;
}

describe('a beaten sect that submits', () => {
  it('opens its founder’s trial to the master of the sect it submitted to', () => {
    const g = leader();
    const art = SUPREME_ARTS.find((a) => a.sect === 'bloodMoon')!;
    expect(trialBlocker(g, art.id)).toMatch(/submitted to/);
    g.state.ownSect.relations = { bloodMoon: { regard: -100, pact: 'war', giftDay: -1, strikeDay: -1, wins: 0, suing: true } };
    expect(termsBlocker(g.state, 'bloodMoon', 'submit')).toBeNull();
    expect(takeTerms(g, 'bloodMoon', 'submit', 0)).toMatch(/submits/);
    expect(bySubmission(g.state, art)).toBe(true);
    expect(trialBlocker(g, art.id)).toBeNull();
  });

  it('adds its library to your shelves', () => {
    const g = leader();
    expect(ownShelves(g.state).some((e) => e.from === 'bloodMoon')).toBe(false);
    g.state.ownSect.submitted = ['bloodMoon'];
    expect(ownShelves(g.state).some((e) => e.from === 'bloodMoon')).toBe(true);
  });
});

describe('your sect’s shelves', () => {
  it('stock by the level of the hall, for spirit stones', () => {
    const g = leader();
    const first = ownShelves(g.state).find((e) => e.hall === 'treasureVault' && e.level === 1)!;
    g.state.ownSect.halls.treasureVault = 0;
    expect(ownShelfBlocker(g.state, first.itemId)).toMatch(/level 1/);
    g.state.ownSect.halls.treasureVault = 1;
    g.state.spiritStones = first.price;
    expect(ownShelfBlocker(g.state, first.itemId)).toBeNull();
    expect(g.buyFromOwnShelf(first.itemId)).toBe(true);
    expect(g.state.bank[first.itemId]).toBeGreaterThan(0);
  });

  it('carry the scrolls of your sect’s path', () => {
    const g = leader();
    expect(ownShelves(g.state).some((e) => e.hall === 'scripturePavilion')).toBe(true);
  });
});

it('raids come down from the Upper Lands once you have come up, harder, and never before', () => {
  const upperNames = new Set(UPPER_SECTS.map((x) => x.name));
  const above = leader(UPPER_OPENS + 2);
  const below = leader(UPPER_OPENS - 1);
  const rolls = (g: Game) => Array.from({ length: 80 }, () => rollRaid(g.state)!);
  expect(rolls(above).some((r) => upperNames.has(r.from))).toBe(true);
  expect(rolls(below).some((r) => upperNames.has(r.from))).toBe(false);
});

it('a save from before has no sect submitted to it', () => {
  const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
  delete raw.ownSect.submitted;
  raw.version = 93;
  expect(upgradeRaw(raw).ownSect.submitted).toEqual([]);
});
