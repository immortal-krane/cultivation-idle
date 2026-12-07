import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../data/achievements';
import { BEING_PART_QTY, ETERNITY_REALM, PACT_REALM, PACTS, UNBIND_REALM, UNWRITE_REALM, VOID_REALM, CREATION_REALM } from '../data/beyondPath';
import { DUNGEONS } from '../data/dungeons';
import { BOARDS, ceilingLiteral } from '../data/heavenlyRanking';
import { REGIONS, MONSTERS } from '../data/combat';
import { FINAL_REALM, REALMS } from '../data/realms';
import { SECRET_REALMS } from '../data/secretRealms';
import { UNIVERSE_REALM, epochsToEnter } from '../data/universe';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { combatAllies } from './systems/allies';
import { companionSlotCount } from './systems/beasts';
import { ageless, beltSize, buildingParts, inkFor, partBlocker, unwriteBlocker, voidBlocker, voidGapStones } from './systems/beyondPath';
import { checkLifespan } from './systems/legacy';
import { rankingRow } from './systems/heavenlyRanking';
import { slotCount } from './systems/treasures';

const NOW = new Date(2026, 10, 6, 12).getTime();

function at(realm: number): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Walker', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  return g;
}

describe('the six realms', () => {
  it('end at True Eternity, every one open', () => {
    expect(REALMS[FINAL_REALM].name).toBe('True Eternity');
    expect(FINAL_REALM).toBe(41);
    expect(REALMS.filter((r) => r.locked)).toEqual([]);
    expect(epochsToEnter(UNIVERSE_REALM + 1)).toBe(1);
    expect(epochsToEnter(35)).toBe(9);
    expect(epochsToEnter(41)).toBe(9);
  });

  it('come in pairs, with two hunting grounds to each pair, and a boss to each ground', () => {
    for (const realm of [36, 38, 40]) {
      const band = REGIONS.filter((r) => r.realmBand === `${REALMS[realm].name} – ${REALMS[realm + 1].name}`);
      expect(band, REALMS[realm].name).toHaveLength(2);
      for (const ground of band) {
        expect(ground.monsters).toHaveLength(6);
        expect(ground.monsters.filter((id) => MONSTERS[id].boss)).toHaveLength(1);
      }
    }
  });

  it('name real beasts in their dungeons and secret realms', () => {
    const fresh = [...DUNGEONS.slice(-3).flatMap((d) => d.monsters), ...SECRET_REALMS.slice(-2).flatMap((r) => [...r.monsters, r.guardian])];
    for (const id of fresh) expect(MONSTERS[id], id).toBeTruthy();
  });

  it('each have an achievement', () => {
    const titles = ACHIEVEMENTS.map((a) => a.id);
    for (const id of ['realmVoidWalker', 'realmAbyssalOrigin', 'realmUnboundExistence', 'realmBeyondCreation', 'realmTheUnwritten', 'realmTrueEternity']) expect(titles).toContain(id);
  });
});

describe('walking the gaps', () => {
  it('is once a day and for a Void Walker', () => {
    expect(voidBlocker(at(35).state, NOW)).toMatch(/From/);
    const g = at(VOID_REALM);
    expect(voidBlocker(g.state, NOW)).toBeNull();
    g.setOutIntoTheGaps();
    expect(g.state.beyond.voidWalk).toEqual({ depth: 0, stones: 0, items: 0 });
    expect(voidBlocker(g.state)).toMatch(/already/);
    g.walkHomeFromTheGaps();
    expect(g.state.beyond.voidWalk).toBeNull();
    expect(voidBlocker(g.state)).toMatch(/Tomorrow/);
  });

  it('pays more the further you go, and half if a gap beats you', () => {
    const g = at(VOID_REALM);
    expect(voidGapStones(g.state, 10)).toBeGreaterThan(voidGapStones(g.state, 0));
    // Far enough out that a bare cultivator with no gear cannot hold it.
    g.state.beyond.voidWalk = { depth: 80, stones: 1000, items: 4 };
    const before = g.state.spiritStones;
    const r = g.walkOnIntoTheGaps()!;
    expect(r.won).toBe(false);
    expect(g.state.spiritStones - before).toBe(500);
    expect(g.state.bank.abyss_pearl).toBe(2);
    expect(g.state.beyond.voidWalk).toBeNull();
  });

  it('walking home keeps all of it', () => {
    const g = at(VOID_REALM);
    g.state.beyond.voidWalk = { depth: 6, stones: 1000, items: 1 };
    const before = g.state.spiritStones;
    g.walkHomeFromTheGaps();
    expect(g.state.spiritStones - before).toBe(1000);
    expect(g.state.bank.abyss_pearl).toBe(1);
    expect(g.state.beyond.voidBest).toBe(6);
  });
});

