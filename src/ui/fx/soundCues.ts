import type { SfxId } from '../../audio/engine';
import type { CueSound, SoundCue } from '../../platform/settings';

// The sound each kind of Chronicle event makes (GameFeedback.tsx), and the player's own choice of
// it under Settings (a player's ask).

/** Each kind of event, in the order Settings lists them, with the sound it makes until another is chosen. */
export const SOUND_CUES: { id: SoundCue; label: string; sound: CueSound }[] = [
  { id: 'breakthrough', label: 'A new realm', sound: 'gong' },
  { id: 'stage', label: 'A new stage', sound: 'success' },
  { id: 'achievement', label: 'An achievement', sound: 'levelUp' },
  { id: 'insight', label: 'A Dao or a great gate', sound: 'levelUp' },
  { id: 'level', label: 'A level or an acupoint', sound: 'levelUp' },
  { id: 'find', label: 'A rare find', sound: 'chime' },
  { id: 'danger', label: 'Danger', sound: 'danger' },
  { id: 'progress', label: 'Other progress', sound: 'success' },
];

/** The sound to play for an event: the player's choice for its kind, or its own. */
export function cueSound(cue: SoundCue | undefined, own: SfxId | null, chosen: Partial<Record<SoundCue, CueSound>>): SfxId | null {
  const pick = cue ? chosen[cue] : undefined;
  if (pick === 'none') return null;
  return pick ?? own;
}

/**
 * Which burst (and sound) a rise in top-quality crafts earns: none when it is too soon after the last
 * one, or when the player has fine crafts switched off in the Chronicle (chronicleCrafts).
 */
export function craftBurstKind(o: { peakUp: boolean; perfectUp: boolean; sinceLastMs: number; minGapMs: number; crafts: boolean }): 'peak' | 'perfect' | null {
  if (!o.crafts || o.sinceLastMs <= o.minGapMs) return null;
  if (o.peakUp) return 'peak';
  return o.perfectUp ? 'perfect' : null;
}
