import { ChoiceKey } from './choiceKeys';
import { Fragment, useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { storyFocus } from './art/storyFraming';
import { STORY_PLAYS, type Stance } from '../data/storyPlay';
import type { StoryFightResult } from '../engine/systems/storyPlay';
import { StoryFightShow, StoryPlayPanel } from './StoryPlay';
import { MARK_NAMES, ORIGIN_BY_ID, type StoryBeat } from '../data/story';
import { beatChoices, beatLines, beatView, choiceBlocker, choiceMade, currentBeat, earnedChoices, fillView, liveView, resultIn, type StoryView } from '../engine/systems/story';
import { ROUTE_BY_ID, type RouteId } from '../data/routes';
import type { GameState } from '../engine/state';
import { regionArt, sceneArt, storyArt } from './art/gameArt';
import { useDialogFocus } from './useDialogFocus';
import { useGame } from './useGame';
import './story.css';
import { deedOfKarma, deedOutlookLine } from '../engine/systems/natures';
// The Foundations audit, 8 Dec 2026: a scene recalls the answers it hangs on.
import { StoryRecall } from './StoryRecall';

/**
 * The story, one beat at a time (data/story.ts), as a page of a painted book (the story rework,
 * 2026-12-07): the scene's title, its painting in a thin gold frame that stays put while you read,
 * then the words in their own scrolling space, with Next on the right. A decision's answers stand
 * one under another below the passage that asks it, with Later beside them; Next never answers.
 * The owner (2026-10-27): the story's painting comes first, before the game says anything else, so
 * App.tsx puts this ahead of the tour, the tribulation's report and every other window.
 */
export function StoryWindow() {
  const game = useGame();
  const s = game.state;
  const beat = currentBeat(s);
  if (!beat || s.story.aside) return null;
  return (
    <StoryScene
      key={beat.id}
      beat={beat}
      state={s}
      view={liveView(s)}
      chosen={s.story.choices[beat.id]}
      art={sceneArtFor(beat.id, s)}
      onChoose={(id, route) => game.chooseStory(id, route)}
      onDone={() => game.dismissStoryBeat()}
      onLater={() => game.setStoryAside(true)}
      onFight={(stance) => game.playStoryFight(stance)}
      onCraft={(score) => game.playStoryCraft(score)}
    />
  );
}

/** A scene's painting, or a fitting stand-in where none is painted yet (docs/STORY-AUTHORING.md lists them). */
export function sceneArtFor(beatId: string, s: GameState): string | undefined {
  return storyArt(beatId, s.player.gender) ?? regionArt(s.map.regionId) ?? sceneArt('cultivation');
}

/** The story waiting while it is put aside: one press takes it up again (App.tsx's top bar). */
export function StoryWaiting() {
  const game = useGame();
  const s = game.state;
  const waiting = s.story.queue.length;
  if (!s.story.aside || waiting === 0) return null;
  const decision = !!currentBeat(s)?.choices?.length;
  return (
    <button className="small story-waiting" onClick={() => game.setStoryAside(false)} title="The story you put aside">
      📜 {decision ? 'A decision waits' : 'The story waits'}
      {waiting > 1 ? ` (${waiting})` : ''}
    </button>
  );
}

/**
 * A scene already read, played again from the Codex, as it was told: the name, sect and companion of
 * that moment, the answer given, the fight's outcome. Nothing is asked, spent, fought or given again.
 */
export function StoryReplay({ beat, onDone, view, played }: { beat: StoryBeat; onDone: () => void; view?: StoryView; played?: Record<string, 'good' | 'poor'> }) {
  const s = useGame().state;
  const v = view ?? beatView(s, beat.id);
  return (
    <StoryScene
      beat={beat}
      state={s}
      view={v}
      played={played ?? s.story.played}
      chosen={(view ? (v.choices[beat.id] ?? (v.seen.includes(beat.id) ? beat.default : undefined)) : choiceMade(s, beat.id)) ?? undefined}
      art={sceneArtFor(beat.id, s)}
      replay
      onDone={onDone}
    />
  );
}

/** How long a decision's answers stand inert after they appear, so a held key or a second tap never picks one. */
export const ARMING_MS = 600;

/**
 * One beat on its painting. Shared with character creation, where the prologue is shown before the
 * cultivator exists (CharacterCreation.tsx), and with the Codex's replays and other roads.
 */
export function StoryScene({
  beat,
  state,
  view,
  played: playedIn,
  chosen,
  art,
  replay = false,
  onChoose,
  onDone,
  onLater,
  onFight,
  onCraft,
}: {
  beat: StoryBeat;
  /** The live game: what you hold now (for a choice that spends), and where reading was left. */
  state: GameState;
  /** What the scene is read against: this moment, the moment it was told, or a past life's. */
  view?: StoryView;
  /** How the scene's play went, when it is read again. */
  played?: Record<string, 'good' | 'poor'>;
  chosen?: string;
  art?: string;
  /** Read again: shown as it was, its answer shown as given, nothing asked. */
  replay?: boolean;
  onChoose?: (choiceId: string, route?: RouteId) => void;
  onDone: () => void;
  /** Put the story aside for now (the game's own scenes; not a replay, not the prologue). */
  onLater?: () => void;
  /** A scene's play (data/storyPlay.ts), only where it can be played: the game's own scenes. */
  onFight?: (stance: Stance | null) => StoryFightResult | null;
  onCraft?: (score: number) => void;
}) {
  const v = view ?? liveView(state);
  const dialog = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const answers = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const lines = beatLines(v, beat);
  // How far the scene was read is kept on this device, so a reload goes on from the same paragraph
  // (never past a decision or a play: those are where a reading position stops being safe).
  const readKey = `ad.storyRead:${state.createdAt}:${beat.id}`;
  const [shown, setShownRaw] = useState(() => (chosen || replay ? lines.length : Math.max(1, Math.min(lines.length, readShown(readKey)))));
  const setShown = (n: number) => {
    setShownRaw(n);
    if (!replay) keepShown(readKey, n);
  };
  // A scene you play (roadmap stage 45): its lines stop at the play, and go on once it is played.
  const play = STORY_PLAYS[beat.id];
  const played = (playedIn ?? state.story.played)?.[beat.id];
  const playing = !replay && !!play && !played && !!onFight && !!onCraft;
  const [fight, setFight] = useState<StoryFightResult | null>(null);
  const visible = playing ? Math.min(shown, play.at) : shown;
  const atPlay = playing && shown >= play.at;
  const all = visible >= lines.length && !atPlay && !fight;
  const choice = beat.choices?.find((c) => c.id === chosen);
  const asking = all && !!beat.choices?.length && !choice && !replay;
  // The answers stand inert for a moment as they appear: a held Enter, a number key still down or a
  // second tap meant for Next never picks one.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!asking) return;
    setArmed(false);
    const t = window.setTimeout(() => setArmed(true), ARMING_MS);
    return () => window.clearTimeout(t);
  }, [asking]);
  // Escape reads the rest at once; with everything read and nothing to decide, it moves on. It never answers.
  useDialogFocus(dialog, () => (!all ? setShown(lines.length) : !asking && onDone()));

  // Each new paragraph, the answers and their result come up at the foot of the words: keep the newest
  // in view. The keyboard stays on Next while there is more to read; when a decision comes, it goes to
  // the answers' group, not to any one answer, so nothing is chosen by a key that was meant for Next.
  useEffect(() => {
    const t = text.current;
    if (t) t.scrollTop = t.scrollHeight;
    if (asking) answers.current?.focus({ preventScroll: true });
    else if (!atPlay && !fight) next.current?.focus({ preventScroll: true });
  }, [shown, chosen, asking, atPlay, fight]);

  const origin = beat.origin && v.origin ? ` · ${ORIGIN_BY_ID[v.origin].name}` : '';
  const offered = beatChoices(v, beat);
  const earned = replay ? [] : earnedChoices(state, beat);
  const pick = (id: string, route?: RouteId) => {
    if (armed) onChoose?.(id, route);
  };
  return (
    <div className="story-stage on-paper" ref={dialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="story-reader">
        <header className="story-head">
          <span className="story-mark text-xs">
            {MARK_NAMES[beat.mark]}
            {origin}
            {replay && ' · read again'}
          </span>
          <h2 id={titleId} className="story-title">
            {beat.title}
          </h2>
        </header>
        <figure className="story-figure">
          <div className="story-frame" style={{ '--focus': storyFocus(beat.id) } as CSSProperties}>
            {art && <img className="story-painting" src={art} alt="" aria-hidden="true" width={1536} height={1024} />}
          </div>
        </figure>
        {!atPlay && !fight && (
          <button className="story-prev" aria-label="Previous" disabled={visible <= 1} onClick={() => setShown(visible - 1)}>
            <span aria-hidden="true">‹</span><span>Previous</span>
          </button>
        )}
        <div className="story-text" ref={text} tabIndex={-1}>
          <div className="story">
            {/* The earlier answers this scene hangs on (the Foundations audit, 8 Dec 2026). */}
            <StoryRecall beat={beat} view={v} />
            <div className={`story-lines story-${beat.mark}`} aria-live="polite">
              {play && played && !fight && play.at === 0 && <p className="story-outcome">{fillView(v, play[played])}</p>}
              {lines.slice(0, visible).map((l, i) => (
                <Fragment key={i}>
                  <p className={`${i < visible - 1 ? 'story-read' : ''} ${l.who ? 'story-say' : ''}`}>
                    {l.who && <strong>{fillView(v, l.who)}</strong>} {fillView(v, l.text)}
                  </p>
                  {play && played && !fight && i === play.at - 1 && <p className="story-outcome">{fillView(v, play[played])}</p>}
                </Fragment>
              ))}
            </div>
            {all && choice && (
              <div className="story-result" aria-live="polite">
                {replay && <p className="story-answer text-sm">{v.choices[beat.id] ? 'You chose' : 'The story took this road for you'}: {fillView(v, v.choices[beat.id] ? (offered.find((o) => o.choice.id === choice.id)?.label ?? choice.label) : choice.label)}</p>}
                {/* An answer taken for an older save is told in its own words: what would colour it was never lived. */}
                {(replay && !v.choices[beat.id] ? choice.result : resultIn(v, beat, choice)).map((t, i) => (
                  <p key={i}>{fillView(v, t)}</p>
                ))}
              </div>
            )}
            {fight && <StoryFightShow fight={fight} onDone={() => setFight(null)} />}
            {!fight && atPlay && <StoryPlayPanel play={play} onFight={(stance) => setFight(onFight!(stance))} onCraft={(score) => onCraft!(score)} seasonal={state.legacy.seasonal} />}
            {!fight && asking && (
              <div
                className="story-answers"
                ref={answers}
                tabIndex={-1}
                role="group"
                aria-label="What do you do?"
                data-choices=""
                data-arming={armed ? undefined : ''}
              >
                {offered.map(({ choice: c, label }, i) => {
                  const blocked = choiceBlocker(state, c.effect);
                  // Who close to you would mind it or be glad of it (roadmap stage 60).
                  const deed = deedOfKarma(c.effect?.karma);
                  const heard = deed ? deedOutlookLine(state, deed) : null;
                  return (
                    <button key={c.id} className="story-option" data-choice={i + 1} disabled={!!blocked} aria-disabled={!armed || undefined} onClick={() => pick(c.id)}>
                      {i < 9 && <ChoiceKey n={i + 1} />}
                      <span className="story-option-label">{fillView(v, label)}</span>
                      {blocked && <span className="story-option-note text-xs">{blocked}</span>}
                      {heard && <span className="story-option-note text-xs">{heard}</span>}
                    </button>
                  );
                })}
                {/* A finished route's own way of taking one of the choices (roadmap stage 64). */}
                {earned.map((e, i) => {
                  const n = offered.length + i + 1;
                  const blocked = choiceBlocker(state, e.choice.effect);
                  return (
                    <button key={`${e.choice.id}:${e.route}`} className="story-option" data-choice={n} disabled={!!blocked} aria-disabled={!armed || undefined} onClick={() => pick(e.choice.id, e.route)}>
                      {n < 10 && <ChoiceKey n={n} />}
                      <span className="story-option-label">{fillView(v, e.label)}</span>
                      <span className="story-option-note text-xs">Earned by {ROUTE_BY_ID[e.route].name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <div className="story-controls">
          {onLater && (
            <button className="small" onClick={onLater} title="Put the story aside: it waits in the top bar until you open it, and your cultivation goes on">
              Later
            </button>
          )}
          {!all && !atPlay && !fight && (
            <button className="small" onClick={() => setShown(lines.length)}>
              Read it all
            </button>
          )}
        </div>
        {!asking && !atPlay && !fight && (
          <button ref={next} className="story-next" aria-label={all && replay ? 'Close' : 'Next'} onClick={() => (all ? onDone() : setShown(visible + 1))}>
            <span>{all && replay ? 'Close' : 'Next'}</span><span aria-hidden="true">{all && replay ? '×' : '›'}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/** A beat's words as plain prose, for reading the story again in the Codex, as it was told. */
export function StoryLines({ beat, view }: { beat: StoryBeat; view: StoryView }) {
  return (
    <div className={`story-lines story-${beat.mark}`}>
      {beatLines(view, beat).map((l, i) =>
        l.who ? (
          <p key={i} className="story-say">
            <strong>{fillView(view, l.who)}</strong> {fillView(view, l.text)}
          </p>
        ) : (
          <p key={i}>{fillView(view, l.text)}</p>
        ),
      )}
    </div>
  );
}

/** How many paragraphs of a scene were read on this device (StoryWindow), or 1. */
function readShown(key: string): number {
  try {
    return Number(localStorage.getItem(key)) || 1;
  } catch {
    return 1;
  }
}

function keepShown(key: string, n: number): void {
  try {
    localStorage.setItem(key, String(n));
  } catch {
    // Private browsing or storage full: the scene simply starts at its first paragraph next time.
  }
}
