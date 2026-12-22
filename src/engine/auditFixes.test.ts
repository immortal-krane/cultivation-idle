import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KILLS_FREE, KILLS_PER_PLAYED_SEC } from '../data/heavenlyRanking';

// The security audit of 2026-12-01 (supabase/migrations/029_audit_fixes.sql): the server keeps the
// guards it found missing. Postgres does not run in these tests, so they read the migration.

const SQL = readFileSync('supabase/migrations/029_audit_fixes.sql', 'utf8');
const WEBHOOK = readFileSync('supabase/functions/supporter-webhook/index.ts', 'utf8');

/** The body of one function in the migration, from its `create` to the closing `$$;`. */
function body(name: string, sql = SQL): string {
  const from = sql.indexOf(`function public.${name}(`);
  expect(from, name).toBeGreaterThan(-1);
  return sql.slice(from, sql.indexOf('$$;', sql.indexOf('$$', from) + 2));
}

describe('migration 029 is where these functions last change', () => {
  it('has no later migration that redefines them without these guards', () => {
    const later = readdirSync('supabase/migrations').filter((f) => /^\d{3}_/.test(f) && Number(f.slice(0, 3)) > 29);
    for (const f of later) {
      const text = readFileSync(`supabase/migrations/${f}`, 'utf8');
      // 050 changes the speed limit and keeps 029's guard, proved below.
      if (f.startsWith('050_')) continue;
      for (const name of ['ranking_speed_limit', 'claim_expedition_share', 'claim_sect_order_share', 'record_supporter_purchase', 'record_supporter_refund']) {
        expect(text.includes(`function public.${name}(`), `${f} redefines ${name}: carry 029's guard over`).toBe(false);
      }
    }
  });
});

describe('Supporter Pack: one order per payment', () => {
  it('keeps every payment, and a refund even before its purchase', () => {
    expect(SQL).toMatch(/create table if not exists public\.supporter_orders/);
    expect(SQL).toMatch(/revoke all on public\.supporter_orders from anon, authenticated;/);
    // A refund that comes first is inserted, not only updated.
    expect(body('record_supporter_refund')).toMatch(/insert into public\.supporter_orders as o \(order_id, refunded\) values \(refunded_order, true\)/);
    // A purchase never clears a refund already recorded.
    expect(body('record_supporter_purchase')).not.toMatch(/refunded\s*=\s*false/);
    // The pack stays open while any order is not refunded.
    expect(body('supporter_settle')).toMatch(/where user_id = buyer and not refunded/);
  });

  it('lets only the webhook record a payment', () => {
    for (const name of ['record_supporter_purchase(uuid, text)', 'record_supporter_refund(text)', 'supporter_settle(uuid)']) {
      expect(SQL).toContain(`revoke all on function public.${name} from public, anon, authenticated;`);
    }
    expect(SQL).toContain('grant execute on function public.record_supporter_purchase(uuid, text) to service_role;');
    expect(SQL).toContain('grant execute on function public.record_supporter_refund(text) to service_role;');
    expect(SQL).not.toMatch(/grant execute on function public\.supporter_settle/);
  });

  it('has the webhook go through those functions, not write the row itself', () => {
    expect(WEBHOOK).toContain("rpc('record_supporter_purchase'");
    expect(WEBHOOK).toContain("rpc('record_supporter_refund'");
    expect(WEBHOOK).not.toMatch(/from\('supporters'\)\.(upsert|update|insert)/);
  });
});

// The speed limit was last written by 050 (security audit, 2026-12-22): what 029 found missing must stand there.
const SQL50 = readFileSync('supabase/migrations/050_own_rows_and_season_store.sql', 'utf8').replace(/\r\n/g, '\n');

describe('migration 050: rows are their own account’s', () => {
  it('asks whose row it is before any other trigger on the two boards, as the asking role', () => {
    for (const table of ['cultivators', 'player_sects']) expect(SQL50).toContain(`create trigger a_own_row before insert or update on public.${table}`);
    expect(body('own_row_only', SQL50)).toMatch(/current_user in \('anon', 'authenticated'\) and new\.user_id is distinct from auth\.uid\(\)/);
    expect(body('own_row_only', SQL50)).not.toMatch(/security definer/);
  });

  it('lets only the season’s server store play, each piece from where the last ended', () => {
    for (const fn of ['ranked_load', 'ranked_store_piece', 'ranked_accept']) {
      expect(SQL50).toMatch(new RegExp(`revoke all on function public\\.${fn}\\([^)]*\\) from public, anon, authenticated;`));
      expect(SQL50).toMatch(new RegExp(`grant execute on function public\\.${fn}\\([^)]*\\) to service_role;`));
    }
    expect(body('ranked_store_piece', SQL50)).toContain('and revision = p_base and last_at = p_from;');
  });

  it('a refused standing leaves no numbers for the next to be measured by', () => {
    expect(body('ranking_speed_limit', SQL50)).toContain('values (new.user_id, new.slot, new.realm, 0, 0, 0, null, 1,');
  });
});

