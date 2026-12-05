import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BOND_RANKS, bondRankOf, nextBondNeeds } from '../data/bonds';
import { CARD_ALIGNMENTS, CARD_ELEMENTS, CARD_GENDERS, CARD_RACES, cleanCard } from '../data/profileCard';
import { PROFILE_STATUSES } from '../data/profileStatus';
import { RACES } from '../data/races';
import { REALMS } from '../data/realms';
import { isMissingOnServer } from '../platform/friends';
import { Game } from './game';
import { createInitialState } from './state';
import { rankingRow } from './systems/heavenlyRanking';
import { profileCardOf } from './systems/profileCard';

// Profile cards and friendship ranks (supabase/migrations/026_profiles_and_bonds.sql).

const SQL = readFileSync('supabase/migrations/026_profiles_and_bonds.sql', 'utf8');
// Comments are not code: what the file says about itself must not satisfy a check on what it does.
const CODE = SQL.replace(/--.*$/gm, '');

function cultivator(): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'Lin Yuan', gender: 'male', root: { grade: 'earth', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  return g;
}

describe('the migration', () => {
  it('is safe to run again', () => {
    expect(CODE).not.toMatch(/create table (?!if not exists)/i);
    expect(CODE).not.toMatch(/create (?!or replace)function/i);
    expect(CODE).not.toMatch(/add column (?!if not exists)/i);
    expect(CODE).toContain('alter table public.cultivators drop constraint if exists cultivators_card_status');
  });

  it('puts row level security on the new table and gives players no direct access', () => {
    expect(CODE).toContain('alter table public.profiles enable row level security');
    expect(CODE).toContain('revoke all on public.profiles from anon, authenticated');
    expect(CODE).not.toMatch(/grant\s+(all|select|insert|update|delete)[^;]*on public\.profiles/i);
    expect(CODE).not.toMatch(/create policy/i);
  });

  it('only lets signed-in players call its functions, which run with an empty search path', () => {
    const fns = [...CODE.matchAll(/create or replace function public\.(\w+)/g)].map((m) => m[1]);
    expect([...fns].sort()).toEqual(['bond_rank', 'friend_profile', 'my_friend_bonds', 'publish_profile']);
    expect([...CODE.matchAll(/set search_path = ''/g)]).toHaveLength(fns.length);
    expect([...CODE.matchAll(/security definer/g)]).toHaveLength(3);
    const grant = CODE.slice(CODE.indexOf('grant execute'));
    expect(grant).toMatch(/to authenticated;\s*$/);
    expect(grant).not.toMatch(/\banon\b|bond_rank/);
    expect(CODE).toMatch(/revoke execute on function[\s\S]*public\.bond_rank\(int, int, int\) from public, anon, authenticated/);
  });

  it('only ever reads and writes the caller’s own rows', () => {
    expect(CODE).toContain('values (me,');
    expect(CODE).toContain('where f.user_id = auth.uid()');
    expect(CODE).toMatch(/friend = auth\.uid\(\)\s+or exists \(select 1 from public\.friends f where f\.user_id = auth\.uid\(\) and f\.friend_id = friend\)/);
  });

  it('takes no free text: every column is a number or a fixed word', () => {
    // The cards' race list is migration 035's now, which replaced 026's.
    const races = readFileSync('supabase/migrations/035_more_races.sql', 'utf8').replace(/--.*$/gm, '');
    for (const r of RACES) expect(races).toContain(`'${r.id}'`);
    for (const e of CARD_ELEMENTS) expect(CODE).toContain(`'${e}'`);
    for (const a of CARD_ALIGNMENTS) expect(CODE).toContain(`'${a}'`);
    for (const g of CARD_GENDERS) expect(CODE).toContain(`'${g}'`);
    expect([...CARD_RACES].sort()).toEqual(RACES.map((r) => r.id).sort());
    // The status is a number into the list, which has room to grow to 64.
    expect(PROFILE_STATUSES.length).toBeLessThanOrEqual(64);
    expect(CODE).toContain('status between 0 and 63');
    expect(REALMS.length).toBeLessThanOrEqual(100);
    expect(CODE).not.toMatch(/\b(bio|about|message|description)\b/i);
  });

  it('adds the card columns to the ranking’s own insert and update grants only', () => {
    expect(CODE).toContain('grant insert (element, alignment, gender, status) on public.cultivators to authenticated');
    expect(CODE).toContain('grant update (element, alignment, gender, status) on public.cultivators to authenticated');
    expect(CODE).not.toMatch(/hidden/);
  });
});

