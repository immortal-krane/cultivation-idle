// Ascendant Dao: Ranked Ascent, the seasonal board the server checks (docs/VERIFIED-RANKING-PLAN.md,
// step 2). A Supabase Edge Function (Deno).
//
// It runs the game's own engine (src/engine/rankedAscent.ts, bundled into engine.js beside this file),
// so a season character is born from a seed only the server knows and moves forward only by the server
// replaying what the player did with the server's clock. The board row is written from that replay,
// never from numbers the page sends. Tables and the two writing functions: migration 036.
//
// To ship (the owner runs these, after migration 036 is applied):
//
//   node scripts/build-ranked-engine.mjs
//   supabase functions deploy ranked-ascent
//
// Rebuild and redeploy whenever a new season pins a new game version (ranked_seasons.engine_version):
// the function refuses a season whose version is not the engine it carries.
// (SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are given to every function by Supabase.)
//
// POST, signed in (the Authorization header the game's client sends), JSON body:
//   { action: 'create',  season, name, gender, path }  -> { revision: 0, lastAt, state }
//   { action: 'open',    season }                      -> { revision, lastAt, state }
//   { action: 'segment', season, segment }             -> { revision, lastAt, state, matched, refused, tribulation }
//   { action: 'board',   season, on }                  -> { hidden }: leave the board, or come back to it
// Every answer also has `now`, the server's clock. `state` is always the player's copy (seed taken out). A refused segment answers 409 with the
// stored revision, so the page takes it and plays on from there.

import { createClient } from 'npm:@supabase/supabase-js@2';
// @ts-ignore: built by scripts/build-ranked-engine.mjs, plain JS without types.
import * as engine from './engine.js';
import { readCapped, tooBigByHeader } from './body.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
/** The biggest body accepted, in bytes: a full segment of commands with room to spare. */
const MAX_BODY = 1_000_000;

/** Every answer carries the server's time, so the page plays on the server's clock (segments may not end after it). */
const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify({ ...body, now: Date.now() }), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

