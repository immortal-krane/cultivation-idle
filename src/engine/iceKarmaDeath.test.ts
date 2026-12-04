import { describe, expect, it } from 'vitest';
import { MONSTERS, TECHNIQUES, TECHNIQUE_LIST } from '../data/combat';
import { deathResist, foeKind, karmicResist, NATURE_EDGE } from '../data/blowNatures';
import { turnNeed } from '../data/karmaRings';
import { Game } from './game';
import { createInitialState } from './state';
import { blowAt, elementMultiplier, masteryMultiplier, monsterCombatant, natureFactor, natureReadout } from './systems/combat';
import { karmaRings } from './systems/karmaRings';

// Stage 65: ice, karma and death (docs/STAGE-65-ICE-KARMA-DEATH-PLAN.md).

function game(): Game {
  const g = new Game(createInitialState(9, 0), 'test');
  g.createCharacter({ name: 'Frost', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  return g;
}

const named = (re: RegExp) => Object.values(MONSTERS).find((m) => re.test(m.name) && !m.boss)!;

describe('ice, an element of its own', () => {
  it('kills what grows and melts in fire; fire melts it, water feeds it', () => {
    expect(elementMultiplier('ice', 'wood')).toBe(1.3);
    expect(elementMultiplier('ice', 'fire')).toBe(0.8);
    expect(elementMultiplier('ice', 'ice')).toBe(0.8);
    expect(elementMultiplier('ice', 'earth')).toBe(1);
    expect(elementMultiplier('fire', 'ice')).toBe(1.3);
    expect(elementMultiplier('water', 'ice')).toBe(0.8);
    expect(elementMultiplier('metal', 'ice')).toBe(1);
    // A Water root masters cold.
    expect(masteryMultiplier({ mastered: ['water'], mastery: 1 }, {}, 'ice')).toBeGreaterThan(1);
  });

  it('the cold beasts and the cold arts carry ice; a beast of the snow keeps its own', () => {
    for (const id of ['frostWolf', 'iceWraith', 'frostWyrm']) expect(MONSTERS[id].element).toBe('ice');
    expect(named(/Summit Snow Leopard/).element).toBe('metal');
    const frost = TECHNIQUE_LIST.filter((t) => /Frost-Edged/.test(t.name));
    expect(frost.length).toBeGreaterThan(0);
    for (const t of frost) expect(t.element).toBe('ice');
    // A spell that had an element keeps it.
    expect(TECHNIQUE_LIST.find((t) => t.name === 'Venerable Glacier Seal')?.element).toBe('water');
  });

  it('Hoarfrost Thought is a soul art of ice, learned on the Soul path', () => {
    const t = TECHNIQUES.hoarfrostThought;
    expect(t.path).toBe('soul');
    expect(t.element).toBe('ice');
    expect(t.innate).toBe(true);
  });
});

describe('karma and death', () => {
  it('every foe has a resistance to each, read from what it is', () => {
    expect(deathResist({ name: 'Bog-Drowned Corpse' })).toBe(0.75);
    expect(deathResist({ name: 'Iron Golem' })).toBe(0.5);
    expect(deathResist({ name: 'Grey Wolf' })).toBe(0);
    expect(deathResist({ name: 'Grey Wolf', boss: true })).toBe(0.25);
    expect(karmicResist({ name: 'Blood Demon' })).toBeLessThan(0);
    expect(karmicResist({ name: 'Celestial Crane' })).toBe(0.6);
    expect(karmicResist({ name: 'Grey Wolf' })).toBe(0.25);
    for (const m of Object.values(MONSTERS)) {
      expect(Number.isFinite(deathResist(m))).toBe(true);
      expect(Number.isFinite(karmicResist(m))).toBe(true);
    }
  });

  it('a Judgement is karmic and what withers takes life', () => {
    const judgement = TECHNIQUE_LIST.find((t) => /Judgement/.test(t.name))!;
    expect(judgement.nature).toBe('karmic');
    expect(TECHNIQUE_LIST.find((t) => /Withering/.test(t.name))?.nature).toBe('death');
    // Judged in full: a heavenly foe turns most of it, a demonic one takes more than a plain blow.
    expect(natureFactor({}, { karmicResist: 0.6 }, 'karmic')).toBeCloseTo(NATURE_EDGE * 0.4);
    expect(natureFactor({}, { karmicResist: -0.4 }, 'karmic')).toBeCloseTo(NATURE_EDGE * 1.4);
  });

  it("a ring's share helps where it bites and never hurts where it is resisted", () => {
    const share = { karmicShare: 0.18, deathShare: 0.18 };
    expect(natureFactor(share, monsterCombatant({ ...named(/Grey Wolf|Wolf/), name: 'Blood Demon' }))).toBeGreaterThan(1.1);
    expect(natureFactor(share, monsterCombatant({ ...named(/Wolf/), name: 'Celestial Corpse' }))).toBe(1);
    expect(natureFactor({}, monsterCombatant(named(/Wolf/)))).toBe(1);
  });

  it('a lit Ring of Merit makes your blows land harder on the demonic', () => {
    const g = game();
    const demon = { ...named(/Wolf/), name: 'Blood Demon', evasion: 0 };
    const struck = () => {
      g.state.rng = { ...rng };
      g.invalidate();
      return blowAt(g, demon, 1).amount;
    };
    g.state.player.karma = 60;
    const rng = { ...g.state.rng };
    const plain = struck();
    karmaRings(g.state).merit = turnNeed(9);
    const judged = struck();
    expect(judged).toBeGreaterThan(plain * 1.1);
  });
});

describe('what a foe is, written down where a name would mislead (stage 65)', () => {
  it('a sword cultivator lives, a living sword and a sword puppet are made things', () => {
    expect(foeKind({ name: 'Sword Cultivator' })).toEqual({ body: 'living', heart: 'person' });
    expect(foeKind({ name: 'Living Sword' }).body).toBe('lifeless');
    expect(foeKind({ name: 'Sword Puppet' }).body).toBe('lifeless');
    expect(deathResist({ name: 'Sword Cultivator' })).toBe(0);
    expect(deathResist({ name: 'Sword Puppet' })).toBe(0.5);
  });

  it('bosses and misleading names are written down, and a rename keeps how they fight', () => {
    const patriarch = MONSTERS.brokenSwordPatriarch;
    expect(foeKind(patriarch)).toEqual({ body: 'living', heart: 'person' });
    expect(deathResist(patriarch)).toBe(0.25); // a boss, not a sword
    expect(karmicResist(MONSTERS.moonshadowWolfKing)).toBe(0.25); // a wolf, not a king
    expect(deathResist(MONSTERS.greenSerpent)).toBe(0); // scales, not a weighing scale
    const renamed = { ...patriarch, name: 'Puppet of Old Bones' };
    expect(deathResist(renamed)).toBe(deathResist(patriarch));
    expect(karmicResist(renamed)).toBe(karmicResist(patriarch));
  });
});

describe('the card says what the fight does (stage 65)', () => {
  it("a death art's number, and a ring that does not bite said as ordinary damage", () => {
    const g = game();
    const wraith = MONSTERS.iceWraith;
    const withering = TECHNIQUE_LIST.find((t) => t.nature === 'death')!;
    g.state.player.loadout = [withering.id, null, null, null].slice(0, g.state.player.loadout.length);
    karmaRings(g.state).sin = turnNeed(9);
    g.invalidate();
    const lines = natureReadout(g, wraith);
    const art = lines.find((l) => l.from === 'art')!;
    expect(art.mult).toBeCloseTo(NATURE_EDGE * (1 - deathResist(wraith)));
    expect(art.mult).toBeCloseTo(0.3125);
    const ring = lines.find((l) => l.from === 'ring')!;
    expect(ring.mult).toBeLessThan(1);
    expect(ring.factor).toBe(1); // ordinary damage here
  });

  it("a ring's figure on the card is what a blow on the foe really gains", () => {
    const g = game();
    const demon = { ...named(/Wolf/), id: 'testDemon', name: 'Blood Demon', evasion: 0 };
    g.state.player.karma = 60;
    const rng = { ...g.state.rng };
    const struck = () => {
      g.state.rng = { ...rng };
      g.invalidate();
      return blowAt(g, demon, 1).amount;
    };
    const plain = struck();
    karmaRings(g.state).merit = turnNeed(9);
    const lit = struck();
    const ring = natureReadout(g, demon).find((l) => l.from === 'ring' && l.nature === 'karmic')!;
    expect(lit / plain).toBeCloseTo(ring.factor!, 1);
  });

  it('Hoarfrost Thought is ice with no nature: soul damage, cold, and no karmic or death line', () => {
    const t = TECHNIQUES.hoarfrostThought;
    expect(t.element).toBe('ice');
    expect(t.nature).toBeUndefined();
    expect(t.damageType ?? 'soul').toBe('soul');
    const g = game();
    g.state.player.loadout = ['hoarfrostThought', null, null, null].slice(0, g.state.player.loadout.length);
    expect(natureReadout(g, MONSTERS.frostWolf)).toEqual([]);
  });
});
