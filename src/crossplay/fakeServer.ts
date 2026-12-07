/**
 * A pretend Supabase project for the cross-edition tests: the `saves` table and the receipts, with the
 * rules the real one has and nothing more. Used only by tests and the shared-vector export; never
 * shipped (nothing outside *.test.ts imports it).
 *
 * What it keeps faithful, because the cases depend on it:
 * - `updated_at` is written by the server on every write (migration 002), never by the client.
 * - An update over a stamp that is no longer the row's changes nothing and returns no rows (cloudSaves.ts).
 * - An insert over an existing slot fails with 23505.
 * - JSONB does not keep key order: rows come back with every object's keys reordered.
 * - claim_commission answers a retry with the same receipt (migration 034); open/settle as in 019.
 * - A reply can be lost after the server acted (`dropNextReply`), as a dropped connection does.
 */
import { COMMISSIONS } from '../data/commissions';

type Raw = Record<string, unknown>;
interface Row {
  user_id: string;
  slot: number;
  data: Raw;
  save_version: number;
  character_name: string | null;
  realm: number;
  stage: number;
  play_sec: number;
  updated_at: string;
}
interface ReceiptRow {
  id: number;
  user_id: string;
  slot: number;
  kind: string;
  commission: string | null;
  week: string;
  created_at: string;
  settled_at: string | null;
}

/** JSONB's view of an object: keys in an order of its own (here, reversed alphabetical), deep. */
function jsonb(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(jsonb);
  if (!v || typeof v !== 'object') return v;
  const out: Raw = {};
  for (const k of Object.keys(v).sort().reverse()) out[k] = jsonb((v as Raw)[k]);
  return out;
}

export class NetworkDropped extends Error {
  constructor() {
    super('The connection dropped before the server answered.');
  }
}

export class FakeServer {
  rows = new Map<string, Row>();
  receipts: ReceiptRow[] = [];
  private micro = Date.parse('2026-12-04T10:00:00Z') * 1000;
  private nextReceipt = 1;
  week = '2026-49';
  /** The next call is carried out on the server, and its answer lost on the way back. */
  dropNextReply = false;
  user = 'test-user-a';

  /** A server timestamp, to the microsecond, as Postgres writes timestamptz. */
  private now(): string {
    this.micro += 1_000_123;
    const ms = Math.floor(this.micro / 1000);
    const us = String(this.micro % 1000).padStart(3, '0');
    return new Date(ms).toISOString().replace('Z', `${us}+00:00`);
  }

  private key(user: string, slot: number) {
    return `${user}:${slot}`;
  }

  private reply<T>(value: T): T {
    if (this.dropNextReply) {
      this.dropNextReply = false;
      throw new NetworkDropped();
    }
    return value;
  }

  /** The row as the account holds it, for a test to look at. */
  row(slot: number, user = this.user): Row | undefined {
    return this.rows.get(this.key(user, slot));
  }

  /** The supabase-js surface cloudSaves.ts and receipts.ts use. */
  client() {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const server = this;
    return {
      from(table: string) {
        if (table !== 'saves') throw new Error(`no table ${table}`);
        return server.query();
      },
      async rpc(fn: string, args: Raw) {
        try {
          return { data: server.reply(server.call(fn, args)), error: null };
        } catch (e) {
          if (e instanceof NetworkDropped) throw e;
          return { data: null, error: { message: (e as Error).message, code: 'P0001' } };
        }
      },
    };
  }

  private call(fn: string, args: Raw): unknown {
    const me = this.user;
    const json = (r: ReceiptRow) => ({ id: r.id, kind: r.kind, commission: r.commission, week: r.week, at: r.created_at, settled: r.settled_at !== null, gift_kind: null, gift_line: null, from_name: null, outcome: null });
    if (fn === 'claim_commission') {
      const slot = args.for_slot as number;
      const which = args.which as string;
      // As migration 034: only an errand the game has, only for a cultivator this account has.
      if (!Object.prototype.hasOwnProperty.call(COMMISSIONS, which)) throw new Error('no such errand');
      if (!this.rows.has(this.key(me, slot))) throw new Error('no such cultivator');
      let r = this.receipts.find((x) => x.user_id === me && x.slot === slot && x.kind === 'commission' && x.commission === which && x.week === this.week);
      if (!r) {
        r = { id: this.nextReceipt++, user_id: me, slot, kind: 'commission', commission: which, week: this.week, created_at: this.now(), settled_at: null };
        this.receipts.push(r);
      }
      return json(r);
    }
    if (fn === 'open_receipts') return this.receipts.filter((r) => r.user_id === me && r.slot === args.for_slot && !r.settled_at).map(json);
    if (fn === 'settle_receipts') {
      for (const r of this.receipts) if (r.user_id === me && (args.ids as number[]).includes(r.id) && !r.settled_at) r.settled_at = this.now();
      return null;
    }
    throw new Error(`could not find the function ${fn}`);
  }

  private query() {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const server = this;
    const filters: [string, unknown][] = [];
    let op: 'select' | 'insert' | 'update' | 'delete' = 'select';
    let payload: Raw | null = null;
    const match = (r: Row) => filters.every(([k, v]) => (r as unknown as Raw)[k] === v);
    const rowOut = (r: Row) => ({ ...r, data: jsonb(r.data) });
    const run = () => {
      if (op === 'select') return { data: [...server.rows.values()].filter(match).map(rowOut), error: null };
      if (op === 'delete') {
        for (const [k, r] of server.rows) if (match(r)) server.rows.delete(k);
        return { data: [], error: null };
      }
      const p = payload!;
      if (op === 'insert') {
        const k = server.key(p.user_id as string, p.slot as number);
        if (server.rows.has(k)) return { data: null, error: { code: '23505', message: 'duplicate key' } };
        const r = { ...(p as unknown as Row), data: JSON.parse(JSON.stringify(p.data)), updated_at: server.now() };
        server.rows.set(k, r);
        return { data: [{ updated_at: r.updated_at }], error: null };
      }
      const hit = [...server.rows.values()].filter(match);
      for (const r of hit) Object.assign(r, { ...(p as unknown as Row), data: JSON.parse(JSON.stringify(p.data)), updated_at: server.now() });
      return { data: hit.map((r) => ({ updated_at: r.updated_at })), error: null };
    };
    const b = {
      // The real client takes the columns to return; the fake returns what it has.
      select(_columns?: string) {
        return b;
      },
      insert(row: Raw) {
        op = 'insert';
        payload = row;
        return b;
      },
      update(row: Raw) {
        op = 'update';
        payload = row;
        return b;
      },
      delete() {
        op = 'delete';
        return b;
      },
      eq(k: string, v: unknown) {
        filters.push([k, v]);
        return b;
      },
      order() {
        return b;
      },
      async maybeSingle() {
        const r = run();
        return server.reply({ data: (r.data as unknown[])?.[0] ?? null, error: r.error });
      },
      then(resolve: (v: unknown) => void, reject: (e: unknown) => void) {
        try {
          resolve(server.reply(run()));
        } catch (e) {
          reject(e);
        }
      },
    };
    return b;
  }
}
