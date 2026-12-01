import { describe, expect, it } from 'vitest';
import { ALLY_AT, ALLY_LAPSE, ENVOY_DAYS, GIFT_REGARD, WINS_FOR_PEACE } from '../data/diplomacy';
import { REGION_MAP } from '../data/map';
import { FOUND_COST } from '../data/ownSect';
import { MORTAL_SECTS, SECT_BY_ID } from '../data/sects';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type DiscipleState } from './state';
import { allyHelp, giftPrice, peaceTribute, raidingSect, regardBase, relationOf, strikeAt } from './systems/diplomacy';
import { raidEvery, sectDefence, TERMS_DISCIPLES, tickOwnSect, veinOfferedBy } from './systems/ownSect';
import { errandBlocker } from './systems/sectLife';

// Your sect and the six old sects: regard, alliances and wars (data/diplomacy.ts).

function sect(alignment: 'righteous' | 'neutral' | 'demonic' = 'righteous'): Game {
  const game = new Game(createInitialState(11, 0), 'test');
  game.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }, { element: 'earth', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  game.state.player.realm = 4;
  game.state.player.karma = 0;
  game.state.spiritStones = FOUND_COST;
  game.foundOwnSect('Diplomacy Test', alignment, 'sword');
  const s = game.state.ownSect;
  s.halls = { discipleHall: 5, guardianFormation: 2 };
  s.reputation = 1000;
  game.state.time.worldSec = 100 * DAY_REAL_SEC + 10;
  s.incomeDay = 100;
  return game;
}

function live(game: Game, days: number): void {
  for (let i = 0; i < days; i++) {
    game.state.time.worldSec += DAY_REAL_SEC;
    tickOwnSect(game, 0);
  }
}

describe('regard', () => {
  it('settles by the sects’ natures and yours, and your karma', () => {
    const game = sect('righteous');
    expect(regardBase(game.state, 'azureCloud')).toBe(20);
    expect(regardBase(game.state, 'bloodMoon')).toBe(-30);
    expect(regardBase(game.state, 'hundredPills')).toBe(0);
    game.state.player.karma = 100;
    expect(regardBase(game.state, 'azureCloud')).toBe(30);
    expect(regardBase(game.state, 'bloodMoon')).toBe(-40);
  });

  it('drifts back to where it settles, a little each day', () => {
    const game = sect();
    game.state.ownSect.relations.hundredPills = { ...relationOf(game.state, 'hundredPills'), regard: 40 };
    live(game, 10);
    const r = relationOf(game.state, 'hundredPills').regard;
    expect(r).toBeLessThan(40);
    expect(r).toBeGreaterThan(0);
  });

  it('a gift costs stones, raises it, and goes once a day', () => {
    const game = sect();
    game.state.spiritStones = giftPrice(game.state) * 3;
    const before = relationOf(game.state, 'nineStar').regard;
    expect(game.sendSectGift('nineStar')).toBe(true);
    expect(relationOf(game.state, 'nineStar').regard).toBe(before + GIFT_REGARD);
    expect(game.state.spiritStones).toBe(giftPrice(game.state) * 2);
    expect(game.sendSectGift('nineStar')).toBe(false);
  });

  it('an envoy carries your word to a sect’s hall and comes back with its regard raised', () => {
    const game = sect();
    const home = REGION_MAP.find((r) => r.heldBy === 'hundredPills')!.id;
    if (!game.state.map.visited.includes(home)) game.state.map.visited.push(home);
    const d: DiscipleState = { uid: 1, name: 'Han Li', gender: 'male', grade: 'human', realm: 2, progress: 0, loyalty: 70, duty: 'gathering', joinedAt: 0, trait: 'quiet', story: [], away: null, bond: null };
    game.state.ownSect.disciples = [d];
    const before = relationOf(game.state, 'hundredPills').regard;
    expect(game.sendOnErrand(1, 'envoy', home)).toBe(true);
    live(game, ENVOY_DAYS);
    expect(relationOf(game.state, 'hundredPills').regard).toBeGreaterThan(before + 5);
    expect(d.story.at(-1)?.text).toMatch(/Carried your word to the Hundred Pills Valley/);
  });
});

describe('alliances', () => {
  it('need regard; an ally never raids you and stands at your gate', () => {
    const game = sect();
    expect(game.proposeAlliance('azureCloud')).toBe(false);
    game.state.ownSect.relations.azureCloud = { ...relationOf(game.state, 'azureCloud'), regard: ALLY_AT };
    const gate = sectDefence(game.state);
    expect(game.proposeAlliance('azureCloud')).toBe(true);
    expect(allyHelp(game.state)).toBeGreaterThan(0);
    expect(sectDefence(game.state)).toBe(gate + allyHelp(game.state));
    for (let i = 0; i < 300; i++) expect(raidingSect(game.state, game.state.rng)?.id).not.toBe('azureCloud');
  });

  it('an ally still never raids you when every other sect has submitted', () => {
    const game = sect();
    game.state.ownSect.relations.azureCloud = { ...relationOf(game.state, 'azureCloud'), regard: ALLY_AT };
    expect(game.proposeAlliance('azureCloud')).toBe(true);
    game.state.ownSect.submitted = MORTAL_SECTS.map((x) => x.id).filter((id) => id !== 'azureCloud');
    for (let i = 0; i < 300; i++) expect(raidingSect(game.state, game.state.rng)?.id).not.toBe('azureCloud');
  });

  it('across alignments, left untended, lapse', () => {
    const game = sect('righteous');
    game.state.ownSect.relations.bloodMoon = { ...relationOf(game.state, 'bloodMoon'), regard: ALLY_AT };
    game.proposeAlliance('bloodMoon');
    let days = 0;
    while (relationOf(game.state, 'bloodMoon').pact === 'ally' && days < 200) {
      live(game, 1);
      days++;
    }
    expect(relationOf(game.state, 'bloodMoon').pact).toBeNull();
    expect(relationOf(game.state, 'bloodMoon').regard).toBeLessThan(ALLY_LAPSE);
  });
});

