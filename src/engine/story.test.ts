import { describe, expect, it } from 'vitest';
import { ORIGINS, STORY_BEAT_BY_ID, STORY_BEATS, type OriginId } from '../data/story';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState } from './state';
import { currentBeat, seenBeats, tickStory } from './systems/story';

// The story (data/story.ts): the prologue, six origins and Act I.

function newGame(origin?: OriginId): Game {
  const game = new Game(createInitialState(8, 0), 'test');
  game.createCharacter({ name: 'Lin Mo', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  if (origin) game.state.story.origin = origin;
  return game;
}

/** Read everything on screen, choosing the first option of any choice. */
function readAll(game: Game): string[] {
  const read: string[] = [];
  for (let i = 0; i < 50; i++) {
    tickStory(game);
    const b = currentBeat(game.state);
    if (!b) break;
    read.push(b.id);
    if (b.choices?.length && !game.state.story.choices[b.id]) game.chooseStory(b.choices[0].id);
    game.dismissStoryBeat();
  }
  return read;
}

describe('the story', () => {
  it('every origin is a thread of five, and every beat it points to exists', () => {
    for (const o of ORIGINS) expect(STORY_BEATS.filter((b) => b.origin === o.id), o.name).toHaveLength(5);
    for (const b of STORY_BEATS) {
      expect(b.lines.length, b.id).toBeGreaterThan(0);
      for (const a of b.after ?? []) expect(STORY_BEAT_BY_ID[a], `${b.id} waits for ${a}`).toBeTruthy();
      for (const l of b.lines) expect(l.text.replace(/\{name\}|\{sect\}/g, ''), b.id).not.toMatch(/[{}]/);
    }
  });

  it('a new cultivator draws an origin and opens with the prologue, then their own opening', () => {
    const game = newGame('debt');
    expect(readAll(game)).toEqual(['p0', 'debt_1', 'a1_body']);
  });

  it('a new realm tells its chapter before the origin’s beat for it', () => {
    const game = newGame('burnedVillage');
    readAll(game);
    game.state.player.realm = 1;
    expect(readAll(game)).toEqual(['a1_qi_refining', 'burnedVillage_2']);
  });

  it('a choice waits to be made, does what it says, and stays until its result is read', () => {
    const game = newGame('burnedVillage');
    readAll(game);
    game.state.player.realm = 1;
    readAll(game);
    game.state.map.visited.push('blackwindMarsh');
    readAll(game);
    game.state.player.realm = 2;
    tickStory(game);
    while (currentBeat(game.state)?.id !== 'burnedVillage_4') game.dismissStoryBeat();
    game.dismissStoryBeat();
    expect(currentBeat(game.state)?.id).toBe('burnedVillage_4');
    // Mercy is worth +10 karma, but heaven counts no higher than 100.
    game.state.player.karma = 95;
    expect(game.chooseStory('spare')).toBe(true);
    expect(game.state.player.karma).toBe(100);
    expect(currentBeat(game.state)?.id).toBe('burnedVillage_4');
    game.dismissStoryBeat();
    expect(game.state.story.choices.burnedVillage_4).toBe('spare');
  });

  it('a choice that costs stones cannot be made without them', () => {
    const game = newGame('debt');
    readAll(game);
    game.state.player.realm = 1;
    readAll(game);
    game.state.auction.lotsWon = 1;
    readAll(game);
    game.state.player.realm = 2;
    game.state.spiritStones = 10;
    for (let i = 0; i < 10 && currentBeat(game.state)?.id !== 'debt_4'; i++) {
      tickStory(game);
      if (currentBeat(game.state)?.id !== 'debt_4') game.dismissStoryBeat();
    }
    expect(game.chooseStory('buyOne')).toBe(false);
    expect(game.chooseStory('wait')).toBe(true);
  });

  it('the Core Formation chapter waits for the origin’s ending', () => {
    const game = newGame('prophecy');
    game.state.player.realm = 3;
    game.state.stats.opportunitiesResolved = 1;
    const read = readAll(game);
    expect(read.indexOf('prophecy_5')).toBeGreaterThan(-1);
    expect(read.indexOf('a1_core')).toBeGreaterThan(read.indexOf('prophecy_5'));
  });

  it('a save from before the story gets an origin, and nothing it has climbed past is thrust at it', () => {
    const game = newGame();
    game.state.player.realm = 6;
    const raw = JSON.parse(serialize(game.state));
    delete raw.story;
    raw.version = 26;
    const loaded = Game.fromState(upgradeRaw(raw), 'test', game.state.lastUpdate);
    expect(loaded.state.story.origin).toBeTruthy();
    tickStory(loaded);
    expect(currentBeat(loaded.state)).toBeNull();
    expect(seenBeats(loaded.state).map((b) => b.id)).toContain('a1_core');
  });

  it('a new life draws a new origin and starts from the prologue', () => {
    const game = newGame('stolenRoot');
    readAll(game);
    game.state.player.realm = 3;
    game.endLife();
    game.reincarnate();
    game.createCharacter({ name: 'Second', gender: 'male', root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    expect(game.state.story.seen).toEqual([]);
    expect(readAll(game)[0]).toBe('p0');
  });
});
