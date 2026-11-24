/**
 * What the hand-craft panel hears (HandWork.tsx), kept apart from React and three.js so it can be
 * tested. Two jobs:
 *  - Held: the stoke, brush and spring games are held by the Space key or the pointer on the
 *    panel's button. Losing the window (blur, tab hidden) lets go of both, as the keyup may land
 *    outside the game.
 *  - Presses: each deliberate press counts once. A pointer press is counted on pointerdown, so the
 *    click that follows it is ignored; Space is counted by the global shortcut, so the click a
 *    focused button makes from it is ignored; Enter on a focused button has only its click.
 *  - Keyboard on the panel's own buttons: holding Enter or Space on a focused hold button holds like
 *    the pointer (let go on keyup or blur); Enter or Space on a focused formation point lays it once.
 */
export type HandInput = {
  keyDown: (code: string, repeat: boolean) => void;
  keyUp: (code: string) => void;
  pointerHold: (on: boolean) => void;
  /** A key going down (true) or up (false) on a focused hold button: Enter and Space hold it like the pointer. */
  buttonKey: (code: string, down: boolean) => void;
  /** Enter or Space going down on a focused formation point: true when it should act (once per press). */
  pointKey: (code: string, repeat: boolean) => boolean;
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
  let buttonHeld = false;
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
    buttonKey(code, down) {
      if (code === 'Enter' || code === 'Space') buttonHeld = down;
    },
    pointKey: (code, repeat) => (code === 'Enter' || code === 'Space') && !repeat,
    held: () => keyHeld || pointerHeld || buttonHeld,
    reset() {
      keyHeld = false;
      pointerHeld = false;
      buttonHeld = false;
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