describe('war', () => {
  it('brings raids oftener and mostly from the enemy', () => {
    const game = sect();
    const peace = raidEvery(game.state);
    expect(game.declareWar('myriadBeast')).toBe(true);
    expect(raidEvery(game.state)).toBeLessThan(peace);
    let theirs = 0;
    for (let i = 0; i < 300; i++) if (raidingSect(game.state, game.state.rng)?.id === 'myriadBeast') theirs++;
    expect(theirs).toBeGreaterThan(150);
    // One war at a time.
    expect(game.declareWar('nineStar')).toBe(false);
  });

  it('strikes win their treasures, wait days between, and enough wins make them sue for peace', () => {
    const game = sect();
    game.declareWar('heavenlyThunder');
    const r = strikeAt(game, 'heavenlyThunder', 1e9);
    expect(r).not.toBeNull();
    expect(strikeAt(game, 'heavenlyThunder', 1e9)).toBeNull();
    let tries = 0;
    while (relationOf(game.state, 'heavenlyThunder').pact === 'war' && tries < 60) {
      live(game, 3);
      strikeAt(game, 'heavenlyThunder', 1e9);
      tries++;
    }
    expect(relationOf(game.state, 'heavenlyThunder').pact).toBeNull();
    expect(game.state.ownSect.log.some((l) => /sue for peace/.test(l.text))).toBe(true);
    expect(Object.keys(game.state.ownSect.pending.items).some((id) => SECT_BY_ID.heavenlyThunder.treasury.some((e) => e.itemId === id))).toBe(true);
    expect(relationOf(game.state, 'heavenlyThunder').wins).toBeGreaterThanOrEqual(WINS_FOR_PEACE);
  });

  it('a beaten sect sues for peace and waits for your terms: tribute, disciples or a vein', () => {
    const won = () => {
      const game = sect();
      game.declareWar('heavenlyThunder');
      for (let i = 0; i < 80 && relationOf(game.state, 'heavenlyThunder').pact === 'war'; i++) {
        live(game, 3);
        strikeAt(game, 'heavenlyThunder', 1e9);
      }
      expect(relationOf(game.state, 'heavenlyThunder').suing).toBe(true);
      expect(game.declareWar('heavenlyThunder')).toBe(false);
      return game;
    };

    const a = won();
    const stones = a.state.ownSect.pending.stones;
    expect(a.takePeaceTerms('heavenlyThunder', 'tribute')).toMatch(/pays/);
    expect(a.state.ownSect.pending.stones).toBe(stones + peaceTribute(a.state));
    expect(relationOf(a.state, 'heavenlyThunder').suing).toBe(false);
    expect(a.takePeaceTerms('heavenlyThunder', 'tribute')).toBeNull();

    const b = won();
    const before = b.state.ownSect.disciples.length;
    expect(b.takePeaceTerms('heavenlyThunder', 'disciples')).toMatch(/come over/);
    expect(b.state.ownSect.disciples.length).toBe(before + TERMS_DISCIPLES);
    expect(b.state.ownSect.disciples.at(-1)!.loyalty).toBeLessThan(50);

    const c = won();
    const vein = veinOfferedBy(c.state, 'heavenlyThunder')!;
    expect(c.takePeaceTerms('heavenlyThunder', 'vein')).toMatch(/gives up/);
    expect(c.state.veins.held[vein.id]).toBe('you');
  });

  it('peace can be bought, and an envoy is not received while at war', () => {
    const game = sect();
    game.declareWar('bloodMoon');
    const home = REGION_MAP.find((r) => r.heldBy === 'bloodMoon')!.id;
    if (!game.state.map.visited.includes(home)) game.state.map.visited.push(home);
    game.state.ownSect.disciples = [{ uid: 1, name: 'Han Li', gender: 'male', grade: 'human', realm: 2, progress: 0, loyalty: 70, duty: 'gathering', joinedAt: 0, trait: 'quiet', story: [], away: null, bond: null }];
    expect(errandBlocker(game.state, 1, 'envoy', home)).toMatch(/would not receive/);
    game.state.spiritStones = 0;
    expect(game.makePeace('bloodMoon')).toBe(false);
    game.state.spiritStones = 10_000_000;
    expect(game.makePeace('bloodMoon')).toBe(true);
    expect(relationOf(game.state, 'bloodMoon').pact).toBeNull();
  });
});

describe('save migration to version 33', () => {
  it('a version 32 save has relations to fill', () => {
    const game = sect();
    const raw = JSON.parse(serialize(game.state));
    delete raw.ownSect.relations;
    raw.version = 32;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.ownSect.relations).toEqual({});
  });
});
