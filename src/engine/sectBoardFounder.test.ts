import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Migration 031 (security audit, 2026-12-01): a sect on the board stands on its founder's standing.
// Postgres does not run in these tests, so they read the migration.

const SQL = readFileSync('supabase/migrations/031_sect_board_follows_founder.sql', 'utf8');

describe('the sects board follows the founder', () => {
  it('refuses a sect with no standing beside it, and takes its founder and realm from that standing', () => {
    expect(SQL).toMatch(/create trigger player_sects_follow_founder before insert or update on public\.player_sects/);
    expect(SQL).toMatch(/where c\.user_id = new\.user_id and c\.slot = new\.slot/);
    expect(SQL).toMatch(/new\.founder := left\(standing\.name, 24\)/);
    expect(SQL).toMatch(/new\.realm := standing\.realm/);
  });

  it('holds might to ten times the founder’s capped power', () => {
    expect(SQL).toMatch(/new\.might > 10 \* standing\.power::numeric \+ 1000000/);
  });

  it('takes a sect down with its standing, and hides it with its standing', () => {
    expect(SQL).toMatch(/after delete or update of hidden on public\.cultivators/);
    expect(SQL).toMatch(/delete from public\.player_sects where user_id = old\.user_id and slot = old\.slot/);
    expect(SQL).toMatch(/set hidden = true where user_id = new\.user_id and slot = new\.slot/);
  });

  it('keeps its functions out of players’ reach', () => {
    for (const f of ['sect_follows_founder', 'founder_takes_sect']) {
      expect(SQL).toContain(`revoke all on function public.${f}() from public, anon, authenticated;`);
      expect(SQL).toMatch(new RegExp(`function public\\.${f}\\(\\)[\\s\\S]*?security definer\\s+set search_path = ''`));
    }
  });
});
