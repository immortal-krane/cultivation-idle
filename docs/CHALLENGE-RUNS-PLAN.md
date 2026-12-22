# Challenge lives: a discipline taken at the wheel

**Status, checked 2026-12-22:** built and live. Its last open questions were answered 2026-12-22 (at the end).

Asked by Dreamare (2026-12-04): "To encourage reincarnating more often, having challenge runs with
special rewards under a given set of conditions could be interesting", with three examples: no luck,
no equipment, no technique scrolls. Owner asked for a plan 2026-12-04. Checked against the code
and measured 2026-12-05; the owner's calls answered the same day. **Built 2026-12-05** (worktree
`roadmap-unbuilt-features-994cc1`, uncommitted, save 163): see "Built" below.

## The idea

At the wheel you may take **one discipline** for the coming life: a rule the whole life keeps, with a
goal. Keep it to its goal and its reward is yours in every life after, once. Break it or give it up
and the life goes on as an ordinary one, with nothing lost.

- **Chosen** on the Rebirth screen, in a "A discipline for this life" panel beside the Echoes and the
  Vows: None (the default) or one discipline, each card saying its rule, its goal and its reward in
  one line each.
- **Held beside a Vow, not instead of one.** A Vow (from life 5) is a hardship paid in imprints; a
  discipline is a rule with a goal and a lasting reward. A player may swear both; the cards say so.
- **Shown** on the Legacy page while it is held: the rule, the goal and how far you are, and a
  "Give up the discipline" button (a confirm: the reward is not earned this life; nothing else changes).
- **Kept** in the Chronicle: "You took up the discipline of No Star", "You kept the discipline…",
  "You set the discipline down."
- **Each reward comes once.** The card shows "Kept in life 7" from then on. Harder second tiers are a
  later step (see "Open").
- A discipline is a rule the engine enforces, not a promise: what it forbids is refused with a line
  saying why ("Your discipline of Bare Hands: nothing in them this life").
- **Not in a Ranked Ascent season.** A season cultivator has no legacy, so the panel never shows there.

## The three disciplines

| Discipline | The rule, all life | The goal | The reward, in every life after |
| --- | --- | --- | --- |
| **No Star** | Birth luck is 0, and effective luck stays 0: no Fated birth, no luck from gear, Daos, bodies or the day's fortune. **Hardened by misfortune does not pay while the discipline is held** (measured: with it, the life comes out faster). | Reach **Grade 6 · Spirit Severing** (measured: 1.22x a life's time). | Birth luck may roll and be raised to **110** (from 100). Effective luck keeps its 150 ceiling. |
| **Bare Hands** | No weapon, robe or treasure may be worn (the three gear slots; a natal treasure is worn gear too), and the starting weapon and robe go in the ring. Puppets, beasts, gathering tools and techniques are allowed. | Defeat the **Fallen Divine General** bare, from **Grade 6 · Spirit Severing** on (measured: bare, only the fist path wins at Nascent Soul; every path wins at Spirit Severing). | **Tempering speed +10%** on the Body Road. A body that fought bare. |
| **Self-Taught** | No technique scroll or jade slip may be read, and no art is bought from a sect pavilion. Arts come only from walking a path: its innate arts, a route's signature art, a changed form of an art you hold, and arts carried from the last life. Cultivation manuals and methods are allowed. | Any combat path to **level 50**. | **Innate arts gain mastery 15% faster.** The arts a path teaches you master a little sooner, on every path. (Owner, 2026-12-05: the smaller reward, since the rule costs little; it was a fifth belt slot.) |

Why these three: they are Dreamare's own, each forbids a different part of the game (fortune, gear,
learning), and each reward belongs to what was given up. The goals sit early in a life, around
Nascent Soul, so a discipline is a few days of a life, not a whole one.

**Measured 2026-12-05** ([DISCIPLINE_REPORT.md](DISCIPLINE_REPORT.md), 40 seeds, Human root, sword
path, a prepared player; the rules are in the balance sim as `SimRule`, `src/engine/balance/sim.ts`).
The target was a goal where the discipline costs a life about a quarter more time.

