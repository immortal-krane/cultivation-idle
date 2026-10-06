import { MARK_NAMES, ORIGIN_BY_ID, type StoryBeat } from '../data/story';
import { choiceBlocker, currentBeat, fill } from '../engine/systems/story';
import type { GameState } from '../engine/state';
import { Modal } from './components';
import { useGame } from './useGame';
import './story.css';

/**
 * The story, one beat at a time (data/story.ts). Shown after the opening walk and never over
 * another window: App.tsx puts it in the same chain as the tribulation and the offline summary.
 */
export function StoryWindow() {
  const game = useGame();
  const s = game.state;
  const beat = currentBeat(s);
  if (!beat) return null;
  const chosen = beat.choices?.find((c) => c.id === s.story.choices[beat.id]);
  const waiting = !!beat.choices?.length && !chosen;

  return (
    <Modal title={beat.title} onClose={waiting ? undefined : () => game.dismissStoryBeat()}>
      <div className="story">
        <span className="story-mark faint text-xs">
          {MARK_NAMES[beat.mark]}
          {beat.origin && s.story.origin ? ` · ${ORIGIN_BY_ID[s.story.origin].name}` : ''}
        </span>
        <StoryLines beat={beat} state={s} />
        {chosen && (
          <div className="story-result">
            {chosen.result.map((t, i) => (
              <p key={i}>{fill(s, t)}</p>
            ))}
          </div>
        )}
        {waiting ? (
          <div className="col stack-2">
            {beat.choices!.map((c) => {
              const blocked = choiceBlocker(s, c.effect);
              return (
                <button key={c.id} className="primary" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.chooseStory(c.id)}>
                  {c.label}
                  {blocked && <span className="text-xs"> ({blocked})</span>}
                </button>
              );
            })}
          </div>
        ) : (
          <button className="primary" onClick={() => game.dismissStoryBeat()}>
            Continue
          </button>
        )}
      </div>
    </Modal>
  );
}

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