describe('kills on a slot’s first ranking row', () => {
  const trigger = body('ranking_speed_limit', SQL50);

  it('holds the same ceiling as the game when the row says how long it has played', () => {
    expect(trigger).toContain(`${KILLS_FREE} + ${KILLS_PER_PLAYED_SEC} * new.played`);
  });

  it('holds a first row that leaves out time played to one window’s kills', () => {
    expect(trigger).toMatch(/max_kills := case when new\.played is not null then \d+ \+ \d+ \* new\.played else 7200 end;/);
    // The first-row check is no longer skipped when played is missing.
    expect(trigger).not.toMatch(/if new\.played is not null and new\.kills >/);
  });

  it('counts kills from none on a record that has no kills yet', () => {
    expect(trigger).toContain('max_kills := coalesce(w.kills, 0) + 7200 * (1 + floor(hours));');
    expect(trigger).not.toMatch(/elsif w\.kills is not null/);
  });
});

describe('a sect share is claimed once, even by two claims at the same moment', () => {
  it('holds the expedition seat it claims, and refuses one already claimed', () => {
    const fn = body('claim_expedition_share');
    expect(fn).toMatch(/for update of x, p;/);
    expect(fn).toMatch(/set claimed = true where expedition_id = e\.id and user_id = me and not claimed;\s*if not found then return null; end if;/);
  });

  it('holds the hand-in row it claims, and refuses a week already claimed', () => {
    const fn = body('claim_sect_order_share');
    expect(fn).toMatch(/for update of h;/);
    expect(fn).toMatch(/set claimed = true where user_id = me and week = wk and not claimed;\s*if not found then raise exception 'order not filled'; end if;/);
  });

  it('still lets every signed-in player claim', () => {
    expect(SQL).toContain('grant execute on function public.claim_expedition_share(smallint), public.claim_sect_order_share(smallint) to authenticated;');
  });
});

describe('migration 030: Calamity names, play statistics, reminder addresses', () => {
  const SQL29 = readFileSync('supabase/migrations/030_audit_fixes_names_stats_push.sql', 'utf8');
  const SENDER = readFileSync('supabase/functions/send-reminders/index.ts', 'utf8');

  it('names a striker only from their own cultivator on the ranking, never from what the game sends', () => {
    const fn = SQL29.slice(SQL29.indexOf('function public.strike_calamity('), SQL29.indexOf('$$;', SQL29.indexOf('function public.strike_calamity(')));
    expect(fn).toMatch(/where c\.user_id = me and not c\.hidden and not exists \(select 1 from public\.ranking_blocked b where b\.user_id = me\)/);
    expect(fn).toContain("name = left(coalesce(nullif(trim(shown), ''), 'A cultivator'), 24)");
    expect(fn).not.toMatch(/trim\(as_name\)/);
  });

  it('keeps at most 5,000 statistics rows a day, well above the busiest day', () => {
    expect(SQL29).toContain('if so_far > 5000 then return null; end if;');
    expect(SQL29).toMatch(/create trigger play_stats_cap before insert on public\.play_stats/);
    expect(SQL29).toMatch(/revoke all on public\.play_stats_days from anon, authenticated;/);
  });

  it('stores and sends reminders only to the push services browsers use', () => {
    const between = (text: string, open: string, close: string) => {
      const from = text.indexOf(open) + open.length;
      return text.slice(from, text.indexOf(close, from));
    };
    const sqlList = between(SQL29, "endpoint ~ '^https://(", ")/'");
    const tsList = between(SENDER, 'const PUSH_SERVICE = /^https:\\/\\/(', ')\\//;');
    expect(tsList, 'the sender and the database accept the same services').toBe(sqlList);
    const ok = new RegExp(`^https://(${sqlList})/`);
    for (const url of ['https://fcm.googleapis.com/fcm/send/abc', 'https://updates.push.services.mozilla.com/wpush/v2/abc', 'https://web.push.apple.com/abc', 'https://wns2-par02p.notify.windows.com/w/?token=abc']) {
      expect(ok.test(url), url).toBe(true);
    }
    for (const url of ['https://evil.example/fcm.googleapis.com/', 'https://fcm.googleapis.com.evil.example/x', 'https://127.0.0.1/x', 'http://fcm.googleapis.com/x']) {
      expect(ok.test(url), url).toBe(false);
    }
    expect(SQL29).toContain("if not public.push_endpoint_ok(sub_endpoint) then raise exception 'not a push service'; end if;");
    expect(SENDER).toContain('timeout: 10_000');
  });
});
