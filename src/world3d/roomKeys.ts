import { useEffect, type RefObject } from 'react';
import type { Held } from './controller';

/** The walking keys in a room: W A S D and the arrows, and Shift to hurry. */
const KEYS: Record<string, 'forward' | 'back' | 'left' | 'right' | 'sprint'> = {
  KeyW: 'forward', ArrowUp: 'forward', KeyS: 'back', ArrowDown: 'back',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  ShiftLeft: 'sprint', ShiftRight: 'sprint',
};

/**
 * Walking about a room with the keys, for the abode (RoomMode) and a town's buildings
 * (InteriorMode.tsx): W A S D and the arrows into `held`, Escape to `escape`, and any other key
 * first offered to `other` (which says whether it took it).
 */
export function useRoomKeys(held: RefObject<Held>, escape: () => void, other?: (code: string) => boolean): void {
  useEffect(() => {
    const down = new Set<string>();
    const apply = () => {
      const has = (role: string) => [...down].some((k) => KEYS[k] === role);
      held.current = { forward: (has('forward') ? 1 : 0) - (has('back') ? 1 : 0), right: (has('right') ? 1 : 0) - (has('left') ? 1 : 0), sprint: has('sprint'), jump: false };
    };
    const onDown = (e: KeyboardEvent) => {
      // A question or a panel open over the room has the keyboard until it is closed. Heard on the
      // way down (capture), before the question's own Escape has closed it.
      if (document.querySelector('.modal-backdrop')) return;
      if ((e.target as HTMLElement).closest?.('input, select, textarea')) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        // Spent here: the walk behind a building's room would otherwise hear it too, once the room
        // has closed, and leave the street as well.
        e.stopPropagation();
        escape();
        return;
      }
      if (other?.(e.code)) {
        e.preventDefault();
        return;
      }
      // Walking keys walk even with a button focused (the room tab you are in, Arrange): a click left
      // the keyboard on it and the room would not move until you clicked the floor (Adorian,
      // 2026-12-04). None of these keys does anything on a button; the walk outside works the same.
      if (!KEYS[e.code]) return;
      e.preventDefault();
      down.add(e.code);
      apply();
    };
    const onUp = (e: KeyboardEvent) => {
      down.delete(e.code);
      apply();
    };
    const clear = () => {
      down.clear();
      apply();
    };
    window.addEventListener('keydown', onDown, true);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', onDown, true);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', clear);
    };
  }, [held, escape, other]);
}
