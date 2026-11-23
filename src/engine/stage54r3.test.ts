import { describe, expect, it } from 'vitest';
import { DAO_IDEAS, IDEA_LEVELS, IDEA_REALMS, WHOLE_DAO } from '../data/daoIdeas';
import { ALL_DAO_ORDER } from '../data/daos';
import { newSimGame } from './balance/sim';
import { deserialize } from './save';
import { SAVE_VERSION } from './state';
import { playerStats } from './stats';
import { activeIdeas, ideaModifierSources, ideaRoom, isWhole, nextIdeaBlocker, WHOLE_BUFF_ID, wholeDaoAnswers } from './systems/daoIdeas';
import { endLife, rebirthState } from './systems/legacy';

// Stage 54, Release 3 (docs/STAGE-54-BODIES-DAOS-PLAN.md): every Dao made of five ideas.

describe('the five ideas', () => {
  it('every Dao has five, each named once', () => {
    for (const id of ALL_DAO_ORDER) {
      const ideas = DAO_IDEAS[id];
      expect(ideas, id).toHaveLength(5);
      expect(new Set(ideas.map((i) => i.name)).size, id).toBe(5);
    }
  });

  it('open by the Dao’s level and by your realm, whichever allows fewer', () => {
    const g = newSimGame(1);
    const s = g.state;
    s.daos.fire.level = IDEA_LEVELS[0] - 1;
    s.player.realm = IDEA_REALMS[4];
    expect(ideaRoom(s, 'fire')).toBe(0);
    s.daos.fire.level = 9;
    expect(ideaRoom(s, 'fire')).toBe(5);
    s.player.realm = IDEA_REALMS[0];
    expect(ideaRoom(s, 'fire')).toBe(1);
    s.player.realm = IDEA_REALMS[0] - 1;
    expect(ideaRoom(s, 'fire')).toBe(0);
    expect(nextIdeaBlocker(s, 'fire')).toMatch(/realm/i);
  });

  it('are understood in the order you choose, give their bonus, and are kept in the next life', () => {
    const g = newSimGame(2);
    const s = g.state;
    s.daos.water.level = IDEA_LEVELS[1];
    s.player.realm = IDEA_REALMS[1];
    expect(g.graspIdea('water', 3)).toBe(true);
    expect(g.graspIdea('water', 3)).toBe(false);
    expect(g.graspIdea('water', 0)).toBe(true);
    expect(g.graspIdea('water', 1)).toBe(false);
    expect(activeIdeas(s, 'water')).toEqual([3, 0]);
    const mods = ideaModifierSources(s)[0].modifiers;
    expect(mods).toContainEqual(DAO_IDEAS.water[3].modifier);
    expect(mods).toContainEqual(DAO_IDEAS.water[0].modifier);

    endLife(g, 'voluntary');
    const next = rebirthState(s)!;
    expect(next.legacy.daoIdeas.water).toEqual([3, 0]);
  });
});

describe('a whole Dao', () => {
  it('answers once a fight, below a third of your vitality, for a third of your qi', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.player.realm = IDEA_REALMS[4];
    s.daos.metal.level = 9;
    for (let i = 0; i < 5; i++) expect(g.graspIdea('metal', i)).toBe(true);
    expect(isWhole(s, 'metal')).toBe(true);
    const max = playerStats(s, g.mods()).maxHp;
    s.player.hp = max * 0.5;
    expect(wholeDaoAnswers(g, false)).toBe(false);
    s.player.hp = max * 0.2;
    s.player.qi = 300;
    expect(wholeDaoAnswers(g, true)).toBe(false);
    expect(wholeDaoAnswers(g, false)).toBe(true);
    const buff = s.buffs.find((b) => b.id === WHOLE_BUFF_ID)!;
    expect(buff.modifiers[0]).toEqual({ key: 'attackMorePct', value: WHOLE_DAO.perDaoPct });
    expect(s.player.qi).toBe(200);
  });
});

describe('save 135', () => {
  it('a 134 save loads with no ideas understood', () => {
    const raw = newSimGame(1).state as unknown as { version: number; legacy: Record<string, unknown> };
    delete raw.legacy.daoIdeas;
    raw.version = 134;
    const back = deserialize(JSON.stringify(raw));
    expect(back.version).toBe(SAVE_VERSION);
    expect(back.legacy.daoIdeas).toEqual({});
  });
});
