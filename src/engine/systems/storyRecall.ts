import { STORY_BEAT_BY_ID, STORY_ORDER, type StoryBeat, type StoryCond } from '../../data/story';
import { beatChoices, beatLines, choiceLabel, condHolds, fillView, type StoryView } from './story';

// A scene that hangs on an earlier answer says which one, in a line (the Foundations audit, 8 Dec 2026).
// Only the past is recalled: the answer the cultivator gave, never what it will lead to. An answer the
// story took for an older save, or a scene climbed past unread, is never recalled as if it were lived.

type Ref = { beat: string; choice: string[] };

const refsOf = (c: StoryCond | undefined): Ref[] => [...(c?.if ?? []), ...(c?.ifAny ?? [])];

/** An answer's words without the cost written after them: "Hide your fate (−4 luck, for good)" → "Hide your fate". */
const bare = (label: string) => label.replace(/\s*\([^)]*\)\s*$/, '');

/**
 * The earlier answers this scene is shaped by, as it is read now: the road that brought it, the lines
 * it tells this cultivator, and the answers it offers. Each is one line, "In “Ash”, you chose: Spare
 * him.", the latest `max` of them, in story order.
 */
export function sceneRecall(view: StoryView, b: StoryBeat, max = 2): string[] {
  const refs: Ref[] = [...refsOf({ if: b.if, ifAny: b.ifAny })];
  for (const l of beatLines(view, b)) refs.push(...refsOf(l.when));
  for (const { choice } of beatChoices(view, b)) {
    refs.push(...refsOf(choice.needs));
    const way = choice.ways?.find((w) => w.label && condHolds(view, w.when, true));
    if (way) refs.push(...refsOf(way.when));
  }
  const beats = new Set<string>();
  for (const r of refs) {
    // Only an answer the player gave: `choices` never holds one the story took for them.
    const made = view.choices[r.beat];
    if (r.beat === b.id || !made || !r.choice.includes(made)) continue;
    beats.add(r.beat);
  }
  return [...beats]
    .sort((x, y) => STORY_ORDER.indexOf(x) - STORY_ORDER.indexOf(y))
    .slice(-max)
    .map((id) => {
      const earlier = STORY_BEAT_BY_ID[id];
      const c = earlier?.choices?.find((x) => x.id === view.choices[id]);
      if (!earlier || !c) return null;
      const route = view.earned?.[id];
      const label = (route && c.earned?.find((e) => e.route === route)?.label) || choiceLabel(view, c);
      return `In “${earlier.title}”, you chose: ${fillView(view, bare(label))}.`;
    })
    .filter((t): t is string => !!t);
}
