import { describe, expect, it } from 'vitest';
import { awayNoteText } from './AwayHeadline';

// The quiet line over the page after an absence (AwayNote). Past the cap it said "Back after 6d 4h of
// meditating" while the report a press away counted one day (the whole-game audit, 2026-12-07).

const DAY = 86_400;
const base = { stagesGained: 0, spiritStones: 10_200_000, work: [{ label: 'Meditating', sec: DAY }] };

describe('the line after an absence', () => {
  it('says how much of a long absence was counted', () => {
    const line = awayNoteText({ ...base, seconds: 6 * DAY + 4 * 3600, simulatedSeconds: DAY });
    expect(line).toBe('Back after 6d 4h (1d 0h counted) of meditating: +10.2M spirit stones.');
  });

  it('says nothing more when all of it counted', () => {
    const line = awayNoteText({ ...base, seconds: 3 * 3600, simulatedSeconds: 3 * 3600, work: [{ label: 'Meditating', sec: 3 * 3600 }] });
    expect(line).toBe('Back after 3h 0m of meditating: +10.2M spirit stones.');
  });
});
