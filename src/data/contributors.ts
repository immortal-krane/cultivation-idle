/**
 * The Contributor Tablet (roadmap stage 48, the Sect Council): players whose suggestions shipped,
 * shown on the Codex's Contributors tab.
 *
 * Only add someone who has said yes on the Discord, under the name they chose to be shown by. The
 * tab stays hidden while this list is empty.
 */
export interface Contribution {
  /** The display name the player chose for the tablet. */
  name: string;
  /** What they suggested, in a few words, as it shipped. */
  idea: string;
  /** When it shipped, YYYY-MM-DD. */
  shipped: string;
}

export const CONTRIBUTORS: Contribution[] = [];
