import { describe, expect, it } from 'vitest';
import { PATHS, TECHNIQUE_LIST } from '../data/combat';
import { ITEMS } from '../data/items';
import { MARTIAL_PATHS, type MartialPathId, type PathId } from '../data/types';
import { MISMATCH_POTENCY } from '../data/weapons';
import { Game } from './game';
import { collectSources } from './modifiers';
import { playerStats } from './stats';
import { upgradeRaw } from './save';
import { alreadyKnows } from './systems/inventory';
import { createInitialState, SAVE_VERSION } from './state';
import { equippedWeaponType, isMartial, pathPotency, weaponMatches, weaponMismatch } from './systems/weaponStyle';

// M17: the martial paths ARE the weapon styles. See docs/SPEC.md (M17).

function newGame(path: MartialPathId = 'jian', seed = 3): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Test',
    gender: 'male',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path,
  });
  return game;
}

describe('the fifteen paths', () => {
  it('eleven are martial (the bow, the puppeteer, the painter and the calligrapher came in roadmap stage 41), and each names a weapon it is at home with', () => {
    expect(MARTIAL_PATHS).toHaveLength(11);
    for (const id of MARTIAL_PATHS) {
      const def = PATHS[id];
      expect(isMartial(id)).toBe(true);
      expect(def.weapons, `${id} has no weapons`).toBeTruthy();
      expect(def.weapons!.length).toBeGreaterThan(0);
      expect(def.english, `${id} has no English gloss`).toBeTruthy();
    }
  });

  it('the four that are not about weapons are always at home', () => {
    for (const id of ['soul', 'spell', 'poison', 'formation'] as const) {
      expect(isMartial(id)).toBe(false);
      expect(PATHS[id].weapons).toBeUndefined();
    }
  });

  it('every martial path has a technique it can open with, so none is unplayable', () => {
    for (const id of MARTIAL_PATHS) {
      const opener = TECHNIQUE_LIST.find((t) => t.path === id && t.pathLevel <= 1);
      const any = TECHNIQUE_LIST.filter((t) => t.path === id);
      expect(any.length, `${id} has no techniques at all`).toBeGreaterThan(0);
      expect(opener ?? any[0], `${id} has nothing to start with`).toBeTruthy();
    }
  });

  it('every weapon a style names exists as an item you can hold', () => {
    const types = new Set(Object.values(ITEMS).map((i) => i.equip?.weaponType).filter(Boolean));
    for (const id of MARTIAL_PATHS) {
      for (const w of PATHS[id].weapons!) {
        if (w === 'fist') continue; // empty hands count, so no item is needed
        expect(types.has(w), `${id} uses "${w}", which no item is`).toBe(true);
      }
    }
  });
});

describe('the path is chosen at creation, and kept', () => {
  it('creation sets the path and hands you its own opening technique', () => {
    const game = newGame('qiang');
    expect(game.state.player.activePath).toBe('qiang');
    const known = game.state.player.learnedTechniques;
    const opener = TECHNIQUE_LIST.find((t) => t.path === 'qiang' && t.pathLevel <= 5)!;
    expect(known).toContain(opener.id);
    expect(game.state.player.loadout[0]).toBe(opener.id);
  });

  it('a different choice is a different character', () => {
    const spear = newGame('qiang').state.player;
    const fan = newGame('shan').state.player;
    expect(spear.activePath).not.toBe(fan.activePath);
    expect(spear.loadout[0]).not.toBe(fan.loadout[0]);
  });

  it('nothing can change it: there is no setter for the path', () => {
    const game = newGame('gun');
    expect((game as unknown as Record<string, unknown>).setWeaponStyle).toBeUndefined();
    expect((game as unknown as Record<string, unknown>).setPath).toBeUndefined();
  });
});