| Discipline | To Nascent Soul | To Spirit Severing | What it means |
| --- | --- | --- | --- |
| None | 25.5 h | 60.8 h | the measure |
| No Star, as drafted (misfortune +20%) | **0.97x**, 42 storms lost | not run | faster than no discipline at the median: the bonus outweighs the luck. The rule drops the bonus |
| No Star, without the bonus | 1.11x | **1.22x**, 177 storms lost, worst seed 213 h, 1 seed in 40 short at 300 h | the goal moves to Spirit Severing. The bad-luck tail is long; the card says so |
| Bare Hands, the climb | 1.06x | 1.09x | the climb barely notices: the cost is the fight |
| Bare Hands, the General | bare loses on 10 of 11 paths at every stage; only the fist wins | wins on every path, 1:30 to 6:50 | the goal moves to Spirit Severing. Bare Hands lands near 1.1x, under the target |
| Self-Taught | XP a minute 0.88-1.00x at Foundation, 0.91-1.05x at Nascent Soul | — | nearly free: 9 of a path's 11-15 arts to level 50 are innate, and scroll arts add little |

So: **No Star** is right at Spirit Severing without the misfortune bonus. **Bare Hands** is a real
wall at Nascent Soul and an easy win one realm later, so its cost is about 1.1x; the owner chooses
whether that is enough (see "Open"). **Self-Taught** costs almost nothing as written, and its reward
(a fifth belt slot, a quarter more arts for every life) is the largest of the three: as drafted it
would have given a permanent edge for no real effort. **Owner's call, 2026-12-05: keep the rule, smaller
reward** (innate arts master 15% faster; see the table above).

Side finding: the sword path, with realm gear and every art, lost to 6 of the 24 Foundation beasts in
the sim, where no other path lost one. Worth a look on its own, outside this plan.

## How it is built

- **State** (saves): `legacy.discipline: { id, life } | null` for the discipline held, and
  `legacy.disciplinesKept: Record<DisciplineId, number>` (the life each was kept in). Both carried
  through `rebirthState`. **Not `legacy.vow`**: that field already holds the Vow (a string id). Needs
  the next `SAVE_VERSION` with a migration; save 164 is shared by four open worktrees, so this takes
  whatever comes after them once they merge.
- **Data**: `src/data/disciplines.ts`, each discipline's id, name, icon, rule, goal and reward text,
  its goal check and its reward's modifiers. Adding one later is a data change.
- **Rules**, each in the one place it is decided:
  - No Star: `rollInnateLuck` and the creation perks give 0; `effectiveLuck` returns 0 while the
    discipline is held (`systems/luck.ts`, which today clamps to 0-150). `misfortuneSources` gives
    nothing while the discipline is held (measured: with the bonus the life is faster, not slower).
  - Bare Hands: `equipItem` (`systems/inventory.ts`) refuses with the discipline's line, and so do
    gear sets that would put something on; the natal weapon's summon refuses; anything worn comes off
    when the life begins. Tools (`equipTool`) stay allowed.
  - Self-Taught: `useItem` refuses a technique scroll (`inventory.ts`, kind `technique`) and a jade
    slip; buying an art at the sect pavilion (`sect.ts`) refuses. Untouched: `learnReachedArts` and
    the path opener (`combat.ts`), the route's art (`roads.ts`), art forms (`artForms.ts`), arts made at
    the art maker (`createdArts.ts`, Dao Ancestor, far past the goal) and arts kept through rebirth
    (`legacy.ts`).
- **Goal**: checked where its event happens (a breakthrough, a kill, a path level-up), then the reward
  is recorded and the discipline ends for this life.
