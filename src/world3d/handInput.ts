/**
 * What the hand-craft panel hears (HandWork.tsx), kept apart from React and three.js so it can be
 * tested. Two jobs:
 *  - Held: the stoke, brush and spring games are held by the Space key or the pointer on the
 *    panel's button. Losing the window (blur, tab hidden) lets go of both, as the keyup may land
 *    outside the game.
 *  - Presses: each deliberate press counts once. A pointer press is counted on pointerdown, so the
 *    click that follows it is ignored; Space is counted by the global shortcut, so the click a
 *    focused button makes from it is ignored; Enter on a focused button has only its click.
 */
export type HandInput = {
  keyDown: (code: string, repeat: boolean) => void;
  keyUp: (code: string) => void;
  pointerHold: (on: boolean) => void;
  /** True when a Space or pointer is holding. */
  held: () => boolean;
  /** Lose the window: let go of everything. */
  reset: () => void;
  /** A click on a press button: `detail` is the click's count (0 for the keyboard). True when it should act. */
  click: (detail: number) => boolean;
  /** A Space keydown the global shortcut should act on once (not auto-repeat). */
  spacePress: (repeat: boolean) => boolean;
};

export function createHandInput(): HandInput {
  let keyHeld = false;
  let pointerHeld = false;
  let skipClick = false;
  let lastRepeat = false;
  return {
    keyDown(code, repeat) {
      lastRepeat = repeat;
      if (code === 'Space') {
        keyHeld = true;
        skipClick = true;
      } else skipClick = false;
    },
    keyUp(code) {
      if (code === 'Space') keyHeld = false;
    },
    pointerHold(on) {
      pointerHeld = on;
    },
    held: () => keyHeld || pointerHeld,
    reset() {
      keyHeld = false;
      pointerHeld = false;
      skipClick = false;
    },
    click(detail) {
      if (detail > 0) return false;
      if (skipClick) {
        skipClick = false;
        return false;
      }
      return !lastRepeat;
    },
    spacePress: (repeat) => !repeat,
  };
}
