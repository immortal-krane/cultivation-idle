import { describe, expect, it } from 'vitest';
import { BEAST_SPECIES, beastXpForLevel, LIKED_DISH, LIKED_FEED_MULT } from '../data/beasts';
import { TECHNIQUES } from '../data/combat';
import { GATHER_TOOL_GRADES, gatherToolId } from '../data/gatheringTools';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { feedEach, leashBonus, likesDish } from './systems/beasts';
import { combatAllies } from './systems/allies';

// Roadmap stage 56, Release 3: Beast Taming from tending, the leash, liked dishes, strikes shown in
// the fight, and beast arts on the whip (docs/STAGE-56-BEASTS-PLAN.md).

function game(): Game {
  const g = new Game(createInitialState(13, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.abode.rooms.beastPen = 5;
  g.state.skills.beastTaming.xp = 1e12;
  g.state.player.realm = 8;
  return g;
}

describe('beast food worth cooking', () => {
  it('every kind likes one dish that exists and feeds a beast', () => {
    for (const b of BEAST_SPECIES) {
      const dish = LIKED_DISH[b.id];
      expect(dish, b.id).toBeDefined();
      expect(ITEMS[dish], `${b.id} ${dish}`).toBeDefined();
    }
  });

  it('its favourite grows it half as much again', () => {
    const g = game();
    const dish = LIKED_DISH.cloudFox;
    expect(likesDish('cloudFox', dish)).toBe(true);
    expect(feedEach(g.state, dish, 'cloudFox') / feedEach(g.state, dish, 'jadeRabbit')).toBeCloseTo(LIKED_FEED_MULT, 5);
  });
});

describe('the leash', () => {
  it('is forged at the anvil like the axe, in every grade', () => {
    for (const grade of GATHER_TOOL_GRADES) {
      const id = gatherToolId('leash', grade);
      expect(ITEMS[id]?.tool?.kind).toBe('leash');
      expect(SKILL_ACTIONS[`forge_${id}`]?.skill).toBe('forging');
    }
  });

  it('set up, it gives more Beast Taming and more growth from food', () => {
    const g = game();
    const plain = feedEach(g.state, 'beast_feed', 'cloudFox');
    const leash = gatherToolId('leash', GATHER_TOOL_GRADES[1]);
    g.state.bank[leash] = 1;
    g.equipTool(leash);
    expect(g.state.crafting.leash).toBe(leash);
    expect(leashBonus(g.state)).toEqual({ tamingPct: GATHER_TOOL_GRADES[1].speedPct, growthPct: GATHER_TOOL_GRADES[1].yieldPct });
    expect(feedEach(g.state, 'beast_feed', 'cloudFox')).toBeCloseTo(plain * (1 + GATHER_TOOL_GRADES[1].yieldPct / 100), 5);
  });

  it('an old save has no leash and an empty leash socket', () => {
    const g = game();
    const raw = JSON.parse(serialize(g.state));
    delete raw.crafting.leash;
    delete raw.enchantments.leash;
    raw.version = 143;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.crafting.leash).toBeNull();
    expect(loaded.enchantments.leash).toEqual([]);
  });
});

describe('beasts in the fight', () => {
  it('a beast at your side fights by its own name, evolved or not', () => {
    const g = game();
    g.state.beasts.owned = [{ uid: 1, species: 'cloudFox', xp: beastXpForLevel(40), bound: 0, purity: 60, form: 1 }];
    g.state.beasts.companions = [1, null, null, null];
    expect(combatAllies(g.state, 100).map((a) => a.name)).toContain('Cloud Fox of Five Tails');
  });

  it('the whip has three beast arts, each waiting for a beast at your side', () => {
    const arts = Object.values(TECHNIQUES).filter((t) => t.path === 'bian' && t.beastArt);
    expect(arts.map((t) => t.beastArt).sort()).toEqual(['mend', 'send', 'together']);
    for (const t of arts) expect(t.innate).toBe(true);
  });
});

describe('the whip’s beast arts in a fight', () => {
  function whip(art: string): Game {
    const g = game();
    g.state.player.learnedTechniques.push(art);
    g.state.paths.bian.xp = 1e12;
    g.setActivePath('bian');
    g.state.equipment.weapon = 'leather_nine_whip';
    g.state.player.loadout = [art, null, null, null];
    g.state.player.hp = 1e12; // raised realms start the fight whole, not wounded
    g.state.beasts.owned = [{ uid: 1, species: 'cloudFox', xp: beastXpForLevel(40), bound: 0, purity: 60 }];
    g.state.bank.dragon_blood_feast = 9999;
    g.state.autoHeal = { itemId: 'dragon_blood_feast', thresholdPct: 50, heldDay: -1 };
    return g;
  }

  it('waits for a beast at your side, then sends it in', () => {
    const g = whip('art_lash_sending');
    g.startCombat('azureFoothills', 'greyWolf');
    g.state.combat!.enemyHp = 1e15;
    for (let i = 0; i < 100; i++) {
      g.state.player.qi = 1e9;
      g.simulate(0.1, 0.05);
    }
    expect(g.state.techniqueMastery.art_lash_sending ?? 0).toBe(0);
    g.state.beasts.companions = [1, null, null, null];
    const before = g.state.stats.allyDamage ?? 0;
    for (let i = 0; i < 40; i++) {
      g.state.player.qi = 1e9;
      g.simulate(0.1, 0.05);
    }
    expect(g.state.techniqueMastery.art_lash_sending ?? 0).toBeGreaterThan(0);
    expect((g.state.stats.allyDamage ?? 0) - before).toBeGreaterThan(0);
  });

  it('calling the beast home heals you only when you are hurt', () => {
    const g = whip('art_calling_home');
    g.state.beasts.companions = [1, null, null, null];
    g.state.autoHeal = { itemId: null, thresholdPct: 0, heldDay: -1 } as never;
    g.startCombat('azureFoothills', 'greyWolf');
    g.state.combat!.enemyHp = 1e15;
    g.state.player.qi = 1e9;
    g.simulate(0.2, 0.05);
    expect(g.state.techniqueMastery.art_calling_home ?? 0).toBe(0);
    g.state.player.hp = 10;
    g.state.player.qi = 1e9;
    g.simulate(0.2, 0.05);
    expect(g.state.techniqueMastery.art_calling_home ?? 0).toBeGreaterThan(0);
    expect(g.state.player.hp).toBeGreaterThan(10);
  });
});