describe('friendship ranks', () => {
  it('uses the thresholds in the SQL function', () => {
    const rows = [...CODE.matchAll(/when days >= (\d+) and least\(given, received\) >= (\d+) then (\d)/g)].map((m) => ({ days: +m[1], gifts: +m[2], rank: +m[3] }));
    expect(rows).toHaveLength(BOND_RANKS.length - 1);
    for (const r of rows) {
      expect(BOND_RANKS[r.rank].days).toBe(r.days);
      expect(BOND_RANKS[r.rank].gifts).toBe(r.gifts);
    }
  });

  it('needs time and gifts both ways, so one person cannot raise it alone', () => {
    expect(bondRankOf(0, 0, 0)).toBe(0);
    // All the gifts in the world one way, and nothing back.
    expect(bondRankOf(500, 400, 0)).toBe(0);
    // Gifts both ways, but no time.
    expect(bondRankOf(0, 400, 400)).toBe(0);
    expect(bondRankOf(3, 1, 1)).toBe(1);
    expect(bondRankOf(14, 5, 5)).toBe(2);
    expect(bondRankOf(45, 15, 40)).toBe(3);
    expect(bondRankOf(120, 40, 40)).toBe(4);
    expect(bondRankOf(120, 40, 39)).toBe(3);
  });

  it('says what the next rank needs', () => {
    expect(nextBondNeeds({ rank: 0, days: 1, gifts_given: 1, gifts_received: 0 })).toBe('Companion on the Road: 2 more days as friends, 1 more from them, opened by you.');
    expect(nextBondNeeds({ rank: 4, days: 200, gifts_given: 50, gifts_received: 50 })).toBeNull();
  });
});

describe('profile cards', () => {
  it('are built from the game, with a status only from the list', () => {
    const g = cultivator();
    g.state.player.profileStatus = 1;
    const c = profileCardOf(g);
    expect(c).toMatchObject({ name: 'Lin Yuan', race: 'human', path: 'jian', gender: 'male', element: 'wood', status: 1 });
    g.state.player.profileStatus = 999;
    expect(profileCardOf(g).status).toBeNull();
    expect(cleanCard(c)).toEqual({ ...c, status: 1 === c.status ? 1 : null });
  });

  it('go up on the ranking row with the same fields', () => {
    const g = cultivator();
    g.state.player.profileStatus = 3;
    const row = rankingRow(g);
    expect(row).toMatchObject({ element: 'wood', alignment: 'neutral', gender: 'male', status: 3 });
  });

  it('are checked on the way in: anything that is not on the list is refused', () => {
    const ok = profileCardOf(cultivator());
    expect(cleanCard({ ...ok, element: 'void' })).toBeNull();
    expect(cleanCard({ ...ok, alignment: 'evil' })).toBeNull();
    expect(cleanCard({ ...ok, path: '<script>' })).toBeNull();
    expect(cleanCard({ ...ok, realm: -1 })).toBeNull();
    expect(cleanCard({ ...ok, race: 'dragon' })).toBeNull();
    expect(cleanCard(null)).toBeNull();
    // A status number from a newer game is shown as none, not as a crash.
    expect(cleanCard({ ...ok, status: 40 })?.status).toBeNull();
  });
});

describe('a server without the migration', () => {
  it('is told apart from one that could not be reached', () => {
    expect(isMissingOnServer({ code: 'PGRST202' })).toBe(true);
    expect(isMissingOnServer({ code: 'PGRST204', message: "Could not find the 'element' column of 'cultivators' in the schema cache" })).toBe(true);
    expect(isMissingOnServer({ code: '42703', message: 'column cultivators.element does not exist' })).toBe(true);
    expect(isMissingOnServer({ message: 'Failed to fetch' })).toBe(false);
    expect(isMissingOnServer(null)).toBe(false);
  });
});
