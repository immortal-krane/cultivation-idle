import type { DuelPlayback } from '../platform/settings';

/** How fast each choice plays a duel's seconds (DuelReplay.tsx, StoryPlay.tsx). Instant is never played. */
export const DUEL_SPEED: Record<DuelPlayback, number> = { watch: 1, fast: 4, instant: Infinity };
