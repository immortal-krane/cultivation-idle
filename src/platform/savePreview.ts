import { importString } from '../engine/save';
import type { GameState } from '../engine/state';

// A save read before anything is replaced (roadmap stage 37, the review's "Import and restore": parse
// and validate an import before replacing anything, and show who it is). Reading goes through the
// same validation and migrations as loading, so a preview that succeeds is a save that will load.

export interface SaveSummary {
  name: string;
  realm: number;
  stage: number;
  /** Which life this is: the first is 1. */
  life: number;
  playSec: number;
  /** When it was last saved, epoch ms. */
  savedAt: number;
  /** Changed outside the game (the checksum did not match). Shown, never refused: it is their save. */
  edited: boolean;
}

export type SavePreview = { ok: true; state: GameState; summary: SaveSummary } | { ok: false; reason: string };

export function summarize(state: GameState): SaveSummary {
  return {
    name: state.player.name || 'Nameless Cultivator',
    realm: state.player.realm,
    stage: state.player.stage,
    life: (state.legacy?.lives ?? 0) + 1,
    playSec: state.playSec ?? 0,
    savedAt: state.lastUpdate,
    edited: !!state.edited,
  };
}

/** Read an export string (pasted, or a file's text) without loading it. */
export function previewSave(text: string): SavePreview {
  const trimmed = text.trim();
  if (!trimmed) return { ok: false, reason: 'There is nothing here to read.' };
  let state: GameState;
  try {
    state = importString(trimmed);
  } catch (e) {
    const message = (e as Error).message;
    if (/newer version/i.test(message)) return { ok: false, reason: 'This save is from a newer version of the game. Reload the page to update, then try again.' };
    return { ok: false, reason: 'This is not a save the game can read. Check that the whole text or file was used.' };
  }
  if (!state.created) return { ok: false, reason: 'This save has no cultivator in it yet.' };
  return { ok: true, state, summary: summarize(state) };
}
