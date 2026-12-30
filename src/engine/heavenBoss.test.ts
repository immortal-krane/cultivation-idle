import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { CALAMITY_FORMS, CALAMITY_STRIKE_MAX, calamityReward } from '../data/heavenBoss';
import { daoFruitFor } from '../data/daos';
import { hallRewardUnit } from '../data/sectHalls';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { itemCount } from './systems/inventory';
import { calamityBlocker, calamityFoe } from './systems/heavenBoss';
import { bossForRealm } from './systems/worldBoss';

// Roadmap stage 44, release 3: Heaven's Calamity, fought by every player together (supabase/migrations/021_heaven_calamity.sql).

const midGame = () => {
  const g = new Game(upgradeRaw(JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'))), 'test');
  g.save = () => {};
  g.saveNow = () => true;
  return g;
};

describe("Heaven's Calamity", () => {
  it('meets each cultivator as the world boss of their own realm, in the week\'s form', () => {
    for (const f of CALAMITY_FORMS) {
      const foe = calamityFoe(7, f.id);
      expect(foe.hp).toBe(bossForRealm(7).hp);
      expect(foe.habit).toBe(f.habit);
      expect(foe.name).toBe(f.name);
    }
  });

  it('is closed to a mortal, and to a cultivator below half vitality', () => {
    const g = new Game(createInitialState(2, 0), 'test');
    g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    expect(calamityBlocker(g)).toMatch(/Qi Refining/);
    const m = midGame();
    m.state.player.hp = playerStats(m.state, m.mods()).maxHp * 0.4;
    expect(calamityBlocker(m)).toMatch(/half/);
    expect(m.strikeCalamity('stormSerpent')).toBeNull();
  });

  it('counts a geared cultivator\'s strike at a few points, well under the cap, and costs vitality', () => {
    const points: number[] = [];
    for (let i = 0; i < 6; i++) {
      const g = midGame();
      g.state.rng.seed += i;
      g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
      const before = g.state.player.hp;
      const r = g.strikeCalamity(CALAMITY_FORMS[i].id)!;
      expect(r).not.toBeNull();
      expect(g.state.player.hp).toBeLessThanOrEqual(before);
      points.push(r.points);
    }
    const mean = points.reduce((a, b) => a + b, 0) / points.length;
    expect(mean).toBeGreaterThan(0.5);
    expect(mean).toBeLessThan(CALAMITY_STRIKE_MAX);
  });

  it('pays by points and realm, twice over with a Dao Fruit when it fell, and only once', () => {
    expect(calamityReward(5, 10, false).stones).toBe(Math.round(hallRewardUnit(5) * 15));
    expect(calamityReward(5, 999, false).stones).toBe(calamityReward(5, 30, false).stones);
    expect(calamityReward(5, 10, true)).toEqual({ stones: Math.round(hallRewardUnit(5) * 30), itemId: daoFruitFor(5) });
    const g = midGame();
    const fruit = daoFruitFor(g.state.player.realm);
    const had = itemCount(g.state, fruit);
    const before = g.state.spiritStones;
    const r = { id: 77, kind: 'calamity' as const, gift_kind: null, gift_line: null, from_name: null, outcome: 'won' as const, week: '2026-47', form: 'thousandArms' as const, points: 12, at: '' };
    g.payReceipts([r]);
    g.payReceipts([r]);
    expect(g.state.spiritStones - before).toBe(calamityReward(g.state.player.realm, 12, true).stones);
    expect(itemCount(g.state, fruit)).toBe(had + 1);
  });
});

describe('migration 040: the Calamity lasts the week', () => {
  const SQL = readFileSync('supabase/migrations/040_calamity_lasts_the_week.sql', 'utf8');
  const fn = (name: string) => SQL.slice(SQL.indexOf(`function public.${name}(`), SQL.indexOf('$$;', SQL.indexOf(`function public.${name}(`)));

  it('a fallen Calamity is still struck, and stays fallen', () => {
    expect(fn('strike_calamity')).not.toContain('already fallen');
    expect(fn('strike_calamity')).toContain('when fallen_at is not null then fallen_at');
  });

  it('still names a striker only from their own cultivator on the ranking (030)', () => {
    expect(fn('strike_calamity')).toMatch(/where c\.user_id = me and not c\.hidden and not exists \(select 1 from public\.ranking_blocked b where b\.user_id = me\)/);
    expect(fn('strike_calamity')).not.toMatch(/trim\(as_name\)/);
  });

  it('the next pool follows everything dealt in the week, a quarter more after a fall', () => {
    expect(fn('calamity_week')).toContain('greatest(600, could * 1.25)');
    expect(fn('calamity_week')).toContain('greatest(300, could * 1.1)');
  });

  it('a share is claimed only from a week that is over', () => {
    expect(fn('claim_calamity_share')).not.toContain('this_week');
    expect(fn('calamity_standing')).toContain("'my_claimed'");
  });
});
