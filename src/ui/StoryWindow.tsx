import { useEffect, useId, useRef, useState } from 'react';
import { MARK_NAMES, ORIGIN_BY_ID, type StoryBeat } from '../data/story';
import { choiceBlocker, choiceMade, currentBeat, fill } from '../engine/systems/story';
import type { GameState } from '../engine/state';
import { regionArt, sceneArt, storyArt } from './art/gameArt';
import { useDialogFocus } from './useDialogFocus';
import { useGame } from './useGame';
import './story.css';

/**
 * The story, one beat at a time (data/story.ts), as a painted scene: the painting fills the screen
 * and the words come up on a band across its foot, a paragraph at a press, with the choices last.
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
      chosen={s.story.choices[beat.id]}
      art={storyArt(beat.id) ?? regionArt(s.map.regionId) ?? sceneArt('cultivation')}
      onChoose={(id) => game.chooseStory(id)}
      onDone={() => game.dismissStoryBeat()}
      onLater={() => game.setStoryAside(true)}
    />
  );
}

/** The story waiting while it is put aside: one press takes it up again (App.tsx's top bar). */
export function StoryWaiting() {
  const game = useGame();
  const s = game.state;
  const waiting = s.story.queue.length;
  if (!s.story.aside || waiting === 0) return null;
  return (
    <button className="small story-waiting" onClick={() => game.setStoryAside(false)} title="The story you put aside">
      📜 The story waits{waiting > 1 ? ` (${waiting})` : ''}
    </button>
  );
}

/** A scene already read, played again from the Codex: its choice shown as made, not asked again. */
export function StoryReplay({ beat, onDone }: { beat: StoryBeat; onDone: () => void }) {
  const s = useGame().state;
  return (
    <StoryScene
      beat={beat}
      state={s}
      chosen={choiceMade(s, beat.id) ?? undefined}
      art={storyArt(beat.id) ?? regionArt(s.map.regionId) ?? sceneArt('cultivation')}
      onDone={onDone}
    />
  );
}

/**
 * One beat on its painting. Shared with character creation, where the prologue is shown before
 * the cultivator exists (CharacterCreation.tsx), so it takes everything it shows as props.
 */
export function StoryScene({
  beat,
  state,
  chosen,
  art,
  onChoose,
  onDone,
  onLater,
}: {
  beat: StoryBeat;
  state: GameState;
  chosen?: string;
  art?: string;
  onChoose?: (choiceId: string) => void;
  onDone: () => void;
  /** Put the story aside for now (the game's own scenes; not a replay, not the prologue). */
  onLater?: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [shown, setShown] = useState(1);
  const all = shown >= beat.lines.length;
  const choice = beat.choices?.find((c) => c.id === chosen);
  const asking = all && !!beat.choices?.length && !choice;
  // Escape reads the rest at once; with everything read and nothing to choose, it moves on.
  useDialogFocus(dialog, () => (!all ? setShown(beat.lines.length) : !asking && onDone()));

  // Each new paragraph, the choices and their result come up at the foot of the band: keep the
  // newest in view, and the keyboard on the control that goes on.
  useEffect(() => {
    const b = band.current;
    if (!b) return;
    b.scrollTop = b.scrollHeight;
    b.querySelector<HTMLElement>('button:not(:disabled)')?.focus();
  }, [shown, chosen, asking]);

  const origin = beat.origin && state.story.origin ? ` · ${ORIGIN_BY_ID[state.story.origin].name}` : '';
  return (
    <div className="story-stage" ref={dialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      {art && <img className="story-painting" src={art} alt="" aria-hidden="true" />}
      <div className="story-band" ref={band}>
        <div className="story">
          <div>
            <span className="story-mark text-xs">
              {MARK_NAMES[beat.mark]}
              {origin}
            </span>
            <h2 id={titleId} className="story-title">
              {beat.title}
            </h2>
          </div>
          <div className={`story-lines story-${beat.mark}`} aria-live="polite">
            {beat.lines.slice(0, shown).map((l, i) => (
              <p key={i} className={`${i < shown - 1 ? 'story-read' : ''} ${l.who ? 'story-say' : ''}`}>
                {l.who && <strong>{fill(state, l.who)}</strong>} {fill(state, l.text)}
              </p>
            ))}
          </div>
          {choice && (
            <div className="story-result" aria-live="polite">
              {choice.result.map((t, i) => (
                <p key={i}>{fill(state, t)}</p>
              ))}
            </div>
          )}
          {asking ? (
            <div className="col stack-2" role="group" aria-label="What do you do?">
              {onLater && (
                <button className="small" style={{ alignSelf: 'flex-start' }} onClick={onLater} title="Put the story aside: it waits in the top bar until you open it">
                  Decide later
                </button>
              )}
              {beat.choices!.map((c) => {
                const blocked = choiceBlocker(state, c.effect);
                return (
                  <button key={c.id} className="primary story-choice" disabled={!!blocked} title={blocked ?? undefined} onClick={() => onChoose?.(c.id)}>
                    {fill(state, c.label)}
                    {blocked && <span className="text-xs"> ({blocked})</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="row wrap">
              <button className="primary" onClick={() => (all ? onDone() : setShown(shown + 1))}>
                Continue
              </button>
              {!all && (
                <button className="small" onClick={() => setShown(beat.lines.length)}>
                  Read it all
                </button>
              )}
              {onLater && (
                <button className="small" onClick={onLater} title="Put the story aside: it waits in the top bar until you open it">
                  Later
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** A beat's words as plain prose, for reading the story again in the Codex. */
export function StoryLines({ beat, state }: { beat: StoryBeat; state: GameState }) {
  return (
    <div className={`story-lines story-${beat.mark}`}>
      {beat.lines.map((l, i) =>
        l.who ? (
          <p key={i} className="story-say">
            <strong>{fill(state, l.who)}</strong> {fill(state, l.text)}
          </p>
        ) : (
          <p key={i}>{fill(state, l.text)}</p>
        ),
      )}
    </div>
  );
}