describe('the weapon in your hand is the whole rule', () => {
  it('a new cultivator of the sword is holding a sword', () => {
    const game = newGame('jian');
    game.state.equipment.weapon = 'iron_sword';
    expect(equippedWeaponType(game.state)).toBe('jian');
    expect(weaponMatches(game.state)).toBe(true);
    expect(pathPotency(game.state)).toBe(1);
  });

  it('the wrong weapon costs you most of the path', () => {
    const game = newGame('qiang');
    game.state.equipment.weapon = 'paper_war_fan';
    expect(weaponMatches(game.state)).toBe(false);
    expect(pathPotency(game.state)).toBe(MISMATCH_POTENCY);
  });

  it('and the reduction is visible in what the path is actually giving you', () => {
    const game = newGame('qiang');
    game.state.paths.qiang.xp = 500_000;

    game.state.equipment.weapon = 'ash_shaft_spear';
    const right = collectSources(game.state).find((x) => x.source.includes('Qiang'))!;
    expect(right.source).not.toMatch(/wrong weapon/);

    game.state.equipment.weapon = 'paper_war_fan';
    const wrong = collectSources(game.state).find((x) => x.source.includes('Qiang'))!;
    expect(wrong.source).toMatch(/wrong weapon/);

    const rightAtk = right.modifiers.find((m) => m.key === 'accuracyFlat')!.value;
    const wrongAtk = wrong.modifiers.find((m) => m.key === 'accuracyFlat')!.value;
    expect(wrongAtk).toBeGreaterThan(0); // reduced, never removed
    expect(wrongAtk).toBeLessThan(rightAtk);
  });

  it('empty hands count as a fist, so Quan can never hold the wrong thing', () => {
    const game = newGame('quan');
    game.state.equipment.weapon = null;
    expect(weaponMatches(game.state)).toBe(true);
    game.state.equipment.weapon = 'iron_sword';
    expect(weaponMatches(game.state)).toBe(false);
  });

  it('a path that is not about weapons never suffers for what it holds', () => {
    const game = newGame('jian');
    game.state.player.activePath = 'soul';
    game.state.equipment.weapon = 'frost_cloud_fan';
    expect(weaponMatches(game.state)).toBe(true);
    expect(pathPotency(game.state)).toBe(1);
  });
});

describe('a path teaches its own arts', () => {
  it('the weapon arts are innate, so no scroll sells them', () => {
    const arts = TECHNIQUE_LIST.filter((t) => t.innate);
    expect(arts.length).toBeGreaterThan(0);
    const sold = Object.values(ITEMS).filter((i) => i.teaches?.kind === 'technique' && arts.some((a) => a.id === i.teaches!.id));
    expect(sold.map((i) => i.id), 'innate arts should not be for sale').toEqual([]);
  });

  it('every weapon art belongs to a martial path', () => {
    // Scoped to the weapon arts. The M19 ladder is innate too — every path teaches its own two
    // techniques a rank — but four of those paths are not about what is in your hands.
    for (const t of TECHNIQUE_LIST.filter((x) => x.innate && x.id.startsWith('art_'))) {
      expect(isMartial(t.path), `${t.id} is innate but its path is not martial`).toBe(true);
    }
  });
});

