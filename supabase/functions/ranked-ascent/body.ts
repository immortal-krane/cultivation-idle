// Read a request body no bigger than `max` bytes (fair-play audit F9, docs/LOOPHOLE-AUDIT-2026-12-07.md).
// A Content-Length over the limit is refused before a byte is read, and a body that claims less (or
// says nothing) is cut off as soon as it passes the limit, so no request holds more than `max` in memory.
// Plain TypeScript with no Deno calls, so the game's tests run it (src/platform/rankedBody.test.ts).

export type BodyRead = { ok: true; text: string } | { ok: false; status: 400 | 413 };

export function tooBigByHeader(req: Request, max: number): boolean {
  const said = req.headers.get('Content-Length');
  if (said === null) return false;
  const n = Number(said);
  return !Number.isFinite(n) || n > max;
}

export async function readCapped(req: Request, max: number): Promise<BodyRead> {
  if (tooBigByHeader(req, max)) return { ok: false, status: 413 };
  if (!req.body) return { ok: true, text: '' };
  const reader = req.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel().catch(() => {});
      return { ok: false, status: 413 };
    }
    parts.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.byteLength;
  }
  try {
    return { ok: true, text: new TextDecoder('utf-8', { fatal: true }).decode(all) };
  } catch {
    return { ok: false, status: 400 };
  }
}