describe('a pact', () => {
  it('gives one thing for another, and can be broken', () => {
    const g = at(PACT_REALM);
    const pact = PACTS.find((p) => p.id === 'strengthForStudy')!;
    const attack = g.mods().attackPct ?? 0;
    const insight = g.mods().insightPct ?? 0;
    expect(g.swearPact(pact.id)).toBe(true);
    expect(g.mods().attackPct ?? 0).toBe(attack + pact.give.value);
    expect(g.mods().insightPct ?? 0).toBe(insight + pact.take.value);
    expect(g.swearPact('edgeForBlood')).toBe(false); // one a day
    expect(g.swearPact(null)).toBe(true);
    expect(g.mods().attackPct ?? 0).toBe(attack);
  });
});

describe('a rule untied', () => {
  it('gives a fifth technique, and takes it back with the rule', () => {
    const g = at(UNBIND_REALM);
    expect(beltSize(g.state)).toBe(4);
    expect(g.untieRule('technique')).toBe(true);
    expect(beltSize(g.state)).toBe(5);
    expect(g.state.player.loadout).toHaveLength(5);
    expect(g.untieRule('treasure')).toBe(false); // a day to change
    g.state.beyond.unboundDay = '';
    g.state.player.loadout[4] = 'x';
    expect(g.untieRule('treasure')).toBe(true);
    expect(g.state.player.loadout).toHaveLength(4);
  });

  it('gives a treasure or a beast one more place', () => {
    const g = at(UNBIND_REALM);
    const treasures = slotCount(g.state);
    const beasts = companionSlotCount(g.state);
    g.untieRule('treasure');
    expect(slotCount(g.state)).toBe(treasures + 1);
    g.state.beyond.unboundDay = '';
    g.untieRule('companion');
    expect(slotCount(g.state)).toBe(treasures);
    expect(companionSlotCount(g.state)).toBe(beasts + 1);
  });
});

describe('a being of your own', () => {
  it('fights beside you, and grows with its parts', () => {
    const g = at(CREATION_REALM);
    expect(g.makeBeing('', '🐉')).toBe(false);
    expect(g.makeBeing('Clod', '🐉')).toBe(true);
    expect(g.makeBeing('Another', '🐉')).toBe(false);
    const first = combatAllies(g.state, 100).find((a) => a.name === 'Clod')!;
    const part = buildingParts()[0];
    expect(partBlocker(g.state, part)).toMatch(/You need/);
    g.state.bank[part] = BEING_PART_QTY;
    g.state.bank.unwritten_ink = inkFor(g.state);
    expect(g.giveBeingPart(part)).toBe(true);
    expect(g.state.bank[part] ?? 0).toBe(0);
    expect(combatAllies(g.state, 100).find((a) => a.name === 'Clod')!.power).toBeGreaterThan(first.power);
    expect(partBlocker(g.state, part)).toMatch(/already/);
    expect(partBlocker(g.state, 'immortal_jade')).toMatch(/not good enough/);
  });

  it('builds from boss parts that really exist', () => {
    expect(buildingParts().length).toBeGreaterThanOrEqual(BEING_PART_QTY);
  });
});

