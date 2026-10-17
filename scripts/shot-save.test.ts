// Screenshot fixture. `npm run shots` runs this first to write e2e/.shot-save.json, a lived-in
// save for the store screenshots, then drives the real UI with Playwright. Skipped during the
// normal test run, the same way the balance report is.
//
// The save is built by actually playing: the character meditates for a few simulated hours so the
// chronicle, skills and qi are real rather than poked in. Only the things a screenshot needs on
// screen and a short run would not reach — a high realm, a stocked ring, treasures, Gu — are set
// directly afterwards.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GU_BY_ID } from '../src/data/gu';
import { ITEMS } from '../src/data/items';
import { REGION_MAP } from '../src/data/map';
import { FINDABLE_TREASURES } from '../src/data/treasures';
import type { SkillId } from '../src/data/skills';
import { Game } from '../src/engine/game';
import { serialize } from '../src/engine/save';
import { createInitialState } from '../src/engine/state';
import { playerStats } from '../src/engine/stats';
import { refineGu } from '../src/engine/systems/gu';
import { grantTreasure } from '../src/engine/systems/treasures';
import { seedTutorial } from '../src/engine/systems/tutorial';
import { STORY_BEATS } from '../src/data/story';

const RUN = import.meta.env.MODE === 'shots';

describe.skipIf(!RUN)('screenshot save', () => {
  it('writes e2e/.shot-save.json', () => {
    const game = new Game(createInitialState(7, Date.now()), 'shots');
    game.createCharacter({
      name: 'Lin Yuan',
      gender: 'male',
      root: {
        grade: 'earth',
        elements: [
          { element: 'wood', purity: 78 },
          { element: 'fire', purity: 64 },
          { element: 'earth', purity: 55 },
        ],
      },
      physique: null,
      luck: 62,
      manual: 'azureWoodScripture', path: 'jian',
    });

    // Play for a while, so the chronicle and the qi bars are the product of a real run.
    game.meditate();
    game.simulate(6 * 3600, 2);

    // Then stand the character somewhere worth photographing. forceAdvance() only moves a stage
    // and stops at the peak of a realm, because crossing a realm is a tribulation rather than a
    // step, so the realm itself is set the way the engine tests set it.
    game.state.player.realm = 5;
    game.state.player.stage = 4;
    game.state.player.foundationGrade = 'perfect';
    game.state.player.coreGrade = 'grade2';
    game.state.player.soulStrength = 'radiant';
    game.state.spiritStones = 2_460_000;
    game.state.sense.tempered = 44;
    game.state.player.daoHeart = 74;
    game.state.player.lightningRefinement = 6;
    // Forcing the realm does not age anyone, and a 16-year-old at Spirit Severing reads as a bug.
    game.state.player.ageYears = 186;

    for (const id of Object.keys(game.state.skills) as SkillId[]) {
      game.state.skills[id] = { xp: 900_000, comprehension: game.state.skills[id].comprehension };
    }

    // A ring with something in it. Every item is a real one, so nothing renders as a raw id.
    for (const id of Object.keys(ITEMS).slice(0, 44)) game.state.bank[id] = 20 + (id.length * 7) % 180;

    // Three treasures, subdued, so the vault and the attunement slots are not empty.
    for (const def of FINDABLE_TREASURES.slice(0, 3)) {
      const inst = grantTreasure(game, def.id, game.state.lastUpdate);
      if (inst) inst.subdued = true;
    }
    game.state.treasures.attuned = game.state.treasures.owned.map((t) => t.uid);

    // Two Gu, and enough of what they eat that neither is starving in the shot.
    game.state.skills.beastTaming = { xp: 1e12, comprehension: {} };
    for (const gid of ['moonlightGu', 'ironskinGu']) {
      for (const i of GU_BY_ID[gid].refineInputs) game.state.bank[i.itemId] = 4_000;
      refineGu(game, gid);
    }
    // A few weeks of food, not a few years. The point of the system is the bill, and "1,985 days
    // left" in a screenshot says the opposite of what the page is for.
    for (const gid of ['moonlightGu', 'ironskinGu']) {
      const up = GU_BY_ID[gid].upkeep;
      game.state.bank[up.itemId] = up.qty * (gid === 'moonlightGu' ? 31 : 19);
    }

    // A map with some of it walked, so the region page shows a journey rather than a blank slate.
    game.state.map.visited = REGION_MAP.slice(0, 4).map((r) => r.id);
    game.state.map.journeys = 3;

    // Comprehension partway into a level, which is the thing the Dao page is for.
    game.state.daos.sword = { level: 3, percent: 62, epiphany: false, confusionSec: 0 };
    game.state.daos.fire = { level: 2, percent: 38, epiphany: false, confusionSec: 0 };

    // Vitality and qi are computed from the realm, so top them up after raising it. Otherwise the
    // bars read as a dying cultivator on 123 of 4,000.
    game.invalidate();
    const stats = playerStats(game.state, game.mods());
    game.state.player.hp = stats.maxHp;
    game.state.player.qi = Math.round(stats.maxQi * 0.72);

    // A lived-in cultivator has had the opening and seen its pages. createCharacter() starts the
    // opening for a newcomer, and a save written straight after it opened every test and every
    // screenshot on the detail question, the tour and a card announcing thirty-two pages at once:
    // 154 of the e2e tests timed out behind it. seedTutorial is what the game does for an existing
    // save, so the fixture is brought up to date the same way.
    game.state.tutorial.seeded = false;
    seedTutorial(game.state);
    // And has read its story so far. A save written fresh queued the opening scenes, and a story
    // dialog opened over every e2e test that loads this fixture.
    game.state.story = { ...game.state.story, seen: STORY_BEATS.map((b) => b.id), queue: [] };

    // No offline gap, so the game does not open on the catch-up summary.
    game.state.lastUpdate = Date.now();

    const json = serialize(game.state);
    expect(JSON.parse(json).player.name).toBe('Lin Yuan');
    writeFileSync('e2e/.shot-save.json', json);
    console.log(`shot-save: realm ${game.state.player.realm}, ${game.state.treasures.owned.length} treasures, ${game.state.gu.held.length} Gu`);
  });
});
