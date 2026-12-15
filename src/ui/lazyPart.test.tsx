import { Suspense } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { lazyPart } from './lazyPart';
import { reloadsHeld } from './staleChunk';

const Hello = ({ name }: { name: string }) => <b>{name}</b>;

afterEach(() => void vi.useRealTimers());

describe('a part fetched on its own', () => {
  it('is drawn at once when it has arrived, and once only fetched', async () => {
    const get = vi.fn(async () => Hello);
    const Part = lazyPart(get);
    await Part.fetch();
    await Part.fetch();
    expect(renderToString(<Suspense fallback="waiting"><Part name="here" /></Suspense>)).toContain('<b>here</b>');
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('is tried again after a failure, and only the second failure may reload the page', async () => {
    vi.useFakeTimers();
    const held: boolean[] = [];
    const get = vi.fn(async () => {
      held.push(reloadsHeld());
      if (held.length === 1) throw new Error('Failed to fetch dynamically imported module');
      return Hello;
    });
    const got = lazyPart(get).fetch();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(await got).toBe(Hello);
    expect(held).toEqual([true, false]);
  });
});
