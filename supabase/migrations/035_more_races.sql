-- Ascendant Dao: twelve more races (roadmap stage 63, batches 1 to 3; src/data/races.ts, docs/RACES-PLAN.md):
-- the Ghost Cultivator, the Phoenixkin, the Moon Hare Spirit, the Spirit Beastkin, the Verdant Spirit, the
-- Stoneborn, the Jiaoren Pearlfolk, the Gu Spirit, the Dragonkin, the Dreamborn, the Paper Spirit and the
-- Awakened Artifact. The ranking
-- (005) and the friends' cards (026) refused any race but the first four, so a cultivator of a new
-- race could neither stand on the ranking nor show a card.
--
-- Run BEFORE the build with the new races goes live. Safe to run more than once, and while players
-- are online. A test (src/engine/worldBelow.test.ts) checks every race the game knows is in the last
-- list here.

alter table public.cultivators drop constraint if exists cultivators_race_check;
alter table public.cultivators add constraint cultivators_race_check
  check (race in ('human', 'demon', 'divine', 'fox', 'ghost', 'phoenix', 'hare', 'beastkin', 'verdant', 'stoneborn', 'jiaoren', 'guspirit', 'dragonkin', 'dreamborn', 'paper', 'artifact'));

alter table public.profiles drop constraint if exists profiles_race_check;
alter table public.profiles add constraint profiles_race_check
  check (race in ('human', 'demon', 'divine', 'fox', 'ghost', 'phoenix', 'hare', 'beastkin', 'verdant', 'stoneborn', 'jiaoren', 'guspirit', 'dragonkin', 'dreamborn', 'paper', 'artifact'));

-- Put your own card up, or bring it up to date (026, unchanged but for the races it takes).
create or replace function public.publish_profile(
  p_title text, p_realm int, p_stage int, p_race text, p_path text, p_achievements int,
  p_element text, p_alignment text, p_gender text, p_status int
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  if p_realm is null or p_realm not between 0 and 99
     or p_stage is null or p_stage not between 0 and 9
     or p_achievements is null or p_achievements not between 0 and 1000
     or p_race is null or p_race not in ('human', 'demon', 'divine', 'fox', 'ghost', 'phoenix', 'hare', 'beastkin', 'verdant', 'stoneborn', 'jiaoren', 'guspirit', 'dragonkin', 'dreamborn', 'paper', 'artifact')
     or p_path is null or p_path !~ '^[a-zA-Z0-9_]{1,24}$'
     or (p_element is not null and p_element not in ('metal', 'wood', 'water', 'fire', 'earth'))
     or p_alignment is null or p_alignment not in ('righteous', 'neutral', 'demonic')
     or (p_gender is not null and p_gender not in ('male', 'female'))
     or (p_status is not null and p_status not between 0 and 63)
     or (p_title is not null and (char_length(p_title) > 40 or p_title ~ '[[:cntrl:]]'))
  then raise exception 'bad profile'; end if;

  insert into public.profiles as pr (user_id, title, realm, stage, race, path, achievements, element, alignment, gender, status)
    values (me, p_title, p_realm, p_stage, p_race, p_path,
            -- No more than the game has (migration 025), as on the ranking: held, not refused.
            least(p_achievements, public.ranking_achievement_ceiling(p_realm, 6)),
            p_element, p_alignment, p_gender, p_status)
  on conflict (user_id) do update set
    title = excluded.title, realm = excluded.realm, stage = excluded.stage, race = excluded.race, path = excluded.path,
    achievements = excluded.achievements, element = excluded.element, alignment = excluded.alignment,
    gender = excluded.gender, status = excluded.status, updated_at = now();
end;
$$;
