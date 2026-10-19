// The developer's cultivator: everything the game has, at the top of everything. `npm run dev-save`
// writes it as an import string to dev-save/ascendant-dao-dev.txt (ignored by git). The owner signs
// in on the live site, starts a new cultivator in a free slot, and imports it from Settings, so
// their real cultivator is never touched. Rebuild it after new content lands, and the new things
// come with it. Skipped during the normal test run.
//
// "The best" is measured, not guessed: once everything is granted, the script tries every spirit
// root element and manual, the four bodies of the last rank, every fused body and forged body, every
// soul and body method, every Supreme art to belt and every piece of gear, and keeps what gives the
// highest combat power (the Character page's number), with cultivation speed to break a near tie.
import { mkdirSync, writeFileSync } from 'node:fs';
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
import { REGION_MAP } from '../src/data/map';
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
import { temperCap } from '../src/data/sense';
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
    const game = new Game(createInitialState(1, Date.now()), 'dev');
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
    s.sense.tempered = temperCap(p.realm);

    // Every Supreme Inheritance Art and Sage Art, opened to its last stage.
    for (const def of SUPREME_ARTS) {
      s.supreme.owned[def.id] = { stage: 1, mastery: 0 };
      for (let need = nextStageNeeds(s, def.id); need; need = nextStageNeeds(s, def.id)) s.supreme.owned[def.id] = { stage: need.stage, mastery: need.mastery };
    }
    s.supreme.belted = SUPREME_ARTS[SUPREME_ARTS.length - 1].id;

    // Every treasure on both Rankings, subdued (the top ranks too, which a player only reaches by
    // devouring), the best of them attuned: the Immortal Ranking's first, then the first Ranking's.
    for (const def of [...IMMORTAL_RANKED, ...RANKED_TREASURES, ...FOUNDER_TREASURES]) {
      const inst = grantTreasure(game, def.id, s.lastUpdate);
      if (inst) inst.subdued = true;
    }
    s.treasures.attuned = s.treasures.owned.slice(0, treasureSlots(p.realm)).map((t) => t.uid);

    // A ring with a good stock of everything, and stones that will not run out.
    for (const id of Object.keys(ITEMS)) s.bank[id] = 9_999;
    // 1e17 reads as 100.0Qa; 1e18 ran past the last name for a number and read as 1000.0Qa.
    s.spiritStones = 1e17;

    // Every Gu that will take, refined as far upward as Gu go, and fed.
    for (const gid of Object.keys(GU_BY_ID)) {
      for (const i of GU_BY_ID[gid].refineInputs) s.bank[i.itemId] = Math.max(s.bank[i.itemId] ?? 0, 9_999);
      refineGu(game, gid);
    }
    for (const g of s.gu.held) g.grade = GU_MAX_GRADE;

    // The whole map walked.
    s.map.visited = REGION_MAP.map((r) => r.id);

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
    for (const slot of ['weapon', 'robe', 'treasure'] as const) {
      const gear = Object.keys(ITEMS).filter((id) => ITEMS[id].equip?.slot === slot && ITEMS[id].equip!.realmReq <= p.realm);
      const fits = slot === 'weapon' ? gear.filter((id) => ((s.equipment.weapon = id), weaponMatches(s))) : gear;
      if (fits.length) pick(fits, (id) => (s.equipment[slot] = id));
    }
    p.gearByPath = { [p.activePath]: { ...s.equipment } };
    const chosen = score();
    const summary = (
      `dev-save best: ${p.root.grade} ${bestEl} root, ${p.manual}, ${p.physique}, fused ${s.physique.fused}, bodies ${s.physique.bodies.map((b) => b.id).join('/')}, ` +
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
    mkdirSync('dev-save', { recursive: true });
    writeFileSync('dev-save/ascendant-dao-dev.txt', out);
    console.log(
      `dev-save: ${REALMS[p.realm].name}, ${p.learnedTechniques.length} arts, ${s.treasures.owned.length} treasures, ${s.gu.held.length} Gu, ${Object.keys(s.supreme.owned).length} supreme arts, ${out.length.toLocaleString()} characters`,
    );
  });
});