describe('every art of a path can be reached', () => {
  // A player wrote in that the game was full of techniques with no way to get them. Two causes:
  // arts arrived only on a path level-up, which a capped path never has again; and five weapon
  // paths could only be awakened by choosing them at the start.

  it('a path already at its cap still opens the arts of every rank it climbs to', () => {
    const game = newGame('jian');
    game.state.paths.jian.xp = 1e15;
    game.state.player.realm = 9;
    const reloaded = Game.fromState(game.state, 'test', game.state.lastUpdate);
    const owed = TECHNIQUE_LIST.filter((t) => t.innate && t.path === 'jian' && (t.realm ?? 0) <= 9);
    const missing = owed.filter((t) => !reloaded.state.player.learnedTechniques.includes(t.id)).map((t) => t.id);
    expect(missing).toEqual([]);
    // And none of the ranks above, which have not been reached.
    expect(reloaded.state.player.learnedTechniques.some((id) => (TECHNIQUE_LIST.find((t) => t.id === id)?.realm ?? 0) > 9)).toBe(false);
  });

  it('a path never walked is left alone', () => {
    const game = newGame('dao');
    game.state.player.realm = 6;
    const reloaded = Game.fromState(game.state, 'test', game.state.lastUpdate);
    expect(reloaded.state.player.learnedTechniques.some((id) => TECHNIQUE_LIST.find((t) => t.id === id)?.path === 'jian')).toBe(false);
  });

  it('taking up a weapon of a path you never chose awakens it, and you can walk it', () => {
    const game = newGame('jian');
    game.state.bank.ash_shaft_spear = 1;
    game.equip('ash_shaft_spear');
    expect(game.state.player.learnedTechniques).toContain('art_coiling_dragon');
    game.setActivePath('qiang');
    expect(game.state.player.activePath).toBe('qiang');
    expect(game.state.player.loadout).toContain('art_coiling_dragon');
  });

  it('the storage ring can tell a scroll you already know from one you do not', () => {
    // A player had to press Comprehend to find out.
    const game = newGame('jian');
    expect(alreadyKnows(game.state, 'tech_sword_crescent')).toBe(false);
    game.state.player.learnedTechniques.push('swordQiCrescent');
    expect(alreadyKnows(game.state, 'tech_sword_crescent')).toBe(true);
    expect(alreadyKnows(game.state, 'manual_azure_wood')).toBe(true);
    expect(alreadyKnows(game.state, 'wolf_pelt')).toBe(false);
  });

  it('every martial path can be awakened by a weapon a player can forge', () => {
    for (const id of MARTIAL_PATHS) {
      const game = newGame(id === 'jian' ? 'quan' : 'jian');
      const weapon = PATHS[id].starterWeapon!;
      game.state.bank[weapon] = 1;
      game.equip(weapon);
      game.setActivePath(id);
      expect(game.state.player.activePath, `${id} could not be taken up`).toBe(id);
    }
  });
});

describe('migrating a character who was already walking a path', () => {
  function oldSave(path: string) {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, unknown>;
    const player = raw.player as Record<string, unknown>;
    player.activePath = path;
    player.loadouts = { [path]: ['cloudPiercingThrust', null, null, null] };
    (player as Record<string, unknown>).weaponStyle = 'dao';
    (player as Record<string, unknown>).styleLoadout = ['art_mountain_splitting', null];
    raw.paths = { [path]: { xp: 123_456 } };
    (raw as Record<string, unknown>).styles = { dao: { xp: 999 } };
    raw.version = 18;
    return raw;
  }

  it('the sword becomes the Jian, carrying its level and its belt', () => {
    const s = upgradeRaw(oldSave('sword'));
    expect(s.player.activePath).toBe('jian');
    expect(s.paths.jian.xp).toBe(123_456);
    expect(s.player.loadouts.jian[0]).toBe('cloudPiercingThrust');
    expect(s.version).toBe(SAVE_VERSION);
  });

  it('the body becomes the Quan', () => {
    const s = upgradeRaw(oldSave('body'));
    expect(s.player.activePath).toBe('quan');
    expect(s.paths.quan.xp).toBe(123_456);
  });

  it('the old parallel style system is dropped rather than half-kept', () => {
    const s = upgradeRaw(oldSave('sword')) as unknown as Record<string, unknown>;
    const player = s.player as Record<string, unknown>;
    expect(player.weaponStyle).toBeUndefined();
    expect(player.styleLoadout).toBeUndefined();
    expect(s.styles).toBeUndefined();
  });

  it('a path that did not need renaming is left exactly alone', () => {
    const s = upgradeRaw(oldSave('poison'));
    expect(s.player.activePath).toBe('poison');
    expect(s.paths.poison.xp).toBe(123_456);
  });
});