describe('unwriting', () => {
  it('puts back what a failure took, once a life', () => {
    const g = at(UNWRITE_REALM);
    const s = g.state;
    expect(unwriteBlocker(s, 'failure')).toMatch(/Nothing/);
    s.player.cultivation = 1000;
    s.player.daoHeart = 50;
    s.beyond.lastFailure = { kind: 'tribulation', cultivation: 2000, daoHeart: 55, stability: 80, phase: 'accumulate' };
    s.buffs.push({ id: 'grievousInjury', name: 'Grievous Injury', kind: 'injury', remainingSec: 7200, modifiers: [] });
    expect(g.unwrite('failure')).toBe(true);
    expect(s.player.cultivation).toBe(2000);
    expect(s.player.daoHeart).toBe(55);
    expect(s.circulation.stability).toBe(80);
    expect(s.buffs.some((b) => b.id === 'grievousInjury')).toBe(false);
    s.beyond.lastFailure = { kind: 'tribulation', cultivation: 1, daoHeart: 1, stability: 1, phase: 'accumulate' };
    expect(g.unwrite('failure')).toBe(false);
  });

  it('can lift a curse instead', () => {
    const g = at(UNWRITE_REALM);
    g.state.curse = { id: 'cloudedMind', since: 0, step: 0, base: 0, tryDay: -1 };
    expect(g.unwrite('curse')).toBe(true);
    expect(g.state.curse).toBeNull();
  });
});

describe('True Eternity', () => {
  it('stops the years counting', () => {
    const g = at(ETERNITY_REALM);
    expect(ageless(g.state)).toBe(true);
    g.state.player.ageYears = 1e30;
    checkLifespan(g);
    expect(g.state.legacy.ending).toBeFalsy();
  });

  it('holds a ladder that pays, and that a loss shuts until tomorrow', () => {
    const g = at(ETERNITY_REALM);
    g.state.beyond.ladder.rung = 200;
    const attack = g.mods().attackPct ?? 0;
    expect(attack).toBeGreaterThanOrEqual(40);
    const r = g.climbLadder()!;
    expect(r.won).toBe(false);
    expect(g.climbLadder()).toBeNull();
    expect(g.state.beyond.ladder.rung).toBe(200);
  });

  it('goes on the ranking', () => {
    const g = at(ETERNITY_REALM);
    g.state.beyond.ladder.rung = 12;
    expect(rankingRow(g).eternity).toBe(12);
    expect(BOARDS.some((b) => b.column === 'eternity')).toBe(true);
  });
});

describe('the database', () => {
  it('takes all forty-two realms, the ladder, and the ceilings as the game works them out', () => {
    const sql = readFileSync('supabase/migrations/011_path_beyond.sql', 'utf8');
    expect(sql).toMatch(/cultivators_realm_check check \(realm between 0 and 41\)/);
    expect(sql).toMatch(/play_stats_realm_check check \(realm between 0 and 41\)/);
    expect(sql).toMatch(/grant insert \(eternity\)/);
    expect(sql).toMatch(/grant update \(eternity\)/);
    // The ceilings as they stand now: True Eternity was given a hundred times more room (041).
    const ceilings = readFileSync('supabase/migrations/041_true_eternity_power_room.sql', 'utf8');
    for (let r = 0; r <= 41; r++) expect(ceilings).toContain(ceilingLiteral(r));
  });
});

it('an old save starts it all empty', () => {
  const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
  for (const k of ['voidDay', 'voidWalk', 'voidBest', 'pact', 'pactDay', 'unbound', 'unboundDay', 'being', 'lastFailure', 'unwritten', 'ladder']) delete raw.beyond[k];
  raw.version = 95;
  const s = upgradeRaw(raw);
  expect(s.beyond.ladder).toEqual({ rung: 0, shutDay: '' });
  expect(s.beyond.being).toBeNull();
  expect(s.beyond.unwritten).toBe(false);
});
