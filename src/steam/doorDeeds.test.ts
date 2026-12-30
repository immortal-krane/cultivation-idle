import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENTS } from '../data/achievements';
import { REGIONS } from '../data/combat';
import { OPPORTUNITIES, OPPORTUNITY_BY_ID } from '../data/opportunities';
import { upgradeRaw } from '../engine/save';
import type { GameState, MissionState, QueueJob } from '../engine/state';
import { choiceCost } from '../engine/systems/opportunities';
import { dailyTaskProgress } from '../engine/systems/time';
import * as steam from './engine';
import type { Came, Page } from './page';

// What they have begun, pressed as the client presses it.

const NOW = Date.parse('2026-12-24T10:00:00Z');
const answer = (button: string) => JSON.parse(steam.answer('self', 'deeds', button)) as Came;
const home = () => (JSON.parse(steam.speak('self', 'deeds')) as Came).page!;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
function open(change: (s: GameState) => void = () => {}, pages = ['overview', 'opportunities', 'sect', 'achievements']) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 1;
  s.player.stage = 7;
  s.player.hp = 1e9;
  s.spiritStones = 5000;
  s.action = null;
  s.tutorial.announced = [...s.tutorial.announced, ...pages];
  change(s);
  reopen(s);
}
const button = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page?.buttons.map((x) => x.id).join(', ')}`);
  return b;
};
const has = (page: Page | null, start: string) => !!page?.buttons.some((x) => x.id.startsWith(start));
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
/** All that these presses may change. */
const held = () => {
  const s = state();
  return { action: s.action, queue: s.activityQueue, stones: s.spiritStones, bank: s.bank, wilds: s.wilds, sect: s.sect, inbox: s.opportunities.inbox, daily: s.daily, goals: s.goals, idle: s.idleActivity, legacy: s.legacy };
};

const timed = (activity: 'meditate' | 'temper', sec: number): QueueJob => ({ kind: 'timed', activity, sec, spent: 0 });
const fight = (qty: number, monsterId: string): QueueJob => ({ kind: 'fight', regionId: 'azureFoothills', monsterId, qty, done: 2 });
const beast = () => REGIONS.find((r) => r.id === 'azureFoothills')!.monsters[0];
const mission = (uid: number, more: Partial<MissionState> = {}): MissionState => ({ uid, type: 'hunt', target: beast(), qty: 5, base: 0, stat: `kill_${beast()}`, contribution: 40, stones: 30, ...more });

/** An opportunity found an hour ago. */
const found = (uid: number, id: string) => ({ uid, id, foundAt: NOW - 3_600_000, realm: 1 });
/** One anybody can meet, with an answer that costs stones and nothing else. */
const costly = OPPORTUNITIES.find((o) => o.sources.length && !o.path && !o.echo && !/\{/.test(o.title + o.text) && o.choices.some((c) => choiceCost(c, 1).stones > 0 && !choiceCost(c, 1).items.length))!;
const paid = costly.choices.find((c) => choiceCost(c, 1).stones > 0 && !choiceCost(c, 1).items.length)!;

describe('what they have begun in the Steam world', () => {
  beforeEach( () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });
  afterEach(() => vi.useRealTimers());

  it('says when it opens, and offers nothing before', () => {
    open((s) => {
      s.player.realm = 0;
      s.player.stage = 0;
    }, []);
    const page = home();
    expect(page.buttons).toEqual([]);
    expect(page.notes).toHaveLength(1);
    const before = held();
    for (const id of ['sit', 'stop', 'run', 'claim', 'idle:meditate', 'queue:0']) expect(answer(id).page!.buttons).toEqual([]);
    expect(held()).toEqual(before);
  });

  it('shows only what is begun or waiting, and sits them down when they are idle', () => {
    open((s) => {
      s.daily.tasks = [];
    });
    expect(home().buttons.map((b) => b.id)).toEqual(['sit', 'queue:0', 'next', 'marks']);
    expect(home().text[0]).toContain('Idle');
    answer('sit');
    expect(state().action).toEqual({ type: 'meditate' });
    expect(home().text[0]).toMatch(/^Meditating, [\d.]+ qi a second\./);
    expect(has(home(), 'sit')).toBe(false);
    answer(button(answer('queue:0').page, 'stop').id);
    expect(state().action).toBeNull();
    const before = held();
    answer('stop');
    expect(held()).toEqual(before);
  });

  it('moves a job in the queue by its place, and only while it still stands there', () => {
    open((s) => {
      s.activityQueue = [timed('meditate', 3600), fight(5, beast()), fight(9, beast())];
    });
    const page = answer('queue:0').page!;
    expect(page.sub).toBe('3 jobs queued');
    const job = answer(button(page, 'job:2:').id).page!;
    const first = button(job, 'first:').id;
    answer(first);
    expect(state().activityQueue.map((j) => ('qty' in j ? j.qty : 0))).toEqual([9, 0, 5]);
    let before = held();
    answer(first);
    expect(held()).toEqual(before);
    answer(button(answer(button(answer('queue:0').page, 'job:0:').id).page, 'later:').id);
    expect(state().activityQueue.map((j) => ('qty' in j ? j.qty : 0))).toEqual([0, 9, 5]);
    answer(button(answer(button(answer('queue:0').page, 'job:2:').id).page, 'sooner:').id);
    expect(state().activityQueue.map((j) => ('qty' in j ? j.qty : 0))).toEqual([0, 5, 9]);
    expect(kept().activityQueue).toHaveLength(3);
    before = held();
    for (const id of ['first:NaN', 'sooner:0:3:', 'later:2:3:timed', 'out:', 'out:-1:3:x', 'out:7:3:x', 'job:1e3']) expect(answer(id).page!.title).toBe('What you do, and what comes after');
    expect(held()).toEqual(before);
  });

  it('asks before a job is taken off, and one press takes one of two alike', () => {
    open((s) => {
      s.activityQueue = [fight(5, beast()), fight(5, beast())];
    });
    const ask = answer(button(answer(button(answer('queue:0').page, 'job:0:').id).page, 'ask:').id).page!;
    expect(ask.notes.join(' ')).toContain('2 / 5 kills');
    expect(state().activityQueue).toHaveLength(2);
    const out = button(ask, 'out:').id;
    answer(out);
    answer(out);
    expect(state().activityQueue).toHaveLength(1);
  });

  it('carries on with a paused queue, and pauses it', () => {
    open((s) => {
      s.activityQueue = [timed('meditate', 3600)];
    });
    expect(button(home(), 'queue').under).toBe('Paused: 1 job');
    let page = answer('queue:0').page!;
    expect(has(page, 'pause')).toBe(false);
    page = answer(button(page, 'run').id).page!;
    expect(state().action).toMatchObject({ type: 'meditate', queued: true });
    expect(page.text.join(' ')).toMatch(/It is done in about 1 h, then: meditate/);
    const before = held();
    answer('run');
    expect(held()).toEqual(before);
    answer(button(page, 'pause').id);
    expect(state().action).toEqual({ type: 'meditate' });
    expect(state().activityQueue).toHaveLength(1);
  });

  it('chooses what they turn to when nothing is queued, among what is open', () => {
    open((s) => {
      s.player.stage = 1;
    }, ['overview']);
    expect(has(answer('queue:0').page, 'rest')).toBe(false);
    answer('idle:temper');
    answer('idle:toString');
    expect(state().idleActivity ?? 'meditate').toBe('meditate');
    open(() => {}, ['overview', 'physique']);
    answer(button(answer(button(answer('queue:0').page, 'rest').id).page, 'idle:temper').id);
    expect(state().idleActivity).toBe('temper');
    expect(kept().idleActivity).toBe('temper');
  });

  it('answers an opportunity for its price, once', () => {
    const cost = choiceCost(paid, 1).stones;
    open((s) => {
      s.opportunities.inbox = [found(1, costly.id)];
      s.spiritStones = 0;
    });
    let before = held();
    const poor = button(answer(button(answer('letters').page, 'letter:1').id).page, `choose:1:${paid.id}`);
    expect(poor.can).toBe(false);
    answer(poor.id);
    answer('choose:1:nonsense');
    expect(held()).toEqual(before);
    open((s) => {
      s.opportunities.inbox = [found(1, costly.id)];
      s.spiritStones = cost;
      s.stats.opportunitiesFound = 1;
    });
    expect(button(home(), 'letters').label).toBe('Opportunities (1)');
    const row = button(answer('letter:1').page, `choose:1:${paid.id}`);
    expect(row.under).toContain('Cost:');
    const came = answer(row.id);
    expect(came.toast).toMatch(/^<b>.+<\/b>\n/);
    expect(state().opportunities.inbox).toEqual([]);
    expect(state().opportunities.record[costly.id].chose[paid.id]).toBe(1);
    before = held();
    answer(row.id);
    expect(held()).toEqual(before);
    expect(kept().opportunities.record[costly.id].chose[paid.id]).toBe(1);
  });

  it('asks before an opportunity is let pass', () => {
    open((s) => {
      s.opportunities.inbox = [found(1, costly.id), found(2, costly.id)];
    });
    const ask = answer(button(answer('letter:1').page, 'pass:').id).page!;
    expect(state().opportunities.inbox).toHaveLength(2);
    answer(button(ask, 'let:').id);
    answer('let:1');
    expect(state().opportunities.inbox.map((o) => o.uid)).toEqual([2]);
    expect(state().spiritStones).toBe(5000);
  });

  it('says where each request is finished, and finishes none here', () => {
    open((s) => {
      const common = { townId: 'cloudrest', regionId: 'azureFoothills', since: 0, pay: 120 };
      s.wilds.requests = [
        { id: 'a', kind: 'deliver', target: 'spirit_grass', qty: 3, text: 'An apothecary wants grass.', ...common },
        { id: 'b', kind: 'cull', target: beast(), qty: 4, text: 'A farmer wants them gone.', ...common },
      ];
      s.bank = { spirit_grass: 3 };
      s.renown.hero = { regionId: 'willowmere', monsterId: beast(), qty: 6, since: 0 };
    });
    expect(button(home(), 'asked')).toMatchObject({ label: 'What you were asked to do (3)', under: '1 ready to be handed in' });
    const page = answer('asked').page!;
    expect(page.text).toHaveLength(3);
    expect(page.text[0]).toContain('Bring it to a guard in Cloudrest Town.');
    expect(page.text[1]).toContain('0 of 4');
    expect(page.buttons.map((b) => b.id)).toEqual(['home']);
  });

  it('points to where a rumour leads, and asks before one is let go', () => {
    open((s) => {
      s.wilds.rumours = [{ id: 7, kind: 'cache', regionId: 'willowmere', truth: true, day: 0 } as never, { id: 8, kind: 'cache', regionId: 'redDust', truth: false, day: 0 } as never];
    });
    const page = answer('rumours').page!;
    expect(page.text).toHaveLength(2);
    expect(page.text[0]).toContain('Go to ');
    const ask = answer(button(page, 'forget:7').id).page!;
    expect(state().wilds.rumours).toHaveLength(2);
    answer(button(ask, 'lose:7').id);
    answer('lose:7');
    answer('lose:NaN');
    expect(state().wilds.rumours.map((r) => r.id)).toEqual([8]);
    expect(kept().wilds.rumours).toHaveLength(1);
  });

  it('puts a sect mission on the queue once a press, and leaves the claiming to an elder', () => {
    open((s) => {
      s.sect.id = 'azureCloud';
      s.sect.missions = [mission(1), mission(2, { base: 0, qty: 1 }), mission(3, { perilous: true })];
      s.stats[`kill_${beast()}`] = 1;
      s.daily.tasks = [];
    });
    expect(button(home(), 'missions').under).toBe('1 done, to be claimed from an elder');
    const all = answer('missions').page!;
    expect(all.buttons.map((b) => b.id)).toEqual(['mission:1', 'mission:2', 'home']);
    expect(all.text[0]).toMatch(/an elder of the Azure Cloud Sword Sect in .+\./);
    const done = answer('mission:2').page!;
    expect(done.text[0]).toContain('Claim it from an elder');
    expect(has(done, 'enqueue')).toBe(false);
    const put = button(answer('mission:1').page, 'enqueue:1').id;
    expect(answer(put).toast).toBe('Queued 4 kills.');
    answer(put);
    answer('enqueue:3:1');
    answer('enqueue:99:1');
    expect(state().activityQueue).toMatchObject([{ kind: 'fight', monsterId: beast(), qty: 4 }]);
    expect(state()).toMatchObject({ spiritStones: 5000, sect: { contribution: 0 } });
    expect(state().sect.missions).toHaveLength(3);
  });

  it('claims the day’s tasks that are done, once', () => {
    open((s) => {
      s.daily.tasks = [{ id: 'kills', target: 1, base: 0, claimed: false } as never, { id: 'cycles', target: 9999, base: 0, claimed: false } as never];
      s.stats.kills = 1;
      s.stats.cycles = 0;
    });
    expect(dailyTaskProgress(state(), 0).done).toBe(true);
    expect(button(home(), 'daily').under).toBe('1 done, to be claimed');
    const came = answer(button(answer('daily').page, 'claim').id);
    expect(came.toast).toContain('Claimed 1 daily task');
    expect(state().spiritStones).toBeGreaterThan(5000);
    expect(has(came.page, 'claim')).toBe(false);
    const before = held();
    answer('claim');
    expect(held()).toEqual(before);
    expect(kept().daily.tasks.map((t) => t.claimed)).toEqual([true, false]);
  });

  it('counts a goal, says where it is found, and lets it go', () => {
    open((s) => {
      s.goals = [{ itemId: 'spirit_grass', qty: 50 }, { itemId: 'dew_lotus', qty: 1 }];
      s.bank = { spirit_grass: 8, dew_lotus: 2 };
    });
    const page = answer('next').page!;
    expect(button(page, 'goal:spirit_grass').under).toBe('You hold 8');
    expect(button(page, 'goal:dew_lotus').under).toBe('Reached');
    const goal = answer('goal:spirit_grass').page!;
    expect(goal.sub).toBe('8 of 50');
    answer(button(goal, 'untrack:').id);
    answer('untrack:spirit_grass');
    answer('untrack:__proto__');
    expect(state().goals).toEqual([{ itemId: 'dew_lotus', qty: 1 }]);
    expect(state().bank.spirit_grass).toBe(8);
  });

  it('lists every achievement, and says nothing of them before that page is open', () => {
    open(() => {}, ['overview']);
    expect(has(home(), 'marks')).toBe(false);
    expect(answer('kind:combat:0').page!.title).toBe('What you have begun');
    open();
    const seen: string[] = [];
    for (const c of ACHIEVEMENT_CATEGORIES) {
      for (let n = 0; ; n++) {
        const page = answer(`kind:${c.id}:${n}`).page!;
        seen.push(...page.text);
        if (!page.buttons.some((b) => b.label.startsWith('More'))) break;
      }
    }
    expect(seen).toHaveLength(ACHIEVEMENTS.length);
    expect(new Set(seen).size).toBe(ACHIEVEMENTS.length);
  });

  it('takes any made-up button for a page, and changes nothing', () => {
    open((s) => {
      s.activityQueue = [fight(5, beast())];
    });
    const before = held();
    for (const id of ['', 'nonsense', 'queue:NaN', 'queue:-1', 'queue:99999', 'kind:none:0', 'kind:combat:999', 'goal:', 'goal:constructor', 'letter:', 'let:1', 'choose:1', 'mission:NaN', 'enqueue:NaN:NaN', 'forget:x', 'lose:', 'idle:', 'pause', 'claim', 'constructor']) {
      expect(answer(id).page?.title, id).toBeTruthy();
    }
    expect(held()).toEqual(before);
  });

  it('fits every page on the screen and says everything in letters', () => {
    const pages: Page[] = [];
    const walk = () => {
      const seen = new Set<string>();
      const queue = [...home().buttons];
      pages.push(home());
      while (queue.length) {
        const b = queue.shift()!;
        if (seen.has(b.id) || /^(sit|stop|pause|run|claim|idle|first|sooner|later|out|choose|let|enqueue|lose|untrack)\b/.test(b.id)) continue;
        seen.add(b.id);
        const page = answer(b.id).page!;
        pages.push(page);
        queue.push(...page.buttons);
      }
      return seen.size;
    };
    open();
    expect(walk()).toBeGreaterThan(20);
    // Everything at once, a full queue, and every opportunity there is, five at a time.
    const every = OPPORTUNITIES.filter((o) => !o.echo && OPPORTUNITY_BY_ID[o.id]);
    for (let i = 0; i < every.length; i += 5) {
      open((s) => {
        s.activityQueue = Array.from({ length: 20 }, (_, n) => (n % 2 ? fight(n + 1, beast()) : timed('temper', n * 600)));
        s.activityQueue[3].waiting = 'Recover first';
        s.opportunities.inbox = every.slice(i, i + 5).map((o, n) => ({ ...found(n + 1, o.id), rivalId: 'moQingyu', companionId: 'moQingyu', fill: { line: 'Wei', disciple: 'An', deed: 'a kindness', life: 'first', name: 'An' } }));
        s.goals = [{ itemId: 'spirit_grass', qty: 50 }, { itemId: 'dew_lotus', qty: 1 }];
        s.sect.id = 'azureCloud';
        s.sect.missions = [mission(1), mission(2, { qty: 1 })];
        s.wilds.rumours = [{ id: 7, kind: 'cache', regionId: 'willowmere', truth: true, day: 0 } as never];
        s.wilds.requests = [{ id: 'b', kind: 'cull', target: beast(), qty: 4, text: 'A farmer wants them gone.', townId: 'cloudrest', regionId: 'azureFoothills', since: 0, pay: 120 }];
        s.invasion.active = { kind: 'beasts', townId: 'cloudrest', regionId: 'azureFoothills', force: [beast()], startedAt: NOW, endsAt: NOW + 3_600_000 };
      }, ['overview', 'opportunities', 'sect', 'achievements', 'physique', 'soul', 'combat']);
      expect(walk()).toBeGreaterThan(60);
    }
    for (const p of pages) {
      expect(p.title).not.toBe('');
      expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
      expect(p.text.length, p.title).toBeLessThanOrEqual(8);
      expect(new Set(p.buttons.map((b) => b.id)).size, p.title).toBe(p.buttons.length);
      expect(words(p)).not.toMatch(/undefined|NaN|\[object|\p{Extended_Pictographic}|—/u);
    }
  }, 240_000);
});
