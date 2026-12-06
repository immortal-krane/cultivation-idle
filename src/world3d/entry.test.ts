import { describe, expect, it } from 'vitest';
import { EntryWatch } from './entry';
import { modelLoads } from './gltf';

describe('walking in (entry.ts)', () => {
  it('waits for everything expected, and is shown only once a frame of it is drawn', () => {
    const w = new EntryWatch();
    w.expect('player', 'Your figure', '/assets/man.glb', 'need');
    w.expect('trees', 'The trees', '/assets/pine.glb', 'wait');
    expect(w.state()).toMatchObject({ phase: 'loading', done: 0, total: 2 });
    w.reveal();
    expect(w.state().phase).toBe('loading');
    w.ready('player');
    w.ready('trees');
    expect(w.state()).toMatchObject({ phase: 'ready', done: 2, total: 2 });
    w.reveal();
    expect(w.state().phase).toBe('shown');
    // Something arriving later does not hide the walk again.
    w.expect('far', 'A far house', '/assets/house.glb', 'need');
    expect(w.state().phase).toBe('shown');
  });

  it('stops on a needed model that fails, saying which and why, and goes on past a waited one', () => {
    const w = new EntryWatch();
    modelLoads.failed.push({ url: '/assets/man.glb', why: 'Response 404' });
    w.expect('player', 'Your figure', '/assets/man.glb', 'need');
    w.expect('trees', 'The trees', '/assets/pine.glb', 'wait');
    w.fail('trees');
    w.ready('player');
    expect(w.state().phase).toBe('ready');

    const v = new EntryWatch();
    v.expect('player', 'Your figure', '/assets/man.glb', 'need');
    v.fail('player');
    expect(v.state()).toMatchObject({ phase: 'failed', failed: [{ label: 'Your figure', url: '/assets/man.glb', why: 'Response 404' }] });
  });

  it('tries what failed again on Retry, as a new attempt', () => {
    const w = new EntryWatch();
    const seen: number[] = [];
    w.subscribe(() => seen.push(w.state().attempt));
    w.expect('player', 'Your figure', '/assets/man.glb', 'need');
    w.fail('player', 'timed out');
    w.retry();
    expect(w.state()).toMatchObject({ phase: 'loading', attempt: 1, failed: [] });
    w.ready('player');
    expect(w.state().phase).toBe('ready');
    expect(seen.at(-1)).toBe(1);
    // Nothing failed: Retry does nothing.
    w.retry();
    expect(w.state().attempt).toBe(1);
  });

  it('is ready at once when nothing is waited for (a warm return keeps no wait of its own)', () => {
    const w = new EntryWatch();
    expect(w.state().phase).toBe('ready');
    w.reveal();
    expect(w.state().phase).toBe('shown');
  });

  it('counts a model expected twice once, and the stricter wait wins', () => {
    const w = new EntryWatch();
    w.expect('cast:a', 'The townsfolk', '/a.glb', 'wait');
    w.expect('cast:a', 'The townsfolk', '/a.glb', 'need');
    w.fail('cast:a');
    expect(w.state()).toMatchObject({ phase: 'failed', total: 1 });
  });
});
