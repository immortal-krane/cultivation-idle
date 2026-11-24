import { describe, expect, it } from 'vitest';
import { SKILL_ACTIONS } from '../data/skills';
import { UNLOCKS } from '../data/unlocks';
import { createInitialState, type GameState } from '../engine/state';
import { PAGES, recentFor, searchHits, type Hit } from './quickSearchData';

const APP = import.meta.glob('../App.tsx', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

const fresh = (): GameState => createInitialState(1, 0);
const open = (s: GameState, ...keys: string[]) => void s.tutorial.announced.push(...keys);

describe('quick search pages', () => {
  it('lists every page in the unlock registry, so a new page cannot go missing', () => {
    const have = new Set(PAGES.map((p) => p.key));
    expect(UNLOCKS.filter((u) => !have.has(u.key)).map((u) => u.key)).toEqual([]);
  });

  it('lists every page the sidebar links to', () => {
    const src = Object.values(APP)[0];
    const ids = new Set([...src.matchAll(/page:\s*\{\s*id:\s*'([a-zA-Z]+)'\s*\}/g)].map((m) => m[1]).filter((id) => id !== 'skill'));
    expect(ids.size).toBeGreaterThan(20);
    const have = new Set(PAGES.map((p) => p.key));
    expect([...ids].filter((id) => !have.has(id))).toEqual([]);
  });

  it('finds the Overview once it has opened, and not before', () => {
    const s = fresh();
    expect(searchHits(s, 'overview').map((h) => h.page)).not.toContain('overview');
    open(s, 'overview');
    expect(searchHits(s, 'Overview').map((h) => h.page)).toContain('overview');
  });
});

describe('quick search recipes', () => {
  // A recipe whose realm is later than its level, on a profession whose page is open.
  const realmLocked = Object.values(SKILL_ACTIONS).find((a) => !a.lost && a.realmReq !== undefined && a.realmReq > 0 && a.level <= 20);

  it('does not offer a recipe before its realm opens', () => {
    expect(realmLocked).toBeDefined();
    const a = realmLocked!;
    const s = fresh();
    open(s, `skill:${a.skill}`);
    s.skills[a.skill].xp = 1e12;
    s.player.realm = 0;
    const named = () => searchHits(s, a.name).filter((h) => h.key === `recipe:${a.id}`);
    expect(named()).toHaveLength(0);
    s.player.realm = a.realmReq!;
    expect(named()).toHaveLength(1);
  });
});

describe('quick search recents', () => {
  it('does not show a fresh cultivator what an advanced one found', () => {
    const rich = fresh();
    open(rich, 'overview', 'combat');
    const hit = searchHits(rich, 'overview')[0];
    expect(hit).toBeDefined();
    const stored: Hit[] = [hit, { key: 'beast:nope', label: 'x', kind: 'Beast', page: 'combat' }];
    expect(recentFor(rich, stored).map((h) => h.key)).toEqual([hit.key]);
    expect(recentFor(fresh(), stored)).toEqual([]);
  });
});

describe('quick search stats', () => {
  it('finds Attack on the Bonuses tab, open on the bonus that feeds it', () => {
    const s = fresh();
    open(s, 'character');
    // Any real attack bonus will do: one from a worn weapon.
    s.equipment.weapon = 'wooden_sword';
    const hit = searchHits(s, 'attack').find((h) => h.key === 'stat:attack');
    expect(hit).toBeDefined();
    expect(hit!.page).toBe('character');
    expect(hit!.focus).toMatch(/^stat:attack(Flat|Pct|MorePct)$/);
  });

  it('sends cultivation speed to the Cultivation page breakdown and karma to the You tab', () => {
    const s = fresh();
    open(s, 'character', 'cultivation');
    expect(searchHits(s, 'cultivation speed').find((h) => h.key === 'stat:cultivationSpeed')).toMatchObject({ page: 'cultivation', focus: 'stat:cultivationSpeed' });
    expect(searchHits(s, 'karma').find((h) => h.key === 'stat:karma')).toMatchObject({ page: 'character', focus: 'stat:karma' });
  });

  it('does not offer a stat nobody has a bonus in, and recents find a stat again', () => {
    const s = fresh();
    expect(searchHits(s, 'lifesteal')).toHaveLength(0);
    const hit = searchHits(s, 'karma')[0];
    expect(recentFor(s, [hit as Hit])).toHaveLength(1);
  });
});
