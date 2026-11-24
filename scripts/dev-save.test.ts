// The developer's cultivator: everything the game has, at the top of everything. `npm run dev-save`
// writes it as an import string to dev-save/ascendant-dao-dev.txt (ignored by git). The owner signs
// in on the live site, starts a new cultivator in a free slot, and imports it from Settings, so
// their real cultivator is never touched. Rebuild it after new content lands, and the new things
// come with it. Skipped during the normal test run.
//
// "The best" is measured, not guessed: once everything is granted, the script tries every spirit
// root element and manual, the four bodies of the last rank, every fused body and forged body, every
// soul and body method, every Supreme art to belt, every piece of gear, every universe shape and
// every title, and keeps what gives the highest combat power (the Character page's number), with
// cultivation speed to break a near tie. Every achievement, past-life perk, beast, rune and codex
// entry comes with it (the owner's ask, 2026-11-01: "everything unlocked and achievements").
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BODY_METHODS } from '../src/data/bodyMethods';
import { ACQUIRED_PHYSIQUES, ALL_PHYSIQUES, bodySlots, FUSED_BODIES, PHYSIQUE_STAGE_NAMES } from '../src/data/physiques';
import type { Element } from '../src/data/types';
import { TECHNIQUES } from '../src/data/combat';
import { ACUPOINTS, HEAVENLY_GATES, REFINE_REALMS } from '../src/data/cycles';
import { MAX_DAO_LEVEL } from '../src/data/daos';
import { gradeIndex } from '../src/data/grades';
import { GU_BY_ID, GU_MAX_GRADE } from '../src/data/gu';
import { ITEMS } from '../src/data/items';
import { MANUAL_LIST } from '../src/data/manuals';
import { ALL_MAP_REGIONS } from '../src/data/map';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { BEAST_BY_ID, BEAST_MAX_LEVEL, BEAST_SPECIES, beastXpForLevel } from '../src/data/beasts';
import { MAX_REFINEMENT } from '../src/data/crafting';
import { CAVE_HEAVEN_LEVELS, MAX_EXPANSIONS, ROOMS } from '../src/data/abode';
import { HALLS, hallCap, MAX_GROUNDS } from '../src/data/ownSect';
import { PERKS } from '../src/data/legacy';
import { earnedTitles } from '../src/data/titles';
import { EPOCHS, SECOND_EPOCHS } from '../src/data/universe';
import { RANKED_PHYSIQUES, TOP_RANK } from '../src/data/physiqueRanks';
import { REALMS, stageRequirement } from '../src/data/realms';
import { SOUL_METHODS, SOUL_RANKS, SOUL_STAGES, stageForce } from '../src/data/soul';
import { STORY_BEATS } from '../src/data/story';
import { UNLOCKS } from '../src/data/unlocks';
import { SUPREME_ARTS } from '../src/data/supremeArts';
import { FOUNDER_TREASURES, IMMORTAL_RANKED, RANKED_TREASURES, treasureSlots } from '../src/data/treasures';
import { MASTERY_TIERS } from '../src/data/combat';
import type { SkillId } from '../src/data/skills';
import { Game } from '../src/engine/game';
import { exportString, importString } from '../src/engine/save';
import { createInitialState } from '../src/engine/state';
import { playerStats } from '../src/engine/stats';
import { refineGu } from '../src/engine/systems/gu';
import { cultivationRate } from '../src/engine/systems/cultivation';
import { duelPower } from '../src/engine/systems/power';
import { playerDuelStats } from '../src/engine/systems/rivals';
import { weaponMatches } from '../src/engine/systems/weaponStyle';
import { nextStageNeeds } from '../src/engine/systems/supreme';
import { grantTreasure } from '../src/engine/systems/treasures';
import { seedTutorial } from '../src/engine/systems/tutorial';
import { MAX_LEVEL, xpForLevel } from '../src/engine/xp';

const RUN = import.meta.env.MODE === 'devsave';

