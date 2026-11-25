import { describe, expect, it } from 'vitest';
import { reconcile } from '../../platform/settings';
import { craftBurstKind, cueSound, SOUND_CUES } from './soundCues';

describe('a sound of your own for each kind of event', () => {
  it('plays the kind’s own sound until another is chosen, and none when silenced', () => {
    expect(cueSound('find', 'chime', {})).toBe('chime');
    expect(cueSound('find', 'chime', { find: 'gong' })).toBe('gong');
    expect(cueSound('find', 'chime', { find: 'none' })).toBeNull();
    // An event of no kind keeps its sound whatever is chosen.
    expect(cueSound(undefined, 'gong', { breakthrough: 'none' })).toBe('gong');
  });

  it('lists every kind once', () => {
    expect(new Set(SOUND_CUES.map((c) => c.id)).size).toBe(SOUND_CUES.length);
  });

  it('forgets a sound this version does not have', () => {
    const s = reconcile({ sounds: { find: 'gong', danger: 'kazoo' as never } });
    expect(s.sounds).toEqual({ find: 'gong' });
    expect(reconcile({}).sounds).toEqual({});
  });
});

describe('craft bursts follow the Chronicle craft setting', () => {
  const base = { peakUp: true, perfectUp: false, sinceLastMs: 100_000, minGapMs: 90_000 };
  it('plays for a Beyond Peak craft when crafts are shown', () => {
    expect(craftBurstKind({ ...base, crafts: true })).toBe('peak');
    expect(craftBurstKind({ ...base, peakUp: false, perfectUp: true, crafts: true })).toBe('perfect');
  });
  it('stays silent when fine crafts are switched off, or too soon', () => {
    expect(craftBurstKind({ ...base, crafts: false })).toBeNull();
    expect(craftBurstKind({ ...base, sinceLastMs: 1000, crafts: true })).toBeNull();
  });
});