function randomSeed(): number {
  const a = new Int32Array(1);
  crypto.getRandomValues(a);
  return a[0] || 1;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Not here.' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anon || !service) return json({ error: 'Not set up.' }, 500);
  // Too big by its own say-so: refused before the sign-in check costs anything (fair-play audit F9).
  if (tooBigByHeader(req, MAX_BODY)) return json({ error: 'Too big: send segments more often.' }, 413);

  // Who is asking: the signed-in player, proved by their own token.
  const auth = req.headers.get('Authorization') ?? '';
  const asPlayer = createClient(url, anon, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: who } = await asPlayer.auth.getUser();
  const userId = who?.user?.id;
  if (!userId) return json({ error: 'Sign in first.' }, 401);

  // Read no more than MAX_BODY bytes, whatever the header said.
  const read = await readCapped(req, MAX_BODY);
  if (!read.ok) return json({ error: read.status === 413 ? 'Too big: send segments more often.' : 'Not JSON.' }, read.status);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(read.text);
  } catch {
    return json({ error: 'Not JSON.' }, 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Not JSON.' }, 400);

  const db = createClient(url, service, { auth: { persistSession: false } });
  const now = Date.now();

  // The season must be open now, and pinned to the engine this function carries.
  const seasonId = typeof body.season === 'string' ? body.season : '';
  const { data: season } = await db.from('ranked_seasons').select('*').eq('id', seasonId).maybeSingle();
  if (!season) return json({ error: 'No such season.' }, 404);
  if (now < Date.parse(season.starts_at) || now >= Date.parse(season.ends_at)) return json({ error: 'The season is not open.' }, 409);
  if (season.engine_version !== engine.RANKED_ENGINE_VERSION)
    return json({ error: `This season plays on version ${season.engine_version}; the server has ${engine.RANKED_ENGINE_VERSION}.` }, 503);

  if (body.action === 'create') {
    const choice = { name: body.name, gender: body.gender, path: body.path };
    const why = engine.choiceBlocker(choice);
    if (why) return json({ error: `Choose ${why}.` }, 400);
    const seed = randomSeed();
    const born = engine.newRankedCharacter(seed, now, choice);
    const player = engine.forPlayer(born.json);
    const { data: made, error } = await db.rpc('ranked_begin', {
      p_user: userId, p_season: seasonId, p_seed: seed, p_full: born.json, p_player: player, p_hash: born.hash,
      p_last_at: now, p_name: born.state.player.name, p_realm: born.state.player.realm, p_stage: born.state.player.stage,
    });
    if (error) return json({ error: 'Could not store the character.' }, 500);
    if (!made) return json({ error: 'You already have a character this season.' }, 409);
    return json({ revision: 0, lastAt: now, state: player });
  }

  if (body.action === 'open') {
    const { data: char } = await db.from('ranked_characters').select('revision, state, last_at').eq('user_id', userId).eq('season', seasonId).maybeSingle();
    if (!char) return json({ error: 'No character this season yet.' }, 404);
    return json({ revision: char.revision, lastAt: Number(char.last_at), state: char.state });
  }

  // Off the board, or back on it, by the player's own choice; the character is kept and checked as before.
  // A blocked account stays off whatever it asks (migration 036, ranked_keep_blocked_hidden).
  if (body.action === 'board') {
    if (typeof body.on !== 'boolean') return json({ error: 'On the board, or off it?' }, 400);
    const { data: row, error } = await db.from('ranked_ascent').update({ hidden: !body.on }).eq('user_id', userId).eq('season', seasonId).select('hidden').maybeSingle();
    if (error) return json({ error: 'Could not change it.' }, 500);
    if (!row) return json({ error: 'No character this season yet.' }, 404);
    return json({ hidden: row.hidden });
  }

  if (body.action === 'segment') {
    let seg = body.segment as Record<string, unknown> | undefined;
    // Not a segment at all: refused before anything stored is read (fair-play audit F9).
    const shape = engine.segmentShapeBlocker(seg);
    if (shape) return json({ error: shape }, 400);
    // Both halves in one read (migration 050): read apart, two requests at once could take the state of
    // one moment with the clock of another, and be paid for the same hours twice.
    const { data: char, error: unread } = await db.rpc('ranked_load', { p_user: userId, p_season: seasonId });
    if (unread) return json({ error: 'Could not read the character.' }, 500);
    if (!char) return json({ error: 'No character this season yet.' }, 404);
    const secret = { state: char.full as string };
    const lastAt = Number(char.last_at);
    const stored = { revision: char.revision, lastAt, state: char.state };

    // A retried request: answer what was stored, apply nothing twice.
    if (seg && typeof seg.id === 'string') {
      const { data: seen } = await db.from('ranked_segments').select('result').eq('user_id', userId).eq('season', seasonId).eq('segment_id', seg.id).maybeSingle();
      if (seen) return json({ ...stored, ...seen.result, repeat: true });
    }
    // Too much for one request is done over several. Each piece is stored under the same revision, and the
    // page is told the segment is early, so it sends it again as it is.
    const storePiece = async (piece: { json: string; hash: string }, reached: number) => {
      await db.rpc('ranked_store_piece', {
        p_user: userId, p_season: seasonId, p_base: char.revision, p_from: lastAt, p_full: piece.json,
        p_player: engine.forPlayer(piece.json), p_hash: piece.hash, p_last_at: reached,
      });
    };
    if (seg!.base === char.revision && (seg!.endAt as number) <= now) {
      // Less what an earlier request already replayed of it.
      seg = engine.segmentLeft(seg, lastAt) as Record<string, unknown>;
      // A long time away first (rankedAscent.ts, awayStep).
      const step = engine.awayStep(secret.state, lastAt, seg, undefined, randomSeed());
      if (step) {
        await storePiece(step, step.lastAt);
        // "after the server" is what the page looks for (platform/rankedAscent.ts).
        return json({ error: 'Catching up on time away: this ends after the server has reached, so it goes again.' }, 409);
      }
    }
    const why = engine.segmentBlocker(seg, char.revision, lastAt, now);
    if (why) return json({ error: why, ...stored }, 409);

    let r;
    try {
      r = engine.replaySegment(secret.state, lastAt, seg, engine.RANKED_PLAY_BUDGET_MS, undefined, randomSeed(), now);
    } catch {
      // Play that cannot be replayed soundly (rankedAscent.ts, soundTotals): the character stays as it was.
      return json({ error: 'It could not be replayed', ...stored }, 409);
    }
    if (r.stoppedAt !== null) {
      await storePiece(r, r.stoppedAt);
      return json({ error: 'Part of the way through: this ends after the server has reached, so it goes again.' }, 409);
    }
    const player = engine.forPlayer(r.json);
    const result = { revision: char.revision + 1, lastAt: seg!.endAt, matched: r.matched, refused: r.refused, tribulation: r.tribulation };
    const { data: done, error } = await db.rpc('ranked_accept', {
      p_user: userId, p_season: seasonId, p_segment: seg!.id, p_base: char.revision, p_from: lastAt, p_full: r.json, p_player: player,
      p_hash: r.hash, p_last_at: seg!.endAt, p_realm: r.realm, p_stage: r.stage, p_result: result,
    });
    if (error) return json({ error: 'Could not store the segment.' }, 500);
    // Another tab moved the character on meanwhile: this segment was built on an old revision.
    if (done?.conflict) {
      const { data: fresh } = await db.from('ranked_characters').select('revision, state, last_at').eq('user_id', userId).eq('season', seasonId).maybeSingle();
      return json({ error: 'built on an old revision', revision: fresh?.revision, lastAt: Number(fresh?.last_at), state: fresh?.state }, 409);
    }
    // Firsts and season deeds, from this replay (src/engine/seasonMarks.ts). The segment is already
    // stored, so a failure here only waits for the next one, which checks them all again.
    if (!done?.repeat && (r.marks.firsts.length || r.marks.deeds.length)) {
      await db.rpc('ranked_marks', { p_user: userId, p_season: seasonId, p_firsts: r.marks.firsts, p_deeds: r.marks.deeds });
    }
    return json({ ...result, state: player });
  }

  return json({ error: 'No such action.' }, 400);
});
