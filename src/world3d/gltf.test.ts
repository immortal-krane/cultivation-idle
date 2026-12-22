import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { loadGltf, MODEL_PATIENCE } from './gltf';

// How long a model may take (gltf.ts): the limit is for a load that hangs, not for a slow line.

interface Load {
  hear: () => void;
  done: () => void;
}

describe('a model on its way', () => {
  const loads = new Map<string, Load>();

  // One clock for the file, going forward only, as a browser's does: when a model was last heard from
  // is kept between loads.
  beforeAll(() => void vi.useFakeTimers());
  afterAll(() => void vi.useRealTimers());
  beforeEach(() => {
    loads.clear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockImplementation(
      (url, onProgress) =>
        new Promise<GLTF>((resolve) => {
          loads.set(url, { hear: () => onProgress?.({} as ProgressEvent), done: () => resolve({} as GLTF) });
        }),
    );
  });
  afterEach(() => void vi.restoreAllMocks());

  /** Asks for a model and says how it stands. */
  const ask = (url: string) => {
    const at = { state: 'loading' };
    loadGltf(url).then(() => (at.state = 'ready'), () => (at.state = 'failed'));
    return at;
  };

  it('is not given up on while it is still arriving, however slow the line', async () => {
    const figure = ask('/figure.glb');
    for (let i = 0; i < 6; i++) {
      await vi.advanceTimersByTimeAsync(MODEL_PATIENCE / 2);
      loads.get('/figure.glb')!.hear();
    }
    expect(figure.state).toBe('loading');
    loads.get('/figure.glb')!.done();
    await vi.advanceTimersByTimeAsync(1);
    expect(figure.state).toBe('ready');
  });

  it('waits its turn while others are arriving before it', async () => {
    const queued = ask('/queued.glb');
    ask('/house.glb');
    for (let i = 0; i < 4; i++) {
      await vi.advanceTimersByTimeAsync(MODEL_PATIENCE / 2);
      loads.get('/house.glb')!.hear();
    }
    expect(queued.state).toBe('loading');
  });

  it('is given up on once nothing at all has arrived for that long', async () => {
    const hung = ask('/hung.glb');
    await vi.advanceTimersByTimeAsync(MODEL_PATIENCE / 2);
    loads.get('/hung.glb')!.hear();
    await vi.advanceTimersByTimeAsync(MODEL_PATIENCE - 10);
    expect(hung.state).toBe('loading');
    await vi.advanceTimersByTimeAsync(20);
    expect(hung.state).toBe('failed');
  });
});
