import { createContext, useContext, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { modelLoads } from './gltf';

/**
 * Walking in with the world already in place (2026-12-04).
 *
 * Entering a town used to open on the old stand-ins: the drawn cultivator, block houses, shape
 * trees and stick townsfolk, each swapped for its model a few seconds later. Now the walk stays
 * behind the loading scroll until what stands round where you arrive has come: your figure, those
 * who walk with you, the buildings near you, the trees and the people about. Each of them says here
 * what it waits for (`expect`) and when it has it (`ready`, `fail`); the scene is shown once all have
 * come and a frame of them has been drawn (WalkScene's Reveal). What is further off arrives after,
 * as it always did.
 *
 * Two kinds of wait. What you would see swap or vanish (`need`: your figure, your followers, the
 * buildings round you) stops the walk with a Retry if it will not load. What has a fair drawing of
 * its own to fall back on (`wait`: trees, plants, townsfolk) is waited for, and if it fails the walk
 * goes on with that drawing.
 */

export type Need = 'need' | 'wait';
type ItemState = 'loading' | 'ready' | 'failed';

interface Item {
  label: string;
  url: string | null;
  need: Need;
  state: ItemState;
  why: string | null;
}

export interface Failed {
  label: string;
  url: string | null;
  why: string | null;
}

export interface EntryState {
  /** `loading` until everything waited for has come; `ready` then; `shown` once a frame of it has been drawn. */
  phase: 'loading' | 'failed' | 'ready' | 'shown';
  done: number;
  total: number;
  /** What would not load and stops the walk. */
  failed: Failed[];
  /** How many times Retry has been pressed: loaders try again when it changes. */
  attempt: number;
}

/** Why a model's last load failed, as gltf.ts recorded it. */
function whyFailed(url: string | null): string | null {
  if (!url) return null;
  for (let i = modelLoads.failed.length - 1; i >= 0; i--) if (modelLoads.failed[i].url === url) return modelLoads.failed[i].why;
  return null;
}

export class EntryWatch {
  private waits = new Map<string, Item>();
  private listeners = new Set<() => void>();
  private shown = false;
  private attempt = 0;
  private snap: EntryState = { phase: 'ready', done: 0, total: 0, failed: [], attempt: 0 };

  /** Something the walk should not be shown without. A second call for the same key changes nothing but may make it `need`. */
  expect(key: string, label: string, url: string | null, need: Need): void {
    const had = this.waits.get(key);
    if (had) {
      if (need === 'need' && had.need === 'wait') {
        had.need = 'need';
        this.changed();
      }
      return;
    }
    this.waits.set(key, { label, url, need, state: 'loading', why: null });
    this.changed();
  }

  ready(key: string): void {
    const it = this.waits.get(key);
    if (!it || it.state === 'ready') return;
    it.state = 'ready';
    this.changed();
  }

  fail(key: string, why?: string): void {
    const it = this.waits.get(key);
    if (!it || it.state === 'failed') return;
    it.state = 'failed';
    it.why = why ?? whyFailed(it.url);
    this.changed();
  }

  /** Tries what failed again: it waits once more, and the loaders listening start it over. */
  retry(): void {
    let any = false;
    for (const it of this.waits.values()) {
      if (it.state !== 'failed') continue;
      it.state = 'loading';
      it.why = null;
      any = true;
    }
    if (!any) return;
    this.attempt++;
    this.changed();
  }

  /** A frame with everything in it has been drawn: the walk can be seen. Once only; later arrivals do not hide it again. */
  reveal(): void {
    if (this.shown || this.compute().phase !== 'ready') return;
    this.shown = true;
    this.changed();
  }

  state = (): EntryState => this.snap;

  /** Everything waited for, as it stands: for the browser tests. */
  items(): { key: string; need: Need; state: ItemState }[] {
    return [...this.waits].map(([key, it]) => ({ key, need: it.need, state: it.state }));
  }

  subscribe = (f: () => void): (() => void) => {
    this.listeners.add(f);
    return () => this.listeners.delete(f);
  };

  private compute(): EntryState {
    let done = 0;
    let waiting = false;
    const failed: Failed[] = [];
    for (const it of this.waits.values()) {
      if (it.state === 'ready' || (it.state === 'failed' && it.need === 'wait')) done++;
      else if (it.state === 'failed') failed.push({ label: it.label, url: it.url, why: it.why });
      else waiting = true;
    }
    const phase = this.shown ? 'shown' : failed.length ? 'failed' : waiting ? 'loading' : 'ready';
    return { phase, done, total: this.waits.size, failed, attempt: this.attempt };
  }

  private changed() {
    this.snap = this.compute();
    for (const f of [...this.listeners]) f();
  }
}

/** The walk's watch, given by WalkScene to everything inside it. Elsewhere (the abode, a room) there is none, and nothing waits. */
export const EntryContext = createContext<EntryWatch | null>(null);

export function useEntry(): EntryWatch | null {
  return useContext(EntryContext);
}

const NONE: EntryState = { phase: 'shown', done: 0, total: 0, failed: [], attempt: 0 };
const nothing = () => () => {};

/** The watch's state, redrawn as it changes. */
export function useEntryState(watch: EntryWatch | null): EntryState {
  return useSyncExternalStore(watch ? watch.subscribe : nothing, watch ? watch.state : () => NONE);
}

/** How many times Retry has been pressed: a loader that failed starts again when this changes. */
export function useAttempt(): number {
  return useEntryState(useEntry()).attempt;
}

/**
 * Says what this part of the scene waits for, before the first frame is drawn (a layout effect, so
 * everything mounted together is counted before anything is ready). A null key waits for nothing.
 */
export function useExpect(key: string | null, label: string, url: string | null, need: Need): EntryWatch | null {
  const watch = useEntry();
  useLayoutEffect(() => {
    if (watch && key) watch.expect(key, label, url, need);
  }, [watch, key, label, url, need]);
  return watch;
}

/**
 * One model the walk waits for, loaded by its own component: whether it failed on this try (a
 * Retry is a new try), and what to call when it arrives or fails. `attempt` is for the loader's key,
 * so a retry mounts it afresh and it fetches again.
 */
export function useWaited(key: string | null, label: string, url: string | null, need: Need) {
  const watch = useExpect(key, label, url, need);
  const attempt = useAttempt();
  const [failedAt, setFailedAt] = useState(-1);
  return {
    watched: watch !== null,
    attempt,
    failed: failedAt === attempt,
    onReady: () => {
      if (key) watch?.ready(key);
    },
    onFail: () => {
      setFailedAt(attempt);
      if (key) watch?.fail(key);
    },
  };
}
