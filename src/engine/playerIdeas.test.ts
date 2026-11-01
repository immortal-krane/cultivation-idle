import { describe, expect, it } from 'vitest';
import { DEEP_REFINEMENT, MAX_REFINEMENT, REFINE_CHANCE, refineCost } from '../data/crafting';
import { MONSTERS } from '../data/combat';
import { RANKING_TIERS, rankingTierOf } from '../data/heavenlyRanking';
import { ITEMS } from '../data/items';
import { SECRET_REALMS, sealItemId } from '../data/secretRealms';
import { SKILL_ACTIONS } from '../data/skills';
import { Game } from './game';
import { createInitialState } from './state';
import { artBlowAt } from './systems/combat';
import { challengeBlocker, type RankingEntry } from './systems/heavenlyRanking';
import { AVATAR_REALM, avatarBlocker, avatarSpeed, SHADOW_SPEED, tickAvatar } from './systems/immortal';
import { addItem } from './systems/inventory';
import { enterWithSeal, rollRealmSeal, sealBlocker } from './systems/secretRealm';

// Players' ideas from Discord, 2026-11-01: ElOP's (a second self in seclusion, elements in skills,
// the online features apart, more refinement) and mrityunjay's (a seal to open a realm you missed).

function game(seed = 3): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.state.created = true;
  return g;
}

describe('an art of an element', () => {
  it('meets the foe with its own element, not only the manual it is cast beside', () => {
    const metal = Object.values(MONSTERS).find((m) => m.element === 'metal')!;
    const blow = (element: 'fire' | 'earth') => {
      const g = game(9);
      g.state.player.root = { ...g.state.player.root, elements: [] };
      return artBlowAt(g, metal, 1000, 'qi', element, true).amount;
    };
    // Fire overcomes metal (×1.3); earth feeds it (×0.8). The same roll otherwise.
    expect(blow('fire') / blow('earth')).toBeCloseTo(1.3 / 0.8, 1);
  });
});

describe('refinement past +9', () => {
  it('goes to +15, each deep rune harder to make hold and dearer', () => {
    expect(MAX_REFINEMENT).toBe(15);
    expect(REFINE_CHANCE).toHaveLength(MAX_REFINEMENT);
    for (let i = 1; i < REFINE_CHANCE.length; i++) expect(REFINE_CHANCE[i]).toBeLessThan(REFINE_CHANCE[i - 1]);
    expect(refineCost(DEEP_REFINEMENT).refiningStones).toBe((DEEP_REFINEMENT + 1) * 2);
    expect(refineCost(DEEP_REFINEMENT - 1).refiningStones).toBe(DEEP_REFINEMENT);
  });
});

describe('a shadow in seclusion', () => {
  it('gathers before Body Integration only while the door is sealed, at half an avatar’s pace', () => {
    const g = game();
    const s = g.state;
    s.player.realm = 2;
    const herb = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.level === 1 && !a.inputs.length)!;
    expect(avatarBlocker(s, herb.id)).toMatch(/seclusion/);
    expect(avatarSpeed(s)).toBe(0);
    s.seclusion.termId = 'short';
    expect(avatarBlocker(s, herb.id)).toBeNull();
    expect(avatarSpeed(s)).toBe(SHADOW_SPEED);
    g.setAvatarWork(herb.id);
    const before = s.skills.herbGathering.xp;
    tickAvatar(g, 600);
    expect(s.skills.herbGathering.xp).toBeGreaterThan(before);
    // The door opens, and it rests until the next term.
    s.seclusion.termId = null;
    const after = s.skills.herbGathering.xp;
    tickAvatar(g, 600);
    expect(s.skills.herbGathering.xp).toBe(after);
    s.player.realm = AVATAR_REALM;
    expect(avatarSpeed(s)).toBeGreaterThan(SHADOW_SPEED);
  });
});

describe('the Heavenly Ranking by realm', () => {
  it('puts every realm in one tier', () => {
    for (let r = 0; r <= RANKING_TIERS[RANKING_TIERS.length - 1].max; r++) expect(RANKING_TIERS.filter((t) => r >= t.min && r <= t.max)).toHaveLength(1);
  });

  it('lets you duel only among your own realms', () => {
    const g = game();
    const s = g.state;
    s.online.ranked = true;
    s.player.realm = 2;
    const them = { user_id: 'b', slot: 0, realm: 12, build: null } as unknown as RankingEntry;
    expect(challengeBlocker(s, them, { userId: 'a', slot: 0 }, 0)).toMatch(new RegExp(`${rankingTierOf(12).name} realms`));
  });
});

describe('a secret realm’s seal', () => {
  it('exists for every realm on the clock', () => {
    for (const r of SECRET_REALMS) expect(ITEMS[sealItemId(r.id)], r.id).toBeDefined();
  });

  it('opens a realm you have outgrown, once a day, at any hour', () => {
    const g = game();
    const s = g.state;
    const first = SECRET_REALMS[0];
    s.player.realm = first.maxRealm + 3;
    s.player.hp = 1e12;
    const now = new Date(2026, 10, 1, 15).getTime();
    expect(sealBlocker(g, first, now)).toMatch(/no seal/);
    addItem(s, sealItemId(first.id), 1);
    expect(sealBlocker(g, first, now)).toBeNull();
    expect(enterWithSeal(g, first.id, now)).toBe(true);
    expect(s.secretRealms.run?.realmId).toBe(first.id);
    s.secretRealms.run = null;
    expect(sealBlocker(g, first, now + 3_600_000)).toMatch(/once today/);
    expect(sealBlocker(g, first, now + 24 * 3_600_000)).toBeNull();
  });

  it('turns up in a dungeon chest only for a realm you have reached and lack', () => {
    const g = game();
    const s = g.state;
    s.player.realm = 1;
    let found = 0;
    for (let i = 0; i < 3000; i++) rollRealmSeal(g);
    for (const r of SECRET_REALMS) {
      const held = s.bank[sealItemId(r.id)] ?? 0;
      expect(held).toBeLessThanOrEqual(1);
      if (held) {
        found++;
        expect(r.minRealm).toBeLessThanOrEqual(1);
      }
    }
    expect(found).toBeGreaterThan(0);
  });
});