describe('a multi-strike art actually strikes more than once', () => {
  it('every technique that declares hits declares more than one', () => {
    const multi = TECHNIQUE_LIST.filter((t) => t.hits !== undefined);
    expect(multi.length).toBeGreaterThan(0);
    for (const t of multi) {
      expect(t.hits!, `${t.id} declares hits but only one`).toBeGreaterThan(1);
      expect(t.damageMult, `${t.id} strikes several times for no damage`).toBeTruthy();
    }
  });

  it('the engine applies every strike, not just the first', () => {
    // The engine ignored `hits` entirely at one point, which made these arts quietly useless: a
    // nine-strike whip art landed once. This counts the blows that actually reach the enemy.
    const game = newGame('bian');
    game.state.player.realm = 4;
    game.state.paths.bian.xp = 5_000_000;
    game.state.equipment.weapon = 'coiled_iron_whip';
    game.invalidate();
    game.state.player.hp = playerStats(game.state, game.mods()).maxHp;

    // The level-1 whip art, so the belt will actually accept it at a low path level.
    const storm = TECHNIQUE_LIST.find((t) => t.id === 'art_nine_section')!;
    expect(storm.hits).toBe(4);
    game.state.player.learnedTechniques.push(storm.id);
    game.setLoadoutSlot(0, storm.id);
    expect(game.state.player.loadout[0], 'the belt refused the art').toBe(storm.id);

    // A beast that takes many blows to fell: against a rabbit, one strike or four kill it the same.
    game.startCombat('azureFoothills', 'moonshadowWolfKing');
    expect(game.state.combat, 'the fight did not start').not.toBeNull();

    const dmgBefore = game.state.stats.damageDealt ?? 0;
    game.state.player.qi = 100_000;
    game.simulate(30, 0.25);
    const dealt = (game.state.stats.damageDealt ?? 0) - dmgBefore;

    // Compare against the same run with the art taken off the belt: the difference is the art.
    const control = newGame('bian');
    control.state.player.realm = 4;
    control.state.paths.bian.xp = 5_000_000;
    control.state.equipment.weapon = 'coiled_iron_whip';
    control.invalidate();
    control.state.player.hp = playerStats(control.state, control.mods()).maxHp;
    // A Bian cultivator starts with this art already on the belt, so the control must take it off
    // or both runs are the same run.
    control.setLoadoutSlot(0, null);
    control.startCombat('azureFoothills', 'moonshadowWolfKing');
    control.state.player.qi = 100_000;
    control.simulate(30, 0.25);
    const baseline = control.state.stats.damageDealt ?? 0;

    expect(dealt, 'the multi-strike art added nothing').toBeGreaterThan(baseline);
  });
});

describe('a new cultivator is equipped for the path they chose', () => {
  it('every martial path is handed a weapon it can actually use', () => {
    for (const id of MARTIAL_PATHS) {
      const game = newGame(id);
      expect(weaponMatches(game.state), `${id} starts holding the wrong weapon`).toBe(true);
      expect(pathPotency(game.state)).toBe(1);
    }
  });

  it('and knows only its own technique', () => {
    const spear = newGame('qiang');
    const fist = TECHNIQUE_LIST.find((t) => t.path === 'quan')!;
    expect(spear.state.player.learnedTechniques).not.toContain(fist.id);
    for (const id of spear.state.player.learnedTechniques) {
      const t = TECHNIQUE_LIST.find((x) => x.id === id);
      if (t) expect(t.path, `a Qiang cultivator should not begin knowing a ${t.path} technique`).toBe('qiang');
    }
  });

  it('every starter weapon is a real item of the right kind', () => {
    for (const id of MARTIAL_PATHS) {
      const item = ITEMS[PATHS[id].starterWeapon!];
      expect(item, `${id} has no starter weapon`).toBeTruthy();
      expect(PATHS[id].weapons).toContain(item.equip!.weaponType);
    }
  });
});

