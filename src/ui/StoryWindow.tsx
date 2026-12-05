import { ChoiceKey } from './choiceKeys';
import { Fragment, useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { storyFocus } from './art/storyFraming';
import { STORY_PLAYS, type Stance } from '../data/storyPlay';
import type { StoryFightResult } from '../engine/systems/storyPlay';
import { StoryFightShow, StoryPlayPanel } from './StoryPlay';
import { MARK_NAMES, ORIGIN_BY_ID, type StoryBeat } from '../data/story';
import { choiceBlocker, choiceMade, choiceResult, currentBeat, earnedChoices, fill } from '../engine/systems/story';
import { ROUTE_BY_ID, type RouteId } from '../data/routes';
import type { GameState } from '../engine/state';
import { regionArt, sceneArt, storyArt } from './art/gameArt';
import { useDialogFocus } from './useDialogFocus';
import { useGame } from './useGame';
import './story.css';
import { deedOfKarma, deedOutlookLine } from '../engine/systems/natures';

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
      art={storyArt(beat.id, s.player.gender) ?? regionArt(s.map.regionId) ?? sceneArt('cultivation')}
      onChoose={(id, route) => game.chooseStory(id, route)}
      onDone={() => game.dismissStoryBeat()}
      onLater={() => game.setStoryAside(true)}
      onFight={(stance) => game.playStoryFight(stance)}
      onCraft={(score) => game.playStoryCraft(score)}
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
      art={storyArt(beat.id, s.player.gender) ?? regionArt(s.map.regionId) ?? sceneArt('cultivation')}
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
  onFight,
  onCraft,
}: {
  beat: StoryBeat;
  state: GameState;
  chosen?: string;
  art?: string;
  onChoose?: (choiceId: string, route?: RouteId) => void;
  onDone: () => void;
  /** Put the story aside for now (the game's own scenes; not a replay, not the prologue). */
  onLater?: () => void;
  /** A scene's play (data/storyPlay.ts), only where it can be played: the game's own scenes. */
  onFight?: (stance: Stance | null) => StoryFightResult | null;
  onCraft?: (score: number) => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const titleId = useId();
  // How far the scene was read is kept on this device, so a reload goes on from the same paragraph
  // (a scene of many parts started again from its first line). A choice already made shows it all.
  const readKey = `ad.storyRead:${state.createdAt}:${beat.id}`;
  const [shown, setShownRaw] = useState(() => (chosen ? beat.lines.length : Math.max(1, Math.min(beat.lines.length, readShown(readKey)))));
  const setShown = (n: number) => {
    setShownRaw(n);
    keepShown(readKey, n);
  };
  // A scene you play (roadmap stage 45): its lines stop at the play, and go on once it is played.
  const play = STORY_PLAYS[beat.id];
  const played = state.story.played?.[beat.id];
  const playing = !!play && !played && !!onFight && !!onCraft;
  const [fight, setFight] = useState<StoryFightResult | null>(null);
  const visible = playing ? Math.min(shown, play.at) : shown;
  const atPlay = playing && shown >= play.at;
  const all = visible >= beat.lines.length && !atPlay && !fight;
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
  }, [shown, chosen, asking, atPlay, fight]);

  const origin = beat.origin && state.story.origin ? ` · ${ORIGIN_BY_ID[state.story.origin].name}` : '';
  return (
    <div className="story-stage" ref={dialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      {/* The painting in its own space above the words (story.css): filled where the crop is small,
          shown whole over a soft wash of itself where it would cut a face or a hand away. */}
      {art && (
        <div className="story-frame" style={{ '--focus': storyFocus(beat.id) } as CSSProperties}>
          <img className="story-painting-wash" src={art} alt="" aria-hidden="true" />
          <img className="story-painting" src={art} alt="" aria-hidden="true" width={1536} height={1024} />
        </div>
      )}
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
            {play && played && !fight && play.at === 0 && <p className="story-outcome">{fill(state, play[played])}</p>}
            {beat.lines.slice(0, visible).map((l, i) => (
              <Fragment key={i}>
                <p className={`${i < visible - 1 ? 'story-read' : ''} ${l.who ? 'story-say' : ''}`}>
                  {l.who && <strong>{fill(state, l.who)}</strong>} {fill(state, l.text)}
                </p>
                {play && played && !fight && i === play.at - 1 && <p className="story-outcome">{fill(state, play[played])}</p>}
              </Fragment>
            ))}
          </div>
          {choice && (
            <div className="story-result" aria-live="polite">
              {choiceResult(state, beat, choice).map((t, i) => (
                <p key={i}>{fill(state, t)}</p>
              ))}
            </div>
          )}
          {fight ? (
            <StoryFightShow fight={fight} onDone={() => setFight(null)} />
          ) : atPlay ? (
            <StoryPlayPanel play={play} onFight={(stance) => setFight(onFight!(stance))} onCraft={(score) => onCraft!(score)} />
          ) : asking ? (
            <div className="col stack-2" role="group" aria-label="What do you do?" data-choices="">
              {onLater && (
                <button className="small" style={{ alignSelf: 'flex-start' }} onClick={onLater} title="Put the story aside: it waits in the top bar until you open it">
                  Decide later
                </button>
              )}
              {beat.choices!.map((c, i) => {
                const blocked = choiceBlocker(state, c.effect);
                // Who close to you would mind it or be glad of it (roadmap stage 60).
                const deed = deedOfKarma(c.effect?.karma);
                const heard = deed ? deedOutlookLine(state, deed) : null;
                return (
                  <button key={c.id} className="primary story-choice" data-choice={i + 1} disabled={!!blocked} title={blocked ?? undefined} onClick={() => onChoose?.(c.id)}>
                    {i < 9 && <ChoiceKey n={i + 1} />}
                    {fill(state, c.label)}
                    {blocked && <span className="text-xs"> ({blocked})</span>}
                    {heard && <span className="text-xs"> · {heard}</span>}
                  </button>
                );
              })}
              {/* A finished route's own way of taking one of the choices (roadmap stage 64). */}
              {earnedChoices(state, beat).map((e, i) => {
                const n = beat.choices!.length + i + 1;
                return (
                  <button key={`${e.choice.id}:${e.route}`} className="primary story-choice" data-choice={n} disabled={!!choiceBlocker(state, e.choice.effect)} onClick={() => onChoose?.(e.choice.id, e.route)}>
                    {n < 10 && <ChoiceKey n={n} />}
                    {fill(state, e.label)}
                    <span className="text-xs"> · earned by {ROUTE_BY_ID[e.route].name}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="row wrap">
              <button className="primary" onClick={() => (all ? onDone() : setShown(Math.max(shown, visible) + 1))}>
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