describe.skipIf(!RUN)('the developer’s cultivator', () => {
  it('writes dev-save/ascendant-dao-dev.txt', () => {
    const best = [...MANUAL_LIST].sort((a, b) => gradeIndex(b.grade) - gradeIndex(a.grade))[0];
    const element = best.elements?.[0] ?? best.element ?? 'fire';
    // DEV_SAVE_IN names a save to max out in place (its name, its story and its history kept);
    // without it the developer starts fresh.
    const input = process.env.DEV_SAVE_IN;
    const game = new Game(input ? importString(readFileSync(input, 'utf8').trim()) : createInitialState(1, Date.now()), 'dev');
    if (!input)
      game.createCharacter({
        name: 'The Developer',
        root: { grade: 'heavenly', elements: [{ element, purity: 100 }] },
        physique: null,
        luck: 100,
        manual: best.id,
        path: 'jian',
      });
    const s = game.state;
    const p = s.player;
    s.action = null;

    // The top of the climb, and the best of every grade along it.
    p.realm = REALMS.length - 1;
    p.stage = REALMS[p.realm].stageNames.length - 1;
    p.foundationGrade = 'heavenly';
    p.coreGrade = 'flawless';
    p.soulStrength = 'divine';
    p.daoHeart = 100;
    p.karma = 0;
    p.toxicity = 0;
    p.ageYears = 3000;
    p.lightningRefinement = 9;

    // Every manual and every art, each art at Great Perfection.
    p.learnedManuals = MANUAL_LIST.map((m) => m.id);
    p.learnedTechniques = Object.keys(TECHNIQUES);
    const great = MASTERY_TIERS[MASTERY_TIERS.length - 1].uses;
    for (const id of p.learnedTechniques) s.techniqueMastery[id] = great;

    // Every profession and every combat path at the last level.
    for (const id of Object.keys(s.skills) as SkillId[]) s.skills[id] = { xp: xpForLevel(MAX_LEVEL), comprehension: s.skills[id].comprehension };
    for (const id of Object.keys(s.paths) as (keyof typeof s.paths)[]) s.paths[id] = { xp: xpForLevel(MAX_LEVEL) };

    // Every Dao comprehended to the end.
    for (const id of Object.keys(s.daos) as (keyof typeof s.daos)[]) s.daos[id] = { level: MAX_DAO_LEVEL, percent: 0, epiphany: false, confusionSec: 0 };

    // Every acupoint open and refined as far as it goes, every Heavenly Gate open, a flawless base.
    s.circulation.opened = Object.keys(ACUPOINTS);
    s.circulation.purity = 100;
    s.circulation.flaws = 0;
    s.circulation.stability = 100;
    s.gates.opened = HEAVENLY_GATES.map((g) => g.id);
    s.gates.refined = Object.fromEntries(Object.keys(ACUPOINTS).map((id) => [id, REFINE_REALMS.length]));

    // The body at the last rank, the soul at the last stage of the last rank.
    p.physique = RANKED_PHYSIQUES.find((d) => d.rank === TOP_RANK)!.id;
    s.soul = { rank: SOUL_RANKS.length, stage: SOUL_STAGES.length - 1, force: stageForce(SOUL_RANKS.length), method: SOUL_METHODS[SOUL_METHODS.length - 1].techniqueId, shakenUntil: 0 };
    s.bodyMethod = BODY_METHODS[BODY_METHODS.length - 1].techniqueId;

    // Every Supreme Inheritance Art and Sage Art, opened to its last stage.
    for (const def of SUPREME_ARTS) {
      s.supreme.owned[def.id] = { stage: 1, mastery: 0 };
      for (let need = nextStageNeeds(s, def.id); need; need = nextStageNeeds(s, def.id)) s.supreme.owned[def.id] = { stage: need.stage, mastery: need.mastery };
    }
    s.supreme.belted = SUPREME_ARTS[SUPREME_ARTS.length - 1].id;

    // Every treasure on both Rankings, subdued (the top ranks too, which a player only reaches by
    // devouring), the best of them attuned: the Immortal Ranking's first, then the first Ranking's.
    for (const def of [...IMMORTAL_RANKED, ...RANKED_TREASURES, ...FOUNDER_TREASURES]) {
      const held = s.treasures.owned.find((t) => t.defId === def.id);
      if (held) {
        held.subdued = true;
        continue;
      }
      const inst = grantTreasure(game, def.id, s.lastUpdate);
      if (inst) inst.subdued = true;
    }
    s.treasures.attuned = s.treasures.owned.slice(0, treasureSlots(p.realm)).map((t) => t.uid);

    // A ring with a good stock of everything, and stones that will not run out.
    for (const id of Object.keys(ITEMS)) s.bank[id] = Math.max(s.bank[id] ?? 0, 9_999);
    // 1e17 reads as 100.0Qa; 1e18 ran past the last name for a number and read as 1000.0Qa.
    s.spiritStones = Math.max(s.spiritStones, 1e17);

    // The cave abode built out: every room at its top, every expansion, a whole cave heaven.
    for (const r of ROOMS) s.abode.rooms[r.id] = r.maxLevel;
    s.abode.expansions = MAX_EXPANSIONS;
    s.immortal.caveHeaven = Math.max(s.immortal.caveHeaven ?? 0, CAVE_HEAVEN_LEVELS);
    // A sect of one's own, if founded, on its widest grounds with every hall at the top.
    if (s.ownSect.founded) {
      s.ownSect.grounds = MAX_GROUNDS;
      for (const h of HALLS) s.ownSect.halls[h.id] = hallCap(MAX_GROUNDS);
    }

    // Every Gu that will take, refined as far upward as Gu go, and fed.
    for (const gid of Object.keys(GU_BY_ID)) {
      if (s.gu.held.some((g) => g.defId === gid)) continue;
      for (const i of GU_BY_ID[gid].refineInputs) s.bank[i.itemId] = Math.max(s.bank[i.itemId] ?? 0, 9_999);
      refineGu(game, gid);
    }
    for (const g of s.gu.held) g.grade = GU_MAX_GRADE;

    // The whole map walked, the Upper Lands and the world below with it.
    s.map.visited = ALL_MAP_REGIONS.map((r) => r.id);

    // Every achievement (and so every title), every past-life perk at full rank, imprints to spare,
    // five lives behind it, and both universes forged to their last epoch (shapes chosen below).
    for (const a of ACHIEVEMENTS) s.legacy.achievements[a.id] = s.lastUpdate;
    for (const perk of PERKS) s.legacy.perks[perk.id] = perk.maxRank;
    s.legacy.imprints = 100_000;
    s.legacy.totalImprints = 100_000;
    s.legacy.lives = 5;
    s.legacy.highestRealm = p.realm;
    s.legacy.universe = { epoch: EPOCHS.length, shapes: EPOCHS.map((e) => e.shapes[0].id), begun: false, hours: 0 };
    s.legacy.universe2 = { epoch: SECOND_EPOCHS.length, shapes: SECOND_EPOCHS.map((e) => e.shapes[0].id), begun: false, hours: 0 };

    // Every slot's runes to the deepest, and a full codex.
    for (const slot of ['weapon', 'robe', 'treasure'] as const) s.refinement[slot] = MAX_REFINEMENT;
    for (const id of Object.keys(ITEMS)) if (!ITEMS[id].baseId) s.codex.items[id] = 1;
    for (const id of Object.keys(TECHNIQUES)) s.codex.techniques[id] = 1;
    for (const b of BEAST_SPECIES) s.codex.beasts[b.id] = 1;

    // One of every beast at 99, the strongest in the companion slots.
    s.beasts.owned = BEAST_SPECIES.map((b, i) => ({ uid: i + 1, species: b.id, xp: beastXpForLevel(BEAST_MAX_LEVEL), bound: 0 }));
    s.beasts.nextUid = BEAST_SPECIES.length + 1;
    const strongest = [...s.beasts.owned].sort((a, b) => (BEAST_BY_ID[b.species].combatPower ?? 0) - (BEAST_BY_ID[a.species].combatPower ?? 0));
    s.beasts.companions = s.beasts.companions.map((_, i) => strongest[i]?.uid ?? null);

    // Every found body method known, so the Physique page lists them all.
    s.physique.learned = ACQUIRED_PHYSIQUES.map((d) => d.id);

    // ── The search ───────────────────────────────────────────────────────────────────────
    const TOP = PHYSIQUE_STAGE_NAMES.length - 1;
    const score = () => {
      game.invalidate();
      return { power: duelPower(playerDuelStats(game)).power, rate: cultivationRate(s, game.mods()).total };
    };
    const better = (a: { power: number; rate: number }, b: { power: number; rate: number }) =>
      Math.abs(a.power - b.power) > b.power * 0.005 ? a.power > b.power : a.rate > b.rate;
    /** Try each option in turn, keep the best, and leave it applied. */
    function pick<T>(options: T[], apply: (o: T) => void): T {
      let bestOpt = options[0];
      let bestScore: { power: number; rate: number } | null = null;
      for (const o of options) {
        apply(o);
        const sc = score();
        if (!bestScore || better(sc, bestScore)) {
          bestScore = sc;
          bestOpt = o;
        }
      }
      apply(bestOpt);
      return bestOpt;
    }

    const slots = bodySlots(p.realm);
    const ELEMENTS: Element[] = ['metal', 'wood', 'water', 'fire', 'earth', 'lightning', 'ice', 'wind'];
    const top13 = RANKED_PHYSIQUES.filter((d) => d.rank === TOP_RANK).map((d) => d.id);
    /** The best of everything that hangs on the root: its manual, its bodies, its last-rank body. */
    function fitRoot(el: Element) {
      p.root = { grade: ['lightning', 'ice', 'wind'].includes(el) ? 'variant' : 'heavenly', elements: [{ element: el, purity: 100 }] };
      pick(MANUAL_LIST.map((m) => m.id), (id) => (p.manual = id));
      pick(top13, (id) => (p.physique = id));
      s.physique.bodies = [];
      pick([null, ...FUSED_BODIES.map((f) => f.id)], (id) => {
        s.physique.fused = id;
        s.physique.fusedGrade = TOP;
      });
      while (s.physique.bodies.length + (s.physique.fused ? 1 : 0) < slots) {
        const free = ALL_PHYSIQUES.filter((d) => !s.physique.bodies.some((b) => b.id === d.id)).map((d) => d.id);
        const kept = [...s.physique.bodies];
        pick(free, (id) => (s.physique.bodies = [...kept, { id, stage: TOP, progress: 0 }]));
      }
      return score();
    }
    let bestEl: Element = ELEMENTS[0];
    let bestFit: { power: number; rate: number } | null = null;
    for (const el of ELEMENTS) {
      const sc = fitRoot(el);
      if (!bestFit || better(sc, bestFit)) {
        bestFit = sc;
        bestEl = el;
      }
    }
    fitRoot(bestEl);

    pick(SOUL_METHODS.map((m) => m.techniqueId), (id) => (s.soul.method = id));
    pick(BODY_METHODS.map((m) => m.techniqueId), (id) => (s.bodyMethod = id));
    pick(SUPREME_ARTS.map((d) => d.id), (id) => (s.supreme.belted = id));
    // Each epoch of both universes in its best shape, and the best title to wear.
    EPOCHS.forEach((e, i) => pick(e.shapes.map((x) => x.id), (id) => (s.legacy.universe.shapes[i] = id)));
    SECOND_EPOCHS.forEach((e, i) => pick(e.shapes.map((x) => x.id), (id) => (s.legacy.universe2.shapes[i] = id)));
    pick([null, ...earnedTitles(s).map((t) => t.id)], (id) => (p.title = id));
    for (const slot of ['weapon', 'robe', 'treasure'] as const) {
      const gear = Object.keys(ITEMS).filter((id) => ITEMS[id].equip?.slot === slot && ITEMS[id].equip!.realmReq <= p.realm);
      const fits = slot === 'weapon' ? gear.filter((id) => ((s.equipment.weapon = id), weaponMatches(s))) : gear;
      if (fits.length) pick(fits, (id) => (s.equipment[slot] = id));
    }
    p.gearByPath = { [p.activePath]: { ...s.equipment } };
    const chosen = score();
    const summary = (
      `dev-save best: ${p.root.grade} ${bestEl} root, ${p.manual}, ${p.physique}, title ${p.title}, fused ${s.physique.fused}, bodies ${s.physique.bodies.map((b) => b.id).join('/')}, ` +
        `soul ${s.soul.method}, body ${s.bodyMethod}, supreme ${s.supreme.belted}, gear ${Object.values(s.equipment).join('/')}; power ${chosen.power.toLocaleString()}, ${chosen.rate.toExponential(3)} qi/s`
    );
    mkdirSync('dev-save', { recursive: true });
    writeFileSync('dev-save/choices.txt', summary + String.fromCharCode(10));

    // Read its story and seen its pages, so the import opens on the game and not on a tour.
    s.tutorial.seeded = false;
    seedTutorial(s);
    // Every page open, whatever it waits on (a first fight, a first encounter), since the developer
    // has seen them all; reveals are permanent, so this holds.
    const every = UNLOCKS.map((u) => u.key);
    s.tutorial.announced = [...new Set([...s.tutorial.announced, ...every])];
    s.tutorial.seen = [...new Set([...s.tutorial.seen, ...every])];
    s.story = { ...s.story, seen: STORY_BEATS.map((b) => b.id), queue: [] };

    game.invalidate();
    const stats = playerStats(s, game.mods());
    p.cultivation = stageRequirement(p.realm, p.stage);
    s.circulation.phase = 'stabilize';
    p.hp = stats.maxHp;
    p.qi = stats.maxQi;
    s.lastUpdate = Date.now();

    const out = exportString(s);
    // It must read back as the same cultivator.
    const back = importString(out);
    expect(back.player.realm).toBe(REALMS.length - 1);
    expect(back.soul.rank).toBe(SOUL_RANKS.length);
    expect(Object.keys(back.legacy.achievements)).toHaveLength(ACHIEVEMENTS.length);
    expect(back.edited).toBeFalsy();
    mkdirSync('dev-save', { recursive: true });
    writeFileSync(input ? 'dev-save/ascendant-dao-dev-max.txt' : 'dev-save/ascendant-dao-dev.txt', out);
    console.log(
      `dev-save: ${REALMS[p.realm].name}, ${p.learnedTechniques.length} arts, ${s.treasures.owned.length} treasures, ${s.gu.held.length} Gu, ${s.beasts.owned.length} beasts, ${Object.keys(s.supreme.owned).length} supreme arts, ${Object.keys(s.legacy.achievements).length} achievements, ${out.length.toLocaleString()} characters`,
    );
  });
});
