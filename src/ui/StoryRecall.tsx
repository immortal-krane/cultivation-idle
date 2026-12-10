import type { StoryBeat } from '../data/story';
import type { StoryView } from '../engine/systems/story';
import { sceneRecall } from '../engine/systems/storyRecall';

/**
 * The earlier answers a scene hangs on, one line each, above its words (the Foundations audit,
 * 8 Dec 2026): "In “Ash”, you chose: Spare him." Only what was chosen, never what it leads to.
 */
export function StoryRecall({ beat, view }: { beat: StoryBeat; view: StoryView }) {
  const lines = sceneRecall(view, beat);
  if (!lines.length) return null;
  return (
    <div className="story-recall col" style={{ gap: 2 }}>
      {lines.map((t) => (
        <p key={t} className="muted text-xs" style={{ margin: 0 }}>
          {t}
        </p>
      ))}
    </div>
  );
}