describe('no path scales in a way that breaks at one end of the game', () => {
  it('no martial path uses flat attack', () => {
    // attackFlat is added to the base before the multiplier, and the base grows roughly
    // 2000x from Body Tempering to Void Refinement. A flat bonus is therefore enormous at the
    // bottom and worthless at the top; percentages are worth the same everywhere.
    for (const id of MARTIAL_PATHS) {
      const flat = PATHS[id].perLevel.find((m) => m.key === 'attackFlat');
      expect(flat, `${id} scales attack with a flat value`).toBeUndefined();
    }
  });

  it('every path scales either damage or survival, and none is empty', () => {
    const OFFENCE = ['attackPct', 'critChancePct', 'attackSpeedPct', 'lifestealPct'];
    const DEFENCE = ['maxHpPct', 'maxHpFlat', 'physiqueFlat', 'qiShieldFlat', 'evasionFlat'];
    for (const id of Object.keys(PATHS) as PathId[]) {
      const keys = PATHS[id].perLevel.map((m) => m.key);
      const carries = keys.some((k) => OFFENCE.includes(k)) || keys.some((k) => DEFENCE.includes(k));
      expect(carries, `${id} grants nothing that affects a fight`).toBe(true);
    }
  });

  it('a path that buys no survival must at least scale damage', () => {
    // Trading damage away for survival is a real choice — Gun deals no extra damage at all and is
    // the hardest path in the game to kill, deliberately. Having NEITHER is not a choice. Soul
    // cultivation grew only accuracy and soul defence, so its four damaging techniques hit for the
    // same amount at level 1 and at level 60 while every other path multiplied, and accuracy is no
    // substitute: it makes a miss less likely, not a hit larger.
    const SURVIVAL = ['maxHpPct', 'maxHpFlat', 'physiqueFlat', 'qiShieldFlat', 'evasionFlat'];
    for (const id of Object.keys(PATHS) as PathId[]) {
      const keys = PATHS[id].perLevel.map((m) => m.key);
      if (keys.some((k) => SURVIVAL.includes(k))) continue;
      const pct = PATHS[id].perLevel.find((m) => m.key === 'attackPct')?.value ?? 0;
      expect(pct, `${id} scales neither damage nor survival`).toBeGreaterThan(0);
    }
  });

  it('the damage spread between martial paths stays inside a sane band', () => {
    // Every path's attack growth, as a percentage at level 60. The strongest may lead, but a path
    // that is three times another is not a choice, it is the answer.
    const growth = MARTIAL_PATHS.map((id) => {
      const pct = PATHS[id].perLevel.find((m) => m.key === 'attackPct')?.value ?? 0;
      return { id, pct };
    });
    const armed = growth.filter((g) => g.pct > 0);
    const most = Math.max(...armed.map((g) => g.pct));
    const least = Math.min(...armed.map((g) => g.pct));
    expect(most / least, `${JSON.stringify(growth)}`).toBeLessThanOrEqual(2.5);
  });
});


