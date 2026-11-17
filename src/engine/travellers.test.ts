import { describe, expect, it } from 'vitest';
import { STORY_BEAT_BY_ID } from '../data/story';
import { DAY_REAL_SEC } from '../data/time';
import { BONDS, TALK_EVERY_DAYS, TRAVELLERS, TRAVELLER_BY_ID } from '../data/travellers';
import { Game } from './game';
import { collectSources } from './modifiers';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { bonds, tickTravellers, travellerStatus, travelling } from './systems/travellers';

// Roadmap stage 45, release 2: people from the story travel with you for a stretch, and your story
// choices stand in your life as bonds and debts.

function newGame(): Game {
  const game = new Game(createInitialState(8, 0), 'test');
  game.createCharacter({ name: 'Lin Mo', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  return game;
}

const logged = (g: Game, text: string) => g.state.log.some((l) => l.text.includes(text));

describe('travellers from the story', () => {
  it('every traveller and bond points at real beats and choices, and helps only a little', () => {
    const real = (beat: string, choices: string[]) => {
      const b = STORY_BEAT_BY_ID[beat];
      expect(b, beat).toBeTruthy();
      expect(b.choices?.map((c) => c.id), beat).toEqual(expect.arrayContaining(choices));
    };
    for (const t of TRAVELLERS) {
      for (const id of t.joinAfter) expect(STORY_BEAT_BY_ID[id], `${t.id} joins after ${id}`).toBeTruthy();
      for (const c of [...(t.if ?? []), ...(t.leaveIf ?? [])]) real(c.beat, c.choice);
      expect(t.talk.length, t.id).toBeGreaterThanOrEqual(3);
      for (const m of t.modifiers) expect(Math.abs(m.value), `${t.id} is company, not a stat source`).toBeLessThanOrEqual(5);
    }
    for (const b of BONDS) {
      real(b.beat, [b.choice]);
      if (b.until) expect(STORY_BEAT_BY_ID[b.until], b.until).toBeTruthy();
    }
  });

  it('Gu Yan joins once you have met him, helps while he travels, and goes his own way at Nascent Soul', () => {
    const g = newGame();
    const s = g.state;
    s.story.seen.push('a1_rivals');
    s.player.realm = 1;
    tickTravellers(g);
    expect(s.story.company).toEqual(['guYan']);
    expect(logged(g, 'Gu Yan starts turning up')).toBe(true);
    expect(collectSources(s).some((x) => x.source === 'Gu Yan, travelling with you')).toBe(true);
    s.player.realm = 4;
    tickTravellers(g);
    expect(s.story.company).toEqual([]);
    expect(logged(g, 'Gu Yan bows at the crossroads')).toBe(true);
    expect(travellerStatus(s, TRAVELLER_BY_ID.guYan)).toBe('gone');
    expect(collectSources(s).some((x) => x.source === 'Gu Yan, travelling with you')).toBe(false);
  });

  it('the Pill Fox stands with you only if you kept the rings, and a debt sends her away', () => {
    const g = newGame();
    const s = g.state;
    s.player.realm = 3;
    s.story.seen.push('a1_who_to_tell', 'a1_pill_fox');
    s.story.choices.a1_who_to_tell = 'tell';
    tickTravellers(g);
    expect(travelling(s).map((t) => t.id)).not.toContain('moQingyu');
    s.story.choices.a1_who_to_tell = 'keep';
    tickTravellers(g);
    expect(s.story.company).toContain('moQingyu');
    s.player.realm = 5;
    s.story.seen.push('a2_fox_price');
    s.story.choices.a2_fox_price = 'owe';
    tickTravellers(g);
    expect(s.story.company).not.toContain('moQingyu');
    expect(logged(g, 'Mo Qingyu takes your promise of a favour')).toBe(true);
    expect(travellerStatus(s, TRAVELLER_BY_ID.moQingyu)).toBe('sent');
  });

  it('parting ways is for the rest of the life', () => {
    const g = newGame();
    const s = g.state;
    s.story.seen.push('a1_rivals');
    s.player.realm = 1;
    tickTravellers(g);
    g.partWays('guYan');
    tickTravellers(g);
    expect(travelling(s)).toEqual([]);
    expect(s.story.company).toEqual([]);
    expect(travellerStatus(s, TRAVELLER_BY_ID.guYan)).toBe('parted');
  });

  it('a traveller speaks now and then, never on the day they join', () => {
    const g = newGame();
    const s = g.state;
    s.story.seen.push('a1_rivals');
    s.player.realm = 1;
    tickTravellers(g);
    expect(s.story.talks).toBe(0);
    s.time.worldSec += (TALK_EVERY_DAYS - 1) * DAY_REAL_SEC;
    tickTravellers(g);
    expect(s.story.talks).toBe(0);
    s.time.worldSec += DAY_REAL_SEC;
    tickTravellers(g);
    expect(s.story.talks).toBe(1);
    expect(logged(g, TRAVELLER_BY_ID.guYan.talk[0])).toBe(true);
  });

  it('a debt reads as owed until it is called in', () => {
    const g = newGame();
    const s = g.state;
    s.story.seen.push('a2_fox_price');
    s.story.choices.a2_fox_price = 'owe';
    expect(bonds(s).map((b) => b.text)).toContain('You owe Mo Qingyu a favour. She has not said what it is yet.');
    s.story.seen.push('a3_fox_favour');
    expect(bonds(s).find((b) => b.def.kind === 'debt')?.text).toMatch(/sealed letter/);
  });

  it('an older save loads with nobody travelling yet', () => {
    const raw = JSON.parse(JSON.stringify(newGame().state));
    raw.version = 120;
    for (const k of ['company', 'parted', 'talks', 'talkDay']) delete raw.story[k];
    const up = upgradeRaw(raw);
    expect(up.story.company).toEqual([]);
    expect(up.story.parted).toEqual([]);
    expect(up.story.talks).toBe(0);
  });
});