- **Rewards**: one modifier source, `disciplineSources`, read by `collectSources`: the birth luck cap
  (read by creation and `character.ts`'s clamp), `temperingPct` +10, and a new modifier,
  `innateMasteryPct` +15. Mastery today counts uses (one a cast, two with the Calligraphy Dao's Unity),
  so the three places a cast is counted (`combat.ts` twice, `hunt.ts`) add 0.15 more for an innate art,
  through one helper so they cannot drift apart. `masteryTier` compares the count against each tier's
  threshold, so a fractional count is safe there; wherever a count of casts is shown, it is rounded down.
- **UI**: the panel on `RebirthScreen` beside `WheelChoices`, and a Legacy page card. No new page, so no
  `UNLOCKS` entry. Open from the second life (the first time the wheel is met), sooner than the
  Echoes (life 3, `ECHO_FROM_LIFE`) and the Vows (life 5, `VOW_FROM_LIFE`), so on life 2 the panel
  stands alone.
- **Rankings**: a discipline life counts as any other; nothing a discipline gives raises a ranked
  number by itself.

## Order

1. Rules in the sim and the 40-seed measurement: done 2026-12-05 (DISCIPLINE_REPORT.md). Open 1-4 answered 2026-12-05; ready to build.
2. State, data, rules and goals in the engine, with the tests below: done.
3. The Rebirth panel and the Legacy card: done, desktop. A phone check is still to do.
4. Roadmap line, update log entry and a devlog line crediting Dreamare (Contributor Tablet, if they want).

## Tests

`src/engine/disciplines.test.ts`: each rule refuses what it forbids and nothing else; giving up keeps
the life and gives nothing; each goal grants its reward once and never twice; the rewards survive the
wheel and a save; a discipline and a Vow held together both apply; the No Star life gets no
Hardened by misfortune; after Self-Taught is kept, an innate art reaches its next mastery tier in about
15% fewer casts and a scroll art in the same number as before. One Playwright case: taking a
discipline at the wheel shows it on the Legacy page.

## Built (2026-12-05)

- `src/data/disciplines.ts` (the three, their numbers and words), `src/engine/systems/disciplines.ts`
  (held, kept, choose, set down, goals, rewards, `masteryStep`).
- Rules: `luck.ts` (`effectiveLuck` 0, no misfortune source), `character.ts` (born luck 0; starting
  gear to the ring; birth luck cap), `inventory.ts` (`equipItem`, `wearPathGear`, `readManual` for
  technique scrolls and slips), `sect.ts` (`studyScripture` for arts), `story.ts` and `lineage.ts`
  (luck changes skip No Star and respect the cap).
- Goals: `checkDisciplines` in `Game.update` (realm, path level), `disciplineKill` in combat's kill.
- Rewards: Bare Hands through `legacyModifierSources` (`temperingPct`), the luck cap through
  `birthPerks().luckCap`, Self-Taught through `masteryStep` at the three places a cast is counted.
- Save 163: `legacy.discipline`, `legacy.disciplinesKept`, filled by `mergeDefaults`, no migration
  code. Merging with the save-164 branches adds nothing to their cutover list.
- UI: `DisciplineChoice` on the end-of-life screen (after the Echoes and Vows), rows in the Legacy page's
  Wheel panel with Set it down (asks first), and the creation fortune line under No Star. `CarryTag`
  has `discipline` (This life) and `disciplineKept` (Carries on).
- Tests: `src/engine/disciplines.test.ts` (9), `src/engine/carriesOn.test.ts` (extended),
  `e2e/disciplines.spec.ts` (2, desktop).
- Not yet: the phone check, the roadmap line, the update log entry and the devlog crediting Dreamare.

## What changed since the first draft (checked 2026-12-05)

- **The name.** The game already has Vows at the wheel (`VOWS` in `src/data/legacy.ts`, from life 5),
  one of them the **Vow of Empty Hands** (less skill XP), stored in `legacy.vow`. The first draft
  called these vows too and used the same field and name. Now: **disciplines**, their own field, and
  Empty Hands becomes **Bare Hands**.
- **New ways to learn an art** since the draft: jade slips, the sect pavilion, route signature arts,
  art forms, the art maker. Self-Taught now says which it forbids.
- **The Awakened Artifact race** fills a treasure slot with its vessel for the life. With Bare Hands,
  the vessel stays: it is the cultivator, not something worn. The card says so.
- **Ranked Ascent seasons** have no legacy, so no disciplines there.
- `equip` is now `equipItem`; the luck code is where the draft said.

## Open (the owner's calls; 1-4 answered 2026-12-05)

1. ~~The name~~ **Answered 2026-12-05:** "discipline".
2. ~~Both at once~~ **Answered 2026-12-05:** a discipline and a Vow may be held in one life.
3. ~~The goals~~ **Answered 2026-12-05:** No Star to Spirit Severing with no misfortune bonus; Bare
   Hands defeats the Fallen Divine General bare, from Spirit Severing on (about 1.1x a life's time).
4. ~~Self-Taught~~ **Answered 2026-12-05:** keep the rule, smaller reward (innate arts master 15% faster).
5. **Second tiers later** (the same discipline to a higher goal, a larger reward), or each once and done.
6. **More later from players**, for example no pills, no companions, or one element only.

**Answered 2026-12-22** (owner: "go with what you recommend"): 5. Each discipline once and done; no second tiers. 6. No new ones for now. If players ask again, "no pills" comes first.