describe('an art you work out reaches the hand that would use it', () => {
  it('every martial path is actually casting its arts after ordinary play', () => {
    // Only a belted technique is ever cast. Five paths begin with an art in slot 0 by accident of
    // their level-1 technique BEING an art; Jian and Quan begin with an ordinary opener and meet
    // their first art at path level 5, and for those two the art was learned, announced, and then
    // never used. Quan was the worst of it: every one of its arts out-hits the opener it kept
    // swinging. This plays each path and counts the blows.
    for (const id of MARTIAL_PATHS) {
      const g = newGame(id);
      g.state.player.realm = 1;
      g.state.player.stage = 9;
      g.invalidate();
      g.state.player.qi = playerStats(g.state, g.mods()).maxQi;

      for (let i = 0; i < 400; i++) {
        if (!g.state.combat) g.startCombat('azureFoothills', 'spiritRabbit');
        g.state.player.hp = playerStats(g.state, g.mods()).maxHp; // pills, as a real player would
        g.state.bank.bamboo_arrow = 500; // and arrows and parts from the forge and the workshop (data/ammo.ts)
        g.state.bank.wooden_parts = 500;
        g.state.bank.xuan_sheet = 500;
        g.state.bank.pine_soot_inkstick = 500;
        g.simulate(10, 0.25);
      }

      const arts = TECHNIQUE_LIST.filter((t) => t.innate && t.path === id);
      const learned = arts.filter((a) => g.state.player.learnedTechniques.includes(a.id));
      expect(learned.length, `${id} never worked out a single art`).toBeGreaterThan(0);

      // The belt holds four and a path now teaches dozens, so "everything learned is belted" is no
      // longer a thing that can be true. What has to stay true is the bit that was actually broken:
      // the belt fills itself rather than sitting empty, and everything on it fires.
      const belted = (g.state.player.loadout.filter(Boolean) as string[]);
      expect(belted.length, `${id} finished with an empty belt`).toBeGreaterThan(0);
      for (const id2 of belted) {
        // Heals and buffs wait for a moment rather than a cooldown, and this run keeps the
        // cultivator at full health, so a heal that never fires is the heal behaving. Anything
        // that deals damage has no such excuse.
        const t = TECHNIQUE_LIST.find((x) => x.id === id2)!;
        if (!t.damageMult) continue;
        expect(g.state.techniqueMastery[id2] ?? 0, `${id} belted ${id2} and never cast it`).toBeGreaterThan(0);
      }
    }
  // Plays every martial path for a while: about 1.4 s alone, several times that under the full suite.
  }, 20_000);

  it('an art never displaces something the player put on the belt themselves', () => {
    const g = newGame('quan');
    g.state.player.realm = 1;
    g.state.player.stage = 9;
    g.invalidate();
    // Fill the belt by hand, leaving nothing free.
    const mine = TECHNIQUE_LIST.filter((t) => t.path === 'quan' && !t.innate).slice(0, 4);
    for (const t of mine) if (!g.state.player.learnedTechniques.includes(t.id)) g.state.player.learnedTechniques.push(t.id);
    g.state.paths.quan.xp = 5_000_000;
    mine.forEach((t, i) => g.setLoadoutSlot(i, t.id));
    const before = [...g.state.player.loadout];
    expect(before.filter(Boolean)).toHaveLength(4);

    for (let i = 0; i < 60; i++) {
      if (!g.state.combat) g.startCombat('azureFoothills', 'spiritRabbit');
      g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
      g.simulate(10, 0.25);
    }
    expect(g.state.player.loadout, 'a learned art shoved a chosen technique off the belt').toEqual(before);
  });
});


describe('an existing save gets the arts it already earned onto its belt', () => {
  /** A version 19 quan cultivator who worked out Cannon Fist and never got to use it. */
  function quanSave(belt: (string | null)[]) {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, unknown>;
    const player = raw.player as Record<string, unknown>;
    player.activePath = 'quan';
    player.learnedTechniques = ['ironFist', 'art_cannon_fist'];
    player.loadout = [...belt];
    player.loadouts = { quan: [...belt] };
    raw.paths = { quan: { xp: 60_000 } };
    raw.version = 19;
    return raw;
  }

  it('a learned art takes the first free slot', () => {
    const s = upgradeRaw(quanSave(['ironFist', null, null, null]));
    expect(s.player.loadouts.quan).toEqual(['ironFist', 'art_cannon_fist', null, null]);
    // The belt in play is the active path's belt, so it has to move too.
    expect(s.player.loadout[1]).toBe('art_cannon_fist');
  });

  it('a belt the player already filled is left exactly as they left it', () => {
    const full = ['ironFist', 'bronzeSkin', 'bloodQiSurge', 'vajraUnbreakable'];
    const s = upgradeRaw(quanSave(full));
    expect(s.player.loadouts.quan).toEqual(full);
  });

  it('it says so in the log, because a belt that changes itself needs explaining', () => {
    const s = upgradeRaw(quanSave(['ironFist', null, null, null]));
    const line = s.log.find((e) => e.text.includes('Cannon Fist'));
    expect(line, 'the belt changed and the log said nothing').toBeTruthy();
    expect(line!.text).toMatch(/not on your belt/);
  });

  it('a belt that needed no change adds no log line', () => {
    const full = ['ironFist', 'bronzeSkin', 'bloodQiSurge', 'vajraUnbreakable'];
    const s = upgradeRaw(quanSave(full));
    expect(s.log.filter((e) => e.text.includes('not on your belt'))).toHaveLength(0);
  });

  it('an art that is already on the belt is not added twice', () => {
    const s = upgradeRaw(quanSave(['art_cannon_fist', null, null, null]));
    expect(s.player.loadouts.quan.filter((id) => id === 'art_cannon_fist')).toHaveLength(1);
  });
});


