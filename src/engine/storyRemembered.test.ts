import { describe, expect, it } from 'vitest';
import { STORY_BEATS } from '../data/story';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { endLife } from './systems/legacy';
import { choiceRecords, currentBeat, markRead, storyLeads, tickStory, wasPassed, worldRemembers } from './systems/story';

// Roadmap stage 45, release 1: the story remembered. Scenes passed by are kept apart from scenes
// read, the journal has leads, every choice says what came of it, and each life's story is kept.

function newGame(): Game {
  const game = new Game(createInitialState(8, 0), 'test');
  game.createCharacter({ name: 'Lin Mo', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  return game;
}

/** Read everything on screen, choosing the first option of any choice. */
function readAll(game: Game): void {
  for (let i = 0; i < 50; i++) {
    tickStory(game);
    const b = currentBeat(game.state);
    if (!b) break;
    if (b.choices?.length && !game.state.story.choices[b.id]) game.chooseStory(b.choices[0].id);
    game.dismissStoryBeat();
  }
}

describe('the story remembered', () => {
  it('a scene climbed past is kept apart as passed by, until it is read', () => {
    const game = newGame();
    readAll(game);
    const s = game.state;
    s.story.seen.push('a1_core');
    s.player.realm = 5;
    tickStory(game);
    expect(s.story.seen).toContain('a2_kneel');
    expect(wasPassed(s, 'a2_kneel')).toBe(true);
    // A decision that is the player's own is held, never passed by (the story rework).
    expect(wasPassed(s, 'a1_who_to_tell')).toBe(false);
    expect(s.story.seen).not.toContain('a1_who_to_tell');
    // A scene read on screen is never counted as passed by.
    expect(wasPassed(s, 'p0')).toBe(false);
    expect(markRead(s, 'a2_kneel')).toBe(true);
    expect(wasPassed(s, 'a2_kneel')).toBe(false);
    expect(markRead(s, 'a2_kneel')).toBe(false);
  });

  it('a choice an older save had passed with no answer recorded says it was taken for them', () => {
    const game = newGame();
    const s = game.state;
    s.story.seen.push('a1_core', 'a1_who_to_tell');
    const rec = choiceRecords(s).find((r) => r.beat.id === 'a1_who_to_tell');
    expect(rec?.asked).toBe(false);
    expect(rec?.choice.id).toBe('keep');
  });

  it('the journal points to what comes next, saying who and when but never what', () => {
    const game = newGame();
    readAll(game);
    const leads = storyLeads(game.state);
    expect(leads.length).toBeGreaterThan(0);
    for (const l of leads) {
      expect(game.state.story.seen).not.toContain(l.beatId);
      expect(l.when).toMatch(/^(when|once|after|at) /);
    }
  });

  it('every choice says what came of it, and whether more is still to come', () => {
    // Every beat on a road: once the choice and the beat are told, the beat is what came of it.
    for (const b of STORY_BEATS.filter((x) => x.if?.length)) {
      const game = newGame();
      const s = game.state;
      const { beat, choice } = b.if![0];
      s.story.origin = b.origin ?? s.story.origin;
      s.story.world = b.world ?? null;
      s.story.seen.push(beat);
      s.story.choices[beat] = choice[0];
      const before = choiceRecords(s).find((r) => r.beat.id === beat);
      expect(before?.cameOf.map((x) => x.id) ?? [], b.id).not.toContain(b.id);
      s.story.seen.push(b.id);
      const after = choiceRecords(s).find((r) => r.beat.id === beat);
      expect(after?.cameOf.map((x) => x.id), b.id).toContain(b.id);
    }
  });

  it('a life keeps its story when it ends, and the next life hears of it', () => {
    const game = newGame();
    readAll(game);
    const s = game.state;
    s.player.realm = 3;
    s.story.choices.a4_ending = 'open';
    endLife(game, 'voluntary');
    const ended = s.legacy.ending!;
    expect(ended.story?.choices.a4_ending).toBe('open');
    expect(ended.story?.told).toBeGreaterThan(0);
    game.reincarnate();
    expect(game.state.legacy.pastLives.at(-1)?.story?.origin).toBe(ended.story?.origin);
    const heard = worldRemembers(game.state);
    expect(heard[0]).toContain('Lin Mo');
    expect(heard[1]).toContain('left heaven open');
    game.createCharacter({ name: 'Su Yan', gender: 'male', root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    expect(game.state.story.passed).toEqual([]);
    expect(game.state.log.some((l) => l.text.includes('In the teahouses they still tell of Lin Mo'))).toBe(true);
  });

  it('an older save loads with nothing passed by', () => {
    const raw = JSON.parse(JSON.stringify(newGame().state));
    raw.version = 119;
    delete raw.story.passed;
    expect(upgradeRaw(raw).story.passed).toEqual([]);
  });
});
