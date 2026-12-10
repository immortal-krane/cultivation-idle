// The Foundations audit, 8 Dec 2026: saves named before a consequential choice, and ranked entry said plainly.
import { describe, expect, it } from 'vitest';
import { realmStageName } from '../../data/realms';
import { practiceSeasonNote, rankedEntryLine } from '../auth/rankedEntry';
import { deleteQuestion, playedAgo, replaceQuestion, saveIdentity, savedStamp } from './saveIdentity';

const now = new Date(2026, 11, 10, 16, 10).getTime();
const at = new Date(2026, 11, 10, 14, 5).getTime();

describe('a save named before a choice', () => {
  it('says who, how far, which life and when last played', () => {
    expect(savedStamp(at)).toBe('10 Dec, 14:05');
    expect(playedAgo(at, now)).toBe('2h 5m ago');
    expect(playedAgo(now - 5000, now)).toBe('just now');
    expect(saveIdentity({ name: 'Lin Yuan', realm: 2, stage: 1, life: 4, at }, now)).toBe(
      `Lin Yuan · ${realmStageName(2, 1)} · life 4 · last played 2h 5m ago (10 Dec, 14:05)`,
    );
    // The account's roster does not know the life: it is left out, not guessed.
    expect(saveIdentity({ name: 'Lin Yuan', realm: 2, stage: 1, at }, now)).not.toContain('life');
  });

  it('names both sides of a replace and the way back', () => {
    const q = replaceQuestion({ name: 'New', realm: 1, stage: 0, life: 1, at }, { name: 'Old', realm: 3, stage: 2, life: 5, at }, now);
    expect(q).toContain('Put in place: New');
    expect(q).toContain('Replaced: Old');
    expect(q).toContain('kept under Earlier copies');
    expect(replaceQuestion({ name: 'New', realm: 1, stage: 0, life: 1, at }, null, now)).toContain('Nothing is there now.');
    const d = deleteQuestion({ name: 'Old', realm: 3, stage: 2, at }, now);
    expect(d).toContain('no copy is kept');
    expect(d).toContain('Save as a file');
  });
});

describe('entering ranked', () => {
  it('names the character, the mode and what it leaves alone', () => {
    const line = rankedEntryLine(' Lin Yuan ', 'Jian Cultivation', '1/9/2027');
    expect(line).toContain('Enter ranked as Lin Yuan, on Jian Cultivation');
    expect(line).toContain('fresh first life for this season');
    expect(line).toContain('untouched');
    expect(line).toContain('season board until 1/9/2027');
    expect(rankedEntryLine('', 'Jian Cultivation', 'x')).toMatch(/^Enter ranked on Jian Cultivation/);
  });

  it('keeps practice apart from the season, and says so only in one', () => {
    expect(practiceSeasonNote(true)).toContain('counts toward no board');
    expect(practiceSeasonNote(false)).toBeNull();
  });
});