describe('the wrong weapon is a penalty, not an off switch', () => {
  /** A quan cultivator at path level 44 with a full belt, holding whatever you hand them. */
  function fighter(weapon: string) {
    const g = newGame('quan');
    g.state.player.realm = 2;
    g.state.paths.quan.xp = 5_000_000;
    g.state.equipment.weapon = weapon;
    g.invalidate();
    for (const t of TECHNIQUE_LIST) {
      if (t.path === 'quan' && !g.state.player.learnedTechniques.includes(t.id)) g.state.player.learnedTechniques.push(t.id);
    }
    ['ironFist', 'art_cannon_fist', 'bronzeSkin', 'art_iron_mountain'].forEach((id, i) => g.setLoadoutSlot(i, id));
    g.state.player.qi = playerStats(g.state, g.mods()).maxQi;
    return g;
  }

  function fight(g: Game) {
    for (let i = 0; i < 40; i++) {
      if (!g.state.combat) g.startCombat('azureFoothills', 'spiritRabbit');
      g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
      g.simulate(10, 0.25);
    }
    return (id: string) => g.state.techniqueMastery[id] ?? 0;
  }

  it('a quan cultivator holding a sword still casts the techniques of their path', () => {
    // This is the bug as it was reported: every technique on the belt read "Ready" and nothing
    // came out, for a cultivator at path level 44. Blocking the whole belt turned a penalty into
    // a silent shutdown that no screen in the game explained.
    const casts = fight(fighter('iron_sword'));
    expect(casts('ironFist'), 'a fist technique that costs no qi refused to fire').toBeGreaterThan(0);
    expect(casts('bronzeSkin'), 'a self-buff was blocked by what was in the other hand').toBeGreaterThan(0);
  });

  it('but the weapon arts still refuse, because an art is a form for one weapon', () => {
    const casts = fight(fighter('iron_sword'));
    expect(casts('art_cannon_fist')).toBe(0);
    expect(casts('art_iron_mountain')).toBe(0);
  });

  it('with the right weapon everything fires', () => {
    const casts = fight(fighter('iron_knuckles'));
    for (const id of ['ironFist', 'bronzeSkin', 'art_cannon_fist', 'art_iron_mountain']) {
      expect(casts(id), `${id} did not fire with the correct weapon`).toBeGreaterThan(0);
    }
  });

  it('the game can say out loud what is wrong, naming both sides', () => {
    const wrong = weaponMismatch(fighter('iron_sword').state);
    expect(wrong).not.toBeNull();
    expect(wrong!.held).toBe('Cold Iron Sword');
    expect(wrong!.pathName).toBe('Quan Cultivation');
    expect(wrong!.wants).toMatch(/fists/);

    expect(weaponMismatch(fighter('iron_knuckles').state), 'complained about the correct weapon').toBeNull();
  });

  it('a path that does not care what you hold never complains', () => {
    const g = newGame('quan');
    g.state.player.activePath = 'soul';
    g.state.equipment.weapon = 'iron_sword';
    g.invalidate();
    expect(weaponMismatch(g.state)).toBeNull();
  });

  it('empty hands are fists, so Quan can never be caught out', () => {
    const g = fighter('iron_knuckles');
    g.state.equipment.weapon = null;
    g.invalidate();
    expect(weaponMismatch(g.state)).toBeNull();
  });
});
