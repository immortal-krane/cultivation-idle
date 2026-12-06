import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { awayStory, worldTime, type AwayFacts } from './systems/away';

// The away summary as a passage (systems/away.ts). The one thing it must never do is say
// something that did not happen, so each sentence is checked against the facts it came from, and
// the whole thing against a real catch-up.

const facts = (over: Partial<AwayFacts> = {}): AwayFacts => ({
  seconds: 3600,
  simulatedSeconds: 3600,
  cycles: 0,
  kills: 0,
  items: {},
  spiritStones: 0,
  defeated: false,
  from: { realm: 1, stage: 2 },
  to: { realm: 1, stage: 2 },
  action: { type: 'meditate' },
  moments: [],
  ...over,
});

function novice(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({
    name: 'T', gender: 'male',
    root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] },
    physique: null, luck: 50, manual: 'basicBreathing', path: 'jian',
  });
  return g;
}

describe('the story of an absence', () => {
  it('counts the world’s days, not the clock’s', () => {
    // A world day is four real minutes: an hour away is fifteen days in the world.
    expect(worldTime(3600)).toBe('15 days');
    expect(worldTime(240)).toBe('a day');
    expect(worldTime(60)).toBe('six hours');
  });

  it('says a stage gave way only when one did', () => {
    const rose = awayStory(facts({ cycles: 40, to: { realm: 1, stage: 4 } })).join(' ');
    expect(rose).toMatch(/gave way/);
    expect(rose).toMatch(/40 cycles/);
    const stuck = awayStory(facts({ cycles: 3 })).join(' ');
    expect(stuck).toMatch(/has not yet given way/);
    expect(stuck).toMatch(/three cycles/);
  });

  it('tells a hunt as a hunt, with what it brought back', () => {
    const t = awayStory(facts({ action: { type: 'combat', regionId: 'azureFoothills', monsterId: 'greyWolf' } as AwayFacts['action'], kills: 12, items: { wolf_pelt: 9 } })).join(' ');
    expect(t).toMatch(/You hunted the Grey Foothill Wolf and brought down twelve foes, coming back with 9× Grey Wolf Pelt/);
  });

  it('mentions a defeat, and the cap on absence, only when they happened', () => {
    expect(awayStory(facts()).join(' ')).not.toMatch(/went badly|stopped counting/);
    const both = awayStory(facts({ defeated: true, seconds: 99_999, simulatedSeconds: 3600 })).join(' ');
    expect(both).toMatch(/went badly/);
    expect(both).toMatch(/stopped counting/);
  });

  it('is written by a real catch-up, from what the catch-up measured', () => {
    const g = novice();
    g.meditate();
    const start = g.state.lastUpdate;
    g.catchUp(start + 2 * 3600 * 1000);
    const story = g.offlineSummary!.story.join(' ');
    expect(story).toMatch(/^30 days passed in the world/);
    expect(story).toMatch(/turned your qi through [\d,]+ cycles/);
    expect(story).toMatch(/gave way, and you are now at /);
  });

  it('tells a real hunt from a real catch-up', () => {
    const g = novice();
    g.startCombat('azureFoothills', 'spiritRabbit');
    g.catchUp(g.state.lastUpdate + 20 * 60 * 1000);
    expect(g.offlineSummary!.story.join(' ')).toMatch(/You hunted the Spirit Rabbit and brought down [\w,]+ foes/);
  });

  it('keeps early moments of a long absence even when the log trims past 200 lines', () => {
    const g = novice();
    g.meditate();
    const run = g.startCatchUp(g.state.lastUpdate + 3600 * 1000)!;
    g.log('You broke through to a rare early insight.', 'realm');
    for (let i = 0; i < 3; i++) g.log('A tide of insight rises.', 'realm');
    for (let i = 0; i < 400; i++) g.log('Idle chatter ' + i, 'info');
    expect(g.state.log.length).toBeLessThanOrEqual(200);
    expect(g.state.log.some((e) => e.text.includes('early insight'))).toBe(false);
    while (!run.advance(Infinity));
    const story = g.offlineSummary!.story.join(' ');
    expect(story).toContain('early insight');
    expect(story).toContain('A tide of insight rises (×3)');
  });
});

describe('the away report kept until read (idle audit, Phase 3 row 1)', () => {
  it('comes back after a reload in the same tab, and not once it is read', () => {
    const kept = new Map<string, string>();
    const store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
    const was = (globalThis as { sessionStorage?: unknown }).sessionStorage;
    (globalThis as { sessionStorage?: unknown }).sessionStorage = store;
    try {
      const g = novice();
      g.meditate();
      const back = g.state.lastUpdate + 2 * 3600 * 1000;
      g.catchUp(back);
      g.settleAfterAway(back);
      expect(g.offlineSummary).not.toBeNull();
      // The tab reloads a second later: no time to catch up, but the report is still unread.
      const reloaded = new Game(g.state, 'test');
      reloaded.settleAfterAway(back + 1000);
      expect(reloaded.offlineSummary?.cycles).toBe(g.offlineSummary!.cycles);
      reloaded.dismissOfflineSummary();
      const again = new Game(g.state, 'test');
      again.settleAfterAway(back + 2000);
      expect(again.offlineSummary).toBeNull();
    } finally {
      (globalThis as { sessionStorage?: unknown }).sessionStorage = was;
    }
  });
});
