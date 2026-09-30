import { describe, expect, it } from 'vitest';
import { refuseContextMenu } from './noContextMenu';

/** No right-click menu over the game, except in a text field, where pasting is what it is for. */
describe('the right-click menu', () => {
  // Stand-ins for an element: an event target that answers `closest` as a button or a field would.
  class Stub extends EventTarget {
    field: boolean;
    constructor(field: boolean) {
      super();
      this.field = field;
    }
    closest() {
      return this.field ? this : null;
    }
  }
  const open = (el: EventTarget) => el.dispatchEvent(new Event('contextmenu', { cancelable: true }));

  it('is refused over the game and allowed in a text field', () => {
    const button = new Stub(false);
    const input = new Stub(true);
    const undo = [refuseContextMenu(button as unknown as Document), refuseContextMenu(input as unknown as Document)];
    expect(open(button), 'a button: refused').toBe(false);
    expect(open(input), 'a text field: allowed').toBe(true);
    for (const u of undo) u();
    expect(open(button), 'undone').toBe(true);
  });
});
