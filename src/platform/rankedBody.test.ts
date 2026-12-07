import { describe, expect, it } from 'vitest';
import { readCapped, tooBigByHeader } from '../../supabase/functions/ranked-ascent/body';

// Ranked Ascent reads no more than its limit of a request (fair-play audit F9,
// docs/LOOPHOLE-AUDIT-2026-12-07.md). It read the whole body, then measured it in UTF-16 units.

const post = (body: BodyInit, headers: Record<string, string> = {}) => new Request('https://x.test/', { method: 'POST', body, headers });

function streamOf(chunks: number, size: number): ReadableStream<Uint8Array> {
  let sent = 0;
  return new ReadableStream({
    pull(c) {
      if (sent++ >= chunks) return c.close();
      c.enqueue(new Uint8Array(size).fill(0x20));
    },
  });
}

describe('the ranked request body', () => {
  it('a body over the limit by its Content-Length is refused before reading', async () => {
    const req = post('{}', { 'Content-Length': '2000000' });
    expect(tooBigByHeader(req, 1_000_000)).toBe(true);
    expect(await readCapped(req, 1_000_000)).toEqual({ ok: false, status: 413 });
  });

  it('a body with no length that runs past the limit is cut off', async () => {
    const req = new Request('https://x.test/', { method: 'POST', body: streamOf(30, 100_000), duplex: 'half' } as RequestInit);
    expect(await readCapped(req, 1_000_000)).toEqual({ ok: false, status: 413 });
  });

  it('the limit is in bytes: many-byte characters count for what they weigh', async () => {
    const text = '"' + '道'.repeat(400) + '"';
    expect(text.length).toBeLessThan(1_000);
    expect((await readCapped(post(text), 1_000)).ok).toBe(false);
    expect(await readCapped(post(text), 2_000)).toEqual({ ok: true, text });
  });

  it('a body within the limit reads whole', async () => {
    expect(await readCapped(post('{"action":"open"}'), 1_000)).toEqual({ ok: true, text: '{"action":"open"}' });
  });
});
